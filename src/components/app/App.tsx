import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CircleHelp, Settings as SettingsIcon } from 'lucide-react';
import type { State } from '../../lib/types';
import { loadState, saveState, clearState } from '../../lib/storage';
import { makeExample } from '../../lib/example';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { ToastProvider, useToast } from '../ui/Toast';
import { BottomNav, SideNav } from '../ui/BottomNav';
import { Mark } from '../ui/Logo';
import { Modal } from '../ui/Modal';
import { Explainer } from '../shared/Explainer';
import { VERDICT_META } from '../ui/status';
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
  /** Delete one log, with an Undo toast. */
  remove: (kind: 'build' | 'signal' | 'checkin', id: string) => void;
  /** Open the "How it works" guide. */
  help: () => void;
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
  const [guide, setGuide] = useState(false);
  const stateRef = useRef<State | null>(null);
  stateRef.current = state;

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

  const remove = useCallback<AppApi['remove']>((kind, id) => {
    const before = stateRef.current;
    if (!before) return;
    const next: State =
      kind === 'build' ? { ...before, buildLogs: before.buildLogs.filter((x) => x.id !== id) }
      : kind === 'signal' ? { ...before, signals: before.signals.filter((x) => x.id !== id) }
      : { ...before, checkins: before.checkins.filter((x) => x.id !== id) };
    setState(saveState(next));
    toast(kind === 'build' ? 'Build log deleted' : kind === 'signal' ? 'Signal deleted' : 'Check-in deleted', 'ok', {
      label: 'Undo',
      run: () => setState(saveState(before)),
    });
  }, [toast]);

  const help = useCallback(() => setGuide(true), []);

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

  const api: AppApi = { state, update, go, loadExample, replace, reset, remove, help };
  return (
    <div className="flex min-h-dvh">
      <SideNav screen={screen} go={go} ideaName={state.idea.name} isExample={state.idea.isExample} />
      <div className="min-w-0 flex-1">
        <TopBar state={state} go={go} onHelp={help} />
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
      <Modal open={guide} onClose={() => setGuide(false)} title="How Kill Switch works">
        <p className="-mt-1 mb-2 text-[15px] leading-[22px] text-mute">Three steps, about two minutes a week. The verdict comes from fixed rules, never from the AI.</p>
        <Explainer compact />
      </Modal>
    </div>
  );
}

/** Sticky header: idea, week and live verdict; the guide and settings one tap away. */
function TopBar({ state, go, onHelp }: { state: State; go: AppApi['go']; onHelp: () => void }) {
  const week = currentWeek(state);
  const v = useMemo(() => getVerdict(state), [state]);
  const m = VERDICT_META[v.verdict];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[60px] max-w-[1100px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <a href="/" className="-m-2 grid min-h-11 min-w-11 place-items-center lg:hidden" aria-label="Kill Switch home"><Mark size={24} /></a>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] leading-5 font-semibold tracking-[-0.03em]">{state.idea.name}</p>
          <p className="flex items-center gap-1.5 text-[12px] leading-4 font-medium text-faint">
            Week {week}
            {state.idea.isExample && <span className="text-clay">· Example data</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => go('dashboard')}
          className="hidden min-h-9 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold tracking-[0.02em] sm:inline-flex"
          style={{ color: m.color, background: m.soft }}
          aria-label={`Current verdict: ${m.label}`}
        >
          <span className="size-1.5 rounded-full" style={{ background: m.color }} />
          {m.label}
        </button>
        <button type="button" onClick={onHelp} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-[14px] font-medium text-mute hover:bg-black/[0.04] hover:text-ink" aria-label="How it works">
          <CircleHelp size={18} />
          <span className="hidden sm:inline">How it works</span>
        </button>
        <button type="button" onClick={() => go('settings')} aria-label="Settings" className="grid size-11 place-items-center rounded-xl text-mute hover:bg-black/[0.04] hover:text-ink lg:hidden">
          <SettingsIcon size={19} />
        </button>
      </div>
    </header>
  );
}
