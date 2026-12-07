import { motion } from 'motion/react';
import { ChevronsUpDown, LayoutGrid, Plus, CalendarCheck, ChartNoAxesColumn, Sparkle, Settings as SettingsIcon } from 'lucide-react';
import type { Screen } from '../app/App';
import { Logo } from './Logo';

export const NAV: { id: Screen; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'log', label: 'Log', icon: Plus },
  { id: 'checkin', label: 'Check-in', icon: CalendarCheck },
  { id: 'insights', label: 'Insights', icon: ChartNoAxesColumn },
  { id: 'claude', label: 'Claude', icon: Sparkle },
];

/** Fixed bottom navigation on phones. Log is the raised centre action. */
export function BottomNav({ screen, go }: { screen: Screen; go: (s: Screen) => void }) {
  return (
    <nav aria-label="App" className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/88 backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <ul className="mx-auto grid max-w-[560px] grid-cols-5">
        {NAV.map((n) => {
          const active = screen === n.id;
          const Icon = n.icon;
          if (n.id === 'log') {
            return (
              <li key={n.id} className="grid place-items-center">
                <motion.button
                  type="button"
                  onClick={() => go(n.id)}
                  aria-current={active ? 'page' : undefined}
                  aria-label="Log"
                  whileTap={{ scale: 0.92 }}
                  className="flex h-[64px] w-full flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink"
                >
                  <span className={`grid size-9 place-items-center rounded-full transition-colors ${active ? 'bg-clay text-white' : 'bg-[#171717] text-white'}`}>
                    <Plus size={20} strokeWidth={2.4} />
                  </span>
                  <span className="sr-only">Log</span>
                </motion.button>
              </li>
            );
          }
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => go(n.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-[64px] w-full flex-col items-center justify-center gap-1 text-[11px] font-medium tracking-[-0.01em] transition-colors ${active ? 'text-ink' : 'text-faint hover:text-mute'}`}
              >
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} className="relative" />
                <span className="relative">{n.label}</span>
                {active && <motion.span layoutId="nav-dot" className="absolute bottom-1.5 size-1 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The same items in a side bar on desktop. */
export function SideNav({ screen, go, ideaName, isExample, onIdeas, count }: { screen: Screen; go: (s: Screen) => void; ideaName: string; isExample: boolean; onIdeas: () => void; count: number }) {
  const items = [...NAV, { id: 'settings' as Screen, label: 'Settings', icon: SettingsIcon }];
  return (
    <aside className="sticky top-0 hidden h-dvh w-[236px] shrink-0 flex-col border-r border-line bg-white px-3 py-5 lg:flex">
      <a href="/" className="mb-5 flex min-h-11 items-center px-2.5" aria-label="Kill Switch home">
        <Logo size={22} />
      </a>
      <button type="button" onClick={onIdeas} className="group mb-4 flex w-full items-center gap-2 rounded-[14px] border border-line bg-well px-3 py-2.5 text-left transition-colors hover:border-line-2">
        <span className="min-w-0 flex-1">
          <span className="eyebrow block">{count > 1 ? `Your ideas · ${count}` : 'Your idea'}</span>
          <span className="block truncate text-[15px] font-semibold tracking-[-0.03em]">{ideaName}</span>
          {isExample ? <span className="mt-0.5 block text-[12px] font-medium text-clay">Example data</span> : <span className="mt-0.5 block text-[12px] font-medium text-faint group-hover:text-mute">Switch or start new</span>}
        </span>
        <ChevronsUpDown size={15} className="shrink-0 text-faint" />
      </button>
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
                className={`relative flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-[15px] font-medium tracking-[-0.025em] transition-colors ${active ? 'text-ink' : 'text-mute hover:bg-black/[0.03] hover:text-ink'}`}
              >
                {active && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-[12px] bg-[#f2f2f2]" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} className="relative" />
                <span className="relative">{n.id === 'log' ? 'Log work or signal' : n.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto rounded-[14px] border border-line p-3">
        <p className="text-[13px] font-semibold tracking-[-0.02em]">Private by default</p>
        <p className="mt-0.5 text-[12px] leading-4 text-faint">No account. Your data stays in this browser.</p>
      </div>
    </aside>
  );
}
