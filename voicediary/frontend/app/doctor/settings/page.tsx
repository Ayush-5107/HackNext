"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { Settings as SettingsIcon, Save, User } from "lucide-react";

export default function DoctorSettingsPage() {
  const { user } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { register, handleSubmit } = useForm({
    defaultValues: {
      theme: user?.settings?.theme || "dark",
      font_size: user?.settings?.font_size || "medium",
      language: user?.settings?.language || "english",
      reminder_time: user?.settings?.reminder_time || "08:00",
    },
  });

  const onSubmit = async (data: Record<string, string>) => {
    setSaving(true);
    try {
      await api.put("/settings/update", data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // ignore
    }
    setSaving(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <SettingsIcon className="w-6 h-6 text-violet-400" />
        <h1 className="text-2xl font-bold">Doctor Settings</h1>
      </div>

      {/* Profile */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-[var(--foreground)]">Dr. {user?.name}</p>
            <p className="text-sm text-[var(--muted)]">{user?.email}</p>
            <p className="text-xs text-violet-400 font-mono">ID: {user?.user_id}</p>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 space-y-5">
        <h2 className="font-semibold flex items-center gap-2">
          <User className="w-4 h-4" /> Preferences
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Theme</label>
            <select {...register("theme")}>
              <option value="dark">🌙 Dark</option>
              <option value="light">☀️ Light</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Font Size</label>
            <select {...register("font_size")}>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Language</label>
            <select {...register("language")}>
              <option value="english">English</option>
              <option value="hindi">Hindi</option>
              <option value="marathi">Marathi</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Reminder Time</label>
            <input type="time" {...register("reminder_time")} />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          Save Settings
        </button>
        {saved && <span className="text-sm text-green-400 ml-3">✓ Saved!</span>}
      </form>
    </div>
  );
}
