import { ArrowUpRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { programmes } from '@/data/programmes';
import { useFormSubmission, type FormValues } from '@/hooks/use-form-submission';
import { SpamCheck } from '@/components/spam-check';
import { images } from '@/data/images';
import { useState } from 'react';
import { REGISTRATION_CONSENT } from '@/lib/registration-consent';

async function registerForDetails(values: FormValues) {
  const response = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'enquiry',
      name: values.name,
      email: values.email,
      phone: values.phone,
      programme: values.programme,
      // Reuse the existing enquiry collection, which requires a message.
      message: String(values.message ?? '').trim() || 'Please send me programme details.',
      consent: values.consent === 'true',
      emailUpdates: values.emailUpdates === 'true',
      smsUpdates: values.smsUpdates === 'true',
      turnstileToken: values.turnstileToken,
    }),
  });

  if (!response.ok) {
    throw Object.assign(new Error('Registration failed'), { status: response.status });
  }
}

export function Contact({ programme, onProgrammeChange }: { programme: string; onProgrammeChange: (value: string) => void }) {
  const form = useFormSubmission({ submit: registerForDetails });
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [smsUpdates, setSmsUpdates] = useState(false);
  const updatesSummary = emailUpdates && smsUpdates ? 'Email and text selected'
    : emailUpdates ? 'Email selected' : smsUpdates ? 'Text selected' : 'Choose email or text updates';

  return (
    <section id="connect" className="contact registration-section section-rail" aria-labelledby="register-heading">
      <div className="contact-copy registration-visual">
        <span className="eyebrow">05 / TAKE THE NEXT STEP</span>
        <h2 id="register-heading">Your next step.<br /><span>A little more clarity.</span></h2>
        <p>Register for programme details, schedules and a practice that fits your life.</p>
        <figure className="registration-photo">
          <img {...images.music} alt="A woman meditating with headphones beside a candle and singing bowl" width={1280} height={832} sizes="(min-width: 900px) 45vw, 90vw" loading="lazy" />
          <figcaption>Make room for a moment of stillness.</figcaption>
        </figure>
      </div>
      <div className="contact-form-wrap">
        {form.isSuccess ? (
          <div className="form-success" role="status">
            <CheckCircle2 size={36} strokeWidth={1.5} />
            <h3>You’re registered for details.</h3>
            <p>Thank you for your interest. We’ve received your details and will be in touch with more information.</p>
            <button className="text-link" type="button" onClick={() => { setEmailUpdates(false); setSmsUpdates(false); form.reset(); }}>
              Register another interest <ArrowUpRight size={16} />
            </button>
          </div>
        ) : (
          <form onSubmit={form.onSubmit}>
            <h3 className="registration-form-title">Register for details</h3>
            <input {...form.honeypotProps} />
            <div className="form-pair">
              <label>
                Your name
                <input name="name" autoComplete="name" placeholder="Full name" required maxLength={150} aria-invalid={Boolean(form.fieldErrors.name)} />
                {form.fieldErrors.name && <span className="field-error">{form.fieldErrors.name}</span>}
              </label>
              <label>
                Email address
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required aria-invalid={Boolean(form.fieldErrors.email)} />
                {form.fieldErrors.email && <span className="field-error">{form.fieldErrors.email}</span>}
              </label>
            </div>
            <div className="form-pair">
              <label>
                Phone {smsUpdates ? '(for text updates)' : '(optional)'}
                <input name="phone" type="tel" autoComplete="tel" placeholder="(303) 555-0123" required={smsUpdates} maxLength={30} aria-invalid={Boolean(form.fieldErrors.phone)} />
                {form.fieldErrors.phone && <span className="field-error">{form.fieldErrors.phone}</span>}
              </label>
              <label>
              Programme interest
              <select name="programme" value={programme} onChange={event => onProgrammeChange(event.target.value)} aria-invalid={Boolean(form.fieldErrors.programme)}>
                <option value="Not sure yet">Not sure yet — send me details</option>
                {programmes.map(item => <option key={item.id} value={item.title}>{item.title}</option>)}
                <option value="Other programmes">Other programmes & community activities</option>
              </select>
              {form.fieldErrors.programme && <span className="field-error">{form.fieldErrors.programme}</span>}
              </label>
            </div>
            <details className="registration-message">
              <summary>Add a message (optional)</summary>
              <label>
              Your message
              <textarea name="message" placeholder="What would you like to know?" rows={2} maxLength={5000} aria-invalid={Boolean(form.fieldErrors.message)} />
              {form.fieldErrors.message && <span className="field-error">{form.fieldErrors.message}</span>}
              </label>
            </details>
            <label className="consent-label">
              <input name="consent" type="checkbox" required value="true" />
              <span>{REGISTRATION_CONSENT.request} <a href="/privacy#registration">How we use your information</a></span>
            </label>
            <details className="registration-updates">
              <summary>
                <span className="updates-heading">
                  <span className="updates-title">Event updates <span className="updates-optional">(optional)</span></span>
                  <span className="updates-description">{updatesSummary}</span>
                </span>
                <span className="updates-action">
                  <span className="updates-show">Show options</span>
                  <span className="updates-hide">Hide options</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </span>
              </summary>
              <fieldset>
                <legend>Choose how you’d like to hear from us</legend>
                <label><input name="emailUpdates" type="checkbox" value="true" checked={emailUpdates} onChange={event => setEmailUpdates(event.target.checked)} /><span>{REGISTRATION_CONSENT.emailUpdates}</span></label>
                <label><input name="smsUpdates" type="checkbox" value="true" checked={smsUpdates} onChange={event => setSmsUpdates(event.target.checked)} /><span>{REGISTRATION_CONSENT.smsUpdates}</span></label>
                <p className="registration-sms-disclosure">{REGISTRATION_CONSENT.smsDisclosure} <a href="/privacy#updates">Update preferences</a></p>
              </fieldset>
            </details>
            {form.isError && (
              <p className="field-error" role="alert">
                {form.errorStatus === 429
                  ? 'Too many requests. Please wait a few minutes and try again.'
                  : 'Your registration could not be sent. Please check your details and connection, then try again.'}
              </p>
            )}
            <SpamCheck verification={form.turnstile} />
            <button className="button button-light submit-button" disabled={form.isSubmitting || !form.turnstile.isVerified} type="submit">
              {form.isSubmitting ? 'Registering…' : 'Register for details'}<ArrowUpRight size={18} />
            </button>
            <p className="registration-parent-note">For adults and parents or guardians. Please use your own contact details.</p>
          </form>
        )}
      </div>
    </section>
  );
}
