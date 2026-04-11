"use client";

import { motion } from "framer-motion";
import { BADGE_DEFINITIONS } from "@/lib/constants";
import type { Badge } from "@/types";
import { Lock } from "lucide-react";

interface BadgeCardProps {
  badge: Badge;
  onClick?: () => void;
}

export default function BadgeCard({ badge, onClick }: BadgeCardProps) {
  const def = BADGE_DEFINITIONS[badge.id] || { name: badge.name, description: "", icon: "🏅" };
  const progress = Math.min((badge.progress / badge.goal) * 100, 100);

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`glass-card p-4 text-center transition-all relative overflow-hidden ${
        badge.earned ? "border-yellow-500/30" : "opacity-60"
      }`}
    >
      {badge.earned && (
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-amber-500/5" />
      )}

      <div className="relative z-10">
        <span className="text-3xl block mb-2">
          {badge.earned ? def.icon : <Lock className="w-6 h-6 mx-auto text-[var(--muted)]" />}
        </span>
        <p className="text-xs font-semibold text-[var(--foreground)] mb-1">{def.name}</p>
        <p className="text-[10px] text-[var(--muted)] leading-tight">{def.description}</p>

        {!badge.earned && (
          <div className="mt-2">
            <div className="h-1 bg-[var(--hover)] rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[9px] text-[var(--muted)] mt-1">
              {badge.progress}/{badge.goal}
            </p>
          </div>
        )}

        {badge.earned && badge.earned_date && (
          <p className="text-[9px] text-yellow-400 mt-1">
            Earned {badge.earned_date}
          </p>
        )}
      </div>
    </motion.button>
  );
}
