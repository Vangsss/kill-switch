import { useState } from 'react';
import { motion } from 'motion/react';
import { History } from 'lucide-react';
import type { AppApi, LogTab } from './App';
import type { Sentiment } from '../../lib/types';
import { BuildLogForm } from './BuildLogForm';
import { SignalForm } from './SignalForm';
import { Segmented } from './Segmented';
import { Card, CardHead } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { timelineItems, TimelineRow, type Item } from './Dashboard';

export function LogScreen({ api, tab, setTab }: { api: AppApi; tab: LogTab; setTab: (t: LogTab) => void }) {
  const items = timelineItems(api);
  const [editing, setEditing] = useState<Item | null>(null);
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div>
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.06em] sm:text-[36px] sm:leading-[44px]">Log effort and proof</h1>
        <p className="mt-1 text-[15px] leading-[22px] font-medium tracking-[-0.02em] text-mute">Hours you build and what the market says are counted apart. Log both, every week.</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[1.1fr_1fr] lg:gap-5">
        <Card className="p-5 sm:p-6 lg:sticky lg:top-[76px]">
          <Segmented label="What to log" value={tab} onChange={setTab} options={[{ value: 'build', label: 'Build work' }, { value: 'signal', label: 'Market signal' }]} />
          <div className="mt-5">{tab === 'build' ? <BuildLogForm api={api} /> : <SignalForm api={api} />}</div>
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHead title="All logs" icon={<History size={16} />} sub={`${api.state.buildLogs.length} build logs · ${api.state.signals.length} signals · ${api.state.checkins.length} check-ins`} />
          {items.length === 0 ? (
            <EmptyState icon={<History size={18} />} title="No logs yet" text="Your first entry shows up here, newest first. You can edit or delete any of them." />
          ) : (
            <motion.ol className="relative mt-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03 } } }}>
              <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-px bg-line" />
              {items.map((it) => (
                <TimelineRow
                  key={it.id}
                  it={it}
                  onEdit={it.kind === 'checkin' ? undefined : () => setEditing(it)}
                  onDelete={() => api.remove(it.kind, it.id)}
                />
              ))}
            </motion.ol>
          )}
        </Card>
      </div>
      {editing && <EditLog api={api} item={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

/** Edit the text, hours or sentiment of one log. The verdict recalculates on save. */
function EditLog({ api, item, onClose }: { api: AppApi; item: Item; onClose: () => void }) {
  const build = item.kind === 'build' ? api.state.buildLogs.find((x) => x.id === item.id) : undefined;
  const signal = item.kind === 'signal' ? api.state.signals.find((x) => x.id === item.id) : undefined;
  const [what, setWhat] = useState(build?.what ?? signal?.what ?? '');
  const [hours, setHours] = useState(String(build?.hours ?? 1));
  const [sentiment, setSentiment] = useState<Sentiment>(signal?.sentiment ?? 'neutral');
  const h = Number(hours);
  const valid = what.trim().length > 0 && (!build || (Number.isFinite(h) && h > 0 && h <= 200));

  const save = () => {
    if (!valid) return;
    api.update(
      (s) =>
        build
          ? { ...s, buildLogs: s.buildLogs.map((x) => (x.id === build.id ? { ...x, what: what.trim(), hours: h } : x)) }
          : { ...s, signals: s.signals.map((x) => (x.id === item.id ? { ...x, what: what.trim(), sentiment } : x)) },
      'Saved. The verdict is updated.',
    );
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={build ? 'Edit build log' : 'Edit market signal'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={!valid}>Save</Button>
        </>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div>
          <label htmlFor="edit-what" className="label">{build ? 'What you built' : 'What you heard'}</label>
          <textarea id="edit-what" className="field mt-1.5 min-h-[88px] resize-y" maxLength={600} value={what} onChange={(e) => setWhat(e.target.value)} />
        </div>
        {build && (
          <div>
            <label htmlFor="edit-hours" className="label">Hours</label>
            <input id="edit-hours" className="field mt-1.5" type="number" inputMode="decimal" min={0.5} max={200} step={0.5} value={hours} onChange={(e) => setHours(e.target.value)} />
          </div>
        )}
        {signal && (
          <Segmented<Sentiment>
            label="Sentiment"
            value={sentiment}
            onChange={setSentiment}
            colorFor={(v) => (v === 'positive' ? '#16A34A' : v === 'negative' ? '#DC2626' : undefined)}
            options={[{ value: 'positive', label: 'Positive' }, { value: 'neutral', label: 'Neutral' }, { value: 'negative', label: 'Negative' }]}
          />
        )}
      </form>
    </Modal>
  );
}
