import { getCollection } from 'astro:content';

export const prerender = true;

const siteUrl = 'https://parsbox.com';

export async function GET() {
	const products = (await getCollection('products')).filter((product) => product.data.published);
	const paths = [
		'/',
		'/urunler/',
		'/hakkimizda/',
		'/teklif-al/',
		'/iletisim/',
		...products.map((product) => `/urunler/${product.id}/`),
	];
	const urls = paths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n');
	return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	});
}
