import { MotionConfig, motion } from 'motion/react';
import { Reveal } from './Reveal';

const CARDS = [
  { n: '01', title: 'You build what you like', text: 'AI tools let you ship in a weekend, so you start from what excites you, not from what the market needs.', stat: '9/10', label: 'passion', color: '#171717' },
  { n: '02', title: 'You ignore the signals', text: 'The no from an interview, the free competitor, the group chat everyone already uses. It feels like noise.', stat: '-7', label: 'proof', color: '#DC2626' },
  { n: '03', title: 'You keep going too long', text: 'Every hour makes it harder to stop. Weeks later you polish a redesign nobody asked for.', stat: '35h', label: 'built', color: '#171717' },
];

/** The problem as Kaching's ruled strip: three cells, one rule between each. */
export default function Problem() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="border-t border-line bg-white">
        <div className="rail grid md:grid-cols-3">
          {CARDS.map((c, i) => (
            <Reveal key={c.n} delay={i * 0.06} className={`flex flex-col px-5 py-9 sm:px-8 sm:py-11 ${i ? 'border-t border-line md:border-t-0 md:border-l' : ''}`}>
              <div className="flex items-baseline justify-between">
                <span className="num text-[13px] font-medium text-faint">{c.n}</span>
                <span className="num text-[13px] font-medium text-faint">
                  <motion.b className="text-[22px] font-semibold tracking-[-0.05em]" style={{ color: c.color }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>{c.stat}</motion.b> {c.label}
                </span>
              </div>
              <h3 className="mt-5 text-[22px] leading-7 font-semibold tracking-[-0.05em]">{c.title}</h3>
              <p className="mt-2 text-[16px] leading-[22px] font-medium tracking-[-0.03em] text-mute">{c.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}
