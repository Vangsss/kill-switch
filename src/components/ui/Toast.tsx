import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, AlertTriangle } from 'lucide-react';

type Action = { label: string; run: () => void };
type Toast = { id: number; text: string; tone: 'ok' | 'warn'; action?: Action };
type Push = (text: string, tone?: Toast['tone'], action?: Action) => void;
const Ctx = createContext<Push>(() => {});

export function useToast() {
  return useContext(Ctx);
}

/** Dark pill toasts above the bottom nav. An optional action (Undo) keeps the toast up longer. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const drop = (id: number) => setItems((xs) => xs.filter((x) => x.id !== id));
  const push = useCallback<Push>((text, tone = 'ok', action) => {
    const id = Date.now() + Math.random();
    setItems((xs) => [...xs.slice(-2), { id, text, tone, action }]);
    setTimeout(() => drop(id), action ? 6000 : tone === 'warn' ? 5200 : 2600);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[96px] z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 520, damping: 36 }}
              className="pointer-events-auto flex max-w-[440px] items-center gap-2.5 rounded-full bg-[#171717] py-2 pr-2 pl-3 text-[14px] leading-5 font-medium text-white shadow-[0_12px_32px_-10px_rgb(0_0_0/0.45)]"
            >
              <span className={`grid size-5 shrink-0 place-items-center rounded-full ${t.tone === 'ok' ? 'bg-[#16a34a] text-white' : 'bg-[#d97706] text-white'}`}>
                {t.tone === 'ok' ? <Check size={12} strokeWidth={3} /> : <AlertTriangle size={11} strokeWidth={2.6} />}
              </span>
              <span className="pr-2">{t.text}</span>
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action!.run();
                    drop(t.id);
                  }}
                  className="-my-1 min-h-9 rounded-full bg-white/12 px-3.5 text-[13px] font-semibold text-white hover:bg-white/20"
                >
                  {t.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
