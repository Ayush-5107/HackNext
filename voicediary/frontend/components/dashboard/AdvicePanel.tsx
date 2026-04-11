"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface AdvicePanelProps {
  advice: string;
  generatedAt?: string;
  loading?: boolean;
}

export default function AdvicePanel({ advice, generatedAt, loading }: AdvicePanelProps) {
  if (loading) {
    return (
      <div className="glass-card p-6 animate-pulse">
        <div className="h-4 w-32 bg-[var(--hover)] rounded mb-3" />
        <div className="space-y-2">
          <div className="h-3 bg-[var(--hover)] rounded w-full" />
          <div className="h-3 bg-[var(--hover)] rounded w-5/6" />
          <div className="h-3 bg-[var(--hover)] rounded w-3/4" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 border-l-4 border-l-violet-500"
    >
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-5 h-5 text-violet-400" />
        <h3 className="text-sm font-semibold text-violet-400">AI Health Advice</h3>
      </div>

      <p className="text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
        {advice || "No advice available yet. Complete a recording to get personalized health insights."}
      </p>

      {generatedAt && (
        <p className="text-xs text-[var(--muted)] mt-3">
          Generated: {new Date(generatedAt).toLocaleString()}
        </p>
      )}
    </motion.div>
  );
}
