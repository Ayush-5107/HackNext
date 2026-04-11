"use client";

interface RecordingTimerProps {
  duration: number;
  max: number;
}

export default function RecordingTimer({ duration, max }: RecordingTimerProps) {
  const pct = (duration / max) * 100;
  const mins = Math.floor(duration / 60);
  const secs = duration % 60;

  return (
    <div className="w-full max-w-sm mb-6">
      <div className="flex items-center justify-between mb-3 px-2">
        <span className="text-xl font-headline font-bold text-[var(--on-surface)]">
          {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
        </span>
        <span className="text-xs font-label uppercase tracking-widest font-bold text-[var(--on-surface-variant)]">
          {Math.max(0, max - duration)}s left
        </span>
      </div>

      <div className="h-2 bg-[var(--surface-container-high)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] transition-all duration-1000 ease-linear shadow-sm"
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}
