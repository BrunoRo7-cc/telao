// Corre que Queima: a sala leva os recados certos, com um jogo de mentira no lugar do quadro (o de verdade precisa de placa de vídeo; ele tem as próprias provas).
const roda = require('./lib/teste'), assert = require('assert'); const { ate, espera, PAGINA } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const FALSO = `<!DOCTYPE html><meta charset="utf-8"><script>
const X={papel:null,papeis:0,de:[],rt:0,ultRt:null}; const manda=m=>parent.postMessage({cozinha:1,...m},'*');
addEventListener('message',e=>{const d=e.data;if(!d||!d.cozinha)return;if(d.k==='papel'){X.papel=d;X.papeis++}else if(d.k==='de')X.de.push([d.id,d.m]);else if(d.k==='rt'){X.rt++;X.ultRt=[d.id,d.m]}});
manda({k:'pronto'});</script>`;
const manda = (p, m) => p.evaluate(m => window.__telao.T.toHost(m), m);
const quadro = p => p.frames().find(f => /cozinha\/index\.html/.test(f.url()));
const X = async p => { const f = quadro(p); return f ? f.evaluate(() => X) : null; };
const joga = (p, m) => quadro(p).evaluate(m => manda(m), m);
const eu = p => p.evaluate(() => window.__telao.me.id), V = p => p.evaluate(() => window.__cozinha._test.V);
const convite = async p => { await ate(() => p.evaluate(() => { const b = [...document.querySelectorAll('.ginv button')].find(x => /^(Participar|Tô dentro)$/.test(x.textContent)); if (b) b.click(); return !!b; }), 40000, 'convite em ' + p.nome); };
const noJogo = (p, n) => ate(async () => { const x = await X(p); return x && x.papel && x.papel.gente.length === n && x.papel; }, 20000, n + ' no jogo em ' + p.nome);
async function abre(b, rede) {
  const g = await b.sala(['Ana', 'Beto', 'Caio'], rede ? { rede } : {}); for (const p of g) await p.context().route('**/cozinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
  await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=cozinhaView]').onclick()); assert.equal(await quadro(g[0]), undefined, 'baixou sem ninguém abrir');
  await g[1].click('#cozinhaView .mesa [data-a=abre]'); for (const p of [g[0], g[2]]) { await p.waitForSelector('.ginv', { timeout: 40000 }); assert.equal(quadro(p), undefined, p.nome + ' baixou sem aceitar'); }
  assert.equal(quadro(g[1]), undefined, 'começou antes das respostas'); for (const p of [g[0], g[2]]) await convite(p); // todos responderam: começa sozinho em 5 s
  for (const p of g) await noJogo(p, 3); return g;
}
// quem comanda a sala com um Telão de antes do Corre que Queima: não entende nenhum recado do jogo
const antigo = p => p.evaluate(() => { const L = window.__cozinha; L.onHost = L.onJoin = L.onLeave = L.onClient = () => {}; L.hostJoin = () => 'ok'; });
async function abreAparte(b, nomes, rede) {
  const g = await b.sala(nomes, { rede, versoes: { Ana: '1.36.0' } }); await antigo(g[0]); for (const p of g) await p.context().route('**/cozinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
  await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=cozinhaView]').onclick()); await g[1].click('.setup-cozinha .su-go'); await noJogo(g[1], 1);
  for (const p of g.slice(2)) { assert.equal(quadro(p), undefined, p.nome + ' baixou sem aceitar'); await convite(p); } for (const p of g.slice(1)) await noJogo(p, g.length - 1); return g;
}
roda('cozinha', {
  'Corre que Queima: abre e joga mesmo com quem comanda a sala numa versão antiga': async b => {
    const g = await abreAparte(b, ['Ana', 'Beto', 'Caio', 'Duda'], b.rede(PERFIS.ruim)), ids = await Promise.all(g.map(eu)); assert.equal((await X(g[2])).papel.lider, ids[1], 'quem abriu conduz'); assert.equal(quadro(g[0]), undefined);
    for (let i = 0; i < 40; i++) await joga(g[1], { k: 'para', p: '*', m: { i } }); for (const p of g.slice(2)) { await ate(async () => (await X(p)).de.length === 40, 20000, 'recados em ' + p.nome); assert.deepEqual((await X(p)).de.map(d => d[1].i), [...Array(40).keys()]); }
    await joga(g[2], { k: 'para', p: 'lider', m: { oi: 1 } }); await ate(async () => (await X(g[1])).de.length === 1, 10000, 'resposta'); await joga(g[2], { k: 'para', p: '*', m: { falso: 1 } }); await espera(800); assert.equal((await X(g[3])).de.length, 40);
    for (let i = 0; i < 40; i++) { await joga(g[1], { k: 'rt', m: { s: i } }); await joga(g[2], { k: 'rt', m: { e: i } }); await espera(25); } await espera(800); assert((await X(g[2])).rt > 20 && (await X(g[3])).rt > 20, 'retratos'); assert((await X(g[1])).rt > 20, 'teclas');
    await joga(g[1], { k: 'fim', pontos: 970, estrelas: 2, fase: 'Primeira barraca', r: [{ id: ids[2], name: 'Caio', pos: 1 }, { id: ids[1], name: 'Beto', pos: 1 }] }); for (const p of g.slice(1)) await ate(() => p.evaluate(() => window.__placar._test.D.r.some(x => x.g === 'cozinha')), 15000, 'placar em ' + p.nome);
    // sai pelo botão, volta, e só quem abriu encerra
    await g[2].click('#cozinhaView .gquit'); await ate(() => !quadro(g[2]), 8000, 'fechar o quadro do Caio'); await noJogo(g[1], 2); await g[2].click('#cozinhaView .gquit'); await noJogo(g[1], 3); await noJogo(g[2], 3);
    assert(await g[2].evaluate(() => document.getElementById('czEnd').classList.contains('hidden'))); await g[1].click('#czEnd'); for (const p of g) await ate(() => !quadro(p), 10000, 'fechar em ' + p.nome);
    // e agora outra pessoa abre a dela
    await espera(1500); await g[3].evaluate(() => document.querySelector('#gamesDlg [data-game=cozinhaView]').onclick()); await g[3].click('.setup-cozinha .su-go'); await noJogo(g[3], 1); await convite(g[1]); await noJogo(g[1], 2);
  },
  'Corre que Queima: encerrar a partida à parte fecha para todos, mesmo quando o aviso atrasa': async b => {
    const rede = b.rede(PERFIS.comum), n = ['Ana', 'Beto', 'Caio', 'Duda'], g = await b.sala(n, { rede, versoes: { Ana: '1.18.0' } }); await antigo(g[0]);
    for (const p of g) await p.context().route('**/cozinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
    await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=cozinhaView]').onclick()); await g[1].click('.setup-cozinha .su-go'); await noJogo(g[1], 1); for (const p of g.slice(2)) await convite(p); await noJogo(g[1], 3);
    rede.corta('Duda'); await g[1].click('#czEnd'); await espera(1500); rede.volta('Duda'); for (const p of g) await ate(() => !quadro(p), 6000, 'fechar em ' + p.nome);
    await espera(8000); for (const p of g) assert.equal(await V(p), null, p.nome + ' continuou uma partida encerrada');
  },
  'Corre que Queima: na partida à parte, quem abriu cai, volta, e depois a sala troca de comando': async b => {
    const g = await abreAparte(b, ['Ana', 'Beto', 'Caio', 'Duda']);
    await g[1].reload(); await ate(async () => { const x = await X(g[2]), y = await X(g[3]); return x && y && x.papel.gente.length === 2 && y.papel.gente.length === 2 && x.papel.lider === y.papel.lider; }, 40000, 'outra pessoa continua a partida');
    await g[1].click('#lastGo'); for (const p of g.slice(1)) await noJogo(p, 3);
    await g[0].close(); b.gente = b.gente.filter(p => p !== g[0]); g.shift(); await ate(async () => (await Promise.all(g.map(X))).every(x => x && x.papel.gente.length === 3 && x.papel.lider && x.papel.gente.some(q => q.id === x.papel.lider)) && (await Promise.all(g.map(p => p.evaluate(() => !window.__cozinha.aparte())))).every(Boolean), 70000, 'a partida passa para a sala');
  },
  'Corre que Queima: só baixa para quem entra, os recados chegam em ordem e o resultado é guardado': async b => {
    const g = await abre(b, b.rede(PERFIS.ruim)), ids = await Promise.all(g.map(eu)); assert((await Promise.all(g.map(X))).every(x => x.papel.lider === ids[1]), 'quem abriu conduz');
    for (let i = 0; i < 40; i++) await joga(g[1], { k: 'para', p: '*', m: { i } }); for (const p of [g[0], g[2]]) { await ate(async () => (await X(p)).de.length === 40, 20000, 'recados em ' + p.nome); assert.deepEqual((await X(p)).de.map(d => d[1].i), [...Array(40).keys()]); }
    await joga(g[2], { k: 'para', p: 'lider', m: { oi: 1 } }); await ate(async () => (await X(g[1])).de.length === 1, 10000, 'resposta'); assert.deepEqual((await X(g[1])).de[0], [ids[2], { oi: 1 }]); assert.equal((await X(g[0])).de.length, 40);
    await joga(g[1], { k: 'para', p: ids[0], m: { so: 1 } }); await ate(async () => (await X(g[0])).de.length === 41, 10000, 'recado só para a Ana'); assert.equal((await X(g[2])).de.length, 40);
    // convidado não fala com todos no lugar de quem conduz
    await joga(g[2], { k: 'para', p: '*', m: { falso: 1 } }); await espera(800); assert.equal((await X(g[0])).de.length, 41);
    for (let i = 0; i < 40; i++) { await joga(g[1], { k: 'rt', m: { s: i } }); await joga(g[2], { k: 'rt', m: { e: i } }); await espera(25); } await espera(800);
    assert((await X(g[0])).rt > 20 && (await X(g[2])).rt > 20, 'retratos'); const l = await X(g[1]); assert(l.rt > 20 && l.ultRt[0] === ids[2], 'teclas');
    await joga(g[1], { k: 'fim', pontos: 970, estrelas: 2, fase: 'Primeira barraca', r: [{ id: ids[0], name: 'Ana', pos: 1 }, { id: ids[1], name: 'Beto', pos: 1 }, { id: ids[2], name: 'Caio', pos: 1 }, { id: '', name: 'Capi', pos: 1, bot: true }] });
    for (const p of g) await ate(() => p.evaluate(() => window.__placar._test.D.r.some(x => x.g === 'cozinha')), 15000, 'placar em ' + p.nome); const r = await g[2].evaluate(() => window.__placar._test.D.r.find(x => x.g === 'cozinha')); assert.deepEqual(r.p.map(a => [a[1], a[2], a[3]]), [['Ana', 970, 1], ['Beto', 970, 1], ['Caio', 970, 1]]); assert.equal(r.x, 2, 'estrelas'); assert.equal(await g[2].evaluate(() => window.__placar._test.tabela('geral', false).length), 0, 'jogo em equipe não entra no Geral');
    await manda(g[1], { t: 'cz-end' }); for (const p of g) await ate(() => !quadro(p), 10000, 'fechar em ' + p.nome);
  },
  'Corre que Queima: sai, volta, quem conduz cai e quem comanda a sala cai': async b => {
    const g = await abre(b); await joga(g[2], { k: 'sai' }); await noJogo(g[1], 2); await ate(() => !quadro(g[2]), 8000, 'fechar o quadro do Caio'); assert(await V(g[2]), 'o jogo continua para os outros');
    await g[2].click('#cozinhaView .gquit'); await noJogo(g[1], 3); await noJogo(g[2], 3);
    await g[1].reload(); await ate(async () => { const x = await X(g[2]), v = await V(g[2]); return x && x.papel.gente.length === 2 && x.papel.lider === v.g[0].id; }, 30000, 'outra pessoa conduz');
    await g[1].click('#lastGo'); await noJogo(g[2], 3); await noJogo(g[1], 3);
    // a Ana comanda a sala e o jogo: as duas funções passam adiante e a partida continua nos mesmos quadros
    await g[0].close(); g.splice(0, 1); b.gente = b.gente.filter(p => g.includes(p)); for (const p of g) await ate(async () => { const x = await X(p); return x && x.papel.gente.length === 2 && x.papel.gente.some(q => q.id === x.papel.lider) && x.papel.gente.every(q => ['Beto', 'Caio'].includes(q.name)); }, 60000, 'nova sala em ' + p.nome);
  },
  'Corre que Queima: os outros jogos esperam ele acabar': async b => {
    const g = await abre(b); await manda(g[0], { t: 'k-start' }); await espera(500); assert.equal(await g[0].evaluate(() => window.__cards._C.phase), 'lobby'); await manda(g[2], { t: 'cz-end' }); await espera(600); assert(await V(g[0]), 'só quem abriu ou quem comanda a sala encerra'); await manda(g[0], { t: 'cz-end' }); await ate(async () => !(await V(g[2])), 8000, 'encerrar');
  },
  'Corre que Queima: no app instalado (file:) o Telão abre inteiro e o jogo vem do site': async b => {
    const p = await b.pessoa('Ana', { url: require('url').pathToFileURL(PAGINA).href }); assert(await p.evaluate(() => location.protocol === 'file:' && !!window.__placar && !!document.getElementById('gameBtn').onclick), 'a página parou no meio');
    await p.context().route('**/cozinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
    await p.click('#create'); await ate(() => p.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala criada');
    await p.evaluate(() => document.querySelector('#gamesDlg [data-game=cozinhaView]').onclick()); await p.click('.setup-cozinha .su-go'); await noJogo(p, 1);
    assert.equal(quadro(p).url(), 'https://brunoro7-cc.github.io/telao/cozinha/index.html?sala=1');
  },
  'Corre que Queima: as estrelas ficam guardadas neste aparelho e voltam para o quadro': async b => {
    const g = await abre(b); assert.deepEqual((await X(g[2])).papel.guarda, { estrelas: {} }); assert.equal(await g[2].evaluate(() => { const f = document.getElementById('czQuadro'); return f.getAttribute('sandbox') + '|' + f.allow; }), 'allow-scripts|autoplay; gamepad');
    await joga(g[2], { k: 'guarda', v: { estrelas: { feira1: 2, rio1: 3, __proto__x: 3, feira2: 9, 'a b': 1 } } }); await joga(g[2], { k: 'guarda', v: { estrelas: { feira1: 1, feira3: 1 } } }); await joga(g[2], { k: 'guarda', v: null }); await espera(300);
    await g[2].click('#cozinhaView .gquit'); await ate(() => !quadro(g[2]), 8000, 'sair'); await g[2].click('#cozinhaView .gquit'); assert.deepEqual((await noJogo(g[2], 3)).guarda, { estrelas: { feira1: 2, rio1: 3, feira3: 1 } });
  },
  'Corre que Queima: os controles trocados ficam guardados neste aparelho, junto das estrelas': async b => {
    const g = await abre(b), q = { cima: ['KeyW'], baixo: ['KeyS'], esq: ['KeyA'], dir: ['KeyD'], p: ['Space', 'Mouse0'], u: ['KeyE', 'Mouse0'], d: ['Mouse2'], s: [], j: ['KeyR'] }, sai = async () => { await espera(300); await g[2].click('#cozinhaView .gquit'); await ate(() => !quadro(g[2]), 8000, 'sair'); await g[2].click('#cozinhaView .gquit'); return (await noJogo(g[2], 3)).guarda; };
    await joga(g[2], { k: 'guarda', v: { estrelas: { feira1: 2 } } }); await joga(g[2], { k: 'guarda', v: { teclas: [q, { ...q, p: ['<b>', 7, 'Enter'], x: ['KeyZ'] }] } }); assert.deepEqual(await sai(), { estrelas: { feira1: 2 }, teclas: [q, { ...q, p: ['Enter'] }] });
    await joga(g[2], { k: 'guarda', v: { estrelas: { feira1: 3 } } }); assert.deepEqual((await sai()).teclas[0], q, 'guardar estrela não apaga os controles');
    await joga(g[2], { k: 'guarda', v: { teclas: null } }); assert.deepEqual(await sai(), { estrelas: { feira1: 3 } }, 'voltar ao padrão');
  },
  'Corre que Queima: o arremesso com o mouse cai onde o ponteiro está, e o ponto viaja pela rede': async () => {
    const R = '../docs/cozinha/', M = await import(R + 'regras/motor.js'), { fase } = await import(R + 'fases/fases.js'), { afina, junta, Fila } = await import(R + 'app/rede.js'), F = fase('feira1');
    const joga = (a, largura = 0) => {
      const E = M.criaPartida({ semente: 7, fase: F, modo: 'campanha', dificuldade: 'normal', cozinheiros: [{ id: 'c0', nome: 'Ana', boneco: 'capi' }] }), c = E.coz[0], n = { x: 0, z: 0, p: 0, d: 0, s: 0, j: 0 }; for (let i = 0; i < 600 && E.etapa !== 'jogando'; i++) M.passo(E, F, { c0: { ...n, u: 0 } }); assert.equal(E.etapa, 'jogando');
      Object.assign(c, { x: 9.5, z: 5.5, ang: Math.PI, mao: { id: 'x1', t: 'ing', i: 'tomate', p: 'cru' } }); for (let i = 0; i < 12 + largura; i++) M.passo(E, F, { c0: { ...n, u: 1, a } }); M.passo(E, F, { c0: { ...n, u: 0, a } }); assert.equal(c.st.arremessos, 1); for (let i = 0; i < 90; i++) M.passo(E, F, { c0: { ...n, u: 0 } }); return E;
    };
    for (const [x, z] of [[12, 4], [9.5, 3.5], [3, 3]]) for (const segura of [0, 60]) { const j = joga([x, z], segura).chao[0]; assert(j && Math.hypot(j.x - x, j.z - z) < .2, 'caiu em ' + JSON.stringify(j) + ', e não em ' + [x, z]); }
    const B = joga([7.7, 7.4]); assert(B.est.some(s => s.x === 7.5 && s.z === 7.5 && s.item?.i === 'tomate'), 'pousa no balcão'); const L = joga([-40, 5.5]).chao[0] ; assert(!L || L.x > .5, 'além do alcance não sai da cozinha');
    const e = (a, u = 1) => afina({ x: .5, z: 0, u, p: 2, d: 0, s: 0, j: 0, a }), l = [e(null), e([3.25, 4.5]), e([3.25, 4.5]), e([6, 4.5]), e(null)], f = new Fila(), t = junta(l); assert.equal(t.length, 4); f.recebe(1, [junta([e(null)])]); while (f.ack < 1) f.tira(); f.recebe(6, [t]); assert.deepEqual(l.map(() => f.tira()[0].a), [null, [3.25, 4.5], [3.25, 4.5], [6, 4.5], null]);
  },
  'Corre que Queima: a mesa não espera por quem está com um Telão sem o jogo': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio'], { versoes: { Caio: '1.36.0' } }); for (const p of g) await p.context().route('**/cozinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
    await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=cozinhaView]').onclick()); await g[1].click('#cozinhaView .mesa [data-a=abre]'); await convite(g[0]); for (const p of g.slice(0, 2)) await noJogo(p, 2);
    assert.equal(quadro(g[2]), undefined); assert.match(await g[2].evaluate(() => document.body.innerText), /Corre que Queima, que não existe na sua versão do Telão/);
  },
});
