// Mede os jogos em tempo real numa rede ruim simulada: node medir-rede.js [pavio|tijolada] [perfil] [pessoas] [segundos]
const { Bancada, espera, ate } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const pct = (a, q) => a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))] : NaN;

// quanto a cena do convidado está atrás da cena de quem comanda, e quanto tempo ela fica congelada
async function mede(g, jogo, seg) {
  const host = g[0], ini = Date.now();
  for (const p of g) await p.evaluate(jogo => {
    const L = window.__m = []; const H = jogo === 'pavio' ? window.__pavio._test : window.__tijolo._test;
    window.__mt = setInterval(() => { const S = jogo === 'pavio' ? H.S : H.scene(); if (S) L.push([Date.now(), jogo === 'pavio' ? S.time : (S.tm ?? S.lt ?? 0), S.phase]); }, 8);
  }, jogo);
  await espera(seg * 1000);
  const tudo = await Promise.all(g.map(p => p.evaluate(() => { clearInterval(window.__mt); return window.__m; })));
  const h = tudo[0].filter(x => x[2] === 'play'), out = [];
  for (let k = 1; k < g.length; k++) {
    const c = tudo[k].filter(x => x[2] === 'play'), atras = [], paradas = []; let j = 0, ult = null;
    for (const [t, tm] of c) {
      if (ult === null || tm !== ult.tm) { if (ult) paradas.push(t - ult.t); ult = { t, tm }; }
      while (j < h.length - 1 && h[j + 1][0] <= t) j++; if (h[j] && Math.abs(h[j][0] - t) < 40 && tm > 0) atras.push((h[j][1] - tm) * 1000);
    }
    out.push({ pessoa: g[k].nome, atrasoMeio: Math.round(pct(atras, .5)), atraso95: Math.round(pct(atras, .95)), atrasoMax: Math.round(pct(atras, 1)), parada95: pct(paradas, .95), paradaMax: pct(paradas, 1), travadas200: paradas.filter(x => x > 200).length });
  }
  return out;
}
// cada convidado segue, com a raquete, a bola que VÊ na própria tela (como uma pessoa faria); conta quantas ele rebate de verdade
async function tijolada(g, seg) {
  await g[0].evaluate(() => window.__telao.T.toHost({ t: 'tj-start' }));
  for (const p of g.slice(1)) await p.click('.ginv .main', { timeout: 20000, force: true });
  await ate(() => g[0].evaluate(n => { const H = window.__tijolo._test.H; return H && H.seats.length === n && H.phase === 'play'; }, g.length), 25000, 'Tijolada começar');
  for (const p of g) await p.evaluate(() => {
    const t = window.__tijolo._test, L = window.__m = { saltos: [], paradas: [] }; let ult = new Map(), cena = '', quando = performance.now(), fogo = 0;
    const passo = () => {
      requestAnimationFrame(passo); const S = t.scene(); if (!S || S.phase !== 'play') return; const now = performance.now(), eu = S.seats.find(s => s.id === t.mySeat()); if (!eu) return;
      const soltas = S.balls.filter(b => !b.st), novo = new Map(); let mexeu = false;
      for (const b of soltas) { const x = b.x + (b.ox || 0), y = b.y + (b.oy || 0), o = ult.get(b.id); novo.set(b.id, [x, y, now]); if (o) { const d = Math.hypot(x - o[0], y - o[1]), v = S.spN || 420; if (d > .5) mexeu = true; L.saltos.push(Math.max(0, d - v * (now - o[2]) / 1000 * 1.05)); } }
      if (mexeu) { L.paradas.push(now - quando); quando = now; } ult = novo;
      const minha = S.balls.filter(b => !b.st && b.vy > 0 && b.y > 300).sort((a, b) => b.y - a.y)[0]; const cv = document.querySelector('.tjcv').getBoundingClientRect();
      if (minha) { const e = new PointerEvent('pointermove', { clientX: cv.left + (minha.x + 18) / (S.W + 36) * cv.width, clientY: cv.top + 20, bubbles: true }); dispatchEvent(e); }
      if (now - fogo > 700) { fogo = now; dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); }
    }; passo();
  });
  // quem comanda só observa: a raquete dele sai do caminho, e a vida não acaba
  await g[0].evaluate(() => { const H = window.__tijolo._test.H; window.__q = { bateu: 0, caiu: 0 }; setInterval(() => { H.lives = 50; H.fallT = 40; H.seats[0].stun = 9; }, 50); const ev = H.ev, p = ev.push; ev.push = function (...a) { for (const e of a) { if (e[0] === 'pad') __q.bateu++; if (e[0] === 'drop') __q.caiu++; } return p.apply(this, a); }; });
  await espera(seg * 1000);
  const q = await g[0].evaluate(() => window.__q); console.log('rebatidas', q.bateu, 'bolas perdidas', q.caiu);
  return Promise.all(g.slice(1).map(async p => { const m = await p.evaluate(() => window.__m); return { pessoa: p.nome, salto95: +pct(m.saltos, .95).toFixed(1), salto99: +pct(m.saltos, .99).toFixed(1), saltoMax: Math.round(pct(m.saltos, 1)), paradaMax: Math.round(pct(m.paradas, 1)) }; }));
}
module.exports = { mede, tijolada };
if (require.main === module) (async () => {
  const [jogo = 'pavio', perfil = 'ruim', n = '4', seg = '20'] = process.argv.slice(2);
  const b = await Bancada.abre(), r = b.rede(PERFIS.boa);
  try {
    const g = await b.sala(['Ana', 'Beto', 'Caio', 'Duda', 'Eli', 'Fabi', 'Gil', 'Hugo'].slice(0, +n), { rede: r });
    r.muda(PERFIS[perfil]); await espera(3000);
    if (jogo === 'pavio') {
      await g[0].evaluate(() => { window.__telao.T.toHost({ t: 'b-start' }); });
      await ate(() => g[1].evaluate(() => window.__pavio._test.S && window.__pavio._test.S.phase === 'play'), 15000, 'Pavio começar');
      await g[0].evaluate(() => { const S = window.__pavio._test.S; setInterval(() => S.players.forEach(p => { p.inv = 5; }), 500); });
      console.log('Pavio Curto, rede ' + perfil + ', ' + n + ' pessoas'); console.table(await mede(g, 'pavio', +seg));
    } else {
      console.log('Tijolada, rede ' + perfil + ', ' + n + ' pessoas'); console.table(await tijolada(g, +seg));
    }
    console.log(r.cont, (await Promise.all(g.map(p => p.erros))).flat().slice(0, 5));
  } finally { await b.fecha(); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
