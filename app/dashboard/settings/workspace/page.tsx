import { redirect } from 'next/navigation';

/** Legacy multi-workspace settings route — redirects to company profile. */
export default function WorkspaceSettingsRedirectPage() {
  redirect('/dashboard/settings/company');
}
