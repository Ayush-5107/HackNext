"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, Sparkles } from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { ChatMessage } from "@/types";

export default function ChatbotDrawer() {
  const { user } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      thread_id: threadId || "",
      sender_id: user?.user_id || "",
      sender_role: user?.role || "patient",
      message: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/chat/message", {
        message: userMsg.message,
        thread_id: threadId,
        context_patient_id: user?.user_id,
      });

      const { reply, thread_id: tid } = res.data;
      setThreadId(tid);

      const botMsg: ChatMessage = {
        thread_id: tid,
        sender_id: "bot",
        sender_role: "bot",
        message: reply,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const errMsg: ChatMessage = {
        thread_id: threadId || "",
        sender_id: "bot",
        sender_role: "bot",
        message: "Sorry, I couldn't process that. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    }

    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating button - positioned above bottom nav on mobile */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed z-40 w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 text-white shadow-lg shadow-violet-500/30 flex items-center justify-center hover:scale-110 transition-transform active:scale-95 bottom-24 right-4 md:bottom-8 md:right-8"
        aria-label="Chat with AI"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>

      {/* Drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop on mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />

            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed z-50 bg-[var(--card-solid)] flex flex-col shadow-2xl
                bottom-0 left-0 right-0 h-[75vh] rounded-t-2xl
                md:right-4 md:bottom-4 md:left-auto md:top-auto md:w-96 md:h-[600px] md:rounded-2xl md:border md:border-[var(--border)]"
            >
              {/* Handle bar for mobile */}
              <div className="md:hidden flex justify-center pt-2 pb-1">
                <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
              </div>

              {/* Header */}
              <div className="p-4 border-b border-[var(--border)] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-md">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-[var(--foreground)]">AI Health Assistant</h3>
                  <p className="text-[10px] text-[var(--muted)]">Powered by VoiceDiary AI</p>
                </div>
                <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-lg bg-[var(--hover)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors touch-target">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                {messages.length === 0 && (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 rounded-2xl bg-violet-500/10 flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="w-7 h-7 text-violet-400 opacity-60" />
                    </div>
                    <h4 className="text-sm font-semibold text-[var(--foreground)] mb-1">Ask me anything</h4>
                    <p className="text-xs text-[var(--muted)] max-w-[200px] mx-auto">
                      Get insights about your voice health, biomarkers, and daily wellness tips.
                    </p>

                    {/* Suggestion chips */}
                    <div className="flex flex-wrap gap-2 justify-center mt-6">
                      {["How's my health?", "Explain jitter", "Any tips?"].map((s) => (
                        <button
                          key={s}
                          onClick={() => { setInput(s); }}
                          className="px-3 py-2 text-xs rounded-xl bg-[var(--hover)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--border-strong)] transition-all"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg, i) => {
                  const isUser = msg.sender_role !== "bot";
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 text-sm leading-relaxed ${
                          isUser
                            ? "bg-gradient-to-r from-violet-500 to-cyan-500 text-white rounded-2xl rounded-br-md shadow-md"
                            : "bg-[var(--hover)] text-[var(--foreground)] rounded-2xl rounded-bl-md border border-[var(--border)]"
                        }`}
                      >
                        {msg.message}
                      </div>
                    </motion.div>
                  );
                })}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-[var(--hover)] p-3 rounded-2xl rounded-bl-md border border-[var(--border)]">
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-[var(--border)] safe-bottom">
                <div className="flex items-center gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message..."
                    className="flex-1"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!input.trim() || loading}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white disabled:opacity-30 hover:scale-105 active:scale-95 transition-transform touch-target shadow-md"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
