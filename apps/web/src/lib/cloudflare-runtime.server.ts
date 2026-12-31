import { AsyncLocalStorage } from 'node:async_hooks';
import type { SubmissionDb } from './submission-store.server';
export type ImageBucket = {
  put(key: string, value: Uint8Array, options: { httpMetadata: { contentType: string; cacheControl: string } }): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream; size: number; httpEtag: string; httpMetadata?: { contentType?: string } } | null>;
};
export type CloudflareRuntime = {
  SUBMISSIONS: SubmissionDb; AUTH_SECRET: string;
  IMAGES?: ImageBucket;
  EMAIL?: { send(message: { from: string; to: string; subject: string; text: string }): Promise<unknown> };
  MAIL_FROM?: string; WEBSITE_DOMAIN?: string;
};
const runtime = new AsyncLocalStorage<CloudflareRuntime>();
export const withCloudflare = <T>(env: CloudflareRuntime, run: () => T): T => runtime.run(env, run);
export function cloudflare(): CloudflareRuntime {
  const env = runtime.getStore();
  if (!env) throw new Error('Cloudflare database binding is unavailable. Run the site with Wrangler.');
  return env;
}
