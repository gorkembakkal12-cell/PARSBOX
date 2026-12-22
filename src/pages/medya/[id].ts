import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const GET: APIRoute = async ({ params, url }) => {
	const size = url.searchParams.has('kucuk') ? 'kucuk' : 'buyuk';
	const { value, metadata } = /^[0-9a-f]{32}$/.test(params.id ?? '')
		? await env.MEDIA.getWithMetadata<{ type: string }>(`${params.id}/${size}`, 'stream')
		: { value: null, metadata: null };
	if (!value) return new Response('Bulunamadı', { status: 404 });
	// Adres fotoğrafın içeriğinden üretildiği için dosya hiç değişmez.
	return new Response(value as unknown as BodyInit, {
		headers: { 'Content-Type': metadata?.type ?? 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
	});
};
