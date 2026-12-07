import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MessageSquareQuote, RefreshCw, ListPlus, Loader2, X } from 'lucide-react';
import type { CoachResponse, VerdictResult } from '../../lib/types';
import { askCoach } from '../../lib/coachClient';
import { theoryForModelTag } from '../../lib/theory';
import type { AppApi } from './App';
import { Card, CardHead } from '../ui/Card';
import { Button } from '../ui/Button';
import { Tag, Pill } from '../ui/Tag';
import { Modal } from '../ui/Modal';
import { SETTLE } from '../ui/status';

export const SOURCE_LABEL: Record<CoachResponse['source'], string> = {
  gemini: 'Answered by Gemini',
  pollinations: 'Answered by Pollinations',
  rules: 'Rule based answer',
};

/** Typing effect for the coach's words. */
export function useTyped(text: string, speed = 14) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) return setN(text.length);
    setN(0);
    const id = setInterval(() => setN((x) => (x >= text.length ? (clearInterval(id), x) : x + 2)), speed);
    return () => clearInterval(id);
  }, [text, speed, reduce]);
  return text.slice(0, n);
}

/** The AI coach on the dashboard. Loading and errors never block the rest of the app. */
export function CoachCard({ api, result, onClose }: { api: AppApi; result: VerdictResult; onClose: () => void }) {
  const [answer, setAnswer] = useState<CoachResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [pick, setPick] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const run = async () => {
    setLoading(true);
    setAnswer(null);
    const a = await askCoach('review', api.state, result);
    setAnswer(a);
    setLoading(false);
  };
  useEffect(() => {
    run();
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const typed = useTyped(answer?.message ?? '');
  const done = answer && typed.length >= answer.message.length;

  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: SETTLE }}>
      <Card className="relative overflow-hidden p-5 sm:p-6">
        <div aria-hidden className="pointer-events-none absolute -top-px inset-x-10 h-px bg-[linear-gradient(90deg,transparent,#7c5cff99,transparent)]" />
        <CardHead
          title="AI coach"
          icon={<MessageSquareQuote size={16} />}
          sub="A blunt but fair investor reads your logs"
          right={
            <button type="button" onClick={onClose} aria-label="Close coach" className="-mt-2 -mr-2 grid size-11 place-items-center rounded-xl text-faint hover:bg-white/5 hover:text-ink">
              <X size={18} />
            </button>
          }
        />
        <div className="mt-4 min-h-[96px]" aria-live="polite">
          {loading && (
            <div className="flex items-center gap-2.5 text-[15px] text-mute">
              <Loader2 size={16} className="animate-spin text-accent-ink" /> Reading your {api.state.buildLogs.length} build logs and {api.state.signals.length} signals…
            </div>
          )}
          <AnimatePresence>
            {answer && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex flex-wrap items-center gap-2">
                  <Tag theory={theoryForModelTag(answer.model_tag)} />
                  <Pill>{SOURCE_LABEL[answer.source]}</Pill>
                  <Pill color={answer.verdict_agrees ? '#A1A1AA' : '#F59E0B'} soft={answer.verdict_agrees ? undefined : 'rgb(245 158 11 / 0.12)'}>
                    {answer.verdict_agrees ? 'Agrees with the verdict' : 'Disagrees with the verdict'}
                  </Pill>
                </div>
                <p className="mt-3 text-[16px] leading-[25px] text-ink">
                  {typed}
                  {!done && <span className="ml-0.5 inline-block h-[18px] w-[2px] translate-y-[3px] animate-pulse bg-accent-ink" />}
                </p>
                {done && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: SETTLE }} className="well mt-4 p-4">
                    <p className="eyebrow">Do this week</p>
                    <p className="mt-1 text-[15px] leading-[22px]">{answer.next_step}</p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button variant="primary" disabled={!done} onClick={() => setPick(true)} icon={<ListPlus size={16} />}>Log next step as an action</Button>
          <Button variant="secondary" disabled={loading} onClick={run} icon={<RefreshCw size={15} />}>Ask again</Button>
        </div>
      </Card>

      <Modal open={pick} onClose={() => setPick(false)} title="Which action does it replace?">
        <p className="text-[14px] leading-5 text-mute">Your strategy has 3 actions (Rumelt). Swap the coach's step in for the one that matters least now.</p>
        <ul className="mt-4 flex flex-col gap-2">
          {api.state.strategy.actions.map((a, i) => (
            <li key={i}>
              <button
                type="button"
                className="well flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-left text-[15px] hover:border-line-2"
                onClick={() => {
                  api.update((s) => ({ ...s, strategy: { ...s.strategy, actions: s.strategy.actions.map((x, j) => (j === i ? answer!.next_step.slice(0, 300) : x)) } }), `Action ${i + 1} replaced`);
                  setPick(false);
                }}
              >
                <span className="num grid size-6 shrink-0 place-items-center rounded-md bg-raise text-[12px] font-semibold text-mute">{i + 1}</span>
                {a}
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </motion.div>
  );
}
