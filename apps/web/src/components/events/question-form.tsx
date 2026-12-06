import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import pb from '@/lib/pocketbase-client';

export function QuestionForm({ eventId }: { eventId: string }) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '');
    const email = String(fd.get('email') || '');
    const question = String(fd.get('question') || '');
    setStatus('submitting');
    setError('');
    try {
      await pb.collection('event_questions').create({ name, email, question, event: eventId });
      setStatus('success');
    } catch (err: unknown) {
      const e = err as { response?: { message?: string } };
      setError(e?.response?.message || 'Could not send your question. Please try again.');
      setStatus('idle');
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
      <button type="submit" className="button button-light submit-button" disabled={status === 'submitting'}>
        {status === 'submitting' ? 'Sending…' : 'Ask question'}
      </button>
    </form>
  );
}
