# CLAUDE.md — Unforgettable
> This file is read by Claude Code at the start of every session.
> Read ALL referenced documentation files before writing any code.

---

## Project

**Unforgettable** — a personal memory layer. One place where everything saved lives. Ask anything via text or voice. Get back what you already captured — regardless of format.

**Core insight:** The capture experience is the moat, not the retrieval technology.

---

## Documentation — Read These First

All documentation lives in `unforgettable/documentation/`:

| File | What it covers |
|------|---------------|
| `PRD.md` | Product requirements, features, success criteria |
| `TECH_STACK.md` | Languages, frameworks, repo structure |
| `SCOPE_AND_DEV.md` | Build phases, dev workflow, testing strategy |
| `SYSTEM_DESIGN.md` | Architecture, data flows, API endpoints |
| `UI_UX.md` | Design principles, component layouts, interaction patterns |
| `INFRASTRUCTURE.md` | Docker Compose, environment variables, deployment |
| `SECURITY.md` | Auth, authorisation, OWASP mitigations, privacy |
| `DATABASE.md` | Full schema, indexes, key queries, migrations |

**Before writing any code:** read the relevant documentation file for the component you are building.

---

## Tech Stack (summary)

- **Language:** TypeScript everywhere
- **Web:** Next.js 14+ (App Router) + React + Tailwind CSS
- **Mobile:** React Native (bare workflow — native modules required)
- **Extension:** WebExtension API MV3 (Chrome/Edge/Firefox) + Safari Web Extension (Xcode)
- **Backend:** Node.js + Next.js API routes + Express (OCR worker)
- **Database:** PostgreSQL 15+ with full-text search (tsvector)
- **Auth:** NextAuth.js
- **OCR:** Tesseract.js (server-side, Docker)
- **Package manager:** pnpm workspaces
- **Containers:** Docker Compose

---

## Repo Structure (feature-based)

```
unforgettable/
├── apps/
│   ├── web/                    # Next.js web app
│   │   └── features/
│   │       ├── capture/
│   │       ├── search/
│   │       └── library/
│   ├── mobile/                 # React Native (iOS + Android)
│   │   └── src/features/
│   │       ├── capture/
│   │       ├── search/
│   │       └── library/
│   └── extension/              # Browser extension
│       └── src/features/
│           ├── capture/
│           └── search/
├── packages/
│   ├── shared/                 # Shared types
│   └── search/                 # Shared search logic
├── services/
│   └── ocr-worker/             # Background OCR processing
├── docker/
│   ├── docker-compose.yml
│   └── docker-compose.dev.yml
├── documentation/              # All 8 documentation files
└── CLAUDE.md                   # This file
```

---

## Code Rules

1. **TypeScript strict mode** — no `any` types, no type assertions without justification
2. **Feature-based structure** — every feature has its own folder with components, hooks, api, types, tests
3. **No code outside features** — shared code goes in `packages/shared` or `packages/search`
4. **Parameterised SQL only** — never interpolate user input into SQL strings
5. **Zod for all API inputs** — validate and type every incoming request
6. **Error boundaries** — every feature has an error boundary
7. **No `dangerouslySetInnerHTML`** — ever
8. **HTTP-only cookies** — auth tokens never in localStorage
9. **80%+ test coverage** on core search and capture logic

---

## Development Model

- **Primary:** Claude Code (you)
- **Reviewer:** QwenCoder — review critical components (search logic, OCR pipeline, share extension, Docker config)
- **Workflow:** GSD spec-driven development (`get-shit-done` installed globally)
- **Skills installed:** gstack (`/review`, `/ship`, `/cso`, `/qa`), everything-claude-code (TypeScript rules, security scan), ui-ux-pro-max-skill (UI design intelligence), claude-mem (session memory)

---

## GSD Workflow (use this)

```bash
# Plan the next phase
/gsd:plan-phase

# Execute with fresh-context subagents
/gsd:execute-phase

# Verify output
/gsd:verify-work

# Quick targeted fix
/gsd:quick

# Note an idea without breaking flow
/gsd:note
```

---

## gstack Skills (use these for review)

```bash
/plan-eng-review    # Architecture review before building
/design-review      # UI review after building frontend
/cso                # Security audit (OWASP + STRIDE) — run on every new API endpoint
/review             # Code review before shipping
/qa                 # QA with browser automation
/ship               # Ship with tests, coverage audit, doc update
/document-release   # Update docs after changes
```

---

## Build Phase Order

1. **Phase 1 — Backend Foundation** (PostgreSQL + API + Auth + OCR worker)
2. **Phase 2 — Browser Extension** (save + query popup)
3. **Phase 3 — Web App** (query interface + library + settings)
4. **Phase 4 — Mobile iOS** (share extension + Spotlight + in-app query)
5. **Phase 5 — Mobile Android** (share intent + Quick Settings tile)
6. **Phase 6 — Safari Web Extension** (Xcode wrapper + App Store)

**Current phase:** Check `documentation/SCOPE_AND_DEV.md` for current status.

---

## Docker Commands

```bash
# Start backend (always do this first)
docker-compose up -d

# Development mode with hot reload
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

# View logs
docker-compose logs -f web

# Run migrations
docker-compose exec web pnpm --filter web db:migrate
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in values.
Never commit `.env`.
See `documentation/INFRASTRUCTURE.md` for full variable list.

---

## Key Constraints

- **Never build passive/ambient resurfacing** — not in scope for v1
- **Never add tags, categories, or labels to capture flow** — zero friction is the moat
- **Never use semantic/AI search in v1** — PostgreSQL FTS is sufficient
- **Never send user content to external AI APIs in v1** — privacy requirement
- **Never use Expo managed workflow** — bare React Native required for native modules
- **iOS builds require macOS + Xcode** — cannot be Dockerised
- **All secrets in .env** — never in code or comments

---

## Testing Commands

```bash
# Run all tests
pnpm test

# Run tests for specific app
pnpm --filter web test
pnpm --filter mobile test

# Run with coverage
pnpm --filter web test --coverage

# E2E tests
pnpm --filter web test:e2e
```

---

## If You're Unsure

1. Check the relevant documentation file in `documentation/`
2. Check `SCOPE_AND_DEV.md` to confirm whether something is in v1 scope
3. Check `SECURITY.md` before implementing any auth, input handling, or data storage
4. Ask before making architectural decisions that aren't covered in the docs
