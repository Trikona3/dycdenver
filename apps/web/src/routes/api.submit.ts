import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { pocketbaseAdmin } from '@/lib/pocketbase-client.server';
import { clientIdentifier, createRateLimiter } from '@/lib/rate-limit.server';
import { verifyTurnstile } from '@/lib/turnstile.server';
import { programmes } from '@/data/programmes';
import { REGISTRATION_CONSENT } from '@/lib/registration-consent';
import { createSubmissionSchema } from '@/lib/submission-validation';
import { submissionDbFrom, saveSubmission } from '@/lib/submission-store.server';
import { pocketbaseAsUser, pocketbasePublic } from '@/lib/pocketbase-public.server';
import logger from '@/lib/logger.server';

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

  const submission = parsed.data;
  const { type, turnstileToken: _token, ...data } = submission;
  const collection = type === 'enquiry' ? 'enquiries' : type === 'registration' ? 'registrations' : 'event_questions';
  // These collections reject direct public writes. Only this validated route creates submissions.
  const recordData: Record<string, unknown> = type === 'enquiry' ? {
    ...data,
    consentVersion: REGISTRATION_CONSENT.version,
    consentText: JSON.stringify(REGISTRATION_CONSENT),
    consentRecordedAt: new Date().toISOString(),
  } : data;
  const db = submissionDbFrom(context);
  if (submission.type === 'registration') {
    const authorization = request.headers.get('authorization');
    if (authorization) {
      const token = authorization.replace(/^Bearer\s+/i, '').trim();
      const auth = await pocketbaseAsUser(request, token);
      if (!auth) return apiError(401, 'Please sign in again before registering with your account.');
      recordData.accountId = auth.user.id;
    }
    const publicClient = pocketbasePublic(request);
    await Promise.all(submission.event.map(eventId => publicClient.getRecord('events', eventId)));
  } else if (submission.type === 'question') {
    await pocketbasePublic(request).getRecord('events', submission.event);
  }
  const record = db
    ? await saveSubmission(db, collection, recordData)
    : await pocketbaseAdmin.createRecord<{ id: string }>(collection, recordData);
  if (submission.type === 'registration') {
    try {
      await pocketbaseAdmin.send('/api/registrations/send-confirmation', {
        method: 'POST',
        body: {
          name: submission.name,
          email: submission.email,
          eventIds: submission.event,
          gitaPledge: submission.gitaPledge,
        },
      });
    } catch (error) {
      logger.error('Registration confirmation email failed', error instanceof Error ? error.stack : error);
      return json({
        error: 'Your registration was saved, but the confirmation email could not be sent. Please contact us instead of submitting again.',
        registrationSaved: true,
        id: record.id,
      }, { status: 502 });
    }
  }
  return json({ ok: true, id: record.id });
});

export const action = submitAction;
export const loader = submitAction;
