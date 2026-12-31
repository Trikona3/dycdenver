import { authenticatedUser } from '@/lib/identity.server';
import { apiError, json, readBodyWithinLimit, withApi } from '@/lib/api.server';
import { cloudflare } from '@/lib/cloudflare-runtime.server';
import { IMAGE_SIZE_MESSAGE, MAX_IMAGE_BYTES } from '@/lib/image-upload';

function imageType(bytes: Uint8Array): { type: string; extension: string } | null {
  const starts = (values: number[]) => values.every((value, index) => bytes[index] === value);
  const ascii = (start: number, length: number) => String.fromCharCode(...bytes.subarray(start, start + length));
  if (bytes.length >= 24 && starts([137, 80, 78, 71, 13, 10, 26, 10]) && ascii(12, 4) === 'IHDR') return { type: 'image/png', extension: 'png' };
  if (bytes.length >= 12 && starts([255, 216, 255])) return { type: 'image/jpeg', extension: 'jpg' };
  if (bytes.length >= 16 && ['GIF87a', 'GIF89a'].includes(ascii(0, 6))) return { type: 'image/gif', extension: 'gif' };
  if (bytes.length >= 20 && ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP' && ['VP8 ', 'VP8L', 'VP8X'].includes(ascii(12, 4))) return { type: 'image/webp', extension: 'webp' };
  return null;
}

const upload = withApi(async ({ request }) => {
  if (request.method !== 'POST') return apiError(405, 'Method not allowed');
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) return apiError(401, 'Please sign in.');
  const user = await authenticatedUser(request, token);
  if (!user) return apiError(401, 'Please sign in again.');
  if (user.role !== 'admin') return apiError(403, 'Administrator access is required.');
  const folder = new URL(request.url).searchParams.get('folder');
  if (folder !== 'events' && folder !== 'classes') return apiError(400, 'Choose events or classes for this image.');
  const bucket = cloudflare().IMAGES;
  if (!bucket) return apiError(503, 'Image storage is unavailable. Please try again later.');
  let bytes: Uint8Array;
  try {
    bytes = await readBodyWithinLimit(request, MAX_IMAGE_BYTES);
  } catch (error) {
    if (error instanceof Response && error.status === 413) return apiError(413, IMAGE_SIZE_MESSAGE);
    throw error;
  }
  if (!bytes.length) return apiError(400, 'Choose a non-empty image.');
  const detected = imageType(bytes);
  if (!detected || request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== detected.type) {
    return apiError(400, 'Choose a valid JPEG, PNG, WebP or GIF image.');
  }
  // Generate every path ourselves: original filenames cannot overwrite assets or traverse folders.
  const key = `${folder}/${crypto.randomUUID()}.${detected.extension}`;
  await bucket.put(key, bytes, { httpMetadata: { contentType: detected.type, cacheControl: 'public, max-age=31536000, immutable' } });
  return json({ imageUrl: new URL(`/images/uploads/${key}`, request.url).href }, { status: 201 });
});

export const action = upload;
export const loader = upload;
