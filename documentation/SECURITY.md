# Unforgettable — Security Documentation
> Version: v1.0
> Date: 2026-03-22

---

## Security Principles

1. **Data minimisation** — store only what is needed for the product to work
2. **User data is private** — no item is readable by anyone other than the user who saved it
3. **No third-party data transmission** — saved content is never sent to any external AI service (v1)
4. **Secrets never in code** — all credentials via environment variables
5. **Sandboxed execution** — all backend runs in Docker with explicit port exposure only

---

## Authentication

- **Provider:** NextAuth.js
- **Methods:** Google OAuth 2.0 + email/password
- **Sessions:** JWT stored in HTTP-only cookies (not localStorage)
- **Session expiry:** 30 days, sliding window
- **Password hashing:** bcrypt (rounds: 12)
- **Email verification:** Required before account activation

---

## Authorisation

- Every API endpoint checks: `session.user.id === requested_resource.user_id`
- No resource is accessible without a valid session
- No admin interface in v1 — single-tenant architecture
- Row-level isolation: all database queries include `WHERE user_id = $1`

---

## Data Storage Security

### PostgreSQL
- Runs in Docker, not exposed to public internet
- Internal Docker network only (except dev port mapping on localhost)
- Database credentials via Docker environment variables
- No plaintext passwords stored — bcrypt hashed only

### Saved Items
- Items stored with user_id foreign key — cross-user access structurally impossible
- OCR text stored in database — same access controls as item
- No content is ever sent to external AI APIs (v1)
- Images/files: stored as references or inline base64 in database (v1) — move to object storage post-v1

### Secrets Management
- `.env` file for local development — never committed to git
- `.env` in `.gitignore` — enforced
- `.env.example` committed with placeholder values only
- Production: environment variables injected at deploy time

---

## Browser Extension Security

- Minimum permissions: `activeTab` + host permissions for specific search engines
- No `<all_urls>` permission — only the domains explicitly needed
- No browsing history access
- Content scripts sandboxed in page context — cannot access extension background memory
- User data transmitted only to authenticated Unforgettable backend — no third-party requests from extension

---

## Mobile App Security

- iOS Keychain for storing auth tokens (not AsyncStorage)
- Android Keystore for storing auth tokens
- Share Extension: receives only the shared URL/content — no other app data access
- CoreSpotlight index: private, on-device only — no content leaves the device via Spotlight
- Voice input: device-native STT only — no audio data sent to Unforgettable servers or third-party services

---

## API Security

- **HTTPS only** (enforced in production)
- **CORS:** Strict — only allow requests from known Unforgettable origins
- **Rate limiting:** 100 requests/minute per user (search), 200/minute per user (save) — configurable
- **Input validation:** Zod schemas on all API inputs — reject malformed requests
- **SQL injection:** Parameterised queries only — no string interpolation in SQL
- **XSS:** React renders escape by default — no dangerouslySetInnerHTML usage
- **CSRF:** NextAuth.js handles CSRF token validation

---

## Privacy Compliance

### GDPR (EU/EEA)
- Lawful basis: contract (user signed up, service requires data processing)
- Data processing purpose: clearly stated at sign-up
- Right to access: `GET /api/account/export` endpoint exports all user data
- Right to delete: `DELETE /api/account` permanently deletes all user data and items
- Data minimisation: only necessary data collected

### APPI (Japan)
- Purpose specification: stated clearly at sign-up
- No special care-required data collected
- Cross-border transfer: not applicable in v1 (no data sent to third parties)
- Telecom Business Act compliance: no external data transmission of behavioural data in v1

### CCPA (California)
- No sale of data
- No sharing of data with third parties for advertising
- Data deletion available via `DELETE /api/account`

---

## OWASP Top 10 — v1 Mitigations

| Risk | Mitigation |
|------|-----------|
| A01 Broken Access Control | user_id check on every endpoint, row-level DB isolation |
| A02 Cryptographic Failures | HTTPS only, bcrypt for passwords, HTTP-only cookies |
| A03 Injection | Parameterised queries, Zod input validation |
| A04 Insecure Design | Minimal permissions, sandboxed Docker services |
| A05 Security Misconfiguration | Docker isolates services, no default credentials |
| A06 Vulnerable Components | pnpm audit in CI, Dependabot alerts |
| A07 Auth Failures | NextAuth.js handles auth, JWT in HTTP-only cookies |
| A08 Software Integrity Failures | pnpm lockfile, Docker image pinning |
| A09 Logging Failures | Structured logging to stderr, errors logged with context |
| A10 SSRF | OCR worker processes local files only, no outbound URL fetching in v1 |

---

## What Is Never Done

- User content never sent to any external AI/LLM API (v1)
- No third-party analytics scripts loaded (v1)
- No advertising tracking
- No content shared between users
- No admin access to user content
- No `dangerouslySetInnerHTML` in React components
- No `eval()` or dynamic code execution
