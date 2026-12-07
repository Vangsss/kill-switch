import { useMemo } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { REPO_URL, TEAM } from '../../lib/site';
import { makeExample } from '../../lib/example';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { LinkButton } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { VerdictMeter } from '../app/VerdictCard';
import { Field } from '../shared/Field';
import { Reveal } from './Reveal';

/** Closing CTA (dark card, dither on the right only) and the footer. */
export default function Footer() {
  const s = useMemo(() => makeExample(), []);
  const v = useMemo(() => getVerdict(s), [s]);
  return (
    <MotionConfig reducedMotion="user">
      <section className="border-t border-line bg-white">
        <div className="rail px-3 py-10 sm:px-8 sm:py-16">
          <Reveal>
            <div className="relative isolate flex min-h-[420px] flex-col justify-between gap-8 overflow-hidden rounded-[24px] bg-[#08090c] px-5 pt-10 pb-5 sm:rounded-[36px] lg:flex-row lg:items-center lg:px-16 lg:py-[52px]">
              <div className="absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,transparent_30%,#000)] lg:[mask-image:linear-gradient(90deg,transparent_25%,#000_80%)]">
                <Field tone="ember" />
              </div>
              <div className="max-w-[400px] text-center lg:text-left">
                <h2 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.06em] text-white sm:text-[36px]">Decide when you stop, before you start.</h2>
                <p className="mx-auto mt-3 max-w-[320px] text-[16px] leading-[22px] font-medium tracking-[-0.03em] text-[#adadad] lg:mx-0">Two minutes of setup. No account. Free.</p>
                <div className="mx-auto mt-7 flex max-w-[260px] flex-col gap-2 sm:max-w-none sm:flex-row sm:justify-center lg:justify-start">
                  <a href="/app?new=1" className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[14px] bg-white px-5 text-[17px] font-medium tracking-[-0.03em] text-ink transition-transform active:scale-[0.98]">
                    Start your own idea <ArrowRight size={16} />
                  </a>
                  <a href="/app?example=1" className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] border border-white/10 bg-white/5 px-5 text-[17px] font-medium tracking-[-0.03em] text-white transition-colors hover:bg-white/10 active:scale-[0.98]">
                    See the example
                  </a>
                </div>
              </div>
              <div className="w-full rounded-[20px] bg-[#111214] p-4 shadow-[0_0_0_1px_rgb(255_255_255/0.1),inset_0_1px_0_rgb(255_255_255/0.05),0_24px_40px_-24px_rgb(0_0_0/0.8)] sm:p-5 lg:w-[420px]">
                <div className="flex items-center justify-between text-[13px] font-medium text-[#8f8f8f]">
                  <span><b className="font-semibold text-white">{s.idea.name}</b> · week {currentWeek(s)}</span>
                  <span>Example data</span>
                </div>
                <p className="display mt-4 text-[48px] text-[#ef4444]">KILL</p>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {v.reasons.slice(0, 2).map((r) => (
                    <li key={r} className="truncate text-[13px] font-medium text-[#adadad]">· {r}</li>
                  ))}
                </ul>
                <div className="mt-4 [&_.bg-well]:bg-white/5 [&_.border-line]:border-white/10">
                  <VerdictMeter verdict={v.verdict} />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="relative overflow-hidden border-t border-line bg-bg">
        <div className="rail grid gap-8 px-5 pt-12 pb-6 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo size={22} />
            <p className="mt-3 max-w-[300px] text-[15px] leading-[21px] font-medium tracking-[-0.03em] text-mute">Know when to kill your idea, before it kills your time.</p>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-ink">Product</p>
            <ul className="mt-2 flex flex-col text-[15px] font-medium tracking-[-0.03em] text-mute">
              <li><a className="flex min-h-10 items-center hover:text-ink" href="/app"><span className="link-line">Open the app</span></a></li>
              <li><a className="flex min-h-10 items-center hover:text-ink" href="#how"><span className="link-line">How it works</span></a></li>
              <li><a className="flex min-h-10 items-center hover:text-ink" href="#claude"><span className="link-line">Works with Claude</span></a></li>
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-ink">Project</p>
            <ul className="mt-2 flex flex-col text-[15px] font-medium tracking-[-0.03em] text-mute">
              <li><a className="flex min-h-10 items-center gap-1 hover:text-ink" href={REPO_URL} target="_blank" rel="noreferrer"><span className="link-line">GitHub</span> <ArrowUpRight size={14} /></a></li>
              <li className="flex min-h-10 items-center">{TEAM}</li>
            </ul>
          </div>
        </div>
        <div className="rail flex flex-col gap-1 border-t border-line px-5 py-4 text-[13px] font-medium text-faint sm:flex-row sm:justify-between sm:px-8">
          <span>All data in this demo is fake example data.</span>
          <span>Challenge E1 · Strategy by enthusiasm</span>
        </div>
      </footer>
    </MotionConfig>
  );
}
