import { motion } from 'motion/react';
import { Scale } from 'lucide-react';
import type { State, VerdictResult } from '../../lib/types';
import { weekly } from '../../lib/verdict';
import { useCountUp } from '../../lib/useCountUp';
import { Card, CardHead } from '../ui/Card';
import { VERDICT_META, SETTLE } from '../ui/status';

/** Passion vs Proof: passion score next to the Effort and Proof bars, and the gap between them over time. */
export function EffortProofBars({ state, result, week }: { state: State; result: VerdictResult; week: number }) {
  const effort = useCountUp(result.effort);
  const proof = useCountUp(result.proof);
  const passion = useCountUp(state.idea.passion);
  const m = VERDICT_META[result.verdict];
  const effortPct = Math.min(1, result.effort / 40);
  const proofPct = Math.min(1, Math.abs(result.proof) / 12);
  const proofColor = result.proof > 0 ? '#16A34A' : result.proof < 0 ? '#DC2626' : '#A3A3A3';

  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Passion vs Proof" icon={<Scale size={16} />} sub="What you feel, what you spent, what the market said" />

      <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 sm:gap-x-7">
        <div className="row-span-2 flex flex-col justify-between border-r border-line pr-5 sm:pr-7">
          <div>
            <p className="eyebrow">Passion</p>
            <p className="num display mt-1 text-[44px] sm:text-[56px]">{passion}<span className="text-[18px] font-medium tracking-normal text-faint">/10</span></p>
          </div>
          <p className="max-w-[110px] text-[12px] leading-4 text-faint">How much you love it. The market does not see this.</p>
        </div>

        <Bar label="Effort" value={`${effort}h`} sub="hours built" pct={effortPct} color="#171717" />
        <Bar
          label="Proof"
          value={`${result.proof > 0 ? '+' : ''}${proof}`}
          sub={`${state.signals.length} signals`}
          pct={proofPct}
          color={proofColor}
          diverging={result.proof < 0}
        />
      </div>

      <GapChart state={state} week={week} color={m.color} />
    </Card>
  );
}

function Bar({ label, value, sub, pct, color, diverging }: { label: string; value: string; sub: string; pct: number; color: string; diverging?: boolean }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="eyebrow">{label}</p>
        <p className="text-[12px] text-faint">{sub}</p>
      </div>
      <p className="num display mt-1 text-[32px] sm:text-[40px]" style={{ color: diverging ? color : undefined }}>{value}</p>
      <div className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-raise">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: color, boxShadow: `0 0 12px ${color}55` }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(pct * 100, pct > 0 ? 3 : 0)}%` }}
          transition={{ duration: 0.38, ease: SETTLE, delay: 0.08 }}
        />
      </div>
    </div>
  );
}

/**
 * Signature: cumulative effort (white) against cumulative proof (verdict colour), week by week.
 * The gap between them is filled with ordered-dither cells: the wider the wedge, the louder the warning.
 */
function GapChart({ state, week, color }: { state: State; week: number; color: string }) {
  const rows = weekly(state, Math.max(week, 2));
  let h = 0;
  let p = 0;
  const pts = rows.map((r) => {
    h += r.hours;
    p += state.signals.filter((s) => s.week === r.week).reduce((a, s) => a + s.strength * (s.sentiment === 'positive' ? 1 : s.sentiment === 'negative' ? -1 : 0), 0);
    return { week: r.week, h, p };
  });
  const W = 600;
  const H = 150;
  const pad = { l: 8, r: 8, t: 14, b: 22 };
  const maxH = Math.max(10, ...pts.map((x) => x.h));
  const maxP = Math.max(6, ...pts.map((x) => Math.abs(x.p)));
  const x = (i: number) => pad.l + (i / Math.max(1, pts.length - 1)) * (W - pad.l - pad.r);
  const yE = (v: number) => pad.t + (1 - v / maxH) * (H - pad.t - pad.b);
  // proof: 0 sits at mid-height, positive rises, negative sinks
  const yP = (v: number) => pad.t + (0.5 - (v / maxP) * 0.5) * (H - pad.t - pad.b);
  const eLine = pts.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${yE(d.h)}`).join('');
  const pLine = pts.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${yP(d.p)}`).join('');
  const wedge = `${eLine}${[...pts].reverse().map((d, j) => `L${x(pts.length - 1 - j)} ${yP(d.p)}`).join('')}Z`;
  const last = pts[pts.length - 1];
  const empty = !state.buildLogs.length && !state.signals.length;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Effort vs proof, week by week</p>
        <div className="flex items-center gap-3 text-[12px] text-faint">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded bg-ink" />Effort</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded" style={{ background: color }} />Proof</span>
        </div>
      </div>
      <div className="well relative mt-2 overflow-hidden">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-[150px] w-full" preserveAspectRatio="none" role="img" aria-label={`After week ${last.week}: ${last.h} hours built, proof ${last.p}`}>
          <defs>
            <pattern id="dither" width="4" height="4" patternUnits="userSpaceOnUse">
              <rect width="2" height="2" fill={color} opacity="0.55" />
              <rect x="2" y="2" width="1.5" height="1.5" fill={color} opacity="0.25" />
            </pattern>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={pad.t + g * (H - pad.t - pad.b)} y2={pad.t + g * (H - pad.t - pad.b)} stroke={g === 0.5 ? '#3a3a42' : '#232328'} strokeDasharray={g === 0.5 ? '0' : '3 4'} vectorEffect="non-scaling-stroke" />
          ))}
          {!empty && (
            <>
              <motion.path d={wedge} fill="url(#dither)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, delay: 0.25 }} />
              <motion.path d={eLine} fill="none" stroke="#171717" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.38, ease: SETTLE }} />
              <motion.path d={pLine} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.38, ease: SETTLE, delay: 0.06 }} />
            </>
          )}
        </svg>
        {/* week ticks */}
        <div className="pointer-events-none absolute inset-x-2 bottom-1 flex justify-between text-[10px] font-medium text-faint">
          {pts.map((d) => <span key={d.week} className="num">W{d.week}</span>)}
        </div>
        {empty && <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-lg bg-card/90 px-3 py-2 text-center text-[13px] leading-[18px] text-mute">The gap appears once you log work and signals.</p>}
      </div>
      {!empty && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="num rounded-md border border-line-2 bg-well px-2 py-0.5 text-[12px] font-medium text-ink">{last.h}h built</span>
          <span className="num rounded-md border px-2 py-0.5 text-[12px] font-medium" style={{ color, borderColor: `${color}55`, background: `${color}14` }}>Proof {last.p > 0 ? '+' : ''}{last.p}</span>
          <span className="num rounded-md border border-line-2 bg-well px-2 py-0.5 text-[12px] font-medium text-mute">Week {week}</span>
          {state.criteria.some((c) => c.current < c.target && c.comparison === 'at least' && week > c.deadlineWeek) && (
            <span className="rounded-md border border-kill/35 bg-kill/10 px-2 py-0.5 text-[12px] font-medium text-kill">Criterion failed</span>
          )}
        </div>
      )}
    </div>
  );
}
