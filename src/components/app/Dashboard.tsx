import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Hammer, Radio, CalendarCheck, MessageSquareQuote, History, ArrowUpRight, ArrowDownRight, Minus, Check, ChevronRight, Pencil, Trash2, X } from 'lucide-react';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { shortDate } from '../../lib/week';
import { TAG_INFO, ADOPTER_INFO } from '../../lib/theory';
import type { AppApi } from './App';
import { VerdictCard } from './VerdictCard';
import { EffortProofBars } from './EffortProofBars';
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

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.06em] sm:text-[36px] sm:leading-[44px]">{state.idea.name}</h1>
          <p className="mt-1 max-w-[560px] text-[15px] leading-[22px] font-medium tracking-[-0.02em] text-mute">{state.idea.description}</p>
        </div>
        <button type="button" onClick={() => api.go('settings')} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-[14px] font-medium text-mute hover:text-ink">
          <Pencil size={14} /> Edit idea
        </button>
      </div>

      <NextStep api={api} week={week} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1.25fr_1fr] lg:gap-5">
        <div className="flex flex-col gap-4 lg:gap-5">
          <VerdictCard result={result} week={week} state={state} />
          <Actions api={api} openCoach={() => setCoachOpen(true)} />
          {coachOpen && <CoachCard api={api} result={result} onClose={() => setCoachOpen(false)} />}
        </div>
        <div className="flex flex-col gap-4 lg:gap-5">
          <EffortProofBars state={state} result={result} week={week} />
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1.25fr_1fr] lg:gap-5">
        <CriteriaList api={api} result={result} week={week} />
        <Timeline api={api} />
      </div>
    </div>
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

function Actions({ api, openCoach }: { api: AppApi; openCoach: () => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
      <Button variant="secondary" onClick={() => api.go('log', { logTab: 'build' })} icon={<Hammer size={16} />} className="min-w-0 !justify-start !px-3.5 sm:!justify-center sm:!px-4.5"><Short long="Log build work" short="Log work" /></Button>
      <Button variant="secondary" onClick={() => api.go('log', { logTab: 'signal' })} icon={<Radio size={16} />} className="min-w-0 !justify-start !px-3.5 sm:!justify-center sm:!px-4.5"><Short long="Log market signal" short="Log signal" /></Button>
      <Button variant="secondary" onClick={() => api.go('checkin')} icon={<CalendarCheck size={16} />} className="min-w-0 !justify-start !px-3.5 sm:!justify-center sm:!px-4.5"><Short long="Weekly check-in" short="Check-in" /></Button>
      <Button variant="primary" onClick={openCoach} icon={<MessageSquareQuote size={16} />} className="min-w-0 !justify-start !px-3.5 sm:!justify-center sm:!px-4.5"><Short long="Ask the AI coach" short="Ask the coach" /></Button>
    </div>
  );
}

/** Full label from sm up, a short one on phones so the icon and text fit a half-width button. */
function Short({ long, short }: { long: string; short: string }) {
  return (
    <>
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{long}</span>
    </>
  );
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

function Timeline({ api }: { api: AppApi }) {
  const items = timelineItems(api).slice(0, 6);
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Latest logs" icon={<History size={16} />} sub="What you built and what you heard" right={items.length ? <button type="button" onClick={() => api.go('log')} className="-mt-1 min-h-11 shrink-0 px-1 text-[13px] font-medium text-ink hover:text-mute">See all</button> : undefined} />
      {items.length === 0 ? (
        <EmptyState icon={<Hammer size={18} />} title="Nothing logged yet" text="Log your first hour of build work. The verdict needs data." action={<Button variant="primary" onClick={() => api.go('log', { logTab: 'build' })}>Log build work</Button>} />
      ) : (
        <motion.ol className="relative mt-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}>
          <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-px bg-line" />
          {items.map((it) => <TimelineRow key={it.id} it={it} />)}
        </motion.ol>
      )}
    </Card>
  );
}

export function TimelineRow({ it, onEdit, onDelete }: { it: Item; onEdit?: () => void; onDelete?: () => void }) {
  const color = it.kind === 'build' ? '#171717' : it.kind === 'checkin' ? '#D4663F' : it.tone === 'positive' ? '#16A34A' : it.tone === 'negative' ? '#DC2626' : '#8F8F8F';
  const Icon = it.kind === 'build' ? Hammer : it.kind === 'checkin' ? CalendarCheck : it.tone === 'positive' ? ArrowUpRight : it.tone === 'negative' ? ArrowDownRight : Minus;
  return (
    <motion.li variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: SETTLE } } }} className="relative flex gap-3 py-2.5">
      <span className="relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line-2 bg-card" style={{ color }}>
        <Icon size={12} strokeWidth={2.4} />
      </span>
      <div className="min-w-0 flex-1">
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
