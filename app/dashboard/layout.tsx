'use client';
import { ProductTour } from '@/components/tour/ProductTour';
import { EngagementAlerts } from '@/components/engagement/Alerts';
import { GeminiDialog } from '@/components/settings/PersonalGemini';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { IconMenu2 } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { MainSidebar } from '../../components/layout/MainSidebar';
import { spinnerClass } from '../../components/ui/styles';
import { cn } from '../../lib/utils';
import { isSettingsPath } from '../../lib/settings-nav';
import { parkedRedirectFor } from '../../lib/parked-routes';
import { watchExtensionAnnouncement } from '../../lib/extension-bridge';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, activeWorkspaceId, onboardingStep, onboardingLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => watchExtensionAnnouncement(), []);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
    } else if (!loading && user && !user.emailVerifiedAt) {
      router.replace(`/verify-email?email=${encodeURIComponent(user.email)}`);
    }
  }, [user, loading, router, pathname]);

  useEffect(() => {
    if (
      !loading &&
      !onboardingLoading &&
      user &&
      user.emailVerifiedAt &&
      onboardingStep &&
      onboardingStep !== 'completed'
    ) {
      router.replace('/onboarding');
    }
  }, [user, loading, onboardingLoading, onboardingStep, router]);

  useEffect(() => {
    if (loading || !user) return;
    const redirect = parkedRedirectFor(pathname);
    if (redirect) {
      router.replace(redirect);
    }
  }, [user, loading, pathname, router]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const handleResize = () => {
      setIsSidebarOpen(desktop.matches);
    };
    handleResize();
    desktop.addEventListener('change', handleResize);
    return () => desktop.removeEventListener('change', handleResize);
  }, []);

  if (
    loading ||
    !user ||
    !user.emailVerifiedAt ||
    (onboardingLoading && !onboardingStep) ||
    (onboardingStep && onboardingStep !== 'completed')
  ) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-bg-100">
        <div className={spinnerClass} />
      </div>
    );
  }

  return (
    <div className="dashboard-shell flex h-dvh min-h-0 bg-[#f5f7fc]">
      <div className="dashboard-navigation contents">
        <MainSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          user={user}
          onLogout={logout}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="dashboard-navigation flex items-center border-b border-gray-200 bg-bg-200 px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg p-2 text-text-200 hover:bg-gray-100"
            aria-label="Open menu"
          >
            <IconMenu2 className="h-5 w-5" />
          </button>
          <span className="ml-3 font-semibold text-text-100">GrowSeeker</span>
        </header>
        {activeWorkspaceId && onboardingStep === 'completed' && (
          <ProductTour userId={String(user.id)} key={user.id + activeWorkspaceId} name={user.firstName} workspace={activeWorkspaceId} />
        )}
        <main
          className={cn(
            'thin-scrollbar min-w-0 focus-visible:outline-blue-500 flex-1 overflow-auto',
            isSettingsPath(pathname) ||
              pathname === '/dashboard/content/new' ||
              (/^\/dashboard\/content\/[^/]+$/.test(pathname) &&
                pathname !== '/dashboard/content/articles' &&
                pathname !== '/dashboard/content/research') ||
              pathname === '/dashboard/x-content/new' ||
              (/^\/dashboard\/x-content\/[^/]+$/.test(pathname) &&
                pathname !== '/dashboard/x-content/articles')
              ? 'p-0'
              : 'p-4 sm:p-6 xl:p-8',
          )}
        >
          <GeminiDialog />
          <EngagementAlerts />
          {children}
        </main>
      </div>
    </div>
  );
}
