"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { Settings as SettingsIcon, User, Phone, Plus, Trash2, Save, Shield, Palette, Bell } from "lucide-react";
import { motion } from "framer-motion";

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [contacts, setContacts] = useState(user?.sos_contacts || []);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");

  const { register, handleSubmit } = useForm({
    defaultValues: {
      theme: user?.settings?.theme || "dark",
      font_size: user?.settings?.font_size || "medium",
      language: user?.settings?.language || "english",
      reminder_time: user?.settings?.reminder_time || "08:00",
    },
  });

  const onSubmitSettings = async (data: Record<string, string>) => {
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

  const addContact = () => {
    if (!newName || !newPhone) return;
    setContacts([...contacts, { name: newName, phone: newPhone }]);
    setNewName("");
    setNewPhone("");
  };

  const removeContact = (idx: number) => {
    setContacts(contacts.filter((_, i) => i !== idx));
  };

  const saveContacts = async () => {
    setSaving(true);
    try {
      await api.put("/settings/sos", { contacts });
      const updatedUser = { ...user, sos_contacts: contacts };
      setUser(updatedUser as typeof user & { sos_contacts: typeof contacts });
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // ignore
    }
    setSaving(false);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
          <SettingsIcon className="w-5 h-5 text-violet-400" />
        </div>
        <div>
          <h1 className="text-heading text-[var(--foreground)]">Settings</h1>
          <p className="text-xs text-[var(--muted)]">Manage your profile and preferences</p>
        </div>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass-card p-5"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-violet-500/20">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[var(--foreground)] text-lg">{user?.name}</p>
            <p className="text-sm text-[var(--muted)] truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 font-medium capitalize">
                {user?.role}
              </span>
              <span className="text-[10px] text-[var(--muted)] font-mono">{user?.user_id}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* App Settings */}
      <motion.form
        onSubmit={handleSubmit(onSubmitSettings)}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-5 space-y-5"
      >
        <div className="flex items-center gap-2 mb-1">
          <Palette className="w-4 h-4 text-cyan-400" />
          <h2 className="font-semibold text-[var(--foreground)]">Preferences</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-label mb-2 block">Theme</label>
            <select {...register("theme")}>
              <option value="dark">🌙 Dark</option>
              <option value="light">☀️ Light</option>
            </select>
          </div>
          <div>
            <label className="text-label mb-2 block">Font Size</label>
            <select {...register("font_size")}>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
          <div>
            <label className="text-label mb-2 block">Language</label>
            <select {...register("language")}>
              <option value="english">🇬🇧 English</option>
              <option value="hindi">🇮🇳 Hindi</option>
              <option value="marathi">🇮🇳 Marathi</option>
            </select>
          </div>
          <div>
            <label className="text-label mb-2 block flex items-center gap-1.5">
              <Bell className="w-3 h-3" /> Reminder Time
            </label>
            <input type="time" {...register("reminder_time")} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>
          {saved && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-sm text-green-400 font-medium"
            >
              ✓ Saved!
            </motion.span>
          )}
        </div>
      </motion.form>

      {/* SOS Contacts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-card p-5 space-y-4"
      >
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-4 h-4 text-red-400" />
          <h2 className="font-semibold text-[var(--foreground)]">Emergency Contacts</h2>
          <span className="text-xs text-[var(--muted)] ml-auto">{contacts.length} contact{contacts.length !== 1 ? 's' : ''}</span>
        </div>

        {contacts.length === 0 && (
          <div className="text-center py-6">
            <Phone className="w-8 h-8 text-[var(--muted)] mx-auto mb-2 opacity-30" />
            <p className="text-sm text-[var(--muted)]">No emergency contacts added yet</p>
          </div>
        )}

        {contacts.map((c, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--hover)]">
            <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 text-sm font-bold">
              {c.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--foreground)]">{c.name}</p>
              <p className="text-xs text-[var(--muted)]">{c.phone}</p>
            </div>
            <button onClick={() => removeContact(i)} className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-500/10 transition-colors touch-target">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        <div className="flex gap-2">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Name" className="flex-1" />
          <input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="Phone" className="flex-1" />
          <button onClick={addContact} className="btn-secondary flex-shrink-0 touch-target" disabled={!newName || !newPhone}>
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button onClick={saveContacts} disabled={saving} className="btn-primary w-full">
          <Save className="w-4 h-4" />
          Save Contacts
        </button>
      </motion.div>
    </div>
  );
}
