import { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, UserRound, Plus, Trash2, AlertTriangle, Check, Power } from 'lucide-react';
import type { KillCriterion, State } from '../../lib/types';
import { checkStrategy } from '../../lib/strategyCheck';
import { STATE_VERSION } from '../../lib/schema';
import { todayISO } from '../../lib/week';
import { uid } from '../../lib/storage';
import { THEORIES } from '../../lib/theory';
import { Button } from '../ui/Button';
import { Tag } from '../ui/Tag';
import { Slider } from '../ui/Slider';
import { Logo } from '../ui/Logo';
import { SETTLE } from '../ui/status';
import { Segmented } from './Segmented';

const STEPS = ['Idea', 'Strategy', 'Kill criteria', 'Passion'];

type Draft = Omit<KillCriterion, 'id' | 'changeLog'>;

export function Setup({ onDone, onLoadExample, onCancel }: { onDone: (s: State) => void; onLoadExample: () => void; onCancel?: () => void }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [policy, setPolicy] = useState('');
  const [actions, setActions] = useState(['', '', '']);
  const [criteria, setCriteria] = useState<KillCriterion[]>([]);
  const [passion, setPassion] = useState(7);
  const [tried, setTried] = useState(false);

  const strat = useMemo(() => checkStrategy(diagnosis, policy, actions), [diagnosis, policy, actions]);
  const ideaOk = name.trim().length >= 2 && desc.trim().length >= 10;
  const canNext = step === 0 ? ideaOk : step === 1 ? strat.ok : step === 2 ? criteria.length >= 2 : true;

  const next = () => {
    setTried(true);
    if (!canNext) return;
    setTried(false);
    if (step === 3) {
      onDone({
        version: STATE_VERSION,
        idea: { id: uid('idea'), name: name.trim(), description: desc.trim(), createdAt: todayISO(), passion, isExample: false },
        strategy: { diagnosis: diagnosis.trim(), guidingPolicy: policy.trim(), actions: actions.map((a) => a.trim()) },
        criteria,
        buildLogs: [],
        signals: [],
        checkins: [],
        updatedAt: new Date().toISOString(),
      });
      return;
    }
    setDir(1);
    setStep((s) => s + 1);
  };
  const back = () => {
    setDir(-1);
    setTried(false);
    setStep((s) => Math.max(0, s - 1));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto flex min-h-dvh w-full max-w-[620px] flex-col px-4 pt-5 pb-8 sm:px-6 sm:pt-10">
        <header className="flex items-center justify-between gap-3">
          <a href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Kill Switch home">
            <Logo size={22} />
          </a>
          <span className="num text-[13px] text-faint">Step {step + 1} of 4</span>
        </header>

        <div className="mt-6" aria-hidden>
          <div className="flex gap-1.5">
            {STEPS.map((s, i) => (
              <div key={s} className="h-1 flex-1 overflow-hidden rounded-full bg-raise">
                <motion.div className="h-full rounded-full bg-accent" initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.32, ease: SETTLE }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[12px] text-faint">
            {STEPS.map((s, i) => <span key={s} className={i === step ? 'text-ink' : ''}>{s}</span>)}
          </div>
        </div>

        <div className="relative mt-8 flex-1">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: 18 * dir }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 * dir, transition: { duration: 0.12 } }}
              transition={{ duration: 0.28, ease: SETTLE }}
            >
              {step === 0 && (
                <section>
                  <h1 className="display text-[36px] sm:text-[44px]">Before you build, decide when you stop.</h1>
                  <p className="mt-3 text-[16px] leading-6 text-mute">Four short steps. Your answers stay in this browser.</p>
                  <div className="mt-7 flex flex-col gap-4">
                    <div>
                      <label className="label" htmlFor="name">Idea name</label>
                      <input id="name" className="field" placeholder="StudyBuddy" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
                      {tried && name.trim().length < 2 && <p role="alert" className="mt-1.5 text-[13px] text-kill">Give your idea a name.</p>}
                    </div>
                    <div>
                      <label className="label" htmlFor="desc">One sentence description</label>
                      <input id="desc" className="field" placeholder="An app that matches students who want to study together" value={desc} maxLength={200} onChange={(e) => setDesc(e.target.value)} />
                      {tried && desc.trim().length < 10 && <p role="alert" className="mt-1.5 text-[13px] text-kill">Say what it is in one sentence.</p>}
                    </div>
                  </div>
                  <div className="well mt-6 flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center">
                    <p className="flex-1 text-[14px] leading-5 text-mute">Just looking? Load a fake founder with four weeks of logs.</p>
                    <Button variant="secondary" icon={<UserRound size={16} />} onClick={onLoadExample}>Load example founder</Button>
                  </div>
                </section>
              )}

              {step === 1 && (
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h1 className="display text-[32px] sm:text-[40px]">Your strategy</h1>
                    <Tag theory={THEORIES.rumelt} />
                  </div>
                  <p className="mt-3 text-[16px] leading-6 text-mute">A goal is not a strategy. Say what is wrong, how you will win, and what you will do in the next 2 weeks.</p>
                  <div className="mt-7 flex flex-col gap-5">
                    <StratField id="diag" label="Diagnosis" sub="What problem, for whom?" value={diagnosis} set={setDiagnosis} ph="Students study alone and lose motivation before exams" check={strat.diagnosis} show={tried || diagnosis.length > 0} />
                    <StratField id="pol" label="Guiding policy" sub="How will you win?" value={policy} set={setPolicy} ph="Match students from the same course in the first week of term" check={strat.policy} show={tried || policy.length > 0} />
                    <fieldset>
                      <legend className="label">3 concrete actions for the next 2 weeks</legend>
                      <div className="flex flex-col gap-2">
                        {actions.map((a, i) => (
                          <div key={i}>
                            <div className="flex items-center gap-2">
                              <span className="num grid size-7 shrink-0 place-items-center rounded-lg bg-raise text-[13px] font-semibold text-mute">{i + 1}</span>
                              <input
                                aria-label={`Action ${i + 1}`}
                                className="field"
                                placeholder={['Build the matching screen', 'Interview 20 students', 'Get 10 sign ups from one course'][i]}
                                value={a}
                                onChange={(e) => setActions(actions.map((x, j) => (j === i ? e.target.value : x)))}
                              />
                            </div>
                            {(tried || a.length > 0) && !strat.actions[i].ok && <p role="alert" className="mt-1.5 ml-9 text-[13px] text-pivot">{strat.actions[i].problem}</p>}
                          </div>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                  {tried && !strat.ok && (
                    <div className="mt-5 flex gap-2.5 rounded-xl border border-pivot/35 bg-pivot/[0.08] p-4">
                      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-pivot" />
                      <div>
                        <p className="text-[15px] font-semibold text-pivot">This is a wish, not a strategy</p>
                        <p className="mt-0.5 text-[14px] leading-5 text-mute">Fix the fields marked above. Every part needs a who or a how.</p>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {step === 2 && <CriteriaStep criteria={criteria} setCriteria={setCriteria} tried={tried} />}

              {step === 3 && (
                <section>
                  <h1 className="display text-[32px] sm:text-[40px]">How much do you love this idea?</h1>
                  <p className="mt-3 text-[16px] leading-6 text-mute">Be honest. Kill Switch puts this number next to your proof, so you can see when love is doing the talking.</p>
                  <div className="card mt-7 p-5">
                    <Slider label="Passion" value={passion} onChange={setPassion} hint="1 = just curious, 10 = I think about it every night" />
                  </div>
                  <div className="well mt-4 p-4">
                    <p className="eyebrow">Your kill criteria</p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {criteria.map((c) => (
                        <li key={c.id} className="flex gap-2 text-[14px] leading-5"><Power size={14} className="mt-0.5 shrink-0 text-kill" />{c.comparison} {c.target} {c.unit} {c.metric}, by week {c.deadlineWeek}</li>
                      ))}
                    </ul>
                    <p className="hint mt-2">After this, changing them needs a written reason.</p>
                  </div>
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="sticky bottom-0 mt-8 flex gap-2 bg-[linear-gradient(transparent,#F7F7F7_30%)] pt-4 pb-2">
          {step > 0 ? <Button variant="secondary" onClick={back} icon={<ArrowLeft size={16} />}>Back</Button> : <Button variant="ghost" onClick={() => (onCancel ? onCancel() : (location.href = '/'))}>Cancel</Button>}
          <Button variant="primary" className="flex-1" onClick={next} aria-disabled={!canNext}>
            {step === 3 ? 'Set my kill switch' : 'Next'} {step === 3 ? <Check size={16} /> : <ArrowRight size={16} />}
          </Button>
        </div>
      </div>
    </MotionConfig>
  );
}

function StratField({ id, label, sub, value, set, ph, check, show }: { id: string; label: string; sub: string; value: string; set: (v: string) => void; ph: string; check: { ok: boolean; problem: string | null }; show: boolean }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label} <span className="font-normal text-faint">· {sub}</span></label>
      <textarea id={id} className="field min-h-[72px]" placeholder={ph} value={value} onChange={(e) => set(e.target.value)} aria-invalid={show && !check.ok} />
      {show && (check.ok ? <p className="mt-1.5 flex items-center gap-1 text-[13px] text-keep"><Check size={13} /> Specific enough</p> : <p role="alert" className="mt-1.5 text-[13px] text-pivot">{check.problem}</p>)}
    </div>
  );
}

function CriteriaStep({ criteria, setCriteria, tried }: { criteria: KillCriterion[]; setCriteria: (c: KillCriterion[]) => void; tried: boolean }) {
  return (
    <section>
      <h1 className="display text-[32px] sm:text-[40px]">Your kill criteria</h1>
      <p className="mt-3 text-[16px] leading-6 text-mute">What result, by which week, would make you stop? Set at least 2, now, while you are still honest.</p>
      <div className="well mt-5 p-4">
        <p className="eyebrow">Example</p>
        <p className="mt-1 text-[14px] leading-5 text-mute">At least <span className="text-ink">5</span> of 20 interviewed students say they would use it, by week <span className="text-ink">2</span>.</p>
      </div>

      <ul className="mt-5 flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {criteria.map((c) => (
            <motion.li key={c.id} layout initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: -10 }} className="card flex items-center gap-3 py-2 pr-2 pl-4">
              <Power size={16} className="shrink-0 text-kill" />
              <p className="flex-1 text-[14px] leading-5">{c.comparison === 'at least' ? 'At least' : 'At most'} <b className="num">{c.target}</b> {c.unit} {c.metric}, by week <b className="num">{c.deadlineWeek}</b></p>
              <button type="button" aria-label="Remove criterion" onClick={() => setCriteria(criteria.filter((x) => x.id !== c.id))} className="grid size-11 place-items-center rounded-lg text-faint hover:bg-black/[0.04] hover:text-kill"><Trash2 size={16} /></button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <div className="card mt-3 p-4 sm:p-5">
        <p className="text-[15px] font-semibold">Add a criterion</p>
        <div className="mt-3"><NewCriterionForm onAdd={(c) => setCriteria([...criteria, c])} /></div>
      </div>
      {tried && criteria.length < 2 && <p role="alert" className="mt-3 text-[14px] text-kill">Add at least 2 kill criteria ({criteria.length} so far).</p>}
    </section>
  );
}

/** One kill criterion, written as a sentence: at least/at most, target, unit, metric, deadline week. */
export function NewCriterionForm({ onAdd, cta = 'Add criterion', defaultWeek = 2 }: { onAdd: (c: KillCriterion) => void; cta?: string; defaultWeek?: number }) {
  const empty: Draft = { metric: '', unit: '', comparison: 'at least', target: 5, deadlineWeek: defaultWeek, current: 0 };
  const [d, setD] = useState<Draft>(empty);
  const [err, setErr] = useState<string | null>(null);
  const add = () => {
    if (d.metric.trim().length < 3) return setErr('Say what you count, for example "say they would use it".');
    if (!Number.isFinite(d.target) || d.target < 0) return setErr('Target must be 0 or more.');
    if (!Number.isInteger(d.deadlineWeek) || d.deadlineWeek < 1 || d.deadlineWeek > 52) return setErr('Deadline must be a week from 1 to 52.');
    setErr(null);
    onAdd({ ...d, metric: d.metric.trim(), unit: d.unit.trim(), id: uid('c'), changeLog: [] });
    setD(empty);
  };
  return (
    <div className="flex flex-col gap-3">
      <Segmented label="Comparison" value={d.comparison} onChange={(v) => setD({ ...d, comparison: v })} options={[{ value: 'at least', label: 'At least' }, { value: 'at most', label: 'At most' }]} />
      <div className="grid grid-cols-[96px_1fr] gap-3">
        <div>
          <label className="label" htmlFor="c-target">Target</label>
          <input id="c-target" className="field num" type="number" min={0} value={d.target} onChange={(e) => setD({ ...d, target: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label" htmlFor="c-unit">Unit</label>
          <input id="c-unit" className="field" placeholder="of 20 interviewed students" value={d.unit} onChange={(e) => setD({ ...d, unit: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-metric">Metric</label>
        <input id="c-metric" className="field" placeholder="say they would use it" value={d.metric} onChange={(e) => setD({ ...d, metric: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="c-week">Deadline week</label>
        <input id="c-week" className="field num" type="number" min={1} max={52} value={d.deadlineWeek} onChange={(e) => setD({ ...d, deadlineWeek: Number(e.target.value) })} />
      </div>
      <p className="hint">Reads as: {d.comparison} {d.target} {d.unit || '…'} {d.metric || '…'}, by week {d.deadlineWeek}.</p>
      {err && <p role="alert" className="text-[13px] text-kill">{err}</p>}
      <Button variant="secondary" icon={<Plus size={16} />} onClick={add}>{cta}</Button>
    </div>
  );
}
