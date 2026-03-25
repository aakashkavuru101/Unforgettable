# Unforgettable — Database Documentation
> Version: v1.0
> Date: 2026-03-22

---

## Database
**PostgreSQL 15+** — primary data store and search engine.

---

## Full Schema

```sql
-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT UNIQUE NOT NULL,
  email_verified  BOOLEAN DEFAULT FALSE,
  name            TEXT,
  avatar_url      TEXT,
  password_hash   TEXT,                    -- NULL for OAuth users
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- OAUTH ACCOUNTS (NextAuth)
-- ─────────────────────────────────────────
CREATE TABLE accounts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider            TEXT NOT NULL,       -- 'google'
  provider_account_id TEXT NOT NULL,
  access_token        TEXT,
  refresh_token       TEXT,
  expires_at          BIGINT,
  token_type          TEXT,
  scope               TEXT,
  id_token            TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(provider, provider_account_id)
);

-- ─────────────────────────────────────────
-- SESSIONS (NextAuth)
-- ─────────────────────────────────────────
CREATE TABLE sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token TEXT UNIQUE NOT NULL,
  expires       TIMESTAMPTZ NOT NULL
);

-- ─────────────────────────────────────────
-- SAVED ITEMS (core table)
-- ─────────────────────────────────────────
CREATE TABLE saved_items (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Content
  url            TEXT,                      -- original URL (null for plain text/screenshots)
  title          TEXT,                      -- page title or user-defined
  content_type   TEXT NOT NULL DEFAULT 'url',  -- 'url' | 'image' | 'text' | 'video'
  raw_content    TEXT,                      -- text snippet, extracted content, or base64 image
  ocr_text       TEXT,                      -- extracted text from screenshots (populated by worker)
  thumbnail_url  TEXT,                      -- OG image or first frame URL

  -- Source metadata
  source_app     TEXT,                      -- 'instagram', 'reddit', 'safari', 'chrome', etc.
  source_domain  TEXT,                      -- extracted from URL

  -- State
  status         TEXT NOT NULL DEFAULT 'active',  -- 'active' | 'absorbed'
  absorbed_at    TIMESTAMPTZ,               -- when user marked absorbed

  -- OCR processing state
  ocr_status     TEXT DEFAULT 'pending',    -- 'pending' | 'processing' | 'done' | 'failed' | 'skipped'

  -- Timestamps
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW(),

  -- Full-text search vector (auto-maintained)
  search_vector  TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(source_app, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(source_domain, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(raw_content, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(ocr_text, '')), 'C')
  ) STORED
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────

-- Full-text search (GIN for performance)
CREATE INDEX saved_items_search_idx
  ON saved_items USING GIN(search_vector);

-- Common query patterns
CREATE INDEX saved_items_user_status_created_idx
  ON saved_items(user_id, status, created_at DESC);

CREATE INDEX saved_items_user_created_idx
  ON saved_items(user_id, created_at DESC);

CREATE INDEX saved_items_ocr_status_idx
  ON saved_items(ocr_status)
  WHERE ocr_status IN ('pending', 'processing');

-- ─────────────────────────────────────────
-- OCR JOBS (simple queue)
-- ─────────────────────────────────────────
CREATE TABLE ocr_jobs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id     UUID NOT NULL REFERENCES saved_items(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'pending',  -- 'pending' | 'processing' | 'done' | 'failed'
  attempts    INTEGER DEFAULT 0,
  error       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ocr_jobs_pending_idx
  ON ocr_jobs(status, created_at)
  WHERE status = 'pending';
```

---

## Key Queries

### Save a new item
```sql
INSERT INTO saved_items (user_id, url, title, content_type, source_app, source_domain)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id;
```

### Full-text search
```sql
SELECT
  id, url, title, content_type, source_app, source_domain,
  thumbnail_url, status, created_at,
  ts_rank(search_vector, query) AS rank
FROM saved_items,
  plainto_tsquery('english', $2) AS query
WHERE
  user_id = $1
  AND status = 'active'
  AND search_vector @@ query
ORDER BY rank DESC, created_at DESC
LIMIT 20;
```

### Get active items (library view)
```sql
SELECT id, url, title, content_type, source_app, thumbnail_url, created_at
FROM saved_items
WHERE user_id = $1 AND status = 'active'
ORDER BY created_at DESC
LIMIT 50 OFFSET $2;
```

### Mark as absorbed
```sql
UPDATE saved_items
SET status = 'absorbed', absorbed_at = NOW(), updated_at = NOW()
WHERE id = $1 AND user_id = $2;
```

### Get pending OCR jobs
```sql
SELECT j.id, j.item_id, i.raw_content
FROM ocr_jobs j
JOIN saved_items i ON i.id = j.item_id
WHERE j.status = 'pending'
ORDER BY j.created_at ASC
LIMIT 5
FOR UPDATE SKIP LOCKED;
```

---

## Search Weight Explanation

| Field | Weight | Reason |
|-------|--------|--------|
| title | A (highest) | Most descriptive single field |
| source_app | B | Platform context (searching "instagram" shows Instagram saves) |
| source_domain | B | Domain context (searching "github" shows GitHub saves) |
| raw_content | C | Page content — useful but noisier than title |
| ocr_text | C | Screenshot text — valuable but OCR isn't always clean |

---

## Migrations

Using `node-pg-migrate` (or Drizzle ORM migrations — decision for build phase).

```bash
# Run migrations
pnpm --filter web db:migrate

# Create new migration
pnpm --filter web db:migrate:create add_ocr_jobs_table

# Rollback one migration
pnpm --filter web db:migrate:down
```

---

## Data Lifecycle

| Event | Action |
|-------|--------|
| User saves item | INSERT to saved_items, INSERT to ocr_jobs if image |
| OCR processes | UPDATE saved_items SET ocr_text, UPDATE ocr_jobs SET status |
| User marks absorbed | UPDATE saved_items SET status='absorbed', absorbed_at=NOW() |
| User deletes item | DELETE from saved_items (cascades to ocr_jobs) |
| User deletes account | DELETE from users (cascades to all their data) |
| Account export | SELECT * FROM saved_items WHERE user_id = $1 |

---

## Backup

```bash
# Manual backup
docker-compose exec postgres pg_dump -U unforgettable unforgettable > backup_$(date +%Y%m%d).sql

# Restore
docker-compose exec -T postgres psql -U unforgettable unforgettable < backup_20260322.sql
```

---

## Notes

- `search_vector` is a generated column — PostgreSQL maintains it automatically on INSERT/UPDATE
- No soft deletes in v1 — DELETE is permanent
- `FOR UPDATE SKIP LOCKED` in OCR job query prevents race conditions if multiple workers run
- `status = 'active'` filter on search means absorbed items never appear in results
