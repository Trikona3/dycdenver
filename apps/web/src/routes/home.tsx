import { useState } from 'react';
import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { programmes, faqs } from '@/data/programmes';
import { Hero } from '@/components/home/hero';
import { Programmes } from '@/components/home/programmes';
import { About } from '@/components/home/about';
import { Community } from '@/components/home/community';
import { Faq } from '@/components/home/faq';
import { Contact } from '@/components/home/contact';
import { Volunteer } from '@/components/home/volunteer';
import { Upcoming } from '@/components/home/upcoming';
import { isPast, type EventItem } from '@/lib/events';
import { listPublicEvents } from '@/lib/events.server';
import { EventCalendar } from '@/components/events/event-calendar';
import { EventsPage } from '@/components/events/events-page';

export async function loader({ request }: Route.LoaderArgs) {
  const requestedProgramme = new URL(request.url).searchParams.get('programme');
  const initialProgramme = requestedProgramme === 'Volunteer opportunities'
    ? requestedProgramme
    : programmes.find(item => item.title === requestedProgramme)?.title ?? 'Not sure yet';
  try {
    const now = new Date();
    const events = await listPublicEvents(request);
    const upcoming = events
      .filter(event => event.type === 'class' && !isPast(event, now))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3);
    return { upcoming, events, today: now.toISOString(), scheduleUnavailable: false, initialProgramme };
  } catch {
    return { upcoming: [] as EventItem[], events: [] as EventItem[], today: new Date().toISOString(), scheduleUnavailable: true, initialProgramme };
  }
}

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Om Yoga Denver | Chanting, Yoga & Community',
    description: 'Find your practice in Denver through Gita Chanting, Bhajans, Datta Kriya Yoga, Bala Datta for children and music for meditation. All journeys welcome.',
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Om Yoga Denver', description: 'Chanting, yoga, music and meaningful learning for the whole family in Denver.' },
      { '@context': 'https://schema.org', '@type': 'Organization', name: 'Om Yoga Denver', areaServed: { '@type': 'City', name: 'Denver, Colorado' } },
      ...programmes.map(programme => ({ '@context': 'https://schema.org', '@type': 'Service', name: programme.title, description: programme.description, provider: { '@type': 'Organization', name: 'Om Yoga Denver' }, areaServed: { '@type': 'City', name: 'Denver, Colorado' } })),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) },
    ],
  });
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
  const [programme, setProgramme] = useState(loaderData.initialProgramme);
  return (
    <main className="home-page">
      <Hero />
      <div className="home-section"><Upcoming events={loaderData.upcoming} unavailable={loaderData.scheduleUnavailable} /></div>
      <div className="home-section"><EventCalendar events={loaderData.events} today={loaderData.today} embedded /></div>
      <div className="home-section"><EventsPage events={loaderData.events} embedded /></div>
      <div className="home-section"><Programmes onEnquire={setProgramme} /></div>
      <div className="home-section"><About /></div>
      <div className="home-section"><Community onEnquire={setProgramme} /></div>
      <div className="home-section"><Volunteer /></div>
      <div className="home-section home-final-row">
        <Faq />
        <Contact programme={programme} onProgrammeChange={setProgramme} />
      </div>
    </main>
  );
}
