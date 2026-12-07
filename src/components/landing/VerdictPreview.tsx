import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useInView } from 'motion/react';
import { useRef } from 'react';
import type { VerdictResult } from '../../lib/types';
import { VerdictCard } from '../app/VerdictCard';
import { SectionHead } from './Reveal';

const SAMPLES: VerdictResult[] = [
  { verdict: 'KEEP_GOING', effort: 12, proof: 7, criteriaStatus: [], reasons: ['Proof is +7 from 4 positive of 5 signals', 'All 2 kill criteria are on track in week 2', 'Early adopters already said yes (Rogers)'] },
  { verdict: 'PIVOT', effort: 24, proof: 0, criteriaStatus: [], reasons: ['Kill criterion at risk: only 3 students signed up (target at least 10 by week 3)', '24 hours built, but proof is only 0 from 4 signals', 'Week 3 and no innovator or early adopter has said yes yet (Rogers)'] },
  { verdict: 'KILL', effort: 35, proof: -7, criteriaStatus: [], reasons: ['Kill criterion failed: only 3 of 20 interviewed students say they would use it (target at least 5, deadline week 2)', 'Kill criterion failed: only 2 students signed up (target at least 10, deadline week 3)', '23 hours built, 0 positive signals in 3 weeks (weeks 2 to 4)'] },
];

export default function VerdictPreview() {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setI((x) => (x + 1) % SAMPLES.length), 3400);
    return () => clearInterval(id);
  }, [inView]);
  return (
    <MotionConfig reducedMotion="user">
      <section className="border-y border-line bg-[#0c0c0e]">
        <div className="mx-auto grid max-w-[1100px] items-center gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <SectionHead eyebrow="The verdict" title={<>Keep going, pivot or kill. <span className="text-faint">With the numbers.</span></>} sub="Clear rules, not vibes. A failed kill criterion, three silent weeks of building, or a proof score of −6 means kill. You always see why." />
            <div className="mt-8 flex gap-2" role="tablist" aria-label="Example verdicts">
              {SAMPLES.map((s, j) => (
                <button key={s.verdict} type="button" role="tab" aria-selected={i === j} onClick={() => setI(j)} className={`min-h-11 rounded-xl px-3.5 text-[13px] font-semibold transition-colors ${i === j ? 'bg-white/[0.08] text-ink' : 'text-faint hover:text-mute'}`}>
                  {s.verdict === 'KEEP_GOING' ? 'Keep going' : s.verdict === 'PIVOT' ? 'Pivot' : 'Kill'}
                </button>
              ))}
            </div>
          </div>
          <div ref={ref} className="min-h-[340px]">
            <AnimatePresence mode="wait">
              <motion.div key={i} exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.14 } }}>
                <VerdictCard result={SAMPLES[i]} week={[2, 3, 5][i]} />
              </motion.div>
            </AnimatePresence>
            <p className="mt-3 text-center text-[12px] text-faint">Example data</p>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
