import { useRef, useState } from 'react';
import { Download, Upload, Copy, Check, Terminal, MessageSquare, FileJson } from 'lucide-react';
import type { AppApi } from './App';
import type { State } from '../../lib/types';
import { downloadState, readStateFile } from '../../lib/storage';
import { Card, CardHead } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';

const CLAUDE_CODE = 'claude mcp add killswitch -e KILLSWITCH_FILE=/full/path/to/killswitch.json -- npx tsx /full/path/to/repo/mcp/server.ts';
const DESKTOP = `{
  "mcpServers": {
    "killswitch": {
      "command": "npx",
      "args": ["tsx", "/full/path/to/repo/mcp/server.ts"],
      "env": { "KILLSWITCH_FILE": "/full/path/to/killswitch.json" }
    }
  }
}`;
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
        <p className="eyebrow">Claude</p>
        <h1 className="mt-1 text-[26px] font-semibold leading-8 tracking-[-0.035em] sm:text-[32px] sm:leading-10">Connect to Claude</h1>
        <p className="mt-1 max-w-[620px] text-[15px] leading-[22px] text-mute">Kill Switch ships an MCP server. Claude can read your verdict and log work and signals while you build. You swap data with one JSON file.</p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2 lg:gap-5">
        <Card className="p-5 sm:p-6">
          <CardHead title="1. Swap the file" icon={<FileJson size={16} />} sub="The app and Claude share killswitch.json" />
          <ol className="mt-4 flex flex-col gap-2.5 text-[14px] leading-5 text-mute">
            <li><span className="text-ink">Export</span> and save the file somewhere Claude can reach it.</li>
            <li>Claude reads and writes that file through the MCP server.</li>
            <li><span className="text-ink">Import</span> it back. You see what changed before anything is saved.</li>
          </ol>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button variant="primary" icon={<Download size={16} />} onClick={() => { downloadState(api.state); toast('Exported killswitch.json'); }}>Export for Claude</Button>
            <Button variant="secondary" icon={<Upload size={16} />} onClick={() => file.current?.click()}>Import from Claude</Button>
            <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="Import killswitch.json from Claude" onChange={(e) => onPick(e.target.files?.[0])} />
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHead title="3. Ask Claude" icon={<MessageSquare size={16} />} sub="Three things to try" />
          <ul className="mt-4 flex flex-col gap-2">
            {EXAMPLES.map((e) => (
              <li key={e} className="well flex items-center gap-3 py-2 pr-2 pl-4">
                <p className="flex-1 text-[14px] leading-5">“{e}”</p>
                <CopyButton text={e} label="Copy request" />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <CardHead title="2. Add the server" icon={<Terminal size={16} />} sub="Replace the two paths with yours. Needs Node 22+ and the repo cloned." />
        <p className="label mt-5">Claude Code</p>
        <CodeBlock text={CLAUDE_CODE} />
        <p className="label mt-5">Claude Desktop: claude_desktop_config.json</p>
        <CodeBlock text={DESKTOP} />
        <p className="hint mt-3">Tools: get_status, get_logs, add_build_log, add_market_signal, update_criterion, run_checkin, explain_model. Signals Claude adds are marked "via claude".</p>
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
