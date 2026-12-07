import { Compass, GitFork, Grid3x3, Users } from 'lucide-react';
import { THEORY_LIST } from '../../lib/theory';
import { Tag } from '../ui/Tag';
import { Reveal, SectionHead } from './Reveal';

const ICONS = { rumelt: Compass, mintzberg: GitFork, forces: Grid3x3, rogers: Users };

export default function Theories() {
  return (
    <section id="theory" className="mx-auto max-w-[1100px] scroll-mt-8 px-4 py-20 sm:px-6 sm:py-28">
      <SectionHead eyebrow="The theory inside the app" title={<>Four course models, <span className="text-faint">each doing real work.</span></>} sub="Not a reading list. Every model changes what you can enter, what you see, or the verdict you get." />
      <div className="mt-12 grid gap-3 sm:grid-cols-2">
        {THEORY_LIST.map((t, i) => {
          const Icon = ICONS[t.id];
          return (
            <Reveal key={t.id} delay={(i % 2) * 0.06} className="card flex gap-5 p-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line-2 bg-raise text-accent-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"><Icon size={19} /></span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[19px] font-[600] tracking-[-0.025em]">{t.name}</h3>
                  <Tag theory={t} />
                </div>
                <p className="mt-0.5 text-[13px] text-faint">{t.short}</p>
                <p className="mt-3 text-[15px] leading-[23px] text-mute">{t.inApp}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
