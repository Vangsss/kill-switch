import { motion } from 'motion/react';
import { LayoutDashboard, PenLine, CalendarCheck, Radar, Bot, Settings as SettingsIcon } from 'lucide-react';
import type { Screen } from '../app/App';
import { Logo } from './Logo';

export const NAV: { id: Screen; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'log', label: 'Log', icon: PenLine },
  { id: 'checkin', label: 'Check-in', icon: CalendarCheck },
  { id: 'insights', label: 'Insights', icon: Radar },
  { id: 'claude', label: 'Claude', icon: Bot },
];

/** Fixed bottom navigation on phones. */
export function BottomNav({ screen, go }: { screen: Screen; go: (s: Screen) => void }) {
  return (
    <nav aria-label="App" className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-line bg-[#0c0c0e]/92 backdrop-blur-xl lg:hidden">
      <ul className="mx-auto grid max-w-[560px] grid-cols-5">
        {NAV.map((n) => {
          const active = screen === n.id;
          const Icon = n.icon;
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => go(n.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-[64px] w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${active ? 'text-ink' : 'text-faint hover:text-mute'}`}
              >
                {active && (
                  <motion.span layoutId="nav-pill" className="absolute top-1.5 h-[30px] w-[52px] rounded-full bg-white/[0.07]" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
                )}
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} className="relative" />
                <span className="relative">{n.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The same items in a side bar on desktop. */
export function SideNav({ screen, go, ideaName, isExample }: { screen: Screen; go: (s: Screen) => void; ideaName: string; isExample: boolean }) {
  const items = [...NAV, { id: 'settings' as Screen, label: 'Settings', icon: SettingsIcon }];
  return (
    <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col border-r border-line px-3 py-5 lg:flex">
      <a href="/" className="mb-4 flex min-h-11 items-center gap-2.5 px-2.5" aria-label="Kill Switch home">
        <Logo size={26} />
        <span className="text-[16px] font-[620] tracking-[-0.03em]">Kill Switch</span>
      </a>
      <div className="well mb-4 px-3 py-2.5">
        <p className="eyebrow">Idea</p>
        <p className="truncate text-[14px] font-medium">{ideaName}</p>
        {isExample && <p className="mt-0.5 text-[12px] text-pivot">Example data</p>}
      </div>
      <ul className="flex flex-col gap-0.5">
        {items.map((n) => {
          const active = screen === n.id;
          const Icon = n.icon;
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => go(n.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors ${active ? 'text-ink' : 'text-faint hover:bg-white/[0.03] hover:text-mute'}`}
              >
                {active && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-xl bg-white/[0.06]" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <Icon size={18} strokeWidth={active ? 2.1 : 1.8} className="relative" />
                <span className="relative">{n.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-auto px-2.5 text-[12px] leading-4 text-faint">Data stays in this browser.</p>
    </aside>
  );
}
