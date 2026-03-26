interface ProgressBarProps {
  current: number;
  total: number;
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({ current, total, showLabel = true, className = "" }: ProgressBarProps) {
  const pct = Math.min(100, Math.round((current / total) * 100));

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-xs text-malim-subtle">
          <span>Week {current} of {total}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div className="w-full h-1.5 bg-malim-border rounded-full overflow-hidden">
        <div
          className="h-full bg-malim-black rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// Step progress for onboarding
interface StepProgressProps {
  current: number;
  total: number;
  className?: string;
}

export function StepProgress({ current, total, className = "" }: StepProgressProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
            i < current ? "bg-malim-black" : "bg-malim-border"
          }`}
        />
      ))}
    </div>
  );
}
