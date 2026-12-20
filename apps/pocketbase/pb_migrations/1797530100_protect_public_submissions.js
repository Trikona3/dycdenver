/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  for (const name of ['enquiries', 'registrations', 'event_questions']) {
    const collection = app.findCollectionByNameOrId(name);
    // The web server verifies Cloudflare tokens before creating these records.
    collection.createRule = null;
    app.save(collection);
  }
}, (app) => {
  const enquiries = app.findCollectionByNameOrId('enquiries');
  enquiries.createRule = '@request.body.consent = true';
  app.save(enquiries);
  for (const name of ['registrations', 'event_questions']) {
    const collection = app.findCollectionByNameOrId(name);
    collection.createRule = '';
    app.save(collection);
  }
});
