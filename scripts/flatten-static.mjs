// After a non-Vercel build, copy dist/client/* to dist/ as well.
// Why: Hostinger (and other static hosts) publish the whole dist/ folder, but the Node build puts the
// site in dist/client/, so the home page answered 403. With this copy the same build works both ways:
// as static files from dist/, or as a Node server (npm start) that serves dist/client/.
import { promises as fs } from 'node:fs';
import path from 'node:path';

if (process.env.VERCEL) process.exit(0);
const dist = path.resolve(import.meta.dirname, '../dist');
const client = path.join(dist, 'client');
try {
  await fs.access(client);
} catch {
  process.exit(0);
}
await fs.cp(client, dist, { recursive: true, force: true });
console.log('OK: site files copied to dist/ for static hosting');
