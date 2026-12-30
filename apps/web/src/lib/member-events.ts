import type { EventItem } from './events';
import { safeWhatsappUrl, seriesSchedule, type ClassSeries } from './recurring-classes.ts';

export type MemberIdentity = { id: string; email: string; verified: boolean };
export type MemberRegistration = { accountId?: string; email?: string; event: string | string[]; created: string; registrationKind?: string; seriesId?: string };
export type MemberEvent = Pick<EventItem, 'id' | 'title' | 'date' | 'endDate' | 'location' | 'type'> & { registeredAt: string; cancelled?: boolean; whatsappUrl?: string };
export type MemberClass = { id: string; title: string; schedule: string; active: boolean; registeredAt: string; whatsappUrl: string; nextSession: Pick<EventItem, 'id' | 'date' | 'location'> | null };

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

export function memberSeriesIds(records: MemberRegistration[], member: MemberIdentity): string[] {
  return [...new Set(records.filter(record => registrationBelongsToMember(record, member) && record.registrationKind === 'series')
    .map(record => record.seriesId).filter((id): id is string => typeof id === 'string' && /^[a-z0-9]{15}$/.test(id)))];
}

export function buildMemberClasses(records: MemberRegistration[], series: ClassSeries[], sessions: EventItem[], member: MemberIdentity, now = new Date()): MemberClass[] {
  const owned = records.filter(record => registrationBelongsToMember(record, member) && record.registrationKind === 'series');
  return series.filter(item => owned.some(record => record.seriesId === item.id)).map(item => {
    const next = item.active ? sessions.filter(event => event.seriesId === item.id && !event.cancelled && new Date(event.date) >= now)
      .sort((a, b) => a.date.localeCompare(b.date))[0] : undefined;
    return { id: item.id, title: item.title, schedule: seriesSchedule(item), active: item.active,
      registeredAt: owned.filter(record => record.seriesId === item.id).map(record => record.created).sort()[0],
      whatsappUrl: safeWhatsappUrl(item.whatsappUrl), nextSession: next ? { id: next.id, date: next.date, location: next.location } : null };
  }).sort((a, b) => a.title.localeCompare(b.title));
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
    ...(event.cancelled ? { cancelled: true } : {}),
    ...(safeWhatsappUrl(event.whatsappUrl) ? { whatsappUrl: safeWhatsappUrl(event.whatsappUrl) } : {}),
  })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}
