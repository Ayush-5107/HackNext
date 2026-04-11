"use client";

interface ScriptDisplayProps {
  text: string;
  language: string;
  loading?: boolean;
}

export default function ScriptDisplay({ text, language, loading }: ScriptDisplayProps) {
  if (loading) {
    return (
      <div className="glass-card p-6 md:p-8 animate-pulse">
        <div className="h-4 w-24 bg-[var(--surface-container)] rounded mb-6" />
        <div className="space-y-3">
          <div className="h-3 bg-[var(--surface-container)] rounded w-full" />
          <div className="h-3 bg-[var(--surface-container)] rounded w-5/6" />
          <div className="h-3 bg-[var(--surface-container)] rounded w-4/6" />
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 md:p-8 border-l-4 border-l-[var(--secondary)] relative overflow-hidden">
      <div className="absolute -right-8 -top-8 w-32 h-32 bg-[var(--secondary)]/10 rounded-full blur-[40px] pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <span className="material-symbols-outlined text-[var(--secondary)]" style={{ fontVariationSettings: "'FILL' 1" }}>
          menu_book
        </span>
        <h3 className="text-sm font-label font-bold text-[var(--on-surface)] uppercase tracking-widest">
          Reading Script
        </h3>
        <span className="ml-auto text-xs px-3 py-1 rounded-full bg-[var(--secondary)]/10 text-[var(--secondary)] font-label font-bold capitalize">
          {language}
        </span>
      </div>

      <p className="text-xl md:text-2xl leading-relaxed text-[var(--on-surface)] font-headline font-semibold relative z-10">
        "{text}"
      </p>

      <p className="text-xs text-[var(--on-surface-variant)] uppercase tracking-widest font-label font-bold mt-8 relative z-10">
        Read this text clearly and steadily
      </p>
    </div>
  );
}
