-- ══════════════════════════════════════════════════════════════
-- GradeX — Database schema migration
-- Run this in your Supabase SQL Editor (or as a migration)
-- ══════════════════════════════════════════════════════════════

-- Enable UUID support
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ──────────────── PROFILES ────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  branch        TEXT NOT NULL DEFAULT '',
  year          INTEGER NOT NULL DEFAULT 1,
  target_cgpa   REAL NOT NULL DEFAULT 8.0,
  xp            INTEGER NOT NULL DEFAULT 0,
  level         INTEGER NOT NULL DEFAULT 1,
  streak        INTEGER NOT NULL DEFAULT 0,
  last_checkin  TIMESTAMPTZ,
  avatar_initials TEXT NOT NULL DEFAULT 'ST',
  is_mentor     BOOLEAN NOT NULL DEFAULT FALSE,
  subjects      TEXT[] DEFAULT '{}',
  timetable_url TEXT,
  class_start_time TEXT DEFAULT '09:00',
  student_type  TEXT NOT NULL DEFAULT 'college' CHECK (student_type IN ('school', 'college')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ──────────────── PREDICTIONS ────────────────
CREATE TABLE IF NOT EXISTS predictions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  attendance      REAL NOT NULL DEFAULT 0,
  internal_marks  REAL NOT NULL DEFAULT 0,
  study_hours     REAL NOT NULL DEFAULT 0,
  assignment_rate REAL NOT NULL DEFAULT 0,
  prev_sem_marks  REAL,
  unit_test_marks REAL,
  homework_completion REAL,
  class_participation REAL,
  target_score    REAL NOT NULL DEFAULT 0,
  predicted_score REAL NOT NULL DEFAULT 0,
  gap             REAL NOT NULL DEFAULT 0,
  feasibility     REAL NOT NULL DEFAULT 0,
  risk_level      TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
  biggest_weakness TEXT NOT NULL DEFAULT '',
  ai_vibe_check   TEXT DEFAULT '',
  roadmap_json    JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_predictions_user ON predictions(user_id, created_at DESC);

ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own predictions"  ON predictions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own predictions" ON predictions FOR INSERT WITH CHECK (auth.uid() = user_id);


-- ──────────────── QUIZ ATTEMPTS ────────────────
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject     TEXT NOT NULL,
  score       INTEGER NOT NULL DEFAULT 0,
  total       INTEGER NOT NULL DEFAULT 0,
  difficulty  TEXT NOT NULL DEFAULT 'medium',
  weak_topics TEXT[] DEFAULT '{}',
  xp_earned   INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_quiz_user ON quiz_attempts(user_id, created_at DESC);

ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own quizzes"  ON quiz_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quizzes" ON quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);


-- ──────────────── CHECK-INS ────────────────
CREATE TABLE IF NOT EXISTS checkins (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mood        INTEGER NOT NULL DEFAULT 3 CHECK (mood BETWEEN 1 AND 5),
  energy      INTEGER NOT NULL DEFAULT 3 CHECK (energy BETWEEN 1 AND 5),
  study_hours REAL NOT NULL DEFAULT 0,
  notes       TEXT DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_checkins_user ON checkins(user_id, created_at DESC);

ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own checkins"  ON checkins FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkins" ON checkins FOR INSERT WITH CHECK (auth.uid() = user_id);


-- ──────────────── COMMUNITY POSTS ────────────────
CREATE TABLE IF NOT EXISTS posts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  subject     TEXT NOT NULL DEFAULT 'General',
  upvotes     INTEGER NOT NULL DEFAULT 0,
  is_solved   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_posts_created ON posts(created_at DESC);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read posts"    ON posts FOR SELECT USING (TRUE);
CREATE POLICY "Users can insert posts"   ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON posts FOR UPDATE USING (auth.uid() = user_id);


-- ──────────────── REPLIES ────────────────
CREATE TABLE IF NOT EXISTS replies (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id     UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  body        TEXT NOT NULL DEFAULT '',
  upvotes     INTEGER NOT NULL DEFAULT 0,
  is_ai       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_replies_post ON replies(post_id, created_at);

ALTER TABLE replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read replies"  ON replies FOR SELECT USING (TRUE);
CREATE POLICY "Users can insert replies" ON replies FOR INSERT WITH CHECK (auth.uid() = user_id OR is_ai = TRUE);


-- ──────────────── LEADERBOARD VIEW ────────────────
CREATE OR REPLACE VIEW leaderboard AS
SELECT
  id,
  name,
  avatar_initials,
  xp,
  level,
  streak,
  branch,
  student_type,
  ROW_NUMBER() OVER (ORDER BY xp DESC) AS rank
FROM profiles
WHERE xp > 0
ORDER BY xp DESC
LIMIT 100;
