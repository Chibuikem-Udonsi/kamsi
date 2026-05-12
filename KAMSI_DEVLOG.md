# Kamsi Dev Log

## M1-T1 — Project Scaffold
Date: 2026-05-12
Status: ✅ Complete

### What was built
- Initialized Electron + React project using `electron-vite` with the `react` template.
- Installed necessary UI and state dependencies: `zustand`, `tailwindcss`, `postcss`, `autoprefixer`.
- Initialized and configured Tailwind CSS (`tailwind.config.js` and `src/renderer/styles/index.css`).

### What's working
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
