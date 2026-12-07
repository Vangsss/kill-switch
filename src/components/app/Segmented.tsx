import { motion } from 'motion/react';
import { useId } from 'react';

/** Pill segmented control (radio group). */
export function Segmented<T extends string | number>({ label, options, value, onChange, colorFor }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; colorFor?: (v: T) => string | undefined }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl border border-line bg-well p-1">
      {options.map((o) => {
        const active = o.value === value;
        const c = colorFor?.(o.value);
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`relative min-h-[40px] flex-1 rounded-[9px] px-2 text-[14px] font-medium transition-colors ${active ? 'text-ink' : 'text-faint hover:text-mute'}`}
          >
            {active && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-[9px] border border-line-2 bg-raise shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative inline-flex items-center gap-1.5">
              {c && <span className="size-1.5 rounded-full" style={{ background: c }} />}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
