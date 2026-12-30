import { apiError, json } from './api.server';
import { pocketbaseAdmin } from './pocketbase-client.server';
import { allSeries, syncSeriesSessions } from './recurring-classes.server';
import { classSeriesSchema, eventEditSchema } from './class-validation';
import { denverDay, planSessions, type ClassSeries } from './recurring-classes';
import type { EventItem } from './events';
import logger from './logger.server';

const validId = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9]{15}$/.test(value);

/** Invoked only after the admin endpoint has verified the caller's role. */
export async function classAdminAction(input: Record<string, unknown>): Promise<Response | null> {
  if (input.operation === 'list_series') return json({ items: await allSeries() });
  if (input.operation === 'list_events') {
    const items: EventItem[] = [];
    let page = 1; let pages = 1;
    do {
      const result = await pocketbaseAdmin.listRecords<EventItem>('events', { page, perPage: 500, sort: '-date' });
      items.push(...result.items); pages = result.totalPages; page++;
    } while (page <= pages);
    return json({ items });
  }
  if (input.operation === 'save_series') {
    const parsed = classSeriesSchema.safeParse(input.data);
    if (!parsed.success) return apiError(400, parsed.error.issues[0]?.message || 'Check the class schedule.');
    if (input.id && !validId(input.id)) return apiError(400, 'Invalid class.');
    try { planSessions({ ...parsed.data, id: typeof input.id === 'string' ? input.id : '' }); }
    catch (error) { return apiError(400, error instanceof Error ? error.message : 'Check the class times.'); }
    if (input.sourceEventId && !validId(input.sourceEventId)) return apiError(400, 'Invalid source class.');
    const source = validId(input.sourceEventId) ? await pocketbaseAdmin.getRecord<EventItem>('events', input.sourceEventId) : null;
    if (source && (source.type !== 'class' || input.id)) return apiError(400, 'Choose an existing single class to convert.');
    // A saved source association makes retrying a partially completed conversion
    // reuse its class master rather than create a second recurring class.
    const previous = source ? await pocketbaseAdmin.listRecords<ClassSeries>('class_series', { filter: pocketbaseAdmin.filter('sourceEventId = {:id}', { id: source.id }), perPage: 1 }) : null;
    const targetId = validId(input.id) ? input.id : source?.seriesId || previous?.items[0]?.id;
    const saved = targetId
      ? await pocketbaseAdmin.updateRecord<ClassSeries>('class_series', targetId, parsed.data)
      : await pocketbaseAdmin.createRecord<ClassSeries>('class_series', { ...parsed.data, ...(source ? { sourceEventId: source.id } : {}) });
    if (source && !source.seriesId) await pocketbaseAdmin.updateRecord('events', source.id, { seriesId: saved.id, occurrenceDate: denverDay(new Date(source.date)), isException: false });
    try { await syncSeriesSessions(saved); }
    catch (error) {
      logger.error('Class saved but session scheduling needs retry', error);
      return json({ ok: true, id: saved.id, warning: 'The class was saved, but some dates could not be scheduled. Open Manage dates and refresh the next three months.' });
    }
    return json({ ok: true, id: saved.id });
  }
  if (input.operation === 'extend_series' && validId(input.id)) {
    await syncSeriesSessions(await pocketbaseAdmin.getRecord<ClassSeries>('class_series', input.id));
    return json({ ok: true });
  }
  if (input.operation === 'save_event') {
    const parsed = eventEditSchema.safeParse(input.data);
    if (!parsed.success) return apiError(400, parsed.error.issues[0]?.message || 'Check the event details.');
    if (input.id && !validId(input.id)) return apiError(400, 'Invalid event.');
    if (validId(input.id)) {
      const current = await pocketbaseAdmin.getRecord<EventItem>('events', input.id);
      if (current.seriesId && new Date(current.date).getTime() <= Date.now()) return apiError(400, 'Past class sessions stay in history. Edit a future session instead.');
      await pocketbaseAdmin.updateRecord('events', input.id, { ...parsed.data, ...(current.seriesId ? { isException: true } : {}) });
    } else await pocketbaseAdmin.createRecord('events', parsed.data);
    return json({ ok: true });
  }
  if (input.operation === 'set_session_status' && validId(input.id) && typeof input.cancelled === 'boolean') {
    const event = await pocketbaseAdmin.getRecord<EventItem>('events', input.id);
    if (!event.seriesId || new Date(event.date).getTime() <= Date.now()) return apiError(400, 'Choose a future recurring session.');
    if (!input.cancelled) {
      const series = await pocketbaseAdmin.getRecord<ClassSeries>('class_series', event.seriesId);
      if (!series.active || (series.untilDate && (event.occurrenceDate || '') > series.untilDate)) return apiError(400, 'Update the class schedule before restoring this date.');
      if ((series.excludedDates || []).includes(event.occurrenceDate || '')) await pocketbaseAdmin.updateRecord('class_series', series.id, { excludedDates: series.excludedDates.filter(day => day !== event.occurrenceDate) });
    }
    await pocketbaseAdmin.updateRecord('events', event.id, { cancelled: input.cancelled, isException: true, scheduleCancelled: false });
    return json({ ok: true });
  }
  return null;
}
