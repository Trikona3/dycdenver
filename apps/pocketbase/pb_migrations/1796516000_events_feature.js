/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    // 1. Add a privileged `role` field to the existing users collection and lock it.
    const users = app.findCollectionByNameOrId('users');
    if (!users.fields.getByName('role')) {
      users.fields.add(
        new SelectField({
          name: 'role',
          maxSelect: 1,
          values: ['member', 'admin'],
        }),
      );
    }
    // Public sign-up still works (role omitted defaults to a regular member);
    // self-promotion to admin is blocked via :changed.
    users.createRule = "@request.body.role:isset = false || @request.body.role = 'member'";
    users.updateRule =
      "(id = @request.auth.id && @request.body.role:changed = false) || @request.auth.role = 'admin'";
    app.save(users);

    // 2. Events / classes / announcements — public read, admin-only writes.
    let events;
    try {
      events = app.findCollectionByNameOrId('events');
    } catch (_) {
      events = new Collection({
        name: 'events',
        type: 'base',
        listRule: '',
        viewRule: '',
        createRule: "@request.auth.role = 'admin'",
        updateRule: "@request.auth.role = 'admin'",
        deleteRule: "@request.auth.role = 'admin'",
        fields: [
          { name: 'title', type: 'text', required: true, max: 200 },
          {
            name: 'type',
            type: 'select',
            required: true,
            maxSelect: 1,
            values: ['event', 'class', 'announcement'],
          },
          { name: 'summary', type: 'text', max: 300 },
          { name: 'description', type: 'text', max: 5000 },
          { name: 'date', type: 'date', required: true },
          { name: 'endDate', type: 'date' },
          { name: 'location', type: 'text', max: 200 },
          { name: 'locationUrl', type: 'url' },
          { name: 'imageUrl', type: 'url' },
          { name: 'capacity', type: 'number', min: 0 },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
      });
      app.save(events);
    }

    // 3. Registrations — public create, admin-only read (contact details stay private).
    let registrations;
    try {
      registrations = app.findCollectionByNameOrId('registrations');
    } catch (_) {
      registrations = new Collection({
        name: 'registrations',
        type: 'base',
        listRule: "@request.auth.role = 'admin'",
        viewRule: "@request.auth.role = 'admin'",
        createRule: '',
        updateRule: null,
        deleteRule: "@request.auth.role = 'admin'",
        fields: [
          { name: 'name', type: 'text', required: true, max: 150 },
          { name: 'email', type: 'email', required: true },
          { name: 'phone', type: 'text', required: true, max: 30 },
          {
            name: 'event',
            type: 'relation',
            required: true,
            maxSelect: 1,
            collectionId: events.id,
            cascadeDelete: true,
          },
          { name: 'accountConsent', type: 'bool' },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
      });
      app.save(registrations);
    }

    // 4. Event questions — public create, admin-only read + answer.
    let questions;
    try {
      questions = app.findCollectionByNameOrId('event_questions');
    } catch (_) {
      questions = new Collection({
        name: 'event_questions',
        type: 'base',
        listRule: "@request.auth.role = 'admin'",
        viewRule: "@request.auth.role = 'admin'",
        createRule: '',
        updateRule: "@request.auth.role = 'admin'",
        deleteRule: "@request.auth.role = 'admin'",
        fields: [
          { name: 'name', type: 'text', max: 150 },
          { name: 'email', type: 'email', required: true },
          { name: 'question', type: 'text', required: true, max: 2000 },
          {
            name: 'event',
            type: 'relation',
            required: true,
            maxSelect: 1,
            collectionId: events.id,
            cascadeDelete: true,
          },
          { name: 'answer', type: 'text', max: 5000 },
          { name: 'answered', type: 'bool' },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
      });
      app.save(questions);
    }

    // 5. Seed the Sampoorna Bhagavad Geeta event for Geeta Jayanti (Dec 20).
    const existing = app.findRecordsByFilter(
      'events',
      "title = 'Sampoorna Bhagavad Geeta'",
      '-created',
      1,
      0,
    );
    if (existing.length === 0) {
      const ev = new Record(events);
      ev.set('title', 'Sampoorna Bhagavad Geeta');
      ev.set('type', 'event');
      ev.set(
        'summary',
        'A complete recitation of the Bhagavad Gita on the auspicious occasion of Geeta Jayanti.',
      );
      ev.set(
        'description',
        'Join us for Sampoorna Bhagavad Geeta — a complete recitation of the Bhagavad Gita — at SV Temple, on the occasion of Geeta Jayanti. All are welcome to participate in this sacred chanting of the entire Gita. Please register so we can prepare, and feel free to ask any questions beforehand.',
      );
      ev.set('date', '2026-12-20T09:00:00Z');
      ev.set('endDate', '2026-12-20T17:00:00Z');
      ev.set('location', 'SV Temple, Denver');
      ev.set('capacity', 200);
      app.save(ev);
    }
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('event_questions'));
    } catch (_) {
      /* already gone */
    }
    try {
      app.delete(app.findCollectionByNameOrId('registrations'));
    } catch (_) {
      /* already gone */
    }
    try {
      app.delete(app.findCollectionByNameOrId('events'));
    } catch (_) {
      /* already gone */
    }
  },
);
