// Metro Quadrado: a sala leva os recados certos, com um jogo de mentira no lugar do quadro (o de verdade precisa de placa de vídeo; ele tem as próprias provas).
const roda = require('./lib/teste'), assert = require('assert'); const { ate, espera, PAGINA } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const FALSO = `<!DOCTYPE html><meta charset="utf-8"><script>
const X={papel:null,papeis:0,de:[]}; const manda=m=>parent.postMessage({metro:1,...m},'*');
addEventListener('message',e=>{const d=e.data;if(!d||!d.metro)return;if(d.k==='papel'){X.papel=d;X.papeis++}else if(d.k==='de')X.de.push([d.id,d.m]);});
manda({k:'pronto'});</script>`;
const manda = (p, m) => p.evaluate(m => window.__telao.T.toHost(m), m);
const quadro = p => p.frames().find(f => /metro\/index\.html/.test(f.url()));
const X = async p => { const f = quadro(p); return f ? f.evaluate(() => X) : null; };
const joga = (p, m) => quadro(p).evaluate(m => manda(m), m);
const eu = p => p.evaluate(() => window.__telao.me.id), V = p => p.evaluate(() => window.__metro._test.V);
const convite = async p => { await ate(() => p.evaluate(() => { const b = [...document.querySelectorAll('.ginv button')].find(x => /^(Participar|Tô dentro)$/.test(x.textContent)); if (b) b.click(); return !!b; }), 40000, 'convite em ' + p.nome); };
const noJogo = (p, n) => ate(async () => { const x = await X(p); return x && x.papel && x.papel.gente.length === n && x.papel; }, 20000, n + ' no jogo em ' + p.nome);
async function abre(b, rede) {
  const g = await b.sala(['Ana', 'Beto', 'Caio'], rede ? { rede } : {}); for (const p of g) await p.context().route('**/metro/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
  await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=metroView]').onclick()); assert.equal(await quadro(g[0]), undefined, 'baixou sem ninguém abrir');
  await g[1].click('#metroView .mesa [data-a=abre]'); for (const p of [g[0], g[2]]) { await p.waitForSelector('.ginv', { timeout: 40000 }); assert.equal(quadro(p), undefined, p.nome + ' baixou sem aceitar'); }
  assert.equal(quadro(g[1]), undefined, 'começou antes das respostas'); for (const p of [g[0], g[2]]) await convite(p); // todos responderam: começa sozinho em 5 s
  for (const p of g) await noJogo(p, 3); return g;
}
// quem comanda a sala com um Telão de antes do Metro Quadrado: não entende nenhum recado do jogo
const antigo = p => p.evaluate(() => { const L = window.__metro; L.onHost = L.onJoin = L.onLeave = L.onClient = () => {}; L.hostJoin = () => 'ok'; });
async function abreAparte(b, nomes, rede) {
  const g = await b.sala(nomes, { rede, versoes: { Ana: '1.18.0' } }); await antigo(g[0]); for (const p of g) await p.context().route('**/metro/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
  await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=metroView]').onclick()); await g[1].click('.setup-metro .su-go'); await noJogo(g[1], 1);
  for (const p of g.slice(2)) { assert.equal(quadro(p), undefined, p.nome + ' baixou sem aceitar'); await convite(p); } for (const p of g.slice(1)) await noJogo(p, g.length - 1); return g;
}
roda('metro', {
  'Metro Quadrado: abre e joga mesmo com quem comanda a sala numa versão antiga': async b => {
    const g = await abreAparte(b, ['Ana', 'Beto', 'Caio', 'Duda'], b.rede(PERFIS.ruim)), ids = await Promise.all(g.map(eu)); assert.equal((await X(g[2])).papel.lider, ids[1], 'quem abriu conduz'); assert.equal(quadro(g[0]), undefined);
    for (let i = 0; i < 40; i++) await joga(g[1], { k: 'para', p: '*', m: { i } }); for (const p of g.slice(2)) { await ate(async () => (await X(p)).de.length === 40, 20000, 'recados em ' + p.nome); assert.deepEqual((await X(p)).de.map(d => d[1].i), [...Array(40).keys()]); }
    await joga(g[2], { k: 'para', p: 'lider', m: { oi: 1 } }); await ate(async () => (await X(g[1])).de.length === 1, 10000, 'resposta'); await joga(g[2], { k: 'para', p: '*', m: { falso: 1 } }); await espera(800); assert.equal((await X(g[3])).de.length, 40);
    await joga(g[1], { k: 'fim', r: [{ id: ids[2], name: 'Caio', pos: 1 }, { id: ids[1], name: 'Beto', pos: 2 }] }); for (const p of g.slice(1)) await ate(() => p.evaluate(() => window.__placar._test.D.r.some(x => x.g === 'metro')), 15000, 'placar em ' + p.nome);
    // sai pelo botão, volta, e só quem abriu encerra
    await g[2].click('#metroView .gquit'); await ate(() => !quadro(g[2]), 8000, 'fechar o quadro do Caio'); await noJogo(g[1], 2); await g[2].click('#metroView .gquit'); await noJogo(g[1], 3); await noJogo(g[2], 3);
    assert(await g[2].evaluate(() => document.getElementById('mtEnd').classList.contains('hidden'))); await g[1].click('#mtEnd'); for (const p of g) await ate(() => !quadro(p), 10000, 'fechar em ' + p.nome);
    // e agora outra pessoa abre a dela
    await espera(1500); await g[3].evaluate(() => document.querySelector('#gamesDlg [data-game=metroView]').onclick()); await g[3].click('.setup-metro .su-go'); await noJogo(g[3], 1); await convite(g[1]); await noJogo(g[1], 2);
  },
  'Metro Quadrado: encerrar a partida à parte fecha para todos, mesmo quando o aviso atrasa': async b => {
    const rede = b.rede(PERFIS.comum), n = ['Ana', 'Beto', 'Caio', 'Duda'], g = await b.sala(n, { rede, versoes: { Ana: '1.18.0' } }); await antigo(g[0]);
    for (const p of g) await p.context().route('**/metro/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
    await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=metroView]').onclick()); await g[1].click('.setup-metro .su-go'); await noJogo(g[1], 1); for (const p of g.slice(2)) await convite(p); await noJogo(g[1], 3);
    rede.corta('Duda'); await g[1].click('#mtEnd'); await espera(1500); rede.volta('Duda'); for (const p of g) await ate(() => !quadro(p), 6000, 'fechar em ' + p.nome);
    await espera(8000); for (const p of g) assert.equal(await V(p), null, p.nome + ' continuou uma partida encerrada');
  },
  'Metro Quadrado: na partida à parte, quem abriu cai, volta, e depois a sala troca de comando': async b => {
    const g = await abreAparte(b, ['Ana', 'Beto', 'Caio', 'Duda']);
    await g[1].reload(); await ate(async () => { const x = await X(g[2]), y = await X(g[3]); return x && y && x.papel.gente.length === 2 && y.papel.gente.length === 2 && x.papel.lider === y.papel.lider; }, 40000, 'outra pessoa continua a partida');
    await g[1].click('#lastGo'); for (const p of g.slice(1)) await noJogo(p, 3);
    await g[0].close(); b.gente = b.gente.filter(p => p !== g[0]); g.shift(); await ate(async () => (await Promise.all(g.map(X))).every(x => x && x.papel.gente.length === 3 && x.papel.lider && x.papel.gente.some(q => q.id === x.papel.lider)) && (await Promise.all(g.map(p => p.evaluate(() => !window.__metro.aparte())))).every(Boolean), 70000, 'a partida passa para a sala');
  },
  'Metro Quadrado: só baixa para quem entra, os recados chegam em ordem e o resultado é guardado': async b => {
    const g = await abre(b, b.rede(PERFIS.ruim)), ids = await Promise.all(g.map(eu)); assert((await Promise.all(g.map(X))).every(x => x.papel.lider === ids[1]), 'quem abriu conduz');
    for (let i = 0; i < 40; i++) await joga(g[1], { k: 'para', p: '*', m: { i } }); for (const p of [g[0], g[2]]) { await ate(async () => (await X(p)).de.length === 40, 20000, 'recados em ' + p.nome); assert.deepEqual((await X(p)).de.map(d => d[1].i), [...Array(40).keys()]); }
    await joga(g[2], { k: 'para', p: 'lider', m: { oi: 1 } }); await ate(async () => (await X(g[1])).de.length === 1, 10000, 'resposta'); assert.deepEqual((await X(g[1])).de[0], [ids[2], { oi: 1 }]); assert.equal((await X(g[0])).de.length, 40);
    await joga(g[1], { k: 'para', p: ids[0], m: { so: 1 } }); await ate(async () => (await X(g[0])).de.length === 41, 10000, 'recado só para a Ana'); assert.equal((await X(g[2])).de.length, 40);
    // convidado não fala com todos no lugar de quem conduz
    await joga(g[2], { k: 'para', p: '*', m: { falso: 1 } }); await espera(800); assert.equal((await X(g[0])).de.length, 41);
    await joga(g[1], { k: 'fim', r: [{ id: ids[0], name: 'Ana', pos: 2 }, { id: ids[1], name: 'Beto', pos: 1 }, { id: ids[2], name: 'Caio', pos: 3 }, { id: null, name: 'Capivara', pos: 4, bot: true }] });
    for (const p of g) await ate(() => p.evaluate(() => window.__placar._test.D.r.some(x => x.g === 'metro')), 15000, 'placar em ' + p.nome); const r = await g[2].evaluate(() => window.__placar._test.D.r.find(x => x.g === 'metro')); assert.deepEqual(r.p.map(a => [a[1], a[2], a[3]]), [['Beto', 3, 1], ['Ana', 2, 2], ['Caio', 1, 3]]);
    await manda(g[1], { t: 'mq-end' }); for (const p of g) await ate(() => !quadro(p), 10000, 'fechar em ' + p.nome);
  },
  'Metro Quadrado: sai, volta, quem conduz cai e quem comanda a sala cai': async b => {
    const g = await abre(b); await joga(g[2], { k: 'sai' }); await noJogo(g[1], 2); await ate(() => !quadro(g[2]), 8000, 'fechar o quadro do Caio'); assert(await V(g[2]), 'o jogo continua para os outros');
    await g[2].click('#metroView .gquit'); await noJogo(g[1], 3); await noJogo(g[2], 3);
    await g[1].reload(); await ate(async () => { const x = await X(g[2]), v = await V(g[2]); return x && x.papel.gente.length === 2 && x.papel.lider === v.g[0].id; }, 30000, 'outra pessoa conduz');
    await g[1].click('#lastGo'); await noJogo(g[2], 3); await noJogo(g[1], 3);
    // a Ana comanda a sala e o jogo: as duas funções passam adiante e a partida continua nos mesmos quadros
    await g[0].close(); g.splice(0, 1); b.gente = b.gente.filter(p => g.includes(p)); for (const p of g) await ate(async () => { const x = await X(p); return x && x.papel.gente.length === 2 && x.papel.gente.some(q => q.id === x.papel.lider) && x.papel.gente.every(q => ['Beto', 'Caio'].includes(q.name)); }, 60000, 'nova sala em ' + p.nome);
  },
  'Metro Quadrado: os outros jogos esperam ele acabar': async b => {
    const g = await abre(b); await manda(g[0], { t: 'k-start' }); await espera(500); assert.equal(await g[0].evaluate(() => window.__cards._C.phase), 'lobby'); await manda(g[2], { t: 'mq-end' }); await espera(600); assert(await V(g[0]), 'só quem abriu ou quem comanda a sala encerra'); await manda(g[0], { t: 'mq-end' }); await ate(async () => !(await V(g[2])), 8000, 'encerrar');
  },
  'Metro Quadrado: no app instalado (file:) o Telão abre inteiro e o jogo vem do site': async b => {
    const p = await b.pessoa('Ana', { url: require('url').pathToFileURL(PAGINA).href }); assert(await p.evaluate(() => location.protocol === 'file:' && !!window.__placar && !!document.getElementById('gameBtn').onclick), 'a página parou no meio');
    await p.context().route('**/metro/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
    await p.click('#create'); await ate(() => p.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala criada');
    await p.evaluate(() => document.querySelector('#gamesDlg [data-game=metroView]').onclick()); await p.click('.setup-metro .su-go'); await noJogo(p, 1);
    assert.equal(quadro(p).url(), 'https://brunoro7-cc.github.io/telao/metro/index.html?sala=1');
  },
  'Metro Quadrado: cada obra custa mais e aumenta mais o aluguel, e vender devolve metade do que ela custou': async () => {
    const R = '../docs/metro/regras/', M = await import(R + 'motor.js'), D = await import(R + 'dados.js'), { decide } = await import(R + 'bots.js');
    const sobe = v => v.every((x, i) => !i || x > v[i - 1]);
    for (const c of D.CASAS.filter(c => c.bairro)) {
      const custos = [1, 2, 3, 4, 5].map(n => D.precoObra(c.bairro, n)), ganhos = c.alugueis.slice(1).map((v, n) => v - c.alugueis[n]);
      assert.ok(sobe(custos), c.nome + ' custos ' + custos); assert.ok(sobe(ganhos), c.nome + ' ganhos ' + ganhos); assert.ok(sobe(ganhos.map((g, n) => g / custos[n])), c.nome + ': a obra maior rende menos por conto gasto');
    }
    // ergue até o marco e vende tudo: o caixa e o patrimônio batem com a tabela
    let s = M.criaPartida({ semente: 5, poderes: false, jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'b', nome: 'Beto' }] }); const casas = M.CASAS_DO_BAIRRO.orla, faz = a => { const r = M.aplica(s, a); assert.ok(r.ok, r.erro); s = r.estado; }, ana = () => s.jogadores.find(j => j.id === 'a');
    s.fase = 'livre'; s.vez = 'a'; s.sorteio = null; casas.forEach(i => { s.casas[i].dono = 'a'; }); ana().dinheiro = 20000; const rico = M.patrimonio(s, 'a'), cheio = M.liquidez(s, 'a');
    let gasto = 0; for (let n = 1; n <= 5; n++) for (const i of n === 5 ? [casas[2]] : casas) { assert.equal(M.custoObra(i, s), D.precoObra('orla', n)); gasto += D.precoObra('orla', n); faz({ t: 'construir', j: 'a', casa: i }); }
    assert.equal(ana().dinheiro, 20000 - gasto); assert.equal(M.patrimonio(s, 'a'), rico); assert.equal(M.liquidez(s, 'a'), cheio - gasto / 2);
    for (let n = 5; n >= 1; n--) for (const i of n === 5 ? [casas[2]] : casas) { const antes = ana().dinheiro; faz({ t: 'vender', j: 'a', casa: i }); assert.equal(ana().dinheiro - antes, Math.floor(D.precoObra('orla', n) / 2)); }
    assert.equal(ana().dinheiro, 20000 - gasto / 2);
  },
  'Metro Quadrado: a hipoteca conta as obras e os juros, e os bens de quem faliu voltam a ficar livres': async () => {
    const R = '../docs/metro/regras/', M = await import(R + 'motor.js'), D = await import(R + 'dados.js'), { decide } = await import(R + 'bots.js');
    const [c0, c1, c2] = M.CASAS_DO_BAIRRO.vila, orla = M.CASAS_DO_BAIRRO.orla[2]; let s; const j = id => s.jogadores.find(x => x.id === id), faz = a => { const r = M.aplica(s, a); assert.ok(r.ok, r.erro); s = r.estado; return r.eventos; }, nao = a => assert.ok(!M.aplica(s, a).ok, JSON.stringify(a));
    const nova = (n = 3) => { s = M.criaPartida({ semente: 5, rodadas: 0, poderes: false, jogadores: ['a', 'b', 'c'].slice(0, n).map(id => ({ id, nome: id })) }); s.fase = 'livre'; s.vez = 'a'; s.sorteio = null; };
    // hotel no terreno: vale metade de tudo, as obras ficam, e os juros sobem por rodada até o teto
    nova(); [c0, c1, c2].forEach(i => { s.casas[i].dono = 'a'; s.casas[i].nivel = 4; }); const vale = Math.floor(D.CASAS[c0].preco / 2) + [1, 2, 3, 4].reduce((t, n) => t + Math.floor(D.precoObra('vila', n) / 2), 0);
    const tinha = j('a').dinheiro, rico = M.patrimonio(s, 'a'); assert.equal(M.valorPenhor(c0, s), vale); faz({ t: 'penhorar', j: 'a', casa: c0 }); assert.equal(j('a').dinheiro, tinha + vale); assert.equal(s.casas[c0].nivel, 4); assert.equal(M.aluguel(s, c0), 0); assert.ok(M.aluguel(s, c1) > 0);
    nao({ t: 'vender', j: 'a', casa: c0 }); nao({ t: 'construir', j: 'a', casa: c1 }); assert.equal(M.custoResgate(c0, s, 'a'), vale + Math.ceil(vale * .1)); assert.equal(M.patrimonio(s, 'a'), rico - Math.ceil(vale * .1));
    s.rodada += 3; assert.equal(M.jurosPenhor(c0, s), 25); s.rodada += 50; assert.equal(M.jurosPenhor(c0, s), 50); s.rodada -= 53; faz({ t: 'resgatar', j: 'a', casa: c0 }); assert.equal(j('a').dinheiro, tinha - Math.ceil(vale * .1)); assert.ok(M.aluguel(s, c0) > 0);
    // falência: o credor recebe só o dinheiro, e os imóveis ficam livres, sem obras, para quem parar neles
    for (const para of ['b', null]) {
      nova(); [c0, c1, c2].forEach((i, n) => { s.casas[i].dono = 'a'; s.casas[i].nivel = n ? 1 : 2; }); s.casas[orla].dono = 'a'; s.casas[orla].penhor = true; s.casas[orla].desde = 1; j('a').dinheiro = 50; j('b').dinheiro = 2000;
      s.fase = 'divida'; s.divida = { de: 'a', para, valor: 9000, motivo: 'aluguel', casa: null }; const l = M.liquidez(s, 'a'); faz({ t: 'falir', j: 'a' });
      assert.equal(j('b').dinheiro, 2000 + (para ? l : 0)); assert.equal(s.leilao, null); assert.ok([c0, c1, c2, orla].every(i => s.casas[i].dono === null && s.casas[i].nivel === 0 && !s.casas[i].penhor)); assert.deepEqual([s.fase, s.vez], ['rolar', 'b']);
      j('b').pos = c0; s.fase = 'compra'; const tem = j('b').dinheiro; faz({ t: 'comprar', j: 'b' }); assert.equal(s.casas[c0].dono, 'b'); assert.equal(j('b').dinheiro, tem - D.CASAS[c0].preco);
    }
    // dá para falir mesmo conseguindo pagar, e o credor recebe só o valor da dívida
    nova(); s.casas[orla].dono = 'a'; j('a').dinheiro = 50; j('b').dinheiro = 1000; nao({ t: 'falir', j: 'a' }); s.fase = 'divida'; s.divida = { de: 'a', para: 'b', valor: 100, motivo: 'aluguel', casa: null };
    assert.ok(M.liquidez(s, 'a') > 100); assert.notEqual(decide(s, 'a').t, 'falir'); nao({ t: 'falir', j: 'b' }); faz({ t: 'falir', j: 'a' }); assert.equal(j('b').dinheiro, 1100); assert.equal(j('a').dinheiro, 0); assert.equal(s.casas[orla].dono, null);
    // partidas inteiras só de robôs chegam ao fim, e ninguém fica devendo escondido
    let livres = 0; for (const rodadas of [20, 0]) for (let k = 1; k <= 6; k++) { let e = M.criaPartida({ semente: k, rodadas, jogadores: [0, 1, 2, 3].map(i => ({ id: 'r' + i, nome: 'R' + i, bot: i % 3 })) }), n = 0; for (; e.fase !== 'fim' && n < 9000; n++) { const r = M.aplica(e, decide(e, M.quemAge(e)[0])); assert.ok(r.ok, r.erro); livres += r.eventos.some(v => v.t === 'falencia') && !r.eventos.some(v => v.t === 'leilao'); e = r.estado; assert.ok(e.jogadores.every(x => x.dinheiro >= 0)); } assert.equal(e.fase, 'fim'); }
    assert.ok(livres > 0);
  },
  'Metro Quadrado: o dinheiro da Prefeitura sobe a cada volta completa, até o teto': async () => {
    const R = '../docs/metro/regras/', M = await import(R + 'motor.js'), { REGRAS: { repasse: P }, CASAS } = await import(R + 'dados.js');
    let s = M.criaPartida({ semente: 5, rodadas: 20, poderes: false, jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'b', nome: 'Beto' }] }); s.sorteio = null; s.vez = 'a'; const ana = () => s.jogadores.find(j => j.id === 'a'), recebidos = [];
    for (let n = 0; n < 8; n++) { // voa de trás da Prefeitura para a Notícia ou, na última, para a própria Prefeitura
      s.fase = 'voo'; ana().pos = 27; ana().dinheiro = 5000; const r = M.aplica(s, { t: 'voar', j: 'a', casa: n === 7 ? 0 : 9 }); assert.ok(r.ok, r.erro); s = r.estado; const v = r.eventos.find(x => x.t === 'repasse'); assert.equal(v.volta, n + 1); recebidos.push(v.valor); s.fila = []; s.escolha = null;
    }
    assert.deepEqual(recebidos, [500, 600, 700, 800, 900, 1000, 1000, 1100]); assert.equal(ana().voltas, 8); assert.equal(s.jogadores.find(j => j.id === 'b').voltas, 0); assert.equal(M.valorRepasse(s, 'b', false), P.base);
  },
});
