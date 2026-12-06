migrate((app) => {
  let collection;
  try { collection = app.findCollectionByNameOrId('enquiries'); } catch (_) {
    collection = new Collection({
      name: 'enquiries', type: 'base',
      listRule: null, viewRule: null, createRule: '@request.body.consent = true', updateRule: null, deleteRule: null,
      fields: [
        { name: 'name', type: 'text', required: true, max: 150 },
        { name: 'email', type: 'email', required: true },
        { name: 'programme', type: 'select', required: true, maxSelect: 1, values: ['Not sure yet', 'Gita Chanting', 'Bhajans', 'Datta Kriya Yoga', 'Bala Datta for Children', 'Music for Meditation', 'Other programmes'] },
        { name: 'message', type: 'text', required: true, max: 5000 },
        { name: 'consent', type: 'bool', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
      ]
    });
    app.save(collection);
  }
}, (app) => {
  const collection = app.findCollectionByNameOrId('enquiries');
  app.delete(collection);
});
