export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "VoiceDiary";

export const BADGE_DEFINITIONS: Record<
  string,
  { name: string; description: string; icon: string }
> = {
  first_step:     { name: "First Step",     description: "Record your first voice sample",                icon: "👣" },
  on_fire:        { name: "On Fire",        description: "7-day recording streak",                       icon: "🔥" },
  committed:      { name: "Committed",      description: "14-day recording streak",                      icon: "💪" },
  health_warrior: { name: "Health Warrior",  description: "30-day recording streak",                      icon: "🛡️" },
  iron_voice:     { name: "Iron Voice",     description: "60-day recording streak",                      icon: "🗣️" },
  legendary:      { name: "Legendary",      description: "90-day recording streak — you're unstoppable!", icon: "👑" },
  weekly_wonder:  { name: "Weekly Wonder",  description: "Record every day for a week",                  icon: "⭐" },
  monthly_master: { name: "Monthly Master", description: "25 recordings in a month",                     icon: "🏆" },
  perfect_month:  { name: "Perfect Month",  description: "Record every day of the month",                icon: "💎" },
  chatterbox:     { name: "Chatterbox",     description: "Chat with AI assistant 10 times",              icon: "💬" },
  doctors_pet:    { name: "Doctor's Pet",   description: "Link with a doctor",                           icon: "🩺" },
  safety_first:   { name: "Safety First",   description: "Add an SOS emergency contact",                 icon: "🆘" },
  personalised:   { name: "Personalised",   description: "Complete your profile",                        icon: "✨" },
  night_owl:      { name: "Night Owl",      description: "Record after 10 PM",                           icon: "🦉" },
  early_bird:     { name: "Early Bird",     description: "Record before 7 AM",                           icon: "🐦" },
  data_nerd:      { name: "Data Nerd",      description: "View your dashboard 20 times",                 icon: "📊" },
  improving:      { name: "Improving",      description: "7 consecutive days of improving scores",       icon: "📈" },
  stable:         { name: "Stable",         description: "Stay in green zone for 14 days",               icon: "💚" },
  team_player:    { name: "Team Player",    description: "Link 5 patients (doctors only)",               icon: "🤝" },
  thorough:       { name: "Thorough",       description: "Review all patients in a week (doctors only)", icon: "🔍" },
};

export const SCORE_BANDS = {
  green:  { min: 80, color: "var(--score-green)",  bg: "var(--score-green-bg)",  label: "Healthy" },
  yellow: { min: 60, color: "var(--score-yellow)", bg: "var(--score-yellow-bg)", label: "Mild Concern" },
  orange: { min: 40, color: "var(--score-orange)", bg: "var(--score-orange-bg)", label: "Moderate Risk" },
  red:    { min: 0,  color: "var(--score-red)",    bg: "var(--score-red-bg)",    label: "High Risk" },
} as const;

export const CONDITION_LABELS: Record<string, string> = {
  parkinson:  "Parkinson's",
  asthma:     "Asthma",
  cardiac:    "Cardiac",
  depression: "Depression",
  stroke:     "Stroke",
};

export const CONDITION_COLORS: Record<string, string> = {
  parkinson:  "#a78bfa",
  asthma:     "#60a5fa",
  cardiac:    "#f87171",
  depression: "#fbbf24",
  stroke:     "#34d399",
};
