"use client";

import { motion } from "framer-motion";
import { CONDITION_LABELS, CONDITION_COLORS } from "@/lib/constants";
import type { RiskFlags } from "@/types";
import { AlertTriangle } from "lucide-react";

interface ConditionFlagsProps {
  riskFlags: RiskFlags;
  loading?: boolean;
}

export default function ConditionFlags({ riskFlags, loading }: ConditionFlagsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="glass-card p-4 h-24 animate-pulse" />
        ))}
      </div>
    );
  }

  const flags = Object.entries(riskFlags) as [string, number][];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {flags.map(([condition, value], idx) => {
        const isAlert = value > 0.65;
        const color = CONDITION_COLORS[condition] || "#8b5cf6";
        const pct = Math.round(value * 100);

        return (
          <motion.div
            key={condition}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`glass-card p-4 relative overflow-hidden ${isAlert ? "border-red-500/50" : ""}`}
          >
            {isAlert && (
              <div className="absolute top-2 right-2">
                <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
              </div>
            )}

            <p className="text-xs text-[var(--muted)] mb-1">
              {CONDITION_LABELS[condition] || condition}
            </p>
            <p className="text-xl font-bold" style={{ color }}>
              {pct}%
            </p>

            {/* Progress bar */}
            <div className="mt-2 h-1.5 bg-[var(--hover)] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: color }}
                initial={{ width: "0%" }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1, delay: 0.3 + idx * 0.1 }}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
