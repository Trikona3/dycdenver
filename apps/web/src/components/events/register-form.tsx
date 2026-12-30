import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useTurnstile } from '@/hooks/use-turnstile';
import { SpamCheck } from '@/components/spam-check';
import pb from '@/lib/pocketbase-client';
import { Link } from 'react-router';
import { useAuth } from '@/hooks/use-auth';
import { safeWhatsappUrl } from '@/lib/recurring-classes';

type RegistrationOption = { eventId: string; label: string };

function randomPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const arr = new Uint32Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join('');
}

export function RegisterForm({
  eventId,
  eventOptions,
  showGitaPledge = false,
  seriesId,
  seriesSessions,
}: {
  eventId?: string;
  eventOptions?: RegistrationOption[];
  showGitaPledge?: boolean;
  seriesId?: string;
  seriesSessions?: RegistrationOption[];
}) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [error, setError] = useState('');
  const [accountMsg, setAccountMsg] = useState('');
  const [confirmationMsg, setConfirmationMsg] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [registrationKind, setRegistrationKind] = useState<'session' | 'series'>(seriesId ? 'series' : 'session');
  const { user } = useAuth();
  const turnstile = useTurnstile();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '');
    const email = String(fd.get('email') || '');
    const phone = String(fd.get('phone') || '');
    const remarks = String(fd.get('remarks') || '');
    const selectedEvents = seriesId ? registrationKind === 'series' ? [] : [String(fd.get('session') || '')].filter(Boolean) : eventOptions?.length
      ? fd.getAll('event').filter((value): value is string => typeof value === 'string')
      : [eventId || String(fd.get('event') || '')].filter(Boolean);
    const consent = fd.get('consent') === 'on';
    const gitaPledge = fd.get('gitaPledge') === 'on';
    if (registrationKind !== 'series' && !selectedEvents.length) {
      setError('Select at least one recitation date to continue.');
      return;
    }
    setStatus('submitting');
    setError('');
    setAccountMsg('');
    setConfirmationMsg('');
    setWhatsappUrl('');
    try {
      const token = await turnstile.getToken();
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(pb.authStore.isValid ? { Authorization: `Bearer ${pb.authStore.token}` } : {}) },
        body: JSON.stringify({ type: 'registration', name, email, phone, remarks, event: selectedEvents, registrationKind, ...(seriesId ? { seriesId } : {}), accountConsent: consent, gitaPledge, turnstileToken: token }),
      });
      const result = await response.json().catch(() => null);
      setWhatsappUrl(safeWhatsappUrl(result?.whatsappUrl));
      if (!response.ok) {
        if (result?.registrationSaved === true) {
          setConfirmationMsg('Your registration is saved. The confirmation email could not be sent.');
        } else {
          throw new Error(typeof result?.error === 'string' ? result.error : 'Registration failed. Please try again.');
        }
      }
      if (consent) {
        let accountCreated = false;
        try {
          const pwd = randomPassword();
          await pb.collection('users').create({ email, password: pwd, passwordConfirm: pwd, name });
          accountCreated = true;
        } catch {
          // The address may already have an account. A reset request does not
          // reveal whether it exists, and does not change an existing password.
        }
        try {
          await pb.collection('users').requestPasswordReset(email);
          setAccountMsg(
            'If this email address has an account, look for a password-setup link in your inbox or spam folder.',
          );
        } catch {
          setAccountMsg(
            accountCreated
              ? 'Your account was created, but the password-setup email could not be requested. Your event registration is saved. Please use Forgot your password on the sign-in page later.'
              : 'Your event registration is saved, but account setup could not be completed. Please use Forgot your password on the sign-in page if you already have an account.',
          );
        }
      }

      setStatus('success');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
      setStatus('idle');
    } finally {
      turnstile.reset();
    }
  }

  if (status === 'success') {
    return (
      <div className="form-success">
        <CheckCircle2 size={40} />
        <h3>{registrationKind === 'series' ? "You've joined the class" : "You're registered"}</h3>
        <p>{confirmationMsg || "Thank you. We've recorded your registration and sent a confirmation email to your address."}</p>
        {user && <Link className="button button-light" to="/account">View my events</Link>}
        {whatsappUrl && <a className="button button-light" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Join the WhatsApp group</a>}
        {accountMsg ? <p style={{ marginTop: 4 }}>{accountMsg}</p> : null}
      </div>
    );
  }

  return (
    <form id="register" className="contact-form" onSubmit={onSubmit}>
      {seriesId && <>
        <label>I'd like to<select value={registrationKind} onChange={event => setRegistrationKind(event.target.value as 'session' | 'series')}><option value="series">Join the ongoing class</option>{Boolean(seriesSessions?.length) && <option value="session">Attend a specific session</option>}</select></label>
        {registrationKind === 'session' && <label>Choose a session<select name="session" required>{seriesSessions?.map(option => <option key={option.eventId} value={option.eventId}>{option.label}</option>)}</select></label>}
      </>}
      {eventOptions?.length ? (
        <fieldset className="gita-event-options">
          <legend>Select the recitations you’ll attend</legend>
          {eventOptions.map(option => (
            <label className="gita-event-option" key={option.eventId}>
              <input name="event" type="checkbox" value={option.eventId} />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
      ) : null}
      {!eventOptions?.length && eventId ? <input name="event" type="hidden" value={eventId} /> : null}
      <label>
        Name<input name="name" type="text" autoComplete="name" maxLength={150} defaultValue={user?.name || ''} required />
      </label>
      <div className="form-pair">
        <label>
          Email<input name="email" type="email" autoComplete="email" maxLength={254} defaultValue={user?.email || ''} required />
        </label>
        <label>
          Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={30} />
        </label>
      </div>
      <label>
        Remarks (optional)
        <textarea name="remarks" rows={3} maxLength={2000} placeholder="Anything you would like us to know? Plain text only." />
      </label>
      {showGitaPledge ? (
        <label className="consent-label">
          <input name="gitaPledge" type="checkbox" />
          <span>I pledge to be part of the Gita Movement.</span>
        </label>
      ) : null}
      {!user && <label className="consent-label">
        <input name="consent" type="checkbox" />
        <span>Also create a website account for me. I'll set my own password by email.</span>
      </label>}
      {error ? <p className="field-error">{error}</p> : null}
      <SpamCheck verification={turnstile} />
      <button type="submit" className="button button-light submit-button" disabled={status === 'submitting' || !turnstile.isVerified}>
        {status === 'submitting' ? 'Registering…' : registrationKind === 'series' ? 'Join this class · Free' : 'Register · Free'}
      </button>
    </form>
  );
}
