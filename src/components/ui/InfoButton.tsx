import { useState } from 'react';
import { Info } from 'lucide-react';
import { Modal } from './Modal';
import type { Theory } from '../../lib/theory';

export function InfoButton({ theory }: { theory: Theory }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={`What is ${theory.name}?`}
        className="relative -my-2 grid size-8 place-items-center rounded-full after:absolute after:-inset-1.5 after:content-[''] text-accent-ink/80 transition-colors hover:text-white"
      >
        <span className="grid size-[18px] place-items-center rounded-full bg-[#2a2450]">
          <Info size={12} strokeWidth={2.4} />
        </span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={`${theory.name}: ${theory.short}`}>
        <p className="text-[13px] font-medium text-faint">{theory.author}</p>
        <p className="mt-3 text-[15px] leading-6 text-ink">{theory.explain}</p>
        <div className="well mt-4 p-4">
          <p className="eyebrow">In Kill Switch</p>
          <p className="mt-1 text-[14px] leading-[21px] text-mute">{theory.inApp}</p>
          <p className="mt-2 text-[13px] leading-[18px] text-faint">Where: {theory.where}</p>
        </div>
      </Modal>
    </>
  );
}
