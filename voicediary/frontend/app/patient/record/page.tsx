"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import VoiceRecorder from "@/components/recorder/VoiceRecorder";
import ScriptDisplay from "@/components/recorder/ScriptDisplay";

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
    { value: "english", label: "English" },
    { value: "hindi", label: "Hindi" },
    { value: "marathi", label: "Marathi" },
  ] as const;

  return (
    <div className="max-w-2xl mx-auto px-6 pt-24 pb-32 animate-fade-in-up">
      {/* Header */}
      <header className="mb-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-container)] mb-6 shadow-lg">
          <span className="material-symbols-outlined text-white text-3xl">mic</span>
        </div>
        <h1 className="text-4xl font-extrabold font-headline text-[var(--on-surface)] tracking-tight mb-2">Voice Lab</h1>
        <p className="text-[var(--on-surface-variant)] font-body text-lg max-w-md mx-auto">
          Read the script while recording for your daily voice analysis.
        </p>
      </header>

      {/* Language Selector */}
      <div className="flex justify-center gap-3 mb-8">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.value}
            onClick={() => setLanguage(lang.value)}
            className={`px-5 py-2.5 rounded-full font-label text-sm font-bold transition-all shadow-sm ${
              language === lang.value
                ? "bg-[var(--primary)] text-white"
                : "bg-[var(--surface-container-lowest)] text-[var(--on-surface-variant)] hover:bg-[var(--surface-container)]"
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        <div className="relative">
          <ScriptDisplay text={script} language={language} loading={loadingScript} />
          <button
            onClick={fetchScript}
            disabled={loadingScript}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[var(--surface-container-low)] flex items-center justify-center text-[var(--primary)] hover:bg-[var(--surface-container)] transition-colors active:scale-95 disabled:opacity-50"
            title="Get new script"
          >
            <span className={`material-symbols-outlined text-[20px] ${loadingScript ? 'animate-spin' : ''}`}>sync</span>
          </button>
        </div>

        <VoiceRecorder scriptText={script} />
      </div>
    </div>
  );
}
