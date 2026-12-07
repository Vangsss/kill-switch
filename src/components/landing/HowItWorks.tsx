import { Power, Hammer, Radio, Gavel } from 'lucide-react';
import { Reveal, SectionHead } from './Reveal';

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-8 border-y border-line bg-[#0c0c0e]">
      <div className="mx-auto max-w-[1100px] px-4 py-20 sm:px-6 sm:py-28">
        <SectionHead eyebrow="How it works" title={<>Three steps. <span className="text-faint">One honest answer.</span></>} />
        <div className="mt-12 grid gap-3 lg:grid-cols-3">
          <Reveal className="card p-6">
            <Num n={1} />
            <h3 className="mt-5 text-[20px] font-[600] tracking-[-0.025em]">Set kill criteria before you build</h3>
            <p className="mt-2 text-[15px] leading-[23px] text-mute">Decide now, while you are still honest, what result by which week would make you stop.</p>
            <div className="well mt-6 flex items-center gap-3 p-3.5">
              <Power size={16} className="shrink-0 text-kill" />
              <p className="text-[13px] leading-[18px]">At least <b className="num">5</b> of 20 interviewed students say they would use it, by week <b className="num">2</b></p>
            </div>
          </Reveal>
          <Reveal delay={0.06} className="card p-6">
            <Num n={2} />
            <h3 className="mt-5 text-[20px] font-[600] tracking-[-0.025em]">Log what you build and what the market says</h3>
            <p className="mt-2 text-[15px] leading-[23px] text-mute">Hours go in as effort. Interviews, sign ups and competitors go in as proof, tagged by force.</p>
            <ul className="mt-6 flex flex-col gap-1.5">
              <li className="well flex items-center gap-3 p-3"><Hammer size={14} className="text-ink" /><span className="flex-1 text-[13px]">Redesign, not planned</span><span className="num text-[13px] text-mute">7h</span></li>
              <li className="well flex items-center gap-3 p-3"><Radio size={14} className="text-kill" /><span className="flex-1 text-[13px]">Free rival in the uni app</span><span className="num text-[13px] text-kill">−3</span></li>
            </ul>
          </Reveal>
          <Reveal delay={0.12} className="card p-6">
            <Num n={3} />
            <h3 className="mt-5 text-[20px] font-[600] tracking-[-0.025em]">Get an honest verdict</h3>
            <p className="mt-2 text-[15px] leading-[23px] text-mute">Kill Switch compares effort with proof and says keep going, pivot or kill, with the reasons.</p>
            <div className="mt-6 grid grid-cols-3 gap-1.5 text-center text-[12px] font-semibold">
              <span className="rounded-lg bg-keep/12 py-2.5 text-keep">KEEP GOING</span>
              <span className="rounded-lg bg-pivot/12 py-2.5 text-pivot">PIVOT</span>
              <span className="flex items-center justify-center gap-1 rounded-lg bg-kill/15 py-2.5 text-kill ring-1 ring-kill/40"><Gavel size={12} />KILL</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Num({ n }: { n: number }) {
  return <span className="num grid size-9 place-items-center rounded-xl bg-accent/15 text-[15px] font-semibold text-accent-ink">{n}</span>;
}
