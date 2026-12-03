// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Set your domain to enable canonical URLs: site: 'https://your-domain.com',
  vite: {
    plugins: [tailwindcss()],
    // pdfkit reads its font metrics from disk at runtime, so keep it out of the bundle.
    ssr: { external: ['pdfkit'] },
  },
});
