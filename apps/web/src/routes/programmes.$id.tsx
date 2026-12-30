import type { Route } from './+types/programmes.$id';
import { ArrowUpRight, ArrowLeft, Sparkles, Target, Users } from 'lucide-react';
import { programmes } from '@/data/programmes';
import { images } from '@/data/images';
import { seo } from '@/lib/seo';
import { ShareButtons } from '@/components/events/share-buttons';

export async function loader({ params }: Route.LoaderArgs) {
  const programme = programmes.find(item => item.id === params.id);
  if (!programme) throw new Response('Programme not found.', { status: 404 });
  return { programme };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
  const programme = loaderData?.programme;
  return seo({ matches, location }, programme ? {
    title: `${programme.title} | Om Yoga Denver`,
    description: programme.summary,
  } : {
    title: 'Programme not found | Om Yoga Denver',
    description: 'This programme is unavailable.',
    noindex: true,
  });
}

export default function ProgrammePage({ loaderData }: Route.ComponentProps) {
  const { programme } = loaderData;
  const registerPath = `/?programme=${encodeURIComponent(programme.title)}#connect`;
  return (
    <main className="section-rail programme-page">
      <a className="back-link" href="/#programmes"><ArrowLeft size={16} /> All programs</a>
      <header className="programme-page-head">
        <span className="eyebrow">{programme.category}</span>
        <h1 className="page-title">{programme.title}</h1>
        <p className="programme-page-summary">{programme.summary}</p>
        <p className="free-note">All programs and events are free.</p>
      </header>
      <div className="programme-page-grid">
        <figure className="programme-page-image">
          <img {...images[programme.image]} sizes="(min-width: 900px) 34vw, 100vw" width={680} height={520} alt={`${programme.title} — ${programme.summary}`} />
          <figcaption className="caption-rail">{programme.tag}</figcaption>
        </figure>
        <article className="programme-page-copy">
          <p className="programme-detail-lead">{programme.description}</p>
          <div className="programme-infographic">
            <div className="info-card"><span className="info-icon"><Target size={20} /></span><span className="info-label">THE PRACTICE</span><p className="info-text">{programme.focus}</p></div>
            <div className="info-card"><span className="info-icon"><Users size={20} /></span><span className="info-label">WHO IT’S FOR</span><p className="info-text">{programme.audience}</p></div>
            <div className="info-card"><span className="info-icon"><Sparkles size={20} /></span><span className="info-label">GETTING STARTED</span><p className="info-text">{programme.prepare}</p></div>
          </div>
          <a className="button button-light" href={registerPath}>Register for details <ArrowUpRight size={17} /></a>
          <ShareButtons kind="programme" title={programme.title} path={registerPath} />
        </article>
      </div>
    </main>
  );
}
