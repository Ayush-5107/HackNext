export default function LoadingSkeleton({ rows = 3, className = "" }: { rows?: number; className?: string }) {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="animate-pulse space-y-2">
          <div className="h-4 bg-[var(--hover)] rounded-lg w-3/4" />
          <div className="h-3 bg-[var(--hover)] rounded-lg w-1/2" />
        </div>
      ))}
    </div>
  );
}
