import { MotionConfig } from 'motion/react';
import { Bot, Wrench } from 'lucide-react';
import { Reveal, SectionHead } from './Reveal';

const TALK = [
  { q: 'What is my Kill Switch verdict and why?', tool: 'get_status', a: 'KILL. Both kill criteria failed: 3 of 20 said yes (target 5) and 2 sign ups (target 10). 23 hours built with no positive signal in 3 weeks.' },
  { q: 'Log that 4 of 10 people I interviewed today said no, they were early majority', tool: 'add_market_signal', a: 'Logged: negative, strength 2, buyer power, early majority. Proof is now −9.' },
  { q: 'Should I kill this idea? Use the course models.', tool: 'kill_or_continue', a: 'Yes. Rogers: your only yes came from one early adopter in week 1. Porter: a free substitute now sits inside the university app…' },
];

export default function ClaudeSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section id="claude" className="scroll-mt-8 border-y border-line bg-[#0c0c0e]">
        <div className="mx-auto max-w-[1100px] px-4 py-20 sm:px-6 sm:py-28">
          <SectionHead eyebrow="Works with Claude" title={<>Your build partner <span className="text-faint">now knows your kill criteria.</span></>} sub="Kill Switch ships an MCP server. Connect it to Claude Code or Claude Desktop, and Claude can read your verdict and log work and signals while you build." />
          <div className="mt-12 grid gap-3 lg:grid-cols-3">
            {TALK.map((t, i) => (
              <Reveal key={t.tool} delay={i * 0.06} className="card flex flex-col p-5">
                <p className="ml-auto max-w-[90%] rounded-2xl rounded-br-md bg-accent/15 px-4 py-3 text-[14px] leading-5 text-ink">{t.q}</p>
                <p className="mt-4 flex items-center gap-1.5 text-[12px] text-faint"><Wrench size={12} /> killswitch · <code className="font-mono text-mute">{t.tool}</code></p>
                <div className="mt-2 flex gap-2.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-raise text-mute"><Bot size={14} /></span>
                  <p className="text-[14px] leading-[21px] text-mute">{t.a}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-3">
            <div className="rounded-2xl border border-line bg-[#0d0d0f] p-4">
              <pre className="overflow-x-auto font-mono text-[12.5px] leading-5 text-[#d4d4d8]"><code><span className="text-faint">$ </span>claude mcp add killswitch -e KILLSWITCH_FILE=/full/path/to/killswitch.json -- npx tsx /full/path/to/repo/mcp/server.ts</code></pre>
            </div>
          </Reveal>
        </div>
      </section>
    </MotionConfig>
  );
}
