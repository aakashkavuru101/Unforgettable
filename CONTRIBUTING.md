# Contributing to Unforgettable

Thank you for being here. This project exists because saving things and never finding them again is a real, daily frustration — and it deserves a real solution. Every contribution helps.

---

## Before you start

Read the [`documentation/`](documentation/) folder. Specifically:

- [`PRD.md`](documentation/PRD.md) — what we're building and why
- [`SCOPE_AND_DEV.md`](documentation/SCOPE_AND_DEV.md) — what's in v1 and what's explicitly out
- [`SYSTEM_DESIGN.md`](documentation/SYSTEM_DESIGN.md) — architecture

If your contribution is out of v1 scope (e.g. semantic search, AI summaries, multi-user), open a discussion first rather than a PR. We'll almost certainly want it — just not yet.

---

## Ways to contribute

- **Bug reports** — open an issue with steps to reproduce and expected vs actual behaviour
- **Feature requests** — open a discussion; check [`SCOPE_AND_DEV.md`](documentation/SCOPE_AND_DEV.md) first
- **Code** — bug fixes, Phase 2–6 features, test coverage, performance
- **Documentation** — corrections, clarifications, translations
- **Design** — UI/UX improvements (reference [`UI_UX.md`](documentation/UI_UX.md) for the design system)

---

## Development setup

See the [README](README.md#running-locally) for the full local setup. Short version:

```bash
pnpm install
cp .env.example .env   # fill in values
docker-compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up
```

---

## Code standards

- **TypeScript strict mode** — no `any`, no type assertions without a comment explaining why
- **Feature-based structure** — code lives in `features/<name>/`, not scattered across the root
- **Parameterised SQL only** — never interpolate user input into a query string
- **Zod on every API input** — validate at the boundary, trust nothing incoming
- **No `dangerouslySetInnerHTML`** — ever
- **80%+ test coverage** on search and capture logic

Run checks before pushing:

```bash
pnpm lint
pnpm typecheck
pnpm test
```

---

## Opening a pull request

1. Fork the repo and create a branch: `feature/what-it-does` or `fix/what-it-fixes`
2. Keep PRs focused — one thing per PR
3. Write or update tests for anything you change
4. Update the relevant `documentation/` file if your change affects architecture, schema, or API
5. Fill in the PR description — what changed and why

PRs without tests for new logic will be asked to add them before merge.

---

## Commit style

```
feat: add voice input to search bar
fix: prevent cross-user item access in search query
docs: update DATABASE.md with ocr_jobs index note
test: add integration test for deleteItem
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`

---

## What we will not accept

- Semantic / AI search in v1 (tracked in post-v1 roadmap)
- Tags, categories, or labels on the capture flow — zero friction is the point
- External AI API calls on user content — privacy is non-negotiable in v1
- Expo managed workflow for the mobile app (native modules require bare workflow)
- Any change that makes capture slower or adds steps

---

## Questions

Open a GitHub Discussion. We'd rather you ask first than spend a week on something that doesn't fit.
