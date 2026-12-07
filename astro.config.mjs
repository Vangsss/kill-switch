// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

// Pages are prerendered (static) by default.
// Only routes with `export const prerender = false` (src/pages/api/coach.ts) run on the server.
export default defineConfig({
  output: 'static',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  adapter: vercel(),
});
