import type { AppApi } from './App';
import { PlanVsReality } from './PlanVsReality';
import { ForceMap } from './ForceMap';
import { AdoptionStrip } from './AdoptionStrip';

export function Insights({ api }: { api: AppApi }) {
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div>
        <p className="eyebrow">Insights</p>
        <h1 className="mt-1 text-[26px] font-semibold leading-8 tracking-[-0.035em] sm:text-[32px] sm:leading-10">What the course models see</h1>
        <p className="mt-1 text-[15px] leading-[22px] text-mute">Your logs, read through Mintzberg, Porter, PESTEL and Rogers.</p>
      </div>
      <PlanVsReality state={api.state} onLog={() => api.go('log', { logTab: 'build' })} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[1.4fr_1fr] lg:gap-5">
        <ForceMap state={api.state} />
        <AdoptionStrip state={api.state} />
      </div>
    </div>
  );
}
