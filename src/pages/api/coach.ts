// AI coach. The only server route. POST only.
// Order: Gemini (key from the GEMINI_API_KEY env var) -> keyless Pollinations -> rule based answer. It never fails the user.
// Never logs the key or the request body.
import type { APIRoute } from 'astro';
import { z } from 'zod';
import { StateSchema, CheckinSchema } from '../../lib/schema';
import type { State, VerdictResult, CoachResponse, Checkin } from '../../lib/types';
import { getVerdict, getPlanVsReality, currentWeek, criterionSentence } from '../../lib/verdict';
import { rulesReview, rulesQuestion } from '../../lib/coachRules';
import { TAG_INFO, ADOPTER_INFO } from '../../lib/theory';

export const prerender = false;

const MAX_BYTES = 30 * 1024;
const TIMEOUT_MS = 15_000;
const MODEL_TAGS = ['Rumelt', 'Mintzberg', 'Five Forces', 'PESTEL', 'Rogers'] as const;

const VerdictSchema = z.object({
  verdict: z.enum(['KEEP_GOING', 'PIVOT', 'KILL']),
  reasons: z.array(z.string().max(400)).max(5),
  effort: z.number(),
  proof: z.number(),
  criteriaStatus: z.array(z.object({ id: z.string(), status: z.enum(['on_track', 'at_risk', 'failed']) })),
});

const BodySchema = z.object({
  mode: z.enum(['review', 'checkin_question']),
  state: StateSchema,
  verdict: VerdictSchema,
  checkin: CheckinSchema.partial().optional(),
});

const AnswerSchema = z.object({
  verdict_agrees: z.boolean(),
  message: z.string().min(5).max(1500),
  next_step: z.string().max(600).default(''),
  model_tag: z.enum(MODEL_TAGS),
});

const SYSTEM_REVIEW =
  'You are a blunt but fair startup investor coaching a young first time founder. You only use the data you are given. Refer to their real numbers. Say whether you agree with the rule based verdict and why. Name the one course model the main problem belongs to: Rumelt (bad strategy), Mintzberg (planned vs what really happened), Five Forces or PESTEL (market pressure), or Rogers (no early adopters). End with one concrete thing to do this week that would produce new market evidence. Maximum 120 words. No flattery.';
const SYSTEM_QUESTION =
  'You are a blunt but fair startup investor coaching a young first time founder. You only use the data you are given. Read their weekly check-in answers and ask ONE sharp follow up question based on them, referring to their real numbers or words. Name the one course model the question belongs to: Rumelt, Mintzberg, Five Forces, PESTEL or Rogers. Maximum 40 words. No flattery.';
const JSON_RULE =
  'Reply with JSON only, exactly this shape: {"verdict_agrees": boolean, "message": string, "next_step": string, "model_tag": "Rumelt" | "Mintzberg" | "Five Forces" | "PESTEL" | "Rogers"}.';

// Simple in-memory rate limit: 10 requests per minute per IP (per server instance).
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 10;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const GET: APIRoute = () => json({ error: 'Use POST.' }, 405);

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || safeAddr(() => clientAddress) || 'unknown';
  if (limited(ip)) return json({ error: 'Too many requests. Try again in a minute.' }, 429);

  const len = Number(request.headers.get('content-length') ?? 0);
  if (len > MAX_BYTES) return json({ error: 'Request too large.' }, 413);
  const text = await request.text();
  if (text.length > MAX_BYTES) return json({ error: 'Request too large.' }, 413);

  let body: z.infer<typeof BodySchema>;
  try {
    const parsed = BodySchema.safeParse(JSON.parse(text));
    if (!parsed.success) return json({ error: 'Invalid request.' }, 400);
    body = parsed.data;
  } catch {
    return json({ error: 'Invalid JSON.' }, 400);
  }

  // Recompute the verdict on the server so the coach always sees the real rules.
  const state = body.state as State;
  const verdict: VerdictResult = getVerdict(state);
  const checkin = body.checkin as Partial<Checkin> | undefined;
  const system = body.mode === 'review' ? SYSTEM_REVIEW : SYSTEM_QUESTION;
  const prompt = buildPrompt(state, verdict, body.mode, checkin);

  const gemini = await tryGemini(system, prompt);
  if (gemini) return json({ source: 'gemini', ...gemini } satisfies CoachResponse);

  const poll = await tryPollinations(system, prompt);
  if (poll) return json({ source: 'pollinations', ...poll } satisfies CoachResponse);

  return json(body.mode === 'review' ? rulesReview(state, verdict) : rulesQuestion(state, verdict, checkin));
};

function safeAddr(fn: () => string) {
  try {
    return fn();
  } catch {
    return '';
  }
}

/** The data the coach may use, as compact plain text. */
function buildPrompt(state: State, v: VerdictResult, mode: 'review' | 'checkin_question', checkin?: Partial<Checkin>): string {
  const week = currentWeek(state);
  const plan = getPlanVsReality(state);
  const lines = [
    `Idea: ${state.idea.name}: ${state.idea.description} (passion ${state.idea.passion}/10). Now week ${week}.`,
    `Strategy. Diagnosis: ${state.strategy.diagnosis}. Guiding policy: ${state.strategy.guidingPolicy}. Actions: ${state.strategy.actions.map((a, i) => `${i + 1}) ${a}`).join(' ')}`,
    `Kill criteria: ${state.criteria.map((c) => `${c.comparison} ${c.target} ${c.unit} ${c.metric} by week ${c.deadlineWeek}, now ${criterionSentence(c)} [${v.criteriaStatus.find((s) => s.id === c.id)?.status}]${c.changeLog.length ? `, changed ${c.changeLog.length}x` : ''}`).join('; ')}`,
    `Effort: ${v.effort} hours. Proof score: ${v.proof}. Plan vs reality: ${plan.planned.map((p) => `action ${p.index + 1} ${p.hours}h`).join(', ')}, unplanned ${plan.emergentHours}h (${plan.emergentShare}%).`,
    `Build logs: ${state.buildLogs.slice(-15).map((l) => `W${l.week} ${l.hours}h ${l.what}`).join('; ') || 'none'}`,
    `Market signals: ${state.signals.slice(-20).map((s) => `W${s.week} ${s.sentiment} x${s.strength} [${TAG_INFO[s.tag].label}${s.adopter ? `, ${ADOPTER_INFO[s.adopter].label}` : ''}] ${s.what}`).join('; ') || 'none'}`,
    `Rule based verdict: ${v.verdict}. Reasons: ${v.reasons.join(' | ')}`,
  ];
  if (mode === 'checkin_question' && checkin) {
    lines.push(
      `This week's check-in. Who they talked to: "${checkin.talkedTo || '(nobody)'}". What they did not want to hear: "${checkin.didNotWantToHear || ''}". Which criterion moved: "${checkin.criterionMoved || ''}". What they will stop doing: "${checkin.stopDoing || ''}".`,
      'Put the question in "message". Put a short hint on how to answer it in "next_step". Set verdict_agrees to true.',
    );
  }
  lines.push(JSON_RULE);
  return lines.join('\n').slice(0, 12_000);
}

async function withTimeout(url: string, init: RequestInit): Promise<Response | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Pull a JSON object out of model text (handles ```json fences) and validate it. */
function parseAnswer(text: string | undefined | null) {
  if (!text) return null;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const res = AnswerSchema.safeParse(JSON.parse(text.slice(start, end + 1)));
    return res.success ? res.data : null;
  } catch {
    return null;
  }
}

async function tryGemini(system: string, prompt: string) {
  const key = import.meta.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  const model = import.meta.env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  if (!key || !model) return null;
  const res = await withTimeout(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 800,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            verdict_agrees: { type: 'BOOLEAN' },
            message: { type: 'STRING' },
            next_step: { type: 'STRING' },
            model_tag: { type: 'STRING', enum: [...MODEL_TAGS] },
          },
          required: ['verdict_agrees', 'message', 'next_step', 'model_tag'],
        },
      },
    }),
  });
  if (!res || !res.ok) {
    if (res) console.warn(`[coach] Gemini returned ${res.status}, falling back`);
    return null;
  }
  try {
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    return parseAnswer(data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join(''));
  } catch {
    return null;
  }
}

async function tryPollinations(system: string, prompt: string) {
  const res = await withTimeout('https://text.pollinations.ai/openai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'openai',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      private: true,
    }),
  });
  if (!res || !res.ok) return null;
  try {
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return parseAnswer(data.choices?.[0]?.message?.content);
  } catch {
    return null;
  }
}
