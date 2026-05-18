import { contextBridge, ipcRenderer } from 'electron'
const { shell } = require('electron')

contextBridge.exposeInMainWorld('kamsi', {
  onToggle: (callback) => {
    ipcRenderer.removeAllListeners('toggle-expanded')
    ipcRenderer.on('toggle-expanded', callback)
  },
  setExpanded: (val) => ipcRenderer.send('set-expanded', val),
  openExternal: (url) => shell.openExternal(url)
})