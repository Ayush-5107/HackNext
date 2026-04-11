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
    <div className="w-full max-w-xs">
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl font-mono font-bold text-[var(--foreground)]">
          {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
        </span>
        <span className="text-xs text-[var(--muted)]">{max - duration}s left</span>
      </div>

      <div className="h-2 bg-[var(--hover)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 transition-all duration-1000"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
