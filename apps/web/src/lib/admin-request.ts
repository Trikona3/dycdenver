import pb from '@/lib/pocketbase-client';
import { imageFileError } from '@/lib/image-upload';

async function sendAdminRequest(url: string, body: BodyInit, contentType: string) {
  const token = pb.authStore.token;
  const response = await fetch(url, {
    method: 'POST', cache: 'no-store',
    headers: { 'Content-Type': contentType, Authorization: token },
    body,
  });
  const result = await response.json().catch(() => null);
  if (response.status === 401 && pb.authStore.token === token) {
    pb.authStore.clear();
    if (typeof window !== 'undefined') window.location.assign('/login');
  }
  if (!response.ok) throw new Error(typeof result?.error === 'string' ? result.error : 'Could not complete the administrative request. Please try again.');
  if (!result || typeof result !== 'object') throw new Error('The administrative response could not be read. Please try again.');
  return result;
}

export async function adminRequest(payload: Record<string, unknown>) {
  return sendAdminRequest('/api/admin', JSON.stringify(payload), 'application/json');
}

export async function uploadFormImage(form: FormData, folder: 'events' | 'classes'): Promise<string> {
  const file = form.get('imageFile');
  if (!(file instanceof File) || !file.name) return String(form.get('imageUrl') || '');
  const error = imageFileError(file);
  if (error) throw new Error(error);
  const result = await sendAdminRequest(`/api/admin/images?folder=${folder}`, file, file.type);
  if (typeof result.imageUrl !== 'string') throw new Error('The uploaded image link could not be read. Please try again.');
  return result.imageUrl;
}
