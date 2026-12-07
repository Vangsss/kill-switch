// Rule-based coach answer built from the verdict, so the founder always gets something.
// Pure: used by the API route as its last fallback and by the app if the network fails.
import type { State, VerdictResult, CoachResponse, ModelTag, Checkin } from './types';
import { getPlanVsReality } from './verdict';

/** Which course model the main problem belongs to, from the first reason. */
export function modelTagFor(state: State, v: VerdictResult): ModelTag {
  const r = (v.reasons[0] ?? '').toLowerCase();
  if (r.includes('rogers') || r.includes('early adopter')) return 'Rogers';
  if (r.includes('kill criterion')) return 'Rumelt';
  const plan = getPlanVsReality(state);
  if (plan.emergentShare >= 50 && plan.total >= 10) return 'Mintzberg';
  const neg = state.signals.filter((s) => s.sentiment === 'negative');
  const pestel = neg.filter((s) => ['political', 'economic', 'social', 'technological', 'environmental', 'legal'].includes(s.tag)).length;
  return pestel > neg.length / 2 ? 'PESTEL' : 'Five Forces';
}

export function rulesReview(state: State, v: VerdictResult): CoachResponse {
  const plan = getPlanVsReality(state);
  const tag = modelTagFor(state, v);
  const word = v.verdict === 'KILL' ? 'kill' : v.verdict === 'PIVOT' ? 'pivot' : 'keep going';
  const parts = [
    `The rules say ${word}, and the numbers back it: ${v.effort} hours built against a proof score of ${v.proof}.`,
    v.reasons[0] ? `${v.reasons[0]}.` : '',
    plan.total > 0 ? `${plan.emergentShare}% of your hours went to work you never planned.` : '',
  ].filter(Boolean);
  const next =
    v.verdict === 'KEEP_GOING'
      ? 'Talk to 5 new people from your target group this week and log each answer as a signal.'
      : v.verdict === 'PIVOT'
        ? 'Stop building for 7 days. Interview 10 people who have the problem and ask what they use today.'
        : 'Write down what you learned, then test one new problem with 5 interviews before you write any code.';
  return { source: 'rules', verdict_agrees: true, message: parts.join(' '), next_step: next, model_tag: tag };
}

export function rulesQuestion(state: State, v: VerdictResult, c?: Partial<Checkin>): CoachResponse {
  const tag = modelTagFor(state, v);
  let q: string;
  if (!c?.talkedTo?.trim()) q = 'You talked to nobody outside your team this week. Who exactly will you ask before you build anything else?';
  else if (!c?.didNotWantToHear?.trim()) q = 'If nothing surprised you, did you ask questions that could have hurt? What would a no sound like?';
  else if (!c?.stopDoing?.trim()) q = 'What is one thing you built this week that no user asked for?';
  else q = `You said: "${c.didNotWantToHear.slice(0, 120)}". What would have to be true for that to be wrong, and how will you test it this week?`;
  return { source: 'rules', verdict_agrees: true, message: q, next_step: 'Answer it in one honest sentence.', model_tag: tag };
}
