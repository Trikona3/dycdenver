import type { Route } from './+types/admin';
import { redirect } from 'react-router';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { AdminPanel } from '@/components/events/admin-panel';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Manage Events | Om Yoga Denver',
    description: 'Admin area for managing events, classes and announcements.',
    noindex: true,
  });
}

export async function clientLoader() {
  const user = await requireAuth();
  if (user.role !== 'admin') {
    throw redirect('/');
  }
  return { user };
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return (
    <div className="section-rail" style={{ paddingTop: 80 }}>
      <p style={{ color: 'var(--subtle)' }}>Loading…</p>
    </div>
  );
}

export default function AdminRoute() {
  return <AdminPanel />;
}
