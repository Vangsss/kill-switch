import { useMemo } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { makeExample } from '../../lib/example';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { VerdictCard, DitherField } from '../app/VerdictCard';
import { EffortProofBars } from '../app/EffortProofBars';
import { LinkButton } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { CRITERION_META } from '../ui/status';

const ease = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
  const state = useMemo(() => makeExample(), []);
  const result = useMemo(() => getVerdict(state), [state]);
  const week = currentWeek(state);
  return (
    <MotionConfig reducedMotion="user">
      <header className="relative z-20 mx-auto flex h-[68px] max-w-[1100px] items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Kill Switch home">
          <Logo size={28} />
          <span className="text-[16px] font-[620] tracking-[-0.03em]">Kill Switch</span>
        </a>
        <nav aria-label="Main" className="flex items-center gap-1">
          <a href="#how" className="hidden min-h-11 items-center rounded-xl px-3 text-[14px] font-medium text-mute hover:text-ink md:flex">How it works</a>
          <a href="#theory" className="hidden min-h-11 items-center rounded-xl px-3 text-[14px] font-medium text-mute hover:text-ink md:flex">Theory</a>
          <a href="#claude" className="hidden min-h-11 items-center rounded-xl px-3 text-[14px] font-medium text-mute hover:text-ink md:flex">Claude</a>
          <LinkButton href="/app" size="sm" variant="secondary" className="ml-2">Open app</LinkButton>
        </nav>
      </header>

      <section className="relative overflow-hidden">
        {/* the one light moment: a low red horizon under the product, dithered */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[38%] bottom-0">
          <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_100%,rgb(239_68_68/0.16),transparent_70%)]" />
          <div className="absolute inset-0 opacity-50 [mask-image:radial-gradient(55%_70%_at_50%_100%,#000,transparent_75%)] [transform:scaleY(-1)]">
            <DitherField color="#EF4444" cols={360} rows={110} natural={false} />
          </div>
        </div>

        <div className="relative mx-auto max-w-[1100px] px-4 pt-12 text-center sm:px-6 sm:pt-20">
          <motion.h1
            initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.38, ease }}
            className="display mx-auto max-w-[900px] text-[42px] sm:text-[64px] lg:text-[76px]"
          >
            Know when to kill your idea, <span className="text-faint">before it kills your time</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.06, ease }}
            className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[26px] text-mute sm:text-[19px] sm:leading-[29px]"
          >
            Kill Switch tests your startup idea against the market while you build, and tells you honestly when to keep going, pivot or stop.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.12, ease }}
            className="mt-9 flex flex-col justify-center gap-2.5 sm:flex-row"
          >
            <LinkButton href="/app?example=1" variant="primary" size="lg" icon={<ArrowRight size={17} />}>Try it with an example founder</LinkButton>
            <LinkButton href="/app" variant="secondary" size="lg">Start your own idea</LinkButton>
          </motion.div>
          <p className="mt-4 text-[13px] text-faint">Free. No account. Your data stays in your browser.</p>
        </div>

        {/* the real product, running on the example founder */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.18, ease }}
          className="relative mx-auto mt-14 max-w-[1100px] px-3 pb-16 sm:mt-20 sm:px-6 sm:pb-24"
        >
          <div className="rounded-[26px] border border-line bg-[#0e0e10]/90 p-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_40px_80px_-30px_rgb(0_0_0/0.9)] backdrop-blur sm:p-3">
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#2a2a30]" /><span className="size-2.5 rounded-full bg-[#2a2a30]" /><span className="size-2.5 rounded-full bg-[#2a2a30]" />
                <span className="ml-3 text-[13px] font-medium text-mute">StudyBuddy · week {week}</span>
              </div>
              <span className="rounded-full border border-pivot/30 bg-pivot/10 px-2.5 py-0.5 text-[11px] font-medium text-pivot">Example data</span>
            </div>
            <div className="grid gap-2 text-left sm:gap-3 lg:grid-cols-[1.2fr_1fr]">
              <div className="flex flex-col gap-2 sm:gap-3">
                <VerdictCard result={result} week={week} />
                <div className="card p-4 sm:p-5">
                  <p className="text-[15px] font-[560]">Kill criteria</p>
                  <ul className="mt-3 flex flex-col gap-2">
                    {state.criteria.map((c) => {
                      const st = result.criteriaStatus.find((x) => x.id === c.id)!.status;
                      const m = CRITERION_META[st];
                      return (
                        <li key={c.id} className="well flex items-center gap-3 p-3">
                          <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ color: m.color, background: m.soft }}>{m.label}</span>
                          <span className="min-w-0 flex-1 truncate text-[13px]">At least {c.target} {c.unit} {c.metric}</span>
                          <span className="num text-[13px] text-mute"><span className="text-ink">{c.current}</span>/{c.target}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
              <EffortProofBars state={state} result={result} week={week} />
            </div>
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(transparent,#0A0A0B)]" />
        </motion.div>
      </section>
    </MotionConfig>
  );
}
