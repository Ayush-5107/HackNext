"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  icon: string;
  label: string;
  href: string;
}

const patientNav: NavItem[] = [
  { icon: "auto_awesome", label: "Portal", href: "/patient/dashboard" },
  { icon: "insights", label: "Trends", href: "/patient/trends" },
  { icon: "forum", label: "AI Chat", href: "/patient/chat" },
  { icon: "description", label: "Insights", href: "/patient/insights" },
  { icon: "settings", label: "Settings", href: "/patient/settings" },
];

const doctorNav: NavItem[] = [
  { icon: "auto_awesome", label: "Portal", href: "/doctor/dashboard" },
  { icon: "settings", label: "Settings", href: "/patient/settings" },
];

export default function BottomNav({ role }: { role: "patient" | "doctor" | null }) {
  const pathname = usePathname();
  const navItems = role === "doctor" ? doctorNav : patientNav;

  if (!role) return null;

  return (
    <nav className="bg-white/70 backdrop-blur-xl fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-2 z-50 rounded-t-[3rem] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] md:hidden h-24">
      {navItems.map((item) => {
        const isActive = pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center px-4 py-2 rounded-full active:scale-90 transition-all ${
              isActive
                ? "bg-[#f3ebf7] text-[#90009f]"
                : "text-zinc-400 hover:bg-[#f9f1fd]"
            }`}
          >
            <span
              className="material-symbols-outlined mb-1"
              style={{
                fontVariationSettings: isActive
                  ? "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24"
                  : "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
              }}
            >
              {item.icon}
            </span>
            <span className="font-label font-medium text-[10px]">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
