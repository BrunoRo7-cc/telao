// Telão para Windows: janela do app, seletor de telas e captura de áudio por aplicativo.
const { app, BrowserWindow, ipcMain, desktopCapturer, session, shell, net, dialog, clipboard, screen, Tray, Menu, Notification } = require('electron');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const path = require('path');
const { spawn } = require('child_process');

let win = null, audioProc = null;
// Conferência: a atualização e os testes abrem o Telão escondido só para ver se a página carrega. Sai com 0 se carregou.
const CONFERE = process.argv.includes('--confere');
if (CONFERE) app.setPath('userData', path.join(os.tmpdir(), 'telao-confere'));
const dono = CONFERE || app.requestSingleInstanceLock();
if (!dono) app.quit();
app.on('second-instance', (e, argv) => { mostra(); const c = conviteDe(argv); if (c) entregaConvite(c); });
app.setAppUserModelId('app.telao.desktop');

// ---------- ajustes deste computador ----------
const arqAjustes = () => path.join(app.getPath('userData'), 'ajustes.json');
let ajustes = { avisa: false, previa: false };
function leAjustes() { try { const a = JSON.parse(fs.readFileSync(arqAjustes(), 'utf8')); ajustes = { avisa: a.avisa === true, previa: a.previa === true }; } catch {} }
function mostra() { if (!win || win.isDestroyed()) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); }

// ---------- convite pelo endereço telao://sala/CODIGO[/nome] ----------
// Qualquer página pode abrir este endereço, então só passam o código e o nome, e a página só preenche a entrada.
function conviteDe(argv) {
  for (const a of argv || []) {
    const m = /^telao:\/\/sala\/([A-Za-z0-9]{6})(?:\/([^/?#]{1,200}))?\/?$/.exec(String(a)); if (!m) continue;
    let n = ''; try { n = decodeURIComponent(m[2] || ''); } catch {}
    return { c: m[1].toUpperCase(), n: n.replace(/[\u0000-\u001f]/g, '').slice(0, 24) };
  }
  return null;
}
let convite = conviteDe(process.argv), paginaOuve = false;
function entregaConvite(c) { convite = c; if (paginaOuve && win && !win.isDestroyed()) { win.webContents.send('telao:convite', convite); convite = null; } }
ipcMain.on('telao:convite-ok', e => { if (win && e.sender === win.webContents) { paginaOuve = true; if (convite) entregaConvite(convite); } });

// ---------- ao lado do relógio: continua aberto para avisar quando a turma chega ----------
let tray = null, saindo = false, naSala = false;
function bandeja() {
  if (!ajustes.avisa) { if (tray) { tray.destroy(); tray = null; } return; }
  if (tray) return;
  tray = new Tray(path.join(__dirname, 'bandeja.png')); tray.setToolTip('Telão');
  tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Abrir o Telão', click: mostra }, { type: 'separator' }, { label: 'Sair', click: () => { saindo = true; app.quit(); } }]));
  tray.on('click', mostra);
}
ipcMain.on('telao:na-sala', (e, v) => { if (win && e.sender === win.webContents) naSala = !!v; });
ipcMain.on('telao:avisa', (e, x) => {
  if (!win || e.sender !== win.webContents || !ajustes.avisa || !x || !/^[A-Z0-9]{6}$/.test(x.c)) return;
  const n = new Notification({ title: String(x.n || 'Sala da turma').slice(0, 24), body: String(x.t || 'Tem gente na sala agora').slice(0, 120) });
  n.on('click', () => { mostra(); entregaConvite({ c: x.c, n: String(x.n || '').slice(0, 24) }); }); n.show();
});
// alguém chamou para um jogo e a pessoa está em outro programa: pisca na barra de tarefas e mostra um aviso
let aviso = null;
ipcMain.on('telao:chama', (e, x) => {
  if (!win || e.sender !== win.webContents || win.isFocused() || !x) return;
  win.flashFrame(true); win.once('focus', () => { if (win) win.flashFrame(false); if (aviso) { aviso.close(); aviso = null; } });
  if (aviso) aviso.close(); aviso = new Notification({ title: String(x.t || 'Chamaram você para um jogo').slice(0, 60), body: 'Você está na sala. Quer jogar?', silent: true }); aviso.on('click', mostra); aviso.show();
});
ipcMain.handle('telao:ajustes', (e, a) => {
  if (!win || e.sender !== win.webContents) return {};
  if (a && typeof a === 'object') {
    const antes = ajustes.previa; ajustes = { avisa: a.avisa === true, previa: a.previa === true }; try { fs.writeFileSync(arqAjustes(), JSON.stringify(ajustes)); } catch (x) { fault(x); }
    if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: a.comWindows === true, args: ['--bandeja'] }); bandeja(); if (ajustes.previa && !antes) checkUpdate();
  }
  return { ...ajustes, comWindows: app.isPackaged && app.getLoginItemSettings({ args: ['--bandeja'] }).openAtLogin };
});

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
  caindo = true; stopAudio(); paraTeclas(); fechaRisco(); fechaTv();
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
    autoHideMenuBar: false, show: !CONFERE && !(process.argv.includes('--bandeja') && ajustes.avisa),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false }
  });
  win.setMenuBarVisibility(false); // escondido de vez: com autoHideMenuBar, um toque no Alt abria o menu, e o Figurinha Rara usa o Alt
  win.loadFile('telao.html');
  win.webContents.setWindowOpenHandler(({ url, frameName }) => { if (frameName === 'telao-transmissao' && (!url || url === 'about:blank')) return { action: 'allow', overrideBrowserWindowOptions: opcoesTv() }; if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('did-create-window', (w, d) => { if (d.frameName === 'telao-transmissao') cuidaTv(w); });
  const casa = require('url').pathToFileURL(path.join(__dirname, 'telao.html')).href;
  win.webContents.on('did-start-navigation', (e, url, mesma, principal) => { if (principal !== false && !mesma) { paginaOuve = false; naSala = false; } });
  win.webContents.on('will-navigate', (e, url) => { if (url.split('#')[0] !== casa) { e.preventDefault(); if (/^(https:\/\/|mailto:)/.test(url)) shell.openExternal(url); } });
  win.webContents.on('render-process-gone', (e, d) => { pageGone(d).catch(fault); });
  win.on('close', e => { if (tray && !saindo && !applying) { e.preventDefault(); win.hide(); if (naSala) win.webContents.reload(); } });
  win.on('closed', () => { stopAudio(); paraTeclas(); fechaRisco(); fechaTv(); win = null; });
}

app.whenReady().then(() => {
  const allowed = new Set(['media', 'display-capture', 'clipboard-sanitized-write', 'fullscreen', 'notifications', 'speaker-selection', 'pointerLock']);
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(allowed.has(perm)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => allowed.has(perm));
  leAjustes(); createWindow();
  if (CONFERE) return confere();
  if (app.isPackaged && process.platform === 'win32') app.setAsDefaultProtocolClient('telao');
  bandeja();
});
app.on('before-quit', () => { saindo = true; });
app.on('window-all-closed', () => { stopAudio(); paraTeclas(); app.quit(); });
function confere() {
  const fim = (c, t) => { console.log(t); app.exit(c); };
  setTimeout(() => fim(3, 'CONFERE: a página não respondeu'), 45000);
  win.webContents.on('render-process-gone', () => fim(4, 'CONFERE: a janela caiu'));
  ipcMain.once('telao:pronto', async () => {
    try { const v = await win.webContents.executeJavaScript('!!(window.__telao && window.Peer && document.getElementById("create")) && !!window.telaoNative'); fim(v && !faults.length ? 0 : 5, 'CONFERE: ' + (v ? 'abriu' : 'faltou parte da página') + ' ' + app.getVersion() + ' ' + faults.join(' | ')); }
    catch (e) { fim(6, 'CONFERE: ' + e); }
  });
}

// lista de janelas e telas para o seletor próprio
ipcMain.handle('telao:sources', async () => {
  const list = await desktopCapturer.getSources({ types: ['window', 'screen'], thumbnailSize: { width: 400, height: 225 }, fetchWindowIcons: true });
  const ownTitle = win ? win.getTitle() : '';
  return list
    .filter(s => !(s.id.startsWith('window:') && (s.name === ownTitle || s.name === 'Telão' || (tv && !tv.isDestroyed() && s.name === tv.getTitle()))))
    .map(s => ({ id: s.id, name: s.name, kind: s.id.startsWith('screen:') ? 'screen' : 'window', display: s.display_id || '', thumb: s.thumbnail.toDataURL(), icon: s.appIcon ? s.appIcon.toDataURL() : null }));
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

// ---------- teclas com outro programa na frente ----------
// O atalho global do Electron não avisa quando a tecla sobe e ainda tira a tecla dos outros programas.
// O ajudante só olha as teclas pedidas aqui e escreve +id quando descem e -id quando sobem.
const VARRE = Object.assign({}, ...[['Digit', '1234567890', 0x02], ['Key', 'QWERTYUIOP', 0x10], ['Key', 'ASDFGHJKL', 0x1e], ['Key', 'ZXCVBNM', 0x2c]].map(([p, l, n]) => Object.fromEntries([...l].map((c, i) => [p + c, n + i]))),
  Object.fromEntries([...Array(10).keys()].map(i => ['F' + (i + 1), 0x3b + i])), Object.fromEntries([...Array(12).keys()].map(i => ['F' + (i + 13), i < 11 ? 0x64 + i : 0x76])),
  { F11: 0x57, F12: 0x58, Escape: 0x01, Minus: 0x0c, Equal: 0x0d, Backspace: 0x0e, Tab: 0x0f, BracketLeft: 0x1a, BracketRight: 0x1b, Enter: 0x1c, Semicolon: 0x27, Quote: 0x28, Backquote: 0x29, Backslash: 0x2b, Comma: 0x33, Period: 0x34, Slash: 0x35, IntlBackslash: 0x56, IntlRo: 0x73,
    Space: 0x39, CapsLock: 0x3a, ShiftLeft: 0x2a, ShiftRight: 0x36, ControlLeft: 0x1d, ControlRight: 0xe01d, AltLeft: 0x38, AltRight: 0xe038, MetaLeft: 0xe05b, MetaRight: 0xe05c, ContextMenu: 0xe05d,
    Insert: 0xe052, Delete: 0xe053, Home: 0xe047, End: 0xe04f, PageUp: 0xe049, PageDown: 0xe051, ArrowUp: 0xe048, ArrowDown: 0xe050, ArrowLeft: 0xe04b, ArrowRight: 0xe04d });
const VIRTUAL = Object.assign({ NumpadMultiply: 0x6a, NumpadAdd: 0x6b, NumpadSubtract: 0x6d, NumpadDecimal: 0x6e, NumpadDivide: 0x6f, NumpadComma: 0xc2 }, Object.fromEntries([...Array(10).keys()].map(i => ['Numpad' + i, 0x60 + i])));
let teclasProc = null;
function paraTeclas() { if (teclasProc) { const p = teclasProc; teclasProc = null; try { p.stdin.end(); p.kill(); } catch {} } }
function argTecla({ id, c }) { // Ctrl+Shift+KeyM -> mic:3:s32 (1 Ctrl, 2 Shift, 4 Alt); a tecla de falar vale com qualquer uma delas junto
  const partes = String(c).split('+'), tecla = partes.pop(), n = VARRE[tecla], v = VIRTUAL[tecla]; if (!/^(ptt|mic|deaf)$/.test(id) || partes.includes('Meta') || (n === undefined && v === undefined)) return null;
  return id + ':' + (id === 'ptt' ? '*' : (partes.includes('Ctrl') ? 1 : 0) + (partes.includes('Shift') ? 2 : 0) + (partes.includes('Alt') ? 4 : 0)) + ':' + (n !== undefined ? 's' + n.toString(16) : 'v' + v.toString(16));
}
ipcMain.handle('telao:teclas', (event, lista) => {
  paraTeclas(); const args = (Array.isArray(lista) ? lista.slice(0, 3) : []).map(argTecla).filter(Boolean); if (!args.length) return;
  let p; try { p = spawn(helperPath(), ['keys', ...args], { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true }); } catch { return; }
  teclasProc = p; let resto = '';
  const avisa = (id, on) => { if (!event.sender.isDestroyed()) event.sender.send('telao:tecla', { id, on }); };
  p.stdin.on('error', () => {}); p.on('error', () => {});
  p.stdout.on('data', b => { if (teclasProc !== p) return; const l = (resto + b).split('\n'); resto = l.pop(); for (const x of l) { const m = /^([+-])(ptt|mic|deaf)\r?$/.exec(x); if (m) avisa(m[2], m[1] === '+'); } });
  p.on('exit', () => { if (teclasProc === p) { teclasProc = null; avisa('ptt', false); } });
});

// ---------- o que os outros apontam, por cima da tela transmitida ----------
// Janela transparente que não recebe cliques e não entra na captura. Some depois de um tempo sem ninguém apontar.
let risco = null, riscoPronto = false, riscoTela = '', riscoFila = [], riscoH = null;
function fechaRisco() { clearTimeout(riscoH); if (risco && !risco.isDestroyed()) risco.destroy(); risco = null; riscoPronto = false; riscoFila = []; }
function abreRisco(tela) {
  if (risco && !risco.isDestroyed() && riscoTela === tela) return true;
  fechaRisco(); const d = screen.getAllDisplays().find(x => String(x.id) === tela); if (!d) return false;
  riscoTela = tela;
  const w = risco = new BrowserWindow({ ...d.bounds, transparent: true, frame: false, focusable: false, skipTaskbar: true, resizable: false, movable: false, hasShadow: false, show: false, title: 'Telão',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  w.setContentProtection(true); w.setIgnoreMouseEvents(true); w.setAlwaysOnTop(true, 'screen-saver');
  w.webContents.on('did-finish-load', () => { if (risco !== w) return; riscoPronto = true; w.setBounds(d.bounds); w.showInactive(); for (const m of riscoFila) w.webContents.send('telao:marca', m); riscoFila = []; });
  w.loadFile('rabisco.html'); return true;
}
ipcMain.on('telao:marca', (event, tela, m) => {
  if (!win || event.sender !== win.webContents || !m || typeof m !== 'object' || !abreRisco(String(tela))) return;
  if (riscoPronto) risco.webContents.send('telao:marca', m); else if (riscoFila.length < 300) riscoFila.push(m);
  clearTimeout(riscoH); riscoH = setTimeout(fechaRisco, 15000);
});
ipcMain.on('telao:marca-fim', () => fechaRisco());

// ---------- a transmissão em outra janela, para jogar e assistir ao mesmo tempo ----------
// A página abre e desenha a janela; aqui ficam só o lugar, o tamanho e o "sempre na frente". Volta onde a pessoa deixou.
let tv = null;
const arqTv = () => path.join(app.getPath('userData'), 'janela-transmissao.json');
function fechaTv() { if (tv && !tv.isDestroyed()) tv.destroy(); tv = null; }
function opcoesTv() {
  let b = null; try { b = JSON.parse(fs.readFileSync(arqTv(), 'utf8')); } catch {}
  const cabe = b && ['x', 'y', 'width', 'height'].every(k => Number.isInteger(b[k])) && screen.getAllDisplays().some(({ workArea: a }) => b.x + 80 < a.x + a.width && b.x + b.width > a.x + 80 && b.y >= a.y - 10 && b.y + 40 < a.y + a.height);
  if (!cabe) { const a = screen.getDisplayMatching(win.getBounds()).workArea; b = { width: 560, height: 350 }; b.x = a.x + a.width - b.width - 24; b.y = a.y + a.height - b.height - 24; } // o monitor pode ter sido desligado
  return { x: b.x, y: b.y, width: b.width, height: b.height, minWidth: 280, minHeight: 180, backgroundColor: '#000000', title: 'Telão · transmissão', icon: path.join(__dirname, 'icon.png'), alwaysOnTop: true, autoHideMenuBar: false, fullscreenable: true };
}
function cuidaTv(w) {
  fechaTv(); tv = w; w.setMenuBarVisibility(false);
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', e => e.preventDefault());
  // guarda ao mover, e não ao fechar: quando o Telão fecha, a janela é destruída sem avisar
  let h = null; const guarda = () => { clearTimeout(h); h = setTimeout(() => { if (!w.isDestroyed()) try { fs.writeFileSync(arqTv(), JSON.stringify(w.getNormalBounds())); } catch {} }, 300); };
  w.on('move', guarda); w.on('resize', guarda);
  w.on('closed', () => { clearTimeout(h); if (tv === w) tv = null; });
}
ipcMain.on('telao:janela-frente', (e, v) => { if (win && e.sender === win.webContents && tv && !tv.isDestroyed()) tv.setAlwaysOnTop(!!v); });

// ---------- atualização automática (pelas versões publicadas no GitHub) ----------
// Rápida: se só os arquivos do app mudaram, baixa o app.asar (pequeno) em segundo plano e troca ao reiniciar.
// Completa: se mudou o Electron ou o ajudante de áudio, baixa o instalador e instala em silêncio.
const REPO = 'BrunoRo7-cc/telao';
let ready = null, busy = false, applying = false;
const arqRuim = () => path.join(app.getPath('userData'), 'versao-que-nao-abriu.txt');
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
  if (!app.isPackaged || busy || applying || CONFERE) return;
  busy = true;
  try {
    const API = 'https://api.github.com/repos/' + REPO + '/releases'; let rel = null;
    if (ajustes.previa) { const l = (await getJson(API + '?per_page=20')).filter(x => !x.draft && /^v\d+\.\d+\.\d+$/.test(x.tag_name)); for (const x of l) if (!rel || newer(x.tag_name, rel.tag_name)) rel = x; }
    else rel = await getJson(API + '/latest');
    if (!rel || rel.draft || (rel.prerelease && !ajustes.previa) || !newer(rel.tag_name, app.getVersion())) return;
    const version = String(rel.tag_name).replace(/^v/, '');
    try { if (fs.readFileSync(arqRuim(), 'utf8').trim() === version) return; } catch {} // esta já foi tentada aqui e não abriu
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
      if (!sum) throw new Error('instalador sem código de conferência');
      const s = await net.fetch(sum.browser_download_url, { headers: UA }), want = s.ok ? (await s.text()).trim().split(/\s+/)[0].toLowerCase() : '';
      if (!/^[0-9a-f]{64}$/.test(want) || want !== r.sha) { try { fs.unlinkSync(file); } catch {} throw new Error('instalador não confere'); }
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
  const [pid, from, to, exe, reabre, versao, ruim] = process.argv.slice(2), tmp = to + '.new', velho = to + '.old', t0 = Date.now(); let tries = 0;
  const limpo = () => { const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE; return env; };
  const alive = () => { try { process.kill(+pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
  const finish = () => {
    try { fs.unlinkSync(tmp); } catch {}
    if (reabre === '1') spawn(exe, [], { detached: true, stdio: 'ignore', env: limpo() }).unref();
  };
  // a versão nova abre escondida uma vez; se a página não carregar, a anterior volta e esta não é tentada de novo
  const volta = () => {
    try { fs.copyFileSync(velho, tmp); fs.renameSync(tmp, to); try { fs.writeFileSync(ruim, versao); } catch {} }
    catch { if (++tries < 50) return setTimeout(volta, 200); }
    finish();
  };
  const confere = () => {
    let fim = false; const ok = c => { if (fim) return; fim = true; clearTimeout(h); tries = 0; if (c === 0) finish(); else volta(); };
    const p = spawn(exe, ['--confere'], { stdio: 'ignore', windowsHide: true, env: limpo() }), h = setTimeout(() => { try { p.kill(); } catch {} ok(9); }, 60000);
    p.on('error', () => ok(8)); p.on('exit', c => ok(c));
  };
  const swap = () => {
    try { fs.copyFileSync(to, velho); fs.copyFileSync(from, tmp); fs.renameSync(tmp, to); }
    catch { if (++tries < 50) return setTimeout(swap, 200); return finish(); } // não deu: reabre a versão atual
    try { fs.unlinkSync(from); } catch {}
    confere();
  };
  const wait = () => { if (alive() && Date.now() - t0 < 20000) setTimeout(wait, 100); else swap(); };
  wait();
}
function applyFast(relaunch) {
  const js = path.join(os.tmpdir(), 'telao-update', 'trocar.js');
  fs.writeFileSync(js, '(' + swapScript.toString() + ')();');
  spawn(process.execPath, [js, String(process.pid), ready.file, path.join(process.resourcesPath, 'app.asar'), process.execPath, relaunch ? '1' : '0', ready.version, arqRuim()],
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
