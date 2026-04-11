"use client";

import { Phone } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import type { SOSContact } from "@/types";

export default function SOSButton() {
  const { user } = useAuthStore();
  const [showPanel, setShowPanel] = useState(false);

  const contacts: SOSContact[] = user?.sos_contacts || [];

  return (
    <>
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="fixed bottom-6 left-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30 flex items-center justify-center hover:scale-110 transition-transform active:scale-95 md:bottom-8 md:left-8"
        aria-label="SOS Emergency"
      >
        <Phone className="w-6 h-6" />
      </button>

      {showPanel && (
        <div className="fixed bottom-24 left-6 z-40 w-72 bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-xl p-4 md:left-8">
          <h3 className="text-sm font-bold text-red-400 mb-3 flex items-center gap-2">
            <Phone className="w-4 h-4" />
            Emergency Contacts
          </h3>
          {contacts.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              No emergency contacts set. Go to Settings to add contacts.
            </p>
          ) : (
            <ul className="space-y-2">
              {contacts.map((c, i) => (
                <li key={i} className="flex items-center justify-between p-2 rounded-lg bg-[var(--hover)]">
                  <span className="text-sm text-[var(--foreground)]">{c.name}</span>
                  <a
                    href={`tel:${c.phone}`}
                    className="text-sm text-green-400 font-medium hover:text-green-300"
                  >
                    {c.phone}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <button
            onClick={() => setShowPanel(false)}
            className="mt-3 w-full text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            Close
          </button>
        </div>
      )}
    </>
  );
}
