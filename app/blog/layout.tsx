import Link from 'next/link';
import Image from 'next/image';
import './blog.css';
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="gs-blog">
      <header>
        <Link href="/">
          <Image width={32} height={32} src="/brand/growseeker-logo.svg" alt="" />
          GrowSeeker
        </Link>
        <Link href="/blog">Blog</Link>
        <Link className="cta" href="/signup">
          Start free →
        </Link>
      </header>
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
