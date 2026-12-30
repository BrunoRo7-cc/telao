// Quem começa: nos jogos com dados, os dados decidem; nos outros, um sorteio que todo mundo vê.
const assert = require('node:assert/strict'), path = require('node:path'), { pathToFileURL } = require('node:url');
const roda = require('./lib/teste'), { ate } = require('./lib/sala');
const manda = (p, m) => p.evaluate(m => { window.__telao.T.toHost(m); }, m);
const doc = p => import(pathToFileURL(path.join(__dirname, '..', 'docs', p)).href);
const JOGOS = { // começo e como ler, em quem comanda, os nomes na ordem certa
  gameView: ['g-start', () => { const G = window.__game._G; return G.phase === 'choose' && G.order.map(i => G.names[i]); }],
  cardView: ['k-start', () => { const C = window.__cards._C; return C.phase === 'play' && C.cur === 0 && C.order.map(i => C.names[i]); }],
  pokerView: ['pk-start', () => { const P = window.__poker._P; return P.phase === 'hand' && P.dealer === 0 && P.order.map(i => P.names[i]); }],
  quizView: ['qz-start', () => { const H = window.__quiz._test.H; return H && H.turn === 0 && H.seats.map(s => s.name); }],
  buracoView: ['bq-start', () => { const P = window.__buraco._test.P, t = P && P.S.times.map(x => x.nome); return P && [...t.slice(P.S.vez), ...t.slice(0, P.S.vez)]; }],
};

async function sorteia(b, v) {
  const [comeca, le] = JOGOS[v], g = await b.sala(['Ana', 'Beto', 'Caio']), a = g[0], dito = [];
  for (const p of g) await p.evaluate(v => { window.__visto = null; new MutationObserver(() => { const l = [...document.querySelectorAll('#' + v + ' .sorteio.saiu li span')].map(x => x.textContent); if (l.length && !window.__visto) window.__visto = l; }).observe(document.getElementById(v), { subtree: true, childList: true, attributes: true }); }, v);
  await manda(a, { t: comeca }); for (const p of g) dito.push(await ate(() => p.evaluate(() => window.__visto), 20000, 'sorteio em ' + p.nome));
  const certo = await ate(() => a.evaluate(le), 5000, 'ordem de quem comanda'); assert(certo.length >= 3); for (const l of dito) assert.deepEqual(l, certo);
  if (process.env.FOTOS) await a.screenshot({ path: process.env.FOTOS + '/sorteio-' + v + '.png' });
  await ate(() => a.evaluate(() => !document.querySelector('.sorteio')), 6000, 'quadro sair');
}
roda('ordem', {
  'quem começa: Metro Quadrado decide nos dados, desempata e não favorece quem abriu': async () => {
    const m = await doc('metro/regras/motor.js'), { decide } = await doc('metro/regras/bots.js'), { REGRAS } = await doc('metro/regras/dados.js'), conta = {}; let empates = 0;
    for (let k = 0; k < 1200; k++) {
      let s = m.criaPartida({ semente: k, jogadores: [1, 2, 3, 4].map(i => ({ id: 'p' + i, bot: 1 })) }); const tiros = {};
      assert(!m.aplica(s, { t: 'rolar', j: 'p1' }).ok, 'andou antes da ordem'); assert(!m.aplica(s, { t: 'sortear', j: 'p2' }).ok, 'rolou fora da vez');
      while (s.fase === 'ordem') { const r = m.aplica(s, decide(s, s.vez)); assert(r.ok, r.erro); s = r.estado; for (const e of r.eventos) { if (e.t === 'dados') (tiros[e.j] ||= []).push(e.a + e.b); if (e.t === 'empate') empates++; } }
      const o = s.jogadores.map(j => tiros[j.id]); for (let i = 0; i < 3; i++) { assert(o[i][0] >= o[i + 1][0], 'soma menor na frente'); assert.notDeepEqual(o[i], o[i + 1], 'ficou empatado'); }
      assert.deepEqual(s.jogadores.map(j => j.dinheiro), [0, 1, 2, 3].map(i => REGRAS.inicio + i * REGRAS.compensa)); assert.equal(s.vez, s.jogadores[0].id); conta[s.vez] = (conta[s.vez] || 0) + 1;
    }
    assert(empates > 100); for (const i of [1, 2, 3, 4]) assert(conta['p' + i] > 220, 'p' + i + ' começou só ' + conta['p' + i] + ' de 1200');
  },
  'quem começa: no Metro Quadrado em grupo cada pessoa continua dona da sua peça depois dos dados': async () => {
    const motor = await doc('metro/regras/motor.js'), { decide } = await doc('metro/regras/bots.js'), dados = await doc('metro/regras/dados.js'), { Sala } = await doc('metro/app/rede.js');
    let trocou = 0;
    for (let k = 1; k <= 25; k++) {
      const s = {}, ids = ['a', 'b', 'c'], gente = ids.map(id => ({ id, k: 'k' + id, name: 'N' + id })); let n = k * 7919;
      for (const id of ids) s[id] = new Sala({ dados, motor, decide, mostra() {}, exibido: () => new Promise(() => {}), nao: e => assert.fail(e), sorte: () => (n = Math.imul(n, 48271) >>> 0),
        manda: m => { if (m.k !== 'para') return; const c = structuredClone(m.m); if (m.p === '*') ids.filter(x => x !== id).forEach(x => s[x].recado(id, c)); else s[m.p === 'lider' ? 'a' : m.p].recado(id, c); } });
      s.a.gente = gente.map(p => ({ id: p.id, k: p.k, nome: p.name })); for (const id of ids) { s[id].eu = id; s[id].lider = 'a'; s[id].gente = s.a.gente; }
      s.a.cena = { s: 0, modo: 'mesa', partida: '', n: 0, mesa: s.a.mesaNova(), estado: null, donos: null }; s.a.arruma(); for (const id of ids) if (s[id].cena == null) s[id].recado('a', { t: 'cena', c: s.a.leve(s.a.cena) }); s.a.pede({ t: 'comecar' });
      const peca = id => { const c = s[id].cena, l = s[id].lugarDe(id); return c.estado.jogadores.find(j => j.id === l).peao; }, antes = ids.map(peca), lugares = s.a.cena.estado.jogadores.map(j => j.id).join();
      for (let v = 0; s.a.cena.estado.fase === 'ordem' && v < 60; v++) { const c = s.a.cena, vez = c.estado.vez, d = ids.find(id => s[id].lugarDe(id) === vez), a = { t: 'sortear', j: vez }; if (d) s[d].pede({ t: 'acao', partida: c.partida, n: c.n, a }); else s.a.aplica(a); }
      assert.equal(s.a.cena.estado.fase, 'rolar'); assert.deepEqual(ids.map(peca), antes, 'peça trocou de dono'); s.a.cena.estado.jogadores.forEach((j, i) => { const d = s.a.cena.donos[i]; if (d) assert.equal(j.nome, d.nome); });
      if (s.a.cena.estado.jogadores.map(j => j.id).join() !== lugares) trocou++;
    }
    assert(trocou > 15, 'a ordem quase nunca muda');
  },
  'quem começa: Lendalua decide na pedra e só quem empatou joga de novo': async () => {
    const FD = (await doc('lendalua/app/nucleo.js')).default, conta = [0, 0, 0, 0]; let empates = 0;
    for (let k = 0; k < 1200; k++) {
      let fim, pedidos = 0; const tiros = [[], [], [], []], ui = new Proxy({}, { get: (_, q) => async (...a) => { if (q === 'dado') tiros[a[0].id].push(a[3]); if (q === 'escolha') { pedidos++; assert.equal(a[0].ia, false); return 0; } if (q === 'ordem') { fim = a; throw new Error('parou'); } } });
      const J = new FD.Jogo({ turnos: 5, jogadores: ['curupira', 'tanuki', 'mula', 'kitsune'].map((tipo, i) => ({ tipo, ia: i > 1, nivel: 1 })) }, ui); await J.joga().catch(e => { if (e.message !== 'parou') throw e; });
      const [o, t] = fim; assert.equal(new Set(o).size, 4); assert.equal(pedidos, tiros[0].length + tiros[1].length); conta[o[0].id]++; if (t.some(x => x.length > 1)) empates++;
      for (let i = 0; i < 3; i++) { assert(t[i][0] >= t[i + 1][0]); assert.notDeepEqual(t[i], t[i + 1]); } for (const x of t) if (x.length > 1) assert(t.filter(y => y[0] === x[0]).length > 1, 'jogou de novo sem empate');
    }
    assert(empates > 100); assert(conta.every(x => x > 220), conta.join());
  },
  'quem começa: no Rabisco o sorteio aparece igual para todos': async b => sorteia(b, 'gameView'),
  'quem começa: na Cartada o sorteio aparece igual para todos': async b => sorteia(b, 'cardView'),
  'quem começa: no Poker o sorteio aparece igual para todos': async b => sorteia(b, 'pokerView'),
  'quem começa: no Tá Sabendo? o sorteio aparece igual para todos': async b => sorteia(b, 'quizView'),
  'quem começa: na Buraqueira o sorteio aparece igual para todos': async b => sorteia(b, 'buracoView'),
  'quem começa: na Cartada a mão seguinte começa pelo próximo da mesa': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio']), a = g[0]; await manda(a, { t: 'k-start' }); const le = JOGOS.cardView[1], um = await ate(() => a.evaluate(le), 5000, 'primeira mão');
    await a.evaluate(() => { const C = window.__cards._C; C.phase = 'roundover'; C.winner = C.order[0]; window.__cards._send(); }); await manda(a, { t: 'k-next' }); const dois = await ate(() => a.evaluate(le), 5000, 'segunda mão'); assert.deepEqual(dois, [um[1], um[2], um[0]]);
  },
});
