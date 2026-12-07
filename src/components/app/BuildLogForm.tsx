import { useState } from 'react';
import { Hammer } from 'lucide-react';
import type { AppApi } from './App';
import { todayISO, weekOf } from '../../lib/week';
import { uid } from '../../lib/storage';
import { Button } from '../ui/Button';
import { THEORIES } from '../../lib/theory';
import { Tag } from '../ui/Tag';

export function BuildLogForm({ api, onDone }: { api: AppApi; onDone?: () => void }) {
  const { state } = api;
  const [date, setDate] = useState(todayISO());
  const [what, setWhat] = useState('');
  const [hours, setHours] = useState('');
  const [action, setAction] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: { preventDefault(): void }) => {
    e.preventDefault();
    const h = Number(hours);
    const errs: Record<string, string> = {};
    if (!date) errs.date = 'Pick a date.';
    if (what.trim().length < 3) errs.what = 'Say what you built, in a few words.';
    if (hours.trim() === '' || !Number.isFinite(h) || h <= 0 || h > 24) errs.hours = 'Hours must be more than 0 and at most 24 per entry.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const id = uid('b');
    const hh = Math.round(h * 10) / 10;
    api.update((s) => ({
      ...s,
      buildLogs: [...s.buildLogs, { id, date, week: weekOf(s.idea.createdAt, date), what: what.trim(), hours: hh, relatedAction: action }],
    }), `${hh}h of build work saved`, { kind: 'build', id, delta: `+${hh}h` });
    setWhat('');
    setHours('');
    setAction(null);
    onDone?.();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-[minmax(0,1fr)_112px] gap-3">
        <div>
          <label className="label" htmlFor="b-date">Date</label>
          <input id="b-date" type="date" className="field" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} />
          {errors.date && <p role="alert" className="mt-1.5 text-[13px] text-kill">{errors.date}</p>}
        </div>
        <div>
          <label className="label" htmlFor="b-hours">Hours</label>
          <input id="b-hours" type="number" inputMode="decimal" step="0.5" min="0.5" max="24" className="field num" placeholder="3" value={hours} onChange={(e) => setHours(e.target.value)} aria-invalid={!!errors.hours} />
        </div>
      </div>
      {errors.hours && <p role="alert" className="-mt-2 text-[13px] text-kill">{errors.hours}</p>}
      <div>
        <label className="label" htmlFor="b-what">What I built</label>
        <input id="b-what" className="field" placeholder="Matching screen with course filters" value={what} onChange={(e) => setWhat(e.target.value)} aria-invalid={!!errors.what} />
        {errors.what && <p role="alert" className="mt-1.5 text-[13px] text-kill">{errors.what}</p>}
      </div>
      <fieldset>
        <legend className="label flex w-full items-center justify-between gap-2">
          Part of which planned action? <Tag theory={THEORIES.mintzberg} />
        </legend>
        <div className="flex flex-col gap-2">
          {state.strategy.actions.map((a, i) => (
            <Choice key={i} checked={action === i} onClick={() => setAction(i)} label={a} prefix={String(i + 1)} />
          ))}
          <Choice checked={action === null} onClick={() => setAction(null)} label="Not in the plan (emergent work)" prefix="–" />
        </div>
      </fieldset>
      <Button type="submit" variant="primary" size="lg" icon={<Hammer size={17} />} full>Save build work</Button>
    </form>
  );
}

export function Choice({ checked, onClick, label, prefix, hint }: { checked: boolean; onClick: () => void; label: string; prefix?: string; hint?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${checked ? 'border-accent/70 bg-accent/[0.08]' : 'border-line bg-well hover:border-line-2'}`}
    >
      {prefix && <span className={`num grid size-6 shrink-0 place-items-center rounded-md text-[12px] font-semibold ${checked ? 'bg-accent text-white' : 'bg-raise text-mute'}`}>{prefix}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] leading-5 text-ink">{label}</span>
        {hint && <span className="block text-[12px] leading-4 text-faint">{hint}</span>}
      </span>
    </button>
  );
}
