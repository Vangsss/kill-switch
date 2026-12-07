import { MotionConfig } from 'motion/react';
import { THEORY_LIST } from '../../lib/theory';
import { InfoButton } from '../ui/InfoButton';
import { Reveal, SectionHead } from './Reveal';

/** The course models, one ruled cell each. */
export default function Theories() {
  return (
    <MotionConfig reducedMotion="user">
      <section id="course" className="scroll-mt-4 border-t border-line bg-white">
        <div className="rail">
          <div className="border-b border-line px-5 py-12 sm:px-8 sm:py-16">
            <SectionHead title="The course, built in" sub="Four strategy models, each doing one job inside the app. Tap the i to read what it means." />
          </div>
          <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {THEORY_LIST.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.05} className="flex flex-col bg-white px-5 py-8 sm:px-8">
                <div className="flex items-center justify-between">
                  <span className="num text-[13px] font-medium text-faint">0{i + 1}</span>
                  <InfoButton theory={t} />
                </div>
                <h3 className="mt-6 text-[20px] leading-6 font-semibold tracking-[-0.045em]">{t.name}</h3>
                <p className="mt-1 text-[14px] font-medium text-clay">{t.short}</p>
                <p className="mt-3 text-[15px] leading-[21px] font-medium tracking-[-0.03em] text-mute">{t.inApp}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
