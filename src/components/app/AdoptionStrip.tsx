import { motion } from 'motion/react';
import { Users, AlertTriangle } from 'lucide-react';
import type { State } from '../../lib/types';
import { getAdoptionCounts } from '../../lib/verdict';
import { ADOPTER_INFO, THEORIES } from '../../lib/theory';
import { Card, CardHead } from '../ui/Card';
import { Tag } from '../ui/Tag';
import { SETTLE } from '../ui/status';

/** Rogers: the five adopter groups with positive and negative counts. */
export function AdoptionStrip({ state }: { state: State }) {
  const rows = getAdoptionCounts(state);
  const earlyYes = rows.slice(0, 2).reduce((n, r) => n + r.positive, 0);
  const max = Math.max(1, ...rows.map((r) => r.positive + r.negative + r.neutral));
  const share = [2.5, 13.5, 34, 34, 16];
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Adoption" icon={<Users size={16} />} sub="Who said yes, along the adoption curve" right={<Tag theory={THEORIES.rogers} />} />
      {earlyYes === 0 && (
        <div className="mt-4 flex gap-2.5 rounded-xl border border-pivot/30 bg-pivot/[0.07] p-3.5">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-pivot" />
          <p className="text-[14px] leading-5 text-ink">No innovator or early adopter has said yes yet. If they do not want it, the majority never will.</p>
        </div>
      )}
      <div className="mt-4 flex flex-col gap-1.5 sm:grid sm:grid-cols-5">
        {rows.map((r, i) => {
          const early = i < 2;
          return (
            <div key={r.group} className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 sm:flex-col sm:items-stretch sm:gap-0 sm:p-3 ${early ? 'border-line-2 bg-raise' : 'border-line bg-well'}`}>
              <div className="order-last flex h-[36px] items-end justify-center gap-1 sm:order-none sm:h-[72px]">
                <Col n={r.positive} max={max} color="#22C55E" label="positive" />
                <Col n={r.negative} max={max} color="#EF4444" label="negative" />
              </div>
              <div className="min-w-0 flex-1 sm:mt-2 sm:flex-none sm:text-center">
                <p className="text-[14px] font-medium leading-5 sm:text-[12px] sm:leading-4">{ADOPTER_INFO[r.group].label}</p>
                <p className="num text-[12px] text-faint sm:text-[10px]">{share[i]}%<span className="sm:hidden"> of the market</span></p>
              </div>
              <p className="num text-[13px] sm:mt-1 sm:text-center sm:text-[12px]"><span className="text-keep">+{r.positive}</span> <span className="text-faint">/</span> <span className="text-kill">−{r.negative}</span></p>
            </div>
          );
        })}
      </div>
      <p className="hint mt-3">Percent = share of the market in each group (Rogers). Early groups are highlighted: start there.</p>
    </Card>
  );
}

function Col({ n, max, color, label }: { n: number; max: number; color: string; label: string }) {
  return (
    <motion.span
      aria-label={`${n} ${label}`}
      className="w-2.5 rounded-t-[3px] sm:w-3.5"
      style={{ background: n ? color : '#2A2A30' }}
      initial={{ height: 0 }}
      animate={{ height: `${n ? Math.max(12, (n / max) * 100) : 6}%` }}
      transition={{ duration: 0.36, ease: SETTLE }}
    />
  );
}
