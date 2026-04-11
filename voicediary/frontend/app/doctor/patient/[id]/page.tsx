"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import type { Session, User } from "@/types";
import HealthScoreCard from "@/components/dashboard/HealthScoreCard";
import ConditionFlags from "@/components/dashboard/ConditionFlags";
import BiomarkerTrend from "@/components/dashboard/BiomarkerTrend";
import { CONDITION_COLORS } from "@/lib/constants";
import { ArrowLeft, Download, User as UserIcon } from "lucide-react";
import Link from "next/link";

export default function DoctorPatientPage() {
  const params = useParams();
  const patientId = params.id as string;
  const [patient, setPatient] = useState<User | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/doctor/patient/${patientId}?days=30`);
        setPatient(res.data.patient_data);
        setSessions(res.data.sessions);
      } catch {
        // ignore
      }
      setLoading(false);
    };
    fetch();
  }, [patientId]);

  const latest = sessions[0] || null;
  const riskFlags = latest?.risk_flags || { parkinson: 0, asthma: 0, cardiac: 0, depression: 0, stroke: 0 };

  const chartData = sessions.map((s) => ({
    timestamp: s.timestamp,
    tremor: s.features?.tremor || 0,
    breathlessness: s.features?.breathlessness || 0,
    pitch_variation: s.features?.pitch_variation || 0,
    jitter: s.features?.jitter || 0,
    shimmer: s.features?.shimmer || 0,
  }));

  const exportData = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL}/doctor/patient/${patientId}/export`, "_blank");
  };

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-6xl mx-auto">
        <div className="h-8 w-48 bg-[var(--hover)] rounded animate-pulse mb-6" />
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card h-60 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/doctor/dashboard" className="text-[var(--muted)] hover:text-[var(--foreground)]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold">
              {patient?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div>
              <h1 className="text-xl font-bold">{patient?.name || "Patient"}</h1>
              <p className="text-sm text-[var(--muted)]">#{patientId} · Age {patient?.age} · {patient?.location}</p>
            </div>
          </div>
        </div>
        <button onClick={exportData} className="btn-secondary">
          <Download className="w-4 h-4" />
          Export Data
        </button>
      </div>

      {/* Score + Conditions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <HealthScoreCard
          score={latest?.health_score || 0}
          band={latest?.score_band || "green"}
        />
        <div className="md:col-span-2">
          <ConditionFlags riskFlags={riskFlags} />
        </div>
      </div>

      {/* Biomarker Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: "Tremor", dataKey: "tremor", color: CONDITION_COLORS.parkinson, threshold: 0.2 },
          { title: "Breathlessness", dataKey: "breathlessness", color: CONDITION_COLORS.asthma, threshold: 0.15 },
          { title: "Pitch Variation", dataKey: "pitch_variation", color: CONDITION_COLORS.depression, threshold: 0.25 },
          { title: "Jitter", dataKey: "jitter", color: CONDITION_COLORS.cardiac, threshold: 0.01 },
        ].map((chart) => (
          <BiomarkerTrend
            key={chart.dataKey}
            title={chart.title}
            dataKey={chart.dataKey}
            color={chart.color}
            threshold={chart.threshold}
            data={chartData}
          />
        ))}
      </div>

      {/* Session History */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-4">{sessions.length} Sessions (Last 30 Days)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--muted)] border-b border-[var(--border)]">
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Score</th>
                <th className="pb-3 font-medium">Band</th>
                <th className="pb-3 font-medium">Alert</th>
                <th className="pb-3 font-medium">Top Risk</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => {
                const topRisk = s.risk_flags
                  ? Object.entries(s.risk_flags).sort((a, b) => b[1] - a[1])[0]
                  : null;

                return (
                  <tr key={s.session_id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-3">{new Date(s.timestamp).toLocaleDateString()}</td>
                    <td className="py-3 font-bold">{s.health_score}</td>
                    <td className="py-3 capitalize">{s.score_band}</td>
                    <td className="py-3">{s.alert_flag ? "⚠️" : "✓"}</td>
                    <td className="py-3 capitalize">{topRisk ? `${topRisk[0]} (${Math.round(topRisk[1] * 100)}%)` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
