# Unforgettable — UI & UX Documentation
> Version: v1.0
> Date: 2026-03-22

---

## Design Principles

1. **Invisible on capture** — the save action should feel like nothing happened. No modals. No forms. Haptic + subtle visual at most.
2. **Instant on query** — the search field should be the first thing visible. No navigation needed to search.
3. **Results, not lists** — show relevant results, not a full library. The query is the interface.
4. **One tap to done** — marking something Absorbed requires exactly one tap. No confirmation, no reason required.
5. **Never overwhelming** — the product that kills itself is the one that becomes another pile to manage.

---

## Capture UI

### Mobile Share Extension
- Appears in system share sheet — Unforgettable icon in row
- Tapping: silent save. A brief checkmark appears for 1 second. No modal. No form.
- Error state: brief red X icon. Silent retry in background.
- No input required from user at capture time.

### Browser Extension
- Extension icon in browser toolbar
- One click: saves current page. Icon briefly animates (checkmark). Done.
- Extension popup (click hold or right-click): opens query interface
- Save button always visible in popup header

---

## Query Interface

### Layout (web + mobile + extension popup)
```
┌─────────────────────────────────┐
│  🔍 [Search your saves...]  🎤 │  ← search bar always first
├─────────────────────────────────┤
│                                 │
│  Result 1                       │
│  Title · source.com · 3 days ago│
│                          [Done] │
│                                 │
│  Result 2                       │
│  Title · instagram · 1 week ago │
│                          [Done] │
│                                 │
└─────────────────────────────────┘
```

### Search bar
- Full-width, always focused on open
- Microphone icon on right — tap to activate voice input
- Real-time search (debounced 300ms) — results update as user types
- Clear button appears when text is present

### Result cards
- Title (bold)
- Source domain or app name
- Time saved (relative: "3 days ago", "last week")
- Thumbnail if URL has OG image
- [Done] button — one tap marks Absorbed, card slides out
- Tap anywhere else on card — opens original URL/content

### Empty state
- First time: "Nothing saved yet. Start by sharing something to Unforgettable."
- No results: "Nothing found for '[query]'. Try different words."
- No active items: "All caught up. Everything's been absorbed." (positive framing)

---

## Library View (secondary)

Accessible from: bottom nav tab or menu item. Not the primary interface.

```
┌─────────────────────────────────┐
│  Active (47)  │  Absorbed (23)  │  ← tabs
├─────────────────────────────────┤
│  Sorted by: Most recent         │
│                                 │
│  [card]  [card]  [card]         │
│  [card]  [card]  [card]         │
│                                 │
└─────────────────────────────────┘
```

- Default tab: Active items
- Grid or list toggle
- No search in library — that's the query interface's job
- Swipe left on item → Absorbed
- Tap item → open original content

---

## Navigation Structure

### Mobile
```
Bottom nav:
├── 🔍 Search (primary — always open)
├── 📥 Library
└── ⚙️ Settings
```

### Web
```
Left sidebar (collapsed by default):
├── Search bar (always visible in main content area)
├── Library
└── Settings
```

### Extension popup
```
Single screen:
├── Search bar (full width, auto-focused)
├── Results list
└── Save current page button (top right)
```

---

## Visual Design

### Style
- Clean and minimal
- Dark mode first (users saving late at night, during research sessions)
- Light mode available
- No decorative elements — every pixel serves a function

### Colours
- Background: #0A0A0A (dark) / #FFFFFF (light)
- Surface: #1A1A1A (dark) / #F5F5F5 (light)
- Primary accent: #4F46E5 (indigo — trustworthy, focused)
- Text primary: #FFFFFF / #111111
- Text secondary: #9CA3AF / #6B7280
- Success/Absorbed: #10B981 (green)
- Source badge: #374151 (neutral)

### Typography
- System font stack (San Francisco on iOS/macOS, Roboto on Android, Inter on web)
- Search input: 18px, medium weight
- Result title: 15px, medium
- Metadata (source, time): 13px, regular, secondary colour

### Spacing
- Consistent 8px base unit
- Result card padding: 16px
- Card gap: 8px
- Search bar height: 48px

---

## Interaction Design

### Voice input flow
1. User taps microphone icon
2. Microphone icon pulses (recording)
3. User speaks query
4. On silence/tap: transcription shown in search bar
5. Search runs automatically
6. If transcription wrong: user can edit text manually

### Absorbed animation
1. User taps [Done]
2. Card briefly shows green checkmark
3. Card slides down and fades out (200ms)
4. Remaining results shift up smoothly

### Empty library (all absorbed)
- Show a simple message: "All caught up."
- No empty state illustration needed — the message is sufficient

---

## Accessibility

- All interactive elements meet 44pt minimum tap target
- VoiceOver/TalkBack labels on all icon buttons
- Search results announced by screen reader on update
- Voice input works alongside screen readers (separate activation)
- Minimum contrast ratio: 4.5:1 for all text

---

## What the UI Must Never Do

- Show a modal or form on save
- Ask the user to categorise, tag, or label anything
- Show a loading state longer than 2 seconds for search
- Show more than 20 results at once
- Use pagination (load more instead, on scroll)
- Auto-play any media
- Send push notifications without user permission
