import { cloudflare } from './cloudflare-runtime.server';
export async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  const env = cloudflare();
  if (!env.EMAIL || !env.MAIL_FROM) throw new Error('Cloudflare Email Sending is not configured.');
  await env.EMAIL.send({ from: env.MAIL_FROM, to, subject, text });
}
