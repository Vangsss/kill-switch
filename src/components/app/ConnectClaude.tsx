import { useEffect, useRef, useState } from 'react';
import { Download, Upload, Copy, Check, Terminal, MessageSquare, FileJson, Puzzle } from 'lucide-react';
import type { AppApi } from './App';
import type { State } from '../../lib/types';
import { downloadState, readStateFile } from '../../lib/storage';
import { Card, CardHead } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';

const EXAMPLES = [
  'What is my Kill Switch verdict and why?',
  'Log that 4 of 10 people I interviewed today said no, they were early majority',
  'Should I kill this idea? Use the course models.',
];

type Diff = { next: State; logs: number; signals: number; checkins: number; criteria: string[]; ideaChanged: boolean };

export function diffStates(cur: State, next: State): Diff {
  const ids = (xs: { id: string }[]) => new Set(xs.map((x) => x.id));
  const bl = ids(cur.buildLogs), sg = ids(cur.signals), ck = ids(cur.checkins);
  const criteria = next.criteria
    .filter((c) => {
      const o = cur.criteria.find((x) => x.id === c.id);
      return !o || o.current !== c.current || o.target !== c.target || o.deadlineWeek !== c.deadlineWeek;
    })
    .map((c) => {
      const o = cur.criteria.find((x) => x.id === c.id);
      return o ? `${c.metric}: ${o.current} → ${c.current}${o.target !== c.target ? ` (target ${o.target} → ${c.target})` : ''}` : `New: ${c.metric}`;
    });
  return {
    next,
    logs: next.buildLogs.filter((x) => !bl.has(x.id)).length,
    signals: next.signals.filter((x) => !sg.has(x.id)).length,
    checkins: next.checkins.filter((x) => !ck.has(x.id)).length,
    criteria,
    ideaChanged: cur.idea.id !== next.idea.id,
  };
}

export function ConnectClaude({ api }: { api: AppApi }) {
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [diff, setDiff] = useState<Diff | null>(null);
  const [origin, setOrigin] = useState('https://your-kill-switch-site');
  useEffect(() => setOrigin(location.origin), []);
  const codeCmd = `curl -fsSL ${origin}/killswitch-mcp.mjs -o ~/killswitch-mcp.mjs\nclaude mcp add killswitch -e KILLSWITCH_FILE=$HOME/Downloads/killswitch.json -- node ~/killswitch-mcp.mjs`;

  const onPick = async (f: File | undefined) => {
    if (!f) return;
    const { state, error } = await readStateFile(f);
    if (file.current) file.current.value = '';
    if (!state) return toast(error ?? 'Could not read that file', 'warn');
    setDiff(diffStates(api.state, state));
  };
  const nothing = diff && !diff.logs && !diff.signals && !diff.checkins && !diff.criteria.length && !diff.ideaChanged;

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div>
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.06em] sm:text-[36px] sm:leading-[44px]">Connect to Claude</h1>
        <p className="mt-1 max-w-[620px] text-[15px] leading-[22px] font-medium tracking-[-0.02em] text-mute">Ask Claude for your verdict, or log work and what people said while you talk. Three steps, about two minutes.</p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2 lg:gap-5">
        <Card className="p-5 sm:p-6">
          <CardHead title="1. Save your file" icon={<FileJson size={16} />} sub="Claude works on a copy of your idea: killswitch.json" />
          <p className="mt-4 text-[14px] leading-5 text-mute">Keep it in Downloads, or anywhere you will find it again. Export again whenever you want Claude to see your latest logs.</p>
          <Button variant="primary" className="mt-4 w-full sm:w-auto" icon={<Download size={16} />} onClick={() => { downloadState(api.state); toast('Saved killswitch.json'); }}>Export for Claude</Button>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHead title="2. Add Kill Switch to Claude Desktop" icon={<Puzzle size={16} />} sub="One file, no code. Claude Desktop runs it for you." />
          <ol className="mt-4 flex flex-col gap-1.5 text-[14px] leading-5 text-mute">
            <li>1. Download the extension and double-click it.</li>
            <li>2. Claude Desktop asks for your file: pick the killswitch.json from step 1.</li>
            <li>3. Press Install. Kill Switch shows up under Settings → Extensions.</li>
          </ol>
          <a href="/killswitch.mcpb" download="killswitch.mcpb" className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-line bg-white px-4 text-[15px] font-medium tracking-[-0.03em] shadow-[0_1px_2px_rgb(8_9_12/0.05)] transition-colors hover:bg-bg sm:w-auto">
            <Download size={16} /> Download killswitch.mcpb
          </a>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <CardHead title="Using Claude Code instead?" icon={<Terminal size={16} />} sub="Paste both lines in your terminal. Needs Node 20 or newer." />
        <CodeBlock text={codeCmd} />
        <p className="hint mt-3">Saved the file somewhere else? Change the path after KILLSWITCH_FILE. Tools: get_status, get_logs, add_build_log, add_market_signal, update_criterion, run_checkin, explain_model. Signals Claude adds are marked "via claude".</p>
      </Card>

      <Card className="p-5 sm:p-6">
        <CardHead title="3. Ask Claude, then bring the changes back" icon={<MessageSquare size={16} />} sub="Claude reads and writes your file. Import it to see the changes here." />
        <ul className="mt-4 grid gap-2 lg:grid-cols-3">
          {EXAMPLES.map((e) => (
            <li key={e} className="well flex items-center gap-3 py-2 pr-2 pl-4">
              <p className="flex-1 text-[14px] leading-5">“{e}”</p>
              <CopyButton text={e} label="Copy request" />
            </li>
          ))}
        </ul>
        <Button variant="secondary" className="mt-4 w-full sm:w-auto" icon={<Upload size={16} />} onClick={() => file.current?.click()}>Import from Claude</Button>
        <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="Import killswitch.json from Claude" onChange={(e) => onPick(e.target.files?.[0])} />
        <p className="hint mt-2">You see exactly what changed before anything is saved.</p>
      </Card>

      <Modal
        open={!!diff}
        onClose={() => setDiff(null)}
        title={nothing ? 'Nothing new in this file' : 'Import these changes?'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDiff(null)}>Cancel</Button>
            {!nothing && <Button variant="primary" onClick={() => { api.replace(diff!.next, 'Imported from Claude'); setDiff(null); }}>Save changes</Button>}
          </>
        }
      >
        {diff && (
          <div className="flex flex-col gap-2">
            {diff.ideaChanged && <p className="rounded-xl border border-pivot/30 bg-pivot/[0.07] p-3 text-[14px] text-pivot">This file is a different idea ({diff.next.idea.name}). It will replace yours.</p>}
            <Stat n={diff.logs} label="new build logs" />
            <Stat n={diff.signals} label="new market signals" />
            <Stat n={diff.checkins} label="new check-ins" />
            {diff.criteria.length > 0 && (
              <div className="well p-3.5">
                <p className="text-[14px] font-medium">Changed criteria</p>
                <ul className="mt-1 text-[13px] leading-[18px] text-mute">{diff.criteria.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className="well flex items-center justify-between px-4 py-3">
      <span className="text-[14px] text-mute">{label}</span>
      <span className={`num text-[18px] font-semibold ${n ? 'text-ink' : 'text-faint'}`}>{n ? `+${n}` : 0}</span>
    </div>
  );
}

function CodeBlock({ text }: { text: string }) {
  return (
    <div className="relative rounded-xl border border-line bg-[#ffffff]">
      <pre className="overflow-x-auto p-4 pr-14 font-mono text-[12.5px] leading-5 text-[#525252]"><code>{text}</code></pre>
      <div className="absolute top-1.5 right-1.5"><CopyButton text={text} label="Copy" /></div>
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const toast = useToast();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement('textarea');
      t.value = text;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setDone(true);
    toast('Copied');
    setTimeout(() => setDone(false), 1400);
  };
  return (
    <button type="button" onClick={copy} aria-label={label} className="grid size-11 shrink-0 place-items-center rounded-lg text-faint transition-colors hover:bg-black/[0.04] hover:text-ink">
      {done ? <Check size={16} className="text-keep" /> : <Copy size={16} />}
    </button>
  );
}
