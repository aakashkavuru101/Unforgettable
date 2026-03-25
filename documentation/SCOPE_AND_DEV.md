# Unforgettable — Scope & Development Documentation
> Version: v1.0
> Date: 2026-03-22

---

## Development Philosophy

- **Feature-based architecture** — each feature owns its components, logic, and tests
- **One language** — TypeScript everywhere. No context switching.
- **Sandboxed environment** — all backend services in Docker. Nothing loose on host.
- **Claude Code primary, QwenCoder reviewer** — Claude Code generates, QwenCoder reviews critical components
- **GSD workflow** — spec-driven development using get-shit-done system
- **Fresh context per task** — each build task gets a clean context window via GSD subagents

---

## v1 Scope — Three Features

### In Scope
1. **Capture** — share extension (mobile) + browser extension (desktop), any format
2. **Retrieve** — text + voice query, keyword search across all saved content
3. **Closure** — Active / Absorbed two-state system

### Out of Scope
- Passive/ambient resurfacing
- Semantic/AI search
- Calendar integration
- Auto-grouping
- Multi-user features
- Public sharing

---

## Build Phases

### Phase 1 — Backend Foundation
**Tasks:**
- Docker Compose setup (PostgreSQL + Next.js + OCR worker)
- Database schema (users, saved_items, search index)
- Auth (NextAuth.js — Google OAuth + email)
- Basic REST API (save item, get items, search items, update state)
- OCR processing pipeline (Tesseract.js worker)

**Done when:** Can save an item via API, search it, and update its state. All running in Docker.

---

### Phase 2 — Browser Extension (Desktop Capture + Query)
**Tasks:**
- Manifest V3 extension scaffold (Chrome/Edge/Firefox)
- Content script — save current page (URL, title, screenshot option)
- Extension popup — query interface (text input + results display)
- Auth flow in extension
- Sync saved items to backend

**Done when:** Can save a page from Chrome with one click. Can query from extension popup and see results.

---

### Phase 3 — Web App
**Tasks:**
- Next.js app scaffold with App Router
- Query interface (text + voice)
- Results display with Active/Absorbed state toggle
- Library view (Active items, Absorbed archive)
- User settings

**Done when:** Full query workflow works in browser. Can mark items Absorbed. Library shows correct states.

---

### Phase 4 — Mobile App (iOS first)
**Tasks:**
- React Native bare workflow scaffold
- iOS Share Extension (save from any app)
- CoreSpotlight indexing of saved items
- CoreSpotlightContinuation (receive Spotlight query string)
- In-app query interface with voice input
- Sync with backend

**Done when:** Can share from Instagram/Safari/any app to Unforgettable on iOS. Can query from app. Spotlight shows saved items.

---

### Phase 5 — Mobile App (Android)
**Tasks:**
- Android Share Intent handler
- Quick Settings tile with showDialog() text input
- In-app query interface with voice input
- Sync with backend

**Done when:** Can share from any Android app. Quick Settings tile accepts search query.

---

### Phase 6 — Safari Web Extension
**Tasks:**
- Xcode wrapper for TypeScript browser extension source
- App Store submission
- Same feature parity as Chrome extension

**Done when:** Extension available in Safari on macOS and iOS Safari.

---

## Feature Structure (per feature)

Each feature folder follows this pattern:

```
features/
└── search/
    ├── components/       # React/RN UI components
    ├── hooks/            # Custom hooks (useSearch, useVoice)
    ├── api/              # API calls
    ├── types.ts          # Feature-specific types
    ├── utils.ts          # Feature utilities
    └── search.test.ts    # Tests
```

---

## Testing Strategy

- **Unit tests:** Jest — all utility functions, search logic, state management
- **Integration tests:** Supertest — API endpoints
- **E2E tests (web):** Playwright — critical user flows (save, query, absorb)
- **E2E tests (mobile):** Detox — share extension flow, query flow
- **Coverage target:** 80%+ on core search and capture logic
- **QwenCoder review:** Search logic, OCR pipeline, share extension, Docker config

---

## Code Quality

- **Linting:** ESLint with TypeScript rules
- **Formatting:** Prettier
- **Type checking:** TypeScript strict mode
- **Pre-commit hooks:** Husky + lint-staged (lint + format + type check)
- **CI:** GitHub Actions — lint, test, type check on every PR

---

## Git Workflow

- `main` — production-ready code only
- `dev` — integration branch
- Feature branches: `feature/capture-share-extension`, `feature/search-keyword` etc.
- Each phase gets its own branch, merged to `dev` when phase complete
- `dev` merged to `main` when phase is verified

---

## Environment Variables

All secrets in `.env` file (never committed). Template in `.env.example`.

```
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

No cloud AI API keys required for v1.
