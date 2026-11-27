const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pocketbook', {
  platform: process.platform,
  load: () => ipcRenderer.invoke('store:load'),
  save: state => ipcRenderer.invoke('store:save', JSON.stringify(state)),
  where: () => ipcRenderer.invoke('store:where'),
  reveal: () => ipcRenderer.invoke('store:reveal'),
  onMenu: (name, fn) => ipcRenderer.on('menu:' + name, () => fn()),
});
