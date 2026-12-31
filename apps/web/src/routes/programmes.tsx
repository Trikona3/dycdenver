import type { Route } from './+types/programmes';
import { Programmes } from '@/components/home/programmes';
import { seo } from '@/lib/seo';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'All Programs | Om Yoga Denver',
    description: 'Explore Gita Chanting, Bhajans, Datta Kriya Yoga, Bala Datta, music for meditation and daily prayers with Om Yoga Denver.',
  });
}

export default function ProgrammesPage() {
  return <main className="programmes-directory"><Programmes standalone /></main>;
}
