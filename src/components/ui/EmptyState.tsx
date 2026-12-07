import type { ReactNode } from 'react';

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-2xl border border-line bg-well text-mute">{icon}</span>
      <p className="mt-3 text-[15px] font-semibold tracking-[-0.03em]">{title}</p>
      <p className="mt-1 max-w-[300px] text-[14px] leading-5 text-faint">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
