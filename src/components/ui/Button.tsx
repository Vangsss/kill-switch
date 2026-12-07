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
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium tracking-[-0.03em] transition-[background,color,border-color,box-shadow,opacity] duration-150 disabled:cursor-not-allowed disabled:opacity-40';
const variants: Record<Variant, string> = {
  primary: 'text-white bg-[#171717] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.2)] hover:bg-[#2a2a2a]',
  secondary: 'text-ink bg-white shadow-[0_0_0_1px_#e3e3e3,0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#f7f7f7] hover:shadow-[0_0_0_1px_#d6d6d6,0_1px_2px_rgb(0_0_0/0.04)]',
  ghost: 'text-mute hover:text-ink hover:bg-black/[0.04]',
  danger: 'text-white bg-[#dc2626] shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.2)] hover:bg-[#c81e1e]',
};
const sizes = {
  sm: 'min-h-[44px] px-3.5 text-[14px] rounded-[12px]',
  md: 'min-h-[44px] px-4.5 text-[15px] rounded-[12px]',
  lg: 'min-h-[50px] px-5.5 text-[16px] rounded-[14px]',
};

export function Button({ variant = 'secondary', size = 'md', icon, children, full, className = '', ...rest }: Props) {
  return (
    <motion.button
      whileTap={rest.disabled ? undefined : { scale: 0.975 }}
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
