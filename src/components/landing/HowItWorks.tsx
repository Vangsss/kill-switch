import { MotionConfig } from 'motion/react';
import { Explainer } from '../shared/Explainer';
import { SectionHead } from './Reveal';

/** How it works: a header row, a rule, then the step list beside the scene (Kaching app-how-it-works). */
export default function HowItWorks() {
  return (
    <MotionConfig reducedMotion="user">
      <section id="how" className="scroll-mt-4 border-t border-line bg-bg">
        <div className="rail">
          <div className="border-b border-line px-5 py-12 sm:px-8 sm:py-16">
            <SectionHead title="From idea to an honest verdict" sub="Three steps. About two minutes a week." />
          </div>
          <div className="px-5 py-10 sm:px-8 sm:py-16">
            <Explainer />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
