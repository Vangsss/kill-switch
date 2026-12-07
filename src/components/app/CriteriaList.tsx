import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Crosshair, Lock, Pencil, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { NewCriterionForm } from './Setup';
import type { KillCriterion, VerdictResult } from '../../lib/types';
import { criterionSentence, isMet } from '../../lib/verdict';
import { todayISO } from '../../lib/week';
import type { AppApi } from './App';
import { Card, CardHead } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { CRITERION_META, SETTLE } from '../ui/status';
import { useToast } from '../ui/Toast';

/** Kill criteria: one row each with status and progress. Tap to update; add more; targets are locked behind a typed reason. */
export function CriteriaList({ api, result, week }: { api: AppApi; result: VerdictResult; week: number }) {
  const { state } = api;
  const [editing, setEditing] = useState<KillCriterion | null>(null);
  const [adding, setAdding] = useState(false);
  const changes = state.criteria.reduce((n, c) => n + c.changeLog.length, 0);
  const fresh = (id: string) => api.fx?.kind === 'criterion' && api.fx.id === id && Date.now() - api.fx.at < 2500;

  return (
    <Card className="p-5 sm:p-6">
      <CardHead
        title="Kill criteria"
        icon={<Crosshair size={16} />}
        sub={changes > 0 ? `Changed ${changes} ${changes === 1 ? 'time' : 'times'} since setup, on record` : 'Set before you built. Tap one to update its number.'}
        right={
          <button type="button" onClick={() => setAdding(true)} className="-mt-1 -mr-2 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-2.5 text-[14px] font-medium text-mute hover:bg-black/[0.04] hover:text-ink">
            <Plus size={15} /> Add
          </button>
        }
      />
      <motion.ul className="mt-4 flex flex-col gap-2" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}>
        <AnimatePresence initial={false}>
          {state.criteria.map((c) => {
            const status = result.criteriaStatus.find((s) => s.id === c.id)?.status ?? 'on_track';
            const meta = CRITERION_META[status];
            const pct = c.comparison === 'at least' ? Math.min(1, c.current / Math.max(c.target, 1)) : Math.min(1, c.target / Math.max(c.current, 1));
            const late = week > c.deadlineWeek;
            return (
              <motion.li
                key={c.id}
                layout
                variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: SETTLE } } }}
                exit={{ opacity: 0, x: -12, transition: { duration: 0.18 } }}
              >
                <button type="button" onClick={() => setEditing(c)} className="group relative flex w-full items-center gap-3 overflow-hidden rounded-[14px] border border-line bg-white px-3.5 py-3 text-left transition-colors hover:border-line-2">
                  {fresh(c.id) && <motion.span aria-hidden className="absolute inset-0 bg-clay-soft" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.6, ease: 'easeOut' }} />}
                  <span className="relative min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ color: meta.color, background: meta.soft }}>{meta.label}</span>
                      <span className="text-[12px] font-medium text-faint">by week {c.deadlineWeek}{late ? ' · passed' : week >= c.deadlineWeek - 1 ? ' · soon' : ''}</span>
                    </span>
                    <span className="mt-1.5 block text-[14px] leading-5 font-medium tracking-[-0.02em]">
                      {c.comparison === 'at least' ? 'At least' : 'At most'} <span className="num font-semibold">{c.target}</span> {c.unit} {c.metric}
                    </span>
                    <span className="mt-2 flex items-center gap-3">
                      <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-raise">
                        <motion.span className="absolute inset-y-0 left-0 rounded-full" style={{ background: meta.color }} initial={{ width: 0 }} animate={{ width: `${pct * 100}%` }} transition={{ type: 'spring', stiffness: 160, damping: 24 }} />
                      </span>
                      <span className="num shrink-0 text-[13px] font-medium text-mute"><span className="text-ink">{c.current}</span> / {c.target}</span>
                    </span>
                  </span>
                  <ChevronRight size={18} className="relative shrink-0 text-faint transition-colors group-hover:text-mute" />
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
      {editing && <CriterionEditor api={api} c={editing} onClose={() => setEditing(null)} />}
      <Modal open={adding} onClose={() => setAdding(false)} title="Add a kill criterion">
        <p className="-mt-1 mb-4 text-[14px] leading-5 text-mute">Adding one after you started is fine. It is marked as added later, so you can see when the bar moved.</p>
        <NewCriterionForm
          cta="Add kill criterion"
          defaultWeek={week + 2}
          onAdd={(c) => {
            const stamped = { ...c, changeLog: [{ date: todayISO(), from: 'not set', to: `${c.comparison} ${c.target} by week ${c.deadlineWeek}`, reason: `Added in week ${week}, after setup.` }] };
            api.update((s) => ({ ...s, criteria: [...s.criteria, stamped] }), 'Kill criterion added', { kind: 'criterion', id: c.id });
            setAdding(false);
          }}
        />
      </Modal>
    </Card>
  );
}

function CriterionEditor({ api, c, onClose }: { api: AppApi; c: KillCriterion; onClose: () => void }) {
  const toast = useToast();
  const [current, setCurrent] = useState(String(c.current));
  const [unlock, setUnlock] = useState(false);
  const [target, setTarget] = useState(String(c.target));
  const [deadline, setDeadline] = useState(String(c.deadlineWeek));
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const cur = Number(current);
    if (current.trim() === '' || !Number.isFinite(cur) || cur < 0) return setError('Enter a number of 0 or more.');
    const t = Number(target);
    const d = Number(deadline);
    const moved = unlock && (t !== c.target || d !== c.deadlineWeek);
    if (unlock) {
      if (!Number.isFinite(t) || t < 0) return setError('Target must be a number of 0 or more.');
      if (!Number.isInteger(d) || d < 1 || d > 104) return setError('Deadline must be a week from 1 to 104.');
      if (moved && reason.trim().length < 10) return setError('Moving the goalposts needs a real reason (at least 10 characters).');
    }
    api.update((s) => ({
      ...s,
      criteria: s.criteria.map((x) => {
        if (x.id !== c.id) return x;
        const log = moved
          ? [...x.changeLog, { date: todayISO(), from: `${x.comparison} ${x.target} by week ${x.deadlineWeek}`, to: `${x.comparison} ${t} by week ${d}`, reason: reason.trim() }]
          : x.changeLog;
        return { ...x, current: cur, target: moved ? t : x.target, deadlineWeek: moved ? d : x.deadlineWeek, changeLog: log };
      }),
    }), moved ? 'Criterion changed. The change is on record.' : 'Value updated', { kind: 'criterion', id: c.id, delta: cur > c.current ? `+${Math.round((cur - c.current) * 10) / 10}` : undefined });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Update kill criterion"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>Save</Button>
        </>
      }
    >
      <p className="text-[14px] leading-5 text-mute">Right now: {criterionSentence(c)}. {isMet(c) ? 'Target met.' : 'Target not met.'}</p>
      <div className="mt-4">
        <label className="label" htmlFor="cur">Current value</label>
        <input id="cur" className="field num" inputMode="decimal" type="number" min={0} value={current} onChange={(e) => setCurrent(e.target.value)} />
        <p className="hint mt-1.5">{c.unit} {c.metric}</p>
      </div>

      {!unlock ? (
        <button type="button" onClick={() => setUnlock(true)} className="mt-4 flex min-h-11 items-center gap-2 text-[14px] font-medium text-mute hover:text-ink">
          <Pencil size={14} /> Change target or deadline
        </button>
      ) : (
        <div className="mt-4 rounded-xl border border-pivot/30 bg-pivot/[0.06] p-4">
          <p className="flex items-center gap-2 text-[14px] font-medium text-pivot"><Lock size={14} /> These were set before you built</p>
          <p className="mt-1 text-[13px] leading-[18px] text-mute">Changing them is allowed, but it stays on record and the dashboard shows it.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="tgt">Target</label>
              <input id="tgt" className="field num" type="number" min={0} value={target} onChange={(e) => setTarget(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="dl">Deadline week</label>
              <input id="dl" className="field num" type="number" min={1} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <label className="label mt-3" htmlFor="why">Why are you changing it?</label>
          <textarea id="why" className="field min-h-[80px]" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What did you learn that makes the old target wrong?" />
        </div>
      )}
      {c.changeLog.length > 0 && (
        <div className="mt-4">
          <p className="eyebrow">Change history</p>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {c.changeLog.map((l, i) => (
              <li key={i} className="text-[13px] leading-[18px] text-mute">
                <span className="text-faint">{l.date}:</span> {l.from} → {l.to}. “{l.reason}”
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-[14px] text-kill">{error}</p>}
      {api.state.criteria.length > 1 && (
        <button
          type="button"
          onClick={() => {
            const before = api.state;
            api.update((st) => ({ ...st, criteria: st.criteria.filter((x) => x.id !== c.id) }));
            toast('Kill criterion removed', 'warn', { label: 'Undo', run: () => api.update(() => before) });
            onClose();
          }}
          className="mt-4 flex min-h-11 items-center gap-2 text-[14px] font-medium text-kill/80 hover:text-kill"
        >
          <Trash2 size={14} /> Remove this criterion
        </button>
      )}
    </Modal>
  );
}
