
const redSlide = {
	id: 'parsbox-kirmizi-kutu',
	eyebrow: 'PARSBOX · KIRMIZI KOLEKSİYONU',
	title: 'Kırmızı takı kutusu',
	description: 'Altın takı seti için kırmızı sunum kutusu.',
	ctaLabel: 'KOLEKSİYONU KEŞFEDİN',
	ctaHref: '/urunler/',
	heroImage: '/images/hero/parsbox-red-taki-kutusu.webp',
	heroImageAlt: 'Krem kumaş üzerinde altın takı seti bulunan kırmızı çekmeceli takı kutusu',
	focus: 'kirmizi',
	images: {},
};

const pudraPembeSlide = {
	id: 'pudra-pembe-taki-kutusu',
	eyebrow: 'PARSBOX · PUDRA PEMBE KOLEKSİYONU',
	title: 'Pudra pembe takı kutusu',
	description: 'Altın takı seti için pudra pembe sunum kutusu.',
	ctaLabel: 'KOLEKSİYONU KEŞFEDİN',
	ctaHref: '/urunler/#kategori-set',
	heroImage: '/images/hero/parsbox-pudra-pembe-taki-kutusu.webp',
	heroImageAlt: 'Krem kumaş üzerinde altın takı seti bulunan pudra pembe çekmeceli takı kutusu',
	focus: 'pudra-pembe',
	images: {},
};

const beyazSlide = {
	id: 'beyaz-taki-kutusu',
	eyebrow: 'PARSBOX · BEYAZ KOLEKSİYONU',
	title: 'Beyaz takı kutusu',
	description: 'Altın takı seti için beyaz sunum kutusu.',
	ctaLabel: 'KOLEKSİYONU KEŞFEDİN',
	ctaHref: '/urunler/#kategori-set',
	heroImage: '/images/hero/parsbox-beyaz-taki-kutusu.webp',
	heroImageAlt: 'Krem kumaş üzerinde altın takı seti bulunan beyaz çekmeceli takı kutusu',
	focus: 'beyaz',
	images: {},
};

const morSlide = {
	id: 'mor-taki-kutusu',
	eyebrow: 'PARSBOX · MOR KOLEKSİYONU',
	title: 'Mor takı kutusu',
	description: 'Altın takı seti için mor sunum kutusu.',
	ctaLabel: 'KOLEKSİYONU KEŞFEDİN',
	ctaHref: '/urunler/#kategori-set',
	heroImage: '/images/hero/parsbox-mor-taki-kutusu.webp',
	heroImageAlt: 'Krem kumaş üzerinde altın takı seti bulunan mor çekmeceli takı kutusu',
	focus: 'mor',
	images: {},
};

export const heroShowcase = [redSlide, pudraPembeSlide, beyazSlide, morSlide].map((banner, bannerIndex) => ({
	...banner,
	panels: [],
	bannerIndex,
}));
