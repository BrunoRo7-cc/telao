// Num Windows de verdade: instala o Telão montado, abre, troca por uma versão quebrada e vê se a anterior volta.
// Uso: node testes/lib/windows.js <pasta com Telao-Setup.exe, app.asar e main.js>
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), { spawnSync, spawn } = require('child_process');
const pasta = path.resolve(process.argv[2]), dir = path.join(process.env.LOCALAPPDATA, 'Programs', 'Telao'), exe = path.join(dir, 'Telao.exe'), asar = path.join(dir, 'resources', 'app.asar');
const espera = ms => new Promise(r => setTimeout(r, ms)), mata = () => spawnSync('taskkill', ['/IM', 'Telao.exe', '/F']);
const igual = (a, b) => fs.readFileSync(a).equals(fs.readFileSync(b)), diz = t => console.log('ok     ' + t);
const abre = () => { const r = spawnSync(exe, ['--confere'], { encoding: 'utf8', timeout: 90000 }); console.log((r.stdout || '').trim().split('\n').slice(-3).join('\n')); return r.status; };
(async () => {
  const r = spawnSync(path.join(pasta, 'Telao-Setup.exe'), ['/S'], { timeout: 240000 }); assert.equal(r.status, 0, 'instalador saiu com ' + r.status + ' ' + (r.error || '')); assert(fs.existsSync(exe), 'não instalou em ' + dir); await espera(6000); mata(); await espera(1500); diz('instalou');
  const main = fs.readFileSync(path.join(pasta, 'main.js'), 'utf8'); if (!main.includes("'--confere'")) { console.log('Versão antiga, sem conferência: parei na instalação.'); return; }
  assert.equal(abre(), 0, 'o app instalado não abriu'); diz('abriu e carregou a página');
  const reg = spawnSync('reg', ['query', 'HKCU\\Software\\Classes\\telao\\shell\\open\\command', '/ve'], { encoding: 'utf8' }); assert.match(reg.stdout, /Telao\.exe" "%1"/); diz('endereço telao:// registrado');
  assert.equal(spawnSync(path.join(dir, 'resources', 'telao-audio.exe'), ['keys', 'mic:0:s3b'], { input: '', timeout: 15000 }).error, undefined); diz('ajudante de áudio e teclas roda');
  // a troca de verdade, a mesma função que o app usa
  const fn = main.slice(main.indexOf('function swapScript()'), main.indexOf('function applyFast(')), js = path.join(os.tmpdir(), 'trocar.js'), ruim = path.join(os.tmpdir(), 'ruim.txt'), antes = path.join(os.tmpdir(), 'antes.asar');
  fs.writeFileSync(js, '(' + fn.trim() + ')();'); fs.copyFileSync(asar, antes);
  const troca = novo => { const de = path.join(os.tmpdir(), 'novo.asar'); fs.writeFileSync(de, novo); fs.rmSync(ruim, { force: true }); const t0 = Date.now(); const r = spawnSync(exe, [js, '999999', de, asar, exe, '0', '9.9.9', ruim], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, timeout: 150000, encoding: 'utf8' }); console.log('troca levou ' + (Date.now() - t0) + ' ms', r.status, (r.stderr || '').slice(0, 300)); };
  troca(fs.readFileSync(path.join(pasta, 'app.asar'))); assert(!fs.existsSync(ruim), 'versão boa foi recusada'); assert(igual(asar, path.join(pasta, 'app.asar'))); diz('versão boa entrou');
  const q = fs.readFileSync(antes), i = q.indexOf('<!DOCTYPE html>'); assert(i > 0); q.fill(32, i, i + 200000); // a página some, o resto do pacote continua inteiro
  troca(q); assert.equal(fs.readFileSync(ruim, 'utf8'), '9.9.9'); assert(igual(asar, antes), 'a versão anterior não voltou'); assert.equal(abre(), 0); diz('versão quebrada recusada, a anterior voltou e abre');
  // convite pelo endereço, com o app fechado: abre sem cair
  spawnSync('cmd', ['/c', 'start', '', 'telao://sala/ABC234']); await espera(8000); const vivo = spawnSync('tasklist', ['/FI', 'IMAGENAME eq Telao.exe'], { encoding: 'utf8' }).stdout; assert.match(vivo, /Telao\.exe/); mata(); diz('convite telao:// abriu o app');
})().then(() => process.exit(0), e => { console.error('FALHOU', e); mata(); process.exit(1); });
