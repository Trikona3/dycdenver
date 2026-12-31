import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { programmes } from '@/data/programmes';
import { useFormSubmission, type FormValues } from '@/hooks/use-form-submission';
import { SpamCheck } from '@/components/spam-check';
import { useState } from 'react';
import { REGISTRATION_CONSENT } from '@/lib/registration-consent';
import { DetailSheet } from './detail-sheet';
import { DialogClose } from '@/components/ui/dialog';

async function registerForDetails(values: FormValues) {
  const response = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'enquiry', name: values.name, email: values.email, phone: values.phone,
      programme: values.programme,
      message: String(values.message ?? '').trim() || 'Please send me programme details.',
      consent: values.consent === 'true',
      emailUpdates: values.emailUpdates === 'true',
      smsUpdates: values.smsUpdates === 'true',
      turnstileToken: values.turnstileToken,
    }),
  });
  if (!response.ok) throw Object.assign(new Error('Registration failed'), { status: response.status });
}

export function Contact({ programme, onProgrammeChange }: { programme: string; onProgrammeChange: (value: string) => void }) {
  const form = useFormSubmission({ submit: registerForDetails });
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [smsUpdates, setSmsUpdates] = useState(true);
  const [message, setMessage] = useState('');

  return (
    <section id="connect" className="contact registration-section section-rail" aria-labelledby="register-heading">
      <div className="contact-form-wrap">
        <h2 id="register-heading" className="home-heading">Register your interest</h2>
        {form.isSuccess ? (
          <div className="form-success" role="status">
            <CheckCircle2 size={32} strokeWidth={1.5} />
            <h3>You’re registered for details.</h3>
            <p>Thank you for your interest. We’ve received your details and will be in touch with more information.</p>
            <button className="text-link" type="button" onClick={() => {
              setEmailUpdates(true); setSmsUpdates(true); setMessage(''); form.reset();
            }}>Register another interest <ArrowUpRight size={16} /></button>
          </div>
        ) : (
          <form onSubmit={form.onSubmit}>
            <input {...form.honeypotProps} />
            <input name="message" type="hidden" value={message} />
            <div className="form-pair">
              <label>Name
                <input name="name" autoComplete="name" placeholder="Full name" required maxLength={150} aria-invalid={Boolean(form.fieldErrors.name)} />
                {form.fieldErrors.name && <span className="field-error">{form.fieldErrors.name}</span>}
              </label>
              <label>Email
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required aria-invalid={Boolean(form.fieldErrors.email)} />
                {form.fieldErrors.email && <span className="field-error">{form.fieldErrors.email}</span>}
              </label>
            </div>
            <div className="form-pair">
              <label>Phone{!smsUpdates && ' (optional)'}
                <input name="phone" type="tel" autoComplete="tel" placeholder="(303) 555-0123" required={smsUpdates} maxLength={30} aria-invalid={Boolean(form.fieldErrors.phone)} />
                {form.fieldErrors.phone && <span className="field-error">{form.fieldErrors.phone}</span>}
              </label>
              <label>Programme
                <select name="programme" value={programme} onChange={event => onProgrammeChange(event.target.value)} aria-invalid={Boolean(form.fieldErrors.programme)}>
                  <option value="Not sure yet">Not sure yet</option>
                  {programmes.map(item => <option key={item.id} value={item.title}>{item.title}</option>)}
                  <option value="Volunteer opportunities">Volunteer opportunities</option>
                  <option value="Other programmes">Other programmes</option>
                </select>
                {form.fieldErrors.programme && <span className="field-error">{form.fieldErrors.programme}</span>}
              </label>
            </div>
            <DetailSheet title="Your message" trigger={
              <button type="button" className="form-detail-link">{message ? 'Edit message' : 'Add a message'}</button>
            }>
              <label className="sheet-field">What would you like to know?
                <textarea value={message} onChange={event => setMessage(event.target.value)} rows={4} maxLength={5000} />
              </label>
              <DialogClose asChild><button type="button" className="button button-light">Done</button></DialogClose>
            </DetailSheet>
            {form.fieldErrors.message && <span className="field-error">{form.fieldErrors.message}</span>}
            <label className="consent-label">
              <input name="consent" type="checkbox" required value="true" />
              <span>{REGISTRATION_CONSENT.request} <a href="/privacy#registration">Privacy</a></span>
            </label>
            <fieldset className="registration-updates">
              <legend>Updates <span className="updates-optional">(optional)</span></legend>
              <div className="update-choices">
                <label><input name="emailUpdates" type="checkbox" value="true" checked={emailUpdates} onChange={event => setEmailUpdates(event.target.checked)} aria-label={REGISTRATION_CONSENT.emailUpdates} /><span>Email</span></label>
                <label><input name="smsUpdates" type="checkbox" value="true" checked={smsUpdates} onChange={event => setSmsUpdates(event.target.checked)} aria-label={REGISTRATION_CONSENT.smsUpdates} /><span>Text</span></label>
                <DetailSheet title="About event updates" trigger={<button type="button" className="form-detail-link">Details</button>}>
                  <p>{REGISTRATION_CONSENT.emailUpdates}</p>
                  <p>{REGISTRATION_CONSENT.smsUpdates}</p>
                  <p>{REGISTRATION_CONSENT.smsDisclosure}</p>
                  <a className="text-link" href="/privacy#updates">Update preferences</a>
                </DetailSheet>
              </div>
            </fieldset>
            {form.isError && <p className="field-error" role="alert">
              {form.errorStatus === 429 ? 'Too many requests. Please wait a few minutes and try again.'
                : 'Your registration could not be sent. Please check your details and connection, then try again.'}
            </p>}
            <div className="registration-actions">
              <SpamCheck verification={form.turnstile} />
              <button className="button button-light submit-button" disabled={form.isSubmitting || !form.turnstile.isVerified} type="submit">
                {form.isSubmitting ? 'Sending…' : 'Register'}
              </button>
            </div>
            <p className="registration-parent-note">For adults and parents or guardians. Please use your own contact details.</p>
          </form>
        )}
      </div>
    </section>
  );
}
