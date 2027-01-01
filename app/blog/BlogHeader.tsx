'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { AUTH_SIGNUP_UI } from '@/lib/features';

export default function BlogHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const destination = user
    ? user.emailVerifiedAt ? '/dashboard/prospect-lists' : '/verify-email?email=' + encodeURIComponent(user.email)
    : AUTH_SIGNUP_UI ? '/signup' : (process.env.NEXT_PUBLIC_BETA_REQUEST_URL ?? 'mailto:beta@growseeker.com?subject=GrowSeeker%20beta%20access');

  return (
    <header className="blog-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      <div className="blog-bar">
        <Link href="/" className="blog-brand" onClick={() => setOpen(false)}>
          <Image width={34} height={34} src="/brand/growseeker-logo.svg" alt="" loading="eager" />
          GrowSeeker
        </Link>
        <button className="blog-toggle" ref={toggle} aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open} aria-controls="blog-links" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="blog-links" className={open ? 'is-open' : ''} aria-label="Main">
          <Link href="/#demo" onClick={() => setOpen(false)}>Product</Link>
          <Link href="/#workflows" onClick={() => setOpen(false)}>How it works</Link>
          <Link href="/tools" onClick={() => setOpen(false)}>Tools</Link>
          <Link href="/#pricing" onClick={() => setOpen(false)}>Pricing</Link>
          <Link href="/blog" aria-current="location" onClick={() => setOpen(false)}>Blog</Link>
          {!user && <Link href="/login" onClick={() => setOpen(false)}>Log in</Link>}
        </nav>
        <a className="cta" href={destination} onClick={() => setOpen(false)}>
          {user ? 'Dashboard' : AUTH_SIGNUP_UI ? 'Start free' : 'Request access'}
        </a>
      </div>
    </header>
  );
}
