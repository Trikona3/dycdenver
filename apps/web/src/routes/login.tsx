import { useState } from 'react';
import type { Route } from './+types/login';
import { seo } from '@/lib/seo';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/use-auth';
import pb from '@/lib/pocketbase-client';
import { CheckCircle2 } from 'lucide-react';
import { ClientResponseError } from 'pocketbase';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Sign in | Om Yoga Denver',
    description: 'Sign in to your Om Yoga Denver account.',
    noindex: true,
  });
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'signin' | 'reset'>('signin');
  const [resetSent, setResetSent] = useState(false);

  async function onSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const fd = new FormData(e.currentTarget);
    try {
      const auth = await login(String(fd.get('email')).trim(), String(fd.get('password')));
      navigate(auth.record.role === 'admin' ? '/admin' : '/account');
    } catch (error) {
      setError(error instanceof ClientResponseError && error.status === 429
        ? 'Too many sign-in attempts. Please wait a few minutes and try again.'
        : 'Could not sign in. Check your email and password, then try again.');
    } finally {
      setBusy(false);
    }
  }

  async function onReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const fd = new FormData(e.currentTarget);
    try {
      await pb.collection('users').requestPasswordReset(String(fd.get('email')).trim());
      setResetSent(true);
    } catch (error) {
      setError(error instanceof ClientResponseError && error.status === 429
        ? 'Too many reset requests. Please wait before requesting another link.'
        : 'The password-reset request could not be completed. Please try again later.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="section-rail" style={{ paddingTop: 60, paddingBottom: 80, maxWidth: 520 }}>
      <span className="eyebrow" style={{ color: 'var(--clay)' }}>ACCOUNT</span>
      <h1 className="page-title">
        {mode === 'reset' ? <>Reset your <span>password</span></> : <>Sign <span>in</span></>}
      </h1>
      <p style={{ color: 'var(--subtle)', fontSize: 17, lineHeight: 1.7, marginTop: 16, marginBottom: 28 }}>
        Members and administrators use the same sign-in. You can attend events without an account.
      </p>

      {mode === 'signin' ? (
        <form className="contact-form" onSubmit={onSignIn}>
          <label>
            Email<input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Password<input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="button button-light submit-button" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setMode('reset');
              setError('');
            }}
            style={{ background: 'none', border: 0, color: 'var(--clay)', fontSize: 14, padding: 0, justifySelf: 'start' }}
          >
            Forgot your password?
          </button>
        </form>
      ) : resetSent ? (
        <div className="form-success">
          <CheckCircle2 size={40} />
          <h3>Check your email</h3>
          <p>If you have an account with this email address, look for a password-reset link in your inbox or spam folder. It may take a few minutes to arrive.</p>
          <button
            className="button button-dark"
            style={{ minHeight: 44 }}
            onClick={() => {
              setMode('signin');
              setResetSent(false);
            }}
          >
            Back to sign in
          </button>
        </div>
      ) : (
        <form className="contact-form" onSubmit={onReset}>
          <label>
            Email<input name="email" type="email" autoComplete="username" required />
          </label>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="button button-light submit-button" disabled={busy}>
            {busy ? 'Requesting link…' : 'Send reset link'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            style={{ background: 'none', border: 0, color: 'var(--clay)', fontSize: 14, padding: 0, justifySelf: 'start' }}
          >
            Back to sign in
          </button>
        </form>
      )}
      {mode === 'signin' && <p className="account-alternative">New here? <Link to="/signup">Create an account</Link></p>}
    </div>
  );
}
