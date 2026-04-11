"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";
import type { DoctorPatient } from "@/types";
import Link from "next/link";

interface PatientCardProps {
  patient: DoctorPatient;
}

const TREND_ICONS = {
  improving: <TrendingUp className="w-4 h-4 text-green-400" />,
  declining: <TrendingDown className="w-4 h-4 text-red-400" />,
  stable: <Minus className="w-4 h-4 text-[var(--muted)]" />,
};

const TREND_COLORS = {
  improving: "text-green-400",
  declining: "text-red-400",
  stable: "text-[var(--muted)]",
};

export default function PatientCard({ patient }: PatientCardProps) {
  const scoreBand =
    patient.latest_score >= 80 ? "green" :
    patient.latest_score >= 60 ? "yellow" :
    patient.latest_score >= 40 ? "orange" : "red";

  const bandColors: Record<string, string> = {
    green: "#4ade80",
    yellow: "#facc15",
    orange: "#fb923c",
    red: "#f87171",
  };

  return (
    <Link href={`/doctor/patient/${patient.patient_id}`}>
      <motion.div
        whileHover={{ scale: 1.01 }}
        className={`glass-card p-5 cursor-pointer transition-all hover:border-violet-500/30 ${
          patient.alert ? "border-red-500/30" : ""
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
              {patient.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">{patient.name}</p>
              <p className="text-xs text-[var(--muted)]">#{patient.patient_id}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {patient.alert && <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />}

            <div className="text-right">
              <p className="text-xl font-bold" style={{ color: bandColors[scoreBand] }}>
                {patient.latest_score}
              </p>
              <div className={`flex items-center gap-1 text-xs ${TREND_COLORS[patient.trend]}`}>
                {TREND_ICONS[patient.trend]}
                <span className="capitalize">{patient.trend}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
