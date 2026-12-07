// The example founder. Fake data, always labelled "Example data". No real companies or people.
// Dates are relative to `now`, so the example is always in week 5 with four weeks of logs behind it.
import type { State } from './types';
import { STATE_VERSION } from './schema';
import { shiftDays } from './week';

export function makeExample(now: Date = new Date()): State {
  const start = new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000);
  const d = (day: number) => shiftDays(start, day); // day 0 = createdAt
  return {
    version: STATE_VERSION,
    idea: {
      id: 'ex-idea',
      name: 'StudyBuddy',
      description: 'An app that matches students who want to study together.',
      createdAt: d(0),
      passion: 9,
      isExample: true,
    },
    strategy: {
      diagnosis: 'Students study alone and lose motivation before exams',
      guidingPolicy: 'Match students from the same course in the first week of term',
      actions: ['Build the matching screen', 'Interview 20 students', 'Get 10 sign ups from one course'],
    },
    criteria: [
      {
        id: 'ex-c1', metric: 'say they would use it', unit: 'of 20 interviewed students',
        comparison: 'at least', target: 5, deadlineWeek: 2, current: 3, changeLog: [],
      },
      {
        id: 'ex-c2', metric: 'signed up', unit: 'students',
        comparison: 'at least', target: 10, deadlineWeek: 3, current: 2, changeLog: [],
      },
    ],
    buildLogs: [
      { id: 'ex-b1', date: d(1), week: 1, what: 'Matching screen: course picker and swipe cards', hours: 8, relatedAction: 0 },
      { id: 'ex-b2', date: d(4), week: 1, what: 'Profile page with study habits', hours: 4, relatedAction: null },
      { id: 'ex-b3', date: d(8), week: 2, what: 'Matching screen: filters and empty states', hours: 5, relatedAction: 0 },
      { id: 'ex-b4', date: d(11), week: 2, what: 'Push notifications for new matches', hours: 5, relatedAction: null },
      { id: 'ex-b5', date: d(15), week: 3, what: 'Full redesign in a new colour scheme (not planned)', hours: 7, relatedAction: null },
      { id: 'ex-b6', date: d(18), week: 3, what: 'Notification settings screen', hours: 3, relatedAction: null },
      { id: 'ex-b7', date: d(23), week: 4, what: 'Redesign: onboarding animations', hours: 3, relatedAction: null },
    ],
    signals: [
      {
        id: 'ex-s1', date: d(3), week: 1, what: 'A course rep wants to try it with her group',
        sentiment: 'positive', strength: 2, tag: 'buyer_power', adopter: 'early_adopter', source: 'app',
      },
      {
        id: 'ex-s2', date: d(10), week: 2, what: 'Only 3 of 20 interviewed students say they would use it',
        sentiment: 'negative', strength: 2, tag: 'buyer_power', adopter: null, source: 'app',
      },
      {
        id: 'ex-s3', date: d(12), week: 2, what: 'Students say they already use group chats to find study partners',
        sentiment: 'negative', strength: 2, tag: 'substitutes', adopter: null, source: 'app',
      },
      {
        id: 'ex-s4', date: d(16), week: 3, what: 'A free study-partner feature appears in the university app',
        sentiment: 'negative', strength: 3, tag: 'rivalry', adopter: null, source: 'app',
      },
      {
        id: 'ex-s5', date: d(19), week: 3, what: '2 sign ups from the landing page',
        sentiment: 'neutral', strength: 1, tag: 'buyer_power', adopter: null, source: 'app',
      },
      {
        id: 'ex-s6', date: d(22), week: 4, what: 'A second-year student will wait until her friends use it',
        sentiment: 'negative', strength: 1, tag: 'social', adopter: 'early_majority', source: 'app',
      },
      {
        id: 'ex-s7', date: d(25), week: 4, what: 'No market contact this week',
        sentiment: 'negative', strength: 1, tag: 'buyer_power', adopter: null, source: 'checkin',
      },
    ],
    checkins: [
      {
        id: 'ex-k1', week: 2, date: d(13),
        talkedTo: '20 students from the economics course, in the library',
        didNotWantToHear: 'Most of them already use group chats and do not want another app',
        criterionMoved: 'Would use it: went from 0 to 3 of 20. Target is 5.',
        stopDoing: 'Polishing the matching screen before more people say yes',
        coachQuestion: 'If 17 of 20 said no, what did the 3 who said yes have in common?',
        coachAnswer: 'They all study for the same hard exam and do not know anyone in the course.',
      },
      {
        id: 'ex-k2', week: 4, date: d(25),
        talkedTo: '',
        didNotWantToHear: 'Nothing new, I was busy with the redesign',
        criterionMoved: 'None. Sign ups still at 2.',
        stopDoing: 'Maybe the redesign',
        coachQuestion: null,
        coachAnswer: null,
      },
    ],
    updatedAt: now.toISOString(),
  };
}
