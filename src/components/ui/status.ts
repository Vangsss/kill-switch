// Status colours, used the same way everywhere: KEEP GOING green, PIVOT amber, KILL red.
import type { VerdictKind, CriterionStatus } from '../../lib/types';

export const VERDICT_META: Record<VerdictKind, { label: string; color: string; soft: string; ring: string; line: string }> = {
  KEEP_GOING: { label: 'KEEP GOING', color: '#22C55E', soft: 'rgb(34 197 94 / 0.12)', ring: 'rgb(34 197 94 / 0.35)', line: 'Proof is keeping up with effort.' },
  PIVOT: { label: 'PIVOT', color: '#F59E0B', soft: 'rgb(245 158 11 / 0.12)', ring: 'rgb(245 158 11 / 0.35)', line: 'Something is off. Change the plan, not just the pixels.' },
  KILL: { label: 'KILL', color: '#EF4444', soft: 'rgb(239 68 68 / 0.12)', ring: 'rgb(239 68 68 / 0.38)', line: 'The market said no. Stop, and keep what you learned.' },
};

export const CRITERION_META: Record<CriterionStatus, { label: string; color: string; soft: string }> = {
  on_track: { label: 'On track', color: '#22C55E', soft: 'rgb(34 197 94 / 0.12)' },
  at_risk: { label: 'At risk', color: '#F59E0B', soft: 'rgb(245 158 11 / 0.12)' },
  failed: { label: 'Failed', color: '#EF4444', soft: 'rgb(239 68 68 / 0.12)' },
};

export const SETTLE = [0.16, 1, 0.3, 1] as const;
