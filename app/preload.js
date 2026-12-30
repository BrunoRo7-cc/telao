const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('telaoNative', {
  platform: process.platform,
  sources: () => ipcRenderer.invoke('telao:sources'),
  startAudio: id => ipcRenderer.invoke('telao:audio-start', id),
  stopAudio: () => ipcRenderer.invoke('telao:audio-stop'),
  onPcm: fn => { ipcRenderer.removeAllListeners('telao:pcm'); ipcRenderer.on('telao:pcm', (e, b) => fn(b)); },
  teclas: l => ipcRenderer.invoke('telao:teclas', l),
  onTecla: fn => { ipcRenderer.removeAllListeners('telao:tecla'); ipcRenderer.on('telao:tecla', (e, t) => fn(t)); },
  marca: (tela, m) => ipcRenderer.send('telao:marca', tela, m),
  marcaFim: () => ipcRenderer.send('telao:marca-fim'),
  onMarca: fn => { ipcRenderer.removeAllListeners('telao:marca'); ipcRenderer.on('telao:marca', (e, m) => fn(m)); },
  version: () => ipcRenderer.invoke('telao:version'),
  getJSON: (url, opts) => ipcRenderer.invoke('telao:get-json', url, opts),
  checkUpdate: () => ipcRenderer.invoke('telao:update-check'),
  installUpdate: () => ipcRenderer.invoke('telao:update-install'),
  onUpdate: fn => { ipcRenderer.removeAllListeners('telao:update'); ipcRenderer.on('telao:update', (e, u) => fn(u)); },
  onUpdateProgress: fn => { ipcRenderer.removeAllListeners('telao:update-progress'); ipcRenderer.on('telao:update-progress', (e, p) => fn(p)); },
  onFault: fn => { ipcRenderer.removeAllListeners('telao:falha'); ipcRenderer.on('telao:falha', (e, t) => fn(t)); },
  onAudioEnded: fn => { ipcRenderer.removeAllListeners('telao:audio-ended'); ipcRenderer.on('telao:audio-ended', () => fn()); }
});
