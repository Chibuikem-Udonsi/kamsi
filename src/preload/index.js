import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('kamsi', {
  onToggle: (callback) => ipcRenderer.on('toggle-expanded', callback),
  setExpanded: (val) => ipcRenderer.send('set-expanded', val),
})
