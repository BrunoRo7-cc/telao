const roda = require('./lib/teste'), assert = require('assert'); const { espera, ate, naSala } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const msgs = p => p.evaluate(() => document.getElementById('msgs').textContent);
const net = p => p.evaluate(() => document.getElementById('net').textContent);
const fala = (p, t) => p.evaluate(t => { document.getElementById('chatIn').value = t; document.getElementById('chatf').requestSubmit(); }, t);
const tela = p => p.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = '#28' + (Date.now() % 90 + 10); x.fillRect(0, 0, 640, 360); }, 50); return c.captureStream(20); }; });
const aoVivo = (p, nome) => p.evaluate(n => { const q = window.__telao.roster.find(x => x.name === n); return !!q && q.sharing && window.__telao.telas.has(q.id); }, nome);
const semSala = p => ate(() => p.evaluate(() => !window.__telao.T), 20000, 'sala sem conexão em ' + p.nome);
const comanda = p => p.evaluate(() => !!(window.__telao.T && window.__telao.T.isHost));

roda('salas', {
  'seis pessoas em rede ruim: todos entram, conversam e se ouvem': async b => {
    const r = b.rede(PERFIS.ruim), g = await b.sala(['Ana', 'Beto', 'Caio', 'Duda', 'Eli', 'Fabi'], { rede: r });
    for (const p of g) await fala(p, 'oi de ' + p.nome);
    for (const p of g) await ate(async () => { const t = await msgs(p); return g.every(q => t.includes('oi de ' + q.nome)); }, 12000, 'chat de todos em ' + p.nome);
    for (const p of g) await ate(() => p.evaluate(() => window.__telao.voices.size), 30000, 'voz').then(() => ate(() => p.evaluate(n => window.__telao.voices.size === n, g.length - 1), 30000, 'as 5 vozes em ' + p.nome));
  },
  'queda de 6 segundos: ninguém sai da sala': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r });
    r.muda({ ...PERFIS.comum, caiu: true }); await espera(6000); r.muda(PERFIS.comum); await espera(1500);
    await fala(g[1], 'voltei'); await ate(async () => (await msgs(g[2])).includes('voltei'), 10000, 'mensagem depois da queda');
    for (const p of g) assert.equal(await naSala(p), 3);
    assert(!(await msgs(g[0])).includes('caiu (perdeu a conexão)'), 'alguém foi tirado da sala à toa');
  },
  'queda de 15 segundos de uma pessoa: ela volta sozinha': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r }), c = g[2];
    r.corta('Caio'); await ate(async () => await naSala(g[0]) === 2, 20000, 'Caio sair da lista');
    r.volta('Caio'); await ate(async () => await naSala(g[0]) === 3 && await naSala(c) === 3 && await net(c) === 'Conectado', 25000, 'Caio voltar');
    await fala(c, 'estou de volta'); await ate(async () => (await msgs(g[1])).includes('estou de volta'), 8000, 'chat depois de voltar');
  },
  'quem comanda sai: outra pessoa assume o mesmo código': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r });
    await g[0].click('#leave'); const [, x, y] = g;
    await ate(async () => (await comanda(x) || await comanda(y)) && await naSala(x) === 2 && await naSala(y) === 2, 35000, 'novo comando com 2 pessoas');
    const n = await b.pessoa('Duda', { rede: r }); await n.fill('#joinCode', g.codigo); await n.click('#join'); await ate(async () => await naSala(n) === 3, 20000, 'entrar pelo código antigo');
  },
  'compartilhar a tela enquanto assume a sala: a transmissão chega a todos': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r }), [, x, y] = g; await tela(x); await tela(y);
    await g[0].click('#leave'); const novo = await Promise.any([x, y].map(p => semSala(p).then(() => p))), outro = novo === x ? y : x;
    await novo.evaluate(() => { document.getElementById('share').click(); const q = document.getElementById('quality'); setTimeout(() => q.onchange ? q.onchange() : q.dispatchEvent(new Event('change')), 100); });
    await ate(() => novo.isVisible('#stop'), 5000, 'botão de parar'); assert(await novo.evaluate(() => !window.__telao.T), 'a sala voltou antes do clique: o teste não mediu nada');
    await ate(() => aoVivo(outro, novo.nome), 40000, 'a tela chegar em ' + outro.nome); await novo.click('#stop'); await ate(async () => !await aoVivo(outro, novo.nome), 10000, 'parar de compartilhar');
  },
  'compartilhar a tela enquanto passa o comando: os outros veem AO VIVO': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r }), [a, c, d] = g; await tela(a);
    await a.evaluate(() => { const t = window.__telao; t.T.handOver(t.roster.find(p => p.name === 'Beto').id); }); await semSala(a); await a.evaluate(() => document.getElementById('share').click());
    for (const p of [c, d]) await ate(() => aoVivo(p, 'Ana'), 40000, 'a tela de Ana em ' + p.nome);
  },
  'quem comanda sai no meio de um arquivo: quem envia fica sabendo que não foi': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r }), [, x] = g;
    await x.evaluate(() => { const d = new DataTransfer(); d.items.add(new File([new Uint8Array(6e7)], 'grande.bin')); const i = document.getElementById('fileIn'); i.files = d.files; i.dispatchEvent(new Event('change')); });
    await ate(async () => /Enviando [1-9]/.test(await msgs(x)), 15000, 'começar a enviar'); await g[0].click('#leave');
    await ate(async () => (await msgs(x)).includes('Não foi: a conexão'), 20000, 'aviso de que o arquivo não foi');
  },
  'computador de quem comanda some do nada: a sala continua': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r }), [, x, y] = g;
    await g[0].evaluate(() => { window.__telao.T.bye = () => {}; }); await g[0].close(); // sem avisar ninguém pela rede
    await ate(async () => (await comanda(x) || await comanda(y)) && await naSala(x) === 2 && await naSala(y) === 2, 45000, 'novo comando com 2 pessoas');
  },
  'internet de quem comanda cai por 15 segundos: todos se reencontram na mesma sala': async b => {
    const r = b.rede(PERFIS.comum), g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: r });
    r.corta('Ana'); await espera(15000); r.volta('Ana');
    await ate(async () => (await Promise.all(g.map(naSala))).every(n => n === 3) && (await Promise.all(g.map(comanda))).filter(Boolean).length === 1, 45000, 'os três juntos com um só no comando');
  },
  'conexão direta: dois códigos, conversa, jogo e placar sem servidor': async b => {
    const a = await b.pessoa('Ana'), c = await b.pessoa('Beto'); for (const p of [a, c]) await p.evaluate(() => { document.getElementById('paneDirect').classList.remove('hidden'); });
    const cod = p => ate(() => p.evaluate(() => { const v = document.getElementById('dOut').value; return /^T[ZJ]1/.test(v) && v; }), 15000, 'código direto');
    await a.click('#dStart'); await c.fill('#dIn', await cod(a)); await c.click('#dUse'); await a.fill('#dIn', await cod(c)); await a.click('#dUse');
    for (const p of [a, c]) await ate(async () => await naSala(p) === 2, 15000, 'conexão direta em ' + p.nome);
    await fala(c, 'oi direto'); await ate(async () => (await msgs(a)).includes('oi direto'), 5000, 'chat');
    await a.evaluate(() => window.__telao.T.toHost({ t: 'tj-start' })); await ate(() => c.evaluate(() => { const C = window.__tijolo._test.C; return C && C.phase; }), 8000, 'Tijolada chegar em Beto');
  },
  'última sala: volta para a sala aberta e reabre a vazia': async b => {
    const g = await b.sala(['Ana', 'Beto']); const [a, c] = g;
    await c.click('#leave'); await c.waitForSelector('#lastGo:visible'); assert((await c.textContent('#lastGo')).includes(g.codigo));
    await c.click('#lastGo'); await ate(async () => await naSala(c) === 2, 15000, 'voltar para a sala aberta'); assert(await comanda(a));
    await c.click('#leave'); await c.waitForSelector('#lastGo:visible'); await a.click('#leave'); await a.waitForSelector('#lastGo:visible');
    await Promise.all([a.click('#lastGo'), c.click('#lastGo')]); // os dois ao mesmo tempo: um reabre, o outro entra
    await ate(async () => await naSala(a) === 2 && await naSala(c) === 2, 30000, 'reabrir a sala vazia com os dois');
    assert.equal(await a.evaluate(() => document.getElementById('code').dataset.v), g.codigo);
    await c.click('#leave'); await c.click('#lastX'); assert(!(await c.isVisible('#lastRoom'))); await c.reload(); assert(!(await c.isVisible('#lastRoom')));
  }
});
