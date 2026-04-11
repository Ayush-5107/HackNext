"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, X, Search } from "lucide-react";
import api from "@/lib/api";

interface AddPatientModalProps {
  open: boolean;
  onClose: () => void;
  onAdded: () => void;
}

export default function AddPatientModal({ open, onClose, onAdded }: AddPatientModalProps) {
  const [uid, setUid] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (uid.length !== 6) {
      setError("Please enter a valid 6-character Patient ID");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await api.post("/doctor/add-patient", { patient_uid: uid.toUpperCase() });
      setSuccess(true);
      setTimeout(() => {
        onAdded();
        onClose();
        setUid("");
        setSuccess(false);
      }, 1500);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      setError(axiosErr.response?.data?.detail || "Failed to add patient");
    }

    setLoading(false);
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="glass-card p-6 w-full max-w-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-violet-400" />
              <h3 className="font-semibold">Add Patient</h3>
            </div>
            <button onClick={onClose} className="text-[var(--muted)] hover:text-[var(--foreground)]">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Patient ID</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
                <input
                  value={uid}
                  onChange={(e) => setUid(e.target.value.toUpperCase().slice(0, 6))}
                  placeholder="e.g. A3X9KP"
                  className="pl-10 font-mono tracking-widest text-center text-lg"
                  maxLength={6}
                />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">Enter the 6-character Patient ID</p>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
            {success && <p className="text-sm text-green-400">Patient added successfully!</p>}

            <button
              onClick={handleSubmit}
              disabled={loading || uid.length !== 6}
              className="btn-primary w-full"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Link Patient
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
