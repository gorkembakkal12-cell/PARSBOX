
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://parsbox.com',
  trailingSlash: 'always',
  compressHTML: true,
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self' https://api.web3forms.com",
        "base-uri 'self'",
        "object-src 'none'",
        "form-action 'self'",
      ],
    },
  },
});
