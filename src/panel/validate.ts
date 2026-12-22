import type { Field } from './schema';

export interface Problem { path: string; message: string }
type Dict = Record<string, unknown>;

const MAX_TEXT = 6000;
const PHOTO_SRC = /^(\/medya\/[0-9a-f]{32}\/|\/images\/[\w-]+(\/[\w-]+)*\.(webp|png|jpg))$/;
// Site içi adres ya da https; "//site" ve "/\site" biçimleri başka siteye gider.
const LINK = /^(\/(?![/\\])[^\s\\]*|https:\/\/[^\s\\]+)$/;

const asDict = (value: unknown): Dict => (typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Dict) : {});
const clamp = (value: unknown) => Math.min(1, Math.max(0, Number(value) || 0));

export function slugify(text: string) {
	return text
		.toLocaleLowerCase('tr-TR')
		.replace(/[ıçğöşü]/g, (letter) => ({ ı: 'i', ç: 'c', ğ: 'g', ö: 'o', ş: 's', ü: 'u' })[letter]!)
		.normalize('NFD')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80) || 'urun';
}

function photo(value: unknown) {
	const { src, alt, width, focus } = asDict(value);
	if (typeof src !== 'string' || !PHOTO_SRC.test(src)) return null;
	const point = asDict(focus);
	return {
		src,
		alt: String(alt ?? '').trim().slice(0, 300),
		...(Number(width) > 0 && { width: Math.round(Number(width)) }),
		...('x' in point && { focus: { x: clamp(point.x), y: clamp(point.y) } }),
	};
}

/** Tarayıcıdan gelen veriyi alan tanımlarına göre yeniden kurar; tanımsız hiçbir şey kaydedilmez. */
export function clean(fields: Field[], input: unknown, problems: Problem[], prefix = ''): Dict {
	const source = asDict(input);
	const output: Dict = {};

	for (const field of fields) {
		const value = source[field.name];
		const path = `${prefix}${field.name}`;
		const fail = (message: string) => problems.push({ path, message });

		switch (field.type) {
			case 'text': {
				const text = String(value ?? '').replace(/\r\n/g, '\n').trim();
				if (field.required && !text) fail('Bu alan boş bırakılamaz.');
				if (text.length > MAX_TEXT) fail(`En fazla ${MAX_TEXT} karakter yazabilirsiniz.`);
				output[field.name] = text;
				break;
			}
			case 'link': {
				const link = String(value ?? '').trim();
				if (link && !LINK.test(link)) fail('Adres / ile (ör. /urunler/) veya https:// ile başlamalı.');
				output[field.name] = link;
				break;
			}
			case 'toggle':
				output[field.name] = value !== false;
				break;
			case 'choice':
				if (!Object.hasOwn(field.options, String(value))) fail('Bir seçenek belirleyin.');
				output[field.name] = String(value);
				break;
			case 'choices':
				output[field.name] = Object.keys(field.options).filter((key) => Array.isArray(value) && value.includes(key));
				break;
			case 'photo': {
				const result = photo(value);
				if (field.required && !result) fail('Fotoğraf seçin.');
				output[field.name] = result;
				break;
			}
			case 'photos': {
				const list = (Array.isArray(value) ? value : []).map(photo).filter((item) => item !== null);
				if (list.length > field.max) fail(`En fazla ${field.max} fotoğraf ekleyebilirsiniz.`);
				output[field.name] = list;
				break;
			}
			case 'group':
				output[field.name] = clean(field.fields, value, problems, `${path}.`);
				break;
			case 'list': {
				const list = Array.isArray(value) ? value : [];
				if (list.length < (field.min ?? 0)) fail(`En az ${field.min} kayıt olmalı.`);
				if (list.length > field.max) {
					fail(`En fazla ${field.max} kayıt olabilir.`);
					break;
				}
				const rows = list.map((item, index) => clean(field.fields, item, problems, `${path}.${index}.`));
				const slug = field.fields.find((child) => child.type === 'slug');
				if (slug) uniqueSlugs(rows, slug.name, slug.from);
				output[field.name] = rows;
				break;
			}
			case 'slug':
				output[field.name] = typeof value === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) ? value.slice(0, 90) : '';
				break;
		}
	}
	return output;
}

/** Kayıtlı adresler önce ayrılır; yeni ürün, var olan bir ürünün adresini alamaz. */
function uniqueSlugs(rows: Dict[], name: string, from: string) {
	const used = new Set<unknown>();
	const pending: Dict[] = [];
	for (const row of rows) {
		if (row[name] && !used.has(row[name])) used.add(row[name]);
		else pending.push(row);
	}
	for (const row of pending) {
		const base = slugify(String(row[from]));
		let slug = base;
		for (let suffix = 2; used.has(slug); suffix++) slug = `${base}-${suffix}`;
		used.add(slug);
		row[name] = slug;
	}
}
