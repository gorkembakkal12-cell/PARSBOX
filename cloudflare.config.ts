import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'parsbox',
		compatibilityDate: '2026-12-01',
		env: {
			/** Panel kullanıcıları, oturumlar ve site metinleri. */
			DB: bindings.d1({ name: 'parsbox' }),
			/** Panelden yüklenen fotoğraflar. */
			MEDIA: bindings.kv(),
			/** İlk yönetici hesabını açarken sorulan anahtar. */
			PANEL_SETUP_KEY: bindings.secret(),
		},
	},
});
