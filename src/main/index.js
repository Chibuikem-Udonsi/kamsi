import { app, BrowserWindow, screen, globalShortcut, ipcMain, shell } from 'electron'
import { join } from 'path'
import { spawn } from 'child_process'

let companionWindow
let cursorInterval
let isExpanded = false
let lastPanelPosition = null // ADD THIS
let backendProcess = null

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
  const backendDir = join(app.getAppPath(), 'src', 'backend')
  backendProcess = spawn('py', ['-m', 'uvicorn', 'main:app', '--port', '8000'], {
    cwd: backendDir
  })

  backendProcess.stdout.on('data', (data) => {
    console.log(`[Backend]: ${data.toString()}`)
  })

  backendProcess.stderr.on('data', (data) => {
    console.error(`[Backend Error]: ${data.toString()}`)
  })

  backendProcess.on('close', (code) => {
    console.log(`[Backend] exited with code ${code}`)
  })

  // Add a 2-3 second delay before creating the companion window
  setTimeout(() => {
    createCompanionWindow()

    globalShortcut.register('CommandOrControl+Shift+K', () => {
      if (companionWindow && !companionWindow.isDestroyed()) {
        companionWindow.webContents.send('toggle-expanded')
      }
    })
  }, 2500)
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

ipcMain.on('open-external', (_, url) => {
  shell.openExternal(url)
})

app.on('window-all-closed', () => {
  clearInterval(cursorInterval)
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
  if (backendProcess) {
    backendProcess.kill()
  }
})