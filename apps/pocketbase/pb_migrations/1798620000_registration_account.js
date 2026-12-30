/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const registrations = app.findCollectionByNameOrId('registrations');
  if (!registrations.fields.getByName('accountId')) {
    registrations.fields.add(new TextField({ name: 'accountId', max: 15, pattern: '^[a-z0-9]{15}$' }));
    app.save(registrations);
  }
}, (app) => {
  const registrations = app.findCollectionByNameOrId('registrations');
  registrations.fields.removeByName('accountId');
  app.save(registrations);
});
