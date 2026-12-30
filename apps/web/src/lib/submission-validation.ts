import { z } from 'zod';

// Public forms accept plain text only. Rendering still uses React text nodes:
// input filtering is an extra check, not a substitute for output escaping.
const plainText = (max: number) => z.string().trim().max(max).refine(
  value => !/[<>]/u.test(value) && !/\p{Cc}/u.test(value.replace(/[\t\r\n]/gu, '')),
  'Use plain text without HTML tags or control characters.',
);

export function createSubmissionSchema(programmeTitles: string[]) {
  const name = plainText(150).min(1);
  const email = z.email().max(254);
  const event = z.string().regex(/^[a-z0-9]{15}$/);
  const registrationEvents = z.array(event).max(2).refine(
    events => new Set(events).size === events.length,
    'Choose each recitation date only once.',
  );
  const token = z.string().min(1).max(2048);
  return z.discriminatedUnion('type', [
    z.object({
      type: z.literal('enquiry'), name, email, turnstileToken: token,
      phone: plainText(30).optional(),
      programme: z.enum(['Not sure yet', ...programmeTitles, 'Other programmes']),
      message: plainText(5000).min(1),
      consent: z.literal(true),
      emailUpdates: z.boolean().default(false),
      smsUpdates: z.boolean().default(false),
    }),
    z.object({
      type: z.literal('registration'), name, email, event: registrationEvents.default([]), turnstileToken: token,
      registrationKind: z.enum(['session', 'series']).default('session'),
      seriesId: event.optional(),
      phone: plainText(30).default(''),
      remarks: plainText(2000).default(''),
      accountConsent: z.boolean().optional(),
      gitaPledge: z.boolean().default(false),
    }),
    z.object({
      type: z.literal('question'), email, event, turnstileToken: token,
      name: plainText(150).optional(),
      question: plainText(2000).min(1),
    }),
  ]).superRefine((submission, context) => {
    if (submission.type === 'registration') {
      if (submission.registrationKind === 'series' ? !submission.seriesId || submission.event.length !== 0 : submission.event.length === 0) {
        context.addIssue({ code: 'custom', path: ['event'], message: 'Choose a class or at least one session.' });
      }
    }
    if (submission.type === 'enquiry' && submission.smsUpdates) {
      const digits = (submission.phone || '').replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        context.addIssue({ code: 'custom', path: ['phone'], message: 'Enter a valid phone number for text updates.' });
      }
    }
  });
}
