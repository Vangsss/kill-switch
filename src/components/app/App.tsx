import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Settings as SettingsIcon } from 'lucide-react';
import type { State } from '../../lib/types';
import { loadState, saveState, clearState } from '../../lib/storage';
import { makeExample } from '../../lib/example';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { ToastProvider, useToast } from '../ui/Toast';
import { BottomNav, SideNav } from '../ui/BottomNav';
import { Logo } from '../ui/Logo';
import { SETTLE } from '../ui/status';
import { Setup } from './Setup';
import { Dashboard } from './Dashboard';
import { LogScreen } from './LogScreen';
import { Checkin } from './Checkin';
import { Insights } from './Insights';
import { ConnectClaude } from './ConnectClaude';
import { Settings } from './Settings';

export type Screen = 'dashboard' | 'log' | 'checkin' | 'insights' | 'claude' | 'settings';
const SCREENS: Screen[] = ['dashboard', 'log', 'checkin', 'insights', 'claude', 'settings'];
export type LogTab = 'build' | 'signal';

/** Shared actions every screen gets. */
export interface AppApi {
  state: State;
  update: (fn: (s: State) => State, toast?: string) => void;
  go: (s: Screen, opts?: { logTab?: LogTab; coach?: boolean }) => void;
  loadExample: () => void;
  replace: (s: State, toast?: string) => void;
  reset: () => void;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </MotionConfig>
  );
}

function readHash(): Screen {
  const h = (typeof location !== 'undefined' ? location.hash.slice(1) : '') as Screen;
  return SCREENS.includes(h) ? h : 'dashboard';
}

function Shell() {
  const toast = useToast();
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State | null>(null);
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [logTab, setLogTab] = useState<LogTab>('build');
  const [coachOpen, setCoachOpen] = useState(false);

  // Load once: ?example=1 loads the example founder, otherwise the saved state.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('example') === '1') {
      setState(saveState(makeExample()));
      history.replaceState(null, '', '/app#dashboard');
      toast('Example founder loaded');
    } else {
      const { state: s, error } = loadState();
      if (error) toast(error, 'warn');
      setState(s);
    }
    setScreen(readHash());
    setReady(true);
    const onHash = () => setScreen(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [toast]);

  const go = useCallback<AppApi['go']>((s, opts) => {
    if (opts?.logTab) setLogTab(opts.logTab);
    setCoachOpen(!!opts?.coach);
    if (location.hash !== `#${s}`) location.hash = s;
    setScreen(s);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const update = useCallback<AppApi['update']>((fn, msg) => {
    setState((prev) => (prev ? saveState(fn(prev)) : prev));
    if (msg) toast(msg);
  }, [toast]);

  const replace = useCallback<AppApi['replace']>((s, msg) => {
    setState(saveState(s));
    if (msg) toast(msg);
  }, [toast]);

  const loadExample = useCallback(() => {
    setState(saveState(makeExample()));
    toast('Example founder loaded');
    go('dashboard');
  }, [toast, go]);

  const reset = useCallback(() => {
    clearState();
    setState(null);
    toast('All data cleared');
    history.replaceState(null, '', '/app');
  }, [toast]);

  if (!ready) return <div className="min-h-dvh" />;

  if (!state) {
    return (
      <Setup
        onLoadExample={loadExample}
        onDone={(s) => {
          setState(saveState(s));
          toast('Saved. Your kill criteria are set.');
          go('dashboard');
        }}
      />
    );
  }

  const api: AppApi = { state, update, go, loadExample, replace, reset };
  return (
    <div className="flex min-h-dvh">
      <SideNav screen={screen} go={go} ideaName={state.idea.name} isExample={state.idea.isExample} />
      <div className="min-w-0 flex-1">
        <TopBar state={state} go={go} />
        <main className="mx-auto w-full max-w-[1100px] px-4 pt-4 pb-[112px] sm:px-6 lg:px-10 lg:pt-8 lg:pb-16">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={screen}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10, transition: { duration: 0.12 } }}
              transition={{ duration: 0.28, ease: SETTLE }}
            >
              {screen === 'dashboard' && <Dashboard api={api} coachOpen={coachOpen} setCoachOpen={setCoachOpen} />}
              {screen === 'log' && <LogScreen api={api} tab={logTab} setTab={setLogTab} />}
              {screen === 'checkin' && <Checkin api={api} />}
              {screen === 'insights' && <Insights api={api} />}
              {screen === 'claude' && <ConnectClaude api={api} />}
              {screen === 'settings' && <Settings api={api} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <BottomNav screen={screen} go={go} />
    </div>
  );
}

/** Phone header: logo, idea, week, settings. On desktop: a slim status strip. */
function TopBar({ state, go }: { state: State; go: AppApi['go'] }) {
  const week = currentWeek(state);
  const v = useMemo(() => getVerdict(state), [state]);
  const dot = v.verdict === 'KILL' ? '#DC2626' : v.verdict === 'PIVOT' ? '#D97706' : '#16A34A';
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[60px] max-w-[1100px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <a href="/" className="-m-2 grid min-h-11 min-w-11 place-items-center lg:hidden" aria-label="Kill Switch home"><Logo size={28} /></a>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold leading-5 tracking-[-0.02em]">{state.idea.name}</p>
          <p className="flex items-center gap-1.5 text-[12px] leading-4 text-faint">
            <span className="size-1.5 rounded-full" style={{ background: dot }} />
            Week {week}
            {state.idea.isExample && <span className="text-pivot">· Example data</span>}
          </p>
        </div>
        <button type="button" onClick={() => go('settings')} aria-label="Settings" className="grid size-11 place-items-center rounded-xl text-mute hover:bg-black/[0.04] hover:text-ink lg:hidden">
          <SettingsIcon size={19} />
        </button>
      </div>
    </header>
  );
}
