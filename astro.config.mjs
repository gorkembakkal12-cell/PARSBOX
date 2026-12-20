import { defineConfig } from 'astro/config';

export default defineConfig({
	output: 'static',
	site: 'https://parsbox.com',
	trailingSlash: 'always',
	compressHTML: true,
});
