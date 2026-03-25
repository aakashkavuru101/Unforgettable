# Unforgettable — Product Requirements Document (PRD)

> Version: v1.0
> Date: 2026-03-22
> Status: Approved for build

---

## 1. Product Overview

**Name:** Unforgettable
**Tagline:** Your own memory, made retrievable.
**Core problem:** People save content constantly (screenshots, links, articles, videos, GitHub repos) and never retrieve it. The capture works. The retrieval is broken.
**Core solution:** One place where everything saved lives. Ask anything via text or voice. Get back what you already captured — regardless of format.

---

## 2. Target User

**Primary user (v1):** The high-information-intake person — developer, researcher, consultant, student. Saves constantly across Instagram, WhatsApp, Safari, Reddit, Slack. Never retrieves. Gives up when search is too painful.

**User behaviour confirmed:**

- Saves via screenshots and app forwards daily
- Goes back to WhatsApp/Slack to find saved links — gives up when too buried
- Does not organise and will not organise
- Recall frustration hits mid-research or mid-thought — that is the trigger moment

---

## 3. Core Features — v1

### Feature 1: Capture

**Entry points:**

- Mobile: iOS/Android share extension (≤3 taps from any app)
- Desktop: Browser extension (1-click from any page)

**Content types accepted:**

- URLs (articles, YouTube, GitHub repos, social posts)
- Screenshots/images (OCR extracted for search)
- Text snippets
- Video links

**Rules:**

- Zero friction — no tags, no categories, no labels required
- Silent confirmation — haptic or subtle visual only
- App does not need to be open or in foreground
- Every item auto-saved with: content, source app/domain, timestamp, OCR text (if image)

**Acceptance criteria:**

- Share to Unforgettable in ≤3 taps on mobile
- 1-click save on desktop extension
- Item appears in library within 3 seconds of save

---

### Feature 2: Retrieve (Query Interface)

**Trigger:** User has a thought, experiences recall frustration, wants to find something they saved without searching WhatsApp/Slack again.

**Mechanism:** User-initiated query — text or voice.

**Flow:**

1. User opens Unforgettable (web, mobile app, or browser extension popup)
2. Types or speaks a keyword or topic
3. System searches all saved items regardless of format
4. Returns relevant results ranked by match quality
5. User taps/clicks result to open full saved item

**Search scope:** URL text, page title, domain, OCR-extracted text from screenshots, source app metadata.

**v1 search method:** PostgreSQL full-text search (keyword matching). Semantic/AI search is post-v1.

**Voice input:** Device-native STT — Apple Speech (iOS), Android SpeechRecognizer, Web Speech API (browser). No third-party voice service.

**Acceptance criteria:**

- Query returns results within 2 seconds
- Voice query works on iOS, Android, and web
- Results show: title/description, source, time saved, thumbnail if available
- Tapping result opens original content

---

### Feature 3: Closure

**Purpose:** Close the loop so the pile feels finite, not infinite.

**Two states only:**

- **Active** — default on save, not yet used
- **Absorbed** — used, done, archived (user confirms with one tap)

**Rules:**

- Absorbed items are archived, not deleted
- No reason or note required to absorb
- No auto-archive — only user action triggers Absorbed state
- Visual distinction between Active and Absorbed in library

**Acceptance criteria:**

- Mark as Absorbed in one tap from query result or library view
- Absorbed items move to archive, not shown in default search results
- User can view Absorbed items in a separate archive view

---

## 4. Platform Coverage

| Surface                     | Capture                 | Retrieve                                              |
| --------------------------- | ----------------------- | ----------------------------------------------------- |
| Desktop Chrome/Edge/Firefox | ✅ Browser extension    | ✅ Extension popup + web app                          |
| Desktop Safari (macOS)      | ✅ Safari Web Extension | ✅ Extension popup + web app                          |
| Mobile Safari (iOS)         | ✅ Share extension      | ✅ iOS app + Spotlight integration                    |
| Mobile Chrome (iOS)         | ✅ Share extension      | ✅ iOS app                                            |
| Mobile iOS Spotlight        | —                       | ✅ CoreSpotlight indexing + CoreSpotlightContinuation |
| Android (all browsers)      | ✅ Share extension      | ✅ Android app + Quick Settings tile                  |

---

## 5. Out of Scope — v1

| Feature                         | Reason                                |
| ------------------------------- | ------------------------------------- |
| Passive/ambient resurfacing     | No signal before user has the thought |
| Semantic/AI search              | Keyword matching sufficient for v1    |
| Calendar integration            | User calendar usage unconfirmed       |
| Auto-grouping by topic          | H7 — parked                           |
| Multi-user/team features        | Solo user product                     |
| Social sharing                  | Not relevant to core problem          |
| Browsable library as primary UI | Contradicts query-first model         |

---

## 6. Success Criteria — v1

1. Aakash saves content via share/browser extension without thinking about it
2. When recall frustration hits, he asks Unforgettable instead of searching WhatsApp or Slack
3. At least once, Unforgettable returns a saved item he had forgotten existed
4. He marks at least one item as Absorbed
5. He uses the query interface again within 48 hours of first use (retention signal)

---

## 7. Post-v1 Roadmap (not in scope now)

- v1.5: Internal save + query history as lightweight context signal for proactive suggestions
- v2: Expose as MCP server (`search_unforgettable(query)` tool for any AI agent)
- v2: Connect to Mem0/OpenMemory as optional context source for power users
- v2: Semantic/AI search via vector embeddings
- v2: Auto-grouping by semantic topic (H7)
- 2027+: Agentic memory trigger (H8) when MCP scoped permissions mature
