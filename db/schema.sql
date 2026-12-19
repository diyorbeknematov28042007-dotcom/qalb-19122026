-- Run once on a dedicated project, using a migration/admin connection.
-- All tables live outside the public Data API schema.
CREATE SCHEMA IF NOT EXISTS qalb;
REVOKE ALL ON SCHEMA qalb FROM PUBLIC;
CREATE TABLE IF NOT EXISTS qalb.accounts (
 id uuid PRIMARY KEY,
 username text NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_]{5,32}$'),
 password_hash text NOT NULL,
 telegram_id text UNIQUE,
 name text CHECK (char_length(name) BETWEEN 1 AND 50),
 gender text CHECK (gender IN ('female','male','other')),
 birth_date date,
 goal text,
 language text NOT NULL DEFAULT 'uz' CHECK (language IN ('uz','ru')),
 onboarded boolean NOT NULL DEFAULT false,
 reminders boolean NOT NULL DEFAULT false,
 reminder_time time NOT NULL DEFAULT '09:00',
 timezone text NOT NULL DEFAULT 'Asia/Tashkent',
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS qalb.sessions (
 token_hash text PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON qalb.sessions(user_id);
CREATE TABLE IF NOT EXISTS qalb.telegram_proofs (
 token_hash text PRIMARY KEY, telegram_id text NOT NULL, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS qalb.telegram_replays (
 fingerprint text PRIMARY KEY, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS qalb.couples (
 id uuid PRIMARY KEY,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS qalb.couple_members (
 user_id uuid PRIMARY KEY REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS couple_members_couple_idx ON qalb.couple_members(couple_id);
CREATE TABLE IF NOT EXISTS qalb.invites (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 code_hash text NOT NULL UNIQUE, token_hash text NOT NULL UNIQUE,
 expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS qalb.resets (
 token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS qalb.rate_limits (
 key text PRIMARY KEY, count integer NOT NULL, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS qalb.reminder_deliveries (
 user_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 day date NOT NULL, status text NOT NULL DEFAULT 'claimed', PRIMARY KEY(user_id,day)
);
-- Backwards-compatible profile metadata; only verified Telegram data is stored.
ALTER TABLE qalb.accounts ADD COLUMN IF NOT EXISTS telegram_profile jsonb;
ALTER TABLE qalb.telegram_proofs ADD COLUMN IF NOT EXISTS telegram_profile jsonb;
REVOKE ALL ON ALL TABLES IN SCHEMA qalb FROM PUBLIC;
-- No browser client or Supabase anon/authenticated role has access to this schema.

-- Optional user-selected, downscaled JPEG avatar, shared only with the active partner.
ALTER TABLE qalb.accounts ADD COLUMN IF NOT EXISTS avatar text CHECK (avatar IS NULL OR char_length(avatar) <= 12000);
