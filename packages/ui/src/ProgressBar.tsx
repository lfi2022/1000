type ProgressBarProps = {
  value: number;
  max: number;
};

export function ProgressBar({ value, max }: ProgressBarProps) {
  const width = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="h-3 overflow-hidden rounded-sm bg-white/12 shadow-[inset_0_0_12px_rgba(0,0,0,0.5)]">
      <div className="h-full bg-[#7cff2f] shadow-[0_0_14px_rgba(124,255,47,0.7)] transition-all" style={{ width: `${width}%` }} />
    </div>
  );
}
