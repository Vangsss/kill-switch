// Calls the coach API. Never throws: on any failure it returns the rule-based answer.
import type { State, VerdictResult, CoachResponse, Checkin } from './types';
import { rulesReview, rulesQuestion } from './coachRules';

/** Keep the request under the server's 30 KB limit by trimming the oldest logs. */
function trim(state: State): State {
  let s = state;
  let guard = 0;
  while (JSON.stringify(s).length > 24_000 && guard++ < 200) {
    s = {
      ...s,
      buildLogs: s.buildLogs.slice(-Math.max(5, s.buildLogs.length - 5)),
      signals: s.signals.slice(-Math.max(5, s.signals.length - 5)),
      checkins: s.checkins.slice(-3),
    };
    if (s.buildLogs.length <= 5 && s.signals.length <= 5) break;
  }
  return s;
}

export async function askCoach(mode: 'review' | 'checkin_question', state: State, verdict: VerdictResult, checkin?: Partial<Checkin>): Promise<CoachResponse> {
  const fallback = () => (mode === 'review' ? rulesReview(state, verdict) : rulesQuestion(state, verdict, checkin));
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 35_000);
    const res = await fetch('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, state: trim(state), verdict, checkin }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!res.ok) return fallback();
    const data = (await res.json()) as CoachResponse;
    if (!data || typeof data.message !== 'string') return fallback();
    return data;
  } catch {
    return fallback();
  }
}
