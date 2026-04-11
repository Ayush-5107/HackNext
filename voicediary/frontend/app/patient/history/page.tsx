"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { Session } from "@/types";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { Calendar, TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";

export default function HistoryPage() {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      try {
        const res = await api.get(`/recording/sessions/${user.user_id}?limit=50&days=90`);
        setSessions(res.data);
      } catch {
        // ignore
      }
      setLoading(false);
    };
    fetch();
  }, [user]);

  const bandColors: Record<string, string> = {
    green: "#4ade80", yellow: "#facc15", orange: "#fb923c", red: "#f87171",
  };

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Recording History</h1>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-5 h-20 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Calendar className="w-6 h-6 text-violet-400" />
        <h1 className="text-2xl font-bold">Recording History</h1>
        <span className="text-sm text-[var(--muted)] ml-auto">{sessions.length} recordings</span>
      </div>

      {sessions.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-[var(--muted)] mx-auto mb-3 opacity-30" />
          <p className="text-[var(--muted)]">No recordings yet. Start recording to see your history!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session, idx) => {
            const prevScore = sessions[idx + 1]?.health_score;
            const trend = prevScore
              ? session.health_score > prevScore ? "up"
              : session.health_score < prevScore ? "down" : "same"
              : "same";

            return (
              <motion.div
                key={session.session_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card p-5 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold"
                    style={{
                      backgroundColor: `${bandColors[session.score_band]}15`,
                      color: bandColors[session.score_band],
                    }}
                  >
                    {session.health_score}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {(() => {
                        try {
                          return format(parseISO(session.timestamp), "MMM dd, yyyy • h:mm a");
                        } catch {
                          return session.timestamp;
                        }
                      })()}
                    </p>
                    <p className="text-xs text-[var(--muted)] capitalize">{session.score_band} zone</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {session.alert_flag && <AlertTriangle className="w-4 h-4 text-red-400" />}
                  {trend === "up" && <TrendingUp className="w-4 h-4 text-green-400" />}
                  {trend === "down" && <TrendingDown className="w-4 h-4 text-red-400" />}
                  {trend === "same" && <Minus className="w-4 h-4 text-[var(--muted)]" />}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
