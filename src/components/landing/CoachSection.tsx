import { useEffect, useRef, useState } from 'react';
import { MotionConfig, useInView, useReducedMotion } from 'motion/react';
import { MessageSquareQuote } from 'lucide-react';
import { THEORIES } from '../../lib/theory';
import { Tag, Pill } from '../ui/Tag';
import { Reveal, SectionHead } from './Reveal';

const ANSWER = 'I agree with KILL. You built 35 hours, but only 3 of 20 students said yes and the university app now does this for free. 63% of your hours went to a redesign and notifications nobody asked for. Your diagnosis may be right; your solution is not.';
const NEXT = 'Ask the one course rep who said yes what her group uses today. Log her answer before you write any code.';

export default function CoachSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setN(ANSWER.length);
    const id = setInterval(() => setN((x) => (x >= ANSWER.length ? (clearInterval(id), x) : x + 2)), 16);
    return () => clearInterval(id);
  }, [inView, reduce]);
  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto grid max-w-[1100px] items-center gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="AI coach" title={<>A blunt investor <span className="text-faint">who read every log.</span></>} sub="The coach only uses your data. It quotes your real numbers, says if it agrees with the verdict, names the course model behind the problem, and gives you one thing to do this week." />
          <ul className="mt-6 flex flex-col gap-2 text-[15px] text-mute">
            <li>· Runs on Gemini, falls back to Pollinations, then to rules</li>
            <li>· Asks one sharp follow up after every weekly check-in</li>
            <li>· No flattery, 120 words max</li>
          </ul>
        </div>
        <Reveal>
          <div ref={ref} className="card relative overflow-hidden p-6">
            <div aria-hidden className="absolute -top-px inset-x-10 h-px bg-[linear-gradient(90deg,transparent,#7c5cff99,transparent)]" />
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-[10px] border border-line-2 bg-raise text-mute"><MessageSquareQuote size={16} /></span>
              <p className="text-[15px] font-[560]">AI coach</p>
              <span className="ml-auto text-[12px] text-faint">Example data</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2"><Tag theory={THEORIES.mintzberg} /><Pill>Answered by Gemini</Pill></div>
            <p className="mt-4 min-h-[125px] text-[16px] leading-[25px]">{ANSWER.slice(0, n)}{n < ANSWER.length && <span className="ml-0.5 inline-block h-[18px] w-[2px] translate-y-[3px] animate-pulse bg-accent-ink" />}</p>
            <div className="well mt-4 p-4" style={{ opacity: n >= ANSWER.length ? 1 : 0.35, transition: 'opacity 300ms' }}>
              <p className="eyebrow">Do this week</p>
              <p className="mt-1 text-[15px] leading-[22px]">{NEXT}</p>
            </div>
          </div>
        </Reveal>
      </section>
    </MotionConfig>
  );
}
