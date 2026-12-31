import { apiError, withApi } from '@/lib/api.server';
import { cloudflare } from '@/lib/cloudflare-runtime.server';
import { IMAGE_TYPES } from '@/lib/image-upload';

const readImage = withApi(async ({ request, params }) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return apiError(405, 'Method not allowed');
  const key = params['*'] || '';
  if (!/^(events|classes)\/[a-f0-9-]{36}\.(jpg|png|webp|gif)$/.test(key)) return apiError(404, 'Image not found.');
  const bucket = cloudflare().IMAGES;
  if (!bucket) return apiError(503, 'Image storage is unavailable.');
  const image = await bucket.get(key);
  if (!image || !IMAGE_TYPES.includes(image.httpMetadata?.contentType || '')) return apiError(404, 'Image not found.');
  const headers = {
    'Content-Type': image.httpMetadata!.contentType!,
    'Content-Length': String(image.size),
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: image.httpEtag,
  };
  if (request.headers.get('if-none-match') === image.httpEtag) return new Response(null, { status: 304, headers: { 'Cache-Control': headers['Cache-Control'], ETag: image.httpEtag } });
  return new Response(request.method === 'HEAD' ? null : image.body, { headers });
});

export const loader = readImage;
export const action = readImage;
