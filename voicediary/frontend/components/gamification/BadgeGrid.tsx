"use client";

import BadgeCard from "./BadgeCard";
import type { Badge } from "@/types";

interface BadgeGridProps {
  badges: Badge[];
  onBadgeClick?: (badge: Badge) => void;
}

export default function BadgeGrid({ badges, onBadgeClick }: BadgeGridProps) {
  const earned = badges.filter((b) => b.earned);
  const locked = badges.filter((b) => !b.earned);

  return (
    <div>
      {earned.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-[var(--muted)] mb-4">
            Earned ({earned.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {earned.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} onClick={() => onBadgeClick?.(badge)} />
            ))}
          </div>
        </div>
      )}

      {locked.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-[var(--muted)] mb-4">
            Locked ({locked.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {locked.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} onClick={() => onBadgeClick?.(badge)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
