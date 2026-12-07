import { motion } from 'motion/react';
import { GitFork } from 'lucide-react';
import type { State } from '../../lib/types';
import { getPlanVsReality } from '../../lib/verdict';
import { THEORIES } from '../../lib/theory';
import { Card, CardHead } from '../ui/Card';
import { Tag } from '../ui/Tag';
import { EmptyState } from '../ui/EmptyState';
import { SETTLE } from '../ui/status';

/** Mintzberg: planned actions with hours, against unplanned (emergent) work. */
export function PlanVsReality({ state, onLog }: { state: State; onLog: () => void }) {
  const p = getPlanVsReality(state);
  const max = Math.max(1, ...p.planned.map((x) => x.hours), p.emergentHours);
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Plan vs Reality" icon={<GitFork size={16} />} sub="Deliberate vs emergent strategy" right={<Tag theory={THEORIES.mintzberg} />} />
      {p.total === 0 ? (
        <EmptyState icon={<GitFork size={18} />} title="No hours yet" text="Log build work and link it to an action to see where your time really goes." action={<button type="button" onClick={onLog} className="min-h-11 text-[14px] font-medium text-accent-ink">Log build work</button>} />
      ) : (
        <>
          <p className="mt-4 text-[20px] font-[600] leading-7 tracking-[-0.025em] sm:text-[22px]">
            <span className="num" style={{ color: p.emergentShare >= 50 ? '#F59E0B' : '#F4F4F5' }}>{p.emergentShare} percent</span>
            <span className="text-mute"> of your hours went to work you never planned.</span>
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <p className="eyebrow mb-2">Planned (deliberate)</p>
              <ul className="flex flex-col gap-2">
                {p.planned.map((a) => (
                  <li key={a.index} className={`well p-3.5 ${a.hours === 0 ? 'border-pivot/40' : ''}`}>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[14px] leading-5">{a.action}</p>
                      <span className="num shrink-0 text-[14px] font-semibold">{a.hours}h</span>
                    </div>
                    {a.hours === 0 ? (
                      <p className="mt-1.5 text-[12px] font-medium text-pivot">Planned but never done</p>
                    ) : (
                      <BarLine pct={a.hours / max} color="#F4F4F5" />
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-2">Emergent (not in the plan) · <span className="num text-ink">{p.emergentHours}h</span></p>
              {p.emergentLogs.length === 0 ? (
                <p className="well p-3.5 text-[14px] text-faint">All your work followed the plan.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {p.emergentLogs.map((l) => (
                    <li key={l.id} className="well p-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[14px] leading-5">{l.what}</p>
                        <span className="num shrink-0 text-[14px] font-semibold">{l.hours}h</span>
                      </div>
                      <BarLine pct={l.hours / max} color="#B8A6FF" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </Card>
  );
}

function BarLine({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="mt-2 h-1 overflow-hidden rounded-full bg-raise">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.36, ease: SETTLE }} />
    </div>
  );
}
