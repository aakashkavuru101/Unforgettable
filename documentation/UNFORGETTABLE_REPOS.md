# UNFORGETTABLE — Repository Evaluation
> Date: 2026-03-22
> Purpose: Evaluate 9 GitHub repos for use in the Unforgettable build.
> Each repo assessed for: what it does, relevance to Unforgettable, verdict.

---

## Summary — Selected Repos

| Repo | Role in Unforgettable | Priority |
|------|----------------------|----------|
| gsd-build/get-shit-done | Primary build orchestration system | ⚡ INSTALL FIRST |
| garrytan/gstack | Specialist review roles (CEO, QA, Designer, Security) | ✅ INSTALL |
| thedotmack/claude-mem | Session memory persistence across Claude Code sessions | ✅ INSTALL |
| affaan-m/everything-claude-code | Agent rules, security scanning, OWASP hooks | ✅ INSTALL |
| nextlevelbuilder/ui-ux-pro-max-skill | UI/UX design intelligence for frontend | ✅ INSTALL |
| snarktank/ralph | Autonomous loop for long-running build tasks | ✅ INSTALL |
| ComposioHQ/awesome-claude-skills | Reference/discovery only | 📚 REFERENCE |
| ruvnet/ruflo | Post-v1 — too complex for current stage | ⏳ LATER |
| bytedance/deer-flow | Post-v1 — agentic harness for H8 roadmap | ⏳ LATER |

---

## Detailed Evaluations

---

### 1. gsd-build/get-shit-done
**URL:** https://github.com/gsd-build/get-shit-done
**What it is:** Meta-prompting, context engineering, and spec-driven development system for Claude Code. Solves context rot — the quality degradation that happens as sessions fill up. Spawns fresh-context subagents for specific tasks. Persists state in structured markdown files.

**Why it's relevant:**
This is the exact system for using Claude Code with our documentation files. The /gsd:new-project, /gsd:plan-phase, /gsd:execute-phase commands map directly to Unforgettable's TASK_EXECUTION.md workflow. It prevents the chaos of long sessions degrading in quality. Works across Claude Code, OpenCode, Gemini, Codex.

**Key commands for Unforgettable:**
- `/gsd:new-project` — initialise project from CLAUDE.md and docs
- `/gsd:plan-phase` — plan next feature phase
- `/gsd:execute-phase` — execute with fresh context subagents
- `/gsd:verify-work` — verify output via UAT
- `/gsd:note` — zero-friction idea capture (relevant to Unforgettable's own domain)

**Verdict:** ⚡ INSTALL FIRST — before any build work begins.
**Install:** `npx -y get-shit-done-cc@latest --global`

---

### 2. garrytan/gstack
**URL:** https://github.com/garrytan/gstack
**What it is:** Garry Tan's (Y Combinator President) Claude Code setup. Turns Claude Code into a virtual engineering team with specialist slash commands: CEO (product review), Eng Manager (architecture lock), Designer (UI review), QA (browser testing), Security Officer (OWASP + STRIDE), Release Engineer.

**Why it's relevant:**
Unforgettable needs exactly these review gates before shipping: product alignment checks, architecture review, UI review, security audit, QA. The /ship command bootstraps test frameworks and produces coverage audits. The /document-release command keeps docs current automatically — directly relevant to our 8-file documentation system. MIT licensed, free forever.

**Key skills for Unforgettable:**
- `/plan-ceo-review` — product alignment check against positioning doc
- `/plan-eng-review` — architecture review
- `/design-review` — UI/UX review
- `/cso` — security officer, OWASP + STRIDE audit (directly relevant to security doc)
- `/qa` — QA with browser automation
- `/ship` — ships with tests, coverage audit, doc update
- `/document-release` — auto-updates all docs after changes

**Verdict:** ✅ INSTALL — critical for structured review workflow.
**Install:** `git clone https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup`

---

### 3. thedotmack/claude-mem
**URL:** https://github.com/thedotmack/claude-mem
**What it is:** Claude Code plugin that automatically captures everything Claude does during coding sessions, compresses it with AI, and injects relevant context back into future sessions. Solves the problem of losing context between Claude Code sessions.

**Why it's relevant:**
Every Claude Code session for Unforgettable starts fresh. Without claude-mem, every new session requires re-reading all documentation files to rebuild context. Claude-mem captures what was done, what decisions were made, what patterns emerged — and surfaces them automatically in the next session. Directly addresses our TOKEN_USAGE.md concern about context loss.

**Verdict:** ✅ INSTALL — session continuity is critical for a complex multi-component build.
**Install:** Inside Claude Code: `/plugin marketplace add thedotmack` then `/plugin install claude-mem`

---

### 4. affaan-m/everything-claude-code
**URL:** https://github.com/affaan-m/everything-claude-code
**What it is:** Agent harness performance optimization system. Installs rules, skills, security scanning, memory, and research-first development patterns. Includes OWASP Top 10 security audit, TDD enforcement, code review workflows, and TypeScript-specific rules.

**Why it's relevant:**
Unforgettable handles user-saved content, runs OCR, connects to external APIs (Mem0, platform share extensions). Security matters. The OWASP audit rules and TypeScript-specific development rules are directly applicable. The research-first development pattern aligns with our documented process.

**Key capabilities for Unforgettable:**
- TypeScript rules — matches our stack exactly
- `/security-scan` — OWASP Top 10 audit on any component
- `/tdd` — test-driven development enforcement
- `/code-review` — catch regressions before shipping

**Verdict:** ✅ INSTALL — TypeScript rules + security scanning are directly relevant.
**Install:** `npx ecc-install typescript`

---

### 5. nextlevelbuilder/ui-ux-pro-max-skill
**URL:** https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
**What it is:** AI-powered design intelligence skill for Claude Code. 67+ UI styles (glassmorphism, brutalism, neumorphism, dark mode variants), 550+ design rules, 50 colour palettes, 30+ font pairings. Integrates with 21st.dev MCP for component generation.

**Why it's relevant:**
Unforgettable's frontend needs to feel instant and clean. The capture confirmation must be silent and non-intrusive. The query interface must feel fast. UI/UX quality directly affects whether users adopt the capture habit — our confirmed moat. This skill provides design intelligence to Claude Code for building those interfaces properly.

**Verdict:** ✅ INSTALL — UI quality is a core product requirement, not a nice-to-have.
**Install:** `npm install -g uipro-cli && uipro init --ai claude`

---

### 6. snarktank/ralph
**URL:** https://github.com/snarktank/ralph
**What it is:** Autonomous agent loop that runs Claude Code (or Amp) repeatedly against a PRD until all items are complete. Each iteration gets a fresh context window. Memory persists via git history, progress.txt, and prd.json. Automatically hands off when context fills up.

**Why it's relevant:**
Unforgettable's build is multi-component — browser extension, mobile share extension, Next.js web app, PostgreSQL backend, Docker config. Ralph enables autonomous completion of PRD items across multiple fresh-context Claude Code sessions without manual restart. Works directly with our PRD.md file structure.

**Note:** Ralph works best when PRD items are small enough for one context window. Our feature-based architecture maps cleanly to this constraint.

**Verdict:** ✅ INSTALL — critical for autonomous multi-session build execution.
**Install:** Clone to project scripts directory, use CLAUDE.md variant for Claude Code.

---

### 7. ComposioHQ/awesome-claude-skills
**URL:** https://github.com/ComposioHQ/awesome-claude-skills
**What it is:** Curated list of Claude skills, resources, and tools.

**Why it's relevant:** Reference only. Not a tool to install — a directory to browse when you need a specific skill (e.g., a specific framework skill, a testing skill). Useful for discovering skills beyond what's installed.

**Verdict:** 📚 REFERENCE — bookmark, don't install.

---

### 8. ruvnet/ruflo
**URL:** https://github.com/ruvnet/ruflo
**What it is:** Leading agent orchestration platform for Claude. Multi-agent swarms, distributed intelligence, RAG integration, Claude Code + Codex dual-mode orchestration. Enterprise-grade architecture with self-learning neural capabilities.

**Why it's relevant (post-v1):** The Claude Code + Codex dual-mode orchestration is architecturally interesting given our Claude Code primary / QwenCoder reviewer setup. Post-v1, when Unforgettable exposes itself as an MCP server (H8 roadmap), ruflo's MCP integration and swarm orchestration become relevant.

**Why not now:** Too complex for v1. Adds significant overhead before the core product is proven. The swarm patterns are overkill for a single-developer build.

**Verdict:** ⏳ LATER — revisit at v2 when building MCP server and agentic memory integration.

---

### 9. bytedance/deer-flow
**URL:** https://github.com/bytedance/deer-flow
**What it is:** Open-source SuperAgent harness (40k+ GitHub stars). LangGraph + LangChain, sub-agents, sandboxed Docker execution, persistent memory, extensible skills. Built for tasks that take minutes to hours.

**Why it's relevant (post-v1):** DeerFlow is architecturally aligned with Unforgettable's H8 roadmap — specifically the agentic memory and MCP integration direction. Its skill system (Markdown-based capability modules) is analogous to our documentation structure. Post-v1, DeerFlow could serve as the orchestration layer for Unforgettable's agentic features.

**Why not now:** Python/LangGraph stack doesn't match our TypeScript stack. Complexity is significant. MineContext (which DeerFlow's team also built) is the more direct analog.

**Verdict:** ⏳ LATER — revisit at v2 for agentic orchestration layer.

---

## Installation Order

```bash
# 1. GSD — install globally first
npx -y get-shit-done-cc@latest --global

# 2. gstack — install as Claude skill
git clone https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
cd ~/.claude/skills/gstack && ./setup

# 3. everything-claude-code — TypeScript rules
npx ecc-install typescript

# 4. UI/UX Pro Max skill
npm install -g uipro-cli && uipro init --ai claude

# 5. claude-mem — inside Claude Code session
# /plugin marketplace add thedotmack
# /plugin install claude-mem

# 6. ralph — per-project, copy to scripts/
# Clone and copy to ~/unforgettable/scripts/ralph/
```
