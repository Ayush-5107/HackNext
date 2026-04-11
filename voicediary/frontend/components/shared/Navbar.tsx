"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "next-themes";
import { useState } from "react";
import {
  Home,
  Mic,
  History,
  Trophy,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Stethoscope,
  Activity,
} from "lucide-react";

const PATIENT_NAV = [
  { href: "/patient/dashboard", label: "Dashboard", icon: Home },
  { href: "/patient/record", label: "Record", icon: Mic },
  { href: "/patient/history", label: "History", icon: History },
  { href: "/patient/badges", label: "Badges", icon: Trophy },
  { href: "/patient/settings", label: "Settings", icon: Settings },
];

const DOCTOR_NAV = [
  { href: "/doctor/dashboard", label: "Dashboard", icon: Home },
  { href: "/doctor/settings", label: "Settings", icon: Settings },
];

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems = user.role === "doctor" ? DOCTOR_NAV : PATIENT_NAV;

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <>
      {/* ═══════════════════════════════════════
          Desktop Sidebar
          ═══════════════════════════════════════ */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-64 flex-col glass-panel z-50">
        {/* Brand */}
        <div className="p-5 border-b border-[var(--border)]">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[var(--foreground)]">VoiceDiary</h1>
              <p className="text-[10px] text-[var(--muted)] tracking-wider uppercase">
                {user.role === "doctor" ? "Doctor Portal" : "Health Tracker"}
              </p>
            </div>
          </Link>
        </div>

        {/* Nav Items */}
        <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 touch-target ${
                  isActive
                    ? "bg-gradient-to-r from-violet-500/15 to-cyan-500/10 text-violet-400 border-l-2 border-l-violet-500 shadow-sm shadow-violet-500/5"
                    : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--hover)]"
                }`}
              >
                <item.icon className={`w-[18px] h-[18px] ${isActive ? 'text-violet-400' : ''}`} />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--border)] space-y-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
              {user.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--foreground)] truncate">{user.name}</p>
              <p className="text-[10px] text-[var(--muted)] flex items-center gap-1">
                {user.role === "doctor" ? <Stethoscope className="w-3 h-3" /> : null}
                {user.user_id}
              </p>
            </div>
          </div>

          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] rounded-lg hover:bg-[var(--hover)] transition-colors touch-target"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:text-red-300 rounded-lg hover:bg-red-500/10 transition-colors touch-target"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </nav>

      {/* ═══════════════════════════════════════
          Mobile Bottom Navigation
          ═══════════════════════════════════════ */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel border-t border-[var(--border)] safe-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 flex-1 py-2 rounded-xl transition-all duration-200 touch-target ${
                  isActive
                    ? "text-violet-400"
                    : "text-[var(--muted)]"
                }`}
              >
                <div className={`relative ${isActive ? '' : ''}`}>
                  {isActive && (
                    <div className="absolute -inset-2 bg-violet-500/15 rounded-xl" />
                  )}
                  <item.icon className={`w-5 h-5 relative z-10 ${isActive ? 'text-violet-400' : ''}`} />
                </div>
                <span className={`text-[10px] font-medium ${isActive ? 'text-violet-400' : ''}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}

          {/* More button for mobile */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex flex-col items-center justify-center gap-1 flex-1 py-2 rounded-xl transition-all text-[var(--muted)] touch-target"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>

      {/* ═══════════════════════════════════════
          Mobile "More" Menu Overlay
          ═══════════════════════════════════════ */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40" onClick={() => setMobileOpen(false)}>
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Panel slides up from bottom */}
          <div
            className="absolute bottom-20 left-3 right-3 glass-panel rounded-2xl p-4 space-y-2 safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            {/* User Info */}
            <div className="flex items-center gap-3 p-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold shadow-md">
                {user.name?.charAt(0)?.toUpperCase() || "?"}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--foreground)]">{user.name}</p>
                <p className="text-xs text-[var(--muted)]">{user.email}</p>
              </div>
            </div>

            <hr className="border-[var(--border)]" />

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[var(--foreground)] rounded-xl hover:bg-[var(--hover)] transition-colors touch-target"
            >
              {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-400" />}
              {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 rounded-xl hover:bg-red-500/10 transition-colors touch-target"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </>
  );
}
