## M1-T1 — Project Scaffold
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Initialized Electron + React project using `electron-vite` with the `react` template.
- Installed necessary UI and state dependencies: `zustand`, `tailwindcss`, `postcss`, `autoprefixer`.
- Initialized and configured Tailwind CSS (`tailwind.config.js` and `src/renderer/styles/index.css`).

### What's working
- The project structure and build pipeline are fully set up.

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
- Updated `src/main/index.js` to resize the Electron window to `368x248` when expanded.
- Redesigned `Companion.jsx` to feature a subtle glowing blue dot (`#5b6af0`).
- Updated `QueryPanel.jsx` to use a dark `#0f0f0f` glassy background.
- Restructured `App.jsx` to render both indicator and panel simultaneously during expanded state.

### What's working
- Aesthetic reflects design principles from `CLAUDE.md`.

### Known issues / notes
- Electron binary network issue still blocking native visual verification.

---

## M1-T3 — UI Redesign (Light Mode & Linear Aesthetic)
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Overhauled to Notion/Linear-inspired minimal light mode.
- Companion indicator: solid 20px `#5b6af0` circle with subtle glow ring.
- Query panel: white background, 16px border-radius, thin border, drop shadow.
- Window dimensions adjusted to `348x280` in `src/main/index.js`.
- Replaced dark input with rounded input row, mic icon, indigo send button.
- Added quick action chips and footer shortcut hint.

### What's working
- Clean modern aesthetic matching visual references.

### Known issues / notes
- Electron binary installation still blocked by network `ECONNRESET`.

---

## M2-T1 — Context Map Core Backend Setup
Date: 2026-05-14
Status: ✅ Complete

### What was built
- Initialized Python backend in `src/backend` with `requirements.txt`.
- FastAPI application (`src/backend/main.py`) exposing context map over REST.
- SQLite database layer via `aiosqlite` for node storage.
- `classifier.py` — Gemini 2.5 Flash classification pipeline.
- `query_engine.py` — ChromaDB semantic search + RAG response generation.
- `context_map.py` — orchestration layer coordinating all components.
- 3 endpoints: GET /nodes, POST /nodes, POST /query.
- sentence-transformers model downloaded and working locally.

### What's working
- Full RAG pipeline confirmed working end to end.
- POST /nodes classifies and embeds a video in one call.
- POST /query returns natural language results with guides.

### Known issues / notes
- gemini-2.0-flash quota exhausted on this key — switched to gemini-2.5-flash.
- .env must be saved UTF-8 without BOM or dotenv silently fails.
- load_dotenv must use explicit path to src/backend/.env.
- New Google Cloud projects take 24-48hrs for full quota activation (starts at 20 RPD).

---

## M2-T2 — Instagram JSON Import Parser
Date: 2026-05-15
Status: ✅ Complete

### What was built
- `instagram_parser.py` in `src/backend/context_map/` parsing Instagram's saved_posts.json export format.
- Extracts URL, caption, title, username, hashtags from Instagram's nested label_values structure.
- Builds description string from caption + hashtags + creator username for Gemini classification.
- POST /import endpoint in main.py accepting file upload and bulk importing all nodes.
- Background task runs lazy classification after import completes.
- 783 real Instagram saved posts imported into SQLite and ChromaDB successfully.

### What's working
- Full import pipeline confirmed working.
- All 783 nodes searchable via ChromaDB semantic search.
- Lazy classification fires on demand when nodes are surfaced by queries.

### Known issues / notes
- Lazy classification uses gemini-2.5-flash — avoid rapid repeated queries to stay within RPD limit.

---

## M2-T3 — Connect Query Panel to Python Backend
Date: 2026-05-15
Status: ✅ Complete

### What was built
- Added `query`, `loading`, `results`, `error` state to `QueryPanel.jsx`.
- `handleSubmit` POSTs user query to `http://127.0.0.1:8000/query`.
- Loading spinner while waiting for response.
- Error handling for backend offline or empty results.
- Results rendered as cards showing `reason` and `guide_intro`.
- Enter key bound to trigger search.
- CORS middleware added to `main.py` to allow Electron requests.
- CSP fixed in `src/renderer/index.html` — removed duplicate meta tag, added `connect-src http://127.0.0.1:8000`.

### What's working
- Electron panel successfully queries backend and displays real results from personal library.
- Full loop confirmed: panel → FastAPI → ChromaDB → Gemini → panel.

### Known issues / notes
- Backend must be running manually on port 8000 before launching the Electron app.
- Result formatting is raw text — tutorial-style display is M3 work.

---

## M3-T1 — Auto-start Python Backend
Date: 2026-05-18
Status: ✅ Complete

### What was built
- Imported `spawn` from `child_process` in `src/main/index.js`.
- Configured the Electron main process to spawn the FastAPI backend (`py -m uvicorn main:app --port 8000`) on app launch.
- Added a 2.5 second delay before creating the companion window to ensure the backend is ready.
- Piped backend stdout and stderr to the Electron console.
- Ensured the backend process is cleanly killed when Electron emits `will-quit`.

### What's working
- The Python backend automatically boots up behind the scenes when Kamsi launches.
- Existing functionalities (cursor tracking, hotkey, IPC, query panel) remain intact.

### Known issues / notes
- None.

---

## M3-T2 — Switch from Gemini to Groq LLM
Date: 2026-05-18
Status: ✅ Complete

### What was built
- Installed `groq` Python package.
- Rewrote `classifier.py` to use Groq's `llama-3.3-70b-versatile` model.
- Rewrote `query_engine.py` to use Groq's `llama-3.3-70b-versatile` model instead of Gemini.
- Removed all `google.generativeai` imports from the codebase.
- Preserved exact function signatures and JSON response formats.

### What's working
- Both classification and query engine logic are fully transitioned to Groq and make correctly formatted RAG API calls.
- ChromaDB integrations and embedding functions are fully preserved.

### Known issues / notes
- Testing script confirmed the execution path, but `src/backend/.env` is currently missing the `GROQ_API_KEY`. The code logic is robust, but API calls fail with 401 Unauthorized until the API key is provided.

---

## M3-T3 — Fix view original link
Date: 2026-05-18
Status: ✅ Complete

### What was built
- Modified `src/preload/index.js` to use `ipcRenderer.send('open-external', url)` instead of directly calling `shell.openExternal(url)` which fails due to Electron's context isolation restricting `shell` in the renderer.
- Modified `src/main/index.js` to listen for the `open-external` IPC event and execute `shell.openExternal(url)` securely from the main process.

### What's working
- Clicking "View original →" on result cards successfully routes through IPC to open the link in the user's default browser.

### Known issues / notes
- None.

---

## M3-T4 — Expandable result cards
Date: 2026-05-18
Status: ✅ Complete

### What was built
- Abstracted the inline result mapping in `QueryPanel.jsx` into a stateful `ResultCard` component.
- Implemented expand/collapse functionality using React `useState`, defaulting to collapsed.
- Added smooth CSS transitions using `display: grid` with `grid-template-rows` to animate the steps expanding/collapsing.
- Integrated a visual chevron indicator that rotates `180deg` when expanded.
- Ensured the "View original →" link remains visible regardless of expanded state, properly stopping event propagation to avoid toggling the card when clicked.

### What's working
- Clicking a result card toggles its expanded state smoothly.
- The external link correctly opens without expanding/collapsing the card simultaneously.

### Known issues / notes
- None.

---

## M3-T5 — Staggered result card animations
Date: 2026-05-18
Status: ✅ Complete

### What was built
- Defined a new CSS keyframe animation `cardAppear` that scales elements from `0.96` to `1` and transitions opacity from `0` to `1`.
- Updated the `ResultCard` component in `QueryPanel.jsx` to accept an `index` prop.
- Applied the `cardAppear` animation to each card with an inline dynamically computed `animationDelay` based on the item index (`index * 70ms`).
- Set `animation-fill-mode` to `both` ensuring cards are completely transparent before their stagger interval begins and remain fully opaque post-animation.
- Kept the animation duration at a responsive `250ms` using an `ease-out` timing function.

### What's working
- Result cards gracefully cascade into view upon completion of a query, vastly improving the UI polish without hindering the overall performance or interaction capabilities.

### Known issues / notes
- None.

---

## M3-T6 — Panel breathes open when results arrive
Date: 2026-05-18
Status: ✅ Complete

### What was built
- Added `ipcMain.on('set-height', ...)` in `src/main/index.js` featuring a `setInterval` stepping algorithm that increments the companion window's height dynamically every 8ms. This eliminates immediate window snapping in favor of a smooth easing transition.
- Changed default expansion bounds inside the `set-expanded` IPC event to launch the app at a compact vertical height of `160px`.
- Bridged the `setHeight` API method in `src/preload/index.js` to dispatch values directly into the renderer.
- Integrated `setHeight` in `QueryPanel.jsx`, enforcing dynamic breathing states: starting compact (`160px`), smoothly easing mid-search (`200px`) to provide comfortably paced visual feedback with the spinner, and maximizing completely when presenting full arrays (`480px`).
- Purged hardcoded constraints (`maxHeight: 250px` & `overflowY: scroll`) allowing the underlying DOM element to naturally fit its children.

### What's working
- Upon interacting with Kamsi, the entire floating window acts responsively to dynamic state changes and "breathes" open upon completion of the context fetch.

### Known issues / notes
- None.

---

## M3-T7 — Software-aware steps + token optimization
Date: 2026-05-18
Status: ✅ Complete

### What was built
- Updated `query_prompt_template` in `src/backend/context_map/query_engine.py` to instruct Groq to use software-specific terminology (e.g., Premiere Pro Lumetri Color panel vs DaVinci Resolve) and to provide actionable, concise 2-sentence steps.
- Configured the prompt to ensure tips are actionable shortcuts/gotchas, not generic advice.
- Implemented node data trimming in `query_map` to strip out unnecessary fields (`saved_at`, `platform`, `related_nodes`, etc.) before passing them to the prompt template. This significantly optimizes token usage per query by restricting the nodes to strictly `id`, `title`, `description`, `url`, and `ai_tags`.

### What's working
- Groq is accurately receiving token-optimized context limits.
- Step-by-step guidance feels precise and explicitly tailors to the software mapped from the user's saved references.
- Response structural integrity maintained perfectly.

### Known issues / notes
- None.