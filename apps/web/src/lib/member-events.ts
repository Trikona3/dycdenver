import type { EventItem } from './events';

export type MemberIdentity = { id: string; email: string; verified: boolean };
export type MemberRegistration = { accountId?: string; email?: string; event: string | string[]; created: string };
export type MemberEvent = Pick<EventItem, 'id' | 'title' | 'date' | 'endDate' | 'location' | 'type'> & { registeredAt: string };

export function registrationBelongsToMember(record: MemberRegistration, member: MemberIdentity): boolean {
  if (record.accountId) return record.accountId === member.id;
  return member.verified && Boolean(member.email.trim())
    && record.email?.trim().toLowerCase() === member.email.trim().toLowerCase();
}

export function memberEventIds(records: MemberRegistration[], member: MemberIdentity): string[] {
  return [...new Set(records.filter(record => registrationBelongsToMember(record, member))
    .flatMap(record => Array.isArray(record.event) ? record.event : [record.event])
    .filter(id => typeof id === 'string' && /^[a-z0-9]{15}$/.test(id)))];
}

export function buildMemberEvents(records: MemberRegistration[], events: EventItem[], member: MemberIdentity): MemberEvent[] {
  const dates = new Map<string, string>();
  for (const record of records.filter(record => registrationBelongsToMember(record, member))) {
    for (const id of Array.isArray(record.event) ? record.event : [record.event]) {
      const previous = dates.get(id);
      if (!previous || record.created < previous) dates.set(id, record.created);
    }
  }
  // Return event details only, never registration contact details or remarks.
  return events.filter(event => dates.has(event.id)).map(event => ({
    id: event.id, title: event.title, date: event.date, endDate: event.endDate,
    location: event.location, type: event.type, registeredAt: dates.get(event.id)!,
  })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}
