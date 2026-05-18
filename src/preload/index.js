import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('kamsi', {
  onToggle: (callback) => {
    ipcRenderer.removeAllListeners('toggle-expanded')
    ipcRenderer.on('toggle-expanded', callback)
  },
  setExpanded: (val) => ipcRenderer.send('set-expanded', val),
  openExternal: (url) => ipcRenderer.send('open-external', url)
})