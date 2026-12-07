import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Hammer, Radio, CalendarCheck, MessageSquareQuote, History, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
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
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-1 text-[26px] font-[620] leading-8 tracking-[-0.035em] sm:text-[32px] sm:leading-10">{state.idea.name}</h1>
          <p className="mt-1 max-w-[560px] text-[15px] leading-[22px] text-mute">{state.idea.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1.25fr_1fr] lg:gap-5">
        <div className="flex flex-col gap-4 lg:gap-5">
          <VerdictCard result={result} week={week} />
          <Actions api={api} openCoach={() => setCoachOpen(true)} />
          {coachOpen && <CoachCard api={api} result={result} onClose={() => setCoachOpen(false)} />}
        </div>
        <div className="flex flex-col gap-4 lg:gap-5">
          <EffortProofBars state={state} result={result} week={week} />
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2 lg:gap-5">
        <CriteriaList api={api} result={result} week={week} />
        <Timeline api={api} />
      </div>
    </div>
  );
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

type Item = { id: string; date: string; week: number; kind: 'build' | 'signal' | 'checkin'; title: string; meta: string; tone?: 'positive' | 'neutral' | 'negative' };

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
      <CardHead title="Latest logs" icon={<History size={16} />} sub="What you built and what you heard" right={items.length ? <button type="button" onClick={() => api.go('log')} className="-mt-1 min-h-11 shrink-0 px-1 text-[13px] font-medium text-accent-ink hover:text-white">See all</button> : undefined} />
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

export function TimelineRow({ it }: { it: Item }) {
  const color = it.kind === 'build' ? '#F4F4F5' : it.kind === 'checkin' ? '#B8A6FF' : it.tone === 'positive' ? '#22C55E' : it.tone === 'negative' ? '#EF4444' : '#A1A1AA';
  const Icon = it.kind === 'build' ? Hammer : it.kind === 'checkin' ? CalendarCheck : it.tone === 'positive' ? ArrowUpRight : it.tone === 'negative' ? ArrowDownRight : Minus;
  return (
    <motion.li variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: SETTLE } } }} className="relative flex gap-3 py-2.5">
      <span className="relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line-2 bg-card" style={{ color }}>
        <Icon size={12} strokeWidth={2.4} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-5 text-ink">{it.title}</p>
        <p className="mt-0.5 truncate text-[12px] leading-4 text-faint">{it.meta}</p>
      </div>
      <span className="num shrink-0 pt-0.5 text-[12px] text-faint">W{it.week} · {shortDate(it.date)}</span>
    </motion.li>
  );
}
