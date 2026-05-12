# Skill: Electron Shell (M1)

## Metadata
- **name:** electron-shell
- **version:** 1.0.0
- **milestone:** M1
- **triggers:** cursor window, floating window, hotkey, electron setup, companion shell, frameless window, always on top, system tray, scaffold, electron-vite
- **description:** Guides the agent to build Kamsi's M1 cursor companion shell — a frameless always-on-top Electron window that follows the cursor, with a global hotkey to expand/collapse a query panel. No AI functionality yet — UI skeleton only.

---

## Context

You are building M1 of Kamsi — a Windows PC desktop companion for video editors.

M1 is purely the shell. No AI. No backend. Just:
1. A floating indicator that follows the cursor
2. A hotkey that expands it into a query panel
3. A clean dark UI skeleton

Always read CLAUDE.md before starting. The design rules, color palette, and folder structure defined there are non-negotiable.

---

## Stack for This Skill

- **electron-vite** — project scaffold (not plain Electron or CRA)
- **React** — renderer/UI layer
- **Tailwind CSS** — styling
- **Zustand** — global state (collapsed/expanded)
- **Electron globalShortcut** — hotkey registration
- **Electron screen API** — cursor position tracking

---

## Task Execution Order

Complete tasks in strict order. Never blend tasks. Commit after each.

---

## T1 — Project Scaffold

### Goal
Initialize the project with electron-vite and confirm it launches.

### Steps

1. Scaffold the project:
```bash
npm create electron-vite@latest kamsi -- --template react
cd kamsi
npm install
```

2. Install additional dependencies:
```bash
npm install zustand
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

3. Configure Tailwind — update `tailwind.config.js`:
```js
export default {
  content: ['./src/renderer/**/*.{js,jsx,ts,tsx}', './index.html'],
  theme: { extend: {} },
  plugins: [],
}
```

4. Add Tailwind to `src/renderer/styles/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

5. Confirm launch:
```bash
npm run dev
```

### Commit
```
M1-T1: Electron React scaffold
```

### Done When
- App launches with a default Electron window
- No console errors
- Tailwind and Zustand are installed

---

## T2 — Floating Cursor Window

### Goal
Replace the default window with a frameless, transparent, always-on-top window that follows the cursor.

### Main Process — `src/main/index.js`

Replace the default window creation with this:

```js
import { app, BrowserWindow, screen } from 'electron'
import { join } from 'path'

let companionWindow
let cursorInterval

function createCompanionWindow() {
  companionWindow = new BrowserWindow({
    width: 48,
    height: 48,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: false,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
    },
  })

  // Load the renderer
  if (process.env.VITE_DEV_SERVER_URL) {
    companionWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    companionWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // Follow the cursor
  cursorInterval = setInterval(() => {
    const { x, y } = screen.getCursorScreenPoint()
    companionWindow.setPosition(x + 16, y + 8)
  }, 100)
}

app.whenReady().then(createCompanionWindow)

app.on('window-all-closed', () => {
  clearInterval(cursorInterval)
  if (process.platform !== 'darwin') app.quit()
})
```

### Renderer — `src/renderer/components/Companion.jsx`

```jsx
export default function Companion({ expanded }) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      {/* Floating indicator — visible in both states */}
      <div
        className="w-3 h-3 rounded-full transition-all duration-150"
        style={{ backgroundColor: '#5b6af0' }}
      />
    </div>
  )
}
```

### Renderer — `src/renderer/App.jsx`

```jsx
import Companion from './components/Companion'

export default function App() {
  return (
    <div className="w-full h-full bg-transparent">
      <Companion expanded={false} />
    </div>
  )
}
```

### Critical Window Settings
- `frame: false` — no title bar
- `transparent: true` — see-through background
- `alwaysOnTop: true` — floats above all apps
- `skipTaskbar: true` — not in taskbar
- `focusable: false` — never steals focus
- `setIgnoreMouseEvents(true)` — clicks pass through (add in T3 when toggling)

### Commit
```
M1-T2: Cursor following window
```

### Done When
- A small blue dot follows the cursor around the screen
- No window frame or background visible
- App is not visible in the taskbar
- Clicking anywhere on screen works normally underneath the dot

---

## T3 — Hotkey Expand/Collapse

### Goal
Register `Ctrl+Shift+K` globally. When triggered, toggle between collapsed (small dot) and expanded (query panel).

### State — Zustand store `src/renderer/store/useKamsiStore.js`

```js
import { create } from 'zustand'

const useKamsiStore = create((set) => ({
  expanded: false,
  toggleExpanded: () => set((state) => ({ expanded: !state.expanded })),
}))

export default useKamsiStore
```

### Main Process — add to `src/main/index.js`

```js
import { globalShortcut, ipcMain } from 'electron'

// Register after app is ready, inside whenReady()
globalShortcut.register('CommandOrControl+Shift+K', () => {
  companionWindow.webContents.send('toggle-expanded')
})

// Listen for renderer telling main to resize + toggle mouse events
ipcMain.on('set-expanded', (_, isExpanded) => {
  if (isExpanded) {
    companionWindow.setSize(320, 200)
    companionWindow.setFocusable(true)
    companionWindow.focus()
    companionWindow.setIgnoreMouseEvents(false)
  } else {
    companionWindow.setSize(48, 48)
    companionWindow.setFocusable(false)
    companionWindow.setIgnoreMouseEvents(true)
  }
})

// Cleanup on quit
app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})
```

### Preload — `src/preload/index.js`

```js
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('kamsi', {
  onToggle: (callback) => ipcRenderer.on('toggle-expanded', callback),
  setExpanded: (val) => ipcRenderer.send('set-expanded', val),
})
```

### Renderer — update `src/renderer/App.jsx`

```jsx
import { useEffect } from 'react'
import Companion from './components/Companion'
import QueryPanel from './components/QueryPanel'
import useKamsiStore from './store/useKamsiStore'

export default function App() {
  const { expanded, toggleExpanded } = useKamsiStore()

  useEffect(() => {
    window.kamsi.onToggle(() => {
      toggleExpanded()
      window.kamsi.setExpanded(!expanded)
    })
  }, [expanded])

  return (
    <div className="w-full h-full bg-transparent">
      {expanded ? <QueryPanel /> : <Companion />}
    </div>
  )
}
```

### Renderer — `src/renderer/components/QueryPanel.jsx`

```jsx
export default function QueryPanel() {
  return (
    <div
      className="w-full h-full rounded-xl p-3 flex flex-col gap-2"
      style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#5b6af0' }} />
        <span className="text-xs font-medium" style={{ color: '#888888' }}>
          kamsi
        </span>
      </div>

      {/* Input */}
      <input
        type="text"
        placeholder="What are you looking for?"
        className="w-full rounded-lg px-3 py-2 text-sm outline-none"
        style={{
          backgroundColor: '#0f0f0f',
          border: '1px solid #2a2a2a',
          color: '#e8e8e8',
        }}
        autoFocus
      />

      {/* Send button */}
      <button
        className="w-full rounded-lg py-2 text-sm font-medium transition-colors duration-150"
        style={{ backgroundColor: '#5b6af0', color: '#ffffff' }}
      >
        Ask Kamsi
      </button>
    </div>
  )
}
```

### Commit
```
M1-T3: Hotkey expand collapse
```

### Done When
- `Ctrl+Shift+K` anywhere on screen expands the companion into a dark panel
- Panel shows: small dot header, text input, "Ask Kamsi" button
- Pressing the hotkey again collapses back to the small dot
- Clicking works normally on apps underneath when collapsed
- No functionality on the button yet — UI shell only

---

## Common Errors & Fixes

| Error | Fix |
|---|---|
| `globalShortcut` not working | Must be called inside `app.whenReady()` |
| Window not transparent | Must set `transparent: true` AND use `bg-transparent` in renderer |
| Clicks not passing through | Call `setIgnoreMouseEvents(true)` when collapsed |
| IPC not working | Ensure preload is loading and `contextIsolation: true` is set |
| Tailwind not applying | Check `content` paths in `tailwind.config.js` match your file structure |
| Window flickers when moving | Increase interval from 100ms or use `requestAnimationFrame` alternative |

---

## Quality Checklist Before Committing Each Task

- [ ] No console errors in dev tools
- [ ] Window behaves correctly (transparent, frameless, always on top)
- [ ] Clicks pass through when collapsed
- [ ] Hotkey works from any app (not just when Kamsi is focused)
- [ ] UI matches the dark color palette from CLAUDE.md
- [ ] Code is split correctly — no Electron API calls inside React components
- [ ] Component files are under 150 lines
