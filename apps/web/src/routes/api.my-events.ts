import { ClientResponseError } from 'pocketbase';
import { apiError, json, withApi } from '@/lib/api.server';
import { pocketbaseAsUser, pocketbasePublic } from '@/lib/pocketbase-public.server';
import { pocketbaseAdmin } from '@/lib/pocketbase-client.server';
import { readySubmissionDb, submissionDbFrom } from '@/lib/submission-store.server';
import { readMemberRegistrations } from '@/lib/member-registration-store.server';
import { buildMemberEvents, memberEventIds, type MemberIdentity, type MemberRegistration } from '@/lib/member-events';
import type { EventItem } from '@/lib/events';

const myEvents = withApi(async ({ request, context }) => {
  if (request.method !== 'POST') return apiError(405, 'Method not allowed');
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  const auth = await pocketbaseAsUser(request, token);
  if (!auth) return apiError(401, 'Please sign in again to see your events.');
  const member: MemberIdentity = {
    id: auth.user.id, email: typeof auth.user.email === 'string' ? auth.user.email : '',
    verified: auth.user.verified === true,
  };
  // Existing registration collections are admin-only. This server bridge reads
  // only the authenticated member's records and returns public event fields.
  const filter = member.verified && member.email
    ? pocketbaseAdmin.filter('accountId = {:id} || (accountId = "" && email:lower = {:email})', { id: member.id, email: member.email.trim().toLowerCase() })
    : pocketbaseAdmin.filter('accountId = {:id}', { id: member.id });
  const records: MemberRegistration[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await pocketbaseAdmin.listRecords<MemberRegistration>('registrations', { filter, page, perPage: 500, sort: '-created' });
    records.push(...result.items);
    totalPages = result.totalPages;
    page++;
  } while (page <= totalPages);
  const db = submissionDbFrom(context);
  if (db) {
    await readySubmissionDb(db);
    records.push(...await readMemberRegistrations(db, member));
  }
  const publicClient = pocketbasePublic(request);
  const events = await Promise.all(memberEventIds(records, member).map(async id => {
    try { return await publicClient.getRecord<EventItem>('events', id); }
    catch (error) {
      if (error instanceof ClientResponseError && error.status === 404) return null;
      throw error;
    }
  }));
  return json({ items: buildMemberEvents(records, events.filter((event): event is EventItem => event !== null), member) });
});

export const action = myEvents;
export const loader = myEvents;
