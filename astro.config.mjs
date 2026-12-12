// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

export default defineConfig({
  // Set your domain to enable canonical URLs: site: 'https://your-domain.com',
  // Every page is still static; only /admin and /api/track run on the server.
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()],
    // pdfkit reads its font metrics from disk at runtime, so keep it out of the bundle.
    ssr: { external: ['pdfkit'] },
  },
});
