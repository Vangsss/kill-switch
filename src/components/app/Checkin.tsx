import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarCheck, Loader2, MessageSquareQuote, Check } from 'lucide-react';
import type { AppApi } from './App';
import type { Checkin as CheckinT, CoachResponse } from '../../lib/types';
import { currentWeek, getVerdict } from '../../lib/verdict';
import { todayISO } from '../../lib/week';
import { uid } from '../../lib/storage';
import { askCoach } from '../../lib/coachClient';
import { theoryForModelTag } from '../../lib/theory';
import { Card, CardHead } from '../ui/Card';
import { Button } from '../ui/Button';
import { Tag, Pill } from '../ui/Tag';
import { EmptyState } from '../ui/EmptyState';
import { SOURCE_LABEL, useTyped } from './CoachCard';
import { SETTLE } from '../ui/status';

const QUESTIONS = [
  { key: 'talkedTo', q: 'Who outside your team did you talk to this week?', ph: '6 students from the law faculty, after class' },
  { key: 'didNotWantToHear', q: 'What did the market say that you did not want to hear?', ph: 'They would not pay for it' },
  { key: 'criterionMoved', q: 'Which kill criterion moved, and how?', ph: 'Sign ups: 2 → 5' },
  { key: 'stopDoing', q: 'What will you stop doing?', ph: 'Polishing screens nobody has used' },
] as const;

type Answers = Record<(typeof QUESTIONS)[number]['key'], string>;

export function Checkin({ api }: { api: AppApi }) {
  const week = currentWeek(api.state);
  const [a, setA] = useState<Answers>({ talkedTo: '', didNotWantToHear: '', criterionMoved: '', stopDoing: '' });
  const [savedId, setSavedId] = useState<string | null>(null);
  const [coach, setCoach] = useState<CoachResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [replied, setReplied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    const filled = Object.values(a).filter((x) => x.trim()).length;
    if (filled < 2) return setError('Answer at least 2 of the 4 questions. Empty answers are answers too, but give it a go.');
    setError(null);
    const id = uid('k');
    const checkin: CheckinT = { id, week, date: todayISO(), ...trimAll(a), coachQuestion: null, coachAnswer: null };
    const noContact = !a.talkedTo.trim();
    api.update((s) => ({
      ...s,
      checkins: [...s.checkins, checkin],
      signals: noContact
        ? [...s.signals, { id: uid('s'), date: todayISO(), week, what: 'No market contact this week', sentiment: 'negative', strength: 1, tag: 'buyer_power', adopter: null, source: 'checkin' }]
        : s.signals,
    }), noContact ? 'Check-in saved. No market contact was logged as a negative signal.' : 'Check-in saved', { kind: 'checkin', id: checkin.id, delta: noContact ? '-1' : undefined });
    setSavedId(id);
    setLoading(true);
    const next = { ...api.state, checkins: [...api.state.checkins, checkin] };
    const res = await askCoach('checkin_question', next, getVerdict(next), checkin);
    setCoach(res);
    setLoading(false);
    api.update((s) => ({ ...s, checkins: s.checkins.map((c) => (c.id === id ? { ...c, coachQuestion: res.message.slice(0, 1500) } : c)) }));
  };

  const saveReply = () => {
    if (!savedId || !reply.trim()) return;
    api.update((s) => ({ ...s, checkins: s.checkins.map((c) => (c.id === savedId ? { ...c, coachAnswer: reply.trim().slice(0, 1500) } : c)) }), 'Answer saved in your check-in');
    setReplied(true);
  };

  const restart = () => {
    setA({ talkedTo: '', didNotWantToHear: '', criterionMoved: '', stopDoing: '' });
    setSavedId(null);
    setCoach(null);
    setReply('');
    setReplied(false);
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div>
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.06em] sm:text-[36px] sm:leading-[44px]">Four honest questions</h1>
        <p className="mt-1 text-[15px] leading-[22px] font-medium tracking-[-0.02em] text-mute">Week {week}. Five minutes, once a week. Then the coach asks one more.</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[1.2fr_1fr] lg:gap-5">
        <Card className="p-5 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            {!savedId ? (
              <motion.form key="form" onSubmit={submit} noValidate className="flex flex-col gap-5" exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}>
                {QUESTIONS.map((x, i) => (
                  <div key={x.key}>
                    <label className="label flex gap-2.5" htmlFor={`q-${x.key}`}>
                      <span className="num grid size-[22px] shrink-0 place-items-center rounded-md bg-raise text-[12px] font-semibold text-mute">{i + 1}</span>
                      {x.q}
                    </label>
                    <textarea id={`q-${x.key}`} className="field min-h-[72px]" placeholder={x.ph} value={a[x.key]} onChange={(e) => setA({ ...a, [x.key]: e.target.value })} />
                    {x.key === 'talkedTo' && <p className="hint mt-1.5">Left empty, it counts as a negative signal: no market contact.</p>}
                  </div>
                ))}
                {error && <p role="alert" className="text-[14px] text-kill">{error}</p>}
                <Button type="submit" variant="primary" size="lg" full icon={<CalendarCheck size={17} />}>Save check-in</Button>
              </motion.form>
            ) : (
              <motion.div key="coach" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: SETTLE }}>
                <CardHead title="The coach follows up" icon={<MessageSquareQuote size={16} />} sub="One sharp question about your answers" />
                <div className="mt-4 min-h-[80px]" aria-live="polite">
                  {loading && <p className="flex items-center gap-2.5 text-[15px] text-mute"><Loader2 size={16} className="animate-spin text-ink" /> Reading your answers…</p>}
                  {coach && <CoachQuestion coach={coach} />}
                </div>
                {coach && !replied && (
                  <div className="mt-4">
                    <label className="label" htmlFor="reply">Your answer</label>
                    <textarea id="reply" className="field min-h-[80px]" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="One honest sentence" />
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <Button variant="primary" onClick={saveReply} disabled={!reply.trim()}>Save answer</Button>
                      <Button variant="ghost" onClick={() => api.go('dashboard')}>Skip, go to dashboard</Button>
                    </div>
                  </div>
                )}
                {replied && (
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <p className="flex items-center gap-2 text-[14px] text-keep"><Check size={16} /> Saved in your week {week} check-in.</p>
                    <div className="flex gap-2 sm:ml-auto">
                      <Button variant="secondary" onClick={() => api.go('dashboard')}>See verdict</Button>
                      <Button variant="ghost" onClick={restart}>New check-in</Button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
        <PastCheckins api={api} />
      </div>
    </div>
  );
}

function CoachQuestion({ coach }: { coach: CoachResponse }) {
  const typed = useTyped(coach.message);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Tag theory={theoryForModelTag(coach.model_tag)} />
        <Pill>{SOURCE_LABEL[coach.source]}</Pill>
      </div>
      <p className="mt-3 text-[17px] font-medium leading-[26px] tracking-[-0.01em]">{typed}</p>
    </div>
  );
}

function PastCheckins({ api }: { api: AppApi }) {
  const list = [...api.state.checkins].reverse();
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Past check-ins" icon={<CalendarCheck size={16} />} sub={`${list.length} so far`} />
      {list.length === 0 ? (
        <EmptyState icon={<CalendarCheck size={18} />} title="No check-ins yet" text="Your first one is on the left. Do it every week, even a bad one." />
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {list.map((c) => (
            <li key={c.id} className="well p-4">
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-semibold">Week {c.week}</p>
                <p className="num text-[12px] text-faint">{c.date}</p>
              </div>
              <dl className="mt-2 flex flex-col gap-1.5 text-[13px] leading-[18px]">
                <Row k="Talked to" v={c.talkedTo || 'Nobody'} warn={!c.talkedTo.trim()} />
                <Row k="Did not want to hear" v={c.didNotWantToHear} />
                <Row k="Criterion moved" v={c.criterionMoved} />
                <Row k="Stop doing" v={c.stopDoing} />
                {c.coachQuestion && <Row k="Coach asked" v={c.coachQuestion} accent />}
                {c.coachAnswer && <Row k="You answered" v={c.coachAnswer} />}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Row({ k, v, warn, accent }: { k: string; v: string; warn?: boolean; accent?: boolean }) {
  if (!v) return null;
  return (
    <div>
      <dt className="text-faint">{k}</dt>
      <dd className={warn ? 'text-kill' : accent ? 'text-ink' : 'text-mute'}>{v}</dd>
    </div>
  );
}

function trimAll(a: Answers): Answers {
  return { talkedTo: a.talkedTo.trim(), didNotWantToHear: a.didNotWantToHear.trim(), criterionMoved: a.criterionMoved.trim(), stopDoing: a.stopDoing.trim() };
}
