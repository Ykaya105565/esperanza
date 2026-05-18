import { cn } from '../../lib/utils';

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  fillClassName?: string;
  showLabel?: boolean;
}

export default function Progress({ value, max = 100, className, fillClassName, showLabel }: ProgressProps) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={cn('progress-bar', className)}>
      <div
        className={cn('progress-bar-fill bg-terracotta-500', fillClassName)}
        style={{ width: `${pct}%` }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemax={max}
      />
      {showLabel && <span className="sr-only">{pct}%</span>}
    </div>
  );
}
