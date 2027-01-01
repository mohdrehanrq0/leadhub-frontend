import Link from 'next/link';
import BlogHeader from './BlogHeader';
import './blog.css';
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="gs-blog">
      <BlogHeader />
      <main>{children}</main>
      <footer>
        <Link href="/">GrowSeeker</Link>
        <Link href="/#pricing">Pricing</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/privacy">Privacy</Link>
      </footer>
    </div>
  );
}
