"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Check, Copy, User, Heart, Globe } from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

const CONDITIONS_LIST = ["Parkinson's", "Asthma", "Cardiac", "Depression", "Other"];
const LANGUAGES = [
  { value: "english", label: "English", flag: "🇬🇧" },
  { value: "hindi", label: "हिंदी (Hindi)", flag: "🇮🇳" },
  { value: "marathi", label: "मराठी (Marathi)", flag: "🇮🇳" },
] as const;

export default function OnboardingPage() {
  const { user, setUser } = useAuthStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    age: user?.age || 25,
    location: user?.location || "",
    conditions: user?.conditions || ([] as string[]),
    language: user?.language || ("english" as string),
  });

  const handleConditionToggle = (condition: string) => {
    setFormData((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(condition)
        ? prev.conditions.filter((c) => c !== condition)
        : [...prev.conditions, condition],
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await api.put("/auth/onboarding", formData);
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      setStep(3);
    } catch {
      // Continue to success anyway since they can update later
      setStep(3);
    }
    setLoading(false);
  };

  const copyId = () => {
    navigator.clipboard.writeText(user?.user_id || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    // Step 0: Personal Info
    <motion.div key="step-0" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/20 flex items-center justify-center mx-auto mb-3">
          <User className="w-7 h-7 text-violet-400" />
        </div>
        <h2 className="text-xl font-bold">Tell us about yourself</h2>
        <p className="text-sm text-[var(--muted)] mt-1">This helps personalize your experience</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Full Name</label>
        <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Arjun Sharma" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Age</label>
        <input type="number" value={formData.age} onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Location</label>
        <input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Mumbai, India" />
      </div>
    </motion.div>,

    // Step 1: Conditions
    <motion.div key="step-1" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto mb-3">
          <Heart className="w-7 h-7 text-red-400" />
        </div>
        <h2 className="text-xl font-bold">Health Conditions</h2>
        <p className="text-sm text-[var(--muted)] mt-1">Select any conditions you want to monitor</p>
      </div>

      <div className="space-y-3">
        {CONDITIONS_LIST.map((condition) => (
          <label
            key={condition}
            className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
              formData.conditions.includes(condition)
                ? "border-violet-500 bg-violet-500/10"
                : "border-[var(--border)] hover:border-[var(--muted)]"
            }`}
          >
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
              formData.conditions.includes(condition) ? "bg-violet-500 border-violet-500" : "border-[var(--muted)]"
            }`}>
              {formData.conditions.includes(condition) && <Check className="w-3 h-3 text-white" />}
            </div>
            <input
              type="checkbox"
              checked={formData.conditions.includes(condition)}
              onChange={() => handleConditionToggle(condition)}
              className="sr-only"
            />
            <span className="text-sm font-medium">{condition}</span>
          </label>
        ))}
      </div>
    </motion.div>,

    // Step 2: Language
    <motion.div key="step-2" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-5">
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center mx-auto mb-3">
          <Globe className="w-7 h-7 text-cyan-400" />
        </div>
        <h2 className="text-xl font-bold">Language Preference</h2>
        <p className="text-sm text-[var(--muted)] mt-1">Choose your preferred language for scripts</p>
      </div>

      <div className="space-y-3">
        {LANGUAGES.map((lang) => (
          <label
            key={lang.value}
            className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
              formData.language === lang.value
                ? "border-cyan-500 bg-cyan-500/10"
                : "border-[var(--border)] hover:border-[var(--muted)]"
            }`}
          >
            <input
              type="radio"
              name="language"
              value={lang.value}
              checked={formData.language === lang.value}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              className="sr-only"
            />
            <span className="text-2xl">{lang.flag}</span>
            <span className="text-sm font-medium">{lang.label}</span>
          </label>
        ))}
      </div>
    </motion.div>,

    // Step 3: Success
    <motion.div key="step-3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6 py-8">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
        className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-cyan-500 flex items-center justify-center mx-auto"
      >
        <Check className="w-10 h-10 text-white" />
      </motion.div>

      <div>
        <h2 className="text-2xl font-bold">You&apos;re all set!</h2>
        <p className="text-[var(--muted)] mt-2">Your unique Patient ID:</p>
      </div>

      <div className="flex items-center justify-center gap-3">
        <span className="text-3xl font-mono font-bold tracking-widest gradient-text">
          {user?.user_id || "------"}
        </span>
        <button
          onClick={copyId}
          className="p-2 rounded-lg hover:bg-[var(--hover)] transition-colors"
        >
          {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5 text-[var(--muted)]" />}
        </button>
      </div>

      <p className="text-xs text-[var(--muted)]">Share this ID with your doctor to connect</p>

      <button
        onClick={() => router.push(user?.role === "doctor" ? "/doctor/dashboard" : "/patient/dashboard")}
        className="btn-primary"
      >
        Go to Dashboard
        <ChevronRight className="w-4 h-4" />
      </button>
    </motion.div>,
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md relative z-10">
        {/* Progress */}
        {step < 3 && (
          <div className="flex items-center gap-2 mb-8 px-4">
            {[0, 1, 2].map((s) => (
              <div key={s} className={`h-1 flex-1 rounded-full transition-colors ${s <= step ? "bg-violet-500" : "bg-[var(--border)]"}`} />
            ))}
          </div>
        )}

        <div className="glass-card p-8">
          <AnimatePresence mode="wait">
            {steps[step]}
          </AnimatePresence>

          {/* Navigation */}
          {step < 3 && (
            <div className="flex items-center justify-between mt-8">
              <button
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className="btn-secondary"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>

              {step < 2 ? (
                <button onClick={() => setStep(step + 1)} className="btn-primary">
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={loading} className="btn-primary">
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>Complete</>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
