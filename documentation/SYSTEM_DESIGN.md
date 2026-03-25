# Unforgettable — System Design Documentation
> Version: v1.0
> Date: 2026-03-22

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     Client Layer                         │
│  Browser Extension │ Web App (Next.js) │ Mobile App (RN) │
└─────────────┬───────────────┬───────────────┬───────────┘
              │               │               │
              └───────────────┼───────────────┘
                              │ HTTPS REST API
              ┌───────────────▼───────────────┐
              │         Backend (Node.js)      │
              │   Next.js API Routes /api/*    │
              └──────┬────────────────┬────────┘
                     │                │
          ┌──────────▼──────┐  ┌──────▼──────────┐
          │   PostgreSQL    │  │   OCR Worker     │
          │  (primary data  │  │  (Tesseract.js)  │
          │  + FTS search)  │  │  processes image │
          └─────────────────┘  └──────────────────┘
```

---

## Data Flow — Capture

```
User taps share (mobile) / clicks extension (desktop)
  │
  ▼
Share Extension / Extension Content Script
  │  packages: {url, title, type, source_app, raw_content}
  ▼
POST /api/items
  │
  ├── Save item to PostgreSQL (status: active)
  │
  ├── If image/screenshot → queue OCR job
  │       │
  │       ▼
  │   OCR Worker (Tesseract.js)
  │       │ extracts text
  │       ▼
  │   UPDATE items SET ocr_text = '...' WHERE id = X
  │
  └── Return item_id to client
        │
        ▼
      Client confirms save (haptic/visual)
```

---

## Data Flow — Query

```
User types or speaks query
  │
  ├── Voice: device-native STT → text string
  │
  ▼
GET /api/search?q={query}
  │
  ▼
PostgreSQL full-text search
  │  searches: url_text, page_title, domain, ocr_text, source_app
  │  using: to_tsquery + tsvector + GIN index
  │
  ▼
Returns ranked results (max 20 per query)
  │
  ▼
Client displays results list
  │
  User taps result → opens original URL/content
  User taps "Done" → PATCH /api/items/{id} {status: absorbed}
```

---

## Database Schema (core tables)

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved items
CREATE TABLE saved_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  url TEXT,
  title TEXT,
  content_type TEXT, -- 'url', 'image', 'text', 'video'
  source_app TEXT,
  raw_content TEXT,
  ocr_text TEXT,
  status TEXT DEFAULT 'active', -- 'active' | 'absorbed'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  absorbed_at TIMESTAMPTZ,
  search_vector TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('english',
      coalesce(title, '') || ' ' ||
      coalesce(raw_content, '') || ' ' ||
      coalesce(ocr_text, '') || ' ' ||
      coalesce(source_app, '')
    )
  ) STORED
);

-- GIN index for fast full-text search
CREATE INDEX saved_items_search_idx ON saved_items USING GIN(search_vector);
CREATE INDEX saved_items_user_status_idx ON saved_items(user_id, status);
```

---

## API Endpoints

```
POST   /api/auth/[...nextauth]   — NextAuth.js auth routes
GET    /api/items                — Get user's active items
POST   /api/items                — Save new item
GET    /api/search?q=            — Search items
PATCH  /api/items/:id            — Update item state (active/absorbed)
DELETE /api/items/:id            — Delete item (permanent)
GET    /api/items/absorbed        — Get absorbed items archive
```

---

## iOS — CoreSpotlight Integration

```
App saves item to PostgreSQL
  │
  ▼
CoreSpotlight indexing (CSSearchableItem)
  │  item: {uniqueIdentifier: item_id, title, contentDescription, keywords}
  │
  ▼
Spotlight index (on-device, private)

User swipes down → searches Spotlight → types query
  │
  │  Unforgettable items appear in Spotlight results
  │
  User taps "Search in App"
  │
  ▼
application(_:continue:restorationHandler:) called
  │  NSUserActivity with CSSearchQueryString key
  │
  ▼
App opens to search results for that query
```

---

## Android — Quick Settings Tile Flow

```
User pulls down notification shade twice
  │
  ▼
Taps Unforgettable Quick Settings tile
  │
  ▼
TileService.onClick() → showDialog()
  │  small dialog with text input field
  │
  User types query → submits
  │
  ▼
TileService queries local SQLite cache
  (offline-capable subset of saved items synced from PostgreSQL)
  │
  ▼
Returns top result inline OR deep-links to full app with query
```

---

## Sync Architecture

- All saved items stored in PostgreSQL (source of truth)
- Mobile apps maintain a local SQLite cache (synced on app open + background refresh)
- Browser extension reads from API directly (no local cache in v1)
- Sync trigger: app open, save action, manual pull-to-refresh
- Conflict resolution: last-write-wins (single user, no concurrent editing)

---

## OCR Worker

- Separate Node.js process running Tesseract.js
- Listens for jobs on a PostgreSQL NOTIFY channel (simple job queue)
- Processes one image at a time
- On completion: UPDATE items SET ocr_text = '...'
- On failure: marks job as failed, logs error, continues

---

## Error Handling

- API errors return structured JSON: `{error: string, code: string}`
- OCR failures are non-blocking — item is saved without OCR text, searchable by URL/title only
- Extension errors are silent (no user-visible error for failed saves in v1 — retry once)
- Database connection failures: exponential backoff, 3 retries before returning 503
