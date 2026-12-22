import type { SiteContent } from '../data/site-content';

interface Base { name: string; label: string; help?: string }

export type Field = Base & (
	| { type: 'text'; rows?: number; required?: boolean }
	| { type: 'link' }
	| { type: 'toggle' }
	| { type: 'choice'; options: Record<string, string> }
	| { type: 'choices'; options: Record<string, string> }
	| { type: 'photo'; required?: boolean }
	| { type: 'photos'; max: number }
	| { type: 'group'; fields: Field[] }
	| { type: 'list'; itemLabel: string; fields: Field[]; min?: number; max: number }
	/** Sayfa adresi; başlıktan üretilir, sonradan değişmez, ekranda gösterilmez. */
	| { type: 'slug'; from: string }
);

export interface Section {
	type: keyof SiteContent;
	path: string;
	title: string;
	summary: string;
	/** Değişikliğin görüleceği sayfa. */
	view: string;
	fields: Field[];
}

export const productCategories: Record<string, string> = {
	yuzuk: 'Yüzük Kutuları',
	kupe: 'Küpe Kutuları',
	kolye: 'Kolye Kutuları',
	bileklik: 'Bileklik Kutuları',
	set: 'Set Kutuları',
	cok: 'Çok Amaçlı Kutular',
};

export const productColors: Record<string, string> = {
	kahverengi: 'Kahverengi',
	beyaz: 'Beyaz',
	kirmizi: 'Kırmızı',
	lila: 'Lila',
	pembe: 'Pembe',
	bordo: 'Bordo',
	bej: 'Bej',
	siyah: 'Siyah',
};

const title = (help?: string): Field => ({ name: 'title', label: 'Başlık', type: 'text', rows: 1, required: true, help });
const accentTitle: Field = { ...title('Alt satıra geçmek için Enter’a basın. Altın rengi vurgu için yıldız arasına yazın: *özenle başlar.*'), rows: 2 } as Field;
const text = (name = 'text', label = 'Açıklama'): Field => ({ name, label, type: 'text', rows: 3 });
const longText: Field = { name: 'text', label: 'Metin', type: 'text', rows: 9, help: 'Yeni paragraf için araya boş bir satır bırakın.' };
const small = (name: string, label = 'Üst küçük başlık'): Field => ({ name, label, type: 'text', rows: 1 });
const photo = (required = true): Field => ({ name: 'image', label: 'Fotoğraf', type: 'photo', required });
const group = (name: string, label: string, fields: Field[]): Field => ({ name, label, type: 'group', fields });
const items = (name: string, label: string, itemLabel: string, fields: Field[] = [title(), text()], limits: { min?: number; max: number } = { min: 1, max: 12 }): Field =>
	({ name, label, type: 'list', itemLabel, fields, ...limits });

export const sections: Section[] = [
	{
		type: 'homePage', path: 'ana-sayfa', title: 'Ana Sayfa', view: '/',
		summary: 'Vitrin fotoğrafları, tanıtım yazısı, sipariş süreci',
		fields: [
			items('slides', 'Üst vitrin', 'Vitrin fotoğrafı', [{ name: 'title', label: 'Fotoğrafın adı', type: 'text', rows: 1, required: true, help: 'Sayfada görünmez, ekran okuyucular için kullanılır.' }, photo()], { min: 1, max: 10 }),
			group('intro', 'Tanıtım yazısı', [small('label'), title(), longText]),
			group('reasons', 'Neden PARSBOX?', [title(), items('items', 'Maddeler', 'Madde')]),
			group('colors', 'Renk koleksiyonu', [small('kicker'), title(), text(), { name: 'photos', label: 'Fotoğraflar', type: 'photos', max: 12, help: 'Bilgisayarda yan yana dört fotoğraf görünür; dört veya sekiz fotoğraf önerilir.' }]),
			group('process', 'Sipariş süreci', [title(), text(), items('steps', 'Adımlar', 'Adım', undefined, { min: 4, max: 4 })]),
			group('contact', 'İletişim bölümü', [{ ...title('Ana sayfanın altında ve İletişim sayfasında görünür.') }, text()]),
		],
	},
	{
		type: 'homeCollection', path: 'koleksiyon', title: 'Kutu Koleksiyonu', view: '/#box-collection-title',
		summary: 'Ana sayfadaki koleksiyon kartları',
		fields: [
			small('kicker'), title(), text(),
			items('cards', 'Kartlar', 'Kart', [title(), photo(), { name: 'link', label: 'Tıklanınca açılacak sayfa', type: 'link' }, { name: 'visible', label: 'Sitede göster', type: 'toggle' }], { max: 24 }),
		],
	},
	{
		type: 'products', path: 'urunler', title: 'Ürünler', view: '/urunler/',
		summary: 'Ürün ekleyin, düzenleyin, kaldırın',
		fields: [
			items('items', 'Ürünler', 'Ürün', [
				{ name: 'title', label: 'Ürün adı', type: 'text', rows: 1, required: true },
				{ name: 'slug', label: 'Adres', type: 'slug', from: 'title' },
				{ name: 'category', label: 'Kategori', type: 'choice', options: productCategories },
				photo(),
				{ name: 'gallery', label: 'Diğer fotoğraflar', type: 'photos', max: 12 },
				{ name: 'colors', label: 'Renkler', type: 'choices', options: productColors },
				{ name: 'dimensions', label: 'Ölçüler', type: 'text', rows: 1, help: 'Örn. 9 × 9 × 3,5 cm. Boş bırakılan bilgiler sitede görünmez.' },
				{ name: 'material', label: 'Malzeme', type: 'text', rows: 1, help: 'Örn. PLA gövde, kadife iç yüzey' },
				{ name: 'minOrder', label: 'Minimum sipariş adedi', type: 'text', rows: 1, help: 'Örn. 25 adet' },
				{ name: 'summary', label: 'Kısa açıklama', type: 'text', rows: 2, help: 'Google sonuçlarında da kullanılır.' },
				longText,
				{ name: 'visible', label: 'Sitede göster', type: 'toggle' },
			], { max: 200 }),
		],
	},
	{
		type: 'catalogPage', path: 'urunler-sayfasi', title: 'Ürünler Sayfası', view: '/urunler/',
		summary: 'Giriş yazıları ve kategori kartları',
		fields: [
			small('script', 'El yazısı üst başlık'), title(), text('lead', 'Giriş cümlesi'), longText,
			group('categories', 'Kategori kartları', [
				['yuzuk', 'Yüzük kutuları'], ['kupe', 'Küpe kutuları'], ['kolye', 'Kolye kutuları'], ['bileklik', 'Bileklik kutuları'], ['set', 'Set ve çok amaçlı kutular'],
			].map(([name, label]) => group(name, label, [title(), text(), photo(false)]))),
		],
	},
	{
		type: 'aboutPage', path: 'hakkimizda', title: 'Hakkımızda', view: '/hakkimizda/',
		summary: 'Marka hikâyesi ve fotoğrafı',
		fields: [
			group('hero', 'Üst bölüm', [accentTitle, text('lead', 'Giriş cümlesi'), longText, photo()]),
			group('story', 'Yaklaşımımız', [accentTitle, longText]),
			group('principles', 'PARSBOX’un farkı', [accentTitle, items('items', 'Maddeler', 'Madde')]),
			group('cta', 'Alt çağrı bölümü', [accentTitle, text()]),
		],
	},
	{
		type: 'corporatePage', path: 'kurumsal', title: 'Kurumsal Çözümler', view: '/teklif-al/',
		summary: 'Üretim yaklaşımı, olanaklar, çalışma süreci',
		fields: [
			group('hero', 'Üst bölüm', [accentTitle, text('lead', 'Giriş cümlesi'), longText]),
			group('story', 'Üretim yaklaşımımız', [accentTitle, longText]),
			group('solutions', 'Üretim olanakları', [accentTitle, items('items', 'Maddeler', 'Madde', [small('label'), title(), text()])]),
			group('families', 'Takı grupları', [accentTitle, text(), items('items', 'Maddeler', 'Madde')]),
			group('process', 'Çalışma süreci', [accentTitle, items('items', 'Adımlar', 'Adım')]),
			{ name: 'endnote', label: 'Sayfa sonu cümlesi', type: 'text', rows: 1 },
		],
	},
	{
		type: 'privacyPage', path: 'kvkk', title: 'KVKK Bilgileri', view: '/kvkk/',
		summary: 'Unvan, adres, başvuru e-postası, saklama süresi',
		fields: [
			{ name: 'company', label: 'Resmi unvan', type: 'text', rows: 1, required: true, help: 'Köşeli parantezleri de silin. Dört alan da dolunca sayfadaki “Taslak” uyarısı kalkar.' },
			{ name: 'address', label: 'Açık adres', type: 'text', rows: 2, required: true },
			{ name: 'email', label: 'KVKK başvuru e-postası', type: 'text', rows: 1, required: true },
			{ name: 'retention', label: 'Saklama süresi', type: 'text', rows: 1, required: true, help: 'Teklif taleplerini ne kadar sakladığınız. Örn. talebin sonuçlanmasından itibaren 2 yıl' },
		],
	},
];
