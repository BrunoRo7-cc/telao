const roda = require('./lib/teste'), assert = require('assert'); const { espera, ate } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const { mede, tijolada } = require('./medir-rede');
const manda = (p, m) => p.evaluate(m => { const T = window.__telao.T; T.toHost(m); }, m);
const texto = (p, q) => p.evaluate(q => (document.querySelector(q) || {}).textContent || '', q);
const placar = (p, g) => p.evaluate(g => window.__placar._test.D.r.filter(x => x.g === g), g);
async function guardou(g, jogo, gente) {
  for (const p of g) { await ate(async () => (await placar(p, jogo)).length === 1, 15000, 'placar de ' + jogo + ' em ' + p.nome); const [r] = await placar(p, jogo); assert.equal(r.p.length, gente); assert(r.p.every(a => /^[a-z0-9]{16}$/.test(a[0])), 'sem código público'); }
  const ids = await Promise.all(g.map(async p => JSON.stringify(await placar(p, jogo)))); assert(ids.every(x => x === ids[0]), 'placares diferentes'); return JSON.parse(ids[0])[0];
}
const trio = (b, r) => b.sala(['Ana', 'Beto', 'Caio'], { rede: r });

roda('jogos', {
  'Rabisco: desenho chega, palpite pontua e o resultado é guardado': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r); await manda(g[1], { t: 'g-settings', cats: ['Animais'], rounds: 1, time: 30 }); await manda(g[1], { t: 'g-start' });
    for (let vez = 0; vez < 3; vez++) {
      const d = await ate(async () => { for (const p of g) if (await p.evaluate(() => !!document.querySelector('#gOverlay .row .main') && /Escolha/.test(document.getElementById('gOverlay').textContent))) return p; }, 20000, 'vez de desenhar ' + vez);
      const palavra = await texto(d, '#gOverlay .row .main'); await d.click('#gOverlay .row .main'); const outros = g.filter(p => p !== d);
      await d.waitForSelector('#gTools:not(.hidden)', { timeout: 15000 }); const cx = await d.locator('#gCanvas').boundingBox(); await d.mouse.move(cx.x + 60, cx.y + 60); await d.mouse.down(); for (let i = 1; i <= 30; i++) await d.mouse.move(cx.x + 60 + i * 9, cx.y + 60 + (i % 5) * 20); await d.mouse.up();
      const cor = p => p.evaluate(() => { const c = document.getElementById('gCanvas'), a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < a.length; i += 16) if (a[i] > 180) n++; return n; });
      const alvo = await cor(d); assert(alvo > 200, 'nada desenhado'); for (const p of outros) await ate(async () => Math.abs(await cor(p) - alvo) < alvo * .02, 12000, 'desenho igual em ' + p.nome);
      for (const p of outros) await p.evaluate(t => { document.getElementById('chatIn').value = t; document.getElementById('chatf').requestSubmit(); }, palavra);
    }
    const x = await guardou(g, 'rabisco', 3); assert(x.p.every(a => a[2] > 0));
  },
  'Stop: respostas de todos chegam e o resultado é guardado': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r); await manda(g[2], { t: 's-settings', cats: ['Nome', 'Animal', 'Cor'], rounds: 1, time: 60 }); await manda(g[2], { t: 's-start' });
    for (const [k, p] of g.entries()) { await p.waitForSelector('.sform input', { timeout: 15000 }); await ate(() => p.evaluate(() => !document.querySelector('.sroll')), 12000, 'roleta'); const L = await texto(p, '#sLetter'); for (const [i, inp] of (await p.locator('.sform input').all()).entries()) if (k < 2 || i < 2) await inp.fill(L + 'abc' + (i === 0 ? '' : p.nome)); }
    await g[1].click('.stopbig'); await ate(() => g[0].evaluate(() => /Conferindo/.test(document.getElementById('sBody').textContent) && !document.querySelector('.sform')), 15000, 'conferência');
    await manda(g[0], { t: 's-nav', to: 'result' }); await manda(g[0], { t: 's-nav', to: 'next' });
    const x = await guardou(g, 'stop', 3), pts = Object.fromEntries(x.p.map(a => [a[1], a[2]])); assert.deepEqual(pts, { Ana: 25, Beto: 25, Caio: 15 }); assert.deepEqual(x.p.map(a => a[3]), [1, 1, 3]);
  },
  'Cartada: partida inteira em rede ruim': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r); await manda(g[0], { t: 'k-start' }); await ate(() => g[0].evaluate(() => window.__cards._C.phase === 'play'), 5000, 'começar');
    // mãos curtas, para a partida acabar logo; daí em diante cada um joga pela própria tela
    await g[0].evaluate(() => { const C = window.__cards._C; for (const id of C.order) C.hands[id] = C.hands[id].slice(0, 3); window.__cards._send(); });
    const joga = async p => p.evaluate(() => { const ok = document.querySelector('.khand .kc.ok'), pick = document.querySelector('.kpick .kcbtn'), call = document.querySelector('.kcall:not(:disabled)'), deck = document.querySelector('.deck.can'); if (pick) pick.click(); else if (ok) { if (call) call.click(); ok.click(); } else if (deck) deck.click(); });
    await ate(async () => { for (const p of g) await joga(p); await espera(150); return g[0].evaluate(() => window.__cards._C.phase === 'over'); }, 70000, 'alguém bater');
    const x = await guardou(g, 'cartada', 3); assert.equal(x.p.filter(a => a[3] === 1).length, 1);
  },
  'Poker: fichas batem, encerrar devolve a aposta e o resultado é guardado': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r); await manda(g[0], { t: 'pk-start' }); await ate(() => g[0].evaluate(() => window.__poker._P.phase === 'hand'), 5000, 'começar');
    const age = p => p.evaluate(() => { const x = [...document.querySelectorAll('.pkacts button')].find(b => /^(Passar|Pagar)/.test(b.textContent)); if (x) x.click(); });
    await ate(async () => { for (const p of g) await age(p); return g[0].evaluate(() => window.__poker._P.phase === 'showdown'); }, 40000, 'fim da mão');
    await manda(g[0], { t: 'pk-next' }); await ate(() => g[0].evaluate(() => window.__poker._P.handNo === 2 && window.__poker._P.phase === 'hand'), 5000, 'segunda mão'); await manda(g[0], { t: 'pk-end' });
    const x = await guardou(g, 'poker', 3); assert.equal(x.p.reduce((a, b) => a + b[2], 0), 0, 'fichas sumiram: ' + JSON.stringify(x.p));
  },
  'Pavio Curto: sem travas em rede ruim, soldado responde na hora e o resultado é guardado': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r); await manda(g[0], { t: 'b-start' }); await ate(() => g[1].evaluate(() => { const S = window.__pavio._test.S; return S && S.phase === 'play'; }), 15000, 'começar');
    await g[0].evaluate(() => { window.__iv = setInterval(() => window.__pavio._test.S.players.forEach(p => { p.inv = 5; }), 200); });
    // aperta uma tecla que dá em algum lugar: na tela da pessoa o soldado precisa andar com a rede parada, ou seja, sem esperar resposta, e quem comanda precisa ver o mesmo
    const p = g[1], onde = () => p.evaluate(() => { const t = window.__pavio._test, k = t.ROSTER.findIndex(r => r.pid === t.meId()); return [k, t.S.players[k].x, t.S.players[k].y]; });
    await espera(900); const [k, x0, y0] = await onde(), tecla = x0 < 7 ? 'ArrowRight' : 'ArrowLeft';
    r.muda({ ...PERFIS.ruim, caiu: true });
    const ms = await p.evaluate(async ([k, x0, tecla]) => { const t0 = performance.now(); dispatchEvent(new KeyboardEvent('keydown', { code: tecla })); while (performance.now() - t0 < 2000) { await new Promise(requestAnimationFrame); if (Math.abs(window.__pavio._test.S.players[k].x - x0) > .05) break; } return performance.now() - t0; }, [k, x0, tecla]);
    r.muda(PERFIS.ruim); console.log('soldado andou em ' + Math.round(ms) + ' ms, com a rede parada'); assert(ms < 600, 'o soldado só anda com a resposta da rede'); await espera(900); await p.evaluate(c => dispatchEvent(new KeyboardEvent('keyup', { code: c })), tecla); await espera(900);
    const la = await g[0].evaluate(k => { const q = window.__pavio._test.S.players[k]; return [q.x, q.y]; }, k), [, x1, y1] = await onde(); assert(Math.abs(la[0] - x1) + Math.abs(la[1] - y1) < .3, 'posições diferentes: ' + la + ' e ' + [x1, y1]); assert(Math.abs(x1 - x0) > .9);
    await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))); await ate(() => g[0].evaluate(k => window.__pavio._test.S.bombs.some(b => b.owner === k), k), 2000, 'bomba do convidado');
    const m = await mede(g, 'pavio', 12); console.log(JSON.stringify(m)); for (const x of m) { assert(x.atraso95 < 450, 'cena atrasada'); assert(x.travadas200 <= 6, x.travadas200 + ' travadas'); }
    // artilharia: quem caiu joga granada (isto derrubava o relógio do jogo) e a partida chega ao fim
    await g[0].evaluate(() => { clearInterval(window.__iv); const S = window.__pavio._test.S; S.players.forEach(q => { q.inv = 0; }); S.players[1].alive = false; S.players[1].deadT = 2; S.players[1].art = { i: 4, cd: 0, goal: null }; const I = window.__pavio._test.INP[1]; I.fire = true; S.players[1].human = true; });
    await ate(() => g[0].evaluate(() => window.__pavio._test.S.players[1].art.cd > 3), 3000, 'granada');
    for (let i = 0; i < 3; i++) { await g[0].evaluate(() => { const t = window.__pavio._test, S = t.S, v = t.ROSTER.findIndex(r => r.pid === t.meId()); S.phase = 'play'; S.players.forEach((q, j) => { q.alive = j === v; q.inv = j === v ? 9 : 0; }); }); await ate(() => g[0].evaluate(() => ['round', 'match'].includes(window.__pavio._test.S.phase)), 6000, 'fim da rodada'); if (i < 2) { await manda(g[0], { t: 'b-next' }); await espera(100); } }
    const x = await guardou(g, 'pavio', 3); assert.equal(x.p[0][1], 'Ana'); assert.equal(x.p[0][2], 3);
    await manda(g[0], { t: 'b-end' }); await espera(1500); for (const q of g) assert(!await q.evaluate(() => window.__pavio._test.running), 'a partida voltou sozinha em ' + q.nome);
  },
  'Tijolada: raquete de longe rebate o que a pessoa vê, em rede ruim': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r), q = await tijolada(g, 15); console.log(JSON.stringify(q)); for (const x of q) { assert(x.salto99 < 40, 'bola pulando'); assert(x.paradaMax < 1000, 'cena parada'); }
    const c = await g[0].evaluate(() => { const H = window.__tijolo._test.H; return { ...window.__q, grade: Array.from(H.grid).join() }; }); assert(c.bateu >= 8, 'poucas rebatidas: ' + c.bateu); assert(c.caiu <= c.bateu * .25, c.caiu + ' bolas perdidas em ' + c.bateu + ' rebatidas');
    await g[0].evaluate(() => { const iv = setInterval(() => { const H = window.__tijolo._test.H; if (!H || H.phase === 'over') return clearInterval(iv); H.phase = 'play'; H.lives = 1; H.balls.forEach(b => { b.st = 0; b.hold = 0; b.y = 2000; b.vy = 1; }); }, 50); });
    const x = await guardou(g, 'tijolada', 3); assert(x.x >= 1);
  },
  'versão antiga e nova na mesma sala: os jogos de ação funcionam': async b => {
    const g = await trio(b, b.rede(PERFIS.comum)); await g[0].evaluate(() => { window.__velho = 1; });
    // faz de conta que o canal rápido não existe para uma pessoa, como na versão 1.18
    await g[1].evaluate(() => { window.__telao.RT.send = () => false; }); await g[0].evaluate(() => { const T = window.__telao.T, f = window.__telao.RT.send; let n = 0; window.__telao.RT.send = (dc, t) => dc && (n++ % 2) ? f(dc, t) : false; });
    await manda(g[0], { t: 'b-start' }); for (const p of g) await ate(() => p.evaluate(() => { const S = window.__pavio._test.S; return S && S.phase === 'play' && S.time > 1; }), 15000, 'Pavio em ' + p.nome);
    await espera(500); const k = await g[1].evaluate(() => { const t = window.__pavio._test; dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); return t.ROSTER.findIndex(r => r.pid === t.meId()); }); await ate(() => g[0].evaluate(k => window.__pavio._test.S.bombs.some(b => b.owner === k), k), 2000, 'bomba pelo canal antigo');
  },
  'placar: quem chega depois recebe as partidas da turma, e só as dela': async b => {
    const g = await b.sala(['Ana', 'Beto']); const [a, c] = g; const eu = p => p.evaluate(() => localStorage.getItem('telao-pub')); const [ka, kc] = [await eu(a), await eu(c)], t = Date.now() - 1000;
    await a.evaluate(([ka, kc, t]) => { const J = window.__placar._test.junta; J([{ id: 'partida01', g: 'stop', ts: t, p: [[ka, 'Ana', 50, 1], [kc, 'Beto', 30, 2]] }, { id: 'partida02', g: 'poker', ts: t, p: [[ka, 'Ana', 900, 1], ['z'.repeat(16), 'Estranho', -900, 2]] }, { id: 'falsa', g: 'stop', ts: t, p: [] }, { id: 'partida03', g: 'nada', ts: t, p: [[ka, 'Ana', 1, 1]] }]); }, [ka, kc, t]);
    assert.equal((await a.evaluate(() => window.__placar._test.D.r)).length, 2, 'aceitou resultado malformado');
    const n = await b.pessoa('Duda'); await n.fill('#joinCode', g.codigo); await n.click('#join'); await ate(async () => (await n.evaluate(() => window.__placar._test.D.r)).length === 1, 15000, 'Duda receber'); assert.equal((await n.evaluate(() => window.__placar._test.D.r))[0].id, 'partida01');
    // o contrário também: quem chega leva para a sala o que ela não tem
    await n.evaluate(([ka, kc, t]) => { window.__placar._test.junta([{ id: 'partida04', g: 'rabisco', ts: t, p: [[kc, 'Beto', 300, 1], [ka, 'Ana', 200, 2]] }]); }, [ka, kc, t]); await n.click('#leave'); await n.waitForSelector('#lastGo:visible'); await n.click('#lastGo');
    for (const p of g) await ate(async () => (await p.evaluate(() => window.__placar._test.D.r)).some(x => x.id === 'partida04'), 15000, 'sala aprender em ' + p.nome);
    const geral = await a.evaluate(() => window.__placar._test.tabela('geral', false).map(o => [o.name, o.pts, o.vit])); assert.deepEqual(geral.sort(), [['Ana', 6, 2], ['Beto', 3, 1], ['Estranho', 0, 0]]);
    await c.click('#gameBtn'); await c.click('#rkBtn'); assert.equal(await c.locator('.rktab tr').count(), 3); await c.click('.rkz'); await c.click('.rkz'); assert.equal((await c.evaluate(() => window.__placar._test.D.r)).length, 0); await c.reload(); assert.equal((await c.evaluate(() => window.__placar._test.D.r)).length, 0);
  }
});
