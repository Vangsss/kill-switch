import { motion, useReducedMotion } from 'motion/react';
import type { VerdictKind, VerdictResult } from '../../lib/types';
import { VERDICT_META, SETTLE } from '../ui/status';

/**
 * The verdict: the one place a status colour fills. Scales in on a spring; KILL gets a short red pulse.
 * Signature: a guarded switch whose lever sits up (keep going), centre (pivot) or thrown down (kill).
 */
export function VerdictCard({ result, week, compact = false }: { result: VerdictResult; week: number; compact?: boolean }) {
  const m = VERDICT_META[result.verdict];
  const reduce = useReducedMotion();
  return (
    <motion.section
      key={result.verdict}
      aria-label={`Verdict: ${m.label}`}
      initial={{ scale: 0.94, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="card relative overflow-hidden"
      style={{ borderColor: m.ring }}
    >
      {/* light from the verdict: a soft field in the status colour, top right only */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(120% 90% at 100% 0%, ${m.soft} 0%, transparent 55%)` }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(90%_80%_at_100%_0%,#000,transparent_70%)]">
        <DitherField color={m.color} />
      </div>
      {result.verdict === 'KILL' && !reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          initial={{ boxShadow: `inset 0 0 0 2px ${m.color}, inset 0 0 60px rgb(239 68 68 / 0.35)` }}
          animate={{ boxShadow: 'inset 0 0 0 0px rgba(239,68,68,0), inset 0 0 0px rgba(239,68,68,0)' }}
          transition={{ duration: 0.38, delay: 0.12, ease: 'easeOut' }}
        />
      )}

      <div className={`relative flex gap-5 ${compact ? 'p-5' : 'p-5 sm:p-7'}`}>
        <div className="min-w-0 flex-1">
          <p className="eyebrow flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full opacity-50" style={{ background: m.color, animationIterationCount: 2 }} />
              <span className="relative size-2 rounded-full" style={{ background: m.color }} />
            </span>
            Verdict · week {week}
          </p>
          <h2
            className={`display mt-3 ${compact ? 'text-[44px]' : 'text-[52px] sm:text-[72px]'}`}
            style={{ color: m.color, textShadow: `0 0 32px ${m.soft}` }}
          >
            {m.label}
          </h2>
          <p className="mt-2 text-[15px] leading-[22px] text-mute">{m.line}</p>
        </div>
        <GuardedSwitch verdict={result.verdict} compact={compact} />
      </div>

      <motion.ol
        className={`relative border-t border-line ${compact ? 'px-5 py-3' : 'px-5 py-3 sm:px-7 sm:py-4'}`}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
      >
        {result.reasons.map((r, i) => (
          <motion.li
            key={r}
            variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: SETTLE } } }}
            className="flex gap-3 py-2 text-[15px] leading-[22px]"
          >
            <span className="num mt-px grid size-[22px] shrink-0 place-items-center rounded-md text-[12px] font-semibold" style={{ background: m.soft, color: m.color }}>
              {i + 1}
            </span>
            <span className="text-ink">{r}</span>
          </motion.li>
        ))}
      </motion.ol>
    </motion.section>
  );
}

/** A guarded toggle: housing, flip cover, and a lever whose position is the verdict. */
export function GuardedSwitch({ verdict, compact }: { verdict: VerdictKind; compact?: boolean }) {
  const m = VERDICT_META[verdict];
  const y = verdict === 'KEEP_GOING' ? 0 : verdict === 'PIVOT' ? 1 : 2; // lever slot
  const h = compact ? 112 : 136;
  return (
    <div aria-hidden className="relative hidden shrink-0 sm:block" style={{ width: compact ? 64 : 76, height: h }}>
      {/* housing */}
      <div className="absolute inset-0 rounded-[22px] border border-line-2 bg-[linear-gradient(180deg,#1c1c20,#121214)] shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_8px_24px_-8px_rgb(0_0_0/0.8)]" />
      {/* track */}
      <div className="absolute inset-x-[22%] top-[12%] bottom-[12%] rounded-full bg-[#08080a] shadow-[inset_0_2px_6px_rgb(0_0_0/0.9)]">
        {[0, 1, 2].map((i) => (
          <span key={i} className="absolute left-1/2 h-px w-[140%] -translate-x-1/2 bg-white/10" style={{ top: `${18 + i * 32}%` }} />
        ))}
      </div>
      {/* lever */}
      <motion.div
        className="absolute left-1/2 size-[30px] -translate-x-1/2 rounded-full"
        initial={false}
        animate={{ top: `${16 + y * 27}%` }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        style={{
          background: `radial-gradient(circle at 35% 30%, #fff 0%, ${m.color} 45%, ${shade(m.color)} 100%)`,
          boxShadow: `0 0 0 1px rgb(0 0 0 / 0.5), 0 0 18px ${m.soft}, 0 4px 10px rgb(0 0 0 / 0.7)`,
        }}
      />
      {/* flip cover, lifted */}
      <div className="absolute -top-1 inset-x-[8%] h-[34%] origin-top rounded-t-[18px] rounded-b-md border border-[#ef444455] bg-[linear-gradient(180deg,rgb(239_68_68/0.22),rgb(239_68_68/0.06))] [transform:perspective(200px)_rotateX(58deg)]" />
      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-semibold tracking-[0.08em] text-faint">KILL</span>
    </div>
  );
}

function shade(hex: string) {
  if (hex === '#EF4444') return '#7f1d1d';
  if (hex === '#F59E0B') return '#78350f';
  return '#14532d';
}

/** Ordered-dither field (Bayer 4x4) drawn as tiny squares in the status colour. Static, cheap SVG. */
export function DitherField({ color, cols = 96, rows = 44, natural = true }: { color: string; cols?: number; rows?: number; natural?: boolean }) {
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cells: string[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      // falloff from the top-right corner
      const d = Math.hypot((cols - x) / cols, y / rows);
      const v = Math.max(0, 1 - d * 1.05);
      if (v * 16 > bayer[(y % 4) * 4 + (x % 4)] + 2) cells.push(`M${x * 4} ${y * 4}h2v2h-2z`);
    }
  }
  return (
    <svg
      className={natural ? 'absolute top-0 right-0' : 'absolute top-0 right-0 h-full w-full'}
      width={natural ? cols * 4 : undefined}
      height={natural ? rows * 4 : undefined}
      viewBox={`0 0 ${cols * 4} ${rows * 4}`}
      preserveAspectRatio="xMaxYMin slice"
    >
      <path d={cells.join('')} fill={color} opacity={0.5} />
    </svg>
  );
}
