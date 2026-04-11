"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Activity, Brain, Wind, Heart, Frown, Zap } from "lucide-react";
import type { Session } from "@/types";
import { format, parseISO } from "date-fns";

interface DetailsDrawerProps {
  session: Session | null;
  onClose: () => void;
}

const FEATURE_INFO: Record<string, { label: string; icon: React.ReactNode; unit: string; description: string }> = {
  tremor:           { label: "Tremor",           icon: <Brain className="w-4 h-4" />,    unit: "",  description: "Voice tremor detection for Parkinson's indicators" },
  breathlessness:   { label: "Breathlessness",   icon: <Wind className="w-4 h-4" />,     unit: "",  description: "Respiratory effort captured through voice patterns" },
  pitch_variation:  { label: "Pitch Variation",   icon: <Activity className="w-4 h-4" />, unit: "",  description: "Range of pitch changes — low variation can indicate depression" },
  jitter:           { label: "Jitter",            icon: <Zap className="w-4 h-4" />,      unit: "%", description: "Cycle-to-cycle frequency variation in vocal folds" },
  shimmer:          { label: "Shimmer",           icon: <Heart className="w-4 h-4" />,    unit: "%", description: "Amplitude variation between cycles of vocal fold vibration" },
  speech_rate:      { label: "Speech Rate",       icon: <Activity className="w-4 h-4" />, unit: "/s",description: "Words or syllables per second" },
  pause_score:      { label: "Pause Score",       icon: <Frown className="w-4 h-4" />,    unit: "",  description: "Overall score representing vocal pause patterns" },
  pause_count:      { label: "Pause Count",       icon: <Frown className="w-4 h-4" />,    unit: "",  description: "Number of pauses detected in speech" },
  mfcc_distance:    { label: "MFCC Distance",     icon: <Brain className="w-4 h-4" />,    unit: "",  description: "Distance from baseline vocal signature" },
};

const bandColors: Record<string, string> = {
  green: "#4ade80", yellow: "#facc15", orange: "#fb923c", red: "#f87171",
};

export default function DetailsDrawer({ session, onClose }: DetailsDrawerProps) {
  if (!session) return null;

  const color = bandColors[session.score_band] || bandColors.green;
  const features = session.features || {};

  const featureEntries = Object.entries(features).filter(
    ([key]) => FEATURE_INFO[key] && typeof features[key as keyof typeof features] === 'number'
  );

  return (
    <AnimatePresence>
      {session && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Drawer - slides up from bottom on mobile, slides in from right on desktop */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 md:left-auto md:right-0 md:top-0 md:bottom-0 md:w-[460px] z-50 bg-[var(--card-solid)] border-t md:border-t-0 md:border-l border-[var(--border)] rounded-t-2xl md:rounded-none max-h-[85vh] md:max-h-full overflow-y-auto no-scrollbar"
          >
            {/* Handle bar for mobile */}
            <div className="md:hidden flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
            </div>

            {/* Header */}
            <div className="sticky top-0 bg-[var(--card-solid)] z-10 p-5 pb-4 border-b border-[var(--border)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-label mb-1">Session Details</p>
                  <h2 className="text-heading text-[var(--foreground)]">
                    {(() => {
                      try {
                        return format(parseISO(session.timestamp), "MMM dd, yyyy");
                      } catch {
                        return "Session";
                      }
                    })()}
                  </h2>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    {(() => {
                      try {
                        return format(parseISO(session.timestamp), "h:mm a");
                      } catch {
                        return "";
                      }
                    })()}
                    {" · "}ID: {session.session_id.slice(0, 8)}
                  </p>
                </div>
                <button onClick={onClose} className="w-9 h-9 rounded-xl bg-[var(--hover)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors touch-target">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Health Score Badge */}
              <div className="flex items-center gap-4 mt-4 p-4 rounded-xl" style={{ background: `${color}10` }}>
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold"
                  style={{ background: `${color}20`, color }}
                >
                  {session.health_score}
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color }}>
                    {session.score_band === "green" ? "Healthy" :
                     session.score_band === "yellow" ? "Mild Concern" :
                     session.score_band === "orange" ? "Moderate Risk" : "High Risk"}
                  </p>
                  <p className="text-xs text-[var(--muted)]">Health Score out of 100</p>
                </div>
                {session.alert_flag && (
                  <div className="ml-auto px-3 py-1 rounded-full bg-red-500/15 text-red-400 text-xs font-semibold">
                    ⚠ Alert
                  </div>
                )}
              </div>
            </div>

            {/* Risk Flags */}
            <div className="p-5 border-b border-[var(--border)]">
              <p className="text-label mb-3">Risk Assessment</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(session.risk_flags || {}).map(([key, value]) => {
                  const pct = Math.round((value as number) * 100);
                  const conditionColor = {
                    parkinson: "#a78bfa", asthma: "#60a5fa",
                    cardiac: "#f87171", depression: "#fbbf24", stroke: "#34d399",
                  }[key] || "#8b5cf6";

                  return (
                    <div key={key} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--hover)]">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold"
                        style={{ background: `${conditionColor}18`, color: conditionColor }}
                      >
                        {pct}%
                      </div>
                      <span className="text-xs font-medium text-[var(--foreground)] capitalize">{key}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Technical Biomarker Details */}
            <div className="p-5">
              <p className="text-label mb-3">Voice Biomarkers</p>
              <div className="space-y-2">
                {featureEntries.map(([key, value]) => {
                  const info = FEATURE_INFO[key];
                  if (!info) return null;
                  const numValue = value as number;

                  return (
                    <div key={key} className="group p-3 rounded-xl bg-[var(--hover)] hover:bg-[var(--card-hover)] transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400">
                            {info.icon}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[var(--foreground)]">{info.label}</p>
                            <p className="text-[10px] text-[var(--muted)] hidden group-hover:block">{info.description}</p>
                          </div>
                        </div>
                        <span className="text-sm font-mono font-semibold text-[var(--foreground)]">
                          {typeof numValue === 'number' ? numValue.toFixed(4) : numValue}
                          <span className="text-[var(--muted)] text-xs ml-0.5">{info.unit}</span>
                        </span>
                      </div>
                    </div>
                  );
                })}

                {featureEntries.length === 0 && (
                  <div className="text-center py-8">
                    <Activity className="w-10 h-10 text-[var(--muted)] mx-auto mb-2 opacity-30" />
                    <p className="text-sm text-[var(--muted)]">No biomarker data available for this session</p>
                  </div>
                )}
              </div>
            </div>

            {/* Anomaly Score */}
            {session.anomaly_score !== undefined && (
              <div className="p-5 border-t border-[var(--border)]">
                <p className="text-label mb-2">Anomaly Detection</p>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--hover)]">
                  <div className="w-9 h-9 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <Brain className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[var(--foreground)]">Anomaly Score</p>
                    <p className="text-xs text-[var(--muted)]">Isolation Forest model output</p>
                  </div>
                  <span className="text-sm font-mono font-semibold text-orange-400">
                    {session.anomaly_score.toFixed(4)}
                  </span>
                </div>
              </div>
            )}

            {/* Advice */}
            {session.advice_text && (
              <div className="p-5 border-t border-[var(--border)]">
                <p className="text-label mb-2">AI Advice</p>
                <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/10">
                  <p className="text-sm text-[var(--foreground)] leading-relaxed">{session.advice_text}</p>
                </div>
              </div>
            )}

            {/* Bottom spacer for mobile */}
            <div className="h-8 md:h-4" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
