import { motion, type HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Props = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: Variant;
  size?: 'md' | 'lg' | 'sm';
  icon?: ReactNode;
  children?: ReactNode;
  full?: boolean;
};

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium tracking-[-0.01em] transition-[background,color,border-color,opacity] duration-150 disabled:cursor-not-allowed disabled:opacity-45';
const variants: Record<Variant, string> = {
  primary:
    'text-white bg-[linear-gradient(180deg,#8569FF_0%,#6B49F5_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_0_0_1px_#5A3BE0,0_6px_16px_-6px_rgb(92_60_230/0.55)] hover:bg-[linear-gradient(180deg,#9078FF_0%,#7454FA_100%)]',
  secondary:
    'text-ink bg-[linear-gradient(180deg,#1E1E22_0%,#18181B_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_#2C2C32,0_2px_6px_-2px_rgb(0_0_0/0.6)] hover:bg-[linear-gradient(180deg,#25252A_0%,#1D1D21_100%)]',
  ghost: 'text-mute hover:text-ink hover:bg-white/[0.04]',
  danger:
    'text-white bg-[linear-gradient(180deg,#EF4444_0%,#D52B2B_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_0_0_1px_#B91C1C] hover:bg-[linear-gradient(180deg,#F25555_0%,#DC3333_100%)]',
};
const sizes = {
  sm: 'min-h-[44px] px-3.5 text-[14px] rounded-xl',
  md: 'min-h-[44px] px-4.5 text-[15px] rounded-xl',
  lg: 'min-h-[52px] px-6 text-[16px] rounded-2xl',
};

export function Button({ variant = 'secondary', size = 'md', icon, children, full, className = '', ...rest }: Props) {
  return (
    <motion.button
      whileTap={rest.disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 600, damping: 32 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </motion.button>
  );
}

/** A link styled like a button (used on the static landing page too). */
export function LinkButton({ href, variant = 'secondary', size = 'md', children, icon, className = '' }: { href: string; variant?: Variant; size?: 'md' | 'lg' | 'sm'; children: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <motion.a
      href={href}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 600, damping: 32 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
      {icon}
    </motion.a>
  );
}
