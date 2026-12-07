import { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, UserRound, Settings as SettingsIcon, Lightbulb, Compass } from 'lucide-react';
import { Slider } from '../ui/Slider';
import type { AppApi } from './App';
import { downloadState, readStateFile } from '../../lib/storage';
import { Card, CardHead } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';

export function Settings({ api }: { api: AppApi }) {
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState<'reset' | 'example' | null>(null);

  const onImport = async (f: File | undefined) => {
    if (!f) return;
    const { state, error } = await readStateFile(f);
    if (file.current) file.current.value = '';
    if (!state) return toast(error ?? 'Could not read that file', 'warn');
    api.replace(state, `Imported ${state.idea.name}`);
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div>
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.06em] sm:text-[36px] sm:leading-[44px]">Settings</h1>
        <p className="mt-1 text-[15px] leading-[22px] font-medium tracking-[-0.02em] text-mute">Everything is stored in this browser only. No account, no server database.</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <IdeaForm api={api} />
        <StrategyForm api={api} />
      </div>
      <Card className="p-5 sm:p-6">
        <CardHead title="Backup" icon={<SettingsIcon size={16} />} sub="Move your data between devices, or keep a copy" />
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" icon={<Download size={16} />} onClick={() => { downloadState(api.state); toast('Exported killswitch.json'); }}>Export data</Button>
          <Button variant="secondary" icon={<Upload size={16} />} onClick={() => file.current?.click()}>Import data</Button>
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="Import a Kill Switch JSON file" onChange={(e) => onImport(e.target.files?.[0])} />
        </div>
      </Card>
      <Card className="p-5 sm:p-6">
        <CardHead title="Start over" icon={<RotateCcw size={16} />} sub="Begin a new idea, or load the example founder" />
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" icon={<UserRound size={16} />} onClick={() => setConfirm('example')}>Load example</Button>
          <Button variant="secondary" className="!text-kill" icon={<RotateCcw size={16} />} onClick={() => setConfirm('reset')}>Start a new idea</Button>
        </div>
      </Card>
      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm === 'reset' ? 'Start a new idea?' : 'Load the example founder?'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button>
            {confirm === 'reset' ? (
              <Button variant="danger" onClick={() => { setConfirm(null); api.reset(); }}>Delete and start over</Button>
            ) : (
              <Button variant="primary" onClick={() => { setConfirm(null); api.loadExample(); }}>Load example</Button>
            )}
          </>
        }
      >
        <p className="text-[15px] leading-[22px] text-mute">
          {confirm === 'reset'
            ? 'This removes your current idea, criteria, logs and check-ins from this browser, then opens setup for a new idea. It cannot be undone, so export first if you want a copy.'
            : 'This replaces your current data with StudyBuddy, a fake example founder. Export first if you want to keep yours.'}
        </p>
      </Modal>
    </div>
  );
}

function IdeaForm({ api }: { api: AppApi }) {
  const { idea } = api.state;
  const [name, setName] = useState(idea.name);
  const [description, setDescription] = useState(idea.description);
  const [passion, setPassion] = useState(idea.passion);
  const dirty = name !== idea.name || description !== idea.description || passion !== idea.passion;
  const valid = name.trim().length > 0;
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Your idea" icon={<Lightbulb size={16} />} sub="Rename it or sharpen the one-liner" />
      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          api.update((s) => ({ ...s, idea: { ...s.idea, name: name.trim(), description: description.trim(), passion } }), 'Idea saved');
        }}
      >
        <div>
          <label htmlFor="idea-name" className="label">Name</label>
          <input id="idea-name" className="field mt-1.5" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="idea-desc" className="label">One sentence: who is it for, what does it do?</label>
          <textarea id="idea-desc" className="field mt-1.5 min-h-[76px] resize-y" maxLength={600} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <Slider label="Passion" value={passion} onChange={setPassion} hint="How much you love it. The verdict never uses this number." />
        <Button type="submit" variant="primary" disabled={!dirty || !valid}>Save idea</Button>
      </form>
    </Card>
  );
}

function StrategyForm({ api }: { api: AppApi }) {
  const { strategy } = api.state;
  const [diagnosis, setDiagnosis] = useState(strategy.diagnosis);
  const [policy, setPolicy] = useState(strategy.guidingPolicy);
  const [actions, setActions] = useState<string[]>([...strategy.actions]);
  const dirty = diagnosis !== strategy.diagnosis || policy !== strategy.guidingPolicy || actions.some((a, i) => a !== strategy.actions[i]);
  return (
    <Card className="p-5 sm:p-6">
      <CardHead title="Your strategy" icon={<Compass size={16} />} sub="Rumelt's kernel: diagnosis, guiding policy, three actions" />
      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          api.update((s) => ({ ...s, strategy: { diagnosis: diagnosis.trim(), guidingPolicy: policy.trim(), actions: actions.map((a) => a.trim()) } }), 'Strategy saved');
        }}
      >
        <div>
          <label htmlFor="st-diag" className="label">Diagnosis: what is the real problem?</label>
          <textarea id="st-diag" className="field mt-1.5 min-h-[64px] resize-y" maxLength={600} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
        </div>
        <div>
          <label htmlFor="st-pol" className="label">Guiding policy: how will you attack it?</label>
          <textarea id="st-pol" className="field mt-1.5 min-h-[64px] resize-y" maxLength={600} value={policy} onChange={(e) => setPolicy(e.target.value)} />
        </div>
        {actions.map((a, i) => (
          <div key={i}>
            <label htmlFor={`st-a${i}`} className="label">Action {i + 1}</label>
            <input id={`st-a${i}`} className="field mt-1.5" maxLength={300} value={a} onChange={(e) => setActions((xs) => xs.map((x, j) => (j === i ? e.target.value : x)))} />
          </div>
        ))}
        <Button type="submit" variant="primary" disabled={!dirty}>Save strategy</Button>
      </form>
    </Card>
  );
}
