import type { Route } from './+types/sitemap.xml';
import { siteOrigin } from '@/lib/site-origin.server';
import { pocketbasePublic } from '@/lib/pocketbase-public.server';
import { programmes } from '@/data/programmes';

type Entry = { path: string; lastmod?: string };

const STATIC_PATHS = ['/', '/events', '/calendar', '/programmes', '/privacy', ...programmes.map(programme => `/programmes/${programme.id}`)];

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => {
    switch (c) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&apos;';
    }
  });
}

async function getDynamicEntries(request: Request): Promise<Entry[]> {
  const entries: Entry[] = [];
  try {
    const pb = pocketbasePublic(request);
    const records = await pb.listRecords<{ id: string; updated?: string }>('events', {
      perPage: 500,
      sort: 'date',
    });
    for (const record of records.items) {
      entries.push({ path: `/events/${record.id}`, lastmod: record.updated });
    }
  } catch {
    // PocketBase unavailable; static paths still serve.
  }
  return entries;
}

export async function loader({ request }: Route.LoaderArgs) {
  const origin = siteOrigin(request);
  const staticEntries: Entry[] = STATIC_PATHS.map((path) => ({ path }));
  const dynamicEntries = await getDynamicEntries(request);
  const all = [...staticEntries, ...dynamicEntries];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all
  .map(
    (entry) =>
      `  <url>\n    <loc>${escapeXml(`${origin}${entry.path}`)}</loc>${entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''}\n  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
