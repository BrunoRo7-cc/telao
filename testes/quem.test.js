// Quem disse isso?: ninguém descobre o autor antes da hora, os pontos batem, e a partida aguenta gente saindo, voltando e quem comanda indo embora.
const roda = require('./lib/teste'), assert = require('assert'); const { espera, ate } = require('./lib/sala');
const foto = (p, n) => process.env.FOTOS ? p.screenshot({ path: process.env.FOTOS + '/' + n + '.png' }) : 0;
const manda = (p, m) => p.evaluate(m => { window.__telao.T.toHost(m); }, m);
const V = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__quem._V()))), EU = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__quem._EU())));
const fase = (p, f, q = 15000) => ate(async () => (await V(p)).phase === f, q, f + ' em ' + p.nome), id = p => p.evaluate(() => window.__telao.me.id), msgs = p => p.evaluate(() => document.getElementById('msgs').textContent);
const escreve = async (p, txt) => { const l = (await V(p)).lance; await p.fill('#qdBody textarea', txt); await p.click('#qdBody button:has-text("Enviar")'); await ate(async () => { const v = await V(p); return (await EU(p)).enviou || v.phase !== 'escreve' || v.lance !== l; }, 5000, 'envio de ' + p.nome); };
const S = (p, f, a) => p.evaluate(([f, a]) => new Function('S', 'a', f)(window.__quem._S, a), [f, a]);
const vota = async (p, em) => { await ate(async () => { const v = await V(p); return v.phase === 'palpite'; }, 9000, 'palpite'); await p.click('#qdBody button[aria-pressed]:has-text("' + em + '")'); };
const host = async (l, q = 60000) => ate(async () => { for (const p of l) if (await p.evaluate(() => { const T = window.__telao.T; return T && T.isHost; })) return p; }, q, 'alguém assumir');
// guarda tudo o que a rede entrega do jogo, para conferir que o segredo não viaja
const escuta = p => p.evaluate(() => { window.__qd = []; const o = window.__quem.onClient; window.__quem.onClient = m => { window.__qd.push(JSON.parse(JSON.stringify(m))); o(m); }; });
async function comeca(b, nomes, o = {}, set = {}) {
  const g = await b.sala(nomes, o); await manda(g[0], { t: 'qd-set', temas: ['leve'], rounds: 3, write: 60, vote: 25, ...set }); return g;
}
/* todos votam em quem se pede, em todas as respostas da pergunta: palpite(votante, autor) devolve um nome */
async function votaTudo(g, palpite) {
  const n = (await V(g[0])).n; for (let i = 0; i < n; i++) {
    await ate(async () => { for (const p of g) { const v = await V(p); if (v.phase !== 'palpite' || v.i !== i) return false; } return true; }, 15000, 'resposta ' + (i + 1));
    const autor = await S(g[0], 'return S.names[S.itens[S.i].a]'); for (const p of g) if (p.nome !== autor) await vota(p, palpite(p.nome, autor));
  }
}
roda('quem', {
  'Quem disse isso?: partida inteira pelos botões, sem vazar autor nem voto, com os pontos certos e as respostas apagadas no fim': async b => {
    const g = await comeca(b, ['Ana', 'Beto', 'Caio', 'Duda']), [a, c, d, e] = g; for (const p of g) await escuta(p); await manda(a, { t: 'qd-start' });
    for (const p of g) await p.waitForSelector('#quemView:not(.hidden) #qdBody textarea', { timeout: 8000 }); await foto(a, 'quem-escreve');
    await c.fill('#qdBody textarea', 'um rascunho'); await a.fill('#qdBody textarea', 'bicicleta de papel'); await a.click('#qdBody button:has-text("Enviar")'); await espera(900); assert.equal(await c.inputValue('#qdBody textarea'), 'um rascunho', 'o texto se perdeu quando outra pessoa enviou'); assert.equal(await c.evaluate(() => document.activeElement.tagName), 'TEXTAREA', 'o campo perdeu o foco');
    await escreve(c, 'guarda-chuva sem cabo'); await escreve(d, 'três panelas iguais'); await escreve(e, '<img src=x onerror=alert(1)>');
    await fase(a, 'palpite'); await ate(async () => (await V(e)).phase === 'palpite', 5000, 'palpite'); await foto(e, 'quem-palpite'); assert.equal(await a.locator('#qdBody img[src=x]').count(), 0);
    // Beto acerta sempre; os outros erram sempre que dá
    const outro = (v, au) => ['Ana', 'Beto', 'Caio', 'Duda'].find(n => n !== v && n !== au); await votaTudo(g, (v, au) => v === 'Beto' ? au : outro(v, au)); await fase(d, 'revela'); await foto(d, 'quem-suspense');
    const nomes = await S(a, 'return S.names'), antes = await g.reduce(async (l, p) => [...await l, ...await p.evaluate(() => { const i = window.__qd.findIndex(m => m.phase === 'revela'); return window.__qd.slice(0, i < 0 ? undefined : i); })], Promise.resolve([]));
    for (const m of antes) if (m.t === 'qd-state') { assert(!('aut' in m || 'votos' in m || 'ganho' in m || 'textos' in m || 'itens' in m), 'segredo no estado: ' + Object.keys(m)); if (m.phase === 'palpite') assert(!('feitos' in m), 'diz quem votou'); if (m.phase === 'escreve') assert(!/bicicleta|cabo|panelas/.test(JSON.stringify(m)), 'resposta antes da hora'); }
    const eus = await d.evaluate(() => window.__qd.filter(m => m.t === 'qd-eu')); assert(!/bicicleta|cabo/.test(JSON.stringify(eus)), 'Caio recebeu a resposta de outra pessoa');
    await espera(3000); await foto(d, 'quem-revela'); await ate(async () => (await V(a)).i === 3, 40000, 'última revelação'); await espera(300);
    const pts = async p => { const v = await V(p); return Object.fromEntries(Object.entries(v.scores).map(([i, n]) => [nomes[i], n])); }; // 3 acertos de Beto = 6; cada autor ganha 1 por pessoa enganada
    const dele = { Ana: 2, Beto: 6 + 3, Caio: 2, Duda: 2 }; assert.deepEqual(await pts(d), dele); assert.deepEqual(await pts(a), dele);
    await S(a, 'S.round=S.settings.rounds'); await ate(async () => (await V(d)).phase === 'over', 20000, 'fim'); await espera(500); await foto(d, 'quem-fim'); assert.match(await d.textContent('#qdBody'), /Detetive/);
    for (const p of g) assert(!/bicicleta|panelas|guarda-chuva/.test(await p.evaluate(() => document.getElementById('quemView').textContent + JSON.stringify(window.__quem._V()) + JSON.stringify(window.__quem._S) + JSON.stringify(localStorage))), 'resposta sobrou em ' + p.nome);
    const [r] = await ate(async () => { const l = await d.evaluate(() => window.__placar._test.D.r.filter(x => x.g === 'quemdisse')); return l.length && l; }, 5000, 'placar'); assert.deepEqual(r.p.map(x => [x[1], x[2]])[0], ['Beto', 9]);
  },
  'Quem disse isso?: pular não tira ponto, pouca resposta troca a pergunta sem contar, e textos iguais valem para os dois autores': async b => {
    const g = await comeca(b, ['Ana', 'Beto', 'Caio']), [a, c, d] = g; await manda(a, { t: 'qd-start' }); await d.waitForSelector('#qdBody textarea'); const v0 = await V(a);
    await d.click('#qdBody button:has-text("Pular")'); await escreve(a, 'um'); await escreve(c, 'dois'); await ate(async () => (await V(a)).lance > v0.lance, 6000, 'outra pergunta'); const v1 = await V(d); assert.equal(v1.round, 1); assert.notEqual(v1.q.txt, v0.q.txt); assert.match(await msgs(d), /poucas respostas/); assert.deepEqual(Object.values(v1.scores), [0, 0, 0]);
    await ate(async () => (await d.inputValue('#qdBody textarea')) === '' && (await a.inputValue('#qdBody textarea')) === '', 4000, 'campo limpo na pergunta nova');
    await escreve(a, 'Nada, juro!'); await escreve(c, 'nada juro'); await escreve(d, 'tudo'); await fase(d, 'palpite');
    for (let i = 0; i < 3; i++) { await ate(async () => { for (const p of g) { const v = await V(p); if (v.phase !== 'palpite' || v.i !== i) return false; } return true; }, 9000, 'resposta'); if (/nada/i.test((await V(a)).txt)) { assert.equal((await EU(a)).minha && (await EU(c)).minha, true); assert.equal((await V(a)).nt, 1); await vota(d, i % 2 ? 'Ana' : 'Beto'); } else for (const p of [a, c]) await vota(p, 'Caio'); }
    await ate(async () => { const v = await V(a); return v.phase === 'revela' && v.i === 2; }, 40000, 'última'); const v = await V(a), por = n => v.scores[Object.keys(v.names).find(i => v.names[i] === n)]; assert.deepEqual([por('Ana'), por('Beto'), por('Caio')], [2, 2, 4]);
  },
  'Quem disse isso?: quem manda na sala sai no meio do palpite e a partida continua com as mesmas respostas': async b => {
    const g = await comeca(b, ['Ana', 'Beto', 'Caio', 'Duda']), [a, c, d, e] = g; await manda(a, { t: 'qd-start' }); for (const p of g) { await p.waitForSelector('#qdBody textarea'); } for (const p of g) await escreve(p, 'resposta de ' + p.nome.toLowerCase()); await fase(e, 'palpite');
    const antes = await S(a, 'return S.itens.map(x=>x.txt)'); await a.click('#leave'); const novo = await host([c, d, e]); await ate(() => S(novo, 'return S.phase==="palpite"'), 20000, 'estado'); assert.deepEqual(await S(novo, 'return S.itens.map(x=>x.txt)'), antes);
    const nomes = await S(novo, 'return S.itens.map(x=>[x.txt,S.names[x.a]])'); for (const [t, n] of nomes) assert.equal(t, 'resposta de ' + n.toLowerCase()); await ate(async () => { for (const p of [c, d, e]) if ((await V(p)).phase !== 'palpite') return false; return true; }, 30000, 'todos de volta');
    await ate(async () => { let n = 0; for (const p of [c, d, e]) { const v = await V(p), u = await EU(p); if (/resposta/.test(v.txt) && u.minha === v.txt.endsWith(p.nome.toLowerCase())) n++; } return n === 3; }, 15000, 'cada um sabe qual é a sua'); await ate(async () => /continua de onde parou/.test(await msgs(e)), 20000, 'aviso');
    await S(novo, 'S.i=S.itens.length-1;S.endsAt=Date.now()'); await ate(async () => (await V(e)).phase === 'revela', 9000, 'revelar');
  },
  'Quem disse isso?: recarregar a página devolve o rascunho e os pontos, e quem some duas vezes sai do jogo': async b => {
    const g = await comeca(b, ['Ana', 'Beto', 'Caio', 'Duda']), [a, c, d, e] = g; await manda(a, { t: 'qd-start' }); await c.waitForSelector('#qdBody textarea'); await S(a, 'for(const i in S.names) S.scores[i]=S.names[i]==="Beto"?7:1');
    await c.fill('#qdBody textarea', 'meia resposta'); await espera(900); await c.reload(); await c.fill('#joinCode', g.codigo); await c.click('#join'); await c.waitForSelector('#quemView:not(.hidden) #qdBody textarea', { timeout: 40000 }); assert.equal(await c.inputValue('#qdBody textarea'), 'meia resposta'); assert.equal((await V(c)).scores[await id(c)], 7);
    await c.type('#qdBody textarea', ' inteira'); await c.click('#qdBody button:has-text("Enviar")'); await escreve(a, 'aa'); await escreve(d, 'bb'); await S(a, 'S.endsAt=Date.now()'); await fase(a, 'palpite'); assert((await S(a, 'return S.itens.map(x=>x.txt)')).includes('meia resposta inteira'));
    await S(a, 'S.i=S.itens.length-1;S.endsAt=Date.now()'); await fase(a, 'revela'); await S(a, 'S.i=S.itens.length-1;S.endsAt=Date.now()'); await ate(async () => (await V(a)).round === 2, 9000, 'segunda'); await espera(400); for (const p of [a, c, d]) await escreve(p, 'x' + p.nome); await S(a, 'S.endsAt=Date.now()');
    await ate(async () => /Duda deixou a vez passar duas vezes/.test(await msgs(a)), 9000, 'Duda sair'); assert.equal((await V(a)).players.length, 3);
  },
  'Quem disse isso?: só o texto que ficou no campo vale quando o tempo acaba, e o voto pode mudar': async b => {
    const g = await comeca(b, ['Ana', 'Beto', 'Caio', 'Duda']), [a, c, d, e] = g; await manda(a, { t: 'qd-start' }); await c.waitForSelector('#qdBody textarea'); await escreve(a, 'primeira'); await a.click('#qdBody button:has-text("Mudar")'); await a.fill('#qdBody textarea', 'segunda'); await a.click('#qdBody button:has-text("Enviar")');
    for (const p of [c, d, e]) await p.fill('#qdBody textarea', 'solto ' + p.nome); await S(a, 'S.endsAt=Date.now()+1500;'); await a.evaluate(() => window.__quem.passa.manda()); await fase(a, 'palpite'); assert.deepEqual((await S(a, 'return S.itens.map(x=>x.txt)')).sort(), ['segunda', 'solto Beto', 'solto Caio', 'solto Duda']);
    const p = await ate(async () => { for (const p of g) if (!(await EU(p)).minha && (await V(p)).phase === 'palpite') return p; }, 5000, 'alguém que vota'); const ops = await p.locator('#qdBody button[aria-pressed]').allTextContents(); assert.equal(ops.length, 3); assert(!ops.some(t => t.includes(p.nome)), 'dá para votar em si');
    for (const k of [0, 1]) { await p.locator('#qdBody button[aria-pressed]').nth(k).click(); await ate(() => p.evaluate(k => document.querySelectorAll('#qdBody button[aria-pressed]')[k].getAttribute('aria-pressed') === 'true', k), 4000, 'voto ' + k); } assert.equal(Object.keys(await S(a, 'return S.itens[S.i].votos')).length, 1);
    // quem escreveu não vota, nem mandando na mão
    const dono = await ate(async () => { for (const q of g) if ((await EU(q)).minha) return q; }, 4000, 'dono'); const v = await V(dono); await manda(dono, { t: 'qd-voto', l: v.lance, i: v.i, v: await id(p), n: 99 }); await espera(400); assert.equal(Object.keys(await S(a, 'return S.itens[S.i].votos')).length, 1);
  },
  'Quem disse isso?: mesa de espera, perguntas da turma em segredo, e quem tem versão antiga recebe aviso em vez de convite': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio', 'Velho'], { versoes: { Velho: '1.36.0' } }), [a, c, d, w] = g; for (const p of [a, c]) await p.evaluate(() => document.querySelector('#gamesDlg [data-game=quemView]').onclick()); await foto(a, 'quem-lobby');
    await c.fill('#qdBody input[type=text],#qdBody .qdturma input', 'Quem ronca mais alto?'); await c.click('#qdBody button:has-text("Pôr")'); await ate(async () => (await V(a)).turma === 1, 5000, 'pergunta da turma'); assert(!/ronca/.test(await a.evaluate(() => document.getElementById('quemView').textContent + JSON.stringify(window.__quem._V()))), 'a pergunta vazou');
    await a.click('#quemView .mesa [data-a=abre]'); for (const p of [c, d]) await p.click('.ginv .main', { timeout: 9000 }); assert.equal(await w.locator('.ginv').count(), 0); assert.match(await msgs(w), /não existe na sua versão/);
    await ate(() => a.evaluate(() => window.__telao.Mesa.jogando('quemView')), 12000, 'começar sozinho sem esperar o Velho'); await fase(d, 'escreve'); const v = await V(d); assert.equal(v.q.txt, 'Quem ronca mais alto?'); assert.equal(v.q.tema, 'turma'); assert.equal(v.players.length, 3);
  },
  'Quem disse isso?: clique perdido numa queda vai de novo, sair não entrega o autor, e quem passa o comando não fica adiantado': async b => {
    const g = await comeca(b, ['Ana', 'Beto', 'Caio', 'Duda', 'Edu']), [a, c, d, e, f] = g; await manda(a, { t: 'qd-start' }); await c.waitForSelector('#qdBody textarea'); await c.fill('#qdBody textarea', 'come'); await espera(900);
    const corta = p => p.evaluate(() => { const T = window.__telao.T; window.__vai = T.toHost; T.toHost = () => {}; }), religa = async p => { await p.evaluate(() => { window.__telao.T.toHost = window.__vai; }); await a.evaluate(() => window.__quem.passa.manda()); };
    await corta(c); await c.fill('#qdBody textarea', 'completa'); await c.click('#qdBody button:has-text("Enviar")'); await espera(700); assert.equal((await V(a)).feitos.length, 0); await religa(c); await ate(async () => (await V(a)).feitos.length === 1, 5000, 'reenvio'); for (const p of [a, d, e, f]) await escreve(p, 'r' + p.nome); await fase(f, 'palpite'); assert((await S(a, 'return S.itens.map(x=>x.txt)')).includes('completa'));
    await S(a, 'const i=S.itens.findIndex(x=>S.names[x.a]==="Duda"); [S.itens[0],S.itens[i]]=[S.itens[i],S.itens[0]]; S.endsAt=Date.now()+90000'); await a.evaluate(() => { const S = window.__quem._S; S.itens[0].nt = 4; window.__quem.passa.manda(); }); await ate(async () => (await V(c)).txt === 'rDuda', 5000, 'resposta da Duda');
    const v0 = await V(c), idEdu = await id(f); await corta(c); await c.locator('#qdBody button[aria-pressed]:has-text("Edu")').click(); await espera(300); assert.equal((await V(a)).nf, 0); await religa(c); await ate(async () => (await V(d)).nf === 1, 5000, 'voto de novo');
    await manda(f, { t: 'gquit' }); await espera(300); const v1 = await V(c); await manda(e, { t: 'gquit' }); await espera(300); const v2 = await V(c); assert.deepEqual([v1.nt, v1.nf, v2.nt, v2.nf], [v0.nt, 1, v0.nt, 1]); assert.deepEqual(v2.autores, v0.autores); assert(v2.autores.includes(idEdu));
    await a.evaluate(i => window.__telao.T.handOver(i), await id(c)); await ate(() => c.evaluate(() => window.__telao.T && window.__telao.T.isHost && window.__quem._S.phase === 'palpite'), 40000, 'Beto comandar'); await ate(() => a.evaluate(() => window.__telao.T && !window.__telao.T.isHost && window.__quem._S.phase === 'lobby'), 40000, 'Ana largar a partida dela');
    await ate(async () => (await V(a)).phase === 'palpite' && (await V(a)).i === (await S(c, 'return S.i')), 40000, 'Ana junto com a turma');
  },
  'Quem disse isso?: perguntas da turma sobrevivem à troca de comando, e a partida não cai na mão de uma versão sem o jogo': async b => {
    const g = await b.sala(['Ana', 'Velho', 'Beto', 'Caio', 'Duda'], { versoes: { Velho: '1.36.0' } }), [a, w, c, d, e] = g; for (const p of [c, d]) { await p.evaluate(() => document.querySelector('#gamesDlg [data-game=quemView]').onclick()); await p.fill('#qdBody .qdturma input', 'Pergunta de ' + p.nome + '?'); await p.click('#qdBody button:has-text("Pôr")'); } await ate(async () => (await V(e)).turma === 2, 5000, 'duas');
    await a.evaluate(i => window.__telao.T.handOver(i), await id(c)); await ate(() => c.evaluate(() => window.__telao.T && window.__telao.T.isHost), 40000, 'Beto comandar'); await ate(async () => (await V(e)).turma === 2 && (await V(c)).turma === 2, 40000, 'as duas de volta');
    await ate(() => c.evaluate(() => window.__telao.roster.length === 5), 40000, 'todos'); await c.evaluate(i => { window.__telao.T.toHost({ t: 'gquit', id: i }); }, await id(w)); await manda(c, { t: 'qd-start' }); await fase(d, 'escreve'); assert.equal((await V(d)).q.tema, 'turma');
    await c.click('#leave'); await ate(async () => { for (const p of [a, d, e]) if (await p.evaluate(() => window.__telao.T && window.__telao.T.isHost && window.__quem._S.phase === 'escreve')) return true; }, 40000, 'quem tem o jogo assumir');
  },
  'Quem disse isso?: banco de perguntas sem erro de forma': async b => {
    const p = await b.pessoa('Ana'); const B = await p.evaluate(() => window.__quem._BANCO), l = Object.values(B).flat(); assert(l.length >= 200); for (const t of l) assert(t.length > 9 && t.length <= 90 && /[?.]$/.test(t), t); assert.equal(new Set(l.map(t => t.toLowerCase().replace(/[^a-zà-ú0-9]/g, ''))).size, l.length);
  },
  'Quem disse isso?: cabe em celular e janela pequena, com 8 pessoas e resposta de 140 letras': async b => {
    const p = await b.pessoa('Ana'); await p.click('#create'); await p.waitForSelector('#gameBtn:visible'); const eu = await id(p);
    for (const [w, h] of [[1280, 800], [960, 600], [390, 664], [360, 640]]) for (const f of ['escreve', 'palpite', 'revela', 'over']) {
      await p.setViewportSize({ width: w, height: h }); await p.evaluate(([f, eu, l]) => {
        const ids = [eu, 'b', 'c', 'd', 'e', 'f', 'g', 'h'], names = Object.fromEntries(ids.map((i, k) => [i, ['Ana Carolina', 'Beto', 'Caio Augusto Lima', 'Duda', 'Elisa', 'Fê', 'Gustavo', 'Heloísa Maria'][k]])), base = { t: 'qd-state', settings: { temas: ['leve'], rounds: 5, write: 60, vote: 25 }, round: 2, rounds: 5, lance: l, players: ids, names, scores: Object.fromEntries(ids.map((i, k) => [i, k * 3])), turma: 0, left: 20000, q: { txt: 'Que objeto da casa você usaria como arma numa invasão de patos, e por quê isso?', tema: 'leve' } };
        const m = { escreve: { feitos: ids.slice(2, 5) }, palpite: { i: 1, n: 8, nt: 7, nf: 3, txt: 'W'.repeat(140), autores: ids }, revela: { i: 1, n: 8, txt: 'W'.repeat(140), autores: ids, aut: ['c'], votos: { [eu]: 'c', b: 'c', d: 'b', e: 'b', f: 'h', g: 'h', h: eu }, ganho: { [eu]: 2, b: 2, c: 5 } }, over: { q: null, left: 0, premios: { detetive: ['b'], nd: 7, lorota: ['c', 'd'], nl: 9 } } }[f];
        window.__quem.onClient({ ...base, phase: f, ...m }); if (f === 'escreve' || f === 'palpite') window.__quem.onClient({ t: 'qd-eu', lance: l, n: 0, txt: '', voto: f === 'palpite' ? 'b' : '', usados: ['d'] }); document.querySelector('#gamesDlg [data-game=quemView]').onclick();
      }, [f, eu, w * 10 + ['escreve', 'palpite', 'revela', 'over'].indexOf(f)]); await espera(f === 'revela' ? 2600 : 350); await foto(p, 'quem-' + w + '-' + f);
      const r = await p.evaluate(() => { const b = document.getElementById('qdBody'), q = b.getBoundingClientRect(); return { x: b.scrollWidth - b.clientWidth, y: b.scrollHeight - b.clientHeight, doc: document.documentElement.scrollWidth - innerWidth, pequeno: [...b.querySelectorAll('button')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 40).map(e => e.textContent), fora: [...b.querySelectorAll('button,textarea')].filter(e => { const z = e.getBoundingClientRect(); return e.offsetParent && (z.left < q.left - 1 || z.right > q.right + 1); }).length }; });
      assert(r.x <= 0 && r.doc <= 0 && !r.fora, w + ' ' + f + ' sobrou para o lado ' + JSON.stringify(r)); if (f !== 'over') assert(r.y <= 1, w + 'x' + h + ' ' + f + ' rola ' + r.y + ' px'); if (f === 'palpite') assert.deepEqual(r.pequeno, []);
    }
  },
});
