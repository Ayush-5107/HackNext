"use client";

import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TopBar() {
  const { user } = useAuthStore();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <nav className="bg-white/80 backdrop-blur-md fixed top-0 w-full z-50 flex items-center justify-between px-6 h-16">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[var(--primary)]/10 bg-[var(--surface-container-high)] flex items-center justify-center">
          <span className="font-headline font-bold text-sm text-[var(--primary)]">
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <span className="font-headline font-bold tracking-tight text-xl bg-gradient-to-r from-[#90009f] to-[#0042c7] bg-clip-text text-transparent">
          SonicMed
        </span>
      </div>

      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center gap-1">
        {(user.role === "doctor"
          ? [
              { label: "Portal", href: "/doctor/dashboard" },
              { label: "Settings", href: "/patient/settings" },
            ]
          : [
              { label: "Portal", href: "/patient/dashboard" },
              { label: "Trends", href: "/patient/trends" },
              { label: "AI Chat", href: "/patient/chat" },
              { label: "Insights", href: "/patient/insights" },
              { label: "Settings", href: "/patient/settings" },
            ]
        ).map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-2 rounded-full font-label text-xs font-semibold transition-all ${
                isActive
                  ? "bg-[#f3ebf7] text-[#90009f]"
                  : "text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-low)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <button className="text-[var(--outline)] hover:text-[var(--primary)] transition-colors active:scale-95">
        <span className="material-symbols-outlined">notifications</span>
      </button>
    </nav>
  );
}
