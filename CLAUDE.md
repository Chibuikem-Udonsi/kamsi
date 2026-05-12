# CLAUDE.md — Kamsi Project Bible

> This file is always loaded. Read it fully before every task. Never deviate from the architecture, naming, or principles defined here without explicit instruction.

---

## What is Kamsi?

Kamsi is a **Windows PC desktop companion** for video editors and creatives. It solves a specific problem: you save hundreds of reference videos across Instagram and other platforms, then can't find them when you're mid-edit and need them most.

Kamsi sits near your cursor at all times — subtle but always present. When you hit a wall in your edit, you call it with a hotkey or voice, describe what you need, and it surfaces the right saved reference from your personal context map, then guides you through it.

**The core insight:** Kamsi isn't a general AI assistant. It's powered by *your own saved library*. It knows your references, your taste, your collection. That personal context map is the core IP of this product.

---

## Name & Identity

- **Product name:** Kamsi (from Kamsiyochukwu — "as I asked of God")
- **Personality:** A quiet, always-present creative companion. Subtle. Smart. Never intrusive.
- **Target user:** Video editors and creatives on Windows PC
- **Current scope:** Video editing references only. The context map is designed to be general for future expansion.

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Desktop shell | Electron | Windows app, system hotkeys, cursor tracking, file access |
| UI | React + Vite | Component-based, fast, matches existing skills |
| Build tool | electron-vite | Best-in-class Electron + React setup |
| AI brain | Python backend | Context map processing, AI queries, called via local API |
| Styling | Tailwind CSS | Utility-first, consistent dark UI |
| State | Zustand | Lightweight global state for Electron + React |
| Version control | Git + GitHub | Repo: github.com/Chibuikem-Udonsi/kamsi |

---

## Folder Structure

```
kamsi/
├── src/
│   ├── main/               # Electron main process
│   │   ├── index.js        # App entry, window management
│   │   ├── hotkeys.js      # Global hotkey registration
│   │   └── cursor.js       # Cursor tracking logic
│   ├── renderer/           # React UI (what the user sees)
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── Companion.jsx     # The floating cursor indicator
│   │   │   ├── QueryPanel.jsx    # Expanded query input panel
│   │   │   └── ResultCard.jsx    # Returned video reference card
│   │   └── styles/
│   └── assets/
├── python/                 # AI brain (future milestones)
│   ├── context_map.py
│   └── query_engine.py
├── .agent/
│   └── skills/             # Antigravity skills for this project
├── CLAUDE.md               # This file
└── package.json
```

---

## MVP Milestones

Build strictly in this order. Do not skip ahead or blend milestones.

| Milestone | What it builds | Status |
|---|---|---|
| M1 | Cursor companion shell — floating window, hotkey, UI skeleton | 🔄 In progress |
| M2 | Import + context map — Instagram JSON import, AI builds node hierarchy, visual map explorer | ⏳ Pending |
| M3 | Natural language query — ask Kamsi mid-workflow, returns matching saved videos | ⏳ Pending |
| M4 | Tutorial generation — from selected reference, AI builds step-by-step guide | ⏳ Pending |
| M5 | Live sync — browser extension + mobile share target replaces one-time import | ⏳ Pending |

---

## M1 Detailed Breakdown

M1 has three tasks. Complete them in order. Commit after each.

### M1-T1: Project Scaffold
- Initialize Electron + React project using `electron-vite`
- Install: `electron`, `react`, `react-dom`, `tailwindcss`, `zustand`
- Confirm the app launches with a basic window
- Commit: `M1-T1: Electron React scaffold`

### M1-T2: Floating Cursor Window
- Frameless, always-on-top, transparent BrowserWindow
- No taskbar presence (`skipTaskbar: true`)
- Tracks cursor every 100ms using `screen.getCursorScreenPoint()`
- Offsets 16px right, 8px down from cursor
- Renders a small floating indicator (blue circle or triangle) in React
- Clicks pass through when collapsed (`setIgnoreMouseEvents(true)`)
- Commit: `M1-T2: Cursor following window`

### M1-T3: Hotkey Expand/Collapse
- Global hotkey: `Ctrl+Shift+K`
- Collapsed state: small floating indicator only
- Expanded state: 320px × 200px dark panel near cursor
- Panel contains: text input + send button (no functionality yet — UI shell only)
- Smooth expand/collapse animation
- Commit: `M1-T3: Hotkey expand collapse`

---

## Design Principles

Follow these on every task — never break them:

1. **Never steal focus.** Kamsi must never interrupt what the user is doing. Use `focusable: false` on the companion window. The panel can be focusable only when the user explicitly expands it.
2. **Always on top, never intrusive.** `alwaysOnTop: true` but visually minimal. The indicator should feel like a subtle presence, not a distraction.
3. **Dark UI only.** Background: `#0f0f0f`. Accent: `#5b6af0` (indigo). Text: `#e8e8e8`. No light mode.
4. **Click-through when collapsed.** When the companion is in its small indicator state, mouse clicks must pass through to whatever app is underneath.
5. **Smooth and fast.** Animations under 150ms. No janky transitions.
6. **One file, one responsibility.** Keep main process logic separate from renderer. Never mix Electron APIs into React components.

---

## Color Palette

```
Background:     #0f0f0f
Surface:        #1a1a1a
Border:         #2a2a2a
Accent:         #5b6af0
Accent hover:   #6b7af8
Text primary:   #e8e8e8
Text secondary: #888888
Success:        #4ade80
```

---

## What We Are NOT Building in MVP

Never add these unless explicitly told to move beyond MVP:

- Video frame analysis or computer vision
- Screen capture or screen awareness (unlike original Clicky)
- Multi-user or sharing features
- Cross-platform (Mac/Linux) support
- Mobile companion app
- Auto Instagram API pull
- Non-video-editing domains (for now)
- Voice input (post-MVP)

---

## Sync Strategy (for M2 reference)

- **Backlog:** User exports Instagram data (JSON) from Instagram settings → drags into Kamsi → one-time import
- **Going forward:** "Save to Kamsi" — user shares any video from any platform directly to Kamsi (replaces native save)
- **Desktop:** Browser extension catches saves in real time (M5)
- **No scraping. No storing passwords. No unofficial API access.**

---

## Context Map — How it Works (for M2 reference)

- Each saved item is analyzed: URL, caption, description, title, thumbnail, timestamp, creator
- AI places item into a self-organizing node hierarchy — no hardcoded categories
- Map reflects personal taste and workflow, not a generic taxonomy
- Hierarchy deepens naturally as more items are saved
- This is the core IP — protect the concept

---

## Commit Convention

```
M1-T1: description
M1-T2: description
M2-T1: description
fix: short description of bug fix
refactor: what was changed and why
```

---

## Agent Rules

- Always read this file before starting any task
- Ask for clarification if a task conflicts with anything written here
- Never install dependencies not listed in the tech stack without flagging it first
- Never modify the folder structure without flagging it first
- Keep components small — if a component exceeds 150 lines, split it
- Write comments on anything non-obvious
- After completing each task, summarize what was built and what the next task is

---
## Dev Log Rule
After completing each task, append a new entry to `KAMSI_DEVLOG.md` in the root of the repo using this exact format:

## [Milestone]-[Task] — [Task Name]
Date: [date]
Status: ✅ Complete

### What was built
- bullet points of everything created or changed

### What's working
- bullet points of what you can currently see/run/test

### Known issues / notes
- any problems, limitations, or things to revisit

---

Never overwrite previous entries. Always append to the bottom.