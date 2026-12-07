// Status colours, used the same way everywhere: KEEP GOING green, PIVOT amber, KILL red.
import type { VerdictKind, CriterionStatus } from '../../lib/types';

export const VERDICT_META: Record<VerdictKind, { label: string; color: string; soft: string; ring: string; line: string }> = {
  KEEP_GOING: { label: 'KEEP GOING', color: '#16A34A', soft: '#EEF8F1', ring: 'rgb(22 163 74 / 0.28)', line: 'Proof is keeping up with effort.' },
  PIVOT: { label: 'PIVOT', color: '#D97706', soft: '#FDF5E8', ring: 'rgb(217 119 6 / 0.3)', line: 'Something is off. Change the plan, not just the pixels.' },
  KILL: { label: 'KILL', color: '#DC2626', soft: '#FDEFEF', ring: 'rgb(220 38 38 / 0.3)', line: 'The market said no. Stop, and keep what you learned.' },
};

export const CRITERION_META: Record<CriterionStatus, { label: string; color: string; soft: string }> = {
  on_track: { label: 'On track', color: '#16A34A', soft: '#EEF8F1' },
  at_risk: { label: 'At risk', color: '#D97706', soft: '#FDF5E8' },
  failed: { label: 'Failed', color: '#DC2626', soft: '#FDEFEF' },
};

export const SETTLE = [0.16, 1, 0.3, 1] as const;
