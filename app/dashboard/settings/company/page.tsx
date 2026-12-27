'use client';
import ContentBrief from '@/components/auth/ContentBrief';
import { useAuth } from '@/context/AuthContext';

export default function CompanySettings() {
  const { activeWorkspaceId } = useAuth();
  return <ContentBrief key={activeWorkspaceId}/>;
}
