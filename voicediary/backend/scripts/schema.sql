-- VoiceDiary Supabase Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'doctor')),
    age INTEGER DEFAULT 25,
    location TEXT DEFAULT '',
    conditions TEXT[] DEFAULT '{}',
    language TEXT DEFAULT 'english' CHECK (language IN ('english', 'hindi', 'marathi')),
    
    -- Streaks (flattened)
    streak_current INTEGER DEFAULT 0,
    streak_longest INTEGER DEFAULT 0,
    last_recorded_date TEXT,
    freeze_available BOOLEAN DEFAULT TRUE,
    
    -- Badges as JSONB array
    badges JSONB DEFAULT '[]'::jsonb,
    
    -- Engagement counters
    total_recordings INTEGER DEFAULT 0,
    chatbot_interactions INTEGER DEFAULT 0,
    dashboard_views INTEGER DEFAULT 0,
    
    -- Settings (flattened)
    theme TEXT DEFAULT 'dark',
    font_size TEXT DEFAULT 'medium',
    setting_language TEXT DEFAULT 'english',
    reminder_time TEXT DEFAULT '08:00',
    
    -- SOS contacts as JSONB array
    sos_contacts JSONB DEFAULT '[]'::jsonb,
    
    -- Doctor-patient link
    doctor_id TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SESSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS sessions (
    session_id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    health_score REAL DEFAULT 0,
    score_band TEXT DEFAULT 'green' CHECK (score_band IN ('green', 'yellow', 'orange', 'red')),
    risk_flags JSONB DEFAULT '{"parkinson":0,"asthma":0,"cardiac":0,"depression":0,"stroke":0}'::jsonb,
    alert_flag BOOLEAN DEFAULT FALSE,
    features JSONB DEFAULT '{}'::jsonb,
    advice_text TEXT DEFAULT '',
    anomaly_score REAL DEFAULT 0,
    script_used TEXT DEFAULT ''
);

-- ============================================
-- CHAT MESSAGES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    thread_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    sender_role TEXT NOT NULL CHECK (sender_role IN ('patient', 'doctor', 'bot')),
    message TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_sessions_patient ON sessions(patient_id);
CREATE INDEX IF NOT EXISTS idx_sessions_timestamp ON sessions(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_chat_thread ON chat_messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_doctor ON users(doctor_id);

-- ============================================
-- ROW LEVEL SECURITY (disabled for service_role)
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Allow service_role full access
CREATE POLICY "Service role full access on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access on sessions" ON sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access on chat_messages" ON chat_messages FOR ALL USING (true) WITH CHECK (true);
