import Home from '../components/landing/Home';
import { publicMetadata, site } from '../lib/seo';

const description = 'Turn LinkedIn connections into clients with GrowSeeker. Organize prospects, follow up based on replies and schedule posts and articles on LinkedIn and X.';
export const metadata = publicMetadata('/', 'LinkedIn Outreach & Social Publishing', description);

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'GrowSeeker', url: site },
    {
      '@type': 'SoftwareApplication',
      name: 'GrowSeeker',
      url: site,
      image: site + '/brand/growseeker-logo.png',
      description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Home />
    </>
  );
}
