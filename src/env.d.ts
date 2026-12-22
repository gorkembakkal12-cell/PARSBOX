/// <reference types="astro/client" />

// Türler tek tek alınır; paketin genel tanımları tarayıcı kodundaki türlerle çakışıyor.
declare module 'cloudflare:workers' {
	export const env: {
		DB: import('@cloudflare/workers-types').D1Database;
		MEDIA: import('@cloudflare/workers-types').KVNamespace;
		PANEL_SETUP_KEY?: string;
	};
}

declare namespace App {
	interface Locals {
		getContent: import('./lib/content').GetContent;
		user?: import('./panel/auth').PanelUser;
	}
}
