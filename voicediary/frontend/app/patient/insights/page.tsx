"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";

export default function InsightsPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [advice, setAdvice] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [summaryRes, adviceRes] = await Promise.all([
          api.get(`/analyze/summary/${user.user_id}`),
          api.get(`/advice/${user.user_id}`)
        ]);
        
        setData(summaryRes.data);
        setAdvice(adviceRes.data);
      } catch (error) {
        console.error("Insights data fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="w-12 h-12 rounded-full border-4 border-[#b125c0]/30 border-t-[#90009f] animate-spin" />
      </div>
    );
  }

  const score = Math.round(data.avg_score || 0);

  return (
    <div className="max-w-7xl mx-auto px-6 mt-8 pb-32 animate-fade-in-up">
      <div className="mb-8 block">
        <h1 className="font-headline font-extrabold text-4xl text-[#1d1a22] mb-2 tracking-tight">Intelligence Hub</h1>
        <p className="text-[#524251] font-body text-lg">Weekly synthesis & action plan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 stagger-children">
        {/* Weekly Report Card */}
        <div className="col-span-1 lg:col-span-4 lg:row-span-2">
          <div className="bg-gradient-to-br from-[#90009f] to-[#b125c0] rounded-[2rem] p-8 text-white shadow-xl shadow-[#90009f]/10 h-full relative overflow-hidden">
            <div className="absolute top-[-20%] right-[-20%] w-[300px] h-[300px] bg-white/10 rounded-full blur-[60px] pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col h-full">
              <div className="mb-8">
                <h2 className="font-headline font-extrabold text-2xl mb-1 mt-4">Weekly Report</h2>
                <p className="font-body opacity-80 text-sm">Generated for {user?.name}</p>
              </div>

              <div className="flex-1 space-y-6">
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-label text-xs uppercase tracking-widest font-bold opacity-80">Vitality Index</span>
                    <span className="font-headline font-extrabold text-2xl">{score}%</span>
                  </div>
                  <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-white h-full" style={{ width: `${score}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-label text-xs uppercase tracking-widest font-bold opacity-80">Focus Score</span>
                    <span className="font-headline font-extrabold text-2xl">88%</span>
                  </div>
                  <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-white h-full" style={{ width: '88%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-label text-xs uppercase tracking-widest font-bold opacity-80">Recovery</span>
                    <span className="font-headline font-extrabold text-xl">Optimal</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/20">
                <p className="font-body text-sm leading-relaxed opacity-90 italic">
                  "{advice?.advice_text || 'Your biomarkers indicate a strong baseline. Consistent rest is recommended.'}"
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="col-span-1 lg:col-span-8 flex flex-col gap-6">
          <h3 className="font-headline font-bold text-xl text-[#1d1a22]">Sentinel Alerts</h3>
          
          {data.dominant_flag ? (
            <div className="bg-white rounded-[2rem] p-6 shadow-md border-l-4 border-l-[#ef4444] border-t border-r border-b border-[#f3ebf7] flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-12 h-12 rounded-full bg-[#ef4444]/10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[#ef4444]">warning</span>
              </div>
              <div className="flex-1">
                <h4 className="font-headline font-bold text-[#1d1a22]">Elevated Risk Flag: <span className="capitalize">{data.dominant_flag}</span></h4>
                <p className="font-body text-sm text-[#524251] mt-1">
                  Our system has noticed a concerning pattern in your voice biomarkers. Please consult a physician.
                </p>
              </div>
              <button className="px-6 py-2 rounded-full border border-[#ede6f1] font-label text-xs font-bold uppercase tracking-widest text-[#1d1a22] hover:bg-[#fafafa]">
                Review Data
              </button>
            </div>
          ) : (
            <div className="bg-[#f9f1fd] rounded-[2rem] p-6 flex items-center gap-4">
              <span className="material-symbols-outlined text-[#10b981] text-3xl">check_circle</span>
              <p className="font-body text-[#1d1a22]">No critical alerts. Your biomarkers are currently within stable ranges.</p>
            </div>
          )}

          {/* Action Plan */}
          <h3 className="font-headline font-bold text-xl text-[#1d1a22] mt-4">Personalized Path</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-[2rem] p-6 shadow-md border border-[#f3ebf7] hover:-translate-y-1 transition-transform cursor-pointer group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-[#90009f]/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#90009f] text-sm">self_improvement</span>
                </div>
                <span className="material-symbols-outlined text-[#847182] group-hover:text-[#90009f]">arrow_outward</span>
              </div>
              <h4 className="font-headline font-bold text-[#1d1a22] mb-1">Guided Breathing</h4>
              <p className="font-body text-xs text-[#524251]">5 min session to stabilize tremor</p>
            </div>
            
            <div className="bg-white rounded-[2rem] p-6 shadow-md border border-[#f3ebf7] hover:-translate-y-1 transition-transform cursor-pointer group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-[#0042c7]/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#0042c7] text-sm">bedtime</span>
                </div>
                <span className="material-symbols-outlined text-[#847182] group-hover:text-[#0042c7]">arrow_outward</span>
              </div>
              <h4 className="font-headline font-bold text-[#1d1a22] mb-1">Sleep Preparation</h4>
              <p className="font-body text-xs text-[#524251]">Audio routine to optimize rest</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
