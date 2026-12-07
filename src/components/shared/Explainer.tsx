import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Lock, Hammer, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Field } from './Field';
import { VerdictMeter, VerdictWord } from '../app/VerdictCard';

const MOVE = [0.32, 0.72, 0, 1] as const;
const STEP_MS = 7000;

export const STEPS = [
  { title: 'Set your kill switch', line: 'Before you build, write down the result that would make you stop. Then it locks.' },
  { title: 'Log effort and proof', line: 'Log the hours you build and what the market says. They are counted apart.' },
  { title: 'Get an honest verdict', line: 'Fixed rules compare the two every week: keep going, pivot or kill.' },
];

/** Typed text: a few characters at a time after a delay. Shows everything at once under reduced motion. */
function useTyped(text: string, delay: number, cps = 32) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) return setN(text.length);
    setN(0);
    let i = 0;
    let id: ReturnType<typeof setInterval>;
    const t = setTimeout(() => {
      id = setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) clearInterval(id);
      }, 1000 / cps);
    }, delay);
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, [text, delay, cps, reduce]);
  return text.slice(0, n);
}

/** Counts from `from` to `to` after a delay, in whole steps. */
function useTicker(from: number, to: number, delay: number, ms = 900) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : from);
  useEffect(() => {
    if (reduce) return setV(to);
    setV(from);
    let raf = 0;
    const t = setTimeout(() => {
      const t0 = performance.now();
      const run = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        setV(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [from, to, delay, ms, reduce]);
  return v;
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 10, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.42, delay, ease: MOVE },
});

function SceneCriterion() {
  const metric = useTyped('say they would use it', 350);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-semibold tracking-[-0.03em]">New kill criterion</p>
        <motion.span {...rise(2.3)} className="inline-flex items-center gap-1 rounded-full bg-[#171717] px-2.5 py-1 text-[12px] font-semibold text-white">
          <Lock size={11} strokeWidth={2.6} /> Locked
        </motion.span>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        <div className="rounded-[12px] border border-line bg-white px-3 py-2.5">
          <p className="text-[11px] font-medium text-faint">What must happen</p>
          <p className="min-h-5 text-[14px] font-medium tracking-[-0.02em]">
            {metric}
            <motion.span className="ml-px inline-block h-4 w-px translate-y-0.5 bg-ink" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
          </p>
        </div>
        <div className="grid grid-cols-[1fr_1fr] gap-2">
          <motion.div {...rise(1.2)} className="rounded-[12px] border border-line bg-white px-3 py-2.5">
            <p className="text-[11px] font-medium text-faint">Target</p>
            <p className="text-[14px] font-medium tracking-[-0.02em]">At least <b className="font-semibold">5</b> of 20</p>
          </motion.div>
          <motion.div {...rise(1.5)} className="rounded-[12px] border border-line bg-white px-3 py-2.5">
            <p className="text-[11px] font-medium text-faint">Deadline</p>
            <p className="text-[14px] font-medium tracking-[-0.02em]">Week <b className="font-semibold">2</b></p>
          </motion.div>
        </div>
      </div>
      <motion.p {...rise(2.6)} className="mt-auto rounded-[12px] bg-clay-soft px-3 py-2.5 text-[13px] leading-[18px] font-medium text-[#8f3a1f]">
        Moving it later needs a written reason, and the app counts every change.
      </motion.p>
    </div>
  );
}

function SceneLog() {
  const hours = useTicker(0, 35, 400, 2200);
  const proof = useTicker(0, -3, 1300, 1600);
  const logs = [
    { t: 'Matching screen', h: '+8h', d: 0.5 },
    { t: 'Redesign (not planned)', h: '+7h', d: 1.0 },
  ];
  const sig = [
    { t: 'A course rep wants it', v: '+2', up: true, d: 1.4 },
    { t: 'Only 3 of 20 said yes', v: '-2', up: false, d: 1.9 },
    { t: 'A free rival appeared', v: '-3', up: false, d: 2.4 },
  ];
  return (
    <div className="grid h-full grid-cols-2 gap-2.5">
      <div className="flex min-w-0 flex-col rounded-[14px] border border-line bg-white p-3">
        <p className="text-[11px] font-medium text-faint">Effort</p>
        <p className="num text-[30px] leading-9 font-semibold tracking-[-0.06em]">{hours}h</p>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-raise">
          <motion.div className="h-full rounded-full bg-ink" initial={{ width: 0 }} animate={{ width: '86%' }} transition={{ duration: 2.2, delay: 0.4, ease: MOVE }} />
        </div>
        <div className="mt-3 flex flex-col gap-1.5">
          {logs.map((l) => (
            <motion.div key={l.t} {...rise(l.d)} className="flex items-center gap-1.5 rounded-[10px] bg-well px-2 py-1.5 text-[12px] font-medium">
              <Hammer size={11} className="shrink-0 text-mute" />
              <span className="min-w-0 flex-1 truncate">{l.t}</span>
              <span className="num shrink-0 text-mute">{l.h}</span>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-col rounded-[14px] border border-line bg-white p-3">
        <p className="text-[11px] font-medium text-faint">Proof</p>
        <p className="num text-[30px] leading-9 font-semibold tracking-[-0.06em]" style={{ color: proof < 0 ? '#DC2626' : proof > 0 ? '#16A34A' : '#171717' }}>
          {proof > 0 ? `+${proof}` : proof}
        </p>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-raise">
          <motion.div className="h-full rounded-full bg-kill" initial={{ width: 0 }} animate={{ width: '18%' }} transition={{ duration: 1.6, delay: 1.3, ease: MOVE }} />
        </div>
        <div className="mt-3 flex flex-col gap-1.5">
          {sig.map((s) => (
            <motion.div key={s.t} {...rise(s.d)} className="flex items-center gap-1.5 rounded-[10px] bg-well px-2 py-1.5 text-[12px] font-medium">
              {s.up ? <ArrowUpRight size={12} className="shrink-0 text-keep" /> : <ArrowDownRight size={12} className="shrink-0 text-kill" />}
              <span className="min-w-0 flex-1 truncate">{s.t}</span>
              <span className={`num shrink-0 ${s.up ? 'text-keep' : 'text-kill'}`}>{s.v}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SceneVerdict() {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(reduce ? 2 : 0);
  useEffect(() => {
    if (reduce) return;
    const a = setTimeout(() => setStage(1), 900);
    const b = setTimeout(() => setStage(2), 1800);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [reduce]);
  const verdict = stage === 0 ? 'KEEP_GOING' : stage === 1 ? 'PIVOT' : 'KILL';
  return (
    <div className="flex h-full flex-col">
      <div className="relative h-[92px] rounded-[14px] border border-line bg-white px-3 pt-2">
        <div className="flex items-center gap-3 text-[11px] font-medium text-faint">
          <span className="flex items-center gap-1"><span className="h-0.5 w-3 rounded bg-ink" />Effort</span>
          <span className="flex items-center gap-1"><span className="h-0.5 w-3 rounded bg-kill" />Proof</span>
        </div>
        <svg viewBox="0 0 300 64" className="absolute inset-x-3 bottom-2 h-[60px] w-[calc(100%-24px)]" preserveAspectRatio="none">
          <motion.path d="M0 50 L75 38 L150 30 L225 16 L300 6 L300 58 L225 56 L150 52 L75 46 L0 48 Z" fill="#DC2626" initial={{ opacity: 0 }} animate={{ opacity: 0.1 }} transition={{ delay: 1.1, duration: 0.5 }} />
          <motion.path d="M0 50 L75 38 L150 30 L225 16 L300 6" fill="none" stroke="#171717" strokeWidth="2" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: MOVE }} />
          <motion.path d="M0 48 L75 46 L150 52 L225 56 L300 58" fill="none" stroke="#DC2626" strokeWidth="2" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: 0.15, ease: MOVE }} />
        </svg>
      </div>
      <div className="mt-2.5 flex flex-1 flex-col rounded-[14px] border border-line bg-white p-3">
        <p className="text-[11px] font-medium text-faint">Verdict · week 5</p>
        <AnimatePresence mode="wait">
          <VerdictWord key={verdict} label={verdict === 'KEEP_GOING' ? 'KEEP GOING' : verdict} color={verdict === 'KILL' ? '#DC2626' : verdict === 'PIVOT' ? '#D97706' : '#16A34A'} size="text-[34px] !mt-1" />
        </AnimatePresence>
        <VerdictMeter verdict={verdict} className="mt-auto" />
      </div>
    </div>
  );
}

const SCENES = [SceneCriterion, SceneLog, SceneVerdict];

/** The scene card on a light field. */
export function SceneFrame({ step, className = '' }: { step: number; className?: string }) {
  const Scene = SCENES[step];
  return (
    <div className={`relative isolate overflow-hidden rounded-[24px] border border-line bg-[#fbf3ee] p-4 sm:p-7 ${className}`}>
      <div className="absolute inset-0 -z-10">
        <Field />
      </div>
      <div className="h-[300px] rounded-[18px] bg-[#f7f7f7]/96 p-3.5 shadow-[0_0_0_1px_rgb(8_9_12/0.06),0_1px_2px_rgb(8_9_12/0.04),0_16px_40px_-12px_rgb(8_9_12/0.25)] backdrop-blur sm:h-[318px] sm:p-4">
        <AnimatePresence mode="wait">
          <motion.div key={step} className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            <Scene />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Kaching's step list: one 7 s progress line drives the step, tap any step to jump. Pauses off screen. */
export function Explainer({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState(0);
  const [cycle, setCycle] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => {
      setStep((s) => (s + 1) % 3);
      setCycle((c) => c + 1);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [step, cycle, inView, reduce]);

  const pick = (i: number) => {
    setStep(i);
    setCycle((c) => c + 1);
  };

  return (
    <div ref={ref} className={`grid items-center gap-6 ${compact ? '' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-16'}`}>
      <ol className={`flex flex-col ${compact ? 'order-2' : 'order-2 md:order-1'}`}>
        {STEPS.map((s, i) => {
          const active = i === step;
          return (
            <li key={s.title} className="border-b border-line last:border-b-0">
              <button type="button" onClick={() => pick(i)} aria-current={active ? 'step' : undefined} className="relative block w-full py-4 text-left sm:py-5">
                <span className={`flex items-baseline gap-3 text-[20px] leading-7 font-semibold tracking-[-0.045em] transition-colors duration-300 sm:text-[22px] ${active ? 'text-ink' : 'text-[#a3a3a3]'}`}>
                  <span className="num text-[13px] font-medium tracking-normal">0{i + 1}</span>
                  {s.title}
                </span>
                <span className={`mt-1 block pl-7 text-[15px] leading-[21px] font-medium tracking-[-0.03em] transition-colors duration-300 ${active ? 'text-mute' : 'text-[#b5b5b5]'}`}>{s.line}</span>
                {active && (
                  <span className="absolute inset-x-0 -bottom-px h-0.5 overflow-hidden">
                    <motion.span
                      key={`${i}-${cycle}`}
                      className="block h-full origin-left bg-clay"
                      initial={{ scaleX: reduce ? 1 : 0 }}
                      animate={{ scaleX: inView || reduce ? 1 : 0 }}
                      transition={{ duration: reduce ? 0 : STEP_MS / 1000, ease: 'linear' }}
                    />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <SceneFrame step={step} className={compact ? 'order-1' : 'order-1 md:order-2'} />
    </div>
  );
}
