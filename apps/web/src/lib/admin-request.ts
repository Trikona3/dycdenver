import pb from '@/lib/pocketbase-client';

export async function adminRequest(payload: Record<string, unknown>) {
  const token = pb.authStore.token;
  const response = await fetch('/api/admin', {
    method: 'POST', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify(payload),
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
