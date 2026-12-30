import type { SubmissionDb } from './submission-store.server';
import type { MemberIdentity, MemberRegistration } from './member-events';

export async function readMemberRegistrations(db: SubmissionDb, member: MemberIdentity): Promise<MemberRegistration[]> {
  const result = await db.prepare(`SELECT payload FROM submissions
    WHERE collection = ? AND (
      json_extract(payload, '$.accountId') = ? OR (
        ? = 1 AND coalesce(json_extract(payload, '$.accountId'), '') = ''
        AND lower(trim(json_extract(payload, '$.email'))) = ?
      )
    ) ORDER BY created DESC`)
    .bind('registrations', member.id, member.verified && Boolean(member.email.trim()) ? 1 : 0, member.email.trim().toLowerCase())
    .all<{ payload: string }>();
  return result.results.map(row => JSON.parse(row.payload) as MemberRegistration);
}
