# Unforgettable — Tech Stack Documentation
> Version: v1.0
> Date: 2026-03-22

---

## Language
**TypeScript throughout.** Web app, browser extension, backend, mobile — all TypeScript. Single language across the entire codebase.

---

## Applications

### Web App
- **Framework:** Next.js 14+ (App Router)
- **UI:** React + Tailwind CSS
- **Auth:** NextAuth.js (Google OAuth + email/password)
- **Role:** Web query interface, user account, library view, settings

### Browser Extension
- **API:** WebExtension API (Manifest V3)
- **Compatibility:** Chrome, Edge, Firefox (single codebase)
- **Safari:** Same TypeScript source, Xcode wrapper for App Store distribution
- **Role:** One-click save from any page; query popup

### Mobile App
- **Framework:** React Native (bare workflow — not Expo managed)
- **Why bare:** Native modules required for CoreSpotlight, App Intents, Share Extension (iOS) and Quick Settings tile (Android)
- **iOS native modules (Swift):** Share Extension, CoreSpotlight indexing, CoreSpotlightContinuation, App Intents
- **Android native modules (Kotlin):** Share Intent handler, Quick Settings tile
- **Role:** Capture via share extension, query via in-app interface + voice, Spotlight integration

### Backend
- **Runtime:** Node.js 20+
- **Framework:** Next.js API routes (simple endpoints) + standalone Express (background workers)
- **Role:** User auth, item sync, OCR processing queue, search API

---

## Data

### Primary Database
- **PostgreSQL 15+**
- All user data, saved items, metadata, timestamps
- Full-text search via `tsvector` / `to_tsquery` — v1 search engine
- Runs in Docker container

### Search
- **PostgreSQL full-text search** — v1
- Indexes: URL text, page title, domain, OCR-extracted text, source app
- No Elasticsearch, no vector database — sufficient for personal-scale library
- Post-v1: upgrade to pgvector or Qdrant for semantic search

---

## Services

### OCR
- **Tesseract.js** (server-side)
- Extracts text from saved screenshots and images
- Runs in Docker container (background worker)
- No external API — all on-server, data never leaves container

### Voice Input
- **Device-native only:**
  - iOS: Apple Speech framework (on-device, private)
  - Android: Android SpeechRecognizer API (on-device)
  - Web: Web Speech API (browser-native)
- No third-party voice service — zero cost, data stays on device

### Authentication
- **NextAuth.js**
- Google OAuth + email/password
- Sessions stored in PostgreSQL

---

## Infrastructure
- **Docker Compose** for all backend services
- Single `docker-compose up` starts: Next.js, PostgreSQL, OCR worker
- `.env` for all secrets — never committed to repo
- See INFRASTRUCTURE.md for full Docker configuration

---

## Monorepo Structure

```
unforgettable/
├── apps/
│   ├── web/                    # Next.js web app
│   │   ├── app/                # App Router pages
│   │   ├── components/         # Shared React components
│   │   ├── features/           # Feature-based modules
│   │   │   ├── capture/        # Capture logic + UI
│   │   │   ├── search/         # Query interface + results
│   │   │   └── library/        # Active/Absorbed library view
│   │   └── api/                # Next.js API routes
│   ├── mobile/                 # React Native
│   │   ├── src/
│   │   │   ├── features/
│   │   │   │   ├── capture/    # Share extension integration
│   │   │   │   ├── search/     # Query interface
│   │   │   │   └── library/    # Library view
│   │   │   └── native/         # Native module bridges
│   │   ├── ios/                # Xcode project
│   │   └── android/            # Android project
│   └── extension/              # Browser extension
│       ├── src/
│       │   ├── content/        # Content scripts
│       │   ├── background/     # Service worker
│       │   ├── popup/          # Extension popup UI
│       │   └── features/
│       │       ├── capture/    # Save current page
│       │       └── search/     # Query popup
│       └── manifest.json
├── packages/
│   ├── shared/                 # Shared TypeScript types
│   │   ├── types/              # SavedItem, User, SearchResult etc.
│   │   └── utils/              # Shared utilities
│   └── search/                 # Search logic shared between web + extension
│       ├── keyword-search.ts
│       └── result-ranker.ts
├── services/
│   └── ocr-worker/             # Background OCR processing service
│       └── src/
│           └── processor.ts
├── docker/
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   └── Dockerfile.*
├── documentation/              # All 8 documentation files live here
├── .env.example
├── CLAUDE.md                   # Claude Code reads this
└── package.json                # pnpm workspace root
```

---

## Package Manager
**pnpm workspaces** — single install, shared dependencies across all apps and packages.

---

## What Is NOT in the Stack

| Excluded | Reason |
|---------|--------|
| Elasticsearch | Overkill — PostgreSQL full-text search sufficient for v1 |
| Redis | Not needed — no caching layer required at personal scale |
| GraphQL | Overkill — REST via Next.js API routes sufficient |
| Expo managed workflow | Ejected React Native required for native iOS/Android modules |
| Any cloud AI/LLM API | Not needed for keyword search v1 |
| Kubernetes | Not needed — Docker Compose sufficient for single-user product |

---

## Dev Environment Requirements

**Host machine:**
- Node.js 20+
- pnpm
- Docker Desktop
- Xcode (iOS builds — macOS required)
- Android Studio (Android builds)

**Start backend:**
```bash
docker-compose up
```

**Start web:**
```bash
pnpm --filter web dev
```

**Start mobile:**
```bash
pnpm --filter mobile ios
pnpm --filter mobile android
```

**Load browser extension:**
- Chrome: `chrome://extensions` → Load unpacked → `apps/extension/dist`
- Firefox: `about:debugging` → Load temporary add-on
