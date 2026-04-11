"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import type { Session, User } from "@/types";
import Link from "next/link";
import { format } from "date-fns";

export default function ClientPage() {
  const params = useParams();
  const router = useRouter();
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
        router.push("/doctor/dashboard");
      }
      setLoading(false);
    };
    fetch();
  }, [patientId, router]);

  const latest = sessions[0] || null;

  const exportData = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/doctor/patient/${patientId}/export`, "_blank");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="w-12 h-12 rounded-full border-4 border-[#b125c0]/30 border-t-[#90009f] animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 mt-8 pb-32 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="flex items-center gap-6">
          <Link href="/doctor/dashboard" className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#524251] shadow-sm hover:shadow-md transition-all border border-[#f3ebf7]">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0042c7] to-[#0056fd] flex items-center justify-center text-white font-headline text-2xl font-extrabold shadow-lg shadow-[#0042c7]/20">
              {patient?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div>
              <h1 className="font-headline font-extrabold text-3xl text-[#1d1a22] tracking-tight">{patient?.name || "Patient Profile"}</h1>
              <p className="text-[#847182] font-label text-xs uppercase tracking-widest font-bold mt-1">
                UID: {patientId} · Age {patient?.age} · {patient?.location}
              </p>
            </div>
          </div>
        </div>
        <button onClick={exportData} className="flex flex-row items-center gap-2 px-6 py-3 rounded-full bg-white text-[#0042c7] border border-[#dce1ff] shadow-sm hover:bg-[#f9f1fd] transition-all font-label text-xs uppercase tracking-widest font-bold">
          <span className="material-symbols-outlined text-sm">download</span>
          Export Data
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8 stagger-children">
        {/* Core Vitals */}
        <div className="lg:col-span-1 bg-gradient-to-br from-[#0042c7] to-[#0056fd] rounded-[2rem] p-8 text-white shadow-xl shadow-[#0042c7]/20 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <h2 className="font-headline font-bold text-xl mb-1 mt-2">Latest Vitals</h2>
            <p className="font-label text-xs uppercase tracking-widest font-bold opacity-80 mb-6">Recorded {latest ? format(new Date(latest.timestamp), "MMM dd, yyyy") : "N/A"}</p>
            
            <div className="flex items-baseline gap-2 mb-4">
              <span className="font-headline font-extrabold text-6xl tracking-tighter">{latest?.health_score || 0}</span>
              <span className="font-body opacity-80">/ 100</span>
            </div>
            
            <div className="bg-white/15 px-4 py-2 rounded-xl flex items-center gap-2 max-w-fit">
              {latest?.alert_flag ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-[#ef4444] animate-pulse"></span>
                  <span className="font-label text-xs uppercase tracking-widest font-bold text-white">Critical Alert</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[14px]">check</span>
                  <span className="font-label text-xs uppercase tracking-widest font-bold text-white">Stable</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Sessions History Table */}
        <div className="lg:col-span-2 bg-white rounded-[2rem] p-6 shadow-md border border-[#f3ebf7]">
           <h3 className="font-headline font-bold text-lg text-[#1d1a22] mb-6">Recent Sessions ({sessions.length})</h3>
           
           <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left font-body">
              <thead>
                <tr className="border-b border-[#f3ebf7]">
                  <th className="pb-4 font-label text-[10px] uppercase tracking-widest font-bold text-[#847182] pl-4">Date</th>
                  <th className="pb-4 font-label text-[10px] uppercase tracking-widest font-bold text-[#847182]">Score</th>
                  <th className="pb-4 font-label text-[10px] uppercase tracking-widest font-bold text-[#847182]">Status</th>
                  <th className="pb-4 font-label text-[10px] uppercase tracking-widest font-bold text-[#847182]">Top Risk</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {sessions.map((s) => {
                  const topRisk = s.risk_flags 
                    ? Object.entries(s.risk_flags).sort((a, b) => b[1] - a[1])[0] 
                    : null;
                  
                  return (
                    <tr key={s.session_id} className="border-b border-[#f9f1fd] last:border-0 hover:bg-[#fafafa]">
                      <td className="py-4 pl-4 text-[#524251]">{format(new Date(s.timestamp), "MMM dd HH:mm")}</td>
                      <td className="py-4 font-headline font-bold text-[#1d1a22]">{s.health_score}</td>
                      <td className="py-4">
                        {s.alert_flag ? (
                          <span className="px-2 py-1 bg-[#ef4444]/10 text-[#ef4444] rounded-md font-label text-[10px] font-bold uppercase">Critical</span>
                        ) : (
                           <span className="px-2 py-1 bg-[#10b981]/10 text-[#10b981] rounded-md font-label text-[10px] font-bold uppercase">Stable</span>
                        )}
                      </td>
                      <td className="py-4 text-[#524251] capitalize">
                        {topRisk && topRisk[1] > 0.2 ? `${topRisk[0]} (${Math.round(topRisk[1]*100)}%)` : "None"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
           </div>
        </div>
      </div>
    </div>
  );
}
