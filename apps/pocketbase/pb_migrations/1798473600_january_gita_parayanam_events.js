/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const collection = app.findCollectionByNameOrId('events');
  const sessions = [
    {
      title: 'Srimad Bhagavad Gita Parayanam - Chapters 1-9',
      chapters: '1-9',
      day: 'Friday, January 1, 2027',
      date: '2027-01-02 02:00:00.000Z',
      endDate: '2027-01-02 03:15:00.000Z',
    },
    {
      title: 'Srimad Bhagavad Gita Parayanam - Chapters 10-18',
      chapters: '10-18',
      day: 'Thursday, January 14, 2027',
      date: '2027-01-15 02:00:00.000Z',
      endDate: '2027-01-15 03:15:00.000Z',
    },
  ];

  for (const session of sessions) {
    // Match the session before creating it so reapplying cannot duplicate listings.
    const existing = app.findRecordsByFilter(
      'events',
      'title = {:title} && date = {:date}',
      'created',
      1,
      0,
      { title: session.title, date: session.date },
    );
    if (existing.length) continue;

    const event = new Record(collection);
    event.set('title', session.title);
    event.set('type', 'event');
    event.set(
      'summary',
      `Join Om Yoga Denver for chapters ${session.chapters} of Srimad Bhagavad Gita Parayanam at Sai Baba Temple. All are welcome to chant or listen.`,
    );
    event.set(
      'description',
      `Om Yoga Denver invites you to Srimad Bhagavad Gita Parayanam at Sai Baba Temple on ${session.day}, from 7:00 PM to 8:15 PM Mountain Standard Time. We will recite chapters ${session.chapters}. All are welcome to chant or listen. Begin the year with a pledge to learn Gita chanting and share it with others. Please use the registration form on this page to register for reciting.`,
    );
    // January in Denver uses MST (UTC-7); the UTC dates fall on the next day.
    event.set('date', session.date);
    event.set('endDate', session.endDate);
    event.set('location', 'Sai Baba Temple');
    app.save(event);
  }
}, () => {
  // Keep event links and any attached registrations if the code is rolled back.
});
