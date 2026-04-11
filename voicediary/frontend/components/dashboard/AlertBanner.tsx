"use client";

import { motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";

interface AlertBannerProps {
  alertReason: string;
  score: number;
}

const ALERT_MESSAGES: Record<string, string> = {
  parkinson: "Elevated Parkinson's risk indicators detected. Consider scheduling a neurologist appointment.",
  asthma: "Respiratory patterns suggest potential asthma indicators. Monitor your breathing and consult your doctor.",
  cardiac: "Cardiac risk indicators are elevated. Please monitor your heart health and consider a check-up.",
  depression: "Vocal patterns suggest low energy indicators. Reach out to loved ones and consider professional support.",
  stroke: "Irregular vocal patterns detected. Stay active and ensure regular medical check-ups.",
};

export default function AlertBanner({ alertReason, score }: AlertBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3"
    >
      <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <AlertTriangle className="w-5 h-5 text-red-400" />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-red-400">Health Alert</h4>
        <p className="text-sm text-[var(--foreground)] mt-1">
          {ALERT_MESSAGES[alertReason] || `Health score is ${score}. Please consult your doctor.`}
        </p>
      </div>

      <button
        onClick={() => setDismissed(true)}
        className="text-[var(--muted)] hover:text-[var(--foreground)] p-1"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
