import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { pocketbaseAdmin } from '@/lib/pocketbase-client.server';
import { clientIdentifier, createRateLimiter } from '@/lib/rate-limit.server';
import { verifyTurnstile } from '@/lib/turnstile.server';
import { programmes } from '@/data/programmes';
import { REGISTRATION_CONSENT } from '@/lib/registration-consent';
import { createSubmissionSchema } from '@/lib/submission-validation';
import { submissionDbFrom, saveSubmission } from '@/lib/submission-store.server';
import { pocketbasePublic } from '@/lib/pocketbase-public.server';

const schema = createSubmissionSchema(programmes.map(item => item.title));
const allowSubmission = createRateLimiter({ maxRequests: 5, windowSeconds: 600 });

const submitAction = withApi(async ({ request, context }) => {
  if (request.method !== 'POST') return apiError(405, 'Method not allowed');
  if (!await allowSubmission(clientIdentifier(request))) {
    return json({ error: 'Too many requests. Please wait a few minutes and try again.' }, {
      status: 429, headers: { 'Retry-After': '600' },
    });
  }
  const parsed = schema.safeParse(await readJsonBody(request));
  if (!parsed.success) return apiError(400, 'Please check your details. Use plain text without HTML tags, keep remarks within 2,000 characters, and complete the spam verification.');
  await verifyTurnstile(parsed.data.turnstileToken, request);

  const { type, turnstileToken: _token, ...data } = parsed.data;
  const collection = type === 'enquiry' ? 'enquiries' : type === 'registration' ? 'registrations' : 'event_questions';
  // These collections reject direct public writes. Only this validated route creates submissions.
  const recordData = type === 'enquiry' ? {
    ...data,
    consentVersion: REGISTRATION_CONSENT.version,
    consentText: JSON.stringify(REGISTRATION_CONSENT),
    consentRecordedAt: new Date().toISOString(),
  } : data;
  const db = submissionDbFrom(context);
  if (db && 'event' in data) {
    await pocketbasePublic(request).getRecord('events', data.event);
  }
  const record = db
    ? await saveSubmission(db, collection, recordData)
    : await pocketbaseAdmin.createRecord<{ id: string }>(collection, recordData);
  return json({ ok: true, id: record.id });
});

export const action = submitAction;
export const loader = submitAction;
