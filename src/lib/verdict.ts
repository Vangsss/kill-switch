// Pure verdict logic. No React and no browser APIs, so the MCP server can import it too.
import type {
  State, VerdictResult, VerdictKind, CriterionStatus, KillCriterion, Tag, Adopter, Signal,
} from './types';
import { TAGS, ADOPTERS } from './schema';
import { weekOf } from './week';

/** Sign of a sentiment: positive +1, neutral 0, negative -1. */
const SIGN = { positive: 1, neutral: 0, negative: -1 } as const;

/** Rule: effort is the total hours of all build logs. */
export function getEffort(state: State): number {
  return round1(state.buildLogs.reduce((s, l) => s + l.hours, 0));
}

/** Rule: proof is the sum over all signals of strength x (+1 positive, 0 neutral, -1 negative). */
export function getProof(state: State): number {
  return state.signals.reduce((s, x) => s + x.strength * SIGN[x.sentiment], 0);
}

/** The week the founder is in today. */
export function currentWeek(state: State, today: Date | string = new Date()): number {
  return weekOf(state.idea.createdAt, today);
}

/** Whether the criterion's target is met by its current value. */
export function isMet(c: KillCriterion): boolean {
  return c.comparison === 'at least' ? c.current >= c.target : c.current <= c.target;
}

/**
 * Rule: a criterion is FAILED if the current week is past deadlineWeek and the target is not met.
 * It is AT RISK if the current week is deadlineWeek or deadlineWeek - 1 and the value is far off:
 * below 50% of the target for "at least", or already above the target for "at most".
 * Otherwise it is ON TRACK.
 */
export function criterionStatus(c: KillCriterion, week: number): CriterionStatus {
  if (week > c.deadlineWeek && !isMet(c)) return 'failed';
  const nearDeadline = week === c.deadlineWeek || week === c.deadlineWeek - 1;
  if (nearDeadline) {
    const farOff = c.comparison === 'at least' ? c.current < c.target * 0.5 : c.current > c.target;
    if (farOff) return 'at_risk';
  }
  return 'on_track';
}

/** Hours and positive signal count per week, for weeks 1..upTo. */
export function weekly(state: State, upTo: number) {
  const rows = Array.from({ length: Math.max(upTo, 1) }, (_, i) => ({ week: i + 1, hours: 0, positives: 0, negatives: 0 }));
  for (const l of state.buildLogs) if (l.week <= rows.length) rows[l.week - 1].hours += l.hours;
  for (const s of state.signals) {
    if (s.week > rows.length) continue;
    if (s.sentiment === 'positive') rows[s.week - 1].positives += 1;
    if (s.sentiment === 'negative') rows[s.week - 1].negatives += 1;
  }
  return rows;
}

/**
 * Longest run of consecutive weeks where the founder built (hours > 0) but heard zero positive signals.
 * Returns the run length and the hours built in it.
 */
export function silentBuildStreak(state: State, upTo: number) {
  let best = { length: 0, hours: 0, from: 0, to: 0 };
  let cur = { length: 0, hours: 0, from: 0, to: 0 };
  for (const w of weekly(state, upTo)) {
    if (w.hours > 0 && w.positives === 0) {
      cur = cur.length === 0
        ? { length: 1, hours: w.hours, from: w.week, to: w.week }
        : { length: cur.length + 1, hours: cur.hours + w.hours, from: cur.from, to: w.week };
      if (cur.length > best.length) best = { ...cur };
    } else {
      cur = { length: 0, hours: 0, from: 0, to: 0 };
    }
  }
  return { ...best, hours: round1(best.hours) };
}

/** One plain sentence for a criterion, e.g. "only 3 of 20 interviewed students say they would use it". */
export function criterionSentence(c: KillCriterion): string {
  const lead = c.comparison === 'at least' ? (isMet(c) ? '' : 'only ') : (isMet(c) ? '' : 'already ');
  return `${lead}${fmt(c.current)} ${c.unit} ${c.metric}`.replace(/\s+/g, ' ').trim();
}

/**
 * The verdict. Order of checks:
 * 1. KILL if any criterion failed, or 3+ weeks in a row with build hours but zero positive signals,
 *    or proof is -6 or lower.
 * 2. PIVOT if not KILL and any criterion is at risk, or effort >= 20h with proof <= 0,
 *    or it is week 3+ and no innovator or early adopter has given a positive signal.
 * 3. Otherwise KEEP_GOING.
 * Reasons: plain sentences with real numbers, most important first, at most 3.
 */
export function getVerdict(state: State, today: Date | string = new Date()): VerdictResult {
  const week = currentWeek(state, today);
  const effort = getEffort(state);
  const proof = getProof(state);
  const criteriaStatus = state.criteria.map((c) => ({ id: c.id, status: criterionStatus(c, week) }));
  const positives = state.signals.filter((s) => s.sentiment === 'positive').length;

  const failed = state.criteria.filter((c) => criterionStatus(c, week) === 'failed');
  const atRisk = state.criteria.filter((c) => criterionStatus(c, week) === 'at_risk');
  const streak = silentBuildStreak(state, week);
  const earlyYes = state.signals.some(
    (s) => s.sentiment === 'positive' && (s.adopter === 'innovator' || s.adopter === 'early_adopter'),
  );

  // KILL rules, each with its reason (most important first).
  const kill: string[] = [];
  for (const c of failed) {
    kill.push(`Kill criterion failed: ${criterionSentence(c)} (target ${c.comparison} ${fmt(c.target)}, deadline week ${c.deadlineWeek})`);
  }
  if (streak.length >= 3) {
    kill.push(`${fmt(streak.hours)} hours built, 0 positive signals in ${streak.length} weeks (weeks ${streak.from} to ${streak.to})`);
  }
  if (proof <= -6) {
    kill.push(`Proof score is ${proof}: the market said no far more than yes`);
  }

  // PIVOT rules.
  const pivot: string[] = [];
  for (const c of atRisk) {
    pivot.push(`Kill criterion at risk: ${criterionSentence(c)} (target ${c.comparison} ${fmt(c.target)} by week ${c.deadlineWeek})`);
  }
  if (effort >= 20 && proof <= 0) {
    pivot.push(`${fmt(effort)} hours built, but proof is only ${proof} from ${state.signals.length} signals`);
  }
  if (week >= 3 && !earlyYes) {
    pivot.push(`Week ${week} and no innovator or early adopter has said yes yet (Rogers)`);
  }

  let verdict: VerdictKind;
  let reasons: string[];
  if (kill.length) {
    verdict = 'KILL';
    reasons = [...kill, ...pivot];
  } else if (pivot.length) {
    verdict = 'PIVOT';
    reasons = pivot;
  } else {
    verdict = 'KEEP_GOING';
    reasons = keepReasons(state, week, effort, proof, positives, earlyYes);
  }
  return { verdict, reasons: reasons.slice(0, 3), effort, proof, criteriaStatus };
}

/** Reasons for KEEP_GOING, still with real numbers. */
function keepReasons(state: State, week: number, effort: number, proof: number, positives: number, earlyYes: boolean): string[] {
  const out: string[] = [];
  if (!state.buildLogs.length && !state.signals.length) {
    out.push('No logs yet: log what you build and what the market says');
  }
  if (state.signals.length) out.push(`Proof is ${proof >= 0 ? '+' : ''}${proof} from ${positives} positive of ${state.signals.length} signals`);
  if (state.criteria.length) out.push(`All ${state.criteria.length} kill criteria are on track in week ${week}`);
  if (earlyYes) out.push('Early adopters already said yes (Rogers)');
  else if (effort > 0) out.push(`${fmt(effort)} hours built so far, under the 20 hour warning line`);
  return out.slice(0, 3);
}

/** Force map: per tag, number of signals and their balance (sum of signed strength). */
export function getForceBalance(state: State) {
  return TAGS.map((tag: Tag) => {
    const list = state.signals.filter((s) => s.tag === tag);
    const balance = list.reduce((s, x) => s + x.strength * SIGN[x.sentiment], 0);
    return {
      tag,
      count: list.length,
      balance,
      positive: list.filter((s) => s.sentiment === 'positive').length,
      negative: list.filter((s) => s.sentiment === 'negative').length,
    };
  });
}

/** Adoption strip: per Rogers adopter group, positive, neutral and negative counts. */
export function getAdoptionCounts(state: State) {
  return ADOPTERS.map((group: Adopter) => {
    const list = state.signals.filter((s: Signal) => s.adopter === group);
    return {
      group,
      positive: list.filter((s) => s.sentiment === 'positive').length,
      neutral: list.filter((s) => s.sentiment === 'neutral').length,
      negative: list.filter((s) => s.sentiment === 'negative').length,
    };
  });
}

/** Plan vs reality (Mintzberg): hours per planned action and hours on unplanned (emergent) work. */
export function getPlanVsReality(state: State) {
  const planned = state.strategy.actions.map((action, i) => ({
    index: i,
    action,
    hours: round1(state.buildLogs.filter((l) => l.relatedAction === i).reduce((s, l) => s + l.hours, 0)),
  }));
  const emergentLogs = state.buildLogs.filter((l) => l.relatedAction === null);
  const emergentHours = round1(emergentLogs.reduce((s, l) => s + l.hours, 0));
  const total = getEffort(state);
  const emergentShare = total > 0 ? Math.round((emergentHours / total) * 100) : 0;
  return { planned, emergentLogs, emergentHours, total, emergentShare };
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** Every verdict rule with whether it fires right now, for the "Why this verdict?" explainer. */
export interface RuleCheck {
  kind: 'KILL' | 'PIVOT';
  rule: string;
  active: boolean;
  now: string;
}

export function getRuleChecks(state: State, today: Date | string = new Date()): RuleCheck[] {
  const week = currentWeek(state, today);
  const effort = getEffort(state);
  const proof = getProof(state);
  const failed = state.criteria.filter((c) => criterionStatus(c, week) === 'failed').length;
  const atRisk = state.criteria.filter((c) => criterionStatus(c, week) === 'at_risk').length;
  const streak = silentBuildStreak(state, week);
  const earlyYes = state.signals.some((s) => s.sentiment === 'positive' && (s.adopter === 'innovator' || s.adopter === 'early_adopter'));
  return [
    { kind: 'KILL', rule: 'A kill criterion missed its deadline', active: failed > 0, now: `${failed} of ${state.criteria.length} failed` },
    { kind: 'KILL', rule: '3 or more weeks of building with no positive signal', active: streak.length >= 3, now: `${streak.length} week${streak.length === 1 ? '' : 's'} in a row` },
    { kind: 'KILL', rule: 'Proof score at -6 or lower', active: proof <= -6, now: `Proof is ${proof}` },
    { kind: 'PIVOT', rule: 'A kill criterion is close to its deadline and behind', active: atRisk > 0, now: `${atRisk} at risk` },
    { kind: 'PIVOT', rule: '20+ hours built while proof is 0 or below', active: effort >= 20 && proof <= 0, now: `${fmt(effort)}h built, proof ${proof}` },
    { kind: 'PIVOT', rule: 'Week 3 or later and no early adopter said yes (Rogers)', active: week >= 3 && !earlyYes, now: earlyYes ? 'An early adopter said yes' : `Week ${week}, no early yes` },
  ];
}
