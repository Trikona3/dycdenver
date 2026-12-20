/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const collection = app.findCollectionByNameOrId('events');
  const existing = app.findRecordsByFilter(
    'events',
    "(title = 'Sampoorna Bhagavad Geeta' || title = 'Sampoorna Gita Parayanam') && date >= '2026-12-20 00:00:00Z' && date < '2026-12-21 00:00:00Z'",
    'created',
    1,
    0,
  );
  // Reuse the original listing so registrations and shared links stay attached.
  const event = existing.length ? existing[0] : new Record(collection);
  event.set('title', 'Sampoorna Gita Parayanam');
  event.set('type', 'event');
  event.set(
    'summary',
    'A complete recitation of the Bhagavad Gita on the occasion of Gita Jayanthi at SVTC, Castle Rock.',
  );
  event.set(
    'description',
    'Join us for Sampoorna Gita Parayanam, a complete recitation of the Bhagavad Gita, on the occasion of Gita Jayanthi. The gathering will take place at SVTC, Castle Rock, on Sunday, December 20, 2026, from 2:00 PM to 5:00 PM Mountain Time. Please register using the form on this page, or send us a question for more details.',
  );
  // December in Colorado uses MST (UTC-7): 2-5 PM is 21:00-00:00 UTC.
  event.set('date', '2026-12-20 21:00:00.000Z');
  event.set('endDate', '2026-12-21 00:00:00.000Z');
  event.set('location', 'SVTC, Castle Rock');
  app.save(event);
}, () => {
  // Keep published event details and any attached registrations on rollback.
});
