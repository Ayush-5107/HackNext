"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import Link from "next/link";

export default function TrendsPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [days, setDays] = useState(7);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await api.get(`/analyze/${user.user_id}?days=${days}`);
        setData(res.data);
      } catch {
        console.error("Trends fetch error");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user, days]);

  if (isLoading && !data) {
    return (
      <div className="flex items-center justify-center h-[80dvh]">
        <div className="w-10 h-10 rounded-full border-[3px] border-[#b125c0]/25 border-t-[#90009f] animate-spin" />
      </div>
    );
  }

  const avgScore = Math.round(data?.avg_score || 84);
  const trend = data?.trend || "improving";

  return (
    <div className="max-w-7xl mx-auto px-6 pt-24 pb-32 animate-fade-in-up">
      {/* Header */}
      <section className="mb-10 space-y-2">
        <h2 className="font-headline text-4xl font-extrabold tracking-tight text-[var(--on-surface)]">Trends</h2>
        <p className="font-label text-[var(--on-surface-variant)]/80 text-lg">Your biometric evolution over time.</p>
      </section>

      {/* Time Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="inline-flex p-1 bg-[var(--surface-container)] rounded-full w-fit">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-6 py-2 rounded-full font-label text-sm font-semibold transition-all ${
                days === d
                  ? "bg-white text-[var(--primary)] shadow-sm"
                  : "text-[var(--on-surface-variant)] hover:text-[var(--primary)]"
              }`}
            >
              {d}-day
            </button>
          ))}
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-[var(--surface-container-low)] hover:bg-[var(--surface-container-high)] transition-colors text-[var(--primary)] font-label font-bold rounded-xl w-fit">
          <span className="material-symbols-outlined text-xl">calendar_today</span>
          Custom Range
        </button>
      </div>

      {/* Hero Chart Section — Bento Style */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {/* Large Wellness Score Chart */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-8 relative overflow-hidden flex flex-col justify-between min-h-[400px]">
          <div className="relative z-10">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-headline text-xl font-bold text-[var(--on-surface)]">Overall Wellness Score</h3>
                <p className="text-[var(--secondary)] font-label font-bold text-3xl mt-1">
                  {avgScore}<span className="text-sm font-medium text-[var(--on-surface-variant)]">/100</span>
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold font-label flex items-center gap-1 ${
                trend === "improving" ? "bg-green-100 text-green-700" : trend === "declining" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
              }`}>
                <span className="material-symbols-outlined text-sm">
                  {trend === "improving" ? "trending_up" : trend === "declining" ? "trending_down" : "trending_flat"}
                </span>
                {trend === "improving" ? "12%" : trend === "declining" ? "-5%" : "0%"}
              </div>
            </div>
          </div>
          {/* SVG Chart Visualization */}
          <div className="absolute bottom-0 left-0 w-full h-64 opacity-80 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#90009f" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#90009f" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0,150 Q100,80 200,120 T400,60 T600,100 T800,40 V200 H0 Z" fill="url(#chartGradient)" />
              <path d="M0,150 Q100,80 200,120 T400,60 T600,100 T800,40" fill="none" stroke="#90009f" strokeWidth="4" strokeLinecap="round" />
              <circle cx="200" cy="120" r="6" fill="#90009f" />
              <circle cx="400" cy="60" r="6" fill="#90009f" />
              <circle cx="600" cy="100" r="6" fill="#90009f" />
            </svg>
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-[var(--primary)] p-8 rounded-2xl text-white flex flex-col justify-between overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-[96px]">auto_awesome</span>
          </div>
          <div>
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mb-6">
              <span className="material-symbols-outlined">psychology</span>
            </div>
            <h3 className="font-headline text-2xl font-bold mb-4 leading-tight">Your pitch stability is peaking during morning sessions.</h3>
            <p className="text-white/80 font-body leading-relaxed">AI analysis suggests a strong correlation between your 7am hydration habits and vocal resonance markers.</p>
          </div>
          <Link href="/patient/insights" className="mt-8 py-3 bg-white text-[var(--primary)] font-label font-bold rounded-xl hover:bg-white/90 transition-all flex items-center justify-center gap-2">
            Full AI Report
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>

      {/* Biomarker Sparklines Grid */}
      <h3 className="font-headline text-2xl font-bold mb-6 text-[var(--on-surface)]">Detailed Biomarkers</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Tremor", value: "0.42", unit: "mm/s", icon: "vibration",
            color: "#90009f", iconBg: "var(--primary)",
            path: "M0,40 L20,35 L40,45 L60,25 L80,30 L100,10 L120,50 L140,40 L160,55 L180,20 L200,30"
          },
          {
            label: "Pitch Variation", value: "12.8", unit: "Hz", icon: "graphic_eq",
            color: "#0042c7", iconBg: "var(--secondary)",
            path: "M0,50 Q40,0 80,45 T160,20 T200,35"
          },
          {
            label: "Breath Capacity", value: "96", unit: "%", icon: "air",
            color: "#d946ef", iconBg: "#d946ef",
            path: "M0,10 C50,10 50,50 100,50 C150,50 150,10 200,10"
          },
        ].map((m) => (
          <div key={m.label} className="bg-[var(--surface-container-low)] p-6 rounded-2xl hover:bg-[var(--surface-container)] transition-colors group cursor-pointer">
            <div className="flex justify-between items-start mb-6">
              <div className="space-y-1">
                <p className="font-label text-sm text-[var(--on-surface-variant)] font-bold">{m.label}</p>
                <h4 className="text-2xl font-bold text-[var(--on-surface)]">
                  {m.value} <span className="text-xs font-medium opacity-60">{m.unit}</span>
                </h4>
              </div>
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `color-mix(in srgb, ${m.iconBg} 10%, transparent)`, color: m.iconBg }}>
                <span className="material-symbols-outlined text-lg">{m.icon}</span>
              </div>
            </div>
            <div className="h-16 w-full opacity-60 group-hover:opacity-100 transition-opacity">
              <svg className="w-full h-full" viewBox="0 0 200 60" preserveAspectRatio="none">
                <path d={m.path} fill="none" stroke={m.color} strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
