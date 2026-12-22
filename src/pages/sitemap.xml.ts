import type { APIRoute } from 'astro';
import { visibleProducts } from '../lib/content';
import { isPrivacyDraft } from '../lib/privacy';

const siteUrl = 'https://parsbox.com';

export const GET: APIRoute = async ({ locals }) => {
	const products = await visibleProducts(locals.getContent);
	const paths = [
		'/',
		'/urunler/',
		'/hakkimizda/',
		'/teklif-al/',
		'/iletisim/',
		...(isPrivacyDraft(await locals.getContent('privacyPage')) ? [] : ['/kvkk/']),
		...products.map((product) => `/urunler/${product.slug}/`),
	];
	const urls = paths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n');
	return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	});
};
