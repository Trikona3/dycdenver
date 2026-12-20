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

export default function HomePage() {
  const [programme, setProgramme] = useState('Not sure yet');
  return (
    <main className="home-page">
      <Hero />
      <div className="home-section"><Programmes onEnquire={setProgramme} /></div>
      <div className="home-section"><About /></div>
      <div className="home-section"><Community onEnquire={setProgramme} /></div>
      <div className="home-section"><Faq /></div>
      <div className="home-section"><Contact programme={programme} onProgrammeChange={setProgramme} /></div>
    </main>
  );
}
