// Bundles the MCP server (mcp/server.ts + the app's verdict code + the MCP SDK + zod) into one file,
// then packs a Claude Desktop extension. Output, served by the site:
//   public/killswitch-mcp.mjs  one file, run with `node` (Claude Code)
//   public/killswitch.mcpb     double-click install for Claude Desktop
// Run: npm run build:mcp   (needs the `zip` command, on macOS and Linux by default)
import { build } from 'esbuild';
import { promises as fs } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/killswitch-mcp.mjs');

await build({
  entryPoints: [path.join(root, 'mcp/server.ts')],
  outfile: out,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  minify: true,
  legalComments: 'none',
  banner: { js: "#!/usr/bin/env node\nimport { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});

const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
const manifest = {
  manifest_version: '0.2',
  name: 'killswitch',
  display_name: 'Kill Switch',
  version: '1.0.0',
  description: 'Your Kill Switch verdict inside Claude: read it, log work and market signals, and judge the idea with the course models.',
  long_description: 'Reads and writes your killswitch.json (export it from the Kill Switch app). Uses the same verdict rules as the app. Data stays on your computer.',
  author: { name: 'Team TS-LKD, ISM' },
  homepage: 'https://github.com/Vangsss/kill-switch',
  icon: 'icon.png',
  server: {
    type: 'node',
    entry_point: 'server/index.mjs',
    mcp_config: {
      command: 'node',
      args: ['${__dirname}/server/index.mjs'],
      env: { KILLSWITCH_FILE: '${user_config.killswitch_file}' },
    },
  },
  user_config: {
    killswitch_file: {
      type: 'file',
      title: 'Your killswitch.json',
      description: 'In the Kill Switch app open Claude, press Export for Claude, and pick the saved file here.',
      required: true,
    },
  },
  tools: [
    { name: 'get_status', description: 'Verdict, reasons, criteria, effort and proof' },
    { name: 'get_logs', description: 'Build logs and market signals' },
    { name: 'add_build_log', description: 'Log hours of build work' },
    { name: 'add_market_signal', description: 'Log what the market said' },
    { name: 'update_criterion', description: 'Set the current value of a kill criterion' },
    { name: 'run_checkin', description: 'Save the weekly check-in' },
    { name: 'explain_model', description: 'Explain a course model' },
  ],
  compatibility: { runtimes: { node: '>=20.0.0' } },
  keywords: ['startup', 'strategy', 'kill criteria'],
  license: 'MIT',
};

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'killswitch-mcpb-'));
await fs.mkdir(path.join(dir, 'server'));
await fs.copyFile(out, path.join(dir, 'server/index.mjs'));
await fs.copyFile(path.join(root, 'public/icon-512.png'), path.join(dir, 'icon.png'));
await fs.writeFile(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
const mcpb = path.join(root, 'public/killswitch.mcpb');
await fs.rm(mcpb, { force: true });
execFileSync('zip', ['-qr', '-X', mcpb, 'manifest.json', 'icon.png', 'server'], { cwd: dir });
await fs.rm(dir, { recursive: true, force: true });

const kb = async (f) => Math.round((await fs.stat(f)).size / 1024);
console.log(`OK: public/killswitch-mcp.mjs (${await kb(out)} KB), public/killswitch.mcpb (${await kb(mcpb)} KB), app ${pkg.name}`);
