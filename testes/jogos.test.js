const roda = require('./lib/teste'), assert = require('assert'); const { espera, ate } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const { mede, tijolada } = require('./medir-rede');
const manda = (p, m) => p.evaluate(m => { const T = window.__telao.T; T.toHost(m); }, m);
const texto = (p, q) => p.evaluate(q => (document.querySelector(q) || {}).textContent || '', q);
const msgsDe = p => texto(p, '#msgs'), foto = (p, n) => process.env.FOTOS ? p.screenshot({ path: process.env.FOTOS + '/' + n + '.png' }) : 0;
const placar = (p, g) => p.evaluate(g => window.__placar._test.D.r.filter(x => x.g === g), g);
async function guardou(g, jogo, gente) {
  for (const p of g) { await ate(async () => (await placar(p, jogo)).length === 1, 15000, 'placar de ' + jogo + ' em ' + p.nome); const [r] = await placar(p, jogo); assert.equal(r.p.length, gente); assert(r.p.every(a => /^[a-z0-9]{16}$/.test(a[0])), 'sem código público'); }
  const ids = await Promise.all(g.map(async p => JSON.stringify(await placar(p, jogo)))); assert(ids.every(x => x === ids[0]), 'placares diferentes'); return JSON.parse(ids[0])[0];
}
const trio = (b, r) => b.sala(['Ana', 'Beto', 'Caio'], { rede: r });

const SEGUE = {
  pavio: { comeca: { t: 'b-start' }, poe: p => p.evaluate(() => { const t = window.__pavio._test; t.wins[t.ROSTER.findIndex(r => r.name === 'Caio')] = 2; }), le: p => p.evaluate(() => { const t = window.__pavio._test; return t.running && t.S ? { v: t.wins[t.ROSTER.findIndex(r => r.name === 'Caio')], n: t.ROSTER.filter(r => r.pid).length } : null; }) },
  tijolada: { comeca: { t: 'tj-start' }, entra: 1, poe: p => p.evaluate(() => { const H = window.__tijolo._test.H; H.seats.find(s => s.name === 'Caio').score = 777; H.lvl = 2; H.lives = 4; }), le: p => p.evaluate(() => { const S = window.__tijolo._test.H || window.__tijolo._test.C; const s = S && S.seats.find(s => s.name === 'Caio'); return s ? { v: s.score, n: S.seats.length, f: S.lvl } : null; }) },
  quiz: { comeca: { t: 'qz-start' }, poe: p => p.evaluate(() => { const H = window.__quiz._test.H, s = H.seats.find(s => s.name === 'Caio'); s.m = ['geo', 'his']; s.l = 2; H.dirty = true; }), le: p => p.evaluate(() => { const C = window.__quiz._test.C, s = C && C.s.find(s => s.n === 'Caio'); return s ? { v: s.m.length * 10 + s.l, n: C.s.length } : null; }) },
  buraco: { comeca: { t: 'bq-start' }, espera: 9500, poe: async () => {}, le: p => p.evaluate(() => { const P = window.__buraco._test.P; return P ? { v: P.S.nv >= 0 ? 1 : 0, n: P.seats.filter(s => !s.b && !s.f).length } : null; }) } };
async function segueSemChefe(b, nome) {
  const j = SEGUE[nome], g = await trio(b), [a, c, d] = g; await manda(a, j.comeca); if (!j.entra) await ate(() => j.le(a), 20000, nome + ' começar'); else await espera(600); if (j.entra) for (const p of [c, d]) await manda(p, { t: 'gjoin' });
  await ate(async () => { for (const p of g) if ((await j.le(p) || {}).n !== 3) return false; return true; }, 20000, nome + ' com três'); await j.poe(a);
  const antes = await ate(async () => { const x = await j.le(a), y = await j.le(d); return y && y.v && x.v === y.v && y; }, 8000, nome + ' pontos na tela');
  if (nome === 'quiz') { await a.evaluate(() => { window.__telao.T.bye = () => {}; }); await a.close(); } else await a.click('#leave'); // o quiz também prova a queda sem aviso
  await ate(async () => { for (const p of [c, d]) if (!/continua, com os pontos/.test(await msgsDe(p))) return false; return true; }, 90000, nome + ' continuar');
  const fim = await ate(async () => { const x = await j.le(c), y = await j.le(d); return x && y && x.n === 2 && y.n === 2 && x.v === y.v && y; }, 15000, nome + ' com dois'); if (nome !== 'quiz') assert.equal(fim.v, antes.v, nome); else assert(fim.v >= 20, 'medalhas sumiram: ' + fim.v); if (antes.f) assert.equal(fim.f, antes.f);
  if (nome === 'buraco') { const nv = p => p.evaluate(() => window.__buraco._test.P.S.nv), n0 = await nv(c); await ate(async () => await nv(c) > n0 && await nv(c) === await nv(d), 70000, 'a vez seguinte'); const v = Math.min(await nv(c), await nv(d)), h = p => p.evaluate(v => window.__buraco._test.hist[v], v); assert.equal(await h(c), await h(d), 'partidas diferentes'); }
  console.log(nome + ' continuou');
}

roda('jogos', {
  'Rabisco: desenho chega, palpite pontua e o resultado é guardado': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r); await manda(g[1], { t: 'g-settings', cats: ['Animais'], rounds: 1, time: 30 }); await manda(g[1], { t: 'g-start' }); const ditas = [];
    for (let vez = 0; vez < 3; vez++) {
      const d = await ate(async () => { for (const p of g) if (await p.evaluate(() => !!document.querySelector('#gOverlay .row .main') && /Escolha/.test(document.getElementById('gOverlay').textContent))) return p; }, 20000, 'vez de desenhar ' + vez);
      const palavra = await texto(d, '#gOverlay .row .main'); ditas.push(palavra); await d.click('#gOverlay .row .main'); const outros = g.filter(p => p !== d);
      await d.waitForSelector('#gTools:not(.hidden)', { timeout: 15000 }); const cx = await d.locator('#gCanvas').boundingBox(); await d.mouse.move(cx.x + 60, cx.y + 60); await d.mouse.down(); for (let i = 1; i <= 30; i++) await d.mouse.move(cx.x + 60 + i * 9, cx.y + 60 + (i % 5) * 20); await d.mouse.up();
      const cor = p => p.evaluate(() => { const c = document.getElementById('gCanvas'), a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < a.length; i += 16) if (a[i] > 180) n++; return n; });
      const alvo = await cor(d); assert(alvo > 200, 'nada desenhado'); for (const p of outros) await ate(async () => Math.abs(await cor(p) - alvo) < alvo * .02, 12000, 'desenho igual em ' + p.nome);
      for (const p of outros) await p.evaluate(t => { document.getElementById('chatIn').value = t; document.getElementById('chatf').requestSubmit(); }, palavra);
    }
    const x = await guardou(g, 'rabisco', 3); assert(x.p.every(a => a[2] > 0));
    for (const p of g) { const v = await p.evaluate(() => JSON.parse(localStorage.getItem('telao-rabisco-vistas'))); for (const w of ditas) assert(v.includes(w), p.nome + ' não guardou ' + w); }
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
  'Cartada turbo: sorteio por porcentagem, dupla pela tela, efeito em dobro e partida inteira': async b => {
    const g = await trio(b, b.rede(PERFIS.boa)), [a] = g; await a.evaluate(() => document.querySelector('[data-game=cardView]').click()); await a.locator('.su-sw', { hasText: 'Modo turbo' }).click(); await ate(() => a.evaluate(() => window.__cards._C.settings.turbo), 5000, 'ligar o turbo'); await foto(a, 'turbo-opcoes');
    await manda(a, { t: 'k-start' }); await ate(() => a.evaluate(() => window.__cards._C.phase === 'play'), 5000, 'começar');
    // muitas compras: as especiais ficam perto de 60%, e nenhum id se repete
    const s = await a.evaluate(() => { const C = window.__cards._C, h = C.hands, n = {}, ids = new Set(); let t = 0; for (let k = 0; k < 400; k++) { const id = C.order[C.cur]; C.pending = 10; window.__cards.onHost({ t: 'k-draw' }, id); for (const c of h[id].splice(0)) { n[c.v] = (n[c.v] || 0) + 1; ids.add(c.id); t++; } } return { n, t, ids: ids.size }; });
    assert.equal(s.ids, s.t); for (const [v, p] of Object.entries({ skip: 15, rev: 15, d2: 15, wild: 8, w4: 7 })) assert(Math.abs(s.n[v] / s.t * 100 - p) < 3, v + ' saiu ' + s.n[v] + ' em ' + s.t);
    // arruma a mesa: a vez é de quem, o que tem na mão e o que está na mesa
    const poe = (quem, mao, mesa) => a.evaluate(([quem, mao, mesa]) => { const C = window.__cards._C, f = t => ({ id: C.nid = C.nid + 1, c: t[0], v: t.slice(1) }); C.order.sort((x, y) => C.names[x] < C.names[y] ? -1 : 1); for (const id of C.order) C.hands[id] = ['r1', 'g2', 'b3', 'y4', 'r6'].map(f); C.cur = C.order.findIndex(i => C.names[i] === quem); C.dir = 1; C.pending = 0; C.drew = null; C.called.clear(); C.vuln = null; C.hands[C.order[C.cur]] = mao.map(f); C.discard = [f(mesa)]; C.color = mesa[0]; C.endsAt = Date.now() + 60000; window.__cards._send(); }, [quem, mao, mesa]);
    const ve = () => a.evaluate(() => { const C = window.__cards._C; return { vez: C.names[C.order[C.cur]], dir: C.dir, soma: C.pending, maos: Object.fromEntries(C.order.map(i => [C.names[i], C.hands[i].length])), fase: C.phase, pego: C.vuln ? C.names[C.vuln] : '' }; });
    const dupla = async (p, quem, mao, mesa, bot) => { await poe(quem, mao, mesa); await p.waitForSelector('.khand .kc.ok.duo'); await ate(() => p.evaluate(n => document.querySelectorAll('.khand .kc').length === n, mao.length), 5000, 'mão'); await foto(p, 'turbo-' + mao[0] + '-mao'); await p.locator('.khand .kc.ok.duo').first().click(); await foto(p, 'turbo-' + mao[0] + '-escolha'); await p.locator('.kduo .kcbtn', { hasText: bot }).click(); await ate(async () => (await ve()).maos[quem] !== mao.length || (await ve()).fase !== 'play', 5000, 'jogar'); return ve(); };
    let r = await dupla(g[1], 'Beto', ['r5', 'r5', 'g1', 'b2'], 'r9', 'Jogar as duas'); assert.equal(r.maos.Beto, 2); assert.equal(r.vez, 'Caio'); await espera(900); await foto(g[2], 'turbo-dupla');
    r = await dupla(g[1], 'Beto', ['r5', 'r5', 'g1', 'b2'], 'r9', 'Só uma'); assert.equal(r.maos.Beto, 3);
    r = await dupla(a, 'Ana', ['rskip', 'rskip', 'g1', 'b2'], 'r9', 'Jogar as duas'); assert.equal(r.vez, 'Ana', 'dois bloqueios pulam os outros dois');
    r = await dupla(a, 'Ana', ['rrev', 'rrev', 'g1', 'b2'], 'r9', 'Jogar as duas'); assert.deepEqual([r.vez, r.dir], ['Beto', 1]);
    r = await dupla(a, 'Ana', ['rd2', 'rd2', 'g1', 'b2'], 'r9', 'Jogar as duas'); assert.deepEqual([r.vez, r.soma], ['Beto', 4]);
    // de três cartas para uma: sem avisar pode ser pego; avisando antes, não
    r = await dupla(a, 'Ana', ['r5', 'r5', 'g1'], 'r9', 'Jogar as duas'); assert.equal(r.pego, 'Ana');
    await poe('Ana', ['r5', 'r5', 'g1'], 'r9'); await a.waitForSelector('.kcall:not(:disabled)'); await a.evaluate(() => document.querySelector('.kcall').click()); /* o botão pulsa sem parar, e o click do Playwright espera ele ficar quieto */ await ate(() => a.evaluate(() => window.__cards._C.called.size === 1), 5000, 'avisar'); await a.locator('.khand .kc.ok.duo').first().click(); await a.click('.kduo .kcbtn >> nth=0'); await ate(async () => (await ve()).maos.Ana === 1, 5000, 'dupla'); assert.equal((await ve()).pego, '');
    // pedido torto: curinga e cartas diferentes não fazem dupla
    await poe('Ana', ['w4', 'w4', 'r5', 'r6'].map(x => x === 'w4' ? 'wwild' : x), 'r9'); await a.evaluate(() => { const C = window.__cards._C, i = C.order[C.cur]; window.__cards.onHost({ t: 'k-play', id: C.hands[i][0].id, color: 'r', par: true }, i); }); assert.equal((await ve()).maos.Ana, 3);
    await poe('Ana', ['r5', 'r6', 'g1'], 'r9'); await a.evaluate(() => { const C = window.__cards._C, i = C.order[C.cur]; window.__cards.onHost({ t: 'k-play', id: C.hands[i][0].id, par: true }, i); }); assert.equal((await ve()).maos.Ana, 2);
    // bater com a dupla de +2 no fim: o próximo compra 4 e a mão acaba
    r = await dupla(a, 'Ana', ['rd2', 'rd2'], 'r9', 'Jogar as duas'); assert.deepEqual([r.fase, r.maos.Ana, r.maos.Beto], ['over', 0, 9]);
    const x = await guardou(g, 'cartada', 3); assert.equal(x.p.filter(l => l[3] === 1).length, 1);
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
  'aviso atrasado de antes do começo não apaga a partida: Tijolada e Pavio Curto': async b => {
    const [p] = await b.sala(['Ana']), r = await p.evaluate(() => { const { RT } = window.__telao, sai = RT.out(), entra = RT.inn(), m = () => entra.take(sai.stamp({}, [])); const a = [!!m()]; entra.end(undefined); a.push(!!m()); entra.end(sai.mi); a.push(!!m()); return a; });
    assert.deepEqual(r, [true, true, false], 'primeiro retrato, depois do aviso velho, depois do fim de verdade');
  },
  'Tijolada: raquete de longe rebate o que a pessoa vê, em rede ruim': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r), q = await tijolada(g, 15); console.log(JSON.stringify(q)); for (const x of q) { assert(x.salto99 < 40, 'bola pulando'); assert(x.paradaMax < 1000, 'cena parada'); }
    const c = await g[0].evaluate(() => { const H = window.__tijolo._test.H; return { ...window.__q, grade: Array.from(H.grid).join() }; }); assert(c.bateu >= 8, 'poucas rebatidas: ' + c.bateu); assert(c.caiu <= c.bateu * .25, c.caiu + ' bolas perdidas em ' + c.bateu + ' rebatidas');
    await g[0].evaluate(() => { const iv = setInterval(() => { const H = window.__tijolo._test.H; if (!H || H.phase === 'over') return clearInterval(iv); H.phase = 'play'; H.lives = 1; H.balls.forEach(b => { b.st = 0; b.hold = 0; b.y = 2000; b.vy = 1; }); }, 50); });
    const x = await guardou(g, 'tijolada', 3); assert(x.x >= 1);
  },
  'Tá Sabendo?: roleta gira igual para todos, a certa não vaza, quem cai volta com as medalhas e o resultado é guardado': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r), Q = (p, f, a) => p.evaluate(([f, a]) => new Function('Q', 'a', 'return ' + f)(window.__quiz._test, a), [f, a]);
    await manda(g[1], { t: 'qz-set', goal: 2, time: 15 }); await manda(g[1], { t: 'qz-start' });
    for (const p of [g[0], g[2]]) { await p.waitForSelector('.ginv .main', { timeout: 10000 }); await p.click('.ginv .main'); } await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=quizView]').onclick());
    for (const p of g) assert.equal(await ate(() => Q(p, 'Q.C && Q.C.s.length'), 8000, 'partida em ' + p.nome), 3);
    const fase = f => ate(() => Q(g[0], 'Q.H && a.includes(Q.H.ph)', f), 25000, 'fase ' + f), dono = async () => { const n = await Q(g[0], 'Q.H.seats[Q.H.turn].name'); return g.find(p => p.nome === n); };
    const passo = async (certoDono, certoOutros) => { // uma pergunta inteira, pela tela de cada um
      await fase(['spin', 'pick']); let d = await dono();
      if (await Q(g[0], 'Q.H.ph') === 'spin') {
        await d.waitForSelector('.qzhub:not(:disabled) .av', { timeout: 8000 }); assert.equal(await texto(d, '.qzhub .av'), d.nome[0], 'foto errada no centro'); await d.click('.qzhub', { force: true }); await fase(['roll']);
        const ang = async () => Promise.all(g.map(p => Q(p, 'Q.rot'))); await espera(900); const a = await ang(); await espera(900); const c = await ang(); c.forEach((x, i) => assert(Math.abs(x - a[i]) > 20, 'roleta parada em ' + g[i].nome));
        await fase(['land', 'ask', 'pick']); await espera(600);
        for (const p of g) assert(await Q(p, '(() => { const i = Q.SLICES.indexOf(Q.H ? Q.H.k : Q.C.k), n = Q.SLICES.length; return i < 0 || ((Math.round(-Q.rot / (360 / n)) % n) + n) % n === i; })()'), 'parou na fatia errada em ' + p.nome);
      }
      await fase(['ask', 'pick']); if (await Q(g[0], 'Q.H.ph') === 'pick') { await d.waitForSelector('.qzpk button:not(:disabled)', { timeout: 8000 }); await d.click('.qzpk button:not(:disabled)'); await fase(['ask']); }
      const n = await Q(g[0], 'Q.H.qn'), certa = await Q(g[0], 'Q.H.q.a.indexOf(Q.H.q.ok)');
      for (const p of g) { await ate(() => Q(p, 'Q.C.qn === a && !!document.querySelector(".qzop:not(:disabled)")', n), 8000, 'pergunta em ' + p.nome); assert.deepEqual(await Q(p, '[Q.C.ok, Q.C.an.length]'), [-1, 0], 'resposta certa vazou'); await p.click('.qzop[data-i="' + ((p === d ? certoDono : certoOutros) ? certa : (certa + 1) % 4) + '"]'); }
      await fase(['show']); return d;
    };
    const luzes = () => Q(g[0], 'Object.fromEntries(Q.H.seats.map(s => [s.name, s.l]))');
    const d1 = await passo(false, true), L = await luzes(); if (!await Q(g[0], 'Q.H.prize')) assert.deepEqual(L, Object.fromEntries(g.map(p => [p.nome, p === d1 ? 0 : 1])));
    // Caio cai com duas luzes e uma medalha, e volta com elas
    await Q(g[0], '(() => { const s = Q.H.seats.find(s => s.name === "Caio"); s.l = 2; s.m = ["geo"]; })()'); await g[2].reload(); await ate(() => Q(g[0], 'Q.H.seats.length === 2'), 25000, 'queda do Caio');
    await g[2].click('#lastGo'); await ate(() => Q(g[0], 'Q.H.seats.some(s => s.name === "Caio" && s.l >= 2 && s.m.length === 1)'), 25000, 'Caio voltar com as medalhas'); await g[2].evaluate(() => document.querySelector('#gamesDlg [data-game=quizView]').onclick());
    // a próxima pergunta vale a segunda medalha para o dono da vez
    await fase(['spin', 'pick']); await Q(g[0], '(() => { const s = Q.H.seats[Q.H.turn]; s.l = 3; s.m = ["his"]; Q.H.ph = "show"; Q.H.good = true; Q.H.prize = false; Q.H.end = 1; })()'); await fase(['pick']); const v = await passo(true, false);
    const x = await guardou(g, 'quiz', 3); assert.equal(x.p[0][1], v.nome); assert.equal(x.p[0][2], 2); await ate(() => texto(g[1], '.qzend h2'), 5000, 'fim'); assert.equal(await Q(g[0], 'Q.H.ph'), 'over');
    { const vistas = p => p.evaluate(() => JSON.parse(localStorage.getItem('telao-quiz-vistas'))); const a = await vistas(g[0]), c = await vistas(g[1]); assert(a.length > 1); assert.deepEqual(c, a, 'quem não comanda também guarda as perguntas que saíram'); }
    await manda(g[0], { t: 'qz-end' }); await ate(() => g[1].evaluate(() => !!document.querySelector('.setup-quiz')), 5000, 'voltar ao início');
  },
  'Tá Sabendo?: sozinho contra o computador, partida inteira': async b => {
    const [p] = await b.sala(['Ana']); await p.click('#gameBtn'); await p.click('[data-game=quizView]'); await p.click('.setup-quiz .su-go'); await espera(300); assert(await p.isVisible('.setup-quiz'), 'começou sem adversário');
    await p.click('.setup-quiz [aria-label="Adversários do computador"] button:nth-child(8)'); await p.click('.setup-quiz [aria-label="Medalhas para vencer"] button:first-child'); await p.evaluate(() => { window.__quiz._test.speed = 25; }); await p.click('.setup-quiz .su-go');
    await ate(async () => { await p.evaluate(() => { const x = document.querySelector('.qzhub:not(:disabled), .qzpk button:not(:disabled), .qzop:not(:disabled)'); if (x) x.click(); }); return p.evaluate(() => window.__quiz._test.C && window.__quiz._test.C.ph === 'over'); }, 80000, 'fim da partida');
    const [r] = await placar(p, 'quiz'); assert.equal(r.p.length, 1); const e = await p.evaluate(() => { const H = window.__quiz._test.H; return { n: H.seats.length, luz: Math.max(...H.seats.map(s => s.l)), m: Math.max(...H.seats.map(s => s.m.length)) }; }); assert.equal(e.n, 8); assert(e.luz <= 3); assert.equal(e.m, 2);
  },
  'Buraqueira: a mesma partida em todos os computadores em rede ruim, quem cai volta para o seu time e o resultado é guardado': async b => {
    const r = b.rede(PERFIS.ruim), g = await trio(b, r), B = (p, q) => p.evaluate(q => { const t = window.__buraco._test, P = t.P, S = P && P.S, BQ = t.BQ, eu = window.__telao.me.id; return eval(q); }, q);
    await manda(g[1], { t: 'bq-set', porTime: 2, vida: 150 }); await manda(g[1], { t: 'bq-start' });
    for (const p of g) { await ate(() => p.evaluate(() => !!window.__buraco._test.E), 8000, 'espera em ' + p.nome); await p.evaluate(() => { document.querySelector('#gamesDlg [data-game=buracoView]').onclick(); const i = [...document.querySelectorAll('button')].find(x => x.textContent === 'Participar' && x.offsetParent); if (i) i.click(); }); }
    for (const p of g) await ate(() => B(p, '!!P'), 20000, 'começar em ' + p.nome);
    // cada um joga pelo próprio teclado quando é a sua vez
    const joga = p => p.evaluate(() => { let n = 0; const k = (c, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, key: c }));
      setInterval(() => { const t = window.__buraco._test, P = t.P; if (!P) return; if (P.src !== window.__telao.me.id || !/pronto|jogar/.test(P.S.fase) || window.__para) return; n = (n + 1) % 60; if (n === 1) k('KeyD', 1); if (n === 20) { k('KeyD', 0); k('ArrowUp', 1); } if (n === 25) { k('ArrowUp', 0); k('Space', 1); } if (n === 45) k('Space', 0); }, 20); }); for (const p of g) await joga(p);
    // na vez do Beto a rede para: na tela dele o jogo segue, e quando ela volta os outros recebem tudo
    await ate(() => B(g[1], 'P.src === eu && S.fase === "jogar"'), 60000, 'vez do Beto'); r.muda({ ...PERFIS.ruim, caiu: true }); const p0 = await B(g[1], 'P.pos'); await espera(700); const p1 = await B(g[1], 'P.pos'); r.muda(PERFIS.ruim); assert(p1 - p0 > 20, 'o jogo de quem está na vez esperou a rede');
    const v = await B(g[0], 'P.v'); await ate(async () => (await Promise.all(g.map(p => B(p, 'P.v')))).every(x => x > v), 60000, 'vez completa');
    // uma cópia estragada de propósito é percebida e consertada
    const f0 = await B(g[2], 't.fotos'); await B(g[2], 'S.bichos.find(b => b.vivo).hp -= 7'); await ate(() => B(g[2], 't.fotos > ' + f0), 60000, 'cópia consertada');
    // Caio cai, o computador assume, e ele volta para o mesmo time
    await g[2].reload(); await ate(() => B(g[0], 'P.seats.some(s => s.n === "Caio" && s.f)'), 30000, 'queda do Caio'); await g[2].click('#lastGo');
    await ate(() => B(g[0], 'P.seats.filter(s => s.n === "Caio" && !s.f).length === 1'), 30000, 'Caio voltar'); await ate(() => B(g[2], 'P && P.v >= 1 && P.seats.some(s => s.p === eu && !s.f)'), 15000, 'Caio ver a partida'); await joga(g[2]);
    const marcas = await Promise.all(g.slice(0, 2).map(p => B(p, 't.hist'))), iguais = Object.keys(marcas[0]).filter(k => marcas[1][k]); assert(iguais.length >= 2); for (const k of iguais) assert.equal(marcas[0][k], marcas[1][k], 'vez ' + k + ' diferente'); assert.equal(await B(g[1], 't.fotos'), 0, 'o Beto não devia precisar de conserto');
    // fim rápido: quem comanda derruba os outros times na própria vez, e os retratos levam isso aos demais
    await g[0].evaluate(() => { window.__fim = setInterval(() => { const P = window.__buraco._test.P; if (P.src !== window.__telao.me.id || P.S.fase !== 'pronto') return; clearInterval(window.__fim); const a = P.S.vez; P.S.bichos.forEach(b => { if (b.t !== a) b.y = 5000; }); }, 5); });
    for (const p of g) await ate(() => B(p, 'P && S.fase === "fim"'), 90000, 'fim em ' + p.nome); const x = await guardou(g, 'buraco', 3); assert.equal(x.p.filter(a => a[3] === 1).length, 1);
    await manda(g[0], { t: 'bq-end' }); await ate(() => g[1].evaluate(() => !!document.querySelector('.setup-bura')), 6000, 'voltar às opções');
  },
  'Buraqueira: a vitória do computador no lugar de quem saiu não vai para ninguém': async b => {
    const g = await b.sala(['Ana', 'Beto']), B = (p, q) => p.evaluate(q => { const t = window.__buraco._test, P = t.P, S = P && P.S; return eval(q); }, q);
    await manda(g[0], { t: 'bq-set', porTime: 1 }); await manda(g[0], { t: 'bq-start' }); await ate(() => B(g[1], '!!P'), 20000, 'começar');
    await g[1].evaluate(() => { document.querySelector('#gamesDlg [data-game=buracoView]').onclick(); document.querySelector('#buracoView .gquit').click(); }); await ate(() => B(g[0], 'P.seats.some(s => s.n === "Beto" && s.f)'), 8000, 'Beto sair');
    await B(g[0], 'S.bichos.forEach(b => { if (b.t === P.seats.find(s => s.n === "Ana").t) b.y = 5000; })'); await ate(async () => (await placar(g[0], 'buraco')).length === 1, 30000, 'placar');
    const [x] = await placar(g[0], 'buraco'); assert.deepEqual(x.p.map(a => a[2]), [0, 0]); assert(x.p.every(a => a[3] === 2), JSON.stringify(x.p));
  },
  'Buraqueira: sozinho contra o computador, quem fica parado perde o lugar e pode voltar': async b => {
    const [p] = await b.sala(['Ana']), B = q => p.evaluate(q => { const t = window.__buraco._test, P = t.P, S = P && P.S, eu = window.__telao.me.id; return eval(q); }, q);
    await p.evaluate(() => document.querySelector('#gamesDlg [data-game=buracoView]').onclick()); await p.click('.setup-bura .su-go'); await espera(300); assert.equal(await B('!!P'), false, 'começou sem adversário');
    await manda(p, { t: 'bq-set', bots: 1, porTime: 6, mapa: 'praia' }); await p.click('.setup-bura .su-go'); await ate(() => B('!!P'), 3000, 'começar'); assert.equal(await B('S.bichos.length'), 12);
    await p.evaluate(() => { window.__iv = setInterval(() => { const P = window.__buraco._test.P; if (P && P.src === window.__telao.me.id && P.S.fase === 'jogar' && P.S.tempo > 30) P.S.tempo = 30; }, 20); });
    await ate(() => B('P.seats[0].f === 1 || P.seats.some(s => !s.b && s.f)'), 100000, 'lugar passar para o computador'); await p.evaluate(() => clearInterval(window.__iv));
    await p.click('#buracoView .gquit'); await ate(() => B('P.seats.some(s => s.p === eu && !s.f)'), 5000, 'voltar'); await ate(() => B('P.src === eu'), 60000, 'jogar de novo');
    await p.click('#bqEnd'); await ate(() => B('!P'), 3000, 'encerrar');
  },
  'Tá Sabendo?: a roleta gira parada no centro, sem barra de rolagem, em qualquer tamanho de janela': async b => {
    const [p] = await b.sala(['Ana']); await p.click('#gameBtn'); await p.click('[data-game=quizView]'); await p.click('.setup-quiz [aria-label="Adversários do computador"] button:nth-child(5)'); await p.click('.setup-quiz .su-go');
    for (const [width, height] of [[1920, 1040], [1366, 700], [1024, 600], [900, 1000]]) {
      await p.setViewportSize({ width, height });
      await ate(() => p.evaluate(() => { const x = document.querySelector('.qzhub:not(:disabled), .qzpk button:not(:disabled), .qzop:not(:disabled)'); window.__quiz._test.speed = 12; if (x) x.click(); return window.__quiz._test.C.ph === 'roll' && !!document.querySelector('.qzgira .disc'); }), 40000, 'girar em ' + width);
      const m = await p.evaluate(async () => { window.__quiz._test.speed = 1; const c = [], s = [], q = document.querySelector('.qzgira .qzw'), i = document.querySelector('.qzin'), t = performance.now(); let larg = 0, alt = 0; while (performance.now() - t < 1500 && q.isConnected) { await new Promise(requestAnimationFrame); const a = q.getBoundingClientRect(), g = document.querySelector('.qzst').getBoundingClientRect(); larg = a.width; alt = g.height; c.push(Math.abs(a.top + a.height / 2 - g.top - g.height / 2), Math.abs(a.left + a.width / 2 - g.left - g.width / 2)); s.push(i.scrollHeight - i.clientHeight, i.offsetWidth - i.clientWidth); } return { n: c.length, c: Math.max(...c), s: Math.max(...s), larg, alt }; });
      assert(m.n > 10, 'não mediu o giro'); assert(m.c < 1, 'roleta fora do centro em ' + width + ': ' + m.c); assert.equal(m.s, 0, 'rolagem em ' + width); assert(m.larg > 200 && m.larg < m.alt, 'tamanho da roleta em ' + width + ': ' + m.larg);
    }
  },
  'Tá Sabendo?: banco sem erro de forma, e categoria esgotada volta pela metade mais antiga': async b => {
    const [p] = await b.sala(['Ana']); const B = await p.evaluate(() => window.__quiz._test.BANCO), todas = Object.values(B).flat();
    for (const x of todas) assert(x.q && x.a.length === 4 && new Set(x.a).size === 4 && x.a.every(Boolean), 'pergunta malformada: ' + x.q); assert.equal(new Set(todas.map(x => x.q)).size, todas.length, 'pergunta repetida');
    await p.evaluate(B => localStorage.setItem('telao-quiz-vistas', JSON.stringify(Object.values(B).flat().map(x => x.id))), B); await p.reload();
    const k = 'his', n = B[k].length;
    const saiu = await p.evaluate(k => { const t = window.__quiz._test; return Array.from({ length: 20 }, () => t.draw(k).q); }, k);
    assert.equal(new Set(saiu).size, 20); const novas = new Set(B[k].slice(Math.ceil(n / 2)).map(x => x.q)); assert(saiu.every(q => !novas.has(q)), 'voltou pergunta recente');
  },
  'versão antiga e nova na mesma sala: os jogos de ação funcionam': async b => {
    const g = await trio(b, b.rede(PERFIS.comum)); await g[0].evaluate(() => { window.__velho = 1; });
    // faz de conta que o canal rápido não existe para uma pessoa, como na versão 1.18
    await g[1].evaluate(() => { window.__telao.RT.send = () => false; }); await g[0].evaluate(() => { const T = window.__telao.T, f = window.__telao.RT.send; let n = 0; window.__telao.RT.send = (dc, t) => dc && (n++ % 2) ? f(dc, t) : false; });
    await manda(g[0], { t: 'b-start' }); for (const p of g) await ate(() => p.evaluate(() => { const S = window.__pavio._test.S; return S && S.phase === 'play' && S.time > 1; }), 15000, 'Pavio em ' + p.nome);
    await espera(500); const k = await g[1].evaluate(() => { const t = window.__pavio._test; dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); return t.ROSTER.findIndex(r => r.pid === t.meId()); }); await ate(() => g[0].evaluate(k => window.__pavio._test.S.bombs.some(b => b.owner === k), k), 2000, 'bomba pelo canal antigo');
  },
  'quem comanda sai no meio: a Cartada continua com as mesmas mãos e pontos': async b => {
    const g = await trio(b), [a, c, d] = g; await manda(a, { t: 'k-start' }); await ate(() => a.evaluate(() => window.__cards._C.phase === 'play'), 5000, 'começar');
    const nomes = p => p.evaluate(() => { const C = window.__cards._C, r = {}; for (const id of C.order) r[C.names[id]] = [C.hands[id].length, C.scores[id]]; return r; });
    await a.evaluate(() => { const C = window.__cards._C; const i = C.order.find(x => C.names[x] === 'Caio'); C.scores[i] = 77; C.hands[i] = C.hands[i].slice(0, 4); window.__cards._send(); }); const antes = await nomes(a);
    await a.click('#leave'); const novo = await ate(async () => { for (const p of [c, d]) if (await p.evaluate(() => { const T = window.__telao.T; return T && T.isHost && window.__cards._C.phase === 'play' && window.__cards._C.order.length === 2; })) return p; }, 40000, 'alguém assumir');
    const dep = await nomes(novo); delete antes.Ana; assert.deepEqual(dep, antes); assert.match(await msgsDe(d), /continua de onde parou/);
    await ate(() => d.evaluate(() => document.querySelectorAll('.khand .kc').length === 4), 15000, 'Caio com a mão dele');
  },
  'quem comanda cai sem avisar: os pontos parciais vão para o placar e a turma fica sabendo': async b => {
    const r = b.rede(PERFIS.boa), g = await trio(b, r), [a, c, d] = g; await manda(a, { t: 'g-settings', cats: ['Animais'], rounds: 3, time: 30 }); await manda(a, { t: 'g-start' }); await ate(() => a.evaluate(() => window.__game._G.phase === 'choose'), 5000, 'começar');
    await a.evaluate(() => { const G = window.__game._G; for (const id in G.names) G.scores[id] = { Ana: 10, Beto: 200, Caio: 90 }[G.names[id]]; window.__game._send(); }); await ate(() => d.evaluate(() => /200/.test(document.getElementById('gameView').textContent)), 8000, 'pontos na tela');
    await a.evaluate(() => { window.__telao.T.bye = () => {}; }); await a.close(); await ate(async () => { for (const p of [c, d]) if (await p.evaluate(() => { const T = window.__telao.T; return T && T.isHost; })) return true; }, 90000, 'alguém assumir'); await ate(async () => /parou, porque quem comandava a sala caiu/.test(await msgsDe(d)), 40000, 'aviso em Caio');
    await ate(async () => (await placar(d, 'rabisco')).length === 1, 15000, 'placar'); const [x] = await placar(d, 'rabisco'); assert.deepEqual(x.p.map(l => [l[1], l[2]]).sort(), [['Ana', 10], ['Beto', 200], ['Caio', 90]]); assert(x.p.every(l => /^[a-z0-9]{16}$/.test(l[0])));
  },
  'quem comanda sai no meio: o Pavio Curto continua com as vitórias': async b => segueSemChefe(b, 'pavio'),
  'quem comanda sai no meio: a Tijolada continua com os pontos': async b => segueSemChefe(b, 'tijolada'),
  'quem comanda cai sem avisar: o Tá Sabendo? continua com as medalhas': async b => segueSemChefe(b, 'quiz'),
  'quem comanda sai no meio: a Buraqueira continua igual para todos': async b => segueSemChefe(b, 'buraco'),
  'sair e voltar não dá vantagem: mesma mão na Cartada, sem fichas de graça no Poker, e quem recarrega volta ao lugar': async b => {
    const g = await trio(b), [a, c, d] = g; await manda(a, { t: 'k-start' }); await ate(() => a.evaluate(() => window.__cards._C.phase === 'play'), 5000, 'começar');
    const mao = n => a.evaluate(n => { const C = window.__cards._C, i = C.order.find(x => C.names[x] === n); return i ? C.hands[i].length : -1; }, n);
    await a.evaluate(() => { const C = window.__cards._C, i = C.order.find(x => C.names[x] === 'Beto'); while (C.hands[i].length < 20) C.hands[i].push(C.deck.pop()); window.__cards._send(); });
    await manda(c, { t: 'gquit' }); await ate(async () => await mao('Beto') === -1, 5000, 'Beto sair'); await manda(c, { t: 'gjoin' }); await ate(async () => await mao('Beto') === 20, 5000, 'Beto voltar com 20');
    await c.reload(); await c.fill('#joinCode', g.codigo); await c.click('#join'); await ate(() => c.evaluate(() => document.querySelectorAll('.khand .kc').length === 20), 40000, 'recarregou e voltou com a mão');
    await manda(a, { t: 'k-end' }); await manda(a, { t: 'pk-settings', rebuy: false }); await manda(a, { t: 'pk-start' }); await ate(() => a.evaluate(() => window.__poker._P.phase === 'hand'), 5000, 'poker');
    const fichas = n => a.evaluate(n => { const P = window.__poker._P, i = Object.keys(P.names).filter(x => P.names[x] === n).pop(); return [P.chips[i], P.joining.has(i)]; }, n);
    await manda(d, { t: 'gquit' }); await espera(400); await a.evaluate(() => { const P = window.__poker._P; for (const i in P.names) if (P.names[i] === 'Caio') { P.chips[i] = 0; P.order = P.order.filter(x => x !== i); } P.settings = { ...P.settings, rebuy: false }; }); await manda(d, { t: 'gjoin' }); await espera(600); assert.deepEqual(await fichas('Caio'), [0, false]); assert.match(await msgsDe(d), /fichas acabaram/);
  },
  'convite ignorado fica de fora, e quem passa a vez duas vezes sai do jogo': async b => {
    const g = await trio(b), [a, c, d] = g; await manda(a, { t: 'ginvite', v: 'cardView' }); await espera(300); await manda(a, { t: 'k-start' }); await c.click('.ginvite button >> nth=0').catch(() => manda(c, { t: 'gvou' }));
    await ate(async () => /Caio não respondeu ao convite/.test(await msgsDe(a)), 60000, 'Caio de fora'); assert(!/Beto não respondeu/.test(await msgsDe(a))); assert.equal(await a.evaluate(() => window.__cards._C.order.length), 2);
    for (let i = 0; i < 2; i++) { await ate(() => a.evaluate(() => { const C = window.__cards._C; if (C.phase !== 'play') return true; if (C.names[C.order[C.cur]] === 'Beto') { C.endsAt = Date.now() - 1; return true; } const x = document.querySelector('.kdeck .deck.can, .deck.can'); if (x) x.click(); return false; }), 20000, 'vez de Beto'); await espera(900); }
    await ate(async () => /Beto deixou a vez passar duas vezes/.test(await msgsDe(a)), 20000, 'Beto sair por ausência');
  },
  'Rabisco: a palavra vale dentro de uma frase, e o quase só aparece para quem errou': async b => {
    const g = await trio(b); await manda(g[0], { t: 'g-settings', cats: ['Animais'], rounds: 1, time: 60 }); await manda(g[0], { t: 'g-start' });
    const d = await ate(async () => { for (const p of g) if (await p.evaluate(() => !!document.querySelector('#gOverlay .row .main') && /Escolha/.test(document.getElementById('gOverlay').textContent))) return p; }, 20000, 'vez'); const palavra = await texto(d, '#gOverlay .row .main'); await d.click('#gOverlay .row .main'); await ate(() => g[0].evaluate(() => window.__game._G.phase === 'draw'), 5000, 'desenhar');
    const [x, y] = g.filter(p => p !== d), diz = (p, t) => p.evaluate(t => { document.getElementById('chatIn').value = t; document.getElementById('chatf').requestSubmit(); }, t);
    if (palavra.length > 4) { const erro = palavra.slice(0, -1) + (palavra.endsWith('x') ? 'z' : 'x'); await diz(x, erro); await ate(async () => /Só você viu/.test(await msgsDe(x)), 5000, 'quase'); await espera(300); assert(!(await msgsDe(y)).includes(erro), 'o quase vazou'); }
    await diz(x, 'é uma ' + palavra + '!'); await ate(async () => /acertou/.test(await msgsDe(y)), 5000, 'acerto na frase'); assert(!(await msgsDe(y)).includes('é uma ' + palavra), 'a palavra vazou');
  },
  'Stop: em dois ninguém anula sozinho, e a conferência anda quando todos estão prontos': async b => {
    const g = await b.sala(['Ana', 'Beto']), [a, c] = g; await manda(a, { t: 's-settings', cats: ['Nome', 'Animal', 'Cor'], rounds: 1, time: 60 }); await manda(a, { t: 's-start' });
    for (const p of g) { await p.waitForSelector('.sform input', { timeout: 15000 }); await ate(() => p.evaluate(() => !document.querySelector('.sroll')), 12000, 'roleta'); const L = await texto(p, '#sLetter'); for (const i of await p.locator('.sform input').all()) await i.fill(L + 'abc' + p.nome); }
    await a.click('.stopbig'); await ate(() => c.evaluate(() => /Conferindo/.test(document.getElementById('sBody').textContent)), 15000, 'conferência'); await foto(a, 'stop'); const S = () => a.evaluate(() => { const S = window.__stop._S; return [S.phase, S.review]; });
    await a.click('#sBody li .tb'); await espera(500); assert(!await a.evaluate(() => document.querySelector('#sBody li.bad,#sBody li.killed,#sBody li .cut')), 'um voto só anulou');
    for (let i = 0; i < 3; i++) { for (const p of g) await p.click('.sprontos button:has-text("Pronto")'); await ate(async () => { const s = await S(); return s[0] === 'result' || s[1] === i + 1; }, 6000, 'andar ' + i); await espera(500); }
    assert.equal((await S())[0], 'result');
  },
  'placar: quem chega depois recebe as partidas da turma, e só as dela': async b => {
    const g = await b.sala(['Ana', 'Beto']); const [a, c] = g; const eu = p => p.evaluate(() => localStorage.getItem('telao-pub')); const [ka, kc] = [await eu(a), await eu(c)], t = Date.now() - 1000;
    await a.evaluate(([ka, kc, t]) => { const J = window.__placar._test.junta; J([{ id: 'partida01', g: 'stop', ts: t, p: [[ka, 'Ana', 50, 1], [kc, 'Beto', 30, 2]] }, { id: 'partida02', g: 'poker', ts: t, p: [[ka, 'Ana', 900, 1], ['z'.repeat(16), 'Estranho', -900, 2]] }, { id: 'falsa', g: 'stop', ts: t, p: [] }, { id: 'partida03', g: 'nada', ts: t, p: [[ka, 'Ana', 1, 1]] }]); }, [ka, kc, t]);
    assert.equal((await a.evaluate(() => window.__placar._test.D.r)).length, 2, 'aceitou resultado malformado');
    const n = await b.pessoa('Duda'); await n.fill('#joinCode', g.codigo); await n.click('#join'); await ate(async () => (await n.evaluate(() => window.__placar._test.D.r)).length === 1, 15000, 'Duda receber'); assert.equal((await n.evaluate(() => window.__placar._test.D.r))[0].id, 'partida01');
    // o contrário também: quem chega leva para a sala o que ela não tem
    await n.evaluate(([ka, kc, t]) => { window.__placar._test.junta([{ id: 'partida04', g: 'rabisco', ts: t, p: [[kc, 'Beto', 300, 1], [ka, 'Ana', 200, 2]] }]); }, [ka, kc, t]); await n.click('#leave'); await n.waitForSelector('#lastGo:visible'); await n.click('#lastGo');
    for (const p of g) await ate(async () => (await p.evaluate(() => window.__placar._test.D.r)).some(x => x.id === 'partida04'), 15000, 'sala aprender em ' + p.nome);
    const geral = await a.evaluate(() => window.__placar._test.tabela('geral', false).map(o => [o.name, o.pts, o.vit])); assert.deepEqual(geral.sort(), [['Ana', 12, 2], ['Beto', 6, 1], ['Estranho', 0, 0]]);
    await c.click('#gameBtn'); await c.click('#rkBtn'); assert.equal(await c.locator('.rktab tr').count(), 3); await c.click('.rkz'); await c.click('.rkz'); assert.equal((await c.evaluate(() => window.__placar._test.D.r)).length, 0); await c.reload(); assert.equal((await c.evaluate(() => window.__placar._test.D.r)).length, 0);
  }
});
