# Kamsi — Project Context Document

> Last updated from conversation history. Use this as the source of truth for all sessions.

---

## What Is Kamsi?

Kamsi is a **PC desktop companion** (Windows-first) that builds a **personal context map** from your saved content, so you never lose a reference mid-workflow again.

Named after the creator — Kamsi (short for Kamsiyochukwu), meaning "as I asked/begged from God." The name fits: the app surfaces exactly what you need, right when you need it.

**Core identity:** Kamsi isn't a general AI assistant. It's powered by *your own saved library* — your taste, your references, your collection.

---

## The Problem It Solves

Video editors (and creatives generally) save hundreds of videos — effects, transitions, color grades, camera moves — across Instagram and other platforms. When you're mid-edit and need a reference, you can't find it. The saves are disconnected from the workflow.

---

## The Vision

A cursor-following companion that:
1. Connects to your saved content across platforms
2. Builds a **self-organizing context map** from that content
3. Sits in your workflow — always visible, never intrusive
4. When you hit a wall, you call it, describe what you need, and it surfaces the right saved reference + guides you through it

---

## Core Features (MVP v0.1)

### 1. Floating Cursor Companion
- A small indicator that **follows your cursor** at all times — subtle but always present
- Hotkey: **Ctrl + Shift + K** to expand/collapse
- Expands into a query panel (text input + send button)
- Dark, minimal, clean UI
- Built with **Electron + React** (Windows)

### 2. Self-Organizing Context Map
- AI reads captions, descriptions, and metadata from saved videos
- **Automatically** tags and places each video in a hierarchy — no manual tagging
- Hierarchy is **dynamic**: builds and grows itself based on what you actually save
- Example structure:
  - Video Editing
    - Transitions
    - Color Grading
    - Sound Design
    - Motion Design
  - (Other parent nodes emerge as you save more content)
- Videos with no siblings sit as isolated nodes until related content arrives
- Different creators get completely different maps — it personalizes itself

### 3. Instagram Sync (MVP Flow)
- **Backlog (one-time setup):** User downloads Instagram data export (JSON) from Settings → "Download your information", drags it into Kamsi, which reads saved posts and builds the initial map
- **Going forward:** "Save to Kamsi" — instead of hitting save on Instagram, user shares the video to Kamsi via the mobile share sheet
- Works cross-platform: same share action works on TikTok, YouTube, Twitter, Pinterest, etc.
- When Kamsi receives a share: pulls URL + publicly available metadata (title, description, caption, thumbnail) → AI tags it → adds to map

### 4. Query + Guide Flow
- User describes what they need: *"I want cool fast transitions for an opening montage"*
- Kamsi searches the context map
- Returns matched saved videos as cards with descriptions and links
- User picks one (or elements from multiple)
- Kamsi builds a step-by-step tutorial/guide from the description/caption context it has

---

## What's NOT in MVP

- Video analysis (actually watching/timestamping videos) — future
- YouTube caption extraction — future
- Fully automatic mobile sync — future
- Other platforms beyond Instagram — future
- Voice input — future
- Comments as context — undecided

---

## Tech Stack

| Layer | Tool |
|---|---|
| Desktop shell | Electron |
| UI | React |
| AI/backend | Python |
| Build tool | electron-vite |
| Version control | Git + GitHub (private repo: `Chibuikem-Udonsi/kamsi`) |

---

## Build Order (Milestones)

### M1 — Cursor Companion Shell
Floating window that follows cursor. Hotkey expand/collapse. No AI yet — just the UI skeleton running as a real Windows app.

**Task 1 — Project scaffold**
- Electron + React project called "kamsi"
- Folder structure:
  - `/src/main` — Electron main process
  - `/src/renderer` — React UI
  - `/src/assets`
- Build tool: electron-vite

**Task 2 — Floating cursor window**
- Frameless, always-on-top, transparent BrowserWindow
- No taskbar presence
- Tracks cursor every 100ms via `screen.getCursorScreenPoint()`
- Offsets 16px right, 8px down from cursor
- Small floating indicator (circle or triangle) in renderer

**Task 3 — Hotkey expand/collapse**
- Global hotkey: `Ctrl + Shift + K` via `globalShortcut`
- Collapsed → expanded: 320px wide, 200px tall panel near cursor
- Expanded → collapsed: back to small indicator
- Panel has text input + send button (UI only, no logic yet)
- Style: dark, minimal, clean

### M2 — Context Map Core
Python backend. AI reads metadata. Map builds itself.

### M3 — Instagram Import
JSON export parser. One-time backlog import flow.

### M4 — Query + Guide
Natural language query → map search → results cards → tutorial generation.

### M5 — Mobile Share Target
"Save to Kamsi" as a mobile share extension.

---

## Git Setup (Done)

```bash
# Repo connected at:
https://github.com/Chibuikem-Udonsi/kamsi

# Git identity set:
git config --global user.email "udonsichibuikem@gmail.com"
git config --global user.name "Chibuikem-Udonsi"

# Commit format:
git add .
git commit -m "M1-T1: description"
git push
```

---

## Antigravity (AI IDE) Setup

- Tool: **Antigravity** (Google's agentic IDE)
- Default model: Gemini 3.1 Pro (2M token context window)
- Use Claude Opus only for complex reasoning tasks (context map logic)
- Use Manager view for long-running tasks — more token-efficient
- Scope each agent to one milestone — don't let conversations grow huge
- Skills library: `antigravity-awesome-skills` (1,400+ skills)
  - Install: `npx skills add sickn33/antigravity-awesome-skills`
  - Project skills go in `.agent/skills/` (committed to repo)
  - Global skills go in `~/.gemini/antigravity/skills/`

---

## Key Design Decisions & Reasoning

| Decision | Chosen | Why |
|---|---|---|
| Platform | Windows PC | That's what the creator uses |
| UI style | Cursor-following companion | Always present, subtle — stronger product identity than tray app |
| Framework | Electron + React | Creator knows React (from other project), Python for AI layer |
| Instagram sync | Export JSON + Share target | Official API doesn't expose saves; this is clean and legitimate |
| Context map | Dynamic/self-organizing | Personalizes to each user, no manual tagging, reflects real taste |
| Name | Kamsi | Creator's name, natural as voice trigger ("Hey Kamsi"), meaning fits |

---

## Design Language

- Theme: **Dark**
- Accent color: `#5b6af0` (dark indigo) — adjust if vibe changes
- Feel: minimal, clean, always-present-not-intrusive

---

## Open Questions / Future Decisions

- [ ] Better mobile sync without share tap friction (wall hit — needs future iteration)
- [ ] Video analysis layer (vision model, frame timestamping)
- [ ] Whether to include comments as context source
- [ ] Voice trigger implementation
- [ ] Expand to other platforms (YouTube, TikTok, etc.)
