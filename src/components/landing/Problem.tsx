import { Heart, EarOff, Hourglass } from 'lucide-react';
import { Reveal, SectionHead } from './Reveal';

const CARDS = [
  { icon: Heart, title: 'You build what you like', text: 'AI tools let you ship a product in a weekend. So you start from what excites you, not from what the market needs.', stat: '9/10', statLabel: 'passion' },
  { icon: EarOff, title: 'You ignore the signals', text: 'The no from an interview, the free competitor, the friends who already use group chats. They feel like noise, so you skip them.', stat: '−7', statLabel: 'proof' },
  { icon: Hourglass, title: 'You keep going too long', text: 'Every hour you put in makes it harder to stop. Weeks later you are polishing a redesign nobody asked for.', stat: '35h', statLabel: 'built' },
];

export default function Problem() {
  return (
    <section className="mx-auto max-w-[1100px] px-4 py-20 sm:px-6 sm:py-28">
      <SectionHead eyebrow="The problem" title={<>Strategy by enthusiasm <span className="text-faint">is still a strategy. A bad one.</span></>} />
      <div className="mt-12 grid gap-3 md:grid-cols-3">
        {CARDS.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.06} className="card flex flex-col p-6">
            <div className="flex items-start justify-between">
              <span className="grid size-10 place-items-center rounded-xl border border-line-2 bg-raise text-mute shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"><c.icon size={18} /></span>
              <span className="text-right">
                <span className="num block text-[26px] font-[620] leading-7 tracking-[-0.04em]" style={{ color: i === 1 ? '#EF4444' : '#F4F4F5' }}>{c.stat}</span>
                <span className="text-[12px] text-faint">{c.statLabel}</span>
              </span>
            </div>
            <h3 className="mt-8 text-[20px] font-[600] tracking-[-0.025em]">{c.title}</h3>
            <p className="mt-2 text-[15px] leading-[23px] text-mute">{c.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
