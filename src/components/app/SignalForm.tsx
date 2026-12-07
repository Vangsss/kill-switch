import { useState } from 'react';
import { Radio } from 'lucide-react';
import type { AppApi } from './App';
import type { Adopter, Sentiment, Tag as TagT } from '../../lib/types';
import { TAGS, ADOPTERS } from '../../lib/schema';
import { TAG_INFO, ADOPTER_INFO, THEORIES } from '../../lib/theory';
import { todayISO, weekOf } from '../../lib/week';
import { uid } from '../../lib/storage';
import { Button } from '../ui/Button';
import { Tag } from '../ui/Tag';
import { Segmented } from './Segmented';
import { Choice } from './BuildLogForm';

export function SignalForm({ api, onDone }: { api: AppApi; onDone?: () => void }) {
  const [date, setDate] = useState(todayISO());
  const [what, setWhat] = useState('');
  const [sentiment, setSentiment] = useState<Sentiment>('negative');
  const [strength, setStrength] = useState<1 | 2 | 3>(2);
  const [tag, setTag] = useState<TagT | null>(null);
  const [person, setPerson] = useState(false);
  const [adopter, setAdopter] = useState<Adopter | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: { preventDefault(): void }) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (what.trim().length < 3) errs.what = 'Say what happened, in a few words.';
    if (!tag) errs.tag = 'Pick the force or factor this belongs to.';
    if (person && !adopter) errs.adopter = 'Pick which adopter group this person is in.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const id = uid('s');
    const d = strength * (sentiment === 'positive' ? 1 : sentiment === 'negative' ? -1 : 0);
    api.update((s) => ({
      ...s,
      signals: [...s.signals, { id, date, week: weekOf(s.idea.createdAt, date), what: what.trim(), sentiment, strength, tag: tag!, adopter: person ? adopter : null, source: 'app' }],
    }), 'Market signal saved', { kind: 'signal', id, delta: d > 0 ? `+${d}` : d < 0 ? `${d}` : '±0' });
    setWhat('');
    setTag(null);
    setPerson(false);
    setAdopter(null);
    onDone?.();
  };

  const groups = ['Five Forces', 'PESTEL'] as const;
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="s-date">Date</label>
        <input id="s-date" type="date" className="field" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="s-what">What happened</label>
        <textarea id="s-what" className="field min-h-[76px]" placeholder="4 of 10 people I interviewed said no" value={what} onChange={(e) => setWhat(e.target.value)} aria-invalid={!!errors.what} />
        {errors.what && <p role="alert" className="mt-1.5 text-[13px] text-kill">{errors.what}</p>}
      </div>
      <div>
        <p className="label">Sentiment</p>
        <Segmented
          label="Sentiment"
          value={sentiment}
          onChange={setSentiment}
          colorFor={(v) => (v === 'positive' ? '#16A34A' : v === 'negative' ? '#DC2626' : '#8F8F8F')}
          options={[{ value: 'positive', label: 'Positive' }, { value: 'neutral', label: 'Neutral' }, { value: 'negative', label: 'Negative' }]}
        />
      </div>
      <div>
        <p className="label">Strength</p>
        <Segmented label="Strength" value={strength} onChange={setStrength} options={[{ value: 1, label: '1 Weak' }, { value: 2, label: '2 Clear' }, { value: 3, label: '3 Strong' }]} />
      </div>

      <fieldset>
        <legend className="label flex w-full items-center justify-between gap-2">Which force or factor? <Tag theory={THEORIES.forces} /></legend>
        {groups.map((g) => (
          <div key={g} className="mt-2 first:mt-0">
            <p className="eyebrow mb-1.5">{g}</p>
            <div role="radiogroup" aria-label={g} className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {TAGS.filter((t) => TAG_INFO[t].group === g).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={tag === t}
                  onClick={() => setTag(t)}
                  className={`min-h-[56px] rounded-xl border px-3 py-2 text-left transition-colors ${tag === t ? 'border-accent/70 bg-accent/[0.08]' : 'border-line bg-well hover:border-line-2'}`}
                >
                  <span className="block text-[14px] font-medium leading-5">{TAG_INFO[t].label}</span>
                  <span className="block text-[12px] leading-4 text-faint">{TAG_INFO[t].hint}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {errors.tag && <p role="alert" className="mt-1.5 text-[13px] text-kill">{errors.tag}</p>}
      </fieldset>

      <div className="well flex items-center justify-between gap-3 p-3.5">
        <label htmlFor="s-person" className="text-[14px] font-medium">Came from a person</label>
        <button
          id="s-person"
          type="button"
          role="switch"
          aria-checked={person}
          onClick={() => setPerson((p) => !p)}
          className={`relative h-[30px] w-[52px] shrink-0 rounded-full border transition-colors ${person ? 'border-accent bg-accent' : 'border-line-2 bg-raise'}`}
        >
          <span className={`absolute top-[3px] size-[22px] rounded-full bg-white shadow transition-[left] duration-200 ${person ? 'left-[26px]' : 'left-[3px]'}`} />
        </button>
      </div>
      {person && (
        <fieldset>
          <legend className="label flex w-full items-center justify-between gap-2">Which adopter group? <Tag theory={THEORIES.rogers} /></legend>
          <div role="radiogroup" className="flex flex-col gap-1.5">
            {ADOPTERS.map((a, i) => (
              <Choice key={a} checked={adopter === a} onClick={() => setAdopter(a)} prefix={String(i + 1)} label={ADOPTER_INFO[a].label} hint={ADOPTER_INFO[a].hint} />
            ))}
          </div>
          {errors.adopter && <p role="alert" className="mt-1.5 text-[13px] text-kill">{errors.adopter}</p>}
        </fieldset>
      )}
      <Button type="submit" variant="primary" size="lg" icon={<Radio size={17} />} full>Save market signal</Button>
    </form>
  );
}
