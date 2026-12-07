import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { HelpCircle, Check, Minus } from 'lucide-react';
import type { State, VerdictKind, VerdictResult } from '../../lib/types';
import { getRuleChecks } from '../../lib/verdict';
import { VERDICT_META, SETTLE } from '../ui/status';
import { Modal } from '../ui/Modal';

/**
 * The verdict: the one place a status colour fills. The word types itself in letter by letter,
 * the meter's knob springs to its position on the KEEP · PIVOT · KILL scale, and KILL gets one short red pulse.
 */
export function VerdictCard({ result, week, state, compact = false }: { result: VerdictResult; week: number; state?: State; compact?: boolean }) {
  const m = VERDICT_META[result.verdict];
  const reduce = useReducedMotion();
  const [why, setWhy] = useState(false);
  return (
    <motion.section
      aria-label={`Verdict: ${m.label}`}
      initial={{ scale: 0.97, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className="card relative overflow-hidden"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-20 size-[320px] rounded-full opacity-[0.16] blur-[48px]"
        style={{ background: `radial-gradient(closest-side, ${m.color}, transparent)` }}
      />
      {result.verdict === 'KILL' && !reduce && (
        <motion.div
          aria-hidden
          key={`pulse-${result.verdict}`}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          initial={{ boxShadow: `inset 0 0 0 2px ${m.color}, inset 0 0 80px rgb(220 38 38 / 0.18)` }}
          animate={{ boxShadow: 'inset 0 0 0 0px rgba(220,38,38,0), inset 0 0 0px rgba(220,38,38,0)' }}
          transition={{ duration: 0.38, delay: 0.35, ease: 'easeOut' }}
        />
      )}

      <div className={`relative ${compact ? 'p-5' : 'p-5 sm:p-7'}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ background: m.color, animationIterationCount: 3 }} />
              <span className="relative size-2 rounded-full" style={{ background: m.color }} />
            </span>
            Verdict · week {week}
          </p>
          {state && (
            <button type="button" onClick={() => setWhy(true)} className="-my-2 -mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-mute hover:text-ink">
              <HelpCircle size={15} /> Why this verdict?
            </button>
          )}
        </div>
        <AnimatePresence mode="wait" initial={true}>
          <VerdictWord key={result.verdict} label={m.label} color={m.color} size={compact ? 'text-[46px]' : 'text-[56px] sm:text-[80px]'} />
        </AnimatePresence>
        <p className="mt-2 max-w-[440px] text-[16px] leading-[22px] font-medium tracking-[-0.03em] text-mute">{m.line}</p>
        <VerdictMeter verdict={result.verdict} className="mt-5" />
      </div>

      <motion.ol
        key={result.reasons.join('|')}
        className={`relative border-t border-line ${compact ? 'px-5 py-3' : 'px-5 py-3 sm:px-7 sm:py-4'}`}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } } }}
      >
        {result.reasons.map((r, i) => (
          <motion.li
            key={r}
            variants={{ hidden: { opacity: 0, x: -6 }, show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: SETTLE } } }}
            className={`flex gap-3 ${compact ? "py-1.5 text-[14px] leading-5" : "py-2 text-[15px] leading-[22px]"} font-medium tracking-[-0.025em]`}
          >
            <span className="num mt-px grid size-[22px] shrink-0 place-items-center rounded-full text-[12px] font-semibold" style={{ background: m.soft, color: m.color }}>
              {i + 1}
            </span>
            <span className="text-ink">{r}</span>
          </motion.li>
        ))}
      </motion.ol>
      {state && <WhyModal open={why} onClose={() => setWhy(false)} state={state} verdict={result.verdict} />}
    </motion.section>
  );
}

/** The verdict word, letters rising out of a blur one after another. */
export function VerdictWord({ label, color, size }: { label: string; color: string; size: string }) {
  return (
    <motion.h2
      aria-label={label}
      className={`display mt-3 flex flex-wrap ${size}`}
      style={{ color }}
      initial="hidden"
      animate="show"
      exit="exit"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } }, exit: { opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.14 } } }}
    >
      {label.split(' ').map((word, wi) => (
        <span key={wi} className="mr-[0.22em] inline-flex last:mr-0" aria-hidden>
          {word.split('').map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              variants={{
                hidden: { opacity: 0, y: '0.35em', filter: 'blur(8px)' },
                show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 420, damping: 30 } },
              }}
            >
              {ch}
            </motion.span>
          ))}
        </span>
      ))}
    </motion.h2>
  );
}

const STOPS: { v: VerdictKind; label: string }[] = [
  { v: 'KEEP_GOING', label: 'Keep going' },
  { v: 'PIVOT', label: 'Pivot' },
  { v: 'KILL', label: 'Kill' },
];

/** A three-stop switch track. The knob springs to the current verdict. */
export function VerdictMeter({ verdict, className = '' }: { verdict: VerdictKind; className?: string }) {
  const idx = STOPS.findIndex((s) => s.v === verdict);
  const m = VERDICT_META[verdict];
  return (
    <div className={className} aria-hidden>
      <div className="relative h-9 rounded-full border border-line bg-well p-1">
        <div className="relative grid h-full grid-cols-3">
          <motion.span
            className="absolute inset-y-0 w-1/3 rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.12),0_4px_12px_-4px_rgb(0_0_0/0.2)]"
            initial={false}
            animate={{ left: `${(idx * 100) / 3}%`, backgroundColor: m.color }}
            transition={{ type: 'spring', stiffness: 300, damping: 26, delay: 0.15 }}
          />
          {STOPS.map((s, i) => (
            <span key={s.v} className={`relative z-10 grid place-items-center text-[13px] font-semibold tracking-[-0.02em] transition-colors duration-300 ${i === idx ? 'text-white' : 'text-faint'}`}>
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Every rule, live: which ones fire right now. */
function WhyModal({ open, onClose, state, verdict }: { open: boolean; onClose: () => void; state: State; verdict: VerdictKind }) {
  const checks = getRuleChecks(state);
  return (
    <Modal open={open} onClose={onClose} title="How the verdict is decided">
      <p className="text-[15px] leading-[22px] text-mute">
        No AI here: fixed rules run on your own logs. Any red rule means <b className="text-kill">KILL</b>. Otherwise any amber rule means <b className="text-pivot">PIVOT</b>. If none fire, <b className="text-keep">KEEP GOING</b>.
      </p>
      <ul className="mt-4 flex flex-col gap-2">
        {checks.map((c, i) => {
          const color = c.kind === 'KILL' ? '#DC2626' : '#D97706';
          return (
            <motion.li
              key={c.rule}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.25, ease: SETTLE }}
              className="flex items-start gap-3 rounded-[14px] border p-3"
              style={{ borderColor: c.active ? `${color}55` : '#E3E3E3', background: c.active ? (c.kind === 'KILL' ? '#FDEFEF' : '#FDF5E8') : '#fff' }}
            >
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white" style={{ background: c.active ? color : '#D6D6D6' }}>
                {c.active ? <Check size={12} strokeWidth={3} /> : <Minus size={12} strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] leading-5 font-semibold tracking-[-0.02em]">{c.rule}</span>
                <span className="block text-[13px] leading-[18px] text-mute">Now: {c.now}</span>
              </span>
              <span className="shrink-0 text-[11px] font-bold tracking-[0.04em]" style={{ color }}>{c.kind}</span>
            </motion.li>
          );
        })}
      </ul>
      <p className="mt-4 text-[13px] leading-[18px] text-faint">
        Result now: <b style={{ color: VERDICT_META[verdict].color }}>{VERDICT_META[verdict].label}</b>. The rules live in <code className="font-mono text-[12px]">src/lib/verdict.ts</code>.
      </p>
    </Modal>
  );
}
