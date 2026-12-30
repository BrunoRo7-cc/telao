// 1.34.0: porta da sala (quem está de fora não ouve, cadeado, senha, código novo), convite, estados da tela vazia, sem microfone, servidor de salas fora do ar.
const roda = require('./lib/teste'), assert = require('assert'); const { espera, ate, naSala, PAGINA } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const texto = (p, s) => p.evaluate(s => document.querySelector(s).textContent, s), msgs = p => texto(p, '#msgs'), cod = p => p.evaluate(() => document.getElementById('code').dataset.v);
const foto = async (p, n) => { if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '-' + n + '.png' }); };
const entra = async (p, c) => { await p.fill('#joinCode', c); await p.click('#join'); };
const turma = (c, extra) => ({ guardado: { 'telao-fixas': JSON.stringify([{ c, n: 'Turma', ...extra }]) } });
const mais = async (p, id) => { await p.click('#maisBtn'); await p.click('#maisDlg #' + id); };

roda('entrada', {
  'porta: ligação de quem não está na lista não recebe som nem mostra tela': async b => {
    const g = await b.sala(['Ana', 'Beto']), f = await b.pessoa('Fora'), ids = await g[1].evaluate(() => window.__telao.roster.map(p => p.id));
    await ate(() => g[0].evaluate(() => window.__telao.voices.size === 1), 20000, 'voz da sala');
    await f.evaluate(async ids => {
      const c = document.createElement('canvas'); c.getContext('2d').fillRect(0, 0, 9, 9); const s = c.captureStream(5), p = new Peer({ ...JSON.parse(localStorage.getItem('telao-peer')) }); window.__veio = 0;
      p.on('open', () => { for (const id of ids) for (const kind of ['voice', 'screen']) { const l = p.call(id, s, { metadata: { kind } }); l.on('stream', () => window.__veio++); } });
    }, ids);
    for (let i = 0; i < 26; i++) { await espera(500); assert.equal(await f.evaluate(() => window.__veio), 0, 'quem está de fora recebeu som'); for (const p of g) { assert.equal(await p.evaluate(() => window.__telao.telas.size), 0, 'tela de fora apareceu'); assert.equal(await p.evaluate(() => window.__telao.voices.size), 1); } }
    await entra(f, g.codigo); await ate(async () => await naSala(f) === 3, 20000, 'entrar'); for (const p of [...g, f]) await ate(() => p.evaluate(() => window.__telao.voices.size === 2), 20000, 'voz com a sala cheia em ' + p.nome);
  },
  'cadeado: ninguém novo entra, quem caiu volta, e quem herda o comando continua com a sala trancada': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r }), [a, c, d] = g; await mais(a, 'trancaBtn'); await a.waitForSelector('#cadeado:visible'); await c.waitForSelector('#cadeado:visible'); await foto(a, 'cadeado');
    const f = await b.pessoa('Duda', { rede: r }); await entra(f, g.codigo); await f.waitForSelector('#kickDlg[open]'); assert.match(await texto(f, '#kickDlg'), /sala está trancada/); await foto(f, 'trancada'); assert.equal(await naSala(a), 3); assert.match(await msgs(a), /Duda tentou entrar/);
    r.corta('Caio'); await ate(async () => await naSala(a) === 2, 20000, 'Caio cair'); r.volta('Caio'); await ate(async () => await naSala(a) === 3 && await naSala(d) === 3, 30000, 'Caio voltar com a sala trancada');
    await a.click('#leave'); await ate(async () => await naSala(c) === 2 && await naSala(d) === 2, 35000, 'troca de comando'); await f.click('#kickDe'); await ate(async () => /trancada/.test(await texto(f, '#kickDlg')) && await f.evaluate(() => document.getElementById('kickDlg').open), 15000, 'continua trancada');
    const h = await c.evaluate(() => window.__telao.T.isHost) ? c : d; await mais(h, 'trancaBtn'); await f.click('#kickDe'); await ate(async () => await naSala(f) === 3, 20000, 'entrar depois de destrancar');
  },
  'senha: sala fixa pede, senha errada não entra, a certa fica guardada e ninguém vê a senha': async b => {
    const C = 'ABCD23', a = await b.pessoa('Ana', turma(C)); await a.click('.fxgo'); await ate(() => a.evaluate(() => window.__telao.T && window.__telao.T.isHost), 20000, 'abrir'); await ate(async () => await texto(a, '#net') === 'Conectado', 9000, 'rede');
    await mais(a, 'fixBtn'); await a.fill('#fixSenha', 'pipoca'); await foto(a, 'fixar'); await a.click('#fixForm .main'); await a.waitForSelector('#cadeado:visible'); assert(!(await a.evaluate(() => JSON.stringify({ ...localStorage }))).includes('pipoca'), 'a senha ficou guardada em texto');
    const c = await b.pessoa('Beto', { hash: '#turma-' + C + '-Turma' }); await c.click('#join'); await c.waitForSelector('#senhaDlg[open]'); await foto(c, 'senha'); await c.fill('#senhaIn', 'errada'); await c.click('#senhaForm .main'); await c.waitForSelector('#kickDlg[open]'); assert.match(await texto(c, '#kickDlg'), /senha não confere/); assert.equal(await naSala(a), 1);
    await c.click('#kickDe'); await c.waitForSelector('#senhaDlg[open]'); await espera(12000); await c.fill('#senhaIn', 'pipoca'); await c.click('#senhaForm .main'); await ate(async () => await naSala(c) === 2 && await naSala(a) === 2, 20000, 'entrar com a senha');
    await c.click('#leave'); await c.click('.fxgo'); await ate(async () => await naSala(c) === 2, 20000, 'voltar sem digitar de novo');
    // alguém de fora abre o mesmo código sem senha: quem tem a senha é avisado antes de entrar
    await a.click('#leave'); await ate(() => c.evaluate(() => window.__telao.T.isHost), 20000, 'Beto comandar'); await c.click('#leave'); await espera(1500); const f = await b.pessoa('Fora', turma(C)); await f.click('.fxgo'); await ate(() => f.evaluate(() => window.__telao.T && window.__telao.T.isHost), 25000, 'abrir por fora');
    await a.click('.fxgo'); await a.waitForSelector('#kickDlg[open]', { timeout: 20000 }); assert.match(await texto(a, '#kickDlg'), /sem a senha da turma/); assert.equal(await a.evaluate(() => window.__telao.voices.size), 0); await a.click('#kickDe'); await ate(async () => await naSala(a) === 2, 20000, 'entrar mesmo assim');
  },
  'remover e trocar o código: os outros vão juntos e o código antigo não serve mais': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio']), [a, c, d] = g; await a.click('#filaSeats .seat:nth-child(3)'); assert.equal(await texto(a, '#uName'), 'Caio'); await a.click('#uTroca'); await foto(a, 'trocar'); await a.click('#uTroca');
    await d.waitForSelector('#kickDlg[open]'); await ate(async () => await cod(a) !== g.codigo && await cod(a) === await cod(c) && await naSala(a) === 2 && await naSala(c) === 2, 25000, 'os dois no código novo');
    await d.click('#kickOk'); await d.waitForSelector('#joinCode:visible'); await entra(d, g.codigo); await ate(async () => /Não achei a sala/.test(await texto(d, '#empty')), 15000, 'código antigo');
  },
  'convite: um botão só para entrar, Enter no nome entra, e dá para abrir outra sala': async b => {
    const g = await b.sala(['Ana']), c = await b.pessoa('Beto', { hash: '#sala-' + g.codigo }); assert(await c.isVisible('#join') && !await c.isVisible('#create') && !await c.isVisible('#joinCode')); assert.equal(await texto(c, '#join'), 'Entrar na sala'); assert.match(await texto(c, '#convidado'), new RegExp(g.codigo)); await foto(c, 'convite');
    await c.focus('#nick'); await c.keyboard.press('Enter'); await ate(async () => await naSala(c) === 2, 20000, 'entrar com Enter');
    const d = await b.pessoa('Caio', { hash: '#sala-' + g.codigo }); await d.click('#outraSala'); assert(await d.isVisible('#create') && await d.isVisible('#joinCode')); await d.click('#create'); await ate(async () => await cod(d) !== g.codigo && /Chame a turma/.test(await texto(d, '#empty')), 9000, 'outra sala');
  },
  'sala que não existe: diz o código, deixa corrigir e abrir': async b => {
    const p = await b.pessoa('Ana'); await entra(p, 'ZZZZ22'); await ate(async () => /Não achei a sala ZZZZ22/.test(await texto(p, '#empty')), 15000, 'aviso'); await foto(p, 'nao-achei');
    await p.click('#emptyBts button:nth-child(2)'); await p.waitForSelector('#joinCode:visible'); assert.equal(await p.inputValue('#joinCode'), 'ZZZZ22'); await p.click('#join'); await ate(async () => /Não achei/.test(await texto(p, '#empty')), 15000, 'aviso de novo');
    await p.click('#emptyBts button:nth-child(3)'); await ate(async () => await texto(p, '#net') === 'Conectado' && /Chame a turma/.test(await texto(p, '#empty')), 9000, 'abrir com o mesmo código'); assert.equal(await cod(p), 'ZZZZ22'); await p.waitForSelector('#qrVazio:visible'); await foto(p, 'sozinho');
    const c = await b.pessoa('Beto'); await entra(c, 'ZZZZ22'); await ate(async () => await naSala(p) === 2 && /Ninguém está compartilhando/.test(await texto(p, '#empty')), 15000, 'chegou gente');
  },
  'sem microfone: a pessoa vê a faixa, os outros veem na lista, e some quando o microfone volta': async b => {
    const g = await b.sala(['Ana']), c = await b.pessoa('Beto'); await c.addInitScript(() => { const de = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = o => window.__deixa ? de(o) : Promise.reject(new DOMException('x', 'NotAllowedError')); }); await c.reload();
    await entra(c, g.codigo); await c.waitForSelector('#semMic:visible'); await foto(c, 'sem-mic'); await ate(async () => /sem microfone/.test(await texto(g[0], '#people')), 9000, 'aviso na lista da Ana'); await foto(g[0], 'sem-mic-lista');
    await c.evaluate(() => { window.__deixa = 1; }); await c.click('#micTenta'); await ate(async () => !await c.isVisible('#semMic') && !/sem microfone/.test(await texto(g[0], '#people')), 9000, 'voltar');
  },
  'navegador perguntando do microfone: o botão explica e dá para entrar só ouvindo': async b => {
    const g = await b.sala(['Ana']), c = await b.pessoa('Beto'); await c.addInitScript(() => { const de = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = o => new Promise(r => { window.__permite = () => r(de(o)); }); }); await c.reload();
    await entra(c, g.codigo); await c.waitForSelector('#soOuvir:visible', { timeout: 5000 }); assert.match(await texto(c, '#join'), /Permita o microfone/); await foto(c, 'permita'); await c.click('#soOuvir'); await ate(async () => await naSala(c) === 2, 20000, 'entrar ouvindo'); assert(await c.isVisible('#semMic'));
    await c.evaluate(() => window.__permite()); await ate(async () => !await c.isVisible('#semMic'), 9000, 'microfone chegou depois');
  },
  'testar antes de entrar: microfone, som e conexão sem abrir sala': async b => {
    const p = await b.pessoa('Ana'); await p.click('#testaBtn'); await ate(async () => /funcionando/.test(await texto(p, '#tMic')), 9000, 'microfone'); await ate(async () => /servidor de salas respondeu/.test(await texto(p, '#tRede')), 9000, 'servidor'); await ate(() => p.evaluate(() => !document.querySelector('#tRede li[class=""]')), 12000, 'rede'); assert(await p.evaluate(() => document.getElementById('tIn').options.length > 1)); await p.click('#tSom'); await foto(p, 'testar'); await p.click('#tX');
    await p.click('#create'); await ate(async () => await texto(p, '#net') === 'Conectado', 9000, 'entrar depois do teste');
  },
  'avisos pequenos: falando no mudo, última mensagem sobre a tela e versão antiga': async b => {
    const a = await b.pessoa('Ana'), c = await b.pessoa('Beto');
    await a.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { const x = new AudioContext(), v = x.createOscillator(), g = x.createGain(), d = x.createMediaStreamDestination(); v.type = 'sawtooth'; v.frequency.value = 180; g.gain.value = .5; v.connect(g).connect(d); v.start(); await x.resume(); return d.stream; }; }); // voz contínua: o microfone de mentira só dá bipes curtos
    await a.click('#create'); await entra(c, await cod(a)); await ate(async () => await naSala(a) === 2, 20000, 'os dois na sala'); await a.click('#micBtn'); await ate(async () => /microfone mudo/.test(await texto(a, '#toast')), 15000, 'falando no mudo');
    const diz = t => c.evaluate(t => { document.getElementById('chatIn').value = t; document.getElementById('chatf').requestSubmit(); }, t); if (!await a.evaluate(() => document.getElementById('room').classList.contains('chatoff'))) await a.click('#chatCel'); await diz('olha isso'); await a.waitForSelector('#ultMsg:visible'); assert.equal(await texto(a, '#ultMsg'), 'Beto: olha isso'); await foto(a, 'ultima');
    await a.click('#ultMsg'); assert(!await a.evaluate(() => document.getElementById('room').classList.contains('chatoff')) && !await a.isVisible('#ultMsg')); await a.click('#chatCel'); await a.evaluate(() => { window.__telao.S.msgTela = false; }); await diz('de novo'); await espera(700); assert(!await a.isVisible('#ultMsg'), 'apareceu desligada');
    const velha = require('http').createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(require('fs').readFileSync(PAGINA, 'utf8').replace(/const APP_VERSION='[\d.]+'/, "const APP_VERSION='1.20.0'")); }); await new Promise(r => velha.listen(0, '127.0.0.1', r)); velha.unref(); const v = await b.pessoa('Caio', { url: 'http://127.0.0.1:' + velha.address().port + '/' }); await entra(v, await cod(a)); await ate(async () => /Caio está numa versão antiga do Telão \(1\.20\.0\)/.test(await msgs(a)), 20000, 'versão antiga'); assert.match(await msgs(v), /Seu Telão está numa versão antiga/);
  },
  'tem gente na sala: quem é da turma vê os nomes, quem não é só sabe que tem gente': async b => {
    const g = await b.sala(['Ana', 'Beto']), [a, c] = g, fixa = JSON.stringify([{ c: g.codigo, n: 'Turma' }]); for (const p of g) await p.evaluate(([c]) => window.__telao.fixas.poe(c, 'Turma'), [g.codigo]); await espera(300);
    await c.click('#leave'); await ate(async () => /Ana está aqui/.test(await texto(c, '#fixas')), 20000, 'Beto ver Ana'); await foto(c, 'gente');
    const d = await b.pessoa('Duda', { guardado: { 'telao-fixas': fixa } }); await ate(async () => /Tem gente na sala agora/.test(await texto(d, '#fixas')), 20000, 'Duda ver que tem gente'); assert(!/Ana/.test(await texto(d, '#fixas'))); assert.equal(await naSala(a), 1); assert(!(await msgs(a)).includes('Duda'), 'a pergunta apareceu na sala');
    await a.click('#leave'); await a.waitForSelector('#fixas .fxgo'); await espera(4000); assert(!/aqui|agora/.test(await texto(a, '#fixas')), 'sala vazia com gente');
  },
  'convite no Windows: botão que abre o app, e o app só preenche a entrada': async b => {
    const p = await b.pessoa('Ana', { hash: '#turma-ABC234-Turma%20boa', contexto: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140' } }); await p.waitForSelector('#noApp:visible'); await foto(p, 'convite-app');
    const q = await b.pessoa('Beto'); await q.addInitScript(() => { window.__env = []; window.telaoNative = new Proxy({ platform: 'win32', ajustes: async a => { window.__env.push(a); return a || { avisa: false, previa: true, comWindows: false }; }, onConvite: f => { window.__convite = f; } }, { get: (o, k) => k in o ? o[k] : () => Promise.resolve(null) }); }); await q.reload();
    await q.evaluate(() => window.__convite({ c: 'abc', n: 'x' })); assert(!await q.isVisible('#convidado')); await q.evaluate(() => window.__convite({ c: 'ABC234', n: '<b>Turma</b>' })); await q.waitForSelector('#convidado:visible'); assert.match(await texto(q, '#convidado'), /<b>Turma<\/b>/); assert.equal(await q.evaluate(() => !!window.__telao.T), false, 'entrou sozinho');
    assert(await q.evaluate(() => document.getElementById('previa').checked && document.getElementById('comWindows').disabled)); await q.evaluate(() => { document.getElementById('avisaTurma').click(); }); assert.equal(await q.evaluate(() => window.__env.at(-1).avisa), true);
  },
  'servidor de salas fora do ar: um aviso só, a sala continua, e depois entra gente nova': async b => {
    const { PeerServer } = require('peer'); let srv; const abre = () => new Promise(r => { srv = null; PeerServer({ port: porta, host: '127.0.0.1', path: '/t' }, s => { srv = s; r(); }); });
    const net = require('net'), porta = await new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); }); const http = require('http'), feitos = new Set(), cria = http.createServer; http.createServer = (...a) => { const s = cria(...a); s.on('connection', c => feitos.add(c)); return s; };
    await abre(); const o = { guardado: { 'telao-peer': JSON.stringify({ host: '127.0.0.1', port: porta, path: '/t', secure: false }) } }, orig = b.portaPeer; b.portaPeer = porta; const g = await b.sala(['Ana', 'Beto'], o);
    const cai = async () => { srv.close(); feitos.forEach(c => c.destroy()); feitos.clear(); await espera(200); };
    await cai(); await espera(9000); for (const p of g) { assert.equal(await texto(p, '#net'), 'Conectado', p.nome); assert.equal((await msgs(p)).split('servidor de salas caiu').length - 1, 1, 'aviso em ' + p.nome); assert.equal(await naSala(p), 2); }
    await abre(); await ate(async () => /servidor de salas voltou/.test(await msgs(g[0])), 40000, 'voltar'); assert.equal((await msgs(g[0])).split('Sala criada').length - 1, 1); const c = await b.pessoa('Caio', o); await entra(c, g.codigo); await ate(async () => await naSala(c) === 3, 20000, 'gente nova'); http.createServer = cria; b.portaPeer = orig;
  },
  'par que não se liga: as duas pontas ficam sabendo e a tela não fica preta sem explicação': async b => {
    const r = b.rede(PERFIS.comum), passa = r.passa.bind(r); r.passa = (e, envia, t, x, y) => { if ([r.donos.get(x), r.donos.get(y)].sort().join() !== 'Beto,Caio') passa(e, envia, t, x, y); };
    const g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r }), [, c, d] = g; await c.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async () => { const k = document.createElement('canvas'); k.width = 640; k.height = 360; const x = k.getContext('2d'); setInterval(() => x.fillRect(0, 0, 640, 360), 50); return k.captureStream(20); }; }); await c.click('#share');
    await d.waitForSelector('.scrmsg:not(:empty)', { state: 'attached' }); for (const [p, n] of [[c, 'Caio'], [d, 'Beto']]) { await ate(async () => /sem conexão com você/.test(await texto(p, '#people')), 60000, 'aviso em ' + p.nome); assert((await msgs(p)).includes('Você e ' + n + ' não conseguem se ligar')); }
    await ate(async () => /não está chegando/.test(await texto(d, '.scrmsg')), 30000, 'texto na tela'); await foto(d, 'sem-ligacao'); r.passa = passa; await ate(async () => !/sem conexão com você/.test(await texto(d, '#people')) && /voltaram a se ouvir/.test(await msgs(c)), 60000, 'voltar');
  },
  'servidor da turma: uma pessoa com a chave divide a passagem com a sala, a chave não sai do aparelho e o upload é medido': async b => {
    const http = require('http'), { pathToFileURL } = require('url'), fs = require('fs'), os = require('os'), path = require('path');
    const copia = path.join(os.tmpdir(), 'telao-servidor-' + process.pid + '.mjs'); fs.copyFileSync(path.join(__dirname, '..', 'servidor', 'telao-servidor.js'), copia); const srv = (await import(pathToFileURL(copia))).default; fs.unlinkSync(copia);
    const env = { TURN_KEY_ID: 'id1', TURN_KEY_API_TOKEN: 'tok1', CHAVE_DA_TURMA: 'uma-chave-bem-longa' }, pedidos = [], fora = global.fetch;
    global.fetch = async (u, o) => { pedidos.push([String(u), o.headers.authorization]); return new Response(JSON.stringify({ iceServers: [{ urls: ['stun:stun.cloudflare.com:3478'] }, { urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turn:turn.cloudflare.com:3478?transport=tcp', 'turns:turn.cloudflare.com:5349?transport=tcp', 'turn:turn.cloudflare.com:80?transport=tcp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'passe-u', credential: 'passe-c' }] }), { status: 201 }); };
    const w = http.createServer(async (q, r) => { const c = []; for await (const x of q) c.push(x); const h = new Headers(q.headers), p = new Request('http://x' + q.url, { method: q.method, headers: h, ...(q.method === 'POST' ? { body: Buffer.concat(c) } : {}) }); if (q.method === 'POST') p.headers.set('content-length', String(Buffer.concat(c).length)); const a = await srv.fetch(p, env); r.writeHead(a.status, Object.fromEntries(a.headers)); r.end(Buffer.from(await a.arrayBuffer())); });
    await new Promise(r => w.listen(0, '127.0.0.1', r)); const u = 'http://127.0.0.1:' + w.address().port;
    try {
      const ana = await b.pessoa('Ana'), beto = await b.pessoa('Beto', { guardado: { 'telao-servidor': JSON.stringify({ u, k: 'uma-chave-bem-longa' }) } }), caio = await b.pessoa('Caio');
      await ana.click('#create'); const cod = await ate(() => ana.evaluate(() => document.getElementById('code').dataset.v), 8000, 'código');
      for (const p of [beto, caio]) { await p.fill('#joinCode', cod); await p.click('#join'); }
      for (const p of [ana, beto, caio]) { const l = await ate(async () => { const l = await p.evaluate(() => window.__telao.Passe.lista()); return l.length && l; }, 20000, 'passe em ' + p.nome); assert.equal(l[0].username, 'passe-u'); assert.equal(l[0].urls.length, 3); }
      assert.equal(await caio.evaluate(() => JSON.stringify(localStorage).includes('uma-chave')), false, 'a chave vazou'); assert.deepEqual(pedidos[0], ['https://rtc.live.cloudflare.com/v1/turn/keys/id1/credentials/generate-ice-servers', 'Bearer tok1']);
      const d = await b.pessoa('Duda'), diz = () => d.evaluate(() => document.getElementById('srvDiz').textContent); await d.evaluate(u => { document.getElementById('srvUrl').value = u; document.getElementById('srvKey').value = 'errada'; document.getElementById('srvOk').click(); }, u); await ate(async () => /a chave não é essa/.test(await diz()), 8000, 'chave errada');
      await d.evaluate(() => { document.getElementById('srvKey').value = 'uma-chave-bem-longa'; document.getElementById('srvOk').click(); }); await ate(async () => /Funcionou/.test(await diz()), 8000, 'chave certa');
      await d.click('#testaBtn'); await ate(() => d.evaluate(() => /Upload de [\d,]+ Mbps/.test((document.getElementById('tR3') || {}).textContent || '')), 15000, 'upload');
    } finally { global.fetch = fora; w.close(); w.closeAllConnections(); }
  },
});
