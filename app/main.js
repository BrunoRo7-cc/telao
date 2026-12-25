// Telão para Windows: janela do app, seletor de telas e captura de áudio por aplicativo.
const { app, BrowserWindow, ipcMain, desktopCapturer, session, shell, net, dialog, clipboard } = require('electron');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const path = require('path');
const { spawn } = require('child_process');

let win = null, audioProc = null;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.setAppUserModelId('app.telao.desktop');

// ---------- falhas ----------
// Falha aqui no processo principal vai para o aviso da página, que mostra o botão de copiar o relatório.
const faults = [];
function semCaminhos(t) { return String(t).replace(/(file:\/\/\/?|[A-Za-z]:\\|\/)[^\s)]*[\\/]/g, '').slice(0, 1500); }
function fault(e) {
  const t = semCaminhos(e && e.stack || e); console.error('falha', e); if (faults.length < 20) faults.push(t);
  if (win && !win.isDestroyed() && !win.webContents.isCrashed()) win.webContents.send('telao:falha', t);
}
process.on('uncaughtException', fault);
process.on('unhandledRejection', fault);
let caindo = false;
async function pageGone(d) {
  if (d.reason === 'clean-exit' || caindo || !win || win.isDestroyed()) return;
  caindo = true; stopAudio();
  const txt = ['Relatório do Telão', 'Data: ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', 'Versão: ' + app.getVersion() + ', Electron ' + process.versions.electron,
    'Sistema: ' + process.platform + ' ' + os.release() + ', memória livre ' + Math.round(os.freemem() / 1048576) + ' MB', '', 'A janela parou: ' + d.reason + ' (código ' + d.exitCode + ')', ...faults].join('\n');
  const r = await dialog.showMessageBox(win, { type: 'error', title: 'Telão', message: 'O Telão parou de responder.', detail: 'Reabra para voltar. O relatório não leva nomes, mensagens nem o código da sala.', buttons: ['Copiar relatório e reabrir', 'Reabrir'], defaultId: 0, cancelId: 1, noLink: true });
  if (r.response === 0) await clipboard.writeText(txt);
  caindo = false; if (win && !win.isDestroyed()) win.webContents.reload();
}

function helperPath() {
  return app.isPackaged ? path.join(process.resourcesPath, 'telao-audio.exe') : path.join(__dirname, 'native', 'telao-audio.exe');
}
function stopAudio() {
  if (audioProc) { try { audioProc.stdin.end(); audioProc.kill(); } catch {} audioProc = null; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#2e0410', title: 'Telão', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, backgroundThrottling: false }
  });
  win.setMenuBarVisibility(false);
  win.loadFile('telao.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^(https:\/\/|mailto:)/.test(url)) shell.openExternal(url); } });
  win.webContents.on('render-process-gone', (e, d) => { pageGone(d).catch(fault); });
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
// Rápida: se só os arquivos do app mudaram, baixa o app.asar (pequeno) em segundo plano e troca ao reiniciar.
// Completa: se mudou o Electron ou o ajudante de áudio, baixa o instalador e instala em silêncio.
const REPO = 'BrunoRo7-cc/telao';
let ready = null, busy = false, applying = false;
const UA = { 'User-Agent': 'Telao-App' };
const newer = (a, b) => { const x = String(a).replace(/^v/, '').split('.').map(Number), y = String(b).replace(/^v/, '').split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return true; if ((x[i] || 0) < (y[i] || 0)) return false; } return false; };
const getJson = url => net.fetch(url, { headers: { ...UA, 'Accept': 'application/vnd.github+json' } }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
const sha256File = f => new Promise((res, rej) => { const h = crypto.createHash('sha256'); require('original-fs').createReadStream(f).on('data', d => h.update(d)).on('end', () => res(h.digest('hex'))).on('error', rej); });
async function download(url, file) {
  const r = await net.fetch(url, { headers: UA });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const ofs = require('original-fs'); const out = ofs.createWriteStream(file); const hash = crypto.createHash('sha256'); let got = 0;
  const reader = r.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; got += value.length; hash.update(value); if (!out.write(Buffer.from(value))) await new Promise(res => out.once('drain', res)); }
  await new Promise((res, rej) => out.end(err => err ? rej(err) : res()));
  return { size: got, sha: hash.digest('hex') };
}
function canWriteResources() { try { const t = path.join(process.resourcesPath, '.telao-w'); fs.writeFileSync(t, '1'); fs.unlinkSync(t); return true; } catch { return false; } }
async function checkUpdate() {
  if (!app.isPackaged || busy || applying) return;
  busy = true;
  try {
    const rel = await getJson('https://api.github.com/repos/' + REPO + '/releases/latest');
    if (!rel || rel.draft || rel.prerelease || !newer(rel.tag_name, app.getVersion())) return;
    const version = String(rel.tag_name).replace(/^v/, '');
    if (ready && ready.version === version) { notify(); return; }
    const A = n => (rel.assets || []).find(a => a.name === n);
    let fast = false, info = null;
    if (A('update.json') && A('app.asar')) {
      info = await getJson(A('update.json').browser_download_url);
      const helper = path.join(process.resourcesPath, 'telao-audio.exe');
      // o ícone do .exe só muda com o instalador completo; helper2 e icon substituem o antigo campo helper
      let myIcon = ''; try { myIcon = require('./package.json').iconSha || ''; } catch (e) {}
      fast = info.electron === process.versions.electron && fs.existsSync(helper) && !!info.helper2 && info.helper2 === await sha256File(helper) && info.icon === myIcon && canWriteResources();
    }
    const dir = path.join(os.tmpdir(), 'telao-update'); fs.mkdirSync(dir, { recursive: true });
    if (fast) {
      const file = path.join(dir, 'app-' + version + '.asar.new');
      const r = await download(A('app.asar').browser_download_url, file);
      if (r.sha !== String(info.asar).toLowerCase()) throw new Error('arquivo do app não confere');
      ready = { version, fast: true, file };
    } else {
      const exe = A('Telao-Setup.exe'), sum = A('Telao-Setup.exe.sha256'); if (!exe) return;
      const file = path.join(dir, 'Telao-Setup-' + version + '.exe');
      const r = await download(exe.browser_download_url, file);
      if (exe.size && r.size !== exe.size) throw new Error('download incompleto');
      if (sum) { const want = (await (await net.fetch(sum.browser_download_url, { headers: UA })).text()).trim().split(/\s+/)[0].toLowerCase(); if (want && want !== r.sha) throw new Error('instalador não confere'); }
      ready = { version, fast: false, file };
    }
    notify();
  } catch (e) { /* sem internet ou falha: tenta de novo mais tarde */ }
  finally { busy = false; }
}
function notify() { if (ready && win && !win.isDestroyed()) win.webContents.send('telao:update', { version: ready.version, ready: true, fast: ready.fast }); }
// Troca o app.asar assim que este processo fechar e (se pedido) reabre na hora.
// Quem faz a troca é o próprio Telao.exe em modo Node, que não abre janela nenhuma. Antes era um .cmd: solto do app,
// cada comando dele (tasklist, ping) abria um console visível no Windows.
function swapScript() {
  process.noAsar = true; // trata o app.asar como arquivo comum
  const fs = require('fs'), { spawn } = require('child_process');
  const [pid, from, to, exe] = process.argv.slice(2), tmp = to + '.new', t0 = Date.now(); let tries = 0;
  const alive = () => { try { process.kill(+pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
  const finish = () => {
    try { fs.unlinkSync(tmp); } catch {}
    if (exe) { const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE; spawn(exe, [], { detached: true, stdio: 'ignore', env }).unref(); }
  };
  const swap = () => {
    try { fs.copyFileSync(from, tmp); fs.renameSync(tmp, to); }
    catch { if (++tries < 50) return setTimeout(swap, 200); return finish(); } // não deu: reabre a versão atual
    try { fs.unlinkSync(from); } catch {}
    finish();
  };
  const wait = () => { if (alive() && Date.now() - t0 < 20000) setTimeout(wait, 100); else swap(); };
  wait();
}
function applyFast(relaunch) {
  const js = path.join(os.tmpdir(), 'telao-update', 'trocar.js');
  fs.writeFileSync(js, '(' + swapScript.toString() + ')();');
  spawn(process.execPath, [js, String(process.pid), ready.file, path.join(process.resourcesPath, 'app.asar'), relaunch ? process.execPath : ''],
    { detached: true, stdio: 'ignore', windowsHide: true, cwd: os.tmpdir(), env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } }).unref();
}
ipcMain.handle('telao:update-install', async () => {
  if (!ready) return { ok: false, error: 'a atualização ainda está sendo baixada' };
  applying = true;
  try {
    if (ready.fast) applyFast(true);
    else spawn(ready.file, ['/S', '/UPDATE'], { detached: true, stdio: 'ignore' }).unref();
    setTimeout(() => app.exit(0), 150);
    return { ok: true, fast: ready.fast };
  } catch (e) { applying = false; return { ok: false, error: String(e.message || e) }; }
});
// clicou em "Depois": a atualização leve entra sozinha quando o app for fechado
app.on('will-quit', () => { if (ready && ready.fast && !applying) { applying = true; try { applyFast(false); } catch {} } });
ipcMain.handle('telao:update-check', async () => { await checkUpdate(); return ready ? { version: ready.version } : null; });
ipcMain.handle('telao:version', () => app.getVersion());
// busca de avatares: feita aqui, sem as travas de origem do navegador (a página é file://)
const API_HOSTS = new Set(['graphql.anilist.co', 'api.tvmaze.com', 'api.themoviedb.org', 'www.wikidata.org']);
ipcMain.handle('telao:get-json', async (e, url, opts) => {
  const u = new URL(String(url));
  if (u.protocol !== 'https:' || !API_HOSTS.has(u.hostname)) throw new Error('endereço não permitido');
  const post = opts && opts.method === 'POST';
  const r = await net.fetch(u.href, { method: post ? 'POST' : 'GET', headers: { ...UA, 'Accept': 'application/json', ...(post ? { 'Content-Type': 'application/json' } : {}) }, body: post ? String(opts.body || '') : undefined });
  return { status: r.status, body: await r.text() };
});
let lastCheck = 0;
const checkSoon = () => { if (Date.now() - lastCheck < 10 * 60 * 1000) return; lastCheck = Date.now(); checkUpdate(); };
app.whenReady().then(() => {
  setTimeout(() => { lastCheck = Date.now(); checkUpdate(); }, 3000);
  setInterval(() => { lastCheck = Date.now(); checkUpdate(); }, 30 * 60 * 1000);
  app.on('browser-window-focus', checkSoon);
  if (win) win.webContents.on('did-finish-load', notify);
});
