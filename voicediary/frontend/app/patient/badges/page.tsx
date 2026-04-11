"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { Badge } from "@/types";
import BadgeGrid from "@/components/gamification/BadgeGrid";
import BadgeUnlockModal from "@/components/gamification/BadgeUnlockModal";
import StreakWidget from "@/components/gamification/StreakWidget";
import { Trophy, Flame, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function BadgesPage() {
  const { user } = useAuthStore();
  const [badges, setBadges] = useState<Badge[]>(user?.badges || []);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const [leaderboard, setLeaderboard] = useState<{ rank: number; initials: string; streak: number }[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchBadges = async () => {
      try {
        const res = await api.post("/badges/check", { patient_id: user.user_id });
        setBadges(res.data.all_badges || user.badges);
      } catch {
        setBadges(user.badges);
      }
    };

    const fetchLeaderboard = async () => {
      try {
        const res = await api.get("/leaderboard?limit=10");
        setLeaderboard(res.data);
      } catch {
        // ignore
      }
    };

    fetchBadges();
    fetchLeaderboard();
  }, [user]);

  const earnedCount = badges.filter((b) => b.earned).length;
  const totalBadges = badges.length || 1;
  const progressPct = Math.round((earnedCount / totalBadges) * 100);

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
          <Trophy className="w-5 h-5 text-yellow-400" />
        </div>
        <div className="flex-1">
          <h1 className="text-heading text-[var(--foreground)]">Achievements</h1>
          <p className="text-xs text-[var(--muted)]">{earnedCount} of {badges.length} earned</p>
        </div>
      </motion.div>

      {/* Progress Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass-card p-5"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
            <Target className="w-7 h-7 text-yellow-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[var(--foreground)]">Overall Progress</p>
            <p className="text-xs text-[var(--muted)]">{progressPct}% complete</p>
          </div>
          <span className="text-2xl font-bold gradient-text">{earnedCount}/{badges.length}</span>
        </div>
        <div className="h-2 bg-[var(--hover)] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-400"
            initial={{ width: "0%" }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1, delay: 0.3 }}
          />
        </div>
      </motion.div>

      {/* Streak */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <StreakWidget
          streak={user?.streaks || { current: 0, longest: 0, last_recorded_date: null, freeze_available: true }}
        />
      </motion.div>

      {/* Badges Grid */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <BadgeGrid badges={badges} onBadgeClick={(b) => b.earned && setSelectedBadge(b)} />
      </motion.div>

      {/* Leaderboard */}
      {leaderboard.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Flame className="w-5 h-5 text-orange-400" />
            <h2 className="text-heading text-[var(--foreground)]">Streak Leaderboard</h2>
          </div>
          <div className="glass-card overflow-hidden">
            <div className="divide-y divide-[var(--border)]">
              {leaderboard.map((entry) => (
                <div key={entry.rank} className="flex items-center gap-3 p-4 hover:bg-[var(--hover)] transition-colors">
                  <span className={`text-lg font-bold w-8 text-center ${entry.rank <= 3 ? "text-yellow-400" : "text-[var(--muted)]"}`}>
                    {entry.rank <= 3 ? ["🥇", "🥈", "🥉"][entry.rank - 1] : `#${entry.rank}`}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shadow-md">
                    {entry.initials}
                  </div>
                  <span className="text-sm text-[var(--foreground)] flex-1 font-medium">{entry.initials}</span>
                  <span className="text-sm font-bold text-orange-400 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> {entry.streak}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Badge unlock modal */}
      <BadgeUnlockModal badge={selectedBadge} onClose={() => setSelectedBadge(null)} />
    </div>
  );
}
