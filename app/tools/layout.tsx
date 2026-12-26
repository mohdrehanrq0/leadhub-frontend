import ToolsShell from './ToolsShell';
import { publicMetadata } from '../../lib/seo';

export const metadata = publicMetadata(
  '/tools',
  'LinkedIn Profile, Company & Email Finder Tools',
  'Look up LinkedIn profiles and companies or find a business email using a name and company domain with GrowSeeker.',
);

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return <ToolsShell>{children}</ToolsShell>;
}
