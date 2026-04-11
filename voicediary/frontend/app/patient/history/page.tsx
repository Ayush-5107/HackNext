"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { Session } from "@/types";
import DetailsDrawer from "@/components/dashboard/DetailsDrawer";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { Calendar, TrendingUp, TrendingDown, Minus, AlertTriangle, ChevronRight, Activity } from "lucide-react";

export default function HistoryPage() {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        const res = await api.get(`/recording/sessions/${user.user_id}?limit=50&days=90`);
        setSessions(res.data);
      } catch {
        // ignore
      }
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const bandColors: Record<string, string> = {
    green: "#4ade80", yellow: "#facc15", orange: "#fb923c", red: "#f87171",
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
        <h1 className="text-display mb-6">History</h1>
        <div className="space-y-3 stagger-children">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-5 h-20 skeleton" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-6"
      >
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
          <Calendar className="w-5 h-5 text-violet-400" />
        </div>
        <div className="flex-1">
          <h1 className="text-heading text-[var(--foreground)]">Recording History</h1>
          <p className="text-xs text-[var(--muted)]">{sessions.length} recording{sessions.length !== 1 ? 's' : ''} found</p>
        </div>
      </motion.div>

      {sessions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20"
        >
          <div className="w-16 h-16 rounded-2xl bg-[var(--hover)] flex items-center justify-center mx-auto mb-4">
            <Activity className="w-8 h-8 text-[var(--muted)] opacity-40" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">No Recordings Yet</h3>
          <p className="text-sm text-[var(--muted)] max-w-xs mx-auto">
            Start recording your voice to see your health history here.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session, idx) => {
            const prevScore = sessions[idx + 1]?.health_score;
            const trend = prevScore
              ? session.health_score > prevScore ? "up"
              : session.health_score < prevScore ? "down" : "same"
              : "same";
            const color = bandColors[session.score_band];

            return (
              <motion.div
                key={session.session_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => setSelectedSession(session)}
                className="glass-card-interactive p-4 flex items-center gap-4"
              >
                {/* Score Badge */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0"
                  style={{
                    backgroundColor: `${color}12`,
                    color,
                  }}
                >
                  {session.health_score}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {(() => {
                      try {
                        return format(parseISO(session.timestamp), "MMM dd, yyyy · h:mm a");
                      } catch {
                        return session.timestamp;
                      }
                    })()}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`status-dot status-dot-${session.score_band}`} />
                    <span className="text-xs text-[var(--muted)] capitalize">{session.score_band} zone</span>
                    {session.alert_flag && (
                      <span className="flex items-center gap-1 text-xs text-red-400 font-medium">
                        <AlertTriangle className="w-3 h-3" /> Alert
                      </span>
                    )}
                  </div>
                </div>

                {/* Trend + Arrow */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {trend === "up" && <TrendingUp className="w-4 h-4 text-green-400" />}
                  {trend === "down" && <TrendingDown className="w-4 h-4 text-red-400" />}
                  {trend === "same" && <Minus className="w-4 h-4 text-[var(--muted)]" />}
                  <ChevronRight className="w-4 h-4 text-[var(--muted)]" />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Details Drawer */}
      <DetailsDrawer
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
      />
    </div>
  );
}
