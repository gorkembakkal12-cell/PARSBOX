import { siteContent, type Product, type SiteContent } from '../data/site-content';
import { readContent } from '../panel/db';

type Dict = Record<string, unknown>;
const isDict = (value: unknown): value is Dict => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Kayıtlı içerikte hiç olmayan alanları (ör. sonradan eklenen bölümleri) varsayılanla tamamlar. */
export function withDefaults<T>(fallback: T, value: unknown): T {
	if (value === undefined) return fallback;
	if (!isDict(fallback) || !isDict(value) || 'src' in fallback) return value as T;
	return { ...value, ...Object.fromEntries(Object.keys(fallback).map((key) => [key, withDefaults(fallback[key], value[key])])) } as T;
}

export type GetContent = <K extends keyof SiteContent>(type: K) => Promise<SiteContent[K]>;

/** İstek başına bir okuyucu: aynı içerik bir sayfada en fazla bir kez sorgulanır. */
export function createContentReader(): GetContent {
	const loaded = new Map<string, Promise<unknown>>();
	return ((type: keyof SiteContent) => {
		if (!loaded.has(type)) {
			loaded.set(type, readContent(type).then(
				(row) => withDefaults(siteContent[type] as unknown, row ? JSON.parse(row.data) : undefined),
				(error) => {
					// Veritabanı yanıt vermezse site kapanmasın, varsayılan metinlerle açılsın.
					console.error(`İçerik okunamadı: ${type}`, error);
					return siteContent[type];
				},
			));
		}
		return loaded.get(type);
	}) as GetContent;
}

export async function visibleProducts(getContent: GetContent): Promise<Product[]> {
	return (await getContent('products')).items.filter((product) => product.visible);
}

/** Uzun metni boş satırlardan paragraflara böler. */
export const paragraphs = (text: string) => text.split(/\r?\n\s*\r?\n/).map((part) => part.trim()).filter(Boolean);
