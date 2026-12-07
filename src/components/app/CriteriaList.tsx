import { useState } from 'react';
import { motion } from 'motion/react';
import { Crosshair, Lock, Pencil, ChevronRight } from 'lucide-react';
import type { KillCriterion, VerdictResult } from '../../lib/types';
import { criterionSentence, isMet } from '../../lib/verdict';
import { todayISO } from '../../lib/week';
import type { AppApi } from './App';
import { Card, CardHead } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { CRITERION_META, SETTLE } from '../ui/status';

/** Kill criteria with status and current value. Tap to update the value. Targets are locked behind a typed reason. */
export function CriteriaList({ api, result, week }: { api: AppApi; result: VerdictResult; week: number }) {
  const { state } = api;
  const [editing, setEditing] = useState<KillCriterion | null>(null);
  const changes = state.criteria.reduce((n, c) => n + c.changeLog.length, 0);

  return (
    <Card className="p-5 sm:p-6">
      <CardHead
        title="Kill criteria"
        icon={<Crosshair size={16} />}
        sub="Set before you built. Tap one to update it."
        right={
          changes > 0 ? (
            <span className="shrink-0 rounded-full bg-pivot/12 px-2.5 py-1 text-[12px] font-medium text-pivot">
              Criteria changed {changes} {changes === 1 ? 'time' : 'times'}
            </span>
          ) : (
            <span className="flex shrink-0 items-center gap-1 text-[12px] text-faint"><Lock size={12} /> Locked</span>
          )
        }
      />
      <motion.ul
        className="mt-4 flex flex-col gap-2"
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      >
        {state.criteria.map((c) => {
          const status = result.criteriaStatus.find((s) => s.id === c.id)?.status ?? 'on_track';
          const meta = CRITERION_META[status];
          const pct = c.comparison === 'at least' ? Math.min(1, c.current / Math.max(c.target, 1)) : Math.min(1, c.target / Math.max(c.current, 1));
          return (
            <motion.li key={c.id} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: SETTLE } } }}>
              <button
                type="button"
                onClick={() => setEditing(c)}
                className="well group flex w-full items-center gap-4 p-4 text-left transition-colors hover:border-line-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full px-2 py-0.5 text-[12px] font-medium" style={{ color: meta.color, background: meta.soft }}>{meta.label}</span>
                    <span className="text-[12px] text-faint">Deadline week {c.deadlineWeek}{week > c.deadlineWeek ? ' · passed' : week >= c.deadlineWeek - 1 ? ' · close' : ''}</span>
                  </div>
                  <p className="mt-2 text-[15px] leading-[21px]">
                    {c.comparison === 'at least' ? 'At least' : 'At most'} <span className="num font-semibold">{c.target}</span> {c.unit} {c.metric}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-raise">
                      <motion.div
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{ background: meta.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct * 100}%` }}
                        transition={{ duration: 0.38, ease: SETTLE, delay: 0.1 }}
                      />
                    </div>
                    <span className="num shrink-0 text-[13px] font-medium text-mute">
                      <span className="text-ink">{c.current}</span> / {c.target}
                    </span>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-faint transition-colors group-hover:text-mute" />
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
      {editing && <CriterionEditor api={api} c={editing} onClose={() => setEditing(null)} />}
    </Card>
  );
}

function CriterionEditor({ api, c, onClose }: { api: AppApi; c: KillCriterion; onClose: () => void }) {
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
    }), moved ? 'Criterion changed. The change is on record.' : 'Value updated');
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
    </Modal>
  );
}
