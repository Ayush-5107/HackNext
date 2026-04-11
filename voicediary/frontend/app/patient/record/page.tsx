"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import VoiceRecorder from "@/components/recorder/VoiceRecorder";
import ScriptDisplay from "@/components/recorder/ScriptDisplay";
import { Mic } from "lucide-react";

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

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 mb-4">
          <Mic className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Voice Recording</h1>
        <p className="text-sm text-[var(--muted)] mt-1">Read the script below while recording your voice</p>
      </div>

      {/* Language selector */}
      <div className="flex justify-center gap-2">
        {(["english", "hindi", "marathi"] as const).map((lang) => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            className={`px-4 py-2 text-sm rounded-xl transition-all capitalize ${
              language === lang
                ? "bg-violet-500/20 text-violet-400 border border-violet-500/30"
                : "text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      <ScriptDisplay text={script} language={language} loading={loadingScript} />
      <VoiceRecorder scriptText={script} />
    </div>
  );
}
