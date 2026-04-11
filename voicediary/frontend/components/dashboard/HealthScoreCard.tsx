"use client";

import { motion } from "framer-motion";
import { SCORE_BANDS } from "@/lib/constants";

interface HealthScoreCardProps {
  score: number;
  band: "green" | "yellow" | "orange" | "red";
  loading?: boolean;
}

export default function HealthScoreCard({ score, band, loading }: HealthScoreCardProps) {
  const bandInfo = SCORE_BANDS[band] || SCORE_BANDS.green;
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  const bandColors: Record<string, string> = {
    green: "#4ade80",
    yellow: "#facc15",
    orange: "#fb923c",
    red: "#f87171",
  };

  const color = bandColors[band] || bandColors.green;

  if (loading) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-[260px] animate-pulse">
        <div className="w-40 h-40 rounded-full bg-[var(--hover)]" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6 flex flex-col items-center"
    >
      <h3 className="text-sm font-medium text-[var(--muted)] mb-4">Health Score</h3>

      <div className="relative w-44 h-44">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          {/* Background ring */}
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border)" strokeWidth="6" />
          {/* Score ring */}
          <motion.circle
            cx="50" cy="50" r="45"
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 8px ${color}40)` }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-4xl font-bold"
            style={{ color }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {score}
          </motion.span>
          <span className="text-xs text-[var(--muted)]">out of 100</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-sm font-medium" style={{ color }}>{bandInfo.label}</span>
      </div>
    </motion.div>
  );
}
