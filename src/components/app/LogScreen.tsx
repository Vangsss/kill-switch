import { History } from 'lucide-react';
import type { AppApi, LogTab } from './App';
import { BuildLogForm } from './BuildLogForm';
import { SignalForm } from './SignalForm';
import { Segmented } from './Segmented';
import { Card, CardHead } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { timelineItems, TimelineRow } from './Dashboard';
import { motion } from 'motion/react';

export function LogScreen({ api, tab, setTab }: { api: AppApi; tab: LogTab; setTab: (t: LogTab) => void }) {
  const items = timelineItems(api);
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div>
        <p className="eyebrow">Log</p>
        <h1 className="mt-1 text-[26px] font-semibold leading-8 tracking-[-0.035em] sm:text-[32px] sm:leading-10">Effort and proof</h1>
        <p className="mt-1 text-[15px] leading-[22px] text-mute">Log what you build, and what the market tells you. Both, every week.</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[1.1fr_1fr] lg:gap-5">
        <Card className="p-5 sm:p-6">
          <Segmented label="What to log" value={tab} onChange={setTab} options={[{ value: 'build', label: 'Build work' }, { value: 'signal', label: 'Market signal' }]} />
          <div className="mt-5">{tab === 'build' ? <BuildLogForm api={api} /> : <SignalForm api={api} />}</div>
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHead title="All logs" icon={<History size={16} />} sub={`${api.state.buildLogs.length} build logs · ${api.state.signals.length} signals`} />
          {items.length === 0 ? (
            <EmptyState icon={<History size={18} />} title="No logs yet" text="Your first entry shows up here, newest first." />
          ) : (
            <motion.ol className="relative mt-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03 } } }}>
              <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-px bg-line" />
              {items.map((it) => <TimelineRow key={it.id} it={it} />)}
            </motion.ol>
          )}
        </Card>
      </div>
    </div>
  );
}
