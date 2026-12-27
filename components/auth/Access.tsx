'use client';

import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { isAxiosError } from 'axios';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { AuthSplitLayout } from '../layout/AuthSplitLayout';
import s from './Access.module.css';

type Route = 'login' | 'signup' | 'verify-email' | 'forgot-password' | 'reset-password';
const screens = {
  login: ['Welcome back', 'Sign in to manage your content and conversations.', 'Sign in'],
  signup: [
    'Create your account',
    'Start with your email. We’ll ask about your audience after you verify it.',
    'Create account',
  ],
  'verify-email': [
    'Verify your email',
    'Enter the six-digit code we sent to your inbox.',
    'Verify email',
  ],
  'forgot-password': [
    'Forgot your password?',
    'Enter your account email to receive a reset link and a six-digit code.',
    'Send reset code',
  ],
  'reset-password': [
    'Check your inbox',
    'If the account exists, you’ll receive a six-digit reset code.',
    'Verify reset code',
  ],
  password: [
    'Set a new password',
    'Choose a password you haven’t used here before.',
    'Save new password',
  ],
};

function Password({
  label,
  current = false,
  name = 'password',
}: {
  label: string;
  current?: boolean;
  name?: string;
}) {
  const [visible, show] = useState(false);
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <div className={s.password} style={{ marginTop: 7 }}>
        <input
          type={visible ? 'text' : 'password'}
          id={name}
          name={name}
          autoComplete={current ? 'current-password' : 'new-password'}
          required
          minLength={current ? 1 : 8}
          placeholder={current ? 'Your password' : 'At least 8 characters'}
        />
        <button
          type="button"
          aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
          onClick={() => show(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function message(e: unknown) {
  return isAxiosError(e)
    ? e.response?.data?.message || 'Unable to continue. Check your details and try again.'
    : e instanceof Error
      ? e.message
      : 'Please try again.';
}

function Form({ route }: { route: Route }) {
  const auth = useAuth();
  const router = useRouter();
  const query = useSearchParams();
  const token = query.get('token') || '';
  const [email, setEmail] = useState(query.get('email') || '');
  const [reset, setReset] = useState(route === 'reset-password' ? token : '');
  const verify = route === 'verify-email';
  const [checking, check] = useState(verify && !!token);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState('');
  const [notice, inform] = useState(
    query.has('reset')
      ? 'Password updated. Sign in with your new password.'
      : query.has('verified')
        ? 'Email verified. Please sign in.'
        : '',
  );
  const [seconds, count] = useState(0);
  const started = useRef(false);
  const step = reset ? 'password' : route;
  const code = verify || step === 'reset-password';
  const [title, subtitle, action] = screens[step];
  const from = query.get('from') || query.get('redirect') || '';
  const destination =
    /^\/(dashboard|mcp\/authorize)(?:[/?#]|$)/.test(from) && !from.includes('\\')
      ? from
      : '/dashboard/prospect-lists';
  const address = email.trim() || (verify ? auth.user?.email : '') || '';

  useEffect(() => {
    if (seconds > 0) {
      const id = setTimeout(() => count(seconds - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [seconds]);
  useEffect(() => {
    if (!verify || !token || started.current || auth.loading) return;
    started.current = true;
    void api
      .get('/api/auth/verify-email', { params: { token } })
      .then(async () => {
        await auth.refreshUser();
        router.replace('/login?verified=1');
      })
      .catch((e) => {
        fail(message(e));
        check(false);
      });
  }, [verify, token, auth, router]);
  useEffect(() => {
    if (
      auth.loading ||
      auth.onboardingLoading ||
      busy ||
      !auth.user ||
      !['login', 'signup'].includes(route)
    )
      return;
    if (!auth.user.emailVerifiedAt)
      router.replace('/verify-email?email=' + encodeURIComponent(auth.user.email));
    else router.replace(auth.onboardingStep === 'completed' ? destination : '/onboarding');
  }, [
    auth.user,
    auth.loading,
    auth.onboardingLoading,
    auth.onboardingStep,
    busy,
    route,
    destination,
    router,
  ]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password') || '');
    const otp = String(data.get('otp') || '');
    setBusy(true);
    fail('');
    inform('');
    try {
      switch (step) {
        case 'login':
          await auth.login(address, password, destination);
          break;
        case 'signup':
          await auth.signup(address, password);
          break;
        case 'verify-email':
          await auth.verifyEmailOtp(address, otp);
          break;
        case 'forgot-password':
          await api.post('/api/auth/forgot-password', { email: address });
          router.push('/reset-password?email=' + encodeURIComponent(address));
          break;
        case 'reset-password': {
          const res = await api.post('/api/auth/verify-reset-code', { email: address, otp });
          if (!res.data.resetToken) throw new Error('Request a new reset code.');
          setReset(res.data.resetToken);
          break;
        }
        case 'password':
          if (password !== data.get('confirm')) throw new Error('The passwords don’t match.');
          await api.post('/api/auth/reset-password', { token: reset, password });
          window.location.replace('/login?reset=1');
          break;
      }
    } catch (e) {
      fail(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    setBusy(true);
    fail('');
    inform('');
    try {
      if (verify) await auth.resendVerificationOtp(address);
      else await api.post('/api/auth/forgot-password', { email: address });
      inform('Check your inbox and spam folder for a new code.');
      count(60);
    } catch (e) {
      fail(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthSplitLayout
      panelTitle="Turn connections into clients."
      panelSubtitle="Find the right people, share useful content and follow up when it matters."
      title={checking ? 'Verifying your email…' : title}
      subtitle={checking ? 'Please keep this page open.' : subtitle}
    >
      {!checking && (
        <form className={s.form} onSubmit={submit} key={step}>
          {!reset && (
            <label>
              Email address
              <input
                required
                type="email"
                autoComplete="email"
                value={email || (verify && !email && auth.user?.email) || ''}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                maxLength={254}
              />
            </label>
          )}
          {code && (
            <>
              <label>
                Six-digit code
                <input
                  className={s.code}
                  name="otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="000000"
                />
              </label>
              <div className={s.links}>
                <span>Didn’t get the email?</span>
                <button type="button" disabled={busy || !!seconds || !address} onClick={resend}>
                  {seconds ? 'Resend in ' + seconds + 's' : 'Resend code'}
                </button>
              </div>
            </>
          )}
          {(route === 'login' || route === 'signup' || reset) && (
            <Password label={reset ? 'New password' : 'Password'} current={route === 'login'} />
          )}
          {reset && <Password label="Confirm new password" name="confirm" />}
          {route === 'login' && <Link href="/forgot-password">Forgot password?</Link>}
          {route === 'signup' && (
            <small>
              By creating an account, you agree to the <Link href="/terms">Terms</Link> and{' '}
              <Link href="/acceptable-use">Acceptable Use Policy</Link> and acknowledge the{' '}
              <Link href="/privacy">Privacy Policy</Link>.
            </small>
          )}
          {error && (
            <div role="alert" className={s.error}>
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className={s.notice}>
              {notice}
            </div>
          )}
          <button disabled={busy || auth.loading} className={s.primary}>
            {busy ? 'Please wait…' : action}
            <ArrowRight size={18} />
          </button>
          {reset && <Link href="/forgot-password">Request a new reset link</Link>}
          <div className={s.center}>
            {route === 'login' ? (
              <>
                New to GrowSeeker? <Link href="/signup">Create an account</Link>
              </>
            ) : (
              <Link href="/login">Back to sign in</Link>
            )}
          </div>
        </form>
      )}
    </AuthSplitLayout>
  );
}
export default function Access({ route }: { route: Route }) {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <Form route={route} />
    </Suspense>
  );
}
