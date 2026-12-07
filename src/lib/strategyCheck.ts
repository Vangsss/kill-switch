// Rumelt strategy check: a plan that is only a goal is rejected.
// Pure functions, no browser APIs.

const GOAL_WORDS = [
  'grow', 'growth', 'succeed', 'success', 'be the best', 'the best', 'get users', 'more users', 'make money',
  'win', 'scale', 'go viral', 'be successful', 'dominate', 'be number one', 'be #1', 'get rich', 'disrupt',
];
// Signs that the text says WHO it is for.
const WHO = /\b(for|students?|people|founders?|parents|teachers|customers?|clients|workers|freelancers|teams?|creators?|gamers|athletes|kids|seniors|owners|who|whose)\b/i;
// Signs that the text says HOW it will work.
const HOW = /\b(by|through|via|using|with|when|because|so that|instead of|before|after|in the first|from the same|match|interview|build|sell|charge|partner|offer|launch|test|ask)\b/i;

export type FieldCheck = { ok: boolean; problem: string | null };

export function checkField(text: string, kind: 'diagnosis' | 'policy' | 'action'): FieldCheck {
  const t = text.trim();
  const what = kind === 'diagnosis' ? 'what problem, for whom' : kind === 'policy' ? 'how you will win' : 'a concrete step';
  if (!t) return { ok: false, problem: `Empty. Say ${what}.` };
  const lower = t.toLowerCase();
  const hasGoal = GOAL_WORDS.some((g) => new RegExp(`\\b${g.replace('#', '\\#')}\\b`).test(lower));
  const hasWho = WHO.test(lower);
  const hasHow = HOW.test(lower);
  if (hasGoal && !hasWho && !hasHow) {
    return { ok: false, problem: `This is a wish, not a strategy. Missing: ${kind === 'diagnosis' ? 'who has the problem' : 'who it is for and how'}.` };
  }
  if (t.length < 15) return { ok: false, problem: `Too short to be a plan. Say ${what}.` };
  if (kind === 'diagnosis' && !hasWho) return { ok: false, problem: 'Name who has the problem (for example "students", "freelancers").' };
  if (kind === 'policy' && !hasHow && !hasWho) return { ok: false, problem: 'Say how you will win, not just what you want.' };
  return { ok: true, problem: null };
}

export function checkStrategy(diagnosis: string, policy: string, actions: string[]) {
  const d = checkField(diagnosis, 'diagnosis');
  const p = checkField(policy, 'policy');
  const a = actions.map((x) => checkField(x, 'action'));
  return { diagnosis: d, policy: p, actions: a, ok: d.ok && p.ok && a.every((x) => x.ok) };
}
