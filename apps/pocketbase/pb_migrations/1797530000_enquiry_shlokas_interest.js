/// <reference path="../pb_data/types.d.ts" />

// Keep the existing private enquiry collection for programme detail requests.
// Shlokas is already offered on the website and must be accepted by its select field.
migrate((app) => {
  const collection = app.findCollectionByNameOrId('enquiries');
  const programme = collection.fields.getByName('programme');
  if (!programme.values.includes('Shlokas')) {
    programme.values = [...programme.values, 'Shlokas'];
    app.save(collection);
  }
}, () => {
  // Preserve the choice on rollback so existing Shlokas requests stay valid.
});
