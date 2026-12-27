'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ContentBrief from '@/components/auth/ContentBrief';
import { useAuth } from '@/context/AuthContext';

export default function OnboardingPage() {
  const { user, loading, activeWorkspaceId, onboardingStep, onboardingLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading || onboardingLoading) return;
    if (!user) router.replace('/login');
    else if (!user.emailVerifiedAt)
      router.replace('/verify-email?email=' + encodeURIComponent(user.email));
    else if (onboardingStep === 'completed') router.replace('/dashboard/content/research');
  }, [user, loading, onboardingStep, onboardingLoading, router]);
  if (loading || onboardingLoading || !user?.emailVerifiedAt || onboardingStep === 'completed')
    return (
      <p role="status" className="p-8">
        Opening your workspace…
      </p>
    );
  return <ContentBrief key={activeWorkspaceId} setup />;
}
