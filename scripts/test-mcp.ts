// Starts the MCP server on a temp copy of the example data, lists tools, adds a signal, and checks the file.
// Run: npm run test:mcp
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeExample } from '../src/lib/example';
import { StateSchema } from '../src/lib/schema';

const file = path.join(os.tmpdir(), `killswitch-test-${Date.now()}.json`);
await fs.writeFile(file, JSON.stringify(makeExample(), null, 2));

// MCP_SERVER=path/to/killswitch-mcp.mjs tests the bundled single file (what users install) instead of the source.
const bundle = process.env.MCP_SERVER ? path.resolve(process.env.MCP_SERVER) : undefined;
const transport = new StdioClientTransport({ command: bundle ? 'node' : 'npx', args: bundle ? [bundle] : ['tsx', 'mcp/server.ts'], cwd: bundle ? os.tmpdir() : undefined, env: { ...process.env, KILLSWITCH_FILE: file } as Record<string, string> });
const client = new Client({ name: 'test', version: '1.0.0' });
await client.connect(transport);

const tools = await client.listTools();
console.log('Tools:', tools.tools.map((t) => t.name).join(', '));
const res = await client.listResources();
console.log('Resources:', res.resources.map((r) => r.uri).join(', '));
const prompts = await client.listPrompts();
console.log('Prompts:', prompts.prompts.map((p) => p.name).join(', '));

const status = await client.callTool({ name: 'get_status', arguments: {} });
console.log('\nget_status:\n' + (status.content as { text: string }[])[0].text.split('\n').slice(0, 8).join('\n'));

const add = await client.callTool({
  name: 'add_market_signal',
  arguments: { what: '4 of 10 people I interviewed today said no', sentiment: 'negative', strength: 2, tag: 'buyer_power', adopter: 'early_majority' },
});
console.log('\nadd_market_signal:', (add.content as { text: string }[])[0].text);

const explain = await client.callTool({ name: 'explain_model', arguments: { name: 'rogers' } });
console.log('\nexplain_model:', (explain.content as { text: string }[])[0].text.split('\n')[0]);

const saved = StateSchema.parse(JSON.parse(await fs.readFile(file, 'utf8')));
const last = saved.signals[saved.signals.length - 1];
if (last.source !== 'claude' || !last.what.startsWith('4 of 10')) throw new Error('Signal was not saved');
console.log(`\nOK: file is valid, ${saved.signals.length} signals, last one via ${last.source}. File: ${file}`);
await client.close();
