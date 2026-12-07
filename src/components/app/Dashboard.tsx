import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Hammer, Radio, CalendarCheck, MessageSquareQuote, History, ArrowUpRight, ArrowDownRight, Minus, Check, ChevronRight, Pencil, Trash2, X, Plus } from 'lucide-react';
import { getVerdict, currentWeek, isMet, weekly } from '../../lib/verdict';
import type { VerdictResult } from '../../lib/types';
import { useCountUp } from '../../lib/useCountUp';
import { Modal } from '../ui/Modal';
import { Segmented } from './Segmented';
import { BuildLogForm } from './BuildLogForm';
import { SignalForm } from './SignalForm';
import { shortDate } from '../../lib/week';
import { TAG_INFO, ADOPTER_INFO } from '../../lib/theory';
import type { AppApi, Fx, LogTab } from './App';
import { VerdictCard } from './VerdictCard';
import { CriteriaList } from './CriteriaList';
import { CoachCard } from './CoachCard';
import { Card, CardHead } from '../ui/Card';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { SETTLE } from '../ui/status';

export function Dashboard({ api, coachOpen, setCoachOpen }: { api: AppApi; coachOpen: boolean; setCoachOpen: (v: boolean) => void }) {
  const { state } = api;
  const result = useMemo(() => getVerdict(state), [state]);
  const week = currentWeek(state);
  const [quick, setQuick] = useState<LogTab | null>(null);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-[28px] leading-9 font-semibold tracking-[-0.06em] sm:text-[36px] sm:leading-[44px]">{state.idea.name}</h1>
          <p className="mt-0.5 line-clamp-2 max-w-[560px] text-[15px] leading-[22px] font-medium tracking-[-0.02em] text-mute">{state.idea.description}</p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setQuick('build')} className="hidden shrink-0 sm:inline-flex">Log</Button>
      </div>

      <NextStep api={api} week={week} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-5">
        <VerdictCard result={result} week={week} state={state} compact />
        <ThisWeek api={api} result={result} onLog={setQuick} onCoach={() => setCoachOpen(true)} />
      </div>

      <AnimatePresence>
        {coachOpen && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }} transition={{ duration: 0.3, ease: SETTLE }}>
            <CoachCard api={api} result={result} onClose={() => setCoachOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-5">
        <CriteriaList api={api} result={result} week={week} />
        <Timeline api={api} onLog={() => setQuick('build')} />
      </div>

      <QuickLog api={api} tab={quick} setTab={setQuick} />
    </div>
  );
}

/** The three numbers the verdict is made of, each counting to its new value, plus the two things to do. */
function ThisWeek({ api, result, onLog, onCoach }: { api: AppApi; result: VerdictResult; onLog: (t: LogTab) => void; onCoach: () => void }) {
  const met = api.state.criteria.filter((c) => isMet(c)).length;
  const fx = api.fx && Date.now() - api.fx.at < 2500 ? api.fx : null;
  const proofColor = result.proof > 0 ? '#16A34A' : result.proof < 0 ? '#DC2626' : '#171717';
  return (
    <section className="card flex flex-col p-4 sm:p-5" aria-label="Your numbers">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Effort" value={result.effort} suffix="h" sub="hours built" chip={fx?.kind === 'build' ? fx : null} />
        <Stat label="Proof" value={result.proof} sub="market score" color={proofColor} signed chip={fx && (fx.kind === 'signal' || (fx.kind === 'checkin' && fx.delta)) ? fx : null} />
        <Stat label="Criteria" value={met} suffix={`/${api.state.criteria.length}`} sub="targets met" chip={fx?.kind === 'criterion' ? fx : null} />
      </div>
      <WeekStrip api={api} />
      <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
        <Button variant="primary" icon={<Hammer size={16} />} onClick={() => onLog('build')} className="min-w-0 !px-3"><span className="truncate">Log work</span></Button>
        <Button variant="secondary" icon={<Radio size={16} />} onClick={() => onLog('signal')} className="min-w-0 !px-3"><span className="truncate">Log signal</span></Button>
        <Button variant="ghost" icon={<MessageSquareQuote size={16} />} onClick={onCoach} className="col-span-2 min-w-0">Ask the AI coach about this</Button>
      </div>
    </section>
  );
}

/** Hours built per week as bars, with a dot for what the market said that week. Grows as you log. */
function WeekStrip({ api }: { api: AppApi }) {
  const now = currentWeek(api.state);
  const rows = weekly(api.state, now).slice(-8);
  const max = Math.max(4, ...rows.map((r) => r.hours));
  const reduce = useReducedMotion();
  return (
    <div className="mt-4 flex flex-1 flex-col">
      <div className="flex items-baseline justify-between text-[12px] font-medium text-faint">
        <span>Hours per week</span>
        <span className="flex items-center gap-2.5">
          <span className="flex items-center gap-1"><i className="size-1.5 rounded-full bg-keep" />heard yes</span>
          <span className="flex items-center gap-1"><i className="size-1.5 rounded-full bg-kill" />heard no</span>
        </span>
      </div>
      {rows.every((r) => r.hours === 0 && r.positives + r.negatives === 0) ? (
        <div className="mt-2 grid flex-1 min-h-[112px] place-items-center rounded-[14px] border border-dashed border-line-2 px-4 text-center text-[13px] leading-[18px] font-medium text-faint">
          Each week gets a bar here once you log your first hours.
        </div>
      ) : (
      <div className="mt-auto flex items-end gap-1.5 pt-2" role="img" aria-label={rows.map((r) => `Week ${r.week}: ${r.hours} hours, ${r.positives} yes, ${r.negatives} no`).join('. ')}>
        {rows.map((r) => {
          const cur = r.week === now;
          const dot = r.positives > r.negatives ? 'bg-keep' : r.negatives > 0 ? 'bg-kill' : 'bg-line-2';
          return (
            <div key={r.week} className="flex min-w-0 max-w-[64px] flex-1 flex-col items-center gap-1.5">
              <span className="num text-[11px] font-semibold text-mute">{r.hours ? `${r.hours}h` : ''}</span>
              <div className="flex h-[72px] w-full items-end">
                <motion.div
                  className={`w-full rounded-[6px] ${cur ? 'bg-ink' : 'bg-[#d9d9d9]'}`}
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${Math.max(4, (r.hours / max) * 100)}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                />
              </div>
              <span className={`size-1.5 rounded-full ${dot}`} />
              <span className={`text-[11px] font-medium ${cur ? 'text-ink' : 'text-faint'}`}>W{r.week}</span>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}

function Stat({ label, value, suffix = '', sub, color, signed, chip }: { label: string; value: number; suffix?: string; sub: string; color?: string; signed?: boolean; chip: Fx | null }) {
  const n = useCountUp(value);
  const reduce = useReducedMotion();
  return (
    <div className="relative rounded-[14px] bg-well px-3 py-2.5">
      <p className="text-[12px] font-medium text-faint">{label}</p>
      <motion.p
        key={chip?.at ?? 'still'}
        initial={chip && !reduce ? { scale: 1.12 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
        className="num origin-left text-[26px] leading-8 font-semibold tracking-[-0.05em] sm:text-[30px] sm:leading-9"
        style={{ color }}
      >
        {signed && n > 0 ? '+' : ''}{n}<span className="text-[15px] font-medium tracking-normal text-faint">{suffix}</span>
      </motion.p>
      <p className="truncate text-[11px] font-medium text-faint">{sub}</p>
      <AnimatePresence>
        {chip?.delta && (
          <motion.span
            key={chip.at}
            aria-hidden
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: [0, 1, 1, 0], y: [6, -4, -10, -18], scale: 1 }}
            transition={{ duration: 1.8, times: [0, 0.15, 0.7, 1], ease: 'easeOut' }}
            className="num absolute top-2 right-2 rounded-full bg-ink px-1.5 py-0.5 text-[11px] font-semibold text-white"
          >
            {chip.delta}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Log without leaving the dashboard: a sheet with both forms. The numbers above animate when it closes. */
function QuickLog({ api, tab, setTab }: { api: AppApi; tab: LogTab | null; setTab: (t: LogTab | null) => void }) {
  return (
    <Modal open={tab !== null} onClose={() => setTab(null)} title={tab === 'signal' ? 'Log a market signal' : 'Log build work'}>
      <Segmented label="What to log" value={tab ?? 'build'} onChange={(t) => setTab(t)} options={[{ value: 'build', label: 'Build work' }, { value: 'signal', label: 'Market signal' }]} />
      <div className="mt-5">
        {tab === 'signal' ? <SignalForm api={api} onDone={() => setTab(null)} /> : <BuildLogForm api={api} onDone={() => setTab(null)} />}
      </div>
    </Modal>
  );
}

const GUIDE_KEY = 'killswitch:guide-hidden';

/**
 * The one thing to do next. New founders get a short checklist (it closes itself when done);
 * after that, a nudge only when this week's check-in is still open.
 */
function NextStep({ api, week }: { api: AppApi; week: number }) {
  const { state } = api;
  const [hidden, setHidden] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem(GUIDE_KEY) === state.idea.id);
  const checkedIn = state.checkins.some((c) => c.week === week);
  const steps = [
    { done: true, label: 'Set your kill criteria', hint: 'Locked before you build', run: () => api.go('dashboard') },
    { done: state.buildLogs.length > 0, label: 'Log your first build hours', hint: 'What you built, and for how long', run: () => api.go('log', { logTab: 'build' }) },
    { done: state.signals.length > 0, label: 'Log what the market said', hint: 'An interview, a sign-up, a competitor', run: () => api.go('log', { logTab: 'signal' }) },
    { done: state.checkins.length > 0, label: 'Do your first weekly check-in', hint: 'Five honest questions, two minutes', run: () => api.go('checkin') },
  ];
  const left = steps.filter((x) => !x.done).length;

  if (left > 0 && !hidden) {
    return (
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: SETTLE }} className="card p-4 sm:p-5" aria-label="Getting started">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[16px] font-semibold tracking-[-0.035em]">Getting started</p>
            <p className="mt-0.5 text-[13px] font-medium text-mute">{steps.length - left} of {steps.length} done. The verdict gets sharper with every log.</p>
          </div>
          <button type="button" aria-label="Hide getting started" onClick={() => { localStorage.setItem(GUIDE_KEY, state.idea.id); setHidden(true); }} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-xl text-faint hover:text-ink"><X size={16} /></button>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-raise">
          <motion.div className="h-full rounded-full bg-clay" initial={{ width: 0 }} animate={{ width: `${((steps.length - left) / steps.length) * 100}%` }} transition={{ duration: 0.6, ease: SETTLE }} />
        </div>
        <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {steps.map((x, i) => (
            <li key={x.label}>
              <button type="button" disabled={x.done} onClick={x.run} className={`flex min-h-[52px] w-full items-center gap-3 rounded-[12px] px-3 py-2 text-left transition-colors ${x.done ? 'bg-well' : 'bg-white shadow-[inset_0_0_0_1px_#e3e3e3] hover:shadow-[inset_0_0_0_1px_#c8c8c8]'}`}>
                <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${x.done ? 'bg-keep text-white' : 'border border-line-2 text-mute'}`}>{x.done ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[14px] leading-5 font-medium tracking-[-0.02em] ${x.done ? 'text-faint line-through decoration-line-2' : 'text-ink'}`}>{x.label}</span>
                  {!x.done && <span className="block truncate text-[12px] leading-4 text-faint">{x.hint}</span>}
                </span>
                {!x.done && <ChevronRight size={16} className="shrink-0 text-faint" />}
              </button>
            </li>
          ))}
        </ol>
      </motion.section>
    );
  }

  if (!checkedIn && state.checkins.length > 0) {
    return (
      <button type="button" onClick={() => api.go('checkin')} className="card flex min-h-[64px] items-center gap-3 p-4 text-left hover:shadow-[0_0_0_1px_#d4663f55]">
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-clay-soft text-clay"><CalendarCheck size={18} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold tracking-[-0.03em]">Week {week} check-in is open</span>
          <span className="block text-[13px] font-medium text-mute">Two minutes. Who did you talk to, and what did you not want to hear?</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-faint" />
      </button>
    );
  }
  return null;
}

export type Item = { id: string; date: string; week: number; kind: 'build' | 'signal' | 'checkin'; title: string; meta: string; tone?: 'positive' | 'neutral' | 'negative' };

export function timelineItems(api: AppApi): Item[] {
  const { state } = api;
  const items: Item[] = [
    ...state.buildLogs.map((l) => ({ id: l.id, date: l.date, week: l.week, kind: 'build' as const, title: l.what, meta: `${l.hours}h · ${l.relatedAction === null ? 'Not in plan' : `Action ${l.relatedAction + 1}`}` })),
    ...state.signals.map((s) => ({
      id: s.id, date: s.date, week: s.week, kind: 'signal' as const, title: s.what, tone: s.sentiment,
      meta: `${TAG_INFO[s.tag].label} · strength ${s.strength}${s.adopter ? ` · ${ADOPTER_INFO[s.adopter].label}` : ''}${s.source !== 'app' ? ` · via ${s.source}` : ''}`,
    })),
    ...state.checkins.map((c) => ({ id: c.id, date: c.date, week: c.week, kind: 'checkin' as const, title: `Week ${c.week} check-in`, meta: c.talkedTo.trim() ? `Talked to: ${c.talkedTo}` : 'Talked to nobody' })),
  ];
  return items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function Timeline({ api, onLog }: { api: AppApi; onLog: () => void }) {
  const items = timelineItems(api).slice(0, 5);
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Recent activity" icon={<History size={16} />} sub="What you built and what you heard" right={items.length ? <button type="button" onClick={() => api.go('log')} className="-mt-1 min-h-11 shrink-0 px-1 text-[13px] font-medium text-ink hover:text-mute">See all</button> : undefined} />
      {items.length === 0 ? (
        <EmptyState icon={<Hammer size={18} />} title="Nothing logged yet" text="Log your first hour of build work. The verdict needs data." action={<Button variant="primary" onClick={onLog}>Log build work</Button>} />
      ) : (
        <motion.ol className="relative mt-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}>
          <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-px bg-line" />
          <AnimatePresence initial={false}>
            {items.map((it) => <TimelineRow key={it.id} it={it} fresh={api.fx?.id === it.id && Date.now() - api.fx.at < 2500} />)}
          </AnimatePresence>
        </motion.ol>
      )}
    </Card>
  );
}

export function TimelineRow({ it, onEdit, onDelete, fresh }: { it: Item; onEdit?: () => void; onDelete?: () => void; fresh?: boolean }) {
  const color = it.kind === 'build' ? '#171717' : it.kind === 'checkin' ? '#D4663F' : it.tone === 'positive' ? '#16A34A' : it.tone === 'negative' ? '#DC2626' : '#8F8F8F';
  const Icon = it.kind === 'build' ? Hammer : it.kind === 'checkin' ? CalendarCheck : it.tone === 'positive' ? ArrowUpRight : it.tone === 'negative' ? ArrowDownRight : Minus;
  return (
    <motion.li
      layout
      variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: SETTLE } } }}
      initial={fresh ? { opacity: 0, y: -10, scale: 0.98 } : undefined}
      animate={fresh ? { opacity: 1, y: 0, scale: 1 } : undefined}
      exit={{ opacity: 0, x: -16, height: 0, paddingTop: 0, paddingBottom: 0, transition: { duration: 0.2 } }}
      className="relative flex gap-3 py-2.5"
    >
      {fresh && <motion.span aria-hidden className="absolute -inset-x-2 inset-y-0.5 rounded-[10px] bg-clay-soft" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.8, delay: 0.3, ease: 'easeOut' }} />}
      <span className="relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line-2 bg-card" style={{ color }}>
        <Icon size={12} strokeWidth={2.4} />
      </span>
      <div className="relative min-w-0 flex-1">
        <p className="text-[14px] leading-5 text-ink">{it.title}</p>
        <p className="mt-0.5 truncate text-[12px] leading-4 text-faint"><span className="num sm:hidden">W{it.week} · {shortDate(it.date)} · </span>{it.meta}</p>
      </div>
      <span className="num hidden shrink-0 pt-0.5 text-[12px] text-faint sm:block">W{it.week} · {shortDate(it.date)}</span>
      {(onEdit || onDelete) && (
        <span className="-my-2 -mr-2 flex shrink-0 items-start">
          {!onEdit && <span aria-hidden className="size-11" />}
          {onEdit && <button type="button" onClick={onEdit} aria-label={`Edit: ${it.title}`} className="grid size-11 place-items-center rounded-xl text-faint hover:bg-black/[0.04] hover:text-ink"><Pencil size={14} /></button>}
          {onDelete && <button type="button" onClick={onDelete} aria-label={`Delete: ${it.title}`} className="grid size-11 place-items-center rounded-xl text-faint hover:bg-kill/10 hover:text-kill"><Trash2 size={14} /></button>}
        </span>
      )}
    </motion.li>
  );
}
