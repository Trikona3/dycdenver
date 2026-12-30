import PocketBase from 'pocketbase';
import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { pocketbaseAdmin } from '@/lib/pocketbase-client.server';
import { readySubmissionDb, submissionDbFrom } from '@/lib/submission-store.server';
import type { EventItem } from '@/lib/events';
import { classAdminAction } from '@/lib/class-admin.server';
import type { ClassSeries } from '@/lib/recurring-classes';

const allowedCollections = new Set(['registrations', 'event_questions', 'enquiries']);

const adminAction = withApi(async ({ request, context }) => {
  if (request.method !== 'POST') return apiError(405, 'Method not allowed');
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) return apiError(401, 'Please sign in.');
  const authClient = new PocketBase(process.env.POCKETBASE_URL || 'http://localhost:8090');
  authClient.authStore.save(token, null);
  try {
    const auth = await authClient.collection('users').authRefresh();
    if (auth.record.role !== 'admin') return apiError(403, 'Administrator access is required.');
  } catch {
    try {
      const auth = await authClient.collection('_superusers').authRefresh();
      if (auth.record.collectionName !== '_superusers') return apiError(403, 'Administrator access is required.');
    } catch {
      return apiError(401, 'Please sign in again.');
    }
  }
  const input = await readJsonBody<Record<string, unknown>>(request);
  const classResult = await classAdminAction(input);
  if (classResult) return classResult;
  const db = submissionDbFrom(context);
  if (db) await readySubmissionDb(db);

  if (input.operation === 'list' && typeof input.collection === 'string' && allowedCollections.has(input.collection)) {
    const legacy: Record<string, unknown>[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const result = await pocketbaseAdmin.listRecords<Record<string, unknown>>(input.collection, { page, perPage: 500, sort: '-created', expand: 'event' });
      legacy.push(...result.items);
      totalPages = result.totalPages;
      page += 1;
    } while (page <= totalPages);
    const stored = db ? await db.prepare('SELECT payload FROM submissions WHERE collection = ? ORDER BY created DESC').bind(input.collection).all<{ payload: string }>() : { results: [] };
    const records = stored.results.map(row => JSON.parse(row.payload) as Record<string, unknown>);
    if (records.some(record => record.event)) {
      const ids = [...new Set(records.flatMap(record => Array.isArray(record.event) ? record.event : typeof record.event === 'string' ? [record.event] : []).filter((id): id is string => typeof id === 'string' && /^[a-z0-9]{15}$/.test(id)))];
      const details = await Promise.all(ids.map(id => pocketbaseAdmin.getRecord<EventItem>('events', id).catch(() => null)));
      const events = new Map(details.filter((event): event is EventItem => Boolean(event)).map(event => [event.id, { id: event.id, title: event.title }]));
      for (const record of records) {
        const eventIds = Array.isArray(record.event)
          ? record.event.filter((id): id is string => typeof id === 'string')
          : typeof record.event === 'string' ? [record.event] : [];
        record.expand = input.collection === 'registrations'
          ? { event: eventIds.map(id => events.get(id)).filter(Boolean) }
          : { event: events.get(eventIds[0]) };
      }
    }
    const combined = [...records, ...legacy];
    if (input.collection === 'registrations') {
      const ids = [...new Set(combined.filter(record => record.registrationKind === 'series').map(record => record.seriesId).filter((id): id is string => typeof id === 'string' && /^[a-z0-9]{15}$/.test(id)))];
      const details = await Promise.all(ids.map(id => pocketbaseAdmin.getRecord<ClassSeries>('class_series', id).catch(() => null)));
      const titles = new Map(details.filter((item): item is ClassSeries => Boolean(item)).map(item => [item.id, item.title]));
      for (const record of combined) if (record.registrationKind === 'series') record.seriesTitle = titles.get(String(record.seriesId)) || 'Class no longer available';
    }
    return json({ items: combined.sort((a, b) => String(b.created).localeCompare(String(a.created))) });
  }

  if (input.operation === 'answer' && typeof input.id === 'string' && /^[a-z0-9]{15}$/.test(input.id) && typeof input.answer === 'string') {
    const answer = input.answer.trim();
    if (answer.length > 2000 || /[<>]/u.test(answer) || /\p{Cc}/u.test(answer.replace(/[\t\r\n]/gu, ''))) return apiError(400, 'Use plain text, up to 2,000 characters.');
    const stored = db ? await db.prepare('SELECT payload FROM submissions WHERE id = ? AND collection = ?').bind(input.id, 'event_questions').first<{ payload: string }>() : null;
    if (stored && db) {
      const record = { ...JSON.parse(stored.payload), answer, answered: true, updated: new Date().toISOString() };
      await db.prepare('UPDATE submissions SET payload = ? WHERE id = ?').bind(JSON.stringify(record), input.id).run();
    } else await pocketbaseAdmin.updateRecord('event_questions', input.id, { answer, answered: true });
    return json({ ok: true });
  }

  if (input.operation === 'delete_event' && typeof input.id === 'string' && /^[a-z0-9]{15}$/.test(input.id)) {
    const event = await pocketbaseAdmin.getRecord<EventItem>('events', input.id);
    if (event.seriesId) return apiError(400, 'Cancel a recurring session instead of deleting it.');
    await pocketbaseAdmin.deleteRecord('events', input.id);
    if (db) {
      await db.prepare(
        "DELETE FROM submissions WHERE collection = 'registrations' AND (json_extract(payload, '$.event') = ? OR EXISTS (SELECT 1 FROM json_each(json_extract(payload, '$.event')) WHERE value = ?))",
      ).bind(input.id, input.id).run();
      await db.prepare("DELETE FROM submissions WHERE collection = 'event_questions' AND json_extract(payload, '$.event') = ?")
        .bind(input.id).run();
    }
    return json({ ok: true });
  }
  return apiError(400, 'Invalid administrative operation.');
});

export const action = adminAction;
export const loader = adminAction;
