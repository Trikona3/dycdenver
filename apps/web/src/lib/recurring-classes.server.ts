import { DatabaseError as ClientResponseError } from './database.server';
import { pocketbaseAdmin } from './pocketbase-client.server';
import { planSessions, type ClassSeries } from './recurring-classes';
import type { EventItem } from './events';

export async function allSeries(): Promise<ClassSeries[]> {
  const records: ClassSeries[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await pocketbaseAdmin.listRecords<ClassSeries>('class_series', { page, perPage: 500, sort: 'title' });
    records.push(...result.items); totalPages = result.totalPages; page++;
  } while (page <= totalPages);
  return records;
}

export async function syncSeriesSessions(series: ClassSeries, now = new Date()): Promise<void> {
  const planned = planSessions(series, now);
  const wanted = new Map(planned.map(session => [session.occurrenceDate, session]));
  const existing: EventItem[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await pocketbaseAdmin.listRecords<EventItem>('events', {
      filter: pocketbaseAdmin.filter('seriesId = {:id}', { id: series.id }), page, perPage: 500,
    });
    existing.push(...result.items); totalPages = result.totalPages; page++;
  } while (page <= totalPages);
  const fields = {
    title: series.title, type: series.type, summary: series.summary, description: series.description,
    location: series.location, locationUrl: series.locationUrl, imageUrl: series.imageUrl, capacity: series.capacity,
  };
  for (const event of existing) {
    // Past sessions and their registrations retain their identity and details.
    if (new Date(event.date).getTime() < now.getTime()) { wanted.delete(event.occurrenceDate); continue; }
    if (event.isException && series.active && !(series.excludedDates || []).includes(event.occurrenceDate || '') && (!series.untilDate || (event.occurrenceDate || '') <= series.untilDate)) {
      if (event.scheduleCancelled) await pocketbaseAdmin.updateRecord('events', event.id, { cancelled: false, scheduleCancelled: false });
      wanted.delete(event.occurrenceDate); continue;
    }
    const session = wanted.get(event.occurrenceDate);
    const changed = session ? event.cancelled || Object.entries(fields).some(([key, value]) => event[key as keyof EventItem] !== value)
      || new Date(event.date).getTime() !== new Date(session.date).getTime() || new Date(event.endDate).getTime() !== new Date(session.endDate).getTime()
      : !event.cancelled;
    if (changed) await pocketbaseAdmin.updateRecord('events', event.id, session ? { ...fields, ...session, cancelled: false, scheduleCancelled: false } : { cancelled: true, scheduleCancelled: true });
    wanted.delete(event.occurrenceDate);
  }
  for (const session of wanted.values()) {
    try {
      await pocketbaseAdmin.createRecord('events', { ...fields, ...session, seriesId: series.id, isException: false, cancelled: false });
    } catch (error) {
      // A unique series/date index prevents duplicate sessions if an admin save
      // and the daily extension run together. Only ignore an actual duplicate.
      if (!(error instanceof ClientResponseError) || error.status !== 400) throw error;
      const check = await pocketbaseAdmin.listRecords<EventItem>('events', {
        filter: pocketbaseAdmin.filter('seriesId = {:id} && occurrenceDate = {:day}', { id: series.id, day: session.occurrenceDate }), perPage: 1,
      });
      if (!check.items.length) throw error;
    }
  }
}

export async function extendClassSchedules(): Promise<void> {
  for (const series of await allSeries()) await syncSeriesSessions(series);
}
