import { toAscii } from './text';

const words = (text: string) => toAscii(text).split(/[^a-z0-9]+/).filter(Boolean);

/** Sık kullanılan ekleri atar: "kutusu", "kutuları" ve "kutular" aynı köke iner. */
const stem = (word: string) => word.replace(/^(.{3,}?)(lari|leri|lar|ler|su|si|i)$/, '$1');

/** Aramadaki her kelime metinlerde geçiyorsa eşleşir; Türkçe harf ve ek farkı önemsizdir. */
export function createMatcher(query: string) {
	const stems = words(query).map(stem);
	return (...texts: string[]) => {
		const found = words(texts.join(' '));
		return stems.every((part) => found.some((word) => word.startsWith(part)));
	};
}
