import { useId } from 'react';

export function Slider({ label, value, min = 1, max = 10, onChange, hint }: { label: string; value: number; min?: number; max?: number; onChange: (v: number) => void; hint?: string }) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="label">{label}</label>
        <span className="num text-[28px] font-semibold tracking-[-0.05em]">{value}<span className="text-[15px] font-medium text-faint">/{max}</span></span>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--fill' as string]: `${fill}%` }}
      />
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
