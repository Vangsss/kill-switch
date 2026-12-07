// Two more fake founders for the landing page, so all three verdicts run on real rules.
// Fake data, labelled "Example data". No real companies or people.
import type { State } from './types';
import { STATE_VERSION } from './schema';
import { shiftDays } from './week';
import { makeExample } from './example';

const DAY = 24 * 60 * 60 * 1000;

/** Plantly: week 4, a criterion at its deadline and behind, 24h built for proof of -1. Gives PIVOT. */
export function makePivotExample(now: Date = new Date()): State {
  const start = new Date(now.getTime() - 21 * DAY);
  const d = (day: number) => shiftDays(start, day);
  return {
    version: STATE_VERSION,
    idea: { id: 'pv-idea', name: 'Plantly', description: 'Reminders that keep office plants alive.', createdAt: d(0), passion: 7, isExample: true },
    strategy: {
      diagnosis: 'Office managers forget to water plants and replace dead ones every quarter',
      guidingPolicy: 'Sell to office managers of small offices through one co-working space first',
      actions: ['Build the watering schedule', 'Visit 15 office managers', 'Run a free trial in one co-working space'],
    },
    criteria: [
      { id: 'pv-c1', metric: 'want a free trial', unit: 'of 15 office managers', comparison: 'at least', target: 8, deadlineWeek: 4, current: 3, changeLog: [] },
      { id: 'pv-c2', metric: 'active offices', unit: 'offices', comparison: 'at least', target: 5, deadlineWeek: 6, current: 1, changeLog: [] },
    ],
    buildLogs: [
      { id: 'pv-b1', date: d(2), week: 1, what: 'Watering schedule and plant list', hours: 7, relatedAction: 0 },
      { id: 'pv-b2', date: d(9), week: 2, what: 'Photo plant recognition (not planned)', hours: 9, relatedAction: null },
      { id: 'pv-b3', date: d(16), week: 3, what: 'Reminder emails', hours: 5, relatedAction: 0 },
      { id: 'pv-b4', date: d(20), week: 3, what: 'Trial set-up for the co-working space', hours: 3, relatedAction: 2 },
    ],
    signals: [
      { id: 'pv-s1', date: d(5), week: 1, what: 'A co-working manager wants to try it on 40 plants', sentiment: 'positive', strength: 2, tag: 'buyer_power', adopter: 'early_adopter', source: 'app' },
      { id: 'pv-s2', date: d(11), week: 2, what: 'Most offices already pay a plant service that waters for them', sentiment: 'negative', strength: 2, tag: 'substitutes', adopter: null, source: 'app' },
      { id: 'pv-s3', date: d(15), week: 3, what: 'Only 3 of 15 office managers want a trial', sentiment: 'negative', strength: 2, tag: 'buyer_power', adopter: 'early_majority', source: 'app' },
      { id: 'pv-s4', date: d(19), week: 3, what: 'Facilities staff like the reminder emails', sentiment: 'positive', strength: 1, tag: 'social', adopter: 'early_adopter', source: 'app' },
    ],
    checkins: [],
    updatedAt: now.toISOString(),
  };
}

/** Gigly: week 3, criteria on track, every week brought a yes. Gives KEEP GOING. */
export function makeKeepExample(now: Date = new Date()): State {
  const start = new Date(now.getTime() - 15 * DAY);
  const d = (day: number) => shiftDays(start, day);
  return {
    version: STATE_VERSION,
    idea: { id: 'kp-idea', name: 'Gigly', description: 'Shift swaps for student bar staff.', createdAt: d(0), passion: 8, isExample: true },
    strategy: {
      diagnosis: 'Student bar staff lose shifts because swaps happen in messy group chats',
      guidingPolicy: 'Start with the three bars next to campus and make a swap take one tap',
      actions: ['Build the swap request', 'Interview 20 bar workers', 'Launch in 3 bars'],
    },
    criteria: [
      { id: 'kp-c1', metric: 'would use it', unit: 'of 20 bar workers', comparison: 'at least', target: 10, deadlineWeek: 4, current: 9, changeLog: [] },
      { id: 'kp-c2', metric: 'signed up', unit: 'bar workers', comparison: 'at least', target: 15, deadlineWeek: 5, current: 7, changeLog: [] },
    ],
    buildLogs: [
      { id: 'kp-b1', date: d(1), week: 1, what: 'Swap request screen', hours: 6, relatedAction: 0 },
      { id: 'kp-b2', date: d(8), week: 2, what: 'Manager approval in one tap', hours: 5, relatedAction: 0 },
      { id: 'kp-b3', date: d(14), week: 2, what: 'Launch kit for the first bar', hours: 3, relatedAction: 2 },
    ],
    signals: [
      { id: 'kp-s1', date: d(3), week: 1, what: 'A bar manager asked for it before it existed', sentiment: 'positive', strength: 3, tag: 'buyer_power', adopter: 'innovator', source: 'app' },
      { id: 'kp-s2', date: d(9), week: 2, what: '9 of 20 bar workers say they would use it', sentiment: 'positive', strength: 2, tag: 'buyer_power', adopter: 'early_adopter', source: 'app' },
      { id: 'kp-s3', date: d(12), week: 2, what: 'Group chats are the only rival and everyone hates them', sentiment: 'positive', strength: 1, tag: 'substitutes', adopter: null, source: 'app' },
      { id: 'kp-s4', date: d(15), week: 3, what: '7 sign ups after one poster in the staff room', sentiment: 'positive', strength: 2, tag: 'social', adopter: 'early_adopter', source: 'app' },
    ],
    checkins: [],
    updatedAt: now.toISOString(),
  };
}

export const SAMPLES = [
  { key: 'kill', make: makeExample },
  { key: 'pivot', make: makePivotExample },
  { key: 'keep', make: makeKeepExample },
] as const;
