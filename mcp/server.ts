// Kill Switch MCP server (stdio). Run: npx tsx mcp/server.ts
// Reads and writes one JSON file (KILLSWITCH_FILE, default ./killswitch.json) in exactly the app's State format,
// validated with the app's zod schema, and uses the app's own verdict code.
// Writes are atomic (temp file, then rename). It never deletes data.
// Logs go to stderr only: stdout is the MCP channel.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { StateSchema, TAGS, ADOPTERS, STATE_VERSION } from '../src/lib/schema';
import type { State } from '../src/lib/types';
import { getVerdict, currentWeek, criterionSentence, getPlanVsReality } from '../src/lib/verdict';
import { weekOf, todayISO } from '../src/lib/week';
import { THEORY_LIST, findTheory, TAG_INFO, ADOPTER_INFO } from '../src/lib/theory';

const FILE = path.resolve(process.env.KILLSWITCH_FILE || './killswitch.json');

async function load(): Promise<State> {
  let text: string;
  try {
    text = await fs.readFile(FILE, 'utf8');
  } catch {
    throw new Error(`No Kill Switch file at ${FILE}. In the app, open Claude → Export for Claude and save killswitch.json there (or set KILLSWITCH_FILE).`);
  }
  const res = StateSchema.safeParse(JSON.parse(text));
  if (!res.success) throw new Error(`The file at ${FILE} is not valid Kill Switch data: ${res.error.issues[0]?.message}`);
  return res.data;
}

/** Atomic write: temp file in the same folder, then rename over the original. */
async function save(state: State): Promise<void> {
  const next = { ...state, version: STATE_VERSION, updatedAt: new Date().toISOString() };
  StateSchema.parse(next);
  const tmp = path.join(path.dirname(FILE), `.${path.basename(FILE)}.${process.pid}.${Date.now()}.tmp`);
  await fs.writeFile(tmp, JSON.stringify(next, null, 2), 'utf8');
  await fs.rename(tmp, FILE);
}

const id = (p: string) => `${p}-${randomUUID().slice(0, 8)}`;
const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });
const fail = (e: unknown) => ({ content: [{ type: 'text' as const, text: e instanceof Error ? e.message : String(e) }], isError: true });

function statusText(s: State): string {
  const v = getVerdict(s);
  const week = currentWeek(s);
  const plan = getPlanVsReality(s);
  const label = v.verdict === 'KEEP_GOING' ? 'KEEP GOING' : v.verdict;
  return [
    `# ${s.idea.name}${s.idea.isExample ? ' (Example data)' : ''}`,
    s.idea.description,
    `Week ${week}. Passion ${s.idea.passion}/10.`,
    '',
    `## Verdict: ${label}`,
    ...v.reasons.map((r, i) => `${i + 1}. ${r}`),
    `Effort: ${v.effort} hours. Proof score: ${v.proof} (${s.signals.length} signals).`,
    '',
    '## Strategy (Rumelt)',
    `Diagnosis: ${s.strategy.diagnosis}`,
    `Guiding policy: ${s.strategy.guidingPolicy}`,
    ...s.strategy.actions.map((a, i) => `Action ${i + 1}: ${a} (${plan.planned[i]?.hours ?? 0}h)`),
    `Unplanned work (Mintzberg, emergent): ${plan.emergentHours}h, ${plan.emergentShare}% of all hours.`,
    '',
    '## Kill criteria',
    ...s.criteria.map((c) => {
      const st = v.criteriaStatus.find((x) => x.id === c.id)?.status ?? 'on_track';
      return `- [${st}] id ${c.id}: ${c.comparison} ${c.target} ${c.unit} ${c.metric} by week ${c.deadlineWeek}. Now: ${criterionSentence(c)}.${c.changeLog.length ? ` Changed ${c.changeLog.length}x.` : ''}`;
    }),
  ].join('\n');
}

const server = new McpServer({ name: 'killswitch', version: '1.0.0' });

server.registerTool(
  'get_status',
  {
    title: 'Get Kill Switch status',
    description: 'The idea, the Rumelt strategy, the kill criteria with their status, the verdict (KEEP GOING, PIVOT or KILL) with reasons, and effort and proof.',
    inputSchema: {},
  },
  async () => {
    try {
      return text(statusText(await load()));
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'get_logs',
  {
    title: 'Get build logs and market signals',
    description: 'All build logs (effort) and market signals (proof), optionally only for one week.',
    inputSchema: { week: z.number().int().min(1).optional().describe('Only this week (week 1 = the first 7 days after the idea was created)') },
  },
  async ({ week }) => {
    try {
      const s = await load();
      const b = s.buildLogs.filter((l) => !week || l.week === week);
      const g = s.signals.filter((l) => !week || l.week === week);
      return text(
        [
          `## Build logs${week ? ` in week ${week}` : ''} (${b.length})`,
          ...b.map((l) => `- W${l.week} ${l.date}: ${l.what}, ${l.hours}h, ${l.relatedAction === null ? 'not in plan' : `action ${l.relatedAction + 1}`}`),
          '',
          `## Market signals${week ? ` in week ${week}` : ''} (${g.length})`,
          ...g.map((x) => `- W${x.week} ${x.date}: ${x.what} [${x.sentiment}, strength ${x.strength}, ${TAG_INFO[x.tag].label}${x.adopter ? `, ${ADOPTER_INFO[x.adopter].label}` : ''}, via ${x.source}]`),
        ].join('\n'),
      );
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'add_build_log',
  {
    title: 'Log build work',
    description: 'Log hours of build work (effort). Optionally link it to one of the 3 strategy actions (0, 1 or 2); leave it out for unplanned work.',
    inputSchema: {
      what: z.string().min(2).max(600).describe('What was built'),
      hours: z.number().positive().max(24).describe('Hours spent'),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('YYYY-MM-DD, default today'),
      relatedAction: z.number().int().min(0).max(2).optional().describe('Index of the strategy action (0, 1 or 2)'),
    },
  },
  async ({ what, hours, date, relatedAction }) => {
    try {
      const s = await load();
      const d = date ?? todayISO();
      const log = { id: id('b'), date: d, week: weekOf(s.idea.createdAt, d), what, hours, relatedAction: relatedAction ?? null };
      const next = { ...s, buildLogs: [...s.buildLogs, log] };
      await save(next);
      const v = getVerdict(next);
      return text(`Logged ${hours}h in week ${log.week}: ${what}. Effort is now ${v.effort}h. Verdict: ${v.verdict}.`);
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'add_market_signal',
  {
    title: 'Log a market signal',
    description:
      'Log what the market said (proof). Tag it with one Five Forces or PESTEL tag, and if it came from a person, their Rogers adopter group. Saved with source "claude".',
    inputSchema: {
      what: z.string().min(2).max(600).describe('What happened, with numbers if any'),
      sentiment: z.enum(['positive', 'neutral', 'negative']),
      strength: z.number().int().min(1).max(3).describe('1 weak, 2 clear, 3 strong'),
      tag: z.enum(TAGS).describe(`One of: ${TAGS.join(', ')}`),
      adopter: z.enum(ADOPTERS).optional().describe(`If from a person: ${ADOPTERS.join(', ')}`),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('YYYY-MM-DD, default today'),
    },
  },
  async ({ what, sentiment, strength, tag, adopter, date }) => {
    try {
      const s = await load();
      const d = date ?? todayISO();
      const signal = { id: id('s'), date: d, week: weekOf(s.idea.createdAt, d), what, sentiment, strength: strength as 1 | 2 | 3, tag, adopter: adopter ?? null, source: 'claude' as const };
      const next = { ...s, signals: [...s.signals, signal] };
      await save(next);
      const v = getVerdict(next);
      return text(`Logged a ${sentiment} signal (strength ${strength}, ${TAG_INFO[tag].label}${adopter ? `, ${ADOPTER_INFO[adopter].label}` : ''}) in week ${signal.week}. Proof is now ${v.proof}. Verdict: ${v.verdict}.`);
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'update_criterion',
  {
    title: 'Update a kill criterion value',
    description: 'Set the current value of a kill criterion (find ids with get_status). Targets and deadlines cannot be changed here: they are locked and changed only in the app with a reason.',
    inputSchema: { id: z.string().describe('Criterion id'), current: z.number().min(0).describe('New current value') },
  },
  async ({ id: cid, current }) => {
    try {
      const s = await load();
      const c = s.criteria.find((x) => x.id === cid);
      if (!c) return fail(new Error(`No criterion with id ${cid}. Ids: ${s.criteria.map((x) => x.id).join(', ')}`));
      const next = { ...s, criteria: s.criteria.map((x) => (x.id === cid ? { ...x, current } : x)) };
      await save(next);
      const v = getVerdict(next);
      return text(`Updated: ${criterionSentence({ ...c, current })} (target ${c.comparison} ${c.target} by week ${c.deadlineWeek}). Status: ${v.criteriaStatus.find((x) => x.id === cid)?.status}. Verdict: ${v.verdict}.`);
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'run_checkin',
  {
    title: 'Weekly check-in',
    description: 'Save the weekly check-in with the 4 fixed questions. If nobody outside the team was talked to, a negative signal "No market contact this week" is added, like in the app.',
    inputSchema: {
      talkedTo: z.string().max(1000).describe('Who outside your team did you talk to this week? Empty if nobody.'),
      didNotWantToHear: z.string().max(1000).describe('What did the market say that you did not want to hear?'),
      criterionMoved: z.string().max(1000).describe('Which kill criterion moved, and how?'),
      stopDoing: z.string().max(1000).describe('What will you stop doing?'),
    },
  },
  async (a) => {
    try {
      const s = await load();
      const today = todayISO();
      const week = currentWeek(s);
      const checkin = { id: id('k'), week, date: today, talkedTo: a.talkedTo.trim(), didNotWantToHear: a.didNotWantToHear.trim(), criterionMoved: a.criterionMoved.trim(), stopDoing: a.stopDoing.trim(), coachQuestion: null, coachAnswer: null };
      const noContact = !checkin.talkedTo;
      const next: State = {
        ...s,
        checkins: [...s.checkins, checkin],
        signals: noContact
          ? [...s.signals, { id: id('s'), date: today, week, what: 'No market contact this week', sentiment: 'negative', strength: 1, tag: 'buyer_power', adopter: null, source: 'checkin' }]
          : s.signals,
      };
      await save(next);
      const v = getVerdict(next);
      return text(`Week ${week} check-in saved.${noContact ? ' No market contact, so a negative signal was added.' : ''} Verdict: ${v.verdict}. ${v.reasons[0] ?? ''}`);
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'explain_model',
  {
    title: 'Explain a course model',
    description: 'How Kill Switch uses a course model: Rumelt, Mintzberg, Five Forces / PESTEL, or Rogers.',
    inputSchema: { name: z.string().describe('Model name, for example "Rogers" or "Five Forces"') },
  },
  async ({ name }) => {
    const t = findTheory(name);
    if (!t) return text(`Unknown model "${name}". Kill Switch uses: ${THEORY_LIST.map((x) => x.name).join(', ')}.`);
    return text(`# ${t.name}: ${t.short} (${t.author})\n${t.explain}\n\nIn Kill Switch: ${t.inApp}\nWhere: ${t.where}`);
  },
);

server.registerResource(
  'status',
  'killswitch://status',
  { title: 'Kill Switch status', description: 'Same as get_status: verdict, reasons, criteria, effort and proof.', mimeType: 'text/markdown' },
  async (uri) => {
    try {
      return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: statusText(await load()) }] };
    } catch (e) {
      return { contents: [{ uri: uri.href, mimeType: 'text/plain', text: e instanceof Error ? e.message : String(e) }] };
    }
  },
);

server.registerPrompt(
  'kill_or_continue',
  {
    title: 'Kill or continue?',
    description: 'Ask Claude for an honest recommendation using the Kill Switch status and the course models.',
    argsSchema: {},
  },
  () => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text:
            'Call the killswitch get_status tool (and get_logs if you need detail). Then act as a blunt but fair investor: say whether I should keep going, pivot or kill this idea, and whether you agree with the rule based verdict. Use the course models by name where they fit: Rumelt (is this a real strategy or a wish?), Mintzberg (planned vs what really happened), Porter\'s Five Forces and PESTEL (where the market pressure is), Rogers (do innovators and early adopters want it?). Quote my real numbers. End with one concrete thing to do this week that produces new market evidence. No flattery.',
        },
      },
    ],
  }),
);

await server.connect(new StdioServerTransport());
console.error(`[killswitch] MCP server ready. File: ${FILE}`);
