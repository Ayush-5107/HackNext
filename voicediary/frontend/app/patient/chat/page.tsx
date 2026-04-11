"use client";

import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { ChatMessage } from "@/types";

export default function AIChatPage() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const sendMessage = async (e?: React.FormEvent, presetMsg?: string) => {
    if (e) e.preventDefault();
    const text = presetMsg || input;
    if (!text.trim() || !user) return;

    const newMessage: ChatMessage = {
      thread_id: threadId || "new",
      sender_id: user.user_id,
      sender_role: user.role,
      message: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await api.post("/chat/message", {
        message: text,
        thread_id: threadId,
        context_patient_id: user.user_id,
      });
      if (!threadId) setThreadId(res.data.thread_id);
      setMessages((prev) => [
        ...prev,
        {
          thread_id: res.data.thread_id,
          sender_id: "bot",
          sender_role: "bot",
          message: res.data.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          thread_id: threadId || "err",
          sender_id: "bot",
          sender_role: "bot",
          message: "I'm having trouble connecting right now. Please try again soon.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "How am I doing?",
    "Explain my pitch score",
    "Sleep trends this week",
    "Activity vs Hydration",
  ];

  // ── Empty State (matching ai_chat_home_1 reference) ──
  if (messages.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 pt-24 pb-36 animate-fade-in-up">
        {/* Hero */}
        <section className="mb-12">
          <div className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-[var(--primary)]/10 via-[var(--secondary)]/5 to-transparent">
            <div className="relative z-10">
              <h1 className="font-headline text-4xl font-extrabold tracking-tight text-[var(--on-surface)] mb-4 leading-tight">
                How can I help you today?
              </h1>
              <p className="text-[var(--on-surface-variant)] text-lg leading-relaxed max-w-md font-body">
                Your personal wellness assistant is ready to analyze your data and offer mindful insights.
              </p>
            </div>
            <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-[var(--primary)]/20 blur-[80px] rounded-full" />
            <div className="absolute bottom-[-10%] left-[-10%] w-48 h-48 bg-[var(--secondary)]/10 blur-[60px] rounded-full" />
          </div>
        </section>

        {/* Suggested Questions */}
        <section className="mb-12">
          <h2 className="font-label text-xs font-bold uppercase tracking-widest text-[var(--on-surface-variant)] mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">lightbulb</span>
            Suggested Questions
          </h2>
          <div className="flex flex-wrap gap-3">
            {suggestions.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(undefined, q)}
                className="px-5 py-3 rounded-full bg-[var(--surface-container-lowest)] text-[var(--primary)] font-label font-semibold text-sm shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:bg-white hover:shadow-md transition-all active:scale-95"
              >
                {q}
              </button>
            ))}
          </div>
        </section>

        {/* Recent Conversations */}
        <section>
          <h2 className="font-label text-xs font-bold uppercase tracking-widest text-[var(--on-surface-variant)] mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">history</span>
            Recent Conversations
          </h2>
          <div className="space-y-3">
            {[
              { icon: "forum", title: "Morning Energy Routine", sub: '2 hours ago • "Try light stretching..."', iconColor: "var(--primary)" },
              { icon: "insights", title: "Deep Sleep Analysis", sub: '"Your REM cycles improved..."', iconColor: "var(--secondary)" },
              { icon: "auto_awesome", title: "Personalized Meal Plan", sub: 'Oct 24 • "Focus on complex carbs..."', iconColor: "#c084fc" },
            ].map((item) => (
              <div
                key={item.title}
                className="group p-5 rounded-2xl bg-[var(--surface-container-low)] hover:bg-[var(--surface-container)] transition-colors cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm" style={{ color: item.iconColor }}>
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[var(--on-surface)] font-body">{item.title}</h3>
                    <p className="text-sm text-[var(--on-surface-variant)] font-body">{item.sub}</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[var(--outline)] transition-transform group-hover:translate-x-1">chevron_right</span>
              </div>
            ))}
          </div>
        </section>

        {/* Floating Input Bar */}
        <div className="fixed bottom-32 md:bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-6 z-40">
          <div className="bg-white/70 backdrop-blur-2xl rounded-full p-2 shadow-xl ring-1 ring-black/[0.05] flex items-center gap-3">
            <form onSubmit={sendMessage} className="flex-1 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask SonicMed anything..."
                className="flex-1 bg-transparent border-none px-4 py-2 text-sm font-label font-medium text-[var(--on-surface-variant)] focus:ring-0 focus:border-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="w-10 h-10 rounded-full bg-[var(--primary)] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-[20px]">send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ── Active Chat State ──
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 h-[calc(100dvh-64px)] flex flex-col pt-20 pb-28 md:pb-6">
      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar">
        <div className="space-y-5 py-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 ${m.sender_role === "bot" ? "justify-start" : "justify-end"}`}>
              {m.sender_role === "bot" && (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-container)] flex items-center justify-center shrink-0 mt-1">
                  <span className="material-symbols-outlined text-white text-sm">auto_awesome</span>
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-3.5 font-body text-[15px] leading-relaxed ${
                  m.sender_role === "bot"
                    ? "bg-[var(--surface-container-low)] text-[var(--on-surface)] rounded-tl-sm"
                    : "bg-gradient-to-br from-[var(--primary)] to-[var(--primary-container)] text-white rounded-tr-sm"
                }`}
              >
                {m.message}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-container)] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-white text-sm animate-pulse">auto_awesome</span>
              </div>
              <div className="bg-[var(--surface-container-low)] rounded-2xl rounded-tl-sm px-5 py-3.5 flex items-center gap-1.5 h-12">
                <div className="w-2 h-2 rounded-full bg-[var(--primary)]/40 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-[var(--primary)]/60 animate-bounce" style={{ animationDelay: "0.2s" }} />
                <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-bounce" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Bar */}
      <div className="bg-white/70 backdrop-blur-2xl rounded-full p-2 shadow-xl ring-1 ring-black/[0.05] flex items-center gap-2 shrink-0 mx-2 md:mx-0">
        <form onSubmit={sendMessage} className="flex-1 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your voice health..."
            className="flex-1 bg-transparent border-none px-4 py-2 text-sm font-label font-medium text-[var(--on-surface)] placeholder:text-[var(--outline)] focus:ring-0 focus:border-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-10 h-10 rounded-full bg-[var(--primary)] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-40 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
