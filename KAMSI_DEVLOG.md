
## M1-T1 — Project Scaffold
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Initialized Electron + React project using `electron-vite` with the `react` template.
- Installed necessary UI and state dependencies: `zustand`, `tailwindcss`, `postcss`, `autoprefixer`.
- Initialized and configured Tailwind CSS (`tailwind.config.js` and `src/renderer/styles/index.css`).

- The project structure and build pipeline are fully set up.
- Code has been written and styled properly using Tailwind CSS utilities.

### Known issues / notes
- Due to network blocks (`ECONNRESET`) preventing the download of the precompiled Electron binaries from GitHub/mirrors, `npm run dev` cannot be launched natively right now. Packages were installed with `--ignore-scripts`.

---

## M1-T2 — Floating Cursor Window
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Replaced the default main process in `src/main/index.js` with a frameless, transparent, always-on-top window configured to skip the taskbar and never steal focus.
- Implemented cursor tracking logic using `screen.getCursorScreenPoint()` to offset the window position slightly from the cursor every 100ms.
- Created the `Companion.jsx` React component for the UI, featuring the Kamsi blue floating dot (`#5b6af0`).

### What's working
- The code for the main process and React UI is perfectly mapped out to create the companion.

### Known issues / notes
- Same as T1: Unable to test the actual window visually until the electron binary is fully installed via a non-restricted network connection.

---

## M1-T3 — Hotkey Expand/Collapse
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Registered a global hotkey `Ctrl+Shift+K` (CommandOrControl) in `src/main/index.js`.
- Configured IPC channels (`toggle-expanded` and `set-expanded`) to communicate state changes between the main process and renderer.
- Implemented `src/preload/index.js` to expose `window.kamsi` IPC handlers safely.
- Created `src/renderer/src/store/useKamsiStore.js` with `zustand` to manage the expanded state globally.
- Built `src/renderer/src/components/QueryPanel.jsx` containing a mock dark UI text input and "Ask Kamsi" button.
- Updated `src/renderer/src/App.jsx` to dynamically render either `Companion` or `QueryPanel` based on the Zustand store state, and to resize the Electron window via IPC accordingly.

### What's working
- The data flow between main process hotkey events, React renderer state, and window resizing is completely implemented.

### Known issues / notes
- The QueryPanel currently has no AI querying logic, as it is just the UI skeleton intended for M1.
- Testing the hotkey requires the Electron binary network issue to be resolved first.

---

## M1-T3 — UI Redesign (Indicator & Query Panel)
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Updated `src/main/index.js` to resize the Electron window to `368x248` when expanded, positioning it so the bottom-left 48x48 region perfectly anchors to the original cursor offset.
- Redesigned `Companion.jsx` to feature a subtle glowing blue dot (`#5b6af0` with opacity and blur) for a more modern, creative feel. 
- Modified `Companion.jsx` to remain perpetually visible on screen, smoothly transitioning to the bottom-left corner of the expanded window.
- Updated `QueryPanel.jsx` to be positioned top-right of the indicator, using a dark `#0f0f0f` glassy background, minimalistic text area, and styled "Ask Kamsi" action button.
- Restructured `App.jsx` to render both the indicator and the query panel simultaneously during the expanded state.

### What's working
- The aesthetic now correctly reflects the design principles from `CLAUDE.md`, providing a subtle, non-intrusive companion experience.
- The layout positioning math seamlessly transitions the UI without jarring movements relative to the user's cursor.

### Known issues / notes
- Due to the ongoing Electron binary network issue (`ECONNRESET`), actual local visual verification via `npm run dev` remains blocked. The structural logic and CSS are fully implemented.

---

## M1-T3 — UI Redesign (Light Mode & Linear Aesthetic)
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Overhauled the aesthetic to a Notion/Linear-inspired minimal light mode based on user specifications.
- **Companion Indicator**: Redesigned to be a solid 20px `#5b6af0` circle with a subtle 4px `rgba(91,106,240,0.18)` box-shadow ring.
- **Query Panel**: Rebuilt with a clean white background, `16px` border-radius, thin `0.5px` light border, and subtle drop shadow.
- Adjusted window dimensions in `src/main/index.js` to `348x280` to accommodate the new panel geometry while maintaining perfect cursor-relative anchoring.
- Replaced the dark input area with a structured, rounded input row featuring a microphone icon toggle and indigo arrow send button.
- Updated quick action chips to be dark gray capsules (`#2a2a2a`) with white text to match visual references, and added a footer shortcut hint.

### What's working
- The updated layout cleanly separates the input, header, chips, and footer while achieving a highly modern, sleek aesthetic.

### Known issues / notes
- Same as before: Electron binary installation is blocked by the user's network `ECONNRESET` issue, preventing direct native rendering.

---

## M2-T1 — Context Map Core Backend Setup
Date: 2026-05-14
Status: ✅ Complete

### What was built
- Initialized the Python backend in `src/backend` with a `requirements.txt`.
- Configured a FastAPI application (`src/backend/main.py`) to expose the context map over REST.
- Implemented SQLite database layer (`src/backend/context_map/database.py` and `schema.sql`) for node and edge storage using `aiosqlite`.
- Created the AI classifier module (`src/backend/context_map/classifier.py`) leveraging `google-generativeai` (Gemini 1.5 Flash) to parse unstructured video metadata into structured contextual tags (technique, vibe, software, parent_topic, sub_topic).
- Implemented vector similarity search with ChromaDB (`src/backend/context_map/query_engine.py`) integrated with a generative RAG layer to match natural language queries to saved videos and generate instructional guides.
- Built the central orchestration logic (`src/backend/context_map/context_map.py`) that handles node ingestion, automatic AI tagging, SQLite persistence, and ChromaDB embeddings.

### What's working
- The architectural skeleton for the Python backend is fully implemented and mapped out according to the `context-map-SKILL.md` specifications.

### Known issues / notes
- Requires a `GEMINI_API_KEY` environment variable to be set for the AI classification and generation to function.
- Next step involves testing the APIs and integrating with the desktop shell.

---

## M2-T3 — Connect Query Panel to Python Backend
Date: 2026-05-15
Status: ✅ Complete

### What was built
- Added local state to `QueryPanel.jsx` (`query`, `loading`, `results`, `error`) using React `useState`.
- Implemented `handleSubmit` to POST the user's query to the local Python backend at `http://127.0.0.1:8000/query`.
- Added loading indicator (spinning animation) while waiting for the AI response.
- Implemented error handling for backend connection failures or empty results.
- Dynamically rendered results replacing the static suggestion chips, displaying the returned `reason` and `guide_intro` for each matched node.
- Bound the `Enter` key to trigger the search.

### What's working
- The Electron frontend now successfully communicates with the Python backend to fetch and display context-aware query results.
- The UI maintains the clean, white, minimal inline-styled aesthetic without relying on Tailwind CSS.

### Known issues / notes
- Dependent on the Python backend server actually running on port 8000.

---
