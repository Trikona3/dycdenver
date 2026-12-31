import { createRequestHandler, RouterContextProvider } from 'react-router';
import { submissionDbContext, type SubmissionDb } from '@/lib/submission-store.server';
import { extendClassSchedules } from '@/lib/recurring-classes.server';
import { withCloudflare, type CloudflareRuntime } from '@/lib/cloudflare-runtime.server';

type WorkerEnv = CloudflareRuntime & {
	ASSETS: { fetch(request: Request): Promise<Response> };
	SUBMISSIONS: SubmissionDb;
};

const handleRequest = createRequestHandler(
	() => import('virtual:react-router/server-build'),
	'production',
);

export default {
	async scheduled(_controller: unknown, env: WorkerEnv): Promise<void> {
		await withCloudflare(env, async () => {
			await extendClassSchedules();
			await env.SUBMISSIONS.prepare('DELETE FROM auth_limits WHERE expires_at < ?').bind(Math.floor(Date.now() / 1000)).run();
			await env.SUBMISSIONS.prepare('DELETE FROM account_tokens WHERE expires_at < ?').bind(Date.now()).run();
		});
	},
	async fetch(request: Request, env: WorkerEnv): Promise<Response> {
		const url = new URL(request.url);
		if (url.hostname === 'www.dycdenver.org') {
			url.hostname = 'dycdenver.org';
			return Response.redirect(url.href, 308);
		}

		if (url.pathname === '/hcgi/platform' || url.pathname.startsWith('/hcgi/platform/')) {
			return Response.json({ message: 'This service has moved to Cloudflare.' }, { status: 410, headers: { 'Cache-Control': 'no-store' } });
		}

		if (request.method === 'GET' || request.method === 'HEAD') {
			const asset = await env.ASSETS.fetch(request);
			if (asset.status !== 404) return asset;
		}

		const headers = new Headers(request.headers);
		headers.delete('x-real-ip');
		const clientIp = request.headers.get('cf-connecting-ip');
		if (clientIp) headers.set('x-real-ip', clientIp);
		const context = new RouterContextProvider();
		context.set(submissionDbContext, env.SUBMISSIONS);
		const response = await withCloudflare(env, () => handleRequest(new Request(request, { headers }), context));
		const responseHeaders = new Headers(response.headers);
		if (url.pathname === '/account-action') responseHeaders.set('Referrer-Policy', 'no-referrer');
		if (!url.pathname.startsWith('/images/uploads/')) responseHeaders.set('Cache-Control', 'no-store');
		responseHeaders.set('X-Content-Type-Options', 'nosniff');
		responseHeaders.set('X-Deployment-Platform', 'cloudflare-workers');
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers: responseHeaders,
		});
	},
};
