/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const collection = app.findCollectionByNameOrId('events');
  const classes = [
    {
      title: 'Bhagavad Gita Classes',
      summary: 'In-person Bhagavad Gita classes starting January 16, 2027, from 4:30 PM to 5:30 PM Denver time.',
      description: 'Bhagavad Gita classes begin on Saturday, January 16, 2027, from 4:30 PM to 5:30 PM Mountain Standard Time. Classes are in person; the venue is to be confirmed. Register for details about the venue and programme schedule.',
      date: '2027-01-16 23:30:00.000Z',
      endDate: '2027-01-17 00:30:00.000Z',
      location: 'In person — venue to be confirmed',
    },
    {
      title: 'Datta Kriya Yoga',
      summary: 'In-person Datta Kriya Yoga starting January 16, 2027, from 9:00 AM to 10:00 AM Denver time.',
      description: 'Datta Kriya Yoga begins on Saturday, January 16, 2027, from 9:00 AM to 10:00 AM Mountain Standard Time. Classes are in person; the venue is to be confirmed. Register for details about the venue and programme schedule.',
      date: '2027-01-16 16:00:00.000Z',
      endDate: '2027-01-16 17:00:00.000Z',
      location: 'In person — venue to be confirmed',
    },
    {
      title: 'Shloka & Stories for Children',
      summary: 'Online shloka and stories for children starting January 17, 2027, from 10:00 AM to 11:00 AM Denver time.',
      description: 'Shloka & Stories for Children begins online on Sunday, January 17, 2027, from 10:00 AM to 11:00 AM Mountain Standard Time. Register for joining details and the programme schedule.',
      date: '2027-01-17 17:00:00.000Z',
      endDate: '2027-01-17 18:00:00.000Z',
      location: 'Online',
    },
  ];

  for (const details of classes) {
    const existing = app.findRecordsByFilter(
      'events', 'title = {:title} && date = {:date}', 'created', 1, 0,
      { title: details.title, date: details.date },
    );
    if (existing.length) continue;
    const event = new Record(collection);
    event.set('type', 'class');
    for (const key of Object.keys(details)) event.set(key, details[key]);
    app.save(event);
  }
}, () => {
  // Preserve published programme links and attached registrations on rollback.
});
