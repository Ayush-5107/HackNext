"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { DoctorPatient } from "@/types";

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const [patients, setPatients] = useState<DoctorPatient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newPatientUid, setNewPatientUid] = useState("");
  const [addMsg, setAddMsg] = useState("");
  const [addMsgType, setAddMsgType] = useState<"success" | "error" | "">("");
  const [filter, setFilter] = useState<"all" | "critical">("all");

  const fetchPatients = async () => {
    try {
      const res = await api.get("/doctor/patients");
      setPatients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientUid.trim()) return;
    try {
      const res = await api.post("/doctor/add-patient", { patient_uid: newPatientUid });
      setAddMsg(res.data.message);
      setAddMsgType("success");
      setNewPatientUid("");
      fetchPatients();
    } catch (err: any) {
      setAddMsg(err.response?.data?.detail || "Failed to add patient");
      setAddMsgType("error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="w-12 h-12 rounded-full border-4 border-[#b125c0]/30 border-t-[#90009f] animate-spin" />
      </div>
    );
  }

  const criticalCount = patients.filter(p => p.alert).length;
  const avgScore = patients.length > 0 
    ? Math.round(patients.reduce((sum, p) => sum + p.latest_score, 0) / patients.length)
    : 0;
    
  const filteredPatients = filter === "all" ? patients : patients.filter(p => p.alert);

  return (
    <div className="max-w-7xl mx-auto px-6 mt-8 pb-32 animate-fade-in-up">
      {/* Header */}
      <div className="mb-10 block">
        <h1 className="font-headline font-extrabold text-4xl text-[#1d1a22] mb-2 tracking-tight">Clinical Overview</h1>
        <p className="text-[#524251] font-body text-lg">Good morning, Dr. {user?.name.split(" ")[0]}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 stagger-children">
        
        {/* Left Column: Stats & Add Patient */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Main Stat Card */}
          <div className="bg-gradient-to-br from-[#0042c7] to-[#0056fd] rounded-[2rem] p-8 text-white shadow-xl shadow-[#0042c7]/20 relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
            
            <div className="relative z-10">
              <span className="material-symbols-outlined text-white/80 mb-4 text-3xl">coronavirus</span>
              <h2 className="font-headline font-extrabold text-3xl mb-1 mt-2">{criticalCount}</h2>
              <p className="font-label text-sm uppercase tracking-widest font-bold opacity-80 mb-6 border-b border-white/20 pb-4">Critical Alerts</p>
              
              <h2 className="font-headline font-extrabold text-3xl mb-1">{avgScore}</h2>
              <p className="font-label text-sm uppercase tracking-widest font-bold opacity-80">Roster Avg. Score</p>
            </div>
          </div>

          {/* Add Patient Card */}
          <div className="bg-white rounded-[2rem] p-6 shadow-md border border-[#f3ebf7]">
            <h3 className="font-headline font-bold text-lg text-[#1d1a22] mb-4">Register New Patient</h3>
            
            <form onSubmit={handleAddPatient} className="flex gap-2 mb-2">
              <input 
                type="text" 
                value={newPatientUid}
                onChange={(e) => setNewPatientUid(e.target.value)}
                placeholder="Enter Patient UID" 
                className="flex-1 bg-[#f9f1fd] border-none px-4 py-3 rounded-xl font-body focus:ring-0 text-[#1d1a22] text-sm"
              />
              <button 
                type="submit" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#90009f] to-[#b125c0] text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition-all shrink-0 shadow-md"
              >
                <span className="material-symbols-outlined text-xl">add</span>
              </button>
            </form>
            {addMsg && (
              <p className={`text-xs font-medium font-body px-1 ${addMsgType === "error" ? "text-red-500" : "text-green-600"}`}>
                {addMsg}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Patient Roster */}
        <div className="lg:col-span-8 bg-white rounded-[2rem] p-6 shadow-md border border-[#f3ebf7]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline font-bold text-xl text-[#1d1a22]">Patient Roster</h3>
            <div className="flex bg-[#f9f1fd] rounded-full p-1">
              <button 
                onClick={() => setFilter("all")}
                className={`px-4 py-1.5 rounded-full font-label text-[10px] font-bold uppercase tracking-widest transition-all ${filter === "all" ? "bg-white text-[#1d1a22] shadow-sm" : "text-[#847182]"}`}
              >
                All
              </button>
              <button 
                onClick={() => setFilter("critical")}
                className={`px-4 py-1.5 rounded-full font-label text-[10px] font-bold uppercase tracking-widest transition-all gap-1 flex items-center ${filter === "critical" ? "bg-[#ef4444]/10 text-[#ef4444]" : "text-[#847182]"}`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#ef4444]"></div>
                Critical ({criticalCount})
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredPatients.length === 0 ? (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-[#d6c0d2] text-5xl mb-4">clinical_notes</span>
                <p className="font-body text-[#847182]">No patients under your care match this criteria.</p>
              </div>
            ) : (
              filteredPatients.map(p => (
                <div key={p.patient_id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-[#fafafa] rounded-2xl hover:bg-[#f3ebf7]/50 transition-colors border border-transparent hover:border-[#f3ebf7] group cursor-pointer gap-4">
                  
                  <div className="flex items-center gap-4 w-full sm:w-1/3">
                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm flex items-center justify-center font-bold text-[#847182] bg-[#f9f1fd]">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-headline font-bold text-[#1d1a22] whitespace-nowrap">{p.name}</h4>
                      <p className="font-label text-[10px] font-bold text-[#847182] uppercase tracking-widest">
                        UID: {p.patient_id.substring(0,6)}...
                      </p>
                    </div>
                  </div>

                  <div className="w-full sm:w-1/3 flex flex-col justify-center px-2">
                    <div className="flex justify-between items-end mb-1">
                      <span className="font-label text-[10px] uppercase tracking-widest font-bold text-[#524251]">Vitals Index</span>
                      <span className="font-headline font-bold text-[#1d1a22] text-sm">{p.latest_score}</span>
                    </div>
                    <div className="w-full bg-[#e7e0eb] h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${p.alert ? 'bg-[#ef4444]' : 'bg-[#10b981]'}`} 
                        style={{ width: `${p.latest_score}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex justify-between sm:justify-end items-center gap-4 w-full sm:w-1/3">
                    {p.alert ? (
                      <span className="px-3 py-1 bg-[#ef4444]/10 text-[#ef4444] rounded-sm font-label text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 border border-[#ef4444]/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse"></span>
                        Critical
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-[#10b981]/10 text-[#10b981] rounded-sm font-label text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 border border-[#10b981]/20">
                        <span className="material-symbols-outlined text-[12px]">check</span>
                        Stable
                      </span>
                    )}
                    <span className="material-symbols-outlined text-[#847182] group-hover:text-[#90009f] transition-colors rounded-full bg-white p-1 shadow-sm opacity-0 group-hover:opacity-100 hidden sm:block">
                      chevron_right
                    </span>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
