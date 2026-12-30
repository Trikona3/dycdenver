import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useTurnstile } from '@/hooks/use-turnstile';
import { SpamCheck } from '@/components/spam-check';
import pb from '@/lib/pocketbase-client';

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
  onEventChange,
}: {
  eventId?: string;
  eventOptions?: RegistrationOption[];
  onEventChange?: (eventId: string) => void;
}) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [error, setError] = useState('');
  const [accountMsg, setAccountMsg] = useState('');
  const turnstile = useTurnstile();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '');
    const email = String(fd.get('email') || '');
    const phone = String(fd.get('phone') || '');
    const remarks = String(fd.get('remarks') || '');
    const selectedEvent = String(fd.get('event') || eventId || '');
    const consent = fd.get('consent') === 'on';
    if (!selectedEvent) {
      setError('Choose a recitation date to continue.');
      return;
    }
    setStatus('submitting');
    setError('');
    setAccountMsg('');
    try {
      const token = await turnstile.getToken();
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'registration', name, email, phone, remarks, event: selectedEvent, accountConsent: consent, turnstileToken: token }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(typeof result?.error === 'string' ? result.error : 'Registration failed. Please try again.');
      }
      if (consent) {
        // Create the account with a throwaway password, then immediately email
        // a password-reset link so the registrant sets their own password.
        try {
          const pwd = randomPassword();
          await pb.collection('users').create({ email, password: pwd, passwordConfirm: pwd, name });
          await pb.collection('users').requestPasswordReset(email);
          setAccountMsg(
            'We created your website account. Check your email to set your own password.',
          );
        } catch {
          await pb.collection('users').requestPasswordReset(email).catch(() => {});
          setAccountMsg(
            'An account with your email already exists. We emailed you a link to set your password.',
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
        <h3>You're registered</h3>
        <p>Thank you. We've recorded your registration and will be in touch with details.</p>
        {accountMsg ? <p style={{ marginTop: 4 }}>{accountMsg}</p> : null}
      </div>
    );
  }

  return (
    <form id="register" className="contact-form" onSubmit={onSubmit}>
      {eventOptions?.length ? (
        <label>
          Recitation date
          <select
            name="event"
            defaultValue={eventId || eventOptions[0].eventId}
            onChange={event => onEventChange?.(event.target.value)}
            required
          >
            {eventOptions.map(option => (
              <option key={option.eventId} value={option.eventId}>{option.label}</option>
            ))}
          </select>
        </label>
      ) : null}
      {eventOptions?.length ? (
        <p className="gita-registration-note">
          Registration is only for those reciting with the team. All devotees are welcome to chant with us without registering.
        </p>
      ) : null}
      <label>
        Name<input name="name" type="text" autoComplete="name" maxLength={150} required />
      </label>
      <div className="form-pair">
        <label>
          Email<input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label>
          Phone<input name="phone" type="tel" autoComplete="tel" maxLength={30} required />
        </label>
      </div>
      <label>
        Remarks (optional)
        <textarea name="remarks" rows={3} maxLength={2000} placeholder="Anything you would like us to know? Plain text only." />
      </label>
      <label className="consent-label">
        <input name="consent" type="checkbox" />
        <span>Also create a website account for me. I'll set my own password by email.</span>
      </label>
      {error ? <p className="field-error">{error}</p> : null}
      <SpamCheck verification={turnstile} />
      <button type="submit" className="button button-light submit-button" disabled={status === 'submitting' || !turnstile.isVerified}>
        {status === 'submitting' ? 'Registering…' : 'Register'}
      </button>
    </form>
  );
}
