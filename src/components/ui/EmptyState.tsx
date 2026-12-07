import type { ReactNode } from 'react';

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-2xl border border-line-2 bg-raise text-mute shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">{icon}</span>
      <p className="mt-3 text-[15px] font-[560] tracking-[-0.01em]">{title}</p>
      <p className="mt-1 max-w-[300px] text-[14px] leading-5 text-faint">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
