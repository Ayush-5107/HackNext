"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import VoiceRecorder from "@/components/recorder/VoiceRecorder";
import ScriptDisplay from "@/components/recorder/ScriptDisplay";
import { motion } from "framer-motion";
import { Mic, RefreshCw } from "lucide-react";

export default function RecordPage() {
  const { user } = useAuthStore();
  const [script, setScript] = useState("");
  const [language, setLanguage] = useState(user?.language || "english");
  const [loadingScript, setLoadingScript] = useState(true);

  const fetchScript = async () => {
    setLoadingScript(true);
    try {
      const res = await api.get(`/recording/script?language=${language}&patient_id=${user?.user_id || ""}`);
      setScript(res.data.script_text);
    } catch {
      const fallbacks: Record<string, string> = {
        english: "The morning light dances on still water. Breathe in the calm and speak your truth.",
        hindi: "सूरज की पहली किरण मन को शांत करती है। अपनी आवाज़ में सच्चाई लाओ।",
        marathi: "सकाळची शांतता मनाला स्पर्श करते। आपल्या आवाजात सत्य असू द्या।",
      };
      setScript(fallbacks[language] || fallbacks.english);
    }
    setLoadingScript(false);
  };

  useEffect(() => {
    fetchScript();
  }, [language]);

  const LANGUAGES = [
    { value: "english", label: "English", flag: "🇬🇧" },
    { value: "hindi", label: "Hindi", flag: "🇮🇳" },
    { value: "marathi", label: "Marathi", flag: "🇮🇳" },
  ] as const;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 mb-4 shadow-lg shadow-violet-500/20">
          <Mic className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-display text-[var(--foreground)]">Voice Lab</h1>
        <p className="text-sm text-[var(--muted)] mt-2 max-w-xs mx-auto">
          Read the script below while recording for your daily voice analysis
        </p>
      </motion.div>

      {/* Language selector */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center gap-2"
      >
        {LANGUAGES.map((lang) => (
          <button
            key={lang.value}
            onClick={() => setLanguage(lang.value)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl transition-all font-medium touch-target ${
              language === lang.value
                ? "bg-violet-500/15 text-violet-400 border border-violet-500/30 shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--border-strong)]"
            }`}
          >
            <span>{lang.flag}</span>
            {lang.label}
          </button>
        ))}
      </motion.div>

      {/* Script Display */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="relative"
      >
        <ScriptDisplay text={script} language={language} loading={loadingScript} />
        <button
          onClick={fetchScript}
          disabled={loadingScript}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-[var(--hover)] flex items-center justify-center text-[var(--muted)] hover:text-cyan-400 transition-colors touch-target"
          title="Get new script"
        >
          <RefreshCw className={`w-4 h-4 ${loadingScript ? 'animate-spin' : ''}`} />
        </button>
      </motion.div>

      {/* Voice Recorder */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <VoiceRecorder scriptText={script} />
      </motion.div>
    </div>
  );
}
