type ProgressBarProps = {
  value: number;
  max: number;
};

export function ProgressBar({ value, max }: ProgressBarProps) {
  const width = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="h-3 overflow-hidden rounded-sm bg-white/12">
      <div className="h-full bg-emerald-400 transition-all" style={{ width: `${width}%` }} />
    </div>
  );
}

