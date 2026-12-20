import { colorCollection } from './color-collection';

const categories = [
	{ id: 'yuzuk', label: 'Yüzük Kutuları', singular: 'Yüzük kutusu' },
	{ id: 'kupe', label: 'Küpe Kutuları', singular: 'Küpe kutusu' },
	{ id: 'kolye', label: 'Kolye Kutuları', singular: 'Kolye kutusu' },
	{ id: 'bileklik', label: 'Bileklik Kutuları', singular: 'Bileklik kutusu' },
	{ id: 'set', label: 'Set Kutuları', singular: 'Set kutusu' },
] as const;

/**
 * Add real product images under public/images/products/featured/ and set the
 * matching local path here, for example /images/products/featured/yuzuk-01.webp.
 * Null values intentionally render labeled placeholders until photography is supplied.
 */
export const featuredCategories = categories.map((category) => ({
	...category,
	items: category.id === 'set'
		? colorCollection.map((product) => ({
				id: `set-${product.id}`,
				name: product.name,
				image: product.image,
				imageAlt: product.title,
				detailHref: '/urunler/#kategori-set',
			}))
		: [1, 2, 3, 4, 5].map((slot) => ({
				id: `${category.id}-${slot}`,
				name: null,
				image: null as string | null,
				imageAlt: `${category.singular} için gerçek PARSBOX ürün fotoğrafı eklenecek`,
				detailHref: `/urunler/#kategori-${category.id}`,
			})),
}));
