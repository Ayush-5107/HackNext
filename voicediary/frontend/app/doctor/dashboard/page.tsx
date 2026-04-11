"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { DoctorPatient } from "@/types";
import PatientCard from "@/components/doctor/PatientCard";
import AddPatientModal from "@/components/doctor/AddPatientModal";
import ChatbotDrawer from "@/components/chatbot/ChatbotDrawer";
import { Users, UserPlus, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const [patients, setPatients] = useState<DoctorPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await api.get("/doctor/patients");
      setPatients(res.data);
    } catch {
      // ignore
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const alertCount = patients.filter((p) => p.alert).length;

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Dr. {user?.name?.split(" ").slice(-1) || "Doctor"}&apos;s Portal
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">{patients.length} patients linked</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <UserPlus className="w-4 h-4" />
          Add Patient
        </button>
      </div>

      {/* Alert Summary */}
      {alertCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <p className="text-sm text-red-400">
            <strong>{alertCount} patient{alertCount > 1 ? "s" : ""}</strong> require attention
          </p>
        </motion.div>
      )}

      {/* Patient List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card p-5 h-20 animate-pulse" />
          ))}
        </div>
      ) : patients.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-12 h-12 text-[var(--muted)] mx-auto mb-3 opacity-30" />
          <p className="text-[var(--muted)]">No patients linked yet. Add a patient using their 6-digit ID.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {patients
            .sort((a, b) => (b.alert ? 1 : 0) - (a.alert ? 1 : 0))
            .map((patient) => (
              <PatientCard key={patient.patient_id} patient={patient} />
            ))}
        </div>
      )}

      <AddPatientModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdded={fetchPatients}
      />
      <ChatbotDrawer />
    </div>
  );
}
