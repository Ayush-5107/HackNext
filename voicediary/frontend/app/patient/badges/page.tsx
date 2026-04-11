"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import type { Badge } from "@/types";
import BadgeGrid from "@/components/gamification/BadgeGrid";
import BadgeUnlockModal from "@/components/gamification/BadgeUnlockModal";
import StreakWidget from "@/components/gamification/StreakWidget";
import { Trophy } from "lucide-react";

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

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Trophy className="w-6 h-6 text-yellow-400" />
        <h1 className="text-2xl font-bold">Achievements</h1>
        <span className="text-sm text-[var(--muted)] ml-auto">{earnedCount}/{badges.length} earned</span>
      </div>

      {/* Streak */}
      <StreakWidget
        streak={user?.streaks || { current: 0, longest: 0, last_recorded_date: null, freeze_available: true }}
      />

      {/* Badges */}
      <BadgeGrid badges={badges} onBadgeClick={(b) => b.earned && setSelectedBadge(b)} />

      {/* Leaderboard */}
      {leaderboard.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4">🏅 Streak Leaderboard</h2>
          <div className="glass-card p-4">
            <div className="space-y-2">
              {leaderboard.map((entry) => (
                <div key={entry.rank} className="flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--hover)]">
                  <span className={`text-lg font-bold w-8 ${entry.rank <= 3 ? "text-yellow-400" : "text-[var(--muted)]"}`}>
                    {entry.rank <= 3 ? ["🥇", "🥈", "🥉"][entry.rank - 1] : `#${entry.rank}`}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">
                    {entry.initials}
                  </div>
                  <span className="text-sm text-[var(--foreground)] flex-1">{entry.initials}</span>
                  <span className="text-sm font-bold text-orange-400">🔥 {entry.streak}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Badge unlock modal */}
      <BadgeUnlockModal badge={selectedBadge} onClose={() => setSelectedBadge(null)} />
    </div>
  );
}
