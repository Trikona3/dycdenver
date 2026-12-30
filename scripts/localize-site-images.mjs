import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const sourceFile = 'apps/web/src/data/images.ts';
let source = await readFile(sourceFile, 'utf8');
const urls = [...new Set(source.match(/https:\/\/images\.hostinger\.com\/[a-f0-9-]+\/[a-f0-9-]+\.png(?:\?width=\d+)?/g) || [])];
await mkdir('apps/web/public/images', { recursive: true });
const replacements = new Map();
for (let offset = 0; offset < urls.length; offset += 4) {
  await Promise.all(urls.slice(offset, offset + 4).map(async value => {
    const url = new URL(value); const width = url.searchParams.get('width');
    const name = `${path.basename(url.pathname, '.png')}${width ? `-${width}` : ''}.png`;
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error('An existing image could not be copied');
    await writeFile(path.join('apps/web/public/images', name), new Uint8Array(await response.arrayBuffer()));
    replacements.set(value, `/images/${name}`);
  }));
}
for (const value of [...urls].sort((a, b) => b.length - a.length)) source = source.replaceAll(value, replacements.get(value));
await writeFile(sourceFile, source);
console.log(`Copied ${urls.length} existing image variants into Cloudflare static assets.`);
