// Mesa de espera: chamar primeiro, ver quem topou e começar junto. Tudo pelos botões de verdade, inclusive com quem criou a sala abrindo o jogo.
const roda = require('./lib/teste'), assert = require('assert'); const { espera, ate } = require('./lib/sala');
const foto = (p, n) => process.env.FOTOS ? p.screenshot({ path: process.env.FOTOS + '/' + n + '.png' }) : 0;
const abre = (p, v) => p.evaluate(v => document.querySelector('#gamesDlg [data-game=' + v + ']').onclick(), v);
const bot = (p, v, a) => p.click('#' + v + ' .mesa [data-a=' + a + ']', { timeout: 8000 }), msgs = p => p.evaluate(() => document.getElementById('msgs').textContent);
const V = p => p.evaluate(() => { const v = window.__telao.Mesa.V; return v && { v: v.v, ids: v.ids.length, falta: v.falta.length, by: v.by, fim: v.fim, sug: v.sug }; });
const sim = p => p.click('.ginv .main', { timeout: 10000 }), nao = p => p.click('.ginv .ghost', { timeout: 10000 });
const tira = p => p.evaluate(() => { const t = document.getElementById('jogoTira'); return t.classList.contains('hidden') ? '' : t.textContent; });
const jogando = (p, v) => p.evaluate(v => !!window.__telao.Mesa.jogando(v), v);
async function abreOito(b, jogos) {
  const g = await b.sala(['Ana', 'Beto']), [a, c] = g; // Ana criou a sala e é ela quem abre: era aqui que ninguém recebia convite
  for (const v of jogos) {
    await abre(a, v); if (v === 'tijoloView') await a.evaluate(() => { const b = [...document.querySelectorAll('.setup-tij .su-opt,.setup-tij .su-chip,#tijoloView button')].find(b => /equipe/i.test(b.textContent)); if (b) b.click(); });
    await bot(a, v, 'abre'); assert.match(await c.locator('.ginv').textContent({ timeout: 8000 }), /Ana está chamando para/); assert.equal(await jogando(a, v), false, v + ' começou antes da resposta');
    await sim(c); await ate(async () => (await V(a) || {}).ids === 2, 5000, 'Beto na mesa de ' + v); await bot(a, v, 'vai'); await ate(() => jogando(a, v), 8000, v + ' começar');
    await ate(() => c.evaluate(v => !document.getElementById(v).classList.contains('hidden') && !window.__telao.Mesa.V, v), 5000, v + ' na tela do Beto'); await espera(400);
    await a.evaluate(v => window.__telao.T.toHost({ t: { gameView: 'g-stop', stopView: 's-end', cardView: 'k-end', pokerView: 'pk-end', pavioView: 'b-end', tijoloView: 'tj-end', quizView: 'qz-end', buracoView: 'bq-end' }[v] }), v);
    await ate(() => a.evaluate(() => !document.querySelector('.mesa') || !window.__telao.Mesa.V), 5000, 'fim'); await espera(500); console.log(v + ' ok');
  }
}
roda('mesa', {
  'mesa de espera: chama, mostra quem topou, assiste quem não quer e começa sozinha quando todos respondem': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio']), [a, c, d] = g; await abre(a, 'cardView'); await foto(a, 'mesa-antes'); await bot(a, 'cardView', 'abre');
    for (const p of [c, d]) await p.waitForSelector('.ginv', { timeout: 8000 }); await foto(c, 'mesa-convite'); assert.equal(await c.evaluate(() => document.getElementById('cardView').classList.contains('hidden')), true, 'o jogo cobriu a tela antes da resposta');
    await sim(c); await ate(async () => (await V(d)).ids === 2, 5000, 'dois na mesa'); assert.match(await a.locator('.mesa').textContent(), /Esperando Caio/); await foto(a, 'mesa-esperando'); await foto(c, 'mesa-convidado');
    assert.equal((await V(a)).fim, 0); await nao(d); await ate(async () => (await V(a)).fim > 0, 5000, 'contagem'); await foto(a, 'mesa-contagem'); await bot(c, 'cardView', 'espera'); await ate(async () => (await V(a)).fim === 0, 5000, 'segurar'); await espera(5500); assert(await V(a), 'começou mesmo com alguém pedindo para esperar');
    assert(!/Caio (saiu|não)/.test(await msgs(a)), 'recusar virou anúncio'); await bot(a, 'cardView', 'vai'); await ate(() => a.evaluate(() => window.__cards._C.phase === 'play'), 5000, 'começar'); assert.equal(await a.evaluate(() => window.__cards._C.order.length), 2);
    await ate(async () => /Cartada rolando/.test(await tira(d)), 5000, 'tira do Caio'); await foto(d, 'mesa-tira'); await d.click('#jogoTira .main'); await d.waitForSelector('#cardView:not(.hidden)');
    // quem entra na sala no meio da partida não é posto no jogo e vê a tira
    const e = await b.pessoa('Duda'); await e.fill('#joinCode', g.codigo); await e.click('#join'); await ate(async () => /Cartada rolando/.test(await tira(e)), 8000, 'tira de quem chegou'); assert.equal(await a.evaluate(() => window.__cards._C.order.length), 2); assert.equal(await e.locator('.ginv').count(), 0);
  },
  'mesa de espera: quem criou a sala chama em Rabisco, Stop, Cartada e Poker': async b => abreOito(b, ['gameView', 'stopView', 'cardView', 'pokerView']),
  'mesa de espera: quem criou a sala chama em Pavio, Tijolada, Tá Sabendo? e Buraqueira': async b => abreOito(b, ['pavioView', 'tijoloView', 'quizView', 'buracoView']),
  'mesa de espera: outra pessoa sugere outro jogo, quem abriu troca e a turma fica sentada': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio']), [a, c, d] = g; await abre(c, 'gameView'); await bot(c, 'gameView', 'abre'); await sim(a); await ate(async () => (await V(c)).ids === 2, 5000, 'Ana na mesa');
    await d.waitForSelector('.ginv'); await abre(d, 'stopView'); await bot(d, 'stopView', 'troca'); await ate(async () => ((await V(c)).sug || {}).v === 'stopView', 5000, 'sugestão'); await foto(c, 'mesa-sugestao');
    await bot(c, 'gameView', 'sug'); await ate(async () => (await V(d)).v === 'stopView', 5000, 'troca'); assert.equal((await V(a)).ids, 2); await ate(() => a.evaluate(() => !document.getElementById('stopView').classList.contains('hidden')), 5000, 'Ana foi junto');
    await bot(c, 'stopView', 'fecha'); await ate(async () => !(await V(a)) && !(await V(d)), 5000, 'fechar'); await ate(() => d.evaluate(() => !document.querySelector('.ginv:not(.out)')), 3000, 'convite some');
  },
  'mesa de espera: quem comanda a sala sai antes de começar e a mesa continua': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio', 'Duda']), [a, c, d, e] = g; await abre(c, 'cardView'); await bot(c, 'cardView', 'abre'); await sim(d); await ate(async () => (await V(e)).ids === 2, 5000, 'dois'); await a.click('#leave');
    await ate(async () => { const x = await V(c), y = await V(d); return x && y && x.ids === 2 && y.ids === 2 && x.v === 'cardView'; }, 60000, 'mesa de volta com os dois'); await e.waitForSelector('.ginv', { timeout: 8000 }).catch(() => {}); await bot(c, 'cardView', 'vai').catch(async () => bot(d, 'cardView', 'vai')); await ate(() => d.evaluate(() => !window.__telao.Mesa.V), 8000, 'começar');
  },
  'mesa de espera: convite aparece por cima de janela aberta e da tela cheia, e jogar de novo já senta a turma': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio']), [a, c, d] = g; await c.click('#gameBtn'); await d.evaluate(() => { document.getElementById('stage').requestFullscreen(); }).catch(() => {}); await espera(500);
    await abre(a, 'pavioView'); await bot(a, 'pavioView', 'abre'); await c.waitForSelector('.ginv'); await foto(c, 'mesa-janela');
    for (const p of [c, d]) { await ate(() => p.evaluate(() => { const r = document.querySelector('.ginv .main').getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e && !!e.closest('.ginv'); }), 4000, 'convite por cima em ' + p.nome); await sim(p); }
    await ate(() => a.evaluate(() => !!window.__pavio._test.S), 9000, 'começar sozinho'); await a.evaluate(() => window.__telao.T.toHost({ t: 'b-end' })); await espera(700); await abre(d, 'pavioView'); await bot(d, 'pavioView', 'abre');
    await ate(async () => (await V(a) || {}).ids === 3, 5000, 'todo mundo sentado de novo'); await ate(() => a.evaluate(() => !!window.__pavio._test.S), 9000, 'segunda partida');
  },
  'mesa de espera: o link do convite diz o jogo e quem chega por ele já senta, no celular também': async b => {
    const g = await b.sala(['Ana', 'Beto']), [a, c] = g; assert(!/jogo=/.test(await a.evaluate(() => window.__telao.linkSala()))); await abre(a, 'cardView'); await bot(a, 'cardView', 'abre'); await c.waitForSelector('.ginv');
    await a.evaluate(() => document.getElementById('copyCode').click()); const txt = await ate(() => a.evaluate(() => navigator.clipboard.readText()), 5000, 'convite copiado'); assert.match(txt, /^Bora jogar Cartada\?/); const url = /https?:\S+/.exec(txt)[0]; assert.match(url, /\?jogo=cartada#sala-/);
    const d = await b.pessoa('Caio', { url, viewport: { width: 390, height: 844 }, contexto: { hasTouch: true, isMobile: true } }); assert.match(await d.locator('#convJogo').textContent(), /te chamando para jogar Cartada/); assert(!/jogo=/.test(d.url())); await foto(d, 'cel-entrada'); await d.click('#join');
    await ate(async () => (await V(a) || {}).ids === 2, 20000, 'Caio sentado sem perguntar de novo'); await d.waitForSelector('#cardView:not(.hidden)'); await espera(500); await foto(d, 'cel-mesa');
    for (const x of ['sai', 'fora']) await d.locator('#cardView .mesa [data-a=' + x + ']').tap({ trial: true, timeout: 3000 }); assert.equal(await d.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'sobrou para o lado'); await nao(c); await ate(() => jogando(a, 'cardView'), 9000, 'começar');
    const e = await b.pessoa('Duda', { viewport: { width: 390, height: 844 }, contexto: { hasTouch: true, isMobile: true } }); await e.fill('#joinCode', g.codigo); await e.click('#join'); await ate(async () => /rolando/.test(await tira(e)), 15000, 'tira no celular'); await foto(e, 'cel-tira');
    await a.evaluate(() => window.__telao.T.toHost({ t: 'k-end' })); await espera(500); await abre(a, 'stopView'); await bot(a, 'stopView', 'abre'); await e.waitForSelector('.ginv'); await espera(500); await foto(e, 'cel-convite'); await e.locator('.ginv .main').tap({ timeout: 3000 }); await ate(async () => (await V(a) || {}).ids >= 2, 5000, 'Duda na mesa');
  },
});
