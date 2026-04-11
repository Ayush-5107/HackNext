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
import StreakWidget from "@/components/gamification/StreakWidget";
import SOSButton from "@/components/shared/SOSButton";
import ChatbotDrawer from "@/components/chatbot/ChatbotDrawer";
import { CONDITION_COLORS } from "@/lib/constants";

export default function PatientDashboard() {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [advice, setAdvice] = useState<AdviceResponse | null>(null);
  const [loading, setLoading] = useState(true);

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
    { title: "Shimmer", dataKey: "shimmer", color: CONDITION_COLORS.stroke, threshold: 0.05 },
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
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            Welcome back, {user?.name?.split(" ")[0] || "Patient"} 👋
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">Here&apos;s your voice health overview</p>
        </div>
      </div>

      {/* Alert Banner */}
      {latest?.alert_flag && latest.risk_flags && (
        <AlertBanner
          alertReason={Object.entries(latest.risk_flags).find(([, v]) => v > 0.65)?.[0] || ""}
          score={latest.health_score}
        />
      )}

      {/* Top row: Score + Streak */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <HealthScoreCard
          score={latest?.health_score || 0}
          band={latest?.score_band || "green"}
          loading={loading}
        />
        <div className="md:col-span-2 space-y-4">
          <ConditionFlags riskFlags={riskFlags} loading={loading} />
          <StreakWidget streak={user?.streaks || { current: 0, longest: 0, last_recorded_date: null, freeze_available: true }} loading={loading} />
        </div>
      </div>

      {/* Biomarker Charts */}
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

      {/* Advice */}
      <AdvicePanel
        advice={advice?.advice_text || latest?.advice_text || ""}
        generatedAt={advice?.generated_at}
        loading={loading}
      />

      {/* Floating elements */}
      <SOSButton />
      <ChatbotDrawer />
    </div>
  );
}
