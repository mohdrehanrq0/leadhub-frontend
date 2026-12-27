'use client';

import React, { createContext, useCallback, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../lib/api';
import { fetchAndResolveWorkspaceId, readStoredWorkspaceId } from '../lib/workspace';

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  emailVerifiedAt?: string | null;
  /** GrowSeeker product/platform admin — not workspace admin. */
  isPlatformAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  activeWorkspaceId: string | null;
  setActiveWorkspaceId: (id: string | null) => void;
  login: (
    email: string,
    pass: string,
    destination?: string,
  ) => Promise<{ emailVerified: boolean; user: User }>;
  signup: (email: string, pass: string, firstName?: string, lastName?: string) => Promise<void>;
  verifyEmailOtp: (email: string, otp: string) => Promise<void>;
  resendVerificationOtp: (email: string) => Promise<string>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  onboardingStep: string | null;
  onboardingLoading: boolean;
  refreshOnboardingStatus: () => Promise<void>;
}

const POST_ONBOARDING_ROUTE = '/dashboard/prospect-lists';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeWorkspaceId, setActiveWorkspaceIdState] = useState<string | null>(null);
  const [onboardingStep, setOnboardingStep] = useState<string | null>(null);
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const router = useRouter();

  const setActiveWorkspaceId = useCallback((id: string | null) => {
    setActiveWorkspaceIdState(id);
    if (typeof window !== 'undefined') {
      if (id) {
        localStorage.setItem('leadhub_workspace_id', id);
      } else {
        localStorage.removeItem('leadhub_workspace_id');
      }
    }
  }, []);

  const refreshOnboardingStatus = async () => {
    setOnboardingLoading(true);
    try {
      const res = await api.get('/api/onboarding');
      setOnboardingStep(res.data.data?.onboardingStep ?? 'company');
    } catch {
      // Avoid treating fetch failures as incomplete onboarding for completed workspaces.
      setOnboardingStep(null);
    } finally {
      setOnboardingLoading(false);
    }
  };

  const refreshUser = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/auth/me');
      const currentUser: User = res.data.data;
      setUser(currentUser);

      const workspaceId = await fetchAndResolveWorkspaceId(readStoredWorkspaceId());
      if (workspaceId) {
        setActiveWorkspaceId(workspaceId);
      }

      if (currentUser && workspaceId) {
        setOnboardingLoading(true);
        try {
          const obRes = await api.get('/api/onboarding', {
            headers: { 'X-Workspace-ID': workspaceId },
          });
          setOnboardingStep(obRes.data.data?.onboardingStep ?? 'company');
        } catch {
          setOnboardingStep(null);
        } finally {
          setOnboardingLoading(false);
        }
      } else {
        setOnboardingStep(null);
        setOnboardingLoading(false);
      }
    } catch {
      setUser(null);
      setOnboardingStep(null);
    } finally {
      setLoading(false);
    }
  }, [setActiveWorkspaceId]);

  useEffect(() => {
    let current = true;
    queueMicrotask(() => {
      if (current) void refreshUser();
    });
    return () => {
      current = false;
    };
  }, [refreshUser]);

  const login = async (email: string, pass: string, destination = POST_ONBOARDING_ROUTE) => {
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', { email, password: pass });
      const loggedInUser: User = res.data.data.user;
      const isEmailVerified = Boolean(loggedInUser.emailVerifiedAt);
      setUser(isEmailVerified ? loggedInUser : null);

      // CRITICAL: If email is unverified, navigate immediately to verify-email
      if (!isEmailVerified) {
        router.replace(`/verify-email?email=${encodeURIComponent(loggedInUser.email)}`);
        return { emailVerified: false, user: loggedInUser };
      }

      const workspaceId = await fetchAndResolveWorkspaceId(readStoredWorkspaceId());
      if (workspaceId) {
        setActiveWorkspaceId(workspaceId);
      }

      if (workspaceId) {
        setOnboardingLoading(true);
        try {
          const obRes = await api.get('/api/onboarding', {
            headers: { 'X-Workspace-ID': workspaceId },
          });
          const profile = obRes.data.data;
          const step = profile?.onboardingStep ?? 'company';
          setOnboardingStep(step);

          if (step === 'completed') {
            router.replace(destination);
          } else {
            router.push('/onboarding');
          }
        } catch {
          setOnboardingStep(null);
          router.push('/onboarding');
        } finally {
          setOnboardingLoading(false);
        }
      } else {
        setOnboardingStep('company');
        setOnboardingLoading(false);
        router.push('/onboarding');
      }

      return { emailVerified: true, user: loggedInUser };
    } catch (err: unknown) {
      const message =
        typeof err === 'object' && err && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      throw new Error(message ?? (err instanceof Error ? err.message : 'Login failed.'));
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, pass: string, firstName?: string, lastName?: string) => {
    setLoading(true);
    try {
      await api.post('/api/auth/signup', { email, password: pass, firstName, lastName });
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err: unknown) {
      const message =
        typeof err === 'object' && err && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      throw new Error(message ?? (err instanceof Error ? err.message : 'Signup failed.'));
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailOtp = async (email: string, otp: string) => {
    setLoading(true);
    try {
      const res = await api.post('/api/auth/verify-email-otp', { email, otp });
      const verifiedUser: User = res.data.data.user;
      setUser(verifiedUser);

      const workspaceId = await fetchAndResolveWorkspaceId(readStoredWorkspaceId());
      if (workspaceId) {
        setActiveWorkspaceId(workspaceId);
      }

      if (workspaceId) {
        setOnboardingLoading(true);
        try {
          const obRes = await api.get('/api/onboarding', {
            headers: { 'X-Workspace-ID': workspaceId },
          });
          const step = obRes.data.data?.onboardingStep ?? 'company';
          setOnboardingStep(step);
          if (step === 'completed') {
            router.replace(POST_ONBOARDING_ROUTE);
          } else {
            router.replace('/onboarding');
          }
        } catch {
          setOnboardingStep(null);
          router.replace('/onboarding');
        } finally {
          setOnboardingLoading(false);
        }
      } else {
        router.replace('/onboarding');
      }
    } catch (err: unknown) {
      const message =
        typeof err === 'object' && err && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      throw new Error(message ?? (err instanceof Error ? err.message : 'Verification failed.'));
    } finally {
      setLoading(false);
    }
  };

  const resendVerificationOtp = async (email: string): Promise<string> => {
    try {
      const res = await api.post('/api/auth/resend-verification', { email });
      return res.data.message || 'Verification code resent.';
    } catch (err: unknown) {
      const message =
        typeof err === 'object' && err && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      throw new Error(message ?? (err instanceof Error ? err.message : 'Failed to resend code.'));
    }
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } finally {
      setUser(null);
      setActiveWorkspaceId(null);
      setOnboardingStep(null);
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        activeWorkspaceId,
        setActiveWorkspaceId: (id) => {
          setActiveWorkspaceId(id);
          setOnboardingStep(null);
          if (id && user) void refreshOnboardingStatus();
        },
        login,
        signup,
        verifyEmailOtp,
        resendVerificationOtp,
        logout,
        refreshUser,
        onboardingStep,
        onboardingLoading,
        refreshOnboardingStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
