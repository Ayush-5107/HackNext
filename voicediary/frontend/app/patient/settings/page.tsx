"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { Settings as SettingsIcon, Sun, Moon, User, Phone, Plus, Trash2, Save } from "lucide-react";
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
    <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <SettingsIcon className="w-6 h-6 text-violet-400" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {/* Profile */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-[var(--foreground)]">{user?.name}</p>
            <p className="text-sm text-[var(--muted)]">{user?.email}</p>
            <p className="text-xs text-violet-400 font-mono">ID: {user?.user_id}</p>
          </div>
        </div>
      </div>

      {/* App Settings */}
      <form onSubmit={handleSubmit(onSubmitSettings)} className="glass-card p-6 space-y-5">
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

      {/* SOS Contacts */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="font-semibold flex items-center gap-2">
          <Phone className="w-4 h-4 text-red-400" /> Emergency Contacts
        </h2>

        {contacts.map((c, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-[var(--hover)]">
            <div className="flex-1">
              <p className="text-sm font-medium">{c.name}</p>
              <p className="text-xs text-[var(--muted)]">{c.phone}</p>
            </div>
            <button onClick={() => removeContact(i)} className="text-red-400 hover:text-red-300">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        <div className="flex gap-2">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Name" className="flex-1" />
          <input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="Phone" className="flex-1" />
          <button onClick={addContact} className="btn-secondary">
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button onClick={saveContacts} disabled={saving} className="btn-primary w-full">
          <Save className="w-4 h-4" />
          Save Contacts
        </button>
      </div>
    </div>
  );
}
