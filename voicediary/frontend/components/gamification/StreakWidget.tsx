"use client";

import { motion } from "framer-motion";
import { Flame, Snowflake } from "lucide-react";
import type { Streak } from "@/types";

interface StreakWidgetProps {
  streak: Streak;
  loading?: boolean;
}

export default function StreakWidget({ streak, loading }: StreakWidgetProps) {
  if (loading) {
    return <div className="glass-card p-5 h-24 animate-pulse" />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
            <Flame className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--foreground)]">{streak.current}</p>
            <p className="text-xs text-[var(--muted)]">Day Streak</p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-sm text-[var(--muted)]">Best: {streak.longest} days</p>
          {streak.freeze_available && (
            <div className="flex items-center gap-1 text-xs text-cyan-400 mt-1">
              <Snowflake className="w-3 h-3" />
              Freeze ready
            </div>
          )}
        </div>
      </div>

      {/* 7-day heat map */}
      <div className="flex gap-1 mt-4">
        {Array.from({ length: 7 }).map((_, i) => {
          const active = i < streak.current % 7 || (streak.current >= 7 && streak.current % 7 === 0);
          return (
            <div
              key={i}
              className={`flex-1 h-2 rounded-full transition-colors ${
                active ? "bg-orange-400" : "bg-[var(--hover)]"
              }`}
            />
          );
        })}
      </div>
    </motion.div>
  );
}
