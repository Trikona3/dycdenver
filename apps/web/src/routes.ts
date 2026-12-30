import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
	index('routes/home.tsx'),
	route('privacy', 'routes/privacy.tsx'),
	route('events', 'routes/events.tsx'),
	route('calendar', 'routes/calendar.tsx'),
	route('events/:id', 'routes/events.$id.tsx'),
	route('classes/:id', 'routes/classes.$id.tsx'),
	route('programmes/:id', 'routes/programmes.$id.tsx'),
	route('login', 'routes/login.tsx'),
	route('signup', 'routes/signup.tsx'),
	route('account', 'routes/account.tsx'),
	route('account-action', 'routes/account-action.tsx'),
	route('admin', 'routes/admin.tsx'),
	route('sitemap.xml', 'routes/sitemap.xml.ts'),
	route('robots.txt', 'routes/robots.txt.ts'),
	route('api/health', 'routes/api.health.ts'),
	route('api/submit', 'routes/api.submit.ts'),
	route('api/signup', 'routes/api.signup.ts'),
	route('api/my-events', 'routes/api.my-events.ts'),
	route('api/admin', 'routes/api.admin.ts'),
	route('api/*', 'routes/api.$.ts'),
] satisfies RouteConfig;
