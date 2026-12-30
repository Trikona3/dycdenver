/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const collection = app.findCollectionByNameOrId('registrations');
  const eventField = collection.fields.getByName('event');
  let changed = false;

  if (eventField.maxSelect !== 2) {
    eventField.maxSelect = 2;
    changed = true;
  }
  if (!collection.fields.getByName('gitaPledge')) {
    collection.fields.add(new BoolField({ name: 'gitaPledge' }));
    changed = true;
  }

  if (changed) app.save(collection);
}, () => {
  // Keep submitted selections and pledge data if the web form is rolled back.
});
