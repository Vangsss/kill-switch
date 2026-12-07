// Entry file for Node hosts (Hostinger and others): `node server.mjs` after `npm run build`.
// Serves the site and the /api/coach route. The host gives the port in PORT.
process.env.HOST ??= '0.0.0.0';
process.env.PORT ??= '3000';
await import('./dist/server/entry.mjs');
