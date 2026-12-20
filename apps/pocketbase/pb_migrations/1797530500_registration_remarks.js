/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const collection = app.findCollectionByNameOrId('registrations');
  if (!collection.fields.getByName('remarks')) {
    collection.fields.add(new TextField({ name: 'remarks', max: 2000 }));
    app.save(collection);
  }
}, () => {
  // Preserve submitted remarks when rolling back the web interface.
});
