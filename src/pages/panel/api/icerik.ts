import type { APIRoute } from 'astro';
import { readContent, writeContent } from '../../../panel/db';
import { sections } from '../../../panel/schema';
import { clean, type Problem } from '../../../panel/validate';

const MAX_BODY = 1_000_000;

export const POST: APIRoute = async ({ request, locals }) => {
	if (!locals.user) return Response.json({ error: 'Giriş yapın.' }, { status: 401 });

	const text = await request.text();
	if (text.length > MAX_BODY) return Response.json({ error: 'Kayıt çok büyük.' }, { status: 413 });
	let body: { type?: unknown; version?: unknown; data?: unknown };
	try {
		body = JSON.parse(text) ?? {};
	} catch {
		return Response.json({ error: 'Geçersiz istek.' }, { status: 400 });
	}
	const section = sections.find((item) => item.type === body.type);
	if (!section || !Number.isInteger(body.version)) return Response.json({ error: 'Geçersiz istek.' }, { status: 400 });

	const problems: Problem[] = [];
	const data = clean(section.fields, body.data, problems);
	if (problems.length > 0) return Response.json({ error: 'İşaretli alanları düzeltin.', problems }, { status: 422 });

	if (!(await writeContent(section.type, data, body.version as number, locals.user.username))) {
		return Response.json({ error: 'Bu sayfa siz düzenlerken başka biri tarafından değiştirildi. Yazdıklarınızı kopyalayıp sayfayı yenileyin.' }, { status: 409 });
	}
	const saved = await readContent(section.type);
	return Response.json({ version: saved?.version, data });
};
