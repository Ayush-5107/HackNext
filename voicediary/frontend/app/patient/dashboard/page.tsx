"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { Session, AdviceResponse } from "@/types";
import HealthScoreCard from "@/components/dashboard/HealthScoreCard";
import ConditionFlags from "@/components/dashboard/ConditionFlags";
import BiomarkerTrend from "@/components/dashboard/BiomarkerTrend";
import AdvicePanel from "@/components/dashboard/AdvicePanel";
import AlertBanner from "@/components/dashboard/AlertBanner";
import DetailsDrawer from "@/components/dashboard/DetailsDrawer";
import StreakWidget from "@/components/gamification/StreakWidget";
import SOSButton from "@/components/shared/SOSButton";
import ChatbotDrawer from "@/components/chatbot/ChatbotDrawer";
import { CONDITION_COLORS } from "@/lib/constants";
import { motion } from "framer-motion";
import { ChevronRight, Mic, History, Trophy } from "lucide-react";
import Link from "next/link";

export default function PatientDashboard() {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [advice, setAdvice] = useState<AdviceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [sessionsRes, adviceRes] = await Promise.allSettled([
          api.get(`/recording/sessions/${user.user_id}?limit=30`),
          api.get(`/advice/${user.user_id}`),
        ]);

        if (sessionsRes.status === "fulfilled") setSessions(sessionsRes.value.data);
        if (adviceRes.status === "fulfilled") setAdvice(adviceRes.value.data);

        // Fire-and-forget: increment dashboard views
        api.patch(`/settings/update`, {}).catch(() => {});
      } catch {
        // Graceful degradation
      }
      setLoading(false);
    };

    fetchData();
  }, [user]);

  const latest = sessions[0] || null;
  const riskFlags = latest?.risk_flags || { parkinson: 0, asthma: 0, cardiac: 0, depression: 0, stroke: 0 };

  const biomarkerCharts = [
    { title: "Tremor", dataKey: "tremor", color: CONDITION_COLORS.parkinson, threshold: 0.2 },
    { title: "Breathlessness", dataKey: "breathlessness", color: CONDITION_COLORS.asthma, threshold: 0.15 },
    { title: "Pitch Variation", dataKey: "pitch_variation", color: CONDITION_COLORS.depression, threshold: 0.25 },
    { title: "Jitter", dataKey: "jitter", color: CONDITION_COLORS.cardiac, threshold: 0.01 },
  ];

  const chartData = sessions.map((s) => ({
    timestamp: s.timestamp,
    tremor: s.features?.tremor || 0,
    breathlessness: s.features?.breathlessness || 0,
    pitch_variation: s.features?.pitch_variation || 0,
    jitter: s.features?.jitter || 0,
    shimmer: s.features?.shimmer || 0,
  }));

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-display text-[var(--foreground)]">
            Hey, {user?.name?.split(" ")[0] || "there"} <span className="inline-block animate-bounce">👋</span>
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">Your voice health at a glance</p>
        </div>
      </motion.div>

      {/* Alert Banner */}
      {latest?.alert_flag && latest.risk_flags && (
        <AlertBanner
          alertReason={Object.entries(latest.risk_flags).find(([, v]) => v > 0.65)?.[0] || ""}
          score={latest.health_score}
        />
      )}

      {/* Quick Actions - Mobile Only */}
      <div className="md:hidden flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
        <Link href="/patient/record" className="flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-500/15 to-cyan-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium">
          <Mic className="w-4 h-4" /> Record Now
        </Link>
        <Link href="/patient/history" className="flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--hover)] border border-[var(--border)] text-[var(--foreground)] text-sm font-medium">
          <History className="w-4 h-4 text-[var(--muted)]" /> View History
        </Link>
        <Link href="/patient/badges" className="flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--hover)] border border-[var(--border)] text-[var(--foreground)] text-sm font-medium">
          <Trophy className="w-4 h-4 text-yellow-400" /> Achievements
        </Link>
      </div>

      {/* ═══════════════════════════════════════
          Bento Grid Layout
          ═══════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Health Score - Prominent */}
        <div className="md:col-span-4 lg:col-span-3">
          <div
            className="cursor-pointer"
            onClick={() => latest && setSelectedSession(latest)}
          >
            <HealthScoreCard
              score={latest?.health_score || 0}
              band={latest?.score_band || "green"}
              loading={loading}
            />
            {latest && (
              <p className="text-[10px] text-[var(--muted)] text-center mt-2 flex items-center justify-center gap-1">
                Tap for details <ChevronRight className="w-3 h-3" />
              </p>
            )}
          </div>
        </div>

        {/* Right column: Conditions + Streak */}
        <div className="md:col-span-8 lg:col-span-9 space-y-4">
          <ConditionFlags riskFlags={riskFlags} loading={loading} />
          <StreakWidget streak={user?.streaks || { current: 0, longest: 0, last_recorded_date: null, freeze_available: true }} loading={loading} />
        </div>
      </div>

      {/* Biomarker Charts */}
      <div>
        <h2 className="text-heading text-[var(--foreground)] mb-3">Voice Biomarkers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {biomarkerCharts.map((chart) => (
            <BiomarkerTrend
              key={chart.dataKey}
              title={chart.title}
              dataKey={chart.dataKey}
              color={chart.color}
              threshold={chart.threshold}
              data={chartData}
              loading={loading}
            />
          ))}
        </div>
      </div>

      {/* Advice */}
      <AdvicePanel
        advice={advice?.advice_text || latest?.advice_text || ""}
        generatedAt={advice?.generated_at}
        loading={loading}
      />

      {/* Floating elements */}
      <SOSButton />
      <ChatbotDrawer />

      {/* Details Drawer */}
      <DetailsDrawer
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
      />
    </div>
  );
}
