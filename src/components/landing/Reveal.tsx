import { motion } from 'motion/react';
import type { ReactNode } from 'react';

const EASE = [0.26, 0.32, 0.14, 1] as const;

/** Rises out of a light blur once when scrolled into view (kept under 400 ms, per the brief). */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.4, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Kaching section: a full-width band, the 1200 rail inside it, one top rule. */
export function Band({ id, children, className = '', white = false }: { id?: string; children: ReactNode; className?: string; white?: boolean }) {
  return (
    <section id={id} className={`scroll-mt-4 border-t border-line ${white ? 'bg-white' : 'bg-bg'}`}>
      <div className={`rail px-5 py-16 sm:px-8 sm:py-20 ${className}`}>{children}</div>
    </section>
  );
}

export function SectionHead({ title, sub, center = false }: { title: ReactNode; sub?: string; center?: boolean }) {
  return (
    <Reveal className={center ? 'mx-auto max-w-[620px] text-center' : 'max-w-[620px]'}>
      <h2 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.06em] text-ink sm:text-[36px]">{title}</h2>
      {sub && <p className="lead mt-3 text-[16px] sm:text-[18px]">{sub}</p>}
    </Reveal>
  );
}
