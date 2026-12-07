/**
 * Warm light field: three soft colour pools that drift very slowly (transform only), a fine film grain,
 * and a faint hairline grid that fades out. Pure CSS, so it is cheap, crisp at any size and still under reduced motion.
 */
type Tone = 'clay' | 'ember';

const TONES: Record<Tone, { a: string; b: string; c: string; grain: number; grid: string }> = {
  clay: { a: '#f0a17c', b: '#f6c9b2', c: '#e9805a', grain: 0.22, grid: 'rgb(8 9 12 / 0.045)' },
  ember: { a: '#c8492b', b: '#7d2416', c: '#f08a62', grain: 0.3, grid: 'rgb(255 255 255 / 0.05)' },
};

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function Field({ tone = 'clay', className = '', grid = true }: { tone?: Tone; className?: string; grid?: boolean }) {
  const t = TONES[tone];
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="field-drift absolute -inset-[15%]">
        <span className="absolute top-[30%] left-[-6%] size-[60%] rounded-full blur-[80px]" style={{ background: t.a, opacity: 0.75 }} />
        <span className="field-drift-b absolute top-[8%] right-[-8%] size-[55%] rounded-full blur-[90px]" style={{ background: t.c, opacity: 0.6 }} />
        <span className="absolute bottom-[-10%] left-[30%] size-[50%] rounded-full blur-[100px]" style={{ background: t.b, opacity: 0.85 }} />
      </div>
      {grid && (
        <div
          className="absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_60%,#000,transparent)]"
          style={{ backgroundImage: `linear-gradient(${t.grid} 1px, transparent 1px), linear-gradient(90deg, ${t.grid} 1px, transparent 1px)`, backgroundSize: '48px 48px' }}
        />
      )}
      <div className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: GRAIN, opacity: t.grain }} />
    </div>
  );
}
