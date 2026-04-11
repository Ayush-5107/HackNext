export interface User {
  user_id: string;
  name: string;
  email: string;
  role: "patient" | "doctor";
  age: number;
  location: string;
  conditions: string[];
  language: "english" | "hindi" | "marathi";
  streaks: Streak;
  badges: Badge[];
  engagement: Engagement;
  settings: Settings;
  sos_contacts: SOSContact[];
}

export interface Streak {
  current: number;
  longest: number;
  last_recorded_date: string | null;
  freeze_available: boolean;
}

export interface Badge {
  id: string;
  name: string;
  earned: boolean;
  earned_date: string | null;
  progress: number;
  goal: number;
}

export interface Engagement {
  total_recordings: number;
  chatbot_interactions: number;
  dashboard_views: number;
}

export interface Settings {
  theme: "dark" | "light";
  font_size: "small" | "medium" | "large";
  language: "english" | "hindi" | "marathi";
  reminder_time: string;
}

export interface SOSContact {
  name: string;
  phone: string;
}

export interface RiskFlags {
  parkinson: number;
  asthma: number;
  cardiac: number;
  depression: number;
  stroke: number;
}

export interface Features {
  tremor: number;
  breathlessness: number;
  pitch_variation: number;
  speech_rate: number;
  pause_score: number;
  pause_count: number;
  pause_avg_duration: number;
  jitter: number;
  shimmer: number;
  mfcc_mean: number[];
  mfcc_std: number[];
  mfcc_distance: number;
}

export interface Session {
  session_id: string;
  patient_id: string;
  timestamp: string;
  health_score: number;
  score_band: "green" | "yellow" | "orange" | "red";
  risk_flags: RiskFlags;
  alert_flag: boolean;
  features?: Features;
  advice_text?: string;
  anomaly_score?: number;
}

export interface HealthScore {
  health_score: number;
  score_band: "green" | "yellow" | "orange" | "red";
  risk_flags: RiskFlags;
  alert_flag: boolean;
  alert_reason: string | null;
}

export interface ChatMessage {
  thread_id: string;
  sender_id: string;
  sender_role: "patient" | "doctor" | "bot";
  message: string;
  timestamp: string;
}

export interface DoctorPatient {
  patient_id: string;
  name: string;
  latest_score: number;
  alert: boolean;
  trend: "improving" | "stable" | "declining";
}

export interface TokenResponse {
  token: string;
  refresh_token: string;
  user_id: string;
  user_data: User;
}

export interface AdviceResponse {
  advice_text: string;
  generated_at: string;
}

export interface SummaryResponse {
  avg_score: number;
  trend: "improving" | "stable" | "declining";
  dominant_flag: string | null;
}
