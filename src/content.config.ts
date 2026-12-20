import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const products = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
	schema: z.object({
		title: z.string(),
		category: z.enum(['yuzuk', 'kupe', 'kolye', 'bileklik', 'set']),
		description: z.string(),
		imageStatus: z.enum(['placeholder', 'real']).default('placeholder'),
		featured: z.boolean().default(false),
		published: z.boolean().default(false),
		images: z.array(z.string()).default([]),
		dimensions: z.string().optional(),
		weight: z.string().optional(),
		material: z.string().optional(),
		colors: z.array(z.string()).default([]),
	}),
});

const pages = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
	}),
});

export const collections = { products, pages };
