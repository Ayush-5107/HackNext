"use client";

import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";

interface ScriptDisplayProps {
  text: string;
  language: string;
  loading?: boolean;
}

export default function ScriptDisplay({ text, language, loading }: ScriptDisplayProps) {
  if (loading) {
    return (
      <div className="glass-card p-6 animate-pulse">
        <div className="h-4 w-24 bg-[var(--hover)] rounded mb-4" />
        <div className="h-3 bg-[var(--hover)] rounded w-full mb-2" />
        <div className="h-3 bg-[var(--hover)] rounded w-4/5" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 border-l-4 border-l-cyan-500"
    >
      <div className="flex items-center gap-2 mb-3">
        <BookOpen className="w-5 h-5 text-cyan-400" />
        <h3 className="text-sm font-semibold text-cyan-400">Reading Script</h3>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 capitalize">
          {language}
        </span>
      </div>

      <p className="text-lg leading-relaxed text-[var(--foreground)]">{text}</p>

      <p className="text-xs text-[var(--muted)] mt-4">Read this text clearly and steadily while recording</p>
    </motion.div>
  );
}
