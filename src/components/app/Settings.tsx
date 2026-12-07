import { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, UserRound, Settings as SettingsIcon } from 'lucide-react';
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
        <p className="eyebrow">Settings</p>
        <h1 className="mt-1 text-[26px] font-semibold leading-8 tracking-[-0.035em] sm:text-[32px] sm:leading-10">Your data</h1>
        <p className="mt-1 text-[15px] leading-[22px] text-mute">Everything is stored in this browser only. No account, no server database.</p>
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
        <CardHead title="Start over" icon={<RotateCcw size={16} />} sub="Load the example founder, or clear everything" />
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" icon={<UserRound size={16} />} onClick={() => setConfirm('example')}>Load example</Button>
          <Button variant="danger" icon={<RotateCcw size={16} />} onClick={() => setConfirm('reset')}>Reset all data</Button>
        </div>
      </Card>
      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm === 'reset' ? 'Delete all data?' : 'Load the example founder?'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button>
            {confirm === 'reset' ? (
              <Button variant="danger" onClick={() => { setConfirm(null); api.reset(); }}>Delete everything</Button>
            ) : (
              <Button variant="primary" onClick={() => { setConfirm(null); api.loadExample(); }}>Load example</Button>
            )}
          </>
        }
      >
        <p className="text-[15px] leading-[22px] text-mute">
          {confirm === 'reset'
            ? 'Your idea, criteria, logs and check-ins are removed from this browser. This cannot be undone. Export first if you want a copy.'
            : 'This replaces your current data with StudyBuddy, a fake example founder. Export first if you want to keep yours.'}
        </p>
      </Modal>
    </div>
  );
}
