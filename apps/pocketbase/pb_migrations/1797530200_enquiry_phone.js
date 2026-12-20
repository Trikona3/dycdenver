/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const collection = app.findCollectionByNameOrId('enquiries');
  if (!collection.fields.getByName('phone')) {
    collection.fields.add(new TextField({ name: 'phone', max: 30 }));
    app.save(collection);
  }
}, () => {
  // Preserve submitted phone numbers when rolling back the web interface.
});
