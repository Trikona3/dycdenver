import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { CheckCircle2 } from 'lucide-react';
import type { Route } from './+types/signup';
import { seo } from '@/lib/seo';
import { useTurnstile } from '@/hooks/use-turnstile';
import { SpamCheck } from '@/components/spam-check';
import { useAuth } from '@/hooks/use-auth';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Create account | Om Yoga Denver',
    description: 'Create your Om Yoga Denver account. No event registration needed.',
    noindex: true,
  });
}

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const verification = useTurnstile();
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('password') !== data.get('passwordConfirm')) {
      setError('Your passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(data.get('name') || ''),
          email: String(data.get('email') || ''),
          password: String(data.get('password') || ''),
          passwordConfirm: String(data.get('passwordConfirm') || ''),
          turnstileToken: await verification.getToken(),
        }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(typeof result?.error === 'string' ? result.error : 'Account creation is unavailable. Please try again later.');
      }
      form.reset();
      try {
        await login(String(data.get('email')).trim(), String(data.get('password')));
        navigate('/account', { replace: true });
      } catch {
        // Account creation succeeded even if automatic sign-in was unavailable.
        setCreated(true);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not create your account. Please try again.');
    } finally {
      setBusy(false);
      verification.reset();
    }
  }

  return (
    <main className="section-rail account-page">
      <span className="eyebrow">OM YOGA DENVER</span>
      <h1 className="page-title">Create your <span>account</span></h1>
      {created ? (
        <div className="form-success" role="status">
          <CheckCircle2 size={40} aria-hidden="true" />
          <h2>Your account is ready</h2>
          <p>Sign in with your email and the password you chose.</p>
          <Link className="button button-light" to="/login">Sign in</Link>
        </div>
      ) : (
        <>
          <p className="account-intro">Join the community whenever you're ready. You don't need to register for an event to create an account.</p>
          <form className="contact-form" onSubmit={onSubmit} aria-busy={busy}>
            <label>Name<input name="name" autoComplete="name" maxLength={150} required disabled={busy} /></label>
            <label>Email<input name="email" type="email" autoComplete="username" maxLength={254} required disabled={busy} /></label>
            <label>
              Password
              <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} aria-describedby="password-hint" required disabled={busy} />
              <span className="account-hint" id="password-hint">Use at least 12 characters. A password manager can help.</span>
            </label>
            <label>Confirm password<input name="passwordConfirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required disabled={busy} /></label>
            <p className="account-hint">We use your details to manage your account. Read our <Link to="/privacy">privacy notice</Link>.</p>
            {error && <p className="field-error" role="alert">{error}</p>}
            <SpamCheck verification={verification} />
            <button className="button button-light submit-button" type="submit" disabled={busy || !verification.isVerified}>
              {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p className="account-alternative">Already have an account? <Link to="/login">Sign in</Link></p>
        </>
      )}
    </main>
  );
}
