import { motion } from 'motion/react';
import type { ReactNode } from 'react';

/** Fades and rises in once when scrolled into view (under 400 ms). */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.38, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return (
    <Reveal className="max-w-[640px]">
      <p className="text-[13px] font-medium text-accent-ink">{eyebrow}</p>
      <h2 className="mt-3 text-[32px] font-[620] leading-[1.05] tracking-[-0.04em] sm:text-[44px]">{title}</h2>
      {sub && <p className="mt-4 text-[17px] leading-[26px] text-mute">{sub}</p>}
    </Reveal>
  );
}
