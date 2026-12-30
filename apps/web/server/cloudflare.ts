import { createRequestHandler, RouterContextProvider } from 'react-router';
import { submissionDbContext, type SubmissionDb } from '@/lib/submission-store.server';
import { extendClassSchedules } from '@/lib/recurring-classes.server';

type WorkerEnv = {
	ASSETS: { fetch(request: Request): Promise<Response> };
	POCKETBASE_URL: string;
	SUBMISSIONS: SubmissionDb;
};

const handleRequest = createRequestHandler(
	() => import('virtual:react-router/server-build'),
	'production',
);

export default {
	async scheduled(): Promise<void> {
		await extendClassSchedules();
	},
	async fetch(request: Request, env: WorkerEnv): Promise<Response> {
		const url = new URL(request.url);
		if (url.hostname === 'www.dycdenver.org') {
			url.hostname = 'dycdenver.org';
			return Response.redirect(url.href, 308);
		}

		// The existing PocketBase database stays on its persistent Hostinger server.
		// A same-zone subrequest bypasses this Worker's route and reaches that origin.
		if (url.pathname === '/hcgi/platform' || url.pathname.startsWith('/hcgi/platform/')) {
			let backendPath: string;
			try { backendPath = decodeURIComponent(url.pathname); } catch { return new Response('Invalid path', { status: 400 }); }
			const protectedCollections = new Set(['enquiries', 'registrations', 'event_questions', 'pbc_2211705177', 'pbc_3135925398', 'pbc_1644529530']);
			const collection = backendPath.match(/^\/hcgi\/platform\/api\/collections\/([^/]+)\/records\/?$/)?.[1];
			if (request.method === 'POST' && (backendPath === '/hcgi/platform/api/batch' || (collection && protectedCollections.has(collection)))) {
				return Response.json({ message: 'Please use the verified submission form.' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
			}
			const upstream = new URL(env.POCKETBASE_URL);
			upstream.pathname = `${upstream.pathname.replace(/\/$/, '')}${url.pathname.slice('/hcgi/platform'.length)}`;
			upstream.search = url.search;
			return fetch(new Request(upstream, request));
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
		const response = await handleRequest(new Request(request, { headers }), context);
		const responseHeaders = new Headers(response.headers);
		responseHeaders.set('Cache-Control', 'no-store');
		responseHeaders.set('X-Content-Type-Options', 'nosniff');
		responseHeaders.set('X-Deployment-Platform', 'cloudflare-workers');
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers: responseHeaders,
		});
	},
};
