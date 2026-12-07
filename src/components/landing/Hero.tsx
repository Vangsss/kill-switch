import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, BriefcaseBusiness, GraduationCap, Sparkle, Sprout } from 'lucide-react';
import { SAMPLES } from '../../lib/samples';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { VerdictCard } from '../app/VerdictCard';
import { EffortProofBars } from '../app/EffortProofBars';
import { LinkButton } from '../ui/Button';
import { Logo, Mark } from '../ui/Logo';
import { CRITERION_META, VERDICT_META } from '../ui/status';
import { Field } from '../shared/Field';

const ease = [0.26, 0.32, 0.14, 1] as const;
const TAB_MS = 7000;

export function SiteHeader() {
  const links = [
    { href: '#how', label: 'How it works' },
    { href: '#claude', label: 'Claude' },
    { href: '#course', label: 'The course' },
  ];
  return (
    <header className="rail relative z-30 flex h-[76px] items-center justify-between gap-3 px-3 sm:px-4">
      <nav className="flex h-[44px] items-center gap-1 rounded-[14px] bg-white pr-1.5 pl-3 shadow-[0_0_0_1px_rgb(8_9_12/0.04)]">
        <a href="/" className="flex min-h-11 items-center pr-3" aria-label="Kill Switch home">
          <Logo size={20} />
        </a>
        {links.map((l) => (
          <a key={l.href} href={l.href} className="hidden min-h-11 items-center px-3 text-[15px] font-medium tracking-[-0.03em] text-ink md:flex">
            <span className="link-line">{l.label}</span>
          </a>
        ))}
      </nav>
      <LinkButton href="/app" variant="primary" className="!min-h-[43px] !rounded-[14px] !text-[16px]">Open app</LinkButton>
    </header>
  );
}

export default function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative overflow-hidden">
        <SiteHeader />
        <section className="rail relative px-4 pt-14 text-center sm:pt-20">
          <motion.a
            href="#claude"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="group mx-auto inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white py-1 pr-3 pl-1.5 text-[14px] font-medium tracking-[-0.02em] text-ink shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
          >
            <span className="grid size-7 place-items-center rounded-full bg-clay-soft text-clay">
              <Sparkle size={14} strokeWidth={2.2} fill="currentColor" />
            </span>
            Works inside Claude
            <ArrowRight size={14} className="text-faint transition-transform group-hover:translate-x-0.5" />
          </motion.a>

          <h1 className="mx-auto mt-6 max-w-[880px] text-[40px] leading-[1.06] font-semibold tracking-[-0.06em] text-ink sm:text-[56px] lg:text-[64px]">
            {['Know when to', 'kill your idea,', 'before it kills your time'].map((line, i) => (
              <motion.span
                key={line}
                className="inline-block"
                initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.9, delay: 0.08 + i * 0.08, ease }}
              >
                {i === 1 ? (
                  <>
                    <span className="inline-flex translate-y-[0.08em] items-center pr-[0.18em] pl-[0.12em] align-baseline">
                      <Mark size={0} className="!size-[0.82em]" />
                    </span>
                    <span className="bg-[linear-gradient(105deg,#d4663f_0%,#dc2626_100%)] bg-clip-text text-transparent">kill your idea,</span>
                  </>
                ) : (
                  line
                )}
                {i < 2 && ' '}
              </motion.span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
            className="lead mx-auto mt-5 max-w-[560px] text-[17px] sm:text-[19px]"
          >
            Kill Switch tests your startup idea against the market while you build, and tells you honestly when to keep going, pivot or stop.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease }}
            className="mx-auto mt-8 flex max-w-[320px] flex-col justify-center gap-2 sm:max-w-none sm:flex-row"
          >
            <LinkButton href="/app?new=1" variant="primary" size="lg" icon={<ArrowRight size={17} />}>Start your own idea</LinkButton>
            <LinkButton href="/app?example=1" variant="secondary" size="lg">Try it with an example founder</LinkButton>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.55 }} className="mt-4 text-[14px] font-medium tracking-[-0.02em] text-faint">
            Free · No account · Your data stays in your browser
          </motion.p>
        </section>
        <ProductStage />
      </div>
    </MotionConfig>
  );
}

const ICONS = { kill: GraduationCap, pivot: Sprout, keep: BriefcaseBusiness } as const;

/** Tabbed product stage: three fake founders, one per verdict, on the real dashboard and the real rules. One short framed panel. */
function ProductStage() {
  const founders = useMemo(
    () =>
      SAMPLES.map((s) => {
        const state = s.make();
        return { key: s.key as keyof typeof ICONS, state, result: getVerdict(state), week: currentWeek(state) };
      }),
    [],
  );
  const [tab, setTab] = useState(0);
  const [cycle, setCycle] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => {
      setTab((x) => (x + 1) % founders.length);
      setCycle((c) => c + 1);
    }, TAB_MS);
    return () => clearTimeout(t);
  }, [tab, cycle, inView, reduce, founders.length]);
  const f = founders[tab];

  return (
    <div ref={ref} className="relative mt-12 pb-10 sm:mt-16 sm:pb-16">
      <div className="absolute inset-x-0 top-[14%] bottom-0 [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_80%,transparent)]">
        <Field />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.45, ease }}
        className="relative mx-auto w-[min(1200px,100%-16px)] sm:w-[min(1200px,100%-48px)]"
      >
        <div className="overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_1px_2px_rgb(8_9_12/0.04),0_30px_70px_-30px_rgb(120_45_15/0.35)] sm:rounded-[24px]">
          <div role="tablist" aria-label="Example founders" className="grid grid-cols-3 border-b border-line">
            {founders.map((x, i) => {
              const m = VERDICT_META[x.result.verdict];
              const Icon = ICONS[x.key];
              const active = i === tab;
              return (
                <button
                  key={x.key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    setTab(i);
                    setCycle((c) => c + 1);
                  }}
                  className={`relative flex min-h-12 items-center justify-center gap-2 border-line px-2 text-[14px] font-medium tracking-[-0.03em] transition-colors sm:min-h-14 sm:text-[16px] [&:not(:first-child)]:border-l ${active ? 'bg-white text-ink' : 'bg-[#fafafa] text-faint hover:text-ink'}`}
                >
                  <span className="hidden size-7 shrink-0 place-items-center rounded-[7px] sm:grid" style={{ background: m.soft, color: m.color }}>
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  <span className="truncate">{x.state.idea.name}</span>
                  {active && (
                    <span className="absolute bottom-0 left-1/2 h-0.5 w-14 -translate-x-1/2 overflow-hidden rounded-full bg-line">
                      <motion.span
                        key={`${i}-${cycle}`}
                        className="block h-full origin-left"
                        style={{ background: m.color }}
                        initial={{ scaleX: reduce ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: reduce ? 0 : TAB_MS / 1000, ease: 'linear' }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="bg-bg p-2.5 text-left sm:p-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={f.key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
                transition={{ duration: 0.4, ease }}
                className="grid gap-2.5 sm:gap-3 lg:grid-cols-2"
              >
                <div className="flex min-w-0 flex-col gap-2.5 sm:gap-3">
                  <VerdictCard result={f.result} week={f.week} state={f.state} compact />
                  <div className="card flex-1 px-4 py-3.5">
                    <p className="text-[14px] font-semibold tracking-[-0.03em]">Kill criteria</p>
                    <ul className="mt-2 flex flex-col gap-2">
                      {f.state.criteria.map((c) => {
                        const st = f.result.criteriaStatus.find((x) => x.id === c.id)!.status;
                        const m = CRITERION_META[st];
                        const pct = Math.min(100, (c.current / c.target) * 100);
                        return (
                          <li key={c.id} className="flex items-center gap-3">
                            <span className="w-[64px] shrink-0 rounded-full px-2 py-0.5 text-center text-[11px] font-semibold" style={{ color: m.color, background: m.soft }}>{m.label}</span>
                            <span className="min-w-0 flex-1 truncate text-[13px] font-medium tracking-[-0.02em]">{c.comparison === 'at least' ? 'At least' : 'At most'} {c.target} {c.unit} {c.metric}</span>
                            <span className="hidden h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-raise sm:block">
                              <motion.span className="block h-full rounded-full" style={{ background: m.color }} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.3, ease }} />
                            </span>
                            <span className="num w-10 shrink-0 text-right text-[12px] font-medium text-mute"><b className="text-ink">{c.current}</b>/{c.target}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
                <EffortProofBars state={f.state} result={f.result} week={f.week} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <p className="mt-4 truncate px-2 text-center text-[13px] font-medium tracking-[-0.02em] text-[#7a3a22]">
          <span className="rounded-full bg-white/70 px-2 py-0.5 font-semibold">Example data</span>
          <span className="ml-2">{f.state.idea.name}: {f.state.idea.description}</span>
        </p>
      </motion.div>
    </div>
  );
}
