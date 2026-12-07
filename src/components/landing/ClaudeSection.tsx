import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowUp, Check, Sparkle } from 'lucide-react';
import { Mark } from '../ui/Logo';
import { LinkButton } from '../ui/Button';
import { Reveal } from './Reveal';

type Row = { label: string; value: string; color?: string };
type Act = { q: string; tool: string; reply: string; card: { title: string; meta: string; rows: Row[]; total: Row } };

// Numbers match the example founder: 35h built, proof -7, 0 of 2 criteria met; a strength-2 negative takes proof to -9.
const ACTS: Act[] = [
  {
    q: 'What is my Kill Switch verdict and why?',
    tool: 'get_status',
    reply: 'KILL. Both kill criteria failed and 23 hours went in with no positive signal for 3 weeks.',
    card: {
      title: 'StudyBuddy',
      meta: 'Week 5 · Example data',
      rows: [
        { label: 'Effort', value: '35h' },
        { label: 'Proof', value: '-7', color: '#DC2626' },
        { label: 'Criteria met', value: '0 of 2', color: '#DC2626' },
      ],
      total: { label: 'Verdict', value: 'KILL', color: '#DC2626' },
    },
  },
  {
    q: 'Log that 4 of 10 people I interviewed today said no, they were early majority',
    tool: 'add_market_signal',
    reply: 'Logged as a negative signal, strength 2. Proof went from -7 to -9.',
    card: {
      title: 'New market signal',
      meta: 'Saved to killswitch.json',
      rows: [
        { label: 'Sentiment', value: 'Negative', color: '#DC2626' },
        { label: 'Force', value: 'Buyer power' },
        { label: 'Adopter', value: 'Early majority' },
      ],
      total: { label: 'Proof', value: '-7 → -9', color: '#DC2626' },
    },
  },
  {
    q: 'Should I kill this idea? Use the course models.',
    tool: 'kill_or_continue',
    reply: 'Yes. Your only yes came from one early adopter in week 1, and a free substitute now sits in the university app.',
    card: {
      title: 'Course models',
      meta: 'Read from your logs',
      rows: [
        { label: 'Rogers', value: '1 early yes' },
        { label: 'Porter', value: 'Free substitute' },
        { label: 'Mintzberg', value: '63% unplanned' },
      ],
      total: { label: 'Advice', value: 'Kill', color: '#DC2626' },
    },
  },
];

const ACT_MS = 9000;
// beats, in ms from the start of an act
const B = { type: 250, send: 1700, call: 2000, lit: 3000, rows: 3150, reply: 3500 };

/** One clock per scene: elapsed ms in the current act, frozen on the finished frame under reduced motion. */
function useActClock(running: boolean, act: number) {
  const reduce = useReducedMotion();
  const [t, setT] = useState(reduce ? ACT_MS - 1 : 0);
  useEffect(() => {
    if (reduce) return setT(ACT_MS - 1);
    setT(0);
    if (!running) return;
    let raf = 0;
    const t0 = performance.now();
    const run = (now: number) => {
      setT(Math.min(ACT_MS, now - t0));
      if (now - t0 < ACT_MS) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [running, act, reduce]);
  return { t, reduce };
}

export default function ClaudeSection() {
  const [act, setAct] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const { t, reduce } = useActClock(inView, act);
  useEffect(() => {
    if (!reduce && t >= ACT_MS) setAct((a) => (a + 1) % ACTS.length);
  }, [t, reduce]);
  const a = ACTS[act];

  const typed = a.q.slice(0, Math.max(0, Math.floor((t - B.type) / 28)));
  const sent = t >= B.send;
  const calling = t >= B.call;
  const lit = t >= B.lit;
  const rowsShown = t < B.rows ? 0 : Math.min(3, 1 + Math.floor((t - B.rows) / 170));
  const totalShown = t >= B.rows + 600;
  const reply = t < B.reply ? '' : a.reply.slice(0, Math.floor((t - B.reply) / 14));

  return (
    <MotionConfig reducedMotion="user">
      <section id="claude" className="scroll-mt-4 border-t border-line bg-white">
        <div className="rail flex flex-col gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:gap-16">
          <Reveal className="order-2 min-w-0 flex-1 lg:order-1">
            <div
              ref={ref}
              role="img"
              aria-label={`Claude chat: "${a.q}". Claude calls Kill Switch ${a.tool} and answers: ${a.reply}`}
              className="dot-grid relative flex flex-col items-stretch gap-6 overflow-hidden rounded-[24px] border border-line bg-bg p-4 sm:flex-row sm:items-center sm:gap-10 sm:p-6 [mask-image:none]"
            >
              {/* chat window */}
              <div className="relative z-10 flex h-[340px] w-full shrink-0 flex-col rounded-[16px] bg-white shadow-[0_0_0_1px_rgb(8_9_12/0.06),0_1px_2px_rgb(8_9_12/0.04),0_10px_28px_rgb(8_9_12/0.06)] sm:w-[262px]">
                <div className="flex items-center justify-between border-b border-line px-3 py-2.5">
                  <span className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em]">
                    <span className="grid size-7 place-items-center rounded-[8px] bg-clay-soft text-clay"><Sparkle size={14} fill="currentColor" /></span>
                    Claude
                  </span>
                  <span className="flex items-center gap-1 text-[12px] font-medium text-mute"><Mark size={12} /> Kill Switch</span>
                </div>
                <div className="flex flex-1 flex-col gap-2 overflow-hidden px-3 py-3 text-[13px] leading-[18px]">
                  {sent && (
                    <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="ml-auto max-w-[88%] rounded-[12px] bg-bg px-3 py-2 font-medium">
                      {a.q}
                    </motion.p>
                  )}
                  {calling && (
                    <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="inline-flex w-fit items-center gap-1.5 rounded-[8px] bg-white px-2 py-1 text-[12px] font-medium text-mute shadow-[0_0_0_1px_rgb(8_9_12/0.08),0_1px_2px_rgb(8_9_12/0.06)]">
                      {lit ? (
                        <span className="grid size-3 place-items-center rounded-full bg-keep text-white"><Check size={8} strokeWidth={4} /></span>
                      ) : (
                        <motion.span className="size-2.5 rounded-full border-[1.5px] border-faint border-t-transparent" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
                      )}
                      <Mark size={11} /> <code className="font-mono text-[11px]">{a.tool}</code>
                    </motion.span>
                  )}
                  {reply && <p className="max-w-[92%] rounded-[12px] bg-white px-3 py-2 font-medium shadow-[0_0_0_1px_rgb(8_9_12/0.06)]">{reply}</p>}
                </div>
                <div className="m-2.5 flex items-center gap-2 rounded-[10px] px-3 py-2 shadow-[inset_0_0_0_1px_#e3e3e3]">
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-faint">{sent ? 'Ask about your idea' : typed || 'Ask about your idea'}</span>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-[6px] ${typed && !sent ? 'bg-ink text-white' : 'bg-raise text-faint'}`}><ArrowUp size={13} strokeWidth={2.4} /></span>
                </div>
              </div>

              {/* connector */}
              <svg aria-hidden className="absolute top-1/2 left-[288px] hidden h-px w-10 sm:block" viewBox="0 0 40 1" preserveAspectRatio="none">
                <motion.line x1="0" y1="0.5" x2="40" y2="0.5" stroke="#171717" strokeWidth="1.5" strokeDasharray="3 3" initial={false} animate={{ pathLength: calling ? 1 : 0 }} transition={{ duration: 0.5 }} />
              </svg>

              {/* answer card */}
              <div className="relative z-10 flex min-w-0 flex-1 flex-col rounded-[16px] bg-white p-3.5 shadow-[0_0_0_1px_rgb(8_9_12/0.06),0_1px_2px_rgb(8_9_12/0.04),0_10px_28px_rgb(8_9_12/0.06)]">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-10 place-items-center rounded-[10px] bg-bg"><Mark size={20} /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold tracking-[-0.02em]">{a.card.title}</span>
                    <span className="block truncate text-[12px] font-medium text-faint">{a.card.meta}</span>
                  </span>
                </div>
                <div className="mt-3 flex flex-col gap-1.5">
                  {a.card.rows.map((r, i) => (
                    <div key={`${act}-${r.label}`} className={`flex h-11 items-center justify-between rounded-[12px] px-3 text-[13px] transition-all duration-300 ${i < rowsShown ? 'bg-white shadow-[0_0_0_1px_rgb(8_9_12/0.08),0_1px_2px_rgb(8_9_12/0.05)]' : 'border border-dashed border-[#c8c8c8]'}`}>
                      <motion.span animate={{ opacity: i < rowsShown ? 1 : 0 }} className="font-medium text-mute">{r.label}</motion.span>
                      <motion.span animate={{ opacity: i < rowsShown ? 1 : 0, y: i < rowsShown ? 0 : 4 }} className="num font-semibold" style={{ color: r.color ?? '#171717' }}>{r.value}</motion.span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[13px]">
                  <span className="font-medium text-faint">{a.card.total.label}</span>
                  <motion.span animate={{ opacity: totalShown ? 1 : 0.15 }} className="num font-bold tracking-[-0.02em]" style={{ color: a.card.total.color }}>{a.card.total.value}</motion.span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="order-1 flex w-full flex-col lg:order-2 lg:w-[440px] lg:shrink-0">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-clay-soft px-2.5 py-1 text-[13px] font-semibold text-[#9a4426]">
              <Sparkle size={12} fill="currentColor" /> Works with Claude
            </span>
            <h2 className="mt-4 text-[30px] leading-[1.15] font-semibold tracking-[-0.06em] sm:text-[36px]">
              Your verdict.
              <br />A conversation away.
            </h2>
            <p className="lead mt-3 text-[16px] sm:text-[18px]">
              Kill Switch plugs into Claude through MCP. Ask for your verdict, log what you heard while you talk, or let Claude judge the idea with the course models.
            </p>
            <div className="mt-6 flex flex-col gap-1.5">
              {ACTS.map((x, i) => (
                <button
                  key={x.tool}
                  type="button"
                  onClick={() => setAct(i)}
                  className={`flex min-h-11 items-center gap-2.5 rounded-[12px] px-3 text-left text-[14px] leading-5 font-medium tracking-[-0.02em] transition-colors ${i === act ? 'bg-bg text-ink shadow-[inset_0_0_0_1px_#e3e3e3]' : 'text-mute hover:text-ink'}`}
                >
                  <span className={`size-1.5 shrink-0 rounded-full ${i === act ? 'bg-clay' : 'bg-line-2'}`} />
                  “{x.q}”
                </button>
              ))}
            </div>
            <div className="mt-7">
              <LinkButton href="/app#claude" variant="primary" className="!min-h-[43px] !rounded-[14px] !text-[16px]">Connect to Claude</LinkButton>
            </div>
          </Reveal>
        </div>
      </section>
    </MotionConfig>
  );
}
