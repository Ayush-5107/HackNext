"use client";

import { Phone, X, Shield } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import type { SOSContact } from "@/types";
import { motion, AnimatePresence } from "framer-motion";

export default function SOSButton() {
  const { user } = useAuthStore();
  const [showPanel, setShowPanel] = useState(false);

  const contacts: SOSContact[] = user?.sos_contacts || [];

  return (
    <>
      {/* SOS button - positioned above bottom nav on mobile */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="fixed z-40 w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30 flex items-center justify-center hover:scale-110 transition-transform active:scale-95 bottom-24 left-4 md:bottom-8 md:left-8"
        aria-label="SOS Emergency"
      >
        <Shield className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {showPanel && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPanel(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />

            {/* Panel */}
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
              className="fixed z-50 w-[calc(100%-2rem)] max-w-xs bg-[var(--card-solid)] border border-[var(--border)] rounded-2xl shadow-2xl p-5 bottom-40 left-4 md:bottom-24 md:left-8"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Emergency Contacts
                </h3>
                <button onClick={() => setShowPanel(false)} className="w-7 h-7 rounded-lg bg-[var(--hover)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] touch-target">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {contacts.length === 0 ? (
                <div className="text-center py-4">
                  <Phone className="w-8 h-8 text-[var(--muted)] mx-auto mb-2 opacity-30" />
                  <p className="text-sm text-[var(--muted)]">
                    No emergency contacts set.
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1">Go to Settings to add contacts.</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {contacts.map((c, i) => (
                    <li key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--hover)]">
                      <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 text-sm font-bold">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-[var(--foreground)] block truncate">{c.name}</span>
                      </div>
                      <a
                        href={`tel:${c.phone}`}
                        className="px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 text-xs font-semibold hover:bg-green-500/20 transition-colors"
                      >
                        Call
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
