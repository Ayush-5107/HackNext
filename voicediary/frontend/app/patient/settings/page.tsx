"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="max-w-2xl mx-auto px-6 pt-24 pb-32 animate-fade-in-up">
      {/* Hero Section */}
      <header className="mb-10 text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-extrabold font-headline text-[var(--on-surface)] tracking-tight mb-2">Settings</h1>
        <p className="text-[var(--on-surface-variant)] font-label text-lg">Personalize your SonicMed experience.</p>
      </header>

      {/* Profile Quick Card */}
      <section className="mb-8">
        <div className="bg-[var(--surface-container-low)] rounded-2xl p-6 flex items-center justify-between group transition-all hover:bg-[var(--surface-container)] cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[var(--primary)]/10 rounded-full text-[var(--primary)]">
              <span className="material-symbols-outlined">person</span>
            </div>
            <div>
              <h2 className="text-xl font-bold font-headline text-[var(--on-surface)]">{user.name}</h2>
              <p className="text-sm font-label text-[var(--on-surface-variant)]">{user.email}</p>
            </div>
          </div>
          <div className="p-2 rounded-full hover:bg-white active:scale-90 transition-all">
            <span className="material-symbols-outlined text-[var(--primary)]">chevron_right</span>
          </div>
        </div>
      </section>

      {/* Main Settings List */}
      <div className="space-y-4">
        {/* App Preferences */}
        <div className="pt-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]/60 font-label mb-4 px-2">App Preferences</h3>
          <div className="space-y-2">
            {/* Notifications */}
            <button className="w-full text-left bg-[var(--surface-container-lowest)] p-5 rounded-2xl flex items-center justify-between group hover:bg-[var(--surface-container-low)] transition-all">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-[var(--secondary)]">notifications_active</span>
                <span className="font-medium font-body text-[var(--on-surface)]">Notifications</span>
              </div>
              <span className="text-xs font-label text-[var(--on-surface-variant)] bg-[var(--surface-container)] px-3 py-1 rounded-full">Active</span>
            </button>
            {/* Language */}
            <button className="w-full text-left bg-[var(--surface-container-lowest)] p-5 rounded-2xl flex items-center justify-between group hover:bg-[var(--surface-container-low)] transition-all">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-[var(--secondary)]">language</span>
                <span className="font-medium font-body text-[var(--on-surface)]">Language</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-label text-[var(--on-surface-variant)] capitalize">{user.language || "English"}</span>
                <span className="material-symbols-outlined text-[var(--outline-variant)]">navigate_next</span>
              </div>
            </button>
            {/* Appearance */}
            <div className="w-full bg-[var(--surface-container-lowest)] p-5 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-[var(--secondary)]">dark_mode</span>
                <span className="font-medium font-body text-[var(--on-surface)]">Appearance</span>
              </div>
              <div className="flex items-center bg-[var(--surface-container)] p-1 rounded-full">
                <button className="px-4 py-1 rounded-full bg-white text-xs font-bold font-label text-[var(--primary)] shadow-sm">Light</button>
                <button className="px-4 py-1 rounded-full text-xs font-bold font-label text-[var(--on-surface-variant)]">Dark</button>
              </div>
            </div>
          </div>
        </div>

        {/* Trust & Safety */}
        <div className="pt-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]/60 font-label mb-4 px-2">Trust &amp; Safety</h3>
          <div className="space-y-2">
            <button className="w-full text-left bg-[var(--surface-container-lowest)] p-5 rounded-2xl flex items-center justify-between group hover:bg-[var(--surface-container-low)] transition-all">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-[var(--secondary)]">accessibility_new</span>
                <span className="font-medium font-body text-[var(--on-surface)]">Accessibility</span>
              </div>
              <span className="material-symbols-outlined text-[var(--outline-variant)]">navigate_next</span>
            </button>
            <button className="w-full text-left bg-[var(--surface-container-lowest)] p-5 rounded-2xl flex items-center justify-between group hover:bg-[var(--surface-container-low)] transition-all">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-[var(--secondary)]">shield</span>
                <span className="font-medium font-body text-[var(--on-surface)]">Privacy &amp; Security</span>
              </div>
              <span className="material-symbols-outlined text-[var(--outline-variant)]">navigate_next</span>
            </button>
            <button className="w-full text-left bg-[var(--surface-container-lowest)] p-5 rounded-2xl flex items-center justify-between group hover:bg-[var(--surface-container-low)] transition-all border border-transparent hover:border-[var(--primary)]/10">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-[var(--error)]">emergency_share</span>
                <span className="font-medium font-body text-[var(--on-surface)]">Emergency Contacts</span>
              </div>
              <span className="material-symbols-outlined text-[var(--outline-variant)]">navigate_next</span>
            </button>
          </div>
        </div>
      </div>

      {/* Logout */}
      <div className="mt-12 flex flex-col items-center gap-6">
        <button
          onClick={handleLogout}
          className="w-full py-4 px-8 rounded-2xl bg-[var(--surface-container-high)] text-[var(--error)] font-headline font-bold flex items-center justify-center gap-3 transition-all active:scale-[0.98] hover:bg-[var(--error)]/5"
        >
          <span className="material-symbols-outlined">logout</span>
          Logout from Account
        </button>
        <div className="text-center">
          <p className="text-[10px] font-label text-[var(--on-surface-variant)]/40 uppercase tracking-[0.2em]">SonicMed Sanctuary v1.0.0</p>
          <p className="text-[10px] font-label text-[var(--on-surface-variant)]/40 mt-1">Made with light for your well-being</p>
        </div>
      </div>
    </div>
  );
}
