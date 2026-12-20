import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useTurnstile } from '@/hooks/use-turnstile';
import { SpamCheck } from '@/components/spam-check';

export function QuestionForm({ eventId }: { eventId: string }) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [error, setError] = useState('');
  const turnstile = useTurnstile();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '');
    const email = String(fd.get('email') || '');
    const question = String(fd.get('question') || '');
    setStatus('submitting');
    setError('');
    try {
      const token = await turnstile.getToken();
      await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'question', name, email, question, event: eventId, turnstileToken: token }) }).then(async response => { if (!response.ok) throw new Error('Question failed'); });
      setStatus('success');
    } catch (err: unknown) {
      const e = err as { response?: { message?: string } };
      setError(e?.response?.message || 'Could not send your question. Please try again.');
      setStatus('idle');
    } finally {
      turnstile.reset();
    }
  }

  if (status === 'success') {
    return (
      <div className="form-success">
        <CheckCircle2 size={36} />
        <h3>Question sent</h3>
        <p>Thank you. We'll respond to you by email.</p>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        Name<input name="name" type="text" />
      </label>
      <label>
        Email<input name="email" type="email" required />
      </label>
      <label>
        Question<textarea name="question" rows={3} required />
      </label>
      {error ? <p className="field-error">{error}</p> : null}
      <SpamCheck verification={turnstile} />
      <button type="submit" className="button button-light submit-button" disabled={status === 'submitting' || !turnstile.isVerified}>
        {status === 'submitting' ? 'Sending…' : 'Ask question'}
      </button>
    </form>
  );
}
