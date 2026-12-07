import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { SETTLE } from './status';

/** Bottom sheet on phones, centred dialog on desktop. Escape and backdrop close it. */
export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setTimeout(() => panel.current?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-[#171717]/30 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            tabIndex={-1}
            className="card safe-bottom relative max-h-[88dvh] w-full overflow-y-auto rounded-b-none !rounded-t-[24px] p-5 outline-none shadow-[0_24px_64px_-24px_rgb(0_0_0/0.35)] sm:max-w-[520px] sm:!rounded-[24px] sm:p-6"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ duration: 0.32, ease: SETTLE }}
          >
            <span aria-hidden className="mx-auto -mt-1 mb-3 block h-1 w-10 rounded-full bg-line-2 sm:hidden" />
            <div className="mb-3 flex items-start justify-between gap-4">
              <h2 id={id} className="pt-2 text-[20px] font-semibold leading-6 tracking-[-0.045em]">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-xl text-mute hover:bg-black/[0.04] hover:text-ink">
                <X size={18} />
              </button>
            </div>
            {children}
            {footer && <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
