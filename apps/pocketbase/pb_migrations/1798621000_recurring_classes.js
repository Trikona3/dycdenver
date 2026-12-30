/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  let series;
  try { series = app.findCollectionByNameOrId('class_series'); }
  catch (_) {
    series = new Collection({
      name: 'class_series', type: 'base', listRule: '', viewRule: '',
      createRule: "@request.auth.role = 'admin'", updateRule: "@request.auth.role = 'admin'", deleteRule: null,
      fields: [
        { name: 'title', type: 'text', required: true, max: 200 },
        { name: 'type', type: 'select', maxSelect: 1, values: ['class', 'event'], required: true },
        { name: 'summary', type: 'text', max: 300 }, { name: 'description', type: 'text', max: 5000 },
        { name: 'location', type: 'text', max: 200 }, { name: 'locationUrl', type: 'url' }, { name: 'imageUrl', type: 'url' },
        { name: 'capacity', type: 'number', min: 0 },
        { name: 'startDate', type: 'text', required: true, max: 10 }, { name: 'startTime', type: 'text', required: true, max: 5 },
        { name: 'durationMinutes', type: 'number', min: 15, max: 720 },
        { name: 'weekInterval', type: 'number', min: 1, max: 2 },
        { name: 'weekdays', type: 'select', maxSelect: 7, values: ['0','1','2','3','4','5','6'] },
        { name: 'untilDate', type: 'text', max: 10 }, { name: 'excludedDates', type: 'json', maxSize: 10000 },
        { name: 'active', type: 'bool' }, { name: 'whatsappUrl', type: 'url', hidden: true },
        { name: 'sourceEventId', type: 'text', max: 15, hidden: true },
        { name: 'created', type: 'autodate', onCreate: true }, { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_class_series_source ON class_series (sourceEventId) WHERE sourceEventId != ''"],
    });
    app.save(series);
  }
  const events = app.findCollectionByNameOrId('events');
  for (const field of [
    new TextField({ name: 'seriesId', max: 15 }), new TextField({ name: 'occurrenceDate', max: 10 }),
    new BoolField({ name: 'isException' }), new BoolField({ name: 'cancelled' }),
    new BoolField({ name: 'scheduleCancelled' }),
    new URLField({ name: 'whatsappUrl', hidden: true }),
  ]) if (!events.fields.getByName(field.name)) events.fields.add(field);
  const index = "CREATE UNIQUE INDEX idx_events_series_occurrence ON events (seriesId, occurrenceDate) WHERE seriesId != ''";
  if (!events.indexes.some(value => String(value).includes('idx_events_series_occurrence'))) events.indexes.push(index);
  app.save(events);
  const registrations = app.findCollectionByNameOrId('registrations');
  registrations.fields.getByName('event').required = false;
  registrations.fields.getByName('phone').required = false;
  for (const field of [new TextField({ name: 'seriesId', max: 15 }), new SelectField({ name: 'registrationKind', maxSelect: 1, values: ['session', 'series'] })]) {
    if (!registrations.fields.getByName(field.name)) registrations.fields.add(field);
  }
  app.save(registrations);
}, () => { /* Preserve classes, exceptions and enrolment history on rollback. */ });
