import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { Route } from './+types/account-action';
import { seo } from '@/lib/seo';
import pb from '@/lib/pocketbase-client';

export function meta({ matches, location }: Route.MetaArgs) { return seo({ matches, location }, { title: 'Account access | Om Yoga Denver', description: 'Reset your password or verify your email.', noindex: true }); }
export default function AccountAction() {
  const [params] = useSearchParams(); const purpose = params.get('purpose'); const token = params.get('token') || '';
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [done, setDone] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); const data = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/identity/api/collections/users/${purpose === 'verify' ? 'confirm-verification' : 'confirm-password-reset'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password: String(data.get('password') || ''), passwordConfirm: String(data.get('passwordConfirm') || '') }),
      });
      const result = await response.json(); if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'This link could not be used.');
      pb.authStore.clear(); setDone(true); window.history.replaceState({}, '', '/account-action');
    } catch (error) { setError(error instanceof Error ? error.message : 'Please try again.'); } finally { setBusy(false); }
  }
  return <main className="section-rail account-page"><h1 className="page-title">{done ? 'Your account is ready' : purpose === 'verify' ? 'Verify your email' : 'Set your password'}</h1>
    {done ? <><p className="account-intro">{purpose === 'verify' ? 'Your email is verified.' : 'Your password has been updated.'} Please sign in.</p><Link className="button button-light" to="/login">Sign in</Link></> : !['reset', 'verify'].includes(purpose || '') || !token ? <p className="account-intro">This link is incomplete. Request a new one from the sign-in page.</p> : <form className="contact-form account-intro" onSubmit={submit}>
      {purpose === 'reset' && <><label>New password<input name="password" type="password" minLength={12} maxLength={72} autoComplete="new-password" required /></label><label>Confirm password<input name="passwordConfirm" type="password" minLength={12} maxLength={72} autoComplete="new-password" required /></label></>}
      {error && <p className="field-error" role="alert">{error}</p>}<button className="button button-light" disabled={busy}>{busy ? 'Saving…' : purpose === 'verify' ? 'Verify my email' : 'Save password'}</button>
    </form>}
  </main>;
}
