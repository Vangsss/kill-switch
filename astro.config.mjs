// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';

// Pages are prerendered (static) by default.
// Only routes with `export const prerender = false` (src/pages/api/coach.ts) run on the server.
// On Vercel (VERCEL is set) the Vercel adapter is used. Anywhere else (Hostinger, any Node host)
// it builds a standalone Node server: start it with `npm start` (server.mjs).
export default defineConfig({
  output: 'static',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  adapter: process.env.VERCEL ? vercel() : node({ mode: 'standalone' }),
});
