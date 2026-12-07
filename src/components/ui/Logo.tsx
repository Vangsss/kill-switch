import { motion } from 'motion/react';
import { MARK_PATH, MARK_VIEWBOX } from './mark-path';

export const CLAY = '#D4663F';

/** Kill Switch mark: a traced radial spark in warm clay. `spin` turns it once on hover. */
export function Mark({ size = 22, color = CLAY, spin = false, className = '' }: { size?: number; color?: string; spin?: boolean; className?: string }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox={MARK_VIEWBOX}
      aria-hidden="true"
      className={className}
      whileHover={spin ? { rotate: 90 } : undefined}
      transition={{ type: 'spring', stiffness: 180, damping: 16 }}
    >
      <path fill={color} fillRule="evenodd" d={MARK_PATH} />
    </motion.svg>
  );
}

/** Mark + wordmark. */
export function Logo({ size = 22, wordmark = true }: { size?: number; wordmark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Mark size={size} spin />
      {wordmark && <span className="text-[17px] font-semibold tracking-[-0.04em] text-ink">Kill Switch</span>}
    </span>
  );
}
