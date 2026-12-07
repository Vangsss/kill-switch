import type { ReactNode } from 'react';
import { InfoButton } from './InfoButton';
import type { Theory } from '../../lib/theory';

/** Small theory pill with the theory name and an "i" button that explains it. */
export function Tag({ theory, className = '' }: { theory: Theory; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full border border-[#3a3360] bg-[#1a1730] py-0.5 pr-0.5 pl-2.5 text-[12px] font-medium leading-4 text-accent-ink ${className}`}>
      {theory.name}
      <InfoButton theory={theory} />
    </span>
  );
}

/** Plain pill (status, sources). */
export function Pill({ children, color, soft, className = '' }: { children: ReactNode; color?: string; soft?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium leading-4 ${className}`}
      style={{ color: color ?? '#A1A1AA', background: soft ?? 'rgb(255 255 255 / 0.05)' }}
    >
      {children}
    </span>
  );
}
