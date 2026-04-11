"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import Link from "next/link";

export default function PatientDashboard() {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [advice, setAdvice] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        const [summaryRes, adviceRes] = await Promise.allSettled([
          api.get(`/analyze/summary/${user.user_id}`),
          api.get(`/advice/${user.user_id}`),
        ]);
        if (summaryRes.status === "fulfilled") setData(summaryRes.value.data);
        if (adviceRes.status === "fulfilled") setAdvice(adviceRes.value.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[80dvh]">
        <div className="w-10 h-10 rounded-full border-[3px] border-[#b125c0]/25 border-t-[#90009f] animate-spin" />
      </div>
    );
  }

  const score = Math.round(data?.avg_score || 72);
  const trend = data?.trend || "stable";

  return (
    <div className="max-w-7xl mx-auto px-6 pt-20 pb-8 animate-fade-in-up">
      {/* ── Hero: Health Score & Trends ── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
        {/* Health Score Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-container)] rounded-2xl p-8 text-white shadow-lg flex flex-col justify-between min-h-[340px]">
          <div>
            <h2 className="font-headline font-bold text-3xl mb-1">Portal Status</h2>
            <p className="font-body opacity-80 text-sm">Overall Wellness Score</p>
          </div>
          <div className="flex items-center justify-center py-6">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-[12px] border-white/20" />
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 192 192">
                <circle cx="96" cy="96" r="84" stroke="white" strokeWidth="12" fill="none"
                  strokeDasharray={528} strokeDashoffset={528 - (528 * score) / 100}
                  strokeLinecap="round" className="transition-all duration-1000 ease-out" />
              </svg>
              <div className="text-center">
                <span className="font-headline font-extrabold text-6xl">{score}</span>
                <p className="font-label text-xs tracking-widest uppercase mt-1">
                  {score >= 80 ? "Excellent" : score >= 60 ? "Good" : "Needs Attn"}
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center bg-white/10 backdrop-blur-md rounded-lg p-4">
            <span className="font-body text-sm capitalize">
              {trend === "improving" ? "+4% from last week" : trend === "declining" ? "-2% from last week" : "Stable this week"}
            </span>
            <span className="material-symbols-outlined">
              {trend === "improving" ? "trending_up" : trend === "declining" ? "trending_down" : "trending_flat"}
            </span>
          </div>
        </div>

        {/* Trends Chart Panel */}
        <div className="lg:col-span-7 bg-[var(--surface-container-low)] rounded-2xl p-8 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="font-headline font-bold text-2xl text-[var(--primary)]">Trends</h3>
              <p className="font-body text-[var(--on-surface-variant)] text-sm mt-1">7-Day Voice Biomarker Activity</p>
            </div>
            <span className="px-3 py-1 bg-[var(--primary)]/10 text-[var(--primary)] rounded-full font-label text-[10px] font-bold uppercase">Weekly</span>
          </div>
          <div className="h-48 w-full flex items-end justify-between gap-2 px-2">
            {[60, 45, 80, 65, 90, 70, 85].map((val, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-full transition-colors hover:bg-[var(--primary)] ${
                  i === 6 ? "bg-[var(--primary)]/40" : "bg-[var(--primary)]/20"
                }`}
                style={{ height: `${val}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-4 px-2 font-label text-[10px] text-[var(--on-surface-variant)] uppercase tracking-tighter">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>
      </section>

      {/* ── Biomarkers Bento Grid ── */}
      <section className="mb-10">
        <h3 className="font-headline font-bold text-2xl text-[var(--on-surface)] mb-6">Biometric Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: "vibration", label: "Tremor", sub: "Stability Index", value: "1.2", unit: "mm/s", pct: 15, color: "var(--secondary)" },
            { icon: "graphic_eq", label: "Pitch", sub: "Harmonic Ratio", value: "142", unit: "Hz", pct: 65, color: "var(--primary)" },
            { icon: "air", label: "Breath", sub: "Vital Capacity", value: "98", unit: "%", pct: 98, color: "#00A3A3" },
          ].map((card) => (
            <div key={card.label} className="bg-[var(--surface-container-lowest)] p-6 rounded-2xl shadow-sm border border-[var(--outline-variant)]/10">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4`} style={{ background: `color-mix(in srgb, ${card.color} 10%, transparent)`, color: card.color }}>
                <span className="material-symbols-outlined">{card.icon}</span>
              </div>
              <h4 className="font-headline font-bold text-lg mb-0.5">{card.label}</h4>
              <p className="font-label text-xs text-[var(--on-surface-variant)] uppercase tracking-widest mb-4">{card.sub}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-headline font-bold">{card.value}</span>
                <span className="text-sm text-[var(--on-surface-variant)] font-body">{card.unit}</span>
              </div>
              <div className="mt-4 w-full bg-[var(--surface-container-highest)] h-1 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${card.pct}%`, background: card.color }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI Advice & Quick Actions ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* AI Panel */}
        <div className="glass-card bg-[var(--primary-fixed)]/20 p-8 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-[var(--primary)]/10 rounded-full blur-3xl transition-transform group-hover:scale-110" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="material-symbols-outlined text-[var(--primary)]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              <h3 className="font-headline font-bold text-xl text-[var(--primary)]">AI Insights</h3>
            </div>
            <p className="font-body text-[var(--on-surface)] text-lg leading-relaxed mb-6">
              {advice?.advice_text ||
                '"Your vocal pitch stability has improved by 12% this morning. This correlates with your consistent sleep schedule. Consider a brief guided breathing session to maintain this momentum."'}
            </p>
            <Link href="/patient/insights" className="inline-block bg-[var(--primary)] text-white font-label text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-full shadow-lg hover:opacity-90 active:scale-95 transition-all">
              View Personalized Plan
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col gap-4">
          <h3 className="font-headline font-bold text-xl text-[var(--on-surface)] mb-2">Quick Actions</h3>
          <Link href="/patient/record" className="flex items-center justify-between w-full p-6 bg-[var(--surface-container-high)] rounded-2xl group hover:bg-[var(--primary)] hover:text-white transition-all duration-300 active:scale-[0.98]">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-2xl group-hover:text-white">mic</span>
              <div className="text-left">
                <span className="block font-headline font-bold">Record Voice Sample</span>
                <span className="text-xs font-body opacity-70">Analyze biomarkers in 30 seconds</span>
              </div>
            </div>
            <span className="material-symbols-outlined">chevron_right</span>
          </Link>
          <Link href="/patient/chat" className="flex items-center justify-between w-full p-6 bg-[var(--surface-container-high)] rounded-2xl group hover:bg-[var(--secondary)] hover:text-white transition-all duration-300 active:scale-[0.98]">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-2xl group-hover:text-white">medical_services</span>
              <div className="text-left">
                <span className="block font-headline font-bold">Chat with AI Assistant</span>
                <span className="text-xs font-body opacity-70">Ask questions about your health</span>
              </div>
            </div>
            <span className="material-symbols-outlined">chevron_right</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
