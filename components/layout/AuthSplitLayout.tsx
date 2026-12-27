import Link from 'next/link';
import type { ReactNode } from 'react';
import LeadHubBrandLockup from '../common/LeadHubBrandLockup';
import Journey from '../landing/Journey';
import s from '../auth/Access.module.css';

export function AuthSplitLayout({
  panelTitle,
  panelSubtitle,
  title,
  subtitle,
  children,
}: {
  panelTitle: string;
  panelSubtitle: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className={s.page}>
      <div className={s.left}>
        <Link href="/" aria-label="GrowSeeker home">
          <LeadHubBrandLockup size={42} />
        </Link>
        <section>
          <h1>{title}</h1>
          <p>{subtitle}</p>
          {children}
        </section>
        <footer>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/contact">Get help</Link>
        </footer>
      </div>
      <aside className={s.scene}>
        <h2>{panelTitle}</h2>
        <p>{panelSubtitle}</p>
        <div aria-hidden="true">
          <Journey />
        </div>
      </aside>
    </main>
  );
}
