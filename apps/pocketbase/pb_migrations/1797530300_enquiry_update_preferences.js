/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const collection = app.findCollectionByNameOrId('enquiries');
  const fields = [
    new BoolField({ name: 'emailUpdates' }),
    new BoolField({ name: 'smsUpdates' }),
    new TextField({ name: 'consentVersion', max: 30 }),
    new TextField({ name: 'consentText', max: 5000 }),
    new DateField({ name: 'consentRecordedAt' }),
  ];
  for (const field of fields) {
    if (!collection.fields.getByName(field.name)) collection.fields.add(field);
  }
  app.save(collection);
}, () => {
  // Preserve permission history on rollback. Existing records default to no updates.
});
