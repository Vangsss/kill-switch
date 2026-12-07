import { ArrowRight, ExternalLink } from 'lucide-react';
import { LinkButton } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { REPO_URL, TEAM } from '../../lib/site';
import { Reveal } from './Reveal';

export default function Footer() {
  return (
    <>
      <section className="mx-auto max-w-[1100px] px-4 py-24 text-center sm:px-6 sm:py-32">
        <Reveal>
          <h2 className="display mx-auto max-w-[760px] text-[40px] sm:text-[60px]">Decide when you stop, <span className="text-faint">before you start.</span></h2>
          <div className="mt-9 flex flex-col justify-center gap-2.5 sm:flex-row">
            <LinkButton href="/app?example=1" variant="primary" size="lg" icon={<ArrowRight size={17} />}>Try it with an example founder</LinkButton>
            <LinkButton href="/app" variant="secondary" size="lg">Start your own idea</LinkButton>
          </div>
        </Reveal>
      </section>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <Logo size={24} />
            <div>
              <p className="text-[14px] font-medium">{TEAM}</p>
              <p className="text-[13px] text-faint">All data in this demo is fake example data</p>
            </div>
          </div>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-[14px] font-medium text-mute hover:text-ink">
            Source on GitHub <ExternalLink size={14} />
          </a>
        </div>
      </footer>
    </>
  );
}
