import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import pb from '@/lib/pocketbase-client';

function randomPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const arr = new Uint32Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join('');
}

export function RegisterForm({ eventId }: { eventId: string }) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [error, setError] = useState('');
  const [accountMsg, setAccountMsg] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '');
    const email = String(fd.get('email') || '');
    const phone = String(fd.get('phone') || '');
    const consent = fd.get('consent') === 'on';
    setStatus('submitting');
    setError('');
    setAccountMsg('');
    try {
      await pb.collection('registrations').create({
        name,
        email,
        phone,
        event: eventId,
        accountConsent: consent,
      });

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
      const e = err as { response?: { message?: string } };
      setError(e?.response?.message || 'Registration failed. Please try again.');
      setStatus('idle');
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
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        Name<input name="name" type="text" required />
      </label>
      <div className="form-pair">
        <label>
          Email<input name="email" type="email" required />
        </label>
        <label>
          Phone<input name="phone" type="tel" required />
        </label>
      </div>
      <label className="consent-label">
        <input name="consent" type="checkbox" />
        <span>Also create a website account for me. I'll set my own password by email.</span>
      </label>
      {error ? <p className="field-error">{error}</p> : null}
      <button type="submit" className="button button-light submit-button" disabled={status === 'submitting'}>
        {status === 'submitting' ? 'Registering…' : 'Register'}
      </button>
    </form>
  );
}
