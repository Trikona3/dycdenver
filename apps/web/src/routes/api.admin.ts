import PocketBase from 'pocketbase';
import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { pocketbaseAdmin } from '@/lib/pocketbase-client.server';
import { readySubmissionDb, submissionDbFrom } from '@/lib/submission-store.server';
import type { EventItem } from '@/lib/events';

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
      const result = await pocketbaseAdmin.listRecords<EventItem>('events', { perPage: 500 });
      const events = new Map(result.items.map(event => [event.id, event]));
      for (const record of records) {
        const eventIds = Array.isArray(record.event)
          ? record.event.filter((id): id is string => typeof id === 'string')
          : typeof record.event === 'string' ? [record.event] : [];
        record.expand = input.collection === 'registrations'
          ? { event: eventIds.map(id => events.get(id)).filter(Boolean) }
          : { event: events.get(eventIds[0]) };
      }
    }
    return json({ items: [...records, ...legacy].sort((a, b) => String(b.created).localeCompare(String(a.created))) });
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
