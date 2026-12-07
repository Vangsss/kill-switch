// All shared types, inferred from the zod schemas so they can never drift apart.
import type { z } from 'zod';
import type {
  IdeaSchema, StrategySchema, KillCriterionSchema, BuildLogSchema,
  SignalSchema, CheckinSchema, StateSchema, ChangeSchema,
} from './schema';
export { TAGS, ADOPTERS } from './schema';

export type Idea = z.infer<typeof IdeaSchema>;
export type Strategy = z.infer<typeof StrategySchema>;
export type KillCriterion = z.infer<typeof KillCriterionSchema>;
export type CriterionChange = z.infer<typeof ChangeSchema>;
export type BuildLog = z.infer<typeof BuildLogSchema>;
export type Signal = z.infer<typeof SignalSchema>;
export type Checkin = z.infer<typeof CheckinSchema>;
export type State = z.infer<typeof StateSchema>;

export type Tag = Signal['tag'];
export type Adopter = NonNullable<Signal['adopter']>;
export type Sentiment = Signal['sentiment'];

export type VerdictKind = 'KEEP_GOING' | 'PIVOT' | 'KILL';
export type CriterionStatus = 'on_track' | 'at_risk' | 'failed';

export interface VerdictResult {
  verdict: VerdictKind;
  reasons: string[];
  effort: number;
  proof: number;
  criteriaStatus: { id: string; status: CriterionStatus }[];
}

export type ModelTag = 'Rumelt' | 'Mintzberg' | 'Five Forces' | 'PESTEL' | 'Rogers';

export interface CoachResponse {
  source: 'gemini' | 'pollinations' | 'rules';
  verdict_agrees: boolean;
  message: string;
  next_step: string;
  model_tag: ModelTag;
}
