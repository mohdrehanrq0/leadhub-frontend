'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { toast } from 'sonner';
import { AuthSplitLayout } from '../../../components/layout/AuthSplitLayout';
import { authFieldClass, btnPrimary, spinnerClass } from '../../../components/ui/styles';
import { AUTH_SIGNUP_UI } from '../../../lib/features';

export default function SignupPage() {
  const { user, loading, signup, onboardingStep, onboardingLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Signup is hidden — keep page code, redirect visitors to login.
  useEffect(() => {
    if (!AUTH_SIGNUP_UI) {
      router.replace('/login');
    }
  }, [router]);

  // Automatically redirect if already authenticated
  useEffect(() => {
    if (!AUTH_SIGNUP_UI) return;
    if (!loading && user) {
      if (!user.emailVerifiedAt) {
        router.replace(`/verify-email?email=${encodeURIComponent(user.email)}`);
      } else if (!onboardingLoading && onboardingStep && onboardingStep !== 'completed') {
        router.replace('/onboarding');
      } else if (!onboardingLoading) {
        router.replace('/dashboard/prospect-lists');
      }
    }
  }, [user, loading, onboardingLoading, onboardingStep, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signup(email, password, firstName, lastName);
      toast.success('Account created! Please enter the verification code sent to your email.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Signup failed.';
      toast.error(message);
      if (message.toLowerCase().includes('private beta')) {
        toast.message('Need an invite?', {
          description: 'Use Request beta access on the home page.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!AUTH_SIGNUP_UI || loading || user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-bg-100">
        <div className={spinnerClass} />
      </div>
    );
  }

  return (
    <AuthSplitLayout
      panelTitle="Start generating better leads"
      panelSubtitle="Create your GrowSeeker workspace and let AI find, enrich, and organize your pipeline."
      title="Create account"
      subtitle="Get started in a few minutes"
    >
      <form className="space-y-3" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="firstName" className="mb-1 block text-xs font-semibold text-gray-600">
              First name
            </label>
            <input
              id="firstName"
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className={authFieldClass}
              placeholder="John"
            />
          </div>
          <div>
            <label htmlFor="lastName" className="mb-1 block text-xs font-semibold text-gray-600">
              Last name
            </label>
            <input
              id="lastName"
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={authFieldClass}
              placeholder="Doe"
            />
          </div>
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-xs font-semibold text-gray-600">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authFieldClass}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-xs font-semibold text-gray-600">
            Password (min. 8 characters)
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authFieldClass}
            placeholder="••••••••"
          />
        </div>
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full py-2 shadow-md`}>
          {submitting ? 'Creating account...' : 'Get started'}
        </button>
      </form>
      <p className="mt-4 text-center text-[11px] text-gray-500">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-main hover:underline">
          Sign in
        </Link>
      </p>
      <p className="mt-3 text-center text-[11px] text-gray-500">
        By signing up you agree to our{' '}
        <Link href="/terms" className="text-brand-main hover:underline">
          Terms
        </Link>
        ,{' '}
        <Link href="/privacy" className="text-brand-main hover:underline">
          Privacy
        </Link>
        , and{' '}
        <Link href="/acceptable-use" className="text-brand-main hover:underline">
          Acceptable Use
        </Link>
        . We record the policy version you accept. Private beta — invite only unless your email is
        allowlisted.
      </p>
    </AuthSplitLayout>
  );
}
