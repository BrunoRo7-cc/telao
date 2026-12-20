// Telão para Windows: janela do app, seletor de telas e captura de áudio por aplicativo.
const { app, BrowserWindow, ipcMain, desktopCapturer, session, shell, net } = require('electron');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const path = require('path');
const { spawn } = require('child_process');

let win = null, audioProc = null;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.setAppUserModelId('app.telao.desktop');

function helperPath() {
  return app.isPackaged ? path.join(process.resourcesPath, 'telao-audio.exe') : path.join(__dirname, 'native', 'telao-audio.exe');
}
function stopAudio() {
  if (audioProc) { try { audioProc.stdin.end(); audioProc.kill(); } catch {} audioProc = null; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#0e1a17', title: 'Telão', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, backgroundThrottling: false }
  });
  win.setMenuBarVisibility(false);
  win.loadFile('telao.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  win.on('closed', () => { stopAudio(); win = null; });
}

app.whenReady().then(() => {
  const allowed = new Set(['media', 'display-capture', 'clipboard-sanitized-write', 'fullscreen', 'notifications', 'speaker-selection']);
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(allowed.has(perm)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => allowed.has(perm));
  createWindow();
});
app.on('window-all-closed', () => { stopAudio(); app.quit(); });

// lista de janelas e telas para o seletor próprio
ipcMain.handle('telao:sources', async () => {
  const list = await desktopCapturer.getSources({ types: ['window', 'screen'], thumbnailSize: { width: 400, height: 225 }, fetchWindowIcons: true });
  const ownTitle = win ? win.getTitle() : '';
  return list
    .filter(s => !(s.id.startsWith('window:') && (s.name === ownTitle || s.name === 'Telão')))
    .map(s => ({ id: s.id, name: s.name, kind: s.id.startsWith('screen:') ? 'screen' : 'window', thumb: s.thumbnail.toDataURL(), icon: s.appIcon ? s.appIcon.toDataURL() : null }));
});

// áudio: janela -> só aquele app (e processos filhos); tela inteira -> tudo menos o próprio Telão
ipcMain.handle('telao:audio-start', (event, sourceId) => new Promise(resolve => {
  stopAudio();
  const m = /^window:(\d+):/.exec(String(sourceId));
  const args = m ? ['window', m[1]] : ['exclude', String(process.pid)];
  let settled = false, err = '';
  const done = r => { if (!settled) { settled = true; resolve(r); } };
  let proc;
  try { proc = spawn(helperPath(), args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }); }
  catch (e) { return done({ ok: false, error: String(e.message || e) }); }
  audioProc = proc;
  proc.stdout.on('data', b => { if (!event.sender.isDestroyed()) event.sender.send('telao:pcm', b); });
  proc.stderr.on('data', b => {
    err += b.toString();
    if (/^OK/m.test(err)) done({ ok: true, mode: m ? 'app' : 'all-but-telao' });
    else if (/^ERR/m.test(err)) done({ ok: false, error: err.trim() });
  });
  proc.on('error', e => done({ ok: false, error: String(e.message || e) }));
  proc.on('exit', code => { if (audioProc === proc) audioProc = null; done({ ok: false, error: 'saiu ' + code + ' ' + err.trim() }); if (!event.sender.isDestroyed()) event.sender.send('telao:audio-ended'); });
  setTimeout(() => done({ ok: false, error: 'tempo esgotado' }), 6000);
}));
ipcMain.handle('telao:audio-stop', () => { stopAudio(); });

// ---------- atualização automática (pelas versões publicadas no GitHub) ----------
const REPO = 'BrunoRo7-cc/telao';
let pendingUpdate = null, updating = false;
const newer = (a, b) => { const x = String(a).replace(/^v/, '').split('.').map(Number), y = String(b).replace(/^v/, '').split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return true; if ((x[i] || 0) < (y[i] || 0)) return false; } return false; };
function getJson(url) { return net.fetch(url, { headers: { 'User-Agent': 'Telao-App', 'Accept': 'application/vnd.github+json' } }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
async function checkUpdate() {
  if (!app.isPackaged || updating) return;
  try {
    const rel = await getJson('https://api.github.com/repos/' + REPO + '/releases/latest');
    if (!rel || rel.draft || rel.prerelease || !newer(rel.tag_name, app.getVersion())) return;
    const exe = (rel.assets || []).find(a => /^Telao-Setup.*\.exe$/i.test(a.name));
    if (!exe) return;
    const sum = (rel.assets || []).find(a => a.name === exe.name + '.sha256');
    pendingUpdate = { version: String(rel.tag_name).replace(/^v/, ''), notes: String(rel.body || '').slice(0, 1500), url: exe.browser_download_url, size: exe.size, sumUrl: sum ? sum.browser_download_url : null };
    if (win && !win.isDestroyed()) win.webContents.send('telao:update', { version: pendingUpdate.version, notes: pendingUpdate.notes, size: pendingUpdate.size });
  } catch (e) { /* sem internet ou sem versões: tenta de novo mais tarde */ }
}
async function download(url, file, onProgress) {
  const r = await net.fetch(url, { headers: { 'User-Agent': 'Telao-App' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const total = +r.headers.get('content-length') || 0; let got = 0;
  const out = fs.createWriteStream(file); const hash = crypto.createHash('sha256');
  const reader = r.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; got += value.length; hash.update(value); if (!out.write(Buffer.from(value))) await new Promise(res => out.once('drain', res)); onProgress(total ? got / total : 0); }
  await new Promise((res, rej) => out.end(err => err ? rej(err) : res()));
  return { size: got, sha: hash.digest('hex') };
}
ipcMain.handle('telao:update-install', async (event) => {
  if (!pendingUpdate || updating) return { ok: false, error: 'nenhuma atualização pendente' };
  updating = true;
  try {
    const file = path.join(os.tmpdir(), 'Telao-Setup-' + pendingUpdate.version + '.exe');
    const res = await download(pendingUpdate.url, file, p => { if (!event.sender.isDestroyed()) event.sender.send('telao:update-progress', p); });
    if (pendingUpdate.size && res.size !== pendingUpdate.size) throw new Error('download incompleto');
    if (pendingUpdate.sumUrl) {
      const want = (await (await net.fetch(pendingUpdate.sumUrl, { headers: { 'User-Agent': 'Telao-App' } })).text()).trim().split(/\s+/)[0].toLowerCase();
      if (want && want !== res.sha) throw new Error('o arquivo baixado não confere');
    }
    // instala em silêncio na mesma pasta; o instalador reabre o Telão no fim
    spawn(file, ['/S', '/UPDATE'], { detached: true, stdio: 'ignore' }).unref();
    setTimeout(() => app.quit(), 400);
    return { ok: true };
  } catch (e) { updating = false; return { ok: false, error: String(e.message || e) }; }
});
ipcMain.handle('telao:update-check', async () => { await checkUpdate(); return pendingUpdate ? { version: pendingUpdate.version } : null; });
ipcMain.handle('telao:version', () => app.getVersion());
let lastCheck = 0;
const checkSoon = () => { if (Date.now() - lastCheck < 10 * 60 * 1000) return; lastCheck = Date.now(); checkUpdate(); };
app.whenReady().then(() => {
  setTimeout(() => { lastCheck = Date.now(); checkUpdate(); }, 3000);   // logo ao abrir
  setInterval(() => { lastCheck = Date.now(); checkUpdate(); }, 30 * 60 * 1000); // a cada 30 minutos
  app.on('browser-window-focus', checkSoon);                             // e ao voltar para a janela
});
