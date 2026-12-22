
import { defineArrayMember, defineField, defineType } from 'sanity'

const productType = defineType({
  name: 'product',
  title: 'Ürünler',
  type: 'document',

  fields: [
    defineField({
      name: 'title',
      title: 'Ürün adı',
      type: 'string',
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'slug',
      title: 'Ürün URL adı',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'category',
      title: 'Ürün kategorisi',
      type: 'string',
      options: {
        list: [
          { title: 'Yüzük Kutuları', value: 'ring' },
          { title: 'Küpe Kutuları', value: 'earring' },
          { title: 'Kolye Kutuları', value: 'necklace' },
          { title: 'Bileklik Kutuları', value: 'bracelet' },
          { title: 'Set Kutuları', value: 'set' },
          { title: 'Çok Amaçlı Kutular', value: 'multi' },
        ],
      },
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'mainImage',
      title: 'Ana ürün fotoğrafı',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Fotoğraf açıklaması',
          type: 'string',
        }),
      ],
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'gallery',
      title: 'Diğer ürün fotoğrafları',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Fotoğraf açıklaması',
              type: 'string',
            }),
          ],
        }),
      ],
    }),

    defineField({
      name: 'colors',
      title: 'Ürün renkleri',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          options: {
            list: [
              { title: 'Kahverengi', value: 'kahverengi' },
              { title: 'Beyaz', value: 'beyaz' },
              { title: 'Kırmızı', value: 'kirmizi' },
              { title: 'Lila', value: 'lila' },
              { title: 'Pembe', value: 'pembe' },
              { title: 'Bordo', value: 'bordo' },
              { title: 'Bej', value: 'bej' },
              { title: 'Siyah', value: 'siyah' },
            ],
          },
        }),
      ],
    }),

    defineField({
      name: 'shortDescription',
      title: 'Kısa ürün açıklaması',
      type: 'string',
    }),

    defineField({
      name: 'description',
      title: 'Ürün detaylı açıklaması',
      type: 'text',
      rows: 4,
    }),

    defineField({
      name: 'showOnHome',
      title: 'Ana sayfada öne çıkar',
      type: 'boolean',
      initialValue: false,
    }),

    defineField({
      name: 'isVisible',
      title: 'Web sitesinde göster',
      type: 'boolean',
      initialValue: true,
    }),

    defineField({
      name: 'sortOrder',
      title: 'Ürün sıralaması',
      type: 'number',
      initialValue: 100,
      validation: (rule) => rule.integer().min(0),
    }),
  ],

  preview: {
    select: {
      title: 'title',
      media: 'mainImage',
      subtitle: 'shortDescription',
    },
  },
})

const homeCollectionType = defineType({
  name: 'homeCollection',
  title: 'Ana Sayfa Koleksiyonu',
  type: 'document',

  fields: [
    defineField({
      name: 'sectionKicker',
      title: 'Üst küçük başlık',
      type: 'string',
      initialValue: 'ÜRÜN KOLEKSİYONU',
    }),

    defineField({
      name: 'sectionTitle',
      title: 'Bölüm başlığı',
      type: 'string',
      initialValue: 'Kutu Koleksiyonumuz',
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'sectionIntro',
      title: 'Bölüm açıklaması',
      type: 'text',
      rows: 2,
      initialValue:
        'Farklı renk ve tasarımlarla, her stile uyum sağlayan özel takı kutuları.',
    }),

    defineField({
      name: 'cards',
      title: 'Koleksiyon kartları',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'collectionCard',
          title: 'Koleksiyon kartı',

          fields: [
            defineField({
              name: 'caption',
              title: 'Kart başlığı',
              type: 'string',
              validation: (rule) => rule.required(),
            }),

            defineField({
              name: 'image',
              title: 'Kart fotoğrafı',
              type: 'image',
              options: { hotspot: true },
              validation: (rule) => rule.required(),
            }),

            defineField({
              name: 'alt',
              title: 'Fotoğraf açıklaması',
              type: 'string',
            }),

            defineField({
              name: 'link',
              title: 'Kart bağlantısı',
              type: 'string',
              initialValue: '/urunler/',
            }),

            defineField({
              name: 'isVisible',
              title: 'Kartı ana sayfada göster',
              type: 'boolean',
              initialValue: true,
            }),
          ],

          preview: {
            select: {
              title: 'caption',
              media: 'image',
              subtitle: 'link',
            },
          },
        }),
      ],
    }),
  ],

  preview: {
    select: {
      title: 'sectionTitle',
      subtitle: 'sectionIntro',
    },
  },
})

export const schemaTypes = [productType, homeCollectionType]