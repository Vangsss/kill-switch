import type { AppApi } from './App';
import { useMemo } from 'react';
import { PlanVsReality } from './PlanVsReality';
import { EffortProofBars } from './EffortProofBars';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { ForceMap } from './ForceMap';
import { AdoptionStrip } from './AdoptionStrip';

export function Insights({ api }: { api: AppApi }) {
  const result = useMemo(() => getVerdict(api.state), [api.state]);
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div>
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.06em] sm:text-[36px] sm:leading-[44px]">What the course models see</h1>
        <p className="mt-1 text-[15px] leading-[22px] font-medium tracking-[-0.02em] text-mute">Your logs, read through Mintzberg, Porter, PESTEL and Rogers.</p>
      </div>
      <EffortProofBars state={api.state} result={result} week={currentWeek(api.state)} />
      <PlanVsReality state={api.state} onLog={() => api.go('log', { logTab: 'build' })} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:gap-5">
        <ForceMap state={api.state} />
        <AdoptionStrip state={api.state} />
      </div>
    </div>
  );
}
