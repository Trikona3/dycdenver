import { useState } from 'react';
import type { Route } from './+types/login';
import { seo } from '@/lib/seo';
import { useNavigate } from 'react-router';
import { useAuth } from '@/hooks/use-auth';
import pb from '@/lib/pocketbase-client';
import { CheckCircle2 } from 'lucide-react';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Sign in | Datta Yoga Centre',
    description: 'Sign in to manage events, classes and announcements.',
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
      await login(String(fd.get('email')), String(fd.get('password')));
      navigate('/admin');
    } catch {
      setError('Invalid email or password.');
    } finally {
      setBusy(false);
    }
  }

  async function onReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);
    try {
      await pb.collection('users').requestPasswordReset(String(fd.get('email')));
      setResetSent(true);
    } catch {
      setError('Could not send a reset email. Please try again.');
    }
  }

  return (
    <div className="section-rail" style={{ paddingTop: 60, paddingBottom: 80, maxWidth: 520 }}>
      <span className="eyebrow" style={{ color: 'var(--clay)' }}>ACCOUNT</span>
      <h1 className="page-title">
        Sign <span>in</span>
      </h1>
      <p style={{ color: 'var(--subtle)', fontSize: 17, lineHeight: 1.7, marginTop: 16, marginBottom: 28 }}>
        For centre administrators to manage events, classes and announcements.
      </p>

      {mode === 'signin' ? (
        <form className="contact-form" onSubmit={onSignIn}>
          <label>
            Email<input name="email" type="email" required />
          </label>
          <label>
            Password<input name="password" type="password" required />
          </label>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="button button-light submit-button" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <button
            type="button"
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
          <p>We sent you a link to set your password.</p>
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
            Email<input name="email" type="email" required />
          </label>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="button button-light submit-button">
            Send reset link
          </button>
          <button
            type="button"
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
    </div>
  );
}
