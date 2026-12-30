import Home from '../components/landing/Home';
import { publicMetadata, site } from '../lib/seo';

const description =
  'Find prospects, publish content, and turn conversations into clients. Manage LinkedIn outreach, schedule posts on LinkedIn and X, and reply with GrowSeeker.';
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
      offers: [
        { '@type':'Offer', name:'Free', price:'0', priceCurrency:'INR', url:site+'/#pricing' },
        { '@type':'Offer', name:'Pro monthly India', price:'499', priceCurrency:'INR', url:site+'/#pricing' },
        { '@type':'Offer', name:'Pro monthly international', price:'9', priceCurrency:'USD', url:site+'/#pricing' },
      ],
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
