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
import type { EventItem } from '@/lib/events';
import { denverDay, safeWhatsappUrl, type ClassSeries } from '@/lib/recurring-classes';
import { sendEmail } from '@/lib/transactional-email.server';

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
  let whatsappUrl = '';
  if (submission.type === 'registration') {
    const authorization = request.headers.get('authorization');
    if (authorization) {
      const token = authorization.replace(/^Bearer\s+/i, '').trim();
      const auth = await pocketbaseAsUser(request, token);
      if (!auth) return apiError(401, 'Please sign in again before registering with your account.');
      recordData.accountId = auth.user.id;
    }
    if (submission.registrationKind === 'series') {
      const series = await pocketbaseAdmin.getRecord<ClassSeries>('class_series', submission.seriesId!);
      if (!series.active || (series.untilDate && series.untilDate < denverDay())) return apiError(400, 'This class is not accepting registrations right now.');
      recordData.seriesId = series.id;
      whatsappUrl = safeWhatsappUrl(series.whatsappUrl);
    } else {
      const selected = await Promise.all(submission.event.map(eventId => pocketbaseAdmin.getRecord<EventItem>('events', eventId)));
      if (selected.some(event => event.cancelled || new Date(event.endDate || event.date).getTime() < Date.now())) return apiError(400, 'Choose an upcoming session that has not been cancelled.');
      const parents = new Map<string, ClassSeries>();
      for (const event of selected) {
        if (!event.seriesId) continue;
        let series = parents.get(event.seriesId);
        if (!series) { series = await pocketbaseAdmin.getRecord<ClassSeries>('class_series', event.seriesId); parents.set(series.id, series); }
        if (!series.active || (series.excludedDates || []).includes(event.occurrenceDate || '') || (series.untilDate && (event.occurrenceDate || '') > series.untilDate)) return apiError(400, 'This class session is no longer available. Choose another date.');
      }
      // The series association comes from the selected session, never from a
      // caller-supplied class ID. A one-off remains a session registration.
      recordData.seriesId = selected.length === 1 ? selected[0].seriesId || '' : '';
      if (selected.length === 1) {
        const event = selected[0];
        whatsappUrl = safeWhatsappUrl(event.whatsappUrl);
        if (!whatsappUrl && event.seriesId) whatsappUrl = safeWhatsappUrl(parents.get(event.seriesId)?.whatsappUrl);
      }
    }
  } else if (submission.type === 'question') {
    await pocketbasePublic(request).getRecord('events', submission.event);
  }
  const record = db
    ? await saveSubmission(db, collection, recordData)
    : await pocketbaseAdmin.createRecord<{ id: string }>(collection, recordData);
  if (submission.type === 'registration') {
    try {
      const titles = submission.registrationKind === 'series'
        ? [(await pocketbaseAdmin.getRecord<ClassSeries>('class_series', String(recordData.seriesId))).title]
        : (await Promise.all(submission.event.map(id => pocketbaseAdmin.getRecord<EventItem>('events', id)))).map(event => event.title);
      await sendEmail(submission.email, 'Your Om Yoga Denver registration', `Namaste ${submission.name},\n\n${submission.registrationKind === 'series' ? 'You have joined' : 'You are registered for'}:\n${titles.join('\n')}\n\nAll classes and programmes are free.\n\nOm Yoga Denver`);
    } catch (error) {
      logger.error('Registration confirmation email failed', error instanceof Error ? error.stack : error);
      return json({
        error: 'Your registration was saved, but the confirmation email could not be sent. Please contact us instead of submitting again.',
        registrationSaved: true,
        id: record.id,
        whatsappUrl,
      }, { status: 502 });
    }
  }
  return json({ ok: true, id: record.id, ...(submission.type === 'registration' ? { whatsappUrl } : {}) });
});

export const action = submitAction;
export const loader = submitAction;
