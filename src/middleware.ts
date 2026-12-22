import { defineMiddleware } from 'astro:middleware';
import { createContentReader } from './lib/content';
import { currentUser } from './panel/auth';

const publicPanelRoutes = ['/panel/giris', '/panel/kurulum'];

function withHeaders(response: Response, isPanel: boolean) {
	const result = new Response(response.body, response);
	result.headers.set('X-Content-Type-Options', 'nosniff');
	result.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	result.headers.set('X-Frame-Options', 'DENY');
	result.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	result.headers.append('Content-Security-Policy', "frame-ancestors 'none'");
	if (isPanel) {
		result.headers.set('Cache-Control', 'no-store');
		result.headers.set('X-Robots-Tag', 'noindex, nofollow');
	}
	return result;
}

export const onRequest = defineMiddleware(async (context, next) => {
	context.locals.getContent = createContentReader();

	// Ham adres yerine eşleşen sayfa kontrol edilir; farklı yazılmış adresler korumayı aşamaz.
	const route = context.routePattern.replace(/\/$/, '');
	if (route !== '/panel' && !route.startsWith('/panel/')) return withHeaders(await next(), false);

	const { request, url } = context;
	const isApi = route.startsWith('/panel/api/');
	if (!['GET', 'HEAD'].includes(request.method) && request.headers.get('Origin') !== url.origin) {
		return withHeaders(new Response('Geçersiz istek', { status: 403 }), true);
	}

	context.locals.user = await currentUser(context.cookies);
	if (!context.locals.user && !publicPanelRoutes.includes(route)) {
		return withHeaders(isApi ? Response.json({ error: 'Oturumunuz sona erdi. Yeni sekmede giriş yapıp tekrar kaydedin.' }, { status: 401 }) : context.redirect('/panel/giris/'), true);
	}
	return withHeaders(await next(), true);
});
