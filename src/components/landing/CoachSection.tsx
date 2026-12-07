import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useInView, useReducedMotion } from 'motion/react';
import { MessageSquareQuote, ArrowRight } from 'lucide-react';
import { Reveal } from './Reveal';

const ANSWER = 'I agree with KILL. You built 35 hours, but only 3 of 20 students said yes and the university app now does this for free. 63% of your hours went to a redesign and notifications nobody asked for. Your diagnosis may be right; your solution is not.';
const NEXT = 'Ask the one course rep who said yes what her group uses today. Log her answer before you write any code.';

/** The AI coach: copy on the left, a typed sample answer on the right. */
export default function CoachSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return setN(ANSWER.length + NEXT.length);
    if (!inView) return;
    const id = setInterval(() => setN((x) => (x >= ANSWER.length + NEXT.length ? x : x + 3)), 22);
    return () => clearInterval(id);
  }, [inView, reduce]);
  const a = ANSWER.slice(0, n);
  const next = n > ANSWER.length ? NEXT.slice(0, n - ANSWER.length) : '';
  const done = n >= ANSWER.length + NEXT.length;

  return (
    <MotionConfig reducedMotion="user">
      <section className="border-t border-line bg-bg">
        <div className="rail flex flex-col gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:gap-16">
          <Reveal className="flex w-full flex-col lg:w-[440px] lg:shrink-0">
            <h2 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.06em] sm:text-[36px]">
              A blunt investor,
              <br />built into the app.
            </h2>
            <p className="lead mt-3 text-[16px] sm:text-[18px]">
              The AI coach reads your real numbers, says whether it agrees with the verdict, names the course model behind the problem, and gives you one thing to do this week. No flattery.
            </p>
            <p className="mt-5 text-[14px] leading-5 font-medium text-faint">Runs on a free Gemini model, with a keyless fallback, and a rule based answer if both are down. It never breaks the app.</p>
          </Reveal>
          <Reveal delay={0.08} className="min-w-0 flex-1">
            <div ref={ref} className="card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.035em]">
                  <span className="grid size-8 place-items-center rounded-[10px] border border-line bg-well text-mute"><MessageSquareQuote size={16} /></span>
                  AI coach
                </p>
                <span className="rounded-full border border-line px-2.5 py-0.5 text-[12px] font-medium text-mute">Mintzberg</span>
              </div>
              <p className="mt-4 min-h-[110px] text-[17px] leading-[26px] font-medium tracking-[-0.03em] text-ink">
                {a}
                {!done && n < ANSWER.length && <motion.span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 bg-clay" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />}
              </p>
              <div className={`mt-4 rounded-[14px] bg-clay-soft p-3.5 transition-opacity duration-300 ${next ? 'opacity-100' : 'opacity-0'}`}>
                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#9a4426]"><ArrowRight size={12} /> This week</p>
                <p className="mt-1 min-h-10 text-[15px] leading-[21px] font-medium tracking-[-0.025em] text-[#5c2a17]">{next}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </MotionConfig>
  );
}
