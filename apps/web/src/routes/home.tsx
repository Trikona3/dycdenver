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
import { GitaParayanamPopup } from '@/components/events/gita-parayanam-popup';
import { Upcoming } from '@/components/home/upcoming';
import { Volunteer } from '@/components/home/volunteer';
import { EventCalendar } from '@/components/events/event-calendar';
import { EventsPage } from '@/components/events/events-page';
import { listPublicEvents } from '@/lib/events.server';
import { distinctClassEvents, getJanuaryGitaParayanamEvents, isPast } from '@/lib/events';

export async function loader({ request }: Route.LoaderArgs) {
  const now = new Date();
  const today = now.toISOString();
  try {
    const events = await listPublicEvents(request);
    return {
      events,
      today,
      upcoming: distinctClassEvents(events.filter(event => event.type === 'class' && !isPast(event, now))).slice(0, 3),
      scheduleUnavailable: false,
      gitaEvents: getJanuaryGitaParayanamEvents(events),
    };
  } catch (error) {
    console.error('Unable to load events for the homepage.', error);
    return { events: [], today, upcoming: [], scheduleUnavailable: true, gitaEvents: [] };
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
  const [programme, setProgramme] = useState('Not sure yet');
  return (
    <main className="home-page">
      <GitaParayanamPopup events={loaderData.gitaEvents} />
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
