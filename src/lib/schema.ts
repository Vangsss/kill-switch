// Zod schemas for the whole app state.
// No React and no browser APIs: the app, the API route and the MCP server all import this file.
import { z } from 'zod';

export const TAGS = [
  'rivalry', 'new_entrants', 'substitutes', 'buyer_power', 'supplier_power',
  'political', 'economic', 'social', 'technological', 'environmental', 'legal',
] as const;
export const ADOPTERS = ['innovator', 'early_adopter', 'early_majority', 'late_majority', 'laggard'] as const;

const isoDate = z.string().min(8).max(40);

export const IdeaSchema = z.object({
  id: z.string(),
  name: z.string().max(120),
  description: z.string().max(600),
  createdAt: isoDate,
  passion: z.number().min(1).max(10),
  isExample: z.boolean(),
});

export const StrategySchema = z.object({
  diagnosis: z.string().max(600),
  guidingPolicy: z.string().max(600),
  actions: z.array(z.string().max(300)).length(3),
});

export const ChangeSchema = z.object({
  date: isoDate,
  from: z.string().max(200),
  to: z.string().max(200),
  reason: z.string().max(400),
});

export const KillCriterionSchema = z.object({
  id: z.string(),
  metric: z.string().max(200),
  target: z.number(),
  unit: z.string().max(120),
  comparison: z.enum(['at least', 'at most']),
  deadlineWeek: z.number().int().min(1).max(104),
  current: z.number(),
  changeLog: z.array(ChangeSchema),
});

export const BuildLogSchema = z.object({
  id: z.string(),
  date: isoDate,
  week: z.number().int().min(1),
  what: z.string().max(600),
  hours: z.number().min(0).max(200),
  relatedAction: z.number().int().min(0).max(2).nullable(),
});

export const SignalSchema = z.object({
  id: z.string(),
  date: isoDate,
  week: z.number().int().min(1),
  what: z.string().max(600),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  strength: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  tag: z.enum(TAGS),
  adopter: z.enum(ADOPTERS).nullable(),
  source: z.enum(['app', 'checkin', 'claude']),
});

export const CheckinSchema = z.object({
  id: z.string(),
  week: z.number().int().min(1),
  date: isoDate,
  talkedTo: z.string().max(1000),
  didNotWantToHear: z.string().max(1000),
  criterionMoved: z.string().max(1000),
  stopDoing: z.string().max(1000),
  coachQuestion: z.string().max(1500).nullable(),
  coachAnswer: z.string().max(1500).nullable(),
});

export const StateSchema = z.object({
  version: z.number(),
  idea: IdeaSchema,
  strategy: StrategySchema,
  criteria: z.array(KillCriterionSchema),
  buildLogs: z.array(BuildLogSchema),
  signals: z.array(SignalSchema),
  checkins: z.array(CheckinSchema),
  updatedAt: isoDate,
});

export const STATE_VERSION = 1;
