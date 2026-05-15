import { app, BrowserWindow, screen, globalShortcut, ipcMain } from 'electron'
import { join } from 'path'

let companionWindow
let cursorInterval
let isExpanded = false
let lastPanelPosition = null // ADD THIS

function startCursorFollow() {
  cursorInterval = setInterval(() => {
    if (companionWindow && !companionWindow.isDestroyed() && !isExpanded) {
      const { x, y } = screen.getCursorScreenPoint()
      companionWindow.setPosition(x + 16, y + 8)
    }
  }, 100)
}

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


  if (process.env['ELECTRON_RENDERER_URL']) {
    companionWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    companionWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  startCursorFollow()
}

app.whenReady().then(() => {
  createCompanionWindow()

  globalShortcut.register('CommandOrControl+Shift+K', () => {
    if (companionWindow && !companionWindow.isDestroyed()) {
      companionWindow.webContents.send('toggle-expanded')
    }
  })
})

ipcMain.on('set-expanded', (_, expandedState) => {
  isExpanded = expandedState

  if (isExpanded) {
    // Use last known position, or default to top-right on first open
    if (lastPanelPosition) {
      companionWindow.setBounds({
        x: lastPanelPosition.x,
        y: lastPanelPosition.y,
        width: 320,
        height: 280,
      })
    } else {
      const { width } = screen.getPrimaryDisplay().workAreaSize
      companionWindow.setBounds({ x: width - 340, y: 20, width: 320, height: 280 })
    }
    companionWindow.setFocusable(true)
    companionWindow.focus()
    companionWindow.setIgnoreMouseEvents(false)
  } else {
    // Save position before collapsing
    const [x, y] = companionWindow.getPosition()
    lastPanelPosition = { x, y }

    const { x: cx, y: cy } = screen.getCursorScreenPoint()
    companionWindow.setBounds({ x: cx + 16, y: cy + 8, width: 48, height: 48 })
    companionWindow.setFocusable(false)
    companionWindow.setIgnoreMouseEvents(true)
  }
})

app.on('window-all-closed', () => {
  clearInterval(cursorInterval)
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})