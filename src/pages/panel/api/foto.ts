import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

const MAX_BYTES = 4_000_000;

/** Dosya türü adından veya başlığından değil, içeriğinden anlaşılır. */
function imageType(bytes: Uint8Array) {
	const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
	if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
	return undefined;
}

export const POST: APIRoute = async ({ request, locals }) => {
	if (!locals.user) return Response.json({ error: 'Giriş yapın.' }, { status: 401 });
	if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BYTES * 2 + 10_000) return Response.json({ error: 'Fotoğraf çok büyük.' }, { status: 413 });

	const form = await request.formData().catch(() => undefined);
	const sizes = { buyuk: form?.get('buyuk'), kucuk: form?.get('kucuk') };
	const files: { size: string; bytes: ArrayBuffer; type: string }[] = [];
	for (const [size, file] of Object.entries(sizes)) {
		if (!(file instanceof File) || file.size > MAX_BYTES) return Response.json({ error: 'Fotoğraf yüklenemedi.' }, { status: 400 });
		const bytes = await file.arrayBuffer();
		const type = imageType(new Uint8Array(bytes));
		if (!type) return Response.json({ error: 'Bu dosya bir fotoğraf değil.' }, { status: 415 });
		files.push({ size, bytes, type });
	}

	const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', files[0].bytes));
	const id = [...digest.subarray(0, 16)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
	await Promise.all(files.map(({ size, bytes, type }) => env.MEDIA.put(`${id}/${size}`, bytes, { metadata: { type } })));
	return Response.json({ src: `/medya/${id}/` });
};
