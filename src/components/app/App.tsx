import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CircleHelp, Settings as SettingsIcon, ChevronDown, Plus, Check, Trash2, UserRound } from 'lucide-react';
import type { State } from '../../lib/types';
import { loadState, saveState, clearState, loadShelf, saveShelf } from '../../lib/storage';
import { makeExample } from '../../lib/example';
import { getVerdict, currentWeek } from '../../lib/verdict';
import { ToastProvider, useToast } from '../ui/Toast';
import { BottomNav, SideNav } from '../ui/BottomNav';
import { Mark } from '../ui/Logo';
import { Modal } from '../ui/Modal';
import { Explainer } from '../shared/Explainer';
import { VERDICT_META, SETTLE } from '../ui/status';
import { Button } from '../ui/Button';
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

/** What just changed, so screens can animate it (a "+3h" chip, a highlighted row). */
export type Fx = { kind: 'build' | 'signal' | 'checkin' | 'criterion'; id?: string; delta?: string; at: number };

/** Shared actions every screen gets. */
export interface AppApi {
  state: State;
  update: (fn: (s: State) => State, toast?: string, fx?: Omit<Fx, 'at'>) => void;
  /** The last change, for feedback animations. */
  fx: Fx | null;
  /** Other ideas, not open right now. */
  ideas: State[];
  newIdea: () => void;
  openIdeas: () => void;
  /** Delete the open idea; opens the next one, or setup if none is left. */
  deleteCurrent: () => void;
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
  const [ideas, setIdeas] = useState<State[]>([]);
  const [creating, setCreating] = useState(false);
  const [switcher, setSwitcher] = useState(false);
  const [fx, setFx] = useState<Fx | null>(null);
  const stateRef = useRef<State | null>(null);
  stateRef.current = state;

  // Load once: ?example=1 loads the example founder, otherwise the saved state.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const shelf = loadShelf();
    if (params.get('example') === '1') {
      // Never overwrite the founder's own idea: put it on the shelf first.
      const own = loadState().state;
      const kept = own && !own.idea.isExample ? shelve(shelf, own) : shelf;
      setIdeas(saveShelf(kept));
      setState(saveState(makeExample()));
      history.replaceState(null, '', '/app#dashboard');
      toast(own && !own.idea.isExample ? 'Example loaded. Your idea is safe under Your ideas.' : 'Example founder loaded');
    } else {
      setIdeas(shelf);
      const { state: s, error } = loadState();
      if (error) toast(error, 'warn');
      setState(s);
      // ?new=1 ("Start your own idea") always opens onboarding; Cancel goes back to what was saved.
      if (params.get('new') === '1') {
        setCreating(true);
        history.replaceState(null, '', '/app');
      }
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

  const update = useCallback<AppApi['update']>((fn, msg, effect) => {
    const prev = stateRef.current;
    if (!prev) return;
    const next = saveState(fn(prev));
    setState(next);
    if (msg) toast(msg);
    if (effect) setFx({ ...effect, at: Date.now() });
    const a = getVerdict(prev).verdict, b = getVerdict(next).verdict;
    if (a !== b) {
      const rank = { KEEP_GOING: 0, PIVOT: 1, KILL: 2 } as const;
      setTimeout(() => toast(`Verdict changed: ${VERDICT_META[a].label} → ${VERDICT_META[b].label}`, rank[b] > rank[a] ? 'warn' : 'ok'), 350);
    }
  }, [toast]);

  const replace = useCallback<AppApi['replace']>((s, msg) => {
    setState(saveState(s));
    if (msg) toast(msg);
  }, [toast]);

  const loadExample = useCallback(() => {
    const cur = stateRef.current;
    if (cur && !cur.idea.isExample) setIdeas((xs) => saveShelf(shelve(xs, cur)));
    setState(saveState(makeExample()));
    setCreating(false);
    setSwitcher(false);
    toast('Example founder loaded');
    go('dashboard');
  }, [toast, go]);

  const newIdea = useCallback(() => {
    setSwitcher(false);
    setCreating(true);
    window.scrollTo({ top: 0 });
  }, []);

  const switchIdea = useCallback((id: string) => {
    const cur = stateRef.current;
    setIdeas((xs) => {
      const target = xs.find((x) => x.idea.id === id);
      if (!target) return xs;
      const rest = xs.filter((x) => x.idea.id !== id);
      setState(saveState(target));
      toast(`Opened ${target.idea.name}`);
      return saveShelf(cur && !cur.idea.isExample ? shelve(rest, cur) : rest);
    });
    setSwitcher(false);
    go('dashboard');
  }, [toast, go]);

  const deleteShelved = useCallback((id: string) => {
    const before = ideas;
    const gone = before.find((x) => x.idea.id === id);
    setIdeas(saveShelf(before.filter((x) => x.idea.id !== id)));
    toast(`${gone?.idea.name ?? 'Idea'} deleted`, 'ok', { label: 'Undo', run: () => setIdeas(saveShelf(before)) });
  }, [ideas, toast]);

  const deleteCurrent = useCallback(() => {
    const cur = stateRef.current;
    const [nextIdea, ...rest] = ideas;
    if (nextIdea) {
      setIdeas(saveShelf(rest));
      setState(saveState(nextIdea));
    } else {
      clearState();
      setState(null);
      history.replaceState(null, '', '/app');
    }
    toast(`${cur?.idea.name ?? 'Idea'} deleted`);
    go('dashboard');
  }, [ideas, toast, go]);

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

  if (!state || creating) {
    return (
      <Setup
        onLoadExample={loadExample}
        onCancel={state ? () => setCreating(false) : undefined}
        onDone={(s) => {
          const cur = stateRef.current;
          if (cur && !cur.idea.isExample) setIdeas((xs) => saveShelf(shelve(xs, cur)));
          setState(saveState(s));
          setCreating(false);
          toast(`${s.idea.name} is set. Log your first hours next.`);
          go('dashboard');
        }}
      />
    );
  }

  const api: AppApi = { state, update, go, loadExample, replace, reset, remove, help, fx, ideas, newIdea, openIdeas: () => setSwitcher(true), deleteCurrent };
  return (
    <div className="flex min-h-dvh">
      <SideNav screen={screen} go={go} ideaName={state.idea.name} isExample={state.idea.isExample} onIdeas={() => setSwitcher(true)} count={ideas.length + 1} />
      <div className="min-w-0 flex-1">
        <TopBar state={state} go={go} onHelp={help} onIdeas={() => setSwitcher(true)} />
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
      <IdeaSwitcher open={switcher} onClose={() => setSwitcher(false)} current={state} ideas={ideas} onSwitch={switchIdea} onDelete={deleteShelved} onNew={newIdea} onExample={loadExample} />
    </div>
  );
}

/** Sticky header: idea, week and live verdict; the guide and settings one tap away. */
function TopBar({ state, go, onHelp, onIdeas }: { state: State; go: AppApi['go']; onHelp: () => void; onIdeas: () => void }) {
  const week = currentWeek(state);
  const v = useMemo(() => getVerdict(state), [state]);
  const m = VERDICT_META[v.verdict];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[60px] max-w-[1100px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <a href="/" className="-m-2 grid min-h-11 min-w-11 place-items-center lg:hidden" aria-label="Kill Switch home"><Mark size={24} /></a>
        <div className="min-w-0 flex-1">
          <button type="button" onClick={onIdeas} className="-ml-2 flex min-h-11 max-w-full items-center gap-1.5 rounded-xl px-2 text-left hover:bg-black/[0.04]" aria-label={`${state.idea.name}, week ${week}. Switch or start an idea`}>
            <span className="min-w-0">
              <span className="block truncate text-[15px] leading-5 font-semibold tracking-[-0.03em]">{state.idea.name}</span>
              <span className="flex items-center gap-1.5 text-[12px] leading-4 font-medium text-faint">
                Week {week}
                {state.idea.isExample && <span className="text-clay">· Example data</span>}
              </span>
            </span>
            <ChevronDown size={15} className="shrink-0 text-faint" />
          </button>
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

/** Put an idea on the shelf, replacing an older copy of the same idea. */
function shelve(list: State[], s: State): State[] {
  return [s, ...list.filter((x) => x.idea.id !== s.idea.id)];
}

/** All your ideas: open one, start a new one, delete old ones. */
function IdeaSwitcher({ open, onClose, current, ideas, onSwitch, onDelete, onNew, onExample }: {
  open: boolean; onClose: () => void; current: State; ideas: State[];
  onSwitch: (id: string) => void; onDelete: (id: string) => void; onNew: () => void; onExample: () => void;
}) {
  const row = (s: State, active: boolean) => {
    const v = VERDICT_META[getVerdict(s).verdict];
    return (
      <li key={s.idea.id} className={`flex items-center gap-1 rounded-[14px] ${active ? 'bg-well shadow-[inset_0_0_0_1px_#e3e3e3]' : ''}`}>
        <button type="button" disabled={active} onClick={() => onSwitch(s.idea.id)} className="flex min-h-[60px] min-w-0 flex-1 items-center gap-3 rounded-[14px] px-3 text-left hover:bg-black/[0.03] disabled:hover:bg-transparent">
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] text-[15px] font-semibold" style={{ background: v.soft, color: v.color }}>{s.idea.name.slice(0, 1).toUpperCase()}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-semibold tracking-[-0.03em]">{s.idea.name}</span>
            <span className="block truncate text-[12px] font-medium text-faint">
              Week {currentWeek(s)} · <span style={{ color: v.color }}>{v.label}</span>{s.idea.isExample ? ' · Example data' : ''}
            </span>
          </span>
          {active && <Check size={16} className="shrink-0 text-ink" />}
        </button>
        {!active && (
          <button type="button" onClick={() => onDelete(s.idea.id)} aria-label={`Delete ${s.idea.name}`} className="grid size-11 shrink-0 place-items-center rounded-xl text-faint hover:bg-kill/10 hover:text-kill">
            <Trash2 size={15} />
          </button>
        )}
      </li>
    );
  };
  return (
    <Modal open={open} onClose={onClose} title="Your ideas">
      <p className="-mt-1 text-[14px] leading-5 text-mute">Each idea has its own kill criteria, logs and verdict. Everything stays in this browser.</p>
      <ul className="mt-4 flex flex-col gap-1">
        {row(current, true)}
        {ideas.map((s) => row(s, false))}
      </ul>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Button variant="primary" icon={<Plus size={16} />} onClick={onNew}>Start a new idea</Button>
        {!current.idea.isExample && <Button variant="secondary" icon={<UserRound size={16} />} onClick={onExample}>Open the example</Button>}
      </div>
    </Modal>
  );
}
