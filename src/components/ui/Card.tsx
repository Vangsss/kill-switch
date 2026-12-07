import type { ReactNode } from 'react';

export function Card({ children, className = '', as: As = 'section', ...rest }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article'; [k: string]: unknown }) {
  return (
    <As className={`card ${className}`} {...rest}>
      {children}
    </As>
  );
}

export function CardHead({ title, icon, right, sub }: { title: string; icon?: ReactNode; right?: ReactNode; sub?: string }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div className="flex min-w-0 flex-1 basis-[190px] items-center gap-2.5">
        {icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border border-line-2 bg-raise text-mute shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-[560] leading-5 tracking-[-0.01em] text-ink">{title}</h2>
          {sub && <p className="text-[13px] leading-[18px] text-faint">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}
