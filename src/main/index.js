import { app, BrowserWindow, screen, globalShortcut, ipcMain } from 'electron'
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
    if (companionWindow && !companionWindow.isDestroyed()) {
      const { x, y } = screen.getCursorScreenPoint()
      companionWindow.setPosition(x + 16, y + 8)
    }
  }, 100)
}

app.whenReady().then(() => {
  createCompanionWindow()
  
  // Register after app is ready, inside whenReady()
  globalShortcut.register('CommandOrControl+Shift+K', () => {
    if (companionWindow && !companionWindow.isDestroyed()) {
      companionWindow.webContents.send('toggle-expanded')
    }
  })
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

app.on('window-all-closed', () => {
  clearInterval(cursorInterval)
  if (process.platform !== 'darwin') app.quit()
})

// Cleanup on quit
app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})
