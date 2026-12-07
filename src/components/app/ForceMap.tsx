import { useState } from 'react';
import { motion } from 'motion/react';
import { Grid3x3 } from 'lucide-react';
import type { State, Tag as TagT } from '../../lib/types';
import { getForceBalance } from '../../lib/verdict';
import { TAG_INFO, THEORIES } from '../../lib/theory';
import { Card, CardHead } from '../ui/Card';
import { Tag } from '../ui/Tag';
import { Modal } from '../ui/Modal';
import { SETTLE } from '../ui/status';

/** Five Forces + PESTEL: 11 tags coloured by balance, tap to see the signals. */
export function ForceMap({ state }: { state: State }) {
  const rows = getForceBalance(state);
  const [open, setOpen] = useState<TagT | null>(null);
  const worst = [...rows].sort((a, b) => a.balance - b.balance)[0];
  const list = open ? state.signals.filter((s) => s.tag === open) : [];
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Force map" icon={<Grid3x3 size={16} />} sub="Where the market pushes back" right={<Tag theory={THEORIES.forces} />} />
      {worst && worst.balance < 0 && (
        <p className="mt-4 text-[15px] leading-[22px] text-mute">
          Most pressure: <span className="font-semibold text-kill">{TAG_INFO[worst.tag].label}</span> ({worst.count} signals, balance {worst.balance}).
        </p>
      )}
      {(['Five Forces', 'PESTEL'] as const).map((g) => (
        <div key={g} className="mt-4">
          <p className="eyebrow mb-2">{g}</p>
          <motion.div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 xl:grid-cols-6" initial="h" animate="s" variants={{ h: {}, s: { transition: { staggerChildren: 0.03 } } }}>
            {rows.filter((r) => TAG_INFO[r.tag].group === g).map((r) => {
              const color = r.count === 0 ? null : r.balance > 0 ? '#16A34A' : r.balance < 0 ? '#DC2626' : '#8F8F8F';
              const alpha = Math.min(0.28, 0.08 + Math.abs(r.balance) * 0.04);
              return (
                <motion.button
                  key={r.tag}
                  type="button"
                  variants={{ h: { opacity: 0, scale: 0.96 }, s: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: SETTLE } } }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setOpen(r.tag)}
                  className="flex min-h-[78px] min-w-0 flex-col justify-between gap-2 rounded-xl border p-3 text-left transition-colors hover:brightness-125"
                  style={{
                    borderColor: color ? `${color}55` : '#E3E3E3',
                    background: color ? `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, #FFFFFF)` : '#F7F7F7',
                  }}
                  aria-label={`${TAG_INFO[r.tag].label}: ${r.count} signals, balance ${r.balance}`}
                >
                  <span className="text-[13px] font-medium leading-4" style={{ color: color ? '#171717' : '#8F8F8F' }}>{TAG_INFO[r.tag].label}</span>
                  <span className="flex items-baseline justify-between">
                    <span className="num text-[20px] font-semibold tracking-[-0.03em]" style={{ color: color ?? '#C4C4C4' }}>{r.count ? (r.balance > 0 ? `+${r.balance}` : r.balance) : '–'}</span>
                    <span className="num text-[11px] text-faint">{r.count} sig.</span>
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      ))}
      <Modal open={!!open} onClose={() => setOpen(null)} title={open ? TAG_INFO[open].label : ''}>
        {open && <p className="text-[14px] text-faint">{TAG_INFO[open].hint}.</p>}
        {list.length === 0 ? (
          <p className="mt-4 text-[15px] text-mute">No signals tagged here yet. That is not good news, it is no news.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {list.map((s) => (
              <li key={s.id} className="well flex gap-3 p-3.5">
                <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: s.sentiment === 'positive' ? '#16A34A' : s.sentiment === 'negative' ? '#DC2626' : '#8F8F8F' }} />
                <div>
                  <p className="text-[14px] leading-5">{s.what}</p>
                  <p className="num mt-0.5 text-[12px] text-faint">Week {s.week} · {s.sentiment} · strength {s.strength}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </Card>
  );
}
