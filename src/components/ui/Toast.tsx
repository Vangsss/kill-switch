import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, AlertTriangle } from 'lucide-react';

type Toast = { id: number; text: string; tone: 'ok' | 'warn' };
const Ctx = createContext<(text: string, tone?: Toast['tone']) => void>(() => {});

export function useToast() {
  return useContext(Ctx);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = Date.now() + Math.random();
    setItems((xs) => [...xs.slice(-2), { id, text, tone }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), tone === 'warn' ? 5200 : 2600);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[92px] z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="flex max-w-[420px] items-center gap-2.5 rounded-2xl border border-line-2 bg-[#1b1b1f]/95 px-4 py-3 text-[14px] leading-5 text-ink shadow-[0_12px_32px_-8px_rgb(0_0_0/0.7)] backdrop-blur"
            >
              <span className={`grid size-5 shrink-0 place-items-center rounded-full ${t.tone === 'ok' ? 'bg-keep/15 text-keep' : 'bg-pivot/15 text-pivot'}`}>
                {t.tone === 'ok' ? <Check size={12} strokeWidth={3} /> : <AlertTriangle size={11} strokeWidth={2.6} />}
              </span>
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
