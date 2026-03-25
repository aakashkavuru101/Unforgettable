-- ─── Unforgettable — Database Init ───────────────────────────────────────────
-- Run once when the PostgreSQL container first starts.
-- All subsequent schema changes go in migrations/.

-- ─── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";       -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- fuzzy matching (future)

-- ─── Enums ────────────────────────────────────────────────────────────────────
CREATE TYPE item_type AS ENUM ('text', 'url', 'image', 'file', 'voice');
CREATE TYPE item_state AS ENUM ('raw', 'ocr_pending', 'ocr_processing', 'absorbed', 'error');

-- ─── users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT        NOT NULL UNIQUE,
  name        TEXT,
  avatar_url  TEXT,
  password_hash TEXT,     -- NULL for OAuth-only accounts
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── accounts (OAuth) ─────────────────────────────────────────────────────────
-- Mirrors the NextAuth `accounts` table shape.
CREATE TABLE IF NOT EXISTS accounts (
  id                  UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider            TEXT    NOT NULL,   -- e.g. "google"
  provider_account_id TEXT    NOT NULL,
  access_token        TEXT,
  refresh_token       TEXT,
  expires_at          BIGINT,
  token_type          TEXT,
  scope               TEXT,
  id_token            TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, provider_account_id)
);

-- ─── sessions ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sessions (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token TEXT        NOT NULL UNIQUE,
  expires       TIMESTAMPTZ NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── verification_tokens ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier  TEXT        NOT NULL,
  token       TEXT        NOT NULL,
  expires     TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (identifier, token)
);

-- ─── saved_items ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS saved_items (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type          item_type   NOT NULL,
  title         TEXT,
  content       TEXT,
  source_url    TEXT,
  file_path     TEXT,
  mime_type     TEXT,
  size_bytes    BIGINT,
  state         item_state  NOT NULL DEFAULT 'raw',
  error_message TEXT,
  -- Full-text search vector (title + content, English stemming)
  search_vector TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('english',
      coalesce(title, '') || ' ' || coalesce(content, '') || ' ' || coalesce(source_url, '')
    )
  ) STORED,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_saved_items_user_id      ON saved_items(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_items_state        ON saved_items(user_id, state);
CREATE INDEX IF NOT EXISTS idx_saved_items_created_at   ON saved_items(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_saved_items_search       ON saved_items USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_sessions_token           ON sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id         ON accounts(user_id);

-- ─── ocr_jobs ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ocr_jobs (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id     UUID        NOT NULL REFERENCES saved_items(id) ON DELETE CASCADE,
  status      TEXT        NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending', 'processing', 'done', 'failed')),
  attempts    INT         NOT NULL DEFAULT 0,
  error       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ocr_jobs_pending ON ocr_jobs(status, created_at)
  WHERE status = 'pending';

-- ─── updated_at trigger ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER users_updated_at        BEFORE UPDATE ON users        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER saved_items_updated_at  BEFORE UPDATE ON saved_items  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER ocr_jobs_updated_at     BEFORE UPDATE ON ocr_jobs     FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── NOTIFY on new ocr_jobs ───────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION notify_ocr_job()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_notify('ocr_job_created', NEW.id::text);
  RETURN NEW;
END;
$$;

CREATE TRIGGER ocr_jobs_notify
  AFTER INSERT ON ocr_jobs
  FOR EACH ROW EXECUTE FUNCTION notify_ocr_job();
