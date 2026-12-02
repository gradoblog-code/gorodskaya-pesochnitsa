// Мост для отладочной панели обновления (правый верхний угол)
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('gpDev', {
  info: () => ipcRenderer.invoke('gp:info'),
  reload: () => ipcRenderer.send('gp:reload'),
  relaunch: () => ipcRenderer.send('gp:relaunch'),
  devtools: () => ipcRenderer.send('gp:devtools'),
  openFolder: () => ipcRenderer.send('gp:folder'),
  onChange: (cb) => ipcRenderer.on('gp:changed', (e, d) => cb(d)),
  invoke: (p, kind) => ipcRenderer.invoke('gp:invoke', p, kind),
  bgSave: (name, b64) => ipcRenderer.invoke('gp:bgsave', name, b64),
  bgRead: (name) => ipcRenderer.invoke('gp:bgread', name),
});
// оболочка программы: выход с вопросом о сохранении, примеры, сохранение файлов
contextBridge.exposeInMainWorld('gpApp', {
  onCloseReq: (cb) => ipcRenderer.on('gp:close-req', () => { ipcRenderer.send('gp:close-ack'); cb(); }),
  quit: () => ipcRenderer.send('gp:quit'),
  saveFile: (name, text) => ipcRenderer.invoke('gp:savefile', name, text),
  saveVideo: (name, b64, ext) => ipcRenderer.invoke('gp:savevideo', name, b64, ext),
  examples: () => ipcRenderer.invoke('gp:examples'),
  example: (f) => ipcRenderer.invoke('gp:example', f),
  info: () => ipcRenderer.invoke('gp:info'),
  pickDir: () => ipcRenderer.invoke('gp:pickdir'),
  writeOut: (dir, name, b64) => ipcRenderer.invoke('gp:writeout', dir, name, b64),
  openDir: (dir) => ipcRenderer.send('gp:opendir', dir),
  vehfixSave: (txt) => ipcRenderer.invoke('gp:vehfix-save', txt),
  partnerZip: () => ipcRenderer.invoke('gp:partnerzip'),
});
