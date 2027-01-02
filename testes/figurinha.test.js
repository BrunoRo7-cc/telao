// Figurinha Rara: a sala leva os recados certos, com um jogo de mentira no lugar do quadro (o de verdade precisa de placa de vídeo; ele tem as próprias provas).
const roda = require('./lib/teste'), assert = require('assert'); const { ate, espera, PAGINA } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const FALSO = `<!DOCTYPE html><meta charset="utf-8"><script>
const X={papel:null,papeis:0,de:[]}; const manda=m=>parent.postMessage({figurinha:1,...m},'*');
addEventListener('message',e=>{const d=e.data;if(!d||!d.figurinha)return;if(d.k==='papel'){X.papel=d;X.papeis++}else if(d.k==='de')X.de.push([d.id,d.m]);else if(d.k==='loja')X.loja=d;});
manda({k:'pronto'});</script>`;
const manda = (p, m) => p.evaluate(m => window.__telao.T.toHost(m), m);
const quadro = p => p.frames().find(f => /figurinha\/index\.html/.test(f.url()));
const X = async p => { const f = quadro(p); return f ? f.evaluate(() => X) : null; };
const joga = (p, m) => quadro(p).evaluate(m => manda(m), m);
const eu = p => p.evaluate(() => window.__telao.me.id), V = p => p.evaluate(() => window.__figurinha._test.V);
const convite = async p => { await ate(() => p.evaluate(() => { const b = [...document.querySelectorAll('.ginv button')].find(x => /^(Participar|Tô dentro)$/.test(x.textContent)); if (b) b.click(); return !!b; }), 40000, 'convite em ' + p.nome); };
const noJogo = (p, n) => ate(async () => { const x = await X(p); return x && x.papel && x.papel.gente.length === n && x.papel; }, 20000, n + ' no jogo em ' + p.nome);
async function abre(b, rede) {
  const g = await b.sala(['Ana', 'Beto', 'Caio'], rede ? { rede } : {}); for (const p of g) await p.context().route('**/figurinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
  await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=figuView]').onclick()); assert.equal(await quadro(g[0]), undefined, 'baixou sem ninguém abrir');
  await g[1].click('#figuView .mesa [data-a=abre]'); for (const p of [g[0], g[2]]) { await p.waitForSelector('.ginv', { timeout: 40000 }); assert.equal(quadro(p), undefined, p.nome + ' baixou sem aceitar'); }
  assert.equal(quadro(g[1]), undefined, 'começou antes das respostas'); for (const p of [g[0], g[2]]) await convite(p); // todos responderam: começa sozinho em 5 s
  for (const p of g) await noJogo(p, 3); return g;
}
// quem comanda a sala com um Telão de antes do Figurinha Rara: não entende nenhum recado do jogo
const antigo = p => p.evaluate(() => { const L = window.__figurinha; L.onHost = L.onJoin = L.onLeave = L.onClient = () => {}; L.hostJoin = () => 'ok'; });
async function abreAparte(b, nomes, rede) {
  const g = await b.sala(nomes, { rede, versoes: { Ana: '1.18.0' } }); await antigo(g[0]); for (const p of g) await p.context().route('**/figurinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
  await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=figuView]').onclick()); await g[1].click('.setup-figurinha .su-go'); await noJogo(g[1], 1);
  for (const p of g.slice(2)) { assert.equal(quadro(p), undefined, p.nome + ' baixou sem aceitar'); await convite(p); } for (const p of g.slice(1)) await noJogo(p, g.length - 1); return g;
}
roda('figurinha', {
  'Figurinha Rara: abre e joga mesmo com quem comanda a sala numa versão antiga': async b => {
    const g = await abreAparte(b, ['Ana', 'Beto', 'Caio', 'Duda'], b.rede(PERFIS.ruim)), ids = await Promise.all(g.map(eu)); assert.equal((await X(g[2])).papel.lider, ids[1], 'quem abriu conduz'); assert.equal(quadro(g[0]), undefined);
    for (let i = 0; i < 40; i++) await joga(g[1], { k: 'para', p: '*', m: { i } }); for (const p of g.slice(2)) { await ate(async () => (await X(p)).de.length === 40, 20000, 'recados em ' + p.nome); assert.deepEqual((await X(p)).de.map(d => d[1].i), [...Array(40).keys()]); }
    await joga(g[2], { k: 'para', p: 'lider', m: { oi: 1 } }); await ate(async () => (await X(g[1])).de.length === 1, 10000, 'resposta'); await joga(g[2], { k: 'para', p: '*', m: { falso: 1 } }); await espera(800); assert.equal((await X(g[3])).de.length, 40);
    await joga(g[1], { k: 'fim', r: [{ id: ids[2], name: 'Caio', pos: 1 }, { id: ids[1], name: 'Beto', pos: 2 }] }); for (const p of g.slice(1)) await ate(() => p.evaluate(() => window.__placar._test.D.r.some(x => x.g === 'figurinha')), 15000, 'placar em ' + p.nome);
    // sai pelo botão, volta, e só quem abriu encerra
    await g[2].click('#figuView .gquit'); await ate(() => !quadro(g[2]), 8000, 'fechar o quadro do Caio'); await noJogo(g[1], 2); await g[2].click('#figuView .gquit'); await noJogo(g[1], 3); await noJogo(g[2], 3);
    assert(await g[2].evaluate(() => document.getElementById('fgEnd').classList.contains('hidden'))); await g[1].click('#fgEnd'); for (const p of g) await ate(() => !quadro(p), 10000, 'fechar em ' + p.nome);
    // e agora outra pessoa abre a dela
    await espera(1500); await g[3].evaluate(() => document.querySelector('#gamesDlg [data-game=figuView]').onclick()); await g[3].click('.setup-figurinha .su-go'); await noJogo(g[3], 1); await convite(g[1]); await noJogo(g[1], 2);
  },
  'Figurinha Rara: encerrar a partida à parte fecha para todos, mesmo quando o aviso atrasa': async b => {
    const rede = b.rede(PERFIS.comum), n = ['Ana', 'Beto', 'Caio', 'Duda'], g = await b.sala(n, { rede, versoes: { Ana: '1.18.0' } }); await antigo(g[0]);
    for (const p of g) await p.context().route('**/figurinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
    await g[1].evaluate(() => document.querySelector('#gamesDlg [data-game=figuView]').onclick()); await g[1].click('.setup-figurinha .su-go'); await noJogo(g[1], 1); for (const p of g.slice(2)) await convite(p); await noJogo(g[1], 3);
    rede.corta('Duda'); await g[1].click('#fgEnd'); await espera(1500); rede.volta('Duda'); for (const p of g) await ate(() => !quadro(p), 6000, 'fechar em ' + p.nome);
    await espera(8000); for (const p of g) assert.equal(await V(p), null, p.nome + ' continuou uma partida encerrada');
  },
  'Figurinha Rara: na partida à parte, quem abriu cai, volta, e depois a sala troca de comando': async b => {
    const g = await abreAparte(b, ['Ana', 'Beto', 'Caio', 'Duda']);
    await g[1].reload(); await ate(async () => { const x = await X(g[2]), y = await X(g[3]); return x && y && x.papel.gente.length === 2 && y.papel.gente.length === 2 && x.papel.lider === y.papel.lider; }, 40000, 'outra pessoa continua a partida');
    await g[1].click('#lastGo'); for (const p of g.slice(1)) await noJogo(p, 3);
    await g[0].close(); b.gente = b.gente.filter(p => p !== g[0]); g.shift(); await ate(async () => (await Promise.all(g.map(X))).every(x => x && x.papel.gente.length === 3 && x.papel.lider && x.papel.gente.some(q => q.id === x.papel.lider)) && (await Promise.all(g.map(p => p.evaluate(() => !window.__figurinha.aparte())))).every(Boolean), 70000, 'a partida passa para a sala');
  },
  'Figurinha Rara: só baixa para quem entra, os recados chegam em ordem e o resultado é guardado': async b => {
    const g = await abre(b, b.rede(PERFIS.ruim)), ids = await Promise.all(g.map(eu)); assert((await Promise.all(g.map(X))).every(x => x.papel.lider === ids[1]), 'quem abriu conduz');
    for (let i = 0; i < 40; i++) await joga(g[1], { k: 'para', p: '*', m: { i } }); for (const p of [g[0], g[2]]) { await ate(async () => (await X(p)).de.length === 40, 20000, 'recados em ' + p.nome); assert.deepEqual((await X(p)).de.map(d => d[1].i), [...Array(40).keys()]); }
    await joga(g[2], { k: 'para', p: 'lider', m: { oi: 1 } }); await ate(async () => (await X(g[1])).de.length === 1, 10000, 'resposta'); assert.deepEqual((await X(g[1])).de[0], [ids[2], { oi: 1 }]); assert.equal((await X(g[0])).de.length, 40);
    await joga(g[1], { k: 'para', p: ids[0], m: { so: 1 } }); await ate(async () => (await X(g[0])).de.length === 41, 10000, 'recado só para a Ana'); assert.equal((await X(g[2])).de.length, 40);
    // convidado não fala com todos no lugar de quem conduz
    await joga(g[2], { k: 'para', p: '*', m: { falso: 1 } }); await espera(800); assert.equal((await X(g[0])).de.length, 41);
    await joga(g[1], { k: 'fim', r: [{ id: ids[0], name: 'Ana', pos: 2 }, { id: ids[1], name: 'Beto', pos: 1 }, { id: ids[2], name: 'Caio', pos: 3 }, { id: null, name: 'Capivara', pos: 4, bot: true }] });
    for (const p of g) await ate(() => p.evaluate(() => window.__placar._test.D.r.some(x => x.g === 'figurinha')), 15000, 'placar em ' + p.nome); const r = await g[2].evaluate(() => window.__placar._test.D.r.find(x => x.g === 'figurinha')); assert.deepEqual(r.p.map(a => [a[1], a[2], a[3]]), [['Beto', 3, 1], ['Ana', 2, 2], ['Caio', 1, 3]]);
    await manda(g[1], { t: 'fg-end' }); for (const p of g) await ate(() => !quadro(p), 10000, 'fechar em ' + p.nome);
  },
  'Figurinha Rara: sai, volta, quem conduz cai e quem comanda a sala cai': async b => {
    const g = await abre(b); await joga(g[2], { k: 'sai' }); await noJogo(g[1], 2); await ate(() => !quadro(g[2]), 8000, 'fechar o quadro do Caio'); assert(await V(g[2]), 'o jogo continua para os outros');
    await g[2].click('#figuView .gquit'); await noJogo(g[1], 3); await noJogo(g[2], 3);
    await g[1].reload(); await ate(async () => { const x = await X(g[2]), v = await V(g[2]); return x && x.papel.gente.length === 2 && x.papel.lider === v.g[0].id; }, 30000, 'outra pessoa conduz');
    await g[1].click('#lastGo'); await noJogo(g[2], 3); await noJogo(g[1], 3);
    // a Ana comanda a sala e o jogo: as duas funções passam adiante e a partida continua nos mesmos quadros
    await g[0].close(); g.splice(0, 1); b.gente = b.gente.filter(p => g.includes(p)); for (const p of g) await ate(async () => { const x = await X(p); return x && x.papel.gente.length === 2 && x.papel.gente.some(q => q.id === x.papel.lider) && x.papel.gente.every(q => ['Beto', 'Caio'].includes(q.name)); }, 60000, 'nova sala em ' + p.nome);
  },
  'Figurinha Rara: a loja fica guardada neste aparelho e volta depois de recarregar a página': async b => {
    const g = await abre(b), s = JSON.stringify({ v: 2, dia: 9, din: 1234 }), le = async p => { await joga(p, { k: 'le' }); return ate(async () => (await X(p)).loja, 8000, 'loja em ' + p.nome); };
    assert.deepEqual(await le(g[2]), { figurinha: 1, k: 'loja', s: '', cam: '', dona: true }); await joga(g[2], { k: 'guarda', s }); await joga(g[2], { k: 'guarda-camera', s: '01' }); await joga(g[2], { k: 'guarda-camera', s: 'xx' }); await joga(g[2], { k: 'guarda', s: { v: 1 } }); await espera(300);
    assert.equal(await g[2].evaluate(() => localStorage.getItem('telao-figurinha')), s); assert.equal(await g[1].evaluate(() => localStorage.getItem('telao-figurinha')), null, 'cada um com a sua');
    await g[2].reload(); await g[2].click('#lastGo'); await noJogo(g[2], 3); const l = await le(g[2]); assert.equal(l.s, s); assert.equal(l.dona, true); assert.equal(l.cam, '01', 'o sentido da câmera também volta');
    assert.equal(await g[2].evaluate(() => document.getElementById('fgQuadro').getAttribute('sandbox')), 'allow-scripts allow-pointer-lock', 'o quadro continua isolado');
  },
  'Figurinha Rara: até 5 lojas guardadas, a de antes vira a Loja 1 e uma não apaga a outra': async b => {
    const M = await import('../docs/figurinha/regras/motor.js'), { Lojas, MAX } = await import('../docs/figurinha/app/lojas.js'), nova = (sem, x = {}) => Object.assign(M.retrato(M.criaLoja(sem), 0, 60), x), abre = t => { const L = new Lojas(); L.le(t); return L; };
    for (const ruim of [null, '', 'null', '{', '7', '{"v":1}', '{"outras":5}']) { const L = abre(ruim); assert.deepEqual([L.todas.length, L.atual, L.livre, L.texto()], [0, 0, 1, 'null'], String(ruim)); }
    // a loja de quem tinha uma só, sem número
    let L = abre(JSON.stringify(nova(7, { din: 1234, dia: 9 }))); assert.deepEqual(L.lista(), [{ n: 1, dia: 9, din: 1234, cartas: 0 }]); assert.equal(L.atual, 1);
    for (let n = 2; n <= MAX; n++) { assert(!L.cheia); assert.equal(L.livre, n); L.poe(nova(n, { lug: n, din: n * 100 })); L = abre(L.texto()); assert.equal(L.atual, n, 'abre na última usada'); } assert(L.cheia); assert.deepEqual(L.lista().map(x => x.din), [1234, 200, 300, 400, 500]);
    // guardar de novo só muda a aberta, e trocar leva a mudança junto
    L.poe(nova(5, { lug: 5, din: 555 })); L.texto(); L.poe(nova(5, { lug: 5, din: 556 })); L = abre(L.texto()); L.poe({ ...L.acha(2), din: 222 }); L = abre(L.texto()); assert.equal(L.atual, 2); assert.deepEqual(L.lista().map(x => x.din), [1234, 222, 300, 400, 556]);
    // um jogo de antes, que só conhece uma loja, leva as outras junto ao guardar
    const velho = M.retrato(M.reabre(JSON.parse(L.texto())), 0, 60); assert.equal(abre(JSON.stringify(velho)).todas.length, MAX);
    L.apaga(2); assert.equal(L.livre, 2); L = abre(L.texto()); assert.deepEqual(L.lista().map(x => x.n), [1, 3, 4, 5]); for (const n of [1, 3, 4, 5]) L.apaga(n); assert.equal(L.texto(), 'null');
    // uma loja estragada não leva as outras; duas com o mesmo número ficam as duas
    L = abre(JSON.stringify({ v: 1, outras: [nova(1, { lug: 3 }), { v: 2 }, null, nova(2, { lug: 3 })] })); assert.deepEqual(L.lista().map(x => x.n), [1, 3]);
    // o Telão guarda o texto com todas, mesmo grande
    const g = await b.sala(['Ana']), p = g[0]; await p.context().route('**/figurinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO })); await manda(p, { t: 'fg-start' }); await noJogo(p, 1); await joga(p, { k: 'le' }); await ate(async () => (await X(p)).loja, 8000, 'loja'); const s = JSON.stringify({ v: 2, x: 'a'.repeat(9e5) }); await joga(p, { k: 'guarda', s }); await ate(() => p.evaluate(s => localStorage.getItem('telao-figurinha') === s, s), 5000, 'guardar as cinco');
  },
  'Figurinha Rara: só abrir pacotes não ocupa a sala, guarda a coleção à parte e dá lugar ao jogo': async b => {
    const g = await b.sala(['Ana', 'Beto']), PAC = '<!DOCTYPE html><meta charset="utf-8"><script>const X={};addEventListener("message",e=>{if(e.data.figurinha)X[e.data.k]=e.data});const manda=m=>parent.postMessage({figurinha:1,...m},"*");manda({k:"pronto"})</script>';
    for (const p of g) { await p.context().route('**/figurinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO })); await p.context().route('**/figurinha/pacotes.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: PAC })); }
    const pac = p => p.frames().find(f => /figurinha\/pacotes\.html/.test(f.url())), abrePac = async p => { await p.evaluate(() => { window.showView('figuView'); window.__figurinha.render(); }); await p.click('.setup-figurinha .su-so'); await ate(() => pac(p) && pac(p).evaluate(() => !!X.vista), 8000, 'pacotes em ' + p.nome); };
    const le = async p => { await pac(p).evaluate(() => { delete X.pacotes; manda({ k: 'le-pacotes' }); }); return ate(() => pac(p).evaluate(() => X.pacotes), 8000, 'coleção'); };
    await abrePac(g[1]); assert.equal(await V(g[0]), null, 'a sala não entrou em jogo nenhum'); assert.equal(await V(g[1]), null); assert.equal(await g[1].evaluate(() => document.getElementById('fgPacotes').getAttribute('sandbox')), 'allow-scripts');
    assert.deepEqual(await le(g[1]), { figurinha: 1, k: 'pacotes', s: '', dona: true }); await pac(g[1]).evaluate(() => { manda({ k: 'guarda-pacotes', s: '{"v":1}' }); manda({ k: 'guarda', s: 'loja falsa' }); }); await espera(300);
    assert.deepEqual(await g[1].evaluate(() => [localStorage.getItem('telao-figurinha-pacotes'), localStorage.getItem('telao-figurinha')]), ['{"v":1}', null], 'os pacotes não mexem na loja');
    await g[1].click('#fgPacFim'); await ate(() => !pac(g[1]), 5000, 'fechar os pacotes'); await abrePac(g[1]); assert.equal((await le(g[1])).s, '{"v":1}', 'a coleção volta');
    // a Ana abre o jogo e o Beto aceita: os pacotes dão lugar à loja
    await manda(g[0], { t: 'fg-start' }); await noJogo(g[0], 1); assert(pac(g[1]), 'o convite não fecha os pacotes de ninguém'); await manda(g[1], { t: 'gjoin' }); await noJogo(g[1], 2); assert.equal(pac(g[1]), undefined);
  },
  'Figurinha Rara: os outros jogos esperam ele acabar': async b => {
    const g = await abre(b); await manda(g[0], { t: 'k-start' }); await espera(500); assert.equal(await g[0].evaluate(() => window.__cards._C.phase), 'lobby'); await manda(g[2], { t: 'fg-end' }); await espera(600); assert(await V(g[0]), 'só quem abriu ou quem comanda a sala encerra'); await manda(g[0], { t: 'fg-end' }); await ate(async () => !(await V(g[2])), 8000, 'encerrar');
  },
  'Figurinha Rara: no app instalado (file:) o Telão abre inteiro e o jogo vem do site': async b => {
    const p = await b.pessoa('Ana', { url: require('url').pathToFileURL(PAGINA).href }); assert(await p.evaluate(() => location.protocol === 'file:' && !!window.__placar && !!document.getElementById('gameBtn').onclick), 'a página parou no meio');
    await p.context().route('**/figurinha/index.html*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: FALSO }));
    await p.click('#create'); await ate(() => p.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala criada');
    await p.evaluate(() => document.querySelector('#gamesDlg [data-game=figuView]').onclick()); await p.click('.setup-figurinha .su-go'); await noJogo(p, 1);
    assert.equal(quadro(p).url(), 'https://brunoro7-cc.github.io/telao/figurinha/index.html?sala=1');
  },
  'Figurinha Rara: no celular, o polegar esquerdo anda, o direito olha e o toque curto usa': async b => {
    // os controles de verdade (docs/figurinha/app/toque.js) dentro do quadro isolado, sem o 3D
    const TOQUE = `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:0}canvas{position:fixed;inset:0;width:100%;height:100%;touch-action:none}#r{position:fixed;inset:0;pointer-events:none}#b{pointer-events:auto;position:absolute;right:0;bottom:0;width:90px;height:60px}</style><canvas></canvas><div id="r"><button id="b">Pegar</button></div><script type="module">
import { criaToque, botoesComDoisDedos } from './app/toque.js'; window.G=[0,0];window.C=[];window.N=0;window.livre=true;const r=document.getElementById('r');window.Q=criaToque({canvas:document.querySelector('canvas'),raiz:r,livre:()=>window.livre,gira:(x,y)=>{G[0]+=x;G[1]+=y},toca:(x,y)=>C.push([x,y])});botoesComDoisDedos(r);document.getElementById('b').onclick=()=>N++;Q.liga(true);Q.mostra(true);parent.postMessage({figurinha:1,k:'pronto'},'*');</script>`;
    const p = await b.pessoa('Ana', { viewport: { width: 390, height: 664 }, contexto: { hasTouch: true, isMobile: true } }), cors = { 'access-control-allow-origin': '*' };
    await p.context().route('**/figurinha/**', r => /toque\.js/.test(r.request().url()) ? r.fulfill({ contentType: 'text/javascript', headers: cors, path: require('path').join(__dirname, '../docs/figurinha/app/toque.js') }) : r.fulfill({ contentType: 'text/html; charset=utf-8', body: TOQUE }));
    await p.click('#create'); await ate(() => p.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala criada'); await p.evaluate(() => document.querySelector('#gamesDlg [data-game=figuView]').onclick()); await p.click('.setup-figurinha .su-go');
    await ate(() => { const f = quadro(p); return f && f.evaluate(() => !!window.Q); }, 20000, 'controles no quadro'); const f = quadro(p), c = await p.locator('#fgQuadro').boundingBox(), cdp = await p.context().newCDPSession(p);
    const dedo = (type, ...d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: d.map(([x, y], id) => ({ x: c.x + x, y: c.y + y, id })) }), le = () => f.evaluate(() => ({ f: Q.f, l: Q.l, corre: Q.corre, G, C, N })), Y = c.height - 90;
    await dedo('touchStart', [80, Y]); await dedo('touchMove', [80, Y - 48]); let e = await le(); assert(e.f > .8 && Math.abs(e.l) < .05 && !e.corre, 'anda para a frente: ' + JSON.stringify(e)); await dedo('touchMove', [80, Y - 95]); assert((await le()).corre, 'mais longe corre');
    const x = c.width - 60; await dedo('touchStart', [80, Y - 95], [x, 200]); await dedo('touchMove', [80, Y - 95], [x - 60, 200]); await dedo('touchMove', [80, Y - 95], [x - 90, 200]); e = await le(); assert(e.f > .9 && e.G[0] < -20, 'olha enquanto anda: ' + JSON.stringify(e)); await dedo('touchEnd');
    await dedo('touchStart', [80, Y]); await dedo('touchMove', [80, Y - 48]); await dedo('touchStart', [80, Y - 48], [c.width - 40, c.height - 30]); assert((await le()).f > .8, 'continua andando'); await dedo('touchEnd'); await espera(300); e = await le(); assert.equal(e.N, 1, 'botão com o outro dedo andando'); assert(e.f === 0 && e.l === 0, 'parou ao soltar'); assert.equal(e.C.length, 0, 'arrastar não usa nada');
    dedo('touchStart', [x, 200]); await dedo('touchEnd'); await ate(async () => (await le()).C.length === 1, 3000, 'toque curto'); await f.evaluate(() => { livre = false; }); await dedo('touchStart', [80, Y]); await dedo('touchMove', [80, Y - 48]); assert.equal((await le()).f, 0, 'com janela aberta não anda'); await dedo('touchEnd');
  },
  'Figurinha Rara: os 6 espaços de cada prateleira funcionam, e a loja de antes abre com os produtos no lugar': async () => {
    const M = await import('../docs/figurinha/regras/motor.js'), ctx = { fase: 'manha', dia: 1, resta: 60 }, l = M.criaLoja(7); assert.equal(l.slots.length, 12, 'duas prateleiras de 6');
    for (let i = 0; i < 12; i++) { l.slots[i] = null; l.mao = { id: 1, p: 'gelo', q: 12 }; assert(M.age(l, { t: 'repoe', i }, ctx).ok, 'repor no espaço ' + i); } assert.equal(M.estoque(l, 'gelo'), 12 * 12 + l.caixas.filter(c => c.p === 'gelo').length * 12);
    l.din = 999; M.age(l, { t: 'melhora', id: 'prat3' }, ctx); assert.equal(l.slots.length, 18); M.age(l, { t: 'melhora', id: 'prat4' }, ctx); assert.equal(l.slots.length, 24);
    assert.equal(new Set(l.slots.map((s, i) => { const a = M.lugarSlot(i); return [a.x, a.y, a.z].map(n => n.toFixed(2)).join(); })).size, 24, 'um lugar para cada'); assert.equal(new Set([0, 1, 2, 3, 4, 5].map(i => M.lugarSlot(i).y)).size, 3, 'três andares');
    // lojas guardadas quando só 4 espaços de cada prateleira funcionavam: cada produto continua na prateleira e no andar em que estava
    for (const prat of [2, 3, 4]) { const v = { ...M.criaLoja(7), prat, slots: Array.from({ length: prat * 4 }, (x, i) => i % 3 ? { p: 'doce', q: i } : null) }, n = M.reabre(JSON.parse(JSON.stringify(v))); assert.equal(n.slots.length, prat * 6);
      v.slots.forEach((s, i) => assert.deepEqual(n.slots[(i >> 2) * 6 + i % 4], s && s.q ? s : null)); assert.equal(M.estoque(n, 'doce'), M.estoque(v, 'doce')); assert.deepEqual(M.reabre(JSON.parse(JSON.stringify(M.retrato(n, 0, 60)))).slots, n.slots, 'abrir de novo não muda nada'); }
    // o andar de baixo vazio não espanta ninguém: quem não quiser usar não perde fama por isso
    const c = M.criaLoja(3); c.slots = c.slots.map((s, i) => i % 6 < 4 ? { p: 'mata', q: 12 } : null); c.fama = 60; let vazio = 0; for (let t = 0; t < 1500; t++) { for (const s of c.slots) if (s) s.q = 12; vazio += M.passo(c, .1, { fase: 'aberta', dia: 1, resta: 100 }).filter(e => e.t === 'vazio').length; } assert(c.seq > 8, 'entrou gente'); assert.equal(vazio, 0);
  },
  'Figurinha Rara: loja maior, balcões com vendedor e ajudante que pega as caixas e repõe': async () => {
    const M = await import('../docs/figurinha/regras/motor.js'), D = await import('../docs/figurinha/regras/dados.js'), manha = { fase: 'manha', dia: 1, resta: 150 }, aberta = { fase: 'aberta', dia: 1, resta: 200 }, copia = o => JSON.parse(JSON.stringify(o));
    const compra = (l, ...ids) => { l.din = 99999; for (const id of ids) assert(M.age(l, { t: 'melhora', id }, manha).ok, id); }, total = l => D.PRODUTOS.reduce((n, p) => n + M.estoque(l, p.id), 0), anda = (l, s, ctx, cada = () => {}) => { const ev = []; for (let t = 0; t < s; t += .05) { ev.push(...M.passo(l, .05, ctx)); cada(); } return ev; };
    // cada melhoria se compra na ordem, e todas cabem
    const cheia = M.criaLoja(1); cheia.din = 99999; assert(!M.age(cheia, { t: 'melhora', id: 'prat5' }, manha).ok); compra(cheia, ...D.MELHORIAS.map(m => m.id)); assert.equal(cheia.slots.length, M.PLANTA.prat.length * 6); assert.equal(M.balcoes(cheia).length, M.PLANTA.balcoes.length);
    for (let i = 0; i < cheia.slots.length; i++) { const s = M.lugarSlot(i); assert(Math.abs(s.fx) < M.PLANTA.larg / 2 && Math.abs(s.fz) < M.PLANTA.fundo / 2, 'espaço ' + i + ' dentro da loja'); }
    // o ajudante leva as caixas do chão para as prateleiras sem perder nem criar mercadoria, e a caixa na mão dele não se perde ao guardar
    const a = M.criaLoja(2); compra(a, 'ajudante'); for (const p of ['gelo', 'doce', 'fichario']) M.age(a, { t: 'pede', p }, manha); anda(a, 8, manha); const q = total(a); let levou = 0; const ev = anda(a, 90, manha, () => { assert.equal(total(a), q); if (a.rep.cx && !levou) { levou = 1; const g = M.reabre(copia(M.retrato(a, 0, 50))); assert.equal(total(g), q, 'guardar com a caixa na mão'); assert.equal(g.rep, null); } });
    assert(levou); assert(ev.filter(e => e.t === 'ajudou').length >= 5); assert.equal(a.caixas.length, 0, 'não sobrou caixa no chão'); for (const p of ['mata', 'doce', 'gelo']) assert(a.slots.some(s => s?.p === p), p + ' na prateleira'); assert.equal(a.lado.fichario, 6, 'fichário ao lado do caixa');
    // o que a pessoa tirou da prateleira não volta para um espaço vazio
    const r = M.criaLoja(3); compra(r, 'ajudante'); r.caixas = []; M.age(r, { t: 'recolhe', i: 2 }, manha); M.age(r, { t: 'solta', x: 0, z: 2 }, manha); anda(r, 30, manha); assert.equal(r.slots[2], null); assert.equal(r.caixas.length, 1);
    // com você no caixa, o ajudante só repõe; sem você, ele atende quando a fila aperta
    for (const noCaixa of [true, false]) { const l = M.criaLoja(4); compra(l, 'ajudante'); l.fama = 80; l.caixas = []; const v = anda(l, 120, { ...aberta, noCaixa }, () => { for (const s of l.slots) if (s) s.q = 9; }).filter(e => e.t === 'venda').length; assert(noCaixa ? v === 0 : v > 5, 'vendas: ' + v); }
    // balcão comprado atende sozinho, ninguém fica preso na fila do balcão vazio e ninguém atravessa móvel
    const b = M.criaLoja(5); compra(b, 'balcao2', 'balcao3'); b.fama = 90; b.slots = b.slots.map(() => ({ p: 'mata', q: 12 })); const w = anda(b, 200, aberta, () => { for (const s of b.slots) s.q = 12; for (const c of b.cli) for (const [x, z, k] of M.PLANTA.balcoes) assert(!(Math.abs(c.x - x) < .35 && Math.abs(c.z - z) < k / 2), 'atravessou o balcão'); }); assert(w.filter(e => e.t === 'venda').length > 15); assert.equal(w.filter(e => e.t === 'cansou').length, 0);
    M.fechaPortas(b); for (const x of M.balcoes(b)) assert.deepEqual([x.fila, x.cx], [[], null]);
    // de noite a porta está fechada: ninguém entra, ninguém é expulso, e mesmo sem ninguém no caixa a loja esvazia antes de a noite acabar
    for (const mel of [[], ['balcao2'], ['ajudante']]) { const l = M.criaLoja(8); compra(l, ...mel); l.fama = 90; l.slots = l.slots.map(() => ({ p: 'mata', q: 12 })); anda(l, 60, { ...aberta, noCaixa: !mel.length }); const noite = { fase: 'noite', dia: 1, resta: 100 }, dentro = l.cli.filter(c => c.est !== 'sai' && c.tipo !== 'esperto').length, antes = l.hoje.clientes; assert(dentro > 2);
      const e = anda(l, 2, noite); assert(l.cli.some(c => c.est !== 'sai'), 'continuam comprando'); e.push(...anda(l, 97, noite)); assert.equal(e.filter(x => x.t === 'entra' || x.t === 'cansou').length, 0); assert.equal(l.cli.length, 0, 'a loja esvaziou: ' + mel); assert(l.hoje.clientes > antes, 'compraram depois de fechar'); }
    // loja guardada antes da loja crescer: abre com tudo, e as caixas vão para a entrega nova
    const o = M.criaLoja(6); compra(o, 'ajudante'); delete o.pl; delete o.mais; delete o.rep; o.caixas = [0, 1, 2].map(i => ({ id: 50 + i, p: 'gelo', q: 5, x: -4.25 + i * .62, z: 3, y: 0 })); const n = M.reabre(copia(o)); assert.equal(total(n), total({ ...o, rep: null })); assert.deepEqual(n.caixas.map(c => c.id), [50, 51, 52]); assert(n.caixas.every(c => c.x < -4 && c.z > 3.3)); anda(n, 20, manha);
    assert.equal(M.reabre(copia(M.retrato(b, 0, 9))).mais.length, 2, 'os balcões comprados voltam');
  },
  'Figurinha Rara: o preço da carta segue a raridade, e a vitrine de antes sobe junto': async () => {
    const M = await import('../docs/figurinha/regras/motor.js'), D = await import('../docs/figurinha/regras/dados.js'), copia = o => JSON.parse(JSON.stringify(o)), C = r => D.CARTAS.find(c => c.rar === r), ver = D.versao, todas = []; for (const n of [0, 1, 2, 3, 4]) for (const e of n ? [0] : [0, 1]) for (let f = 0; f < D.FOILS.length; f++) todas.push([n, e, f]);
    // mais estrelas, outro lado ou um acabamento melhor: sempre mais caro
    for (const [n, e, f] of todas) for (const lado of [0, 1]) for (let r = 0; r < 4; r++) { const p = D.precoBase(C(r), ver(lado, n, e, f)); if (r) assert(p > D.precoBase(C(r - 1), ver(lado, n, e, f))); if (lado) assert(p > D.precoBase(C(r), ver(0, n, e, f))); if (n) assert(p > D.precoBase(C(r), ver(lado, n - 1, 0, f))); if (f) assert(p > D.precoBase(C(r), ver(lado, n, e, 0))); }
    // o Ghost mais simples passa de qualquer carta sem Ghost da mesma criatura, tirando a Full Art e a EX em foil, e passa da lendária mutante sem acabamento
    for (const g of [2, 3]) { assert(D.precoBase(C(0), ver(0, 0, 0, g)) > D.precoBase(C(3), ver(1))); for (let r = 0; r < 4; r++) for (const f of [0, 1, 4, 5, 6]) assert(D.precoBase(C(r), ver(0, 0, 0, g)) > D.precoBase(C(r), ver(0, 0, 0, f))); }
    for (let dia = 1; dia < 60; dia++) assert(M.valor(7, dia, 'nuvarem', ver(0, 0, 0, 3)) > 200, 'Ghost barato no dia ' + dia);
    // loja guardada com os preços antigos: a margem da pessoa continua a mesma, e abrir de novo não sobe outra vez
    const l = M.criaLoja(7); delete l.pv; l.vit[0] = { id: 'nuvarem', v: ver(0, 0, 0, 3), preco: 26 }; l.vit[1] = { id: 'nuvarem', v: 0, preco: 4 }; const n = M.reabre(copia(l)); assert.equal(n.vit[0].preco, Math.round(26 * 430 / 30)); assert.equal(n.vit[1].preco, 4); assert.deepEqual(M.reabre(copia(M.retrato(n, 0, 9))).vit, n.vit);
    // carta cara continua tendo comprador
    let vendeu = 0; for (let s = 1; s < 9; s++) { const k = M.criaLoja(s), v = ver(0, 0, 0, 3), ctx = { fase: 'aberta', dia: 1, resta: 200 }; M.guarda(k, 'nuvarem', v); M.age(k, { t: 'expoe', id: 'nuvarem', v, preco: M.valor(s, 1, 'nuvarem', v) }, ctx); for (let t = 0; t < 250 && k.vit[0]; t += .05) { M.passo(k, .05, ctx); for (const c of k.cli) if (c.oferta) M.age(k, { t: 'responde', id: c.id, r: 'sim' }, ctx); } if (!k.vit[0]) vendeu++; } assert(vendeu >= 6, 'vendeu ' + vendeu + ' de 8');
  },
  'Figurinha Rara: na mesa de trocas, o cliente abre o pacote que comprou e a loja compra a carta abaixo do valor': async () => {
    const M = await import('../docs/figurinha/regras/motor.js'), D = await import('../docs/figurinha/regras/dados.js'), copia = o => JSON.parse(JSON.stringify(o)), aberta = { fase: 'aberta', dia: 3, resta: 200 };
    const loja = (s, paga = 70) => { const l = M.criaLoja(s); l.fama = 70; l.din = 99999; l.dia = 3; M.age(l, { t: 'melhora', id: 'balcao2' }, aberta); M.age(l, { t: 'taxas', paga }, aberta); return l; };
    // até a primeira oferta; no caminho ninguém atravessa a mesa nem senta no lugar do outro
    const dia = (l, seg, cada = () => {}) => { const ev = []; for (let t = 0; t < seg; t += .05) { for (const s of l.slots) if (s) s.q = 9; ev.push(...M.passo(l, .05, aberta)); const v = l.cli.filter(c => c.est === 'troca'); assert(v.length <= 2 && new Set(v.map(c => c.lug)).size === v.length, 'um por lugar'); for (const c of l.cli) assert(!(Math.abs(c.x - M.PLANTA.troca[0]) < .55 && Math.abs(c.z - M.PLANTA.troca[1]) < .4), 'atravessou a mesa'); if (cada(l)) break; } return ev; }, quer = l => l.cli.find(c => c.venda);
    let compras = 0, recusas = 0; for (let s = 1; s < 13; s++) { const l = loja(s); dia(l, 250, quer); const c = quer(l); assert(c, 'ninguém ofereceu na loja ' + s); const v = { ...c.venda }; assert.equal(v.val, M.valor(l.semente, 3, v.id, v.ver)); assert(v.val >= D.TROCA.minimo); assert(v.v >= Math.round(v.val * .7) && v.v <= Math.round(v.val * .85) + 1, `${v.v} de ${v.val}`); assert(c.pac.cartas.some(k => k.id === v.id && k.v === v.ver), 'a carta saiu do pacote dele');
      const din = l.din, tinha = l.tem[v.id]?.[v.ver] | 0, r = M.age(l, { t: 'compra', id: c.id, r: s % 2 ? 'sim' : 'menos' }, aberta); assert(r.ok); if (r.recusou) { recusas++; assert.equal(l.din, din); } else { compras++; assert.equal(l.din, din - r.pagou); assert(r.pagou < v.val); assert.equal(l.tem[v.id][v.ver], tinha + 1); assert(l.alb[v.id][v.ver & 1]); assert.equal(l.hoje.compradas, 1); assert(M.age(l, { t: 'expoe', id: v.id, v: v.ver, preco: Math.round(v.val * l.revende / 100) }, aberta).ok); }
      assert(!M.age(l, { t: 'compra', id: c.id, r: 'sim' }, aberta).ok, 'não vende duas vezes'); assert.equal(c.est, 'sai'); dia(l, 25, l => !l.cli.includes(c)); assert(!l.cli.includes(c), 'foi embora'); } assert(compras >= 6 && recusas >= 1, compras + ' e ' + recusas);
    // sem dinheiro não compra; sem resposta ele vai embora; pagando mais, mais gente oferece
    const p = loja(2); dia(p, 250, quer); const c = quer(p), n = JSON.stringify(p.tem); p.din = 0; assert(!M.age(p, { t: 'compra', id: c.id, r: 'sim' }, aberta).ok); assert(c.venda); dia(p, 60, () => !c.venda); assert(!c.venda); assert.equal(JSON.stringify(p.tem), n);
    const ofertas = paga => { let q = 0; for (let s = 1; s < 25; s++) q += dia(loja(s, paga), 220).filter(e => e.t === 'querVender').length; return q / 24; }, [pouco, normal, muito] = [40, 70, 90].map(ofertas); assert(pouco < normal && normal < muito, [pouco, normal, muito].join()); assert(normal > 3 && normal < 14, 'ofertas por dia: ' + normal);
    M.age(p, { t: 'taxas', paga: 999, revende: 1 }, aberta); assert.deepEqual([p.paga, p.revende], [90, 70], 'limites');
    // fechar a loja ou guardar no meio da conversa: o pacote já foi pago, então não volta para a prateleira
    const f = loja(4); dia(f, 250, quer); for (const c of f.cli) if (c.est !== 'troca') { c.est = 'sai'; c.itens = []; c.furto = []; } const q = D.PRODUTOS.reduce((n, p) => n + M.estoque(f, p.id), 0), g = M.reabre(copia(M.retrato(f, 1, 90))); assert.equal(D.PRODUTOS.reduce((n, p) => n + M.estoque(g, p.id), 0), q); assert.equal(g.cli.length, 0); M.fechaPortas(f); assert.equal(D.PRODUTOS.reduce((n, p) => n + M.estoque(f, p.id), 0), q);
    // anoiteceu com gente na mesa: quem já sentou termina e sai sozinho, e ninguém mais senta
    for (let s = 1; s < 9; s++) { const l = loja(s); dia(l, 250, quer); let t = 0; for (; t < 100 && l.cli.some(c => c.est === 'troca'); t += .05) M.passo(l, .05, { fase: 'noite', dia: 3, resta: 100 - t }); assert(t < 50, 'a mesa esvaziou em ' + t); }
    // loja guardada antes da mesa existir
    const o = M.criaLoja(6); delete o.paga; delete o.revende; delete o.hoje.compradas; o.caixas = [{ id: 90, p: 'rio', q: 5, x: -4, z: -1.5, y: 0 }]; const a = M.reabre(copia(o)); assert.deepEqual([a.paga, a.revende], [70, 95]); assert.equal(a.caixas.length, 1); assert(a.caixas[0].z > 3, 'a caixa saiu de baixo da mesa');
  },
  'Figurinha Rara: concorrência, gerente de preços, repositor que segue a moda e venda extra no caixa': async () => {
    const M = await import('../docs/figurinha/regras/motor.js'), Q = await import('../docs/figurinha/regras/equipe.js'), D = await import('../docs/figurinha/regras/dados.js'), copia = o => JSON.parse(JSON.stringify(o)), total = l => D.PRODUTOS.reduce((n, p) => n + M.estoque(l, p.id), 0);
    const ctx = (fase, l, n = 2) => ({ fase, dia: l.dia, resta: 200, conc: Array.from({ length: n }, (_, i) => ({ nome: Q.nomeRival(i), pr: Q.precosRival(l.semente, i, l.dia) })) }), anda = (l, s, c, cada = () => {}) => { const ev = []; for (let t = 0; t < s; t += .05) { ev.push(...M.passo(l, .05, c)); cada(); } return ev; }, contrata = (l, id, n = 1) => { const d = l.din; l.din = 99999; for (let i = 0; i < n; i++) assert(M.age(l, { t: 'melhora', id }, {}).ok, id); l.din = d; };
    // cada um sobe um nível por vez, cobra o preço certo e para no último; vendedor só com balcão; loja antiga com ajudante começa no nível 1
    for (const e of D.EQUIPE) { const l = M.criaLoja(1); l.din = 99999; if (e.pede) { assert(!M.age(l, { t: 'melhora', id: e.id }, {}).ok); assert(M.age(l, { t: 'melhora', id: e.pede }, {}).ok); } for (let n = Q.nivel(l, e.id); n < e.niveis.length; n++) { const d = l.din; assert(M.age(l, { t: 'melhora', id: e.id }, {}).ok); assert.equal(d - l.din, e.niveis[n].preco); assert.equal(Q.nivel(l, e.id), n + 1); } assert(!M.age(l, { t: 'melhora', id: e.id }, {}).ok); assert.equal(Q.nivel(M.reabre(copia(M.retrato(l, 0, 9))), e.id), e.niveis.length); }
    const v = M.criaLoja(2); v.mel = { ajudante: 1, balcao2: 1 }; const va = M.reabre(copia(v)); assert.equal(Q.nivel(va, 'ajudante'), 1); assert.equal(Q.nivel(va, 'vendedor'), 1);
    // o preço chega à sala e volta igual, e lixo não entra
    assert.deepEqual(Q.lePrecos(Q.mandaPrecos(v)), Object.fromEntries(D.PRODUTOS.filter(p => M.estoque(v, p.id)).map(p => [p.id, v.precos[p.id]]))); assert.deepEqual(Q.lePrecos('x,-3,1e9,<b>'), {});
    // barato traz gente, caro afasta; sem outra loja nada muda
    const m = M.criaLoja(3), c = ctx('manha', m), poe = k => { for (const p of D.PRODUTOS) m.precos[p.id] = Math.round(p.ref * k); return Q.movimento(m, c.conc); }; assert(poe(.8) > 1.05 && poe(1.3) < .95); assert.equal(Q.movimento(m, []), 1);
    // gerente: segue a moda, não passa muito da loja mais barata, respeita o preço da pessoa e o devolve quando ela pede
    for (let s = 1; s < 20; s++) { const l = M.criaLoja(s), k = ctx('manha', l), na = M.modaPac(s, 1); contrata(l, 'gerente', 2); M.age(l, { t: 'preco', p: 'doce', v: 33 }, k); M.guarda(l, 'nuvarem', 0); M.age(l, { t: 'expoe', id: 'nuvarem', v: 0, preco: 900 }, k); anda(l, .1, k); assert.equal(l.precos.doce, 33); assert(l.vit[0].preco < 50, 'carta pelo valor'); for (const p of D.PRODUTOS) if (p.id !== 'doce') assert(l.precos[p.id] > p.custo && l.precos[p.id] <= Q.maisBarata(k.conc, p.id).v * 1.2 + 1, p.id); assert(Q.precoIdeal(l, na, []) > D.PRODUTO[na].ref); M.age(l, { t: 'devolve', p: 'doce' }, k); anda(l, .1, k); assert(l.precos.doce < 20); }
    // com a prateleira cheia, o gerente lucra mais que quem cobra caro
    const lucro = g => { let n = 0; for (let s = 1; s < 7; s++) { const l = M.criaLoja(s); l.fama = 60; contrata(l, 'balcao2'); contrata(l, 'faxina', 2); if (g) contrata(l, 'gerente', 3); else for (const p of D.PRODUTOS) l.precos[p.id] = Math.round(p.ref * 1.3); const k = ctx('aberta', l); l.slots = l.slots.map((_, i) => ({ p: D.PRODUTOS[i % D.PRODUTOS.length].id, q: 6 })); anda(l, 250, k, () => { for (const b of l.slots) { n -= D.PRODUTO[b.p].custo * (6 - b.q); b.q = 6; } }); n += l.din - D.DINHEIRO; } return n; }; const A = lucro(1), B = lucro(0); assert(A > B * 1.15, A + ' x ' + B);
    // repositor: compra sozinho sem passar da reserva, põe a moda na prateleira mesmo cheia e não cria nem perde mercadoria
    const a = M.criaLoja(5); contrata(a, 'ajudante', 2); a.din = 700; M.age(a, { t: 'ordem', reserva: 250 }, {}); const ka = ctx('manha', a), na = M.modaPac(5, 1); a.slots = a.slots.map(() => ({ p: na === 'mata' ? 'gelo' : 'mata', q: 12 })); let antes = total(a); anda(a, 150, ka, () => { assert(a.din >= 250); }); assert(a.hoje.gasto > 0); assert(a.slots.filter(s => s?.p === na).length >= 2, 'a moda ganhou espaço'); const pago = D.PRODUTOS.reduce((n, p) => n + (M.estoque(a, p.id) + a.chegando.filter(x => x.p === p.id).length * p.caixa) * p.custo, 0) - a.hoje.gasto; M.age(a, { t: 'ordem', compra: false }, {}); const g = a.hoje.gasto; a.din = 5000; antes = total(a) + a.chegando.reduce((n, x) => n + D.PRODUTO[x.p].caixa, 0); anda(a, 60, ka); assert.equal(a.hoje.gasto, g, 'mandou parar'); assert.equal(total(a), antes); assert(pago > 0);
    // caixa: uma oferta por cliente, sai do estoque, entra na conta e precisa ser passada; sem estoque não dá
    let sim = 0, nao = 0; for (let s = 1; s < 40; s++) { const l = M.criaLoja(s), k = { ...ctx('aberta', l), noCaixa: true }; for (let t = 0; t < 120 && !l.cx; t += .05) M.passo(l, .05, k); if (!l.cx) continue; const q = total(l), t0 = l.cx.total; assert(!M.age(l, { t: 'oferece', p: 'fichario' }, k).ok, 'sem estoque'); assert(!M.age(l, { t: 'oferece', p: 'mata' }, k).ok); assert(M.age(l, { t: 'bipa' }, k).ok); assert(M.age(l, { t: 'oferece', p: 'capinha' }, k).ok); assert(!M.age(l, { t: 'oferece', p: 'capinha' }, k).ok, 'uma vez só'); if (l.cx.of.sim) { sim++; assert.equal(total(l), q - 1); assert.equal(l.cx.total, t0 + l.precos.capinha); assert(!l.cx.pronto && l.cx.pago >= l.cx.total); } else { nao++; assert.equal(l.cx.total, t0); } while (!l.cx.pronto) M.age(l, { t: 'bipa' }, k); const d = l.din, tt = l.cx.total; assert(M.age(l, { t: 'cobra', troco: l.cx.pago - tt }, k).ok); assert.equal(l.din, d + tt); } assert(sim > 5 && nao > 3, sim + ' e ' + nao);
    // segurança pega na porta, faxina limpa
    const z = M.criaLoja(9); contrata(z, 'seguranca', 2); contrata(z, 'faxina'); z.fama = 90; z.dia = 2; z.slots = z.slots.map(() => ({ p: 'mata', q: 12 })); const ez = anda(z, 900, { ...ctx('aberta', z), dia: 2 }, () => { for (const s of z.slots) s.q = 12; }); const pg = ez.filter(e => e.t === 'pegou').length, fu = ez.filter(e => e.t === 'furto').length; assert(pg > 3 && pg > fu * 3, pg + ' pegos, ' + fu + ' furtos'); z.suj = [{ id: 1, x: -3, z: 2, k: 0, a: 0 }]; z.cli = []; anda(z, 20, ctx('manha', z)); assert.equal(z.suj.length, 0);
  },
  'Figurinha Rara: capinhas e fichários ficam ao lado do caixa, e a loja de antes passa os dela para lá': async () => {
    const M = await import('../docs/figurinha/regras/motor.js'), D = await import('../docs/figurinha/regras/dados.js'), copia = o => JSON.parse(JSON.stringify(o)), manha = { fase: 'manha', dia: 1, resta: 150 }, aberta = { fase: 'aberta', dia: 1, resta: 200 }, EX = ['capinha', 'fichario'], anda = (l, s, c, cada = () => {}) => { const ev = []; for (let t = 0; t < s; t += .05) { ev.push(...M.passo(l, .05, c)); cada(); } return ev; };
    // à mão: só capinha e fichário entram ali, eles não entram na prateleira, e o que não cabe continua na caixa
    const l = M.criaLoja(1); assert(!l.slots.some(s => s && M.ehExtra(s.p))); assert.deepEqual(l.lado, { capinha: 8, fichario: 0 }); assert(!M.age(l, { t: 'lado' }, manha).ok); l.mao = { id: 90, p: 'gelo', q: 12 }; assert(!M.age(l, { t: 'lado' }, manha).ok); l.mao = { id: 91, p: 'capinha', q: 15 }; assert(!M.age(l, { t: 'repoe', i: 3 }, manha).ok); assert(M.age(l, { t: 'lado' }, manha).ok); assert.equal(l.lado.capinha, M.cabeLado('capinha')); assert.equal(l.mao.q, 3); assert(!M.age(l, { t: 'lado' }, manha).ok, 'cheio'); l.mao = { id: 92, p: 'fichario', q: 6 }; assert(M.age(l, { t: 'lado' }, manha).ok); assert.equal(l.mao, null); assert.equal(l.lado.fichario, 6);
    // loja guardada com eles na prateleira: nada some, o que passa do que cabe vai em caixas para a entrega, e abrir de novo não muda nada
    const v = M.criaLoja(3); delete v.lado; v.slots[2] = { p: 'capinha', q: 10 }; v.slots[3] = { p: 'capinha', q: 10 }; v.slots[6] = { p: 'capinha', q: 7 }; v.slots[7] = { p: 'fichario', q: 4 }; v.caixas.push({ id: 80, p: 'fichario', q: 6, x: 5.3, z: -1.1, y: 0 }); const n = M.reabre(copia(v)); for (const p of D.PRODUTOS) assert.equal(M.estoque(n, p.id), M.estoque(v, p.id), p.id);
    assert.deepEqual(n.lado, { capinha: 20, fichario: 4 }); assert.equal(n.caixas.filter(c => c.p === 'capinha').reduce((s, c) => s + c.q, 0), 7); assert(n.caixas.every(c => c.x < 0), 'nenhuma caixa debaixo do móvel'); assert(!n.slots.some(s => s && M.ehExtra(s.p))); const o = M.reabre(copia(M.retrato(n, 0, 9))); assert.deepEqual([o.slots, o.lado, o.caixas], [n.slots, n.lado, n.caixas]); assert.deepEqual(M.reabre({ ...copia(v), lado: { capinha: 'x', fichario: -3 } }).lado, { capinha: 20, fichario: 4 });
    // a venda no caixa sai dali e de nenhum outro lugar; caixa no chão não conta, e quem desiste da fila devolve ali
    const c = M.criaLoja(4), kc = { ...aberta, noCaixa: true }; c.caixas.push({ id: 70, p: 'fichario', q: 6, x: 0, z: 2, y: 0 }); for (let t = 0; t < 200 && !c.cx; t += .05) M.passo(c, .05, kc); assert(c.cx); assert(!M.age(c, { t: 'oferece', p: 'fichario' }, kc).ok); for (let i = 0; i < 60 && !c.cx.of?.sim; i++) { c.cx.of = null; assert(M.age(c, { t: 'oferece', p: 'capinha' }, kc).ok); } assert(c.cx.of.sim); assert.equal(c.lado.capinha, 7); c.cli.find(k => k.id === c.cx.cli).espera = 999; M.passo(c, .05, kc); assert.equal(c.lado.capinha, 8, 'voltou para o lugar');
    // todos os balcões e o ajudante vendem dali, e o ajudante inteligente compra e repõe sem nunca passar do que cabe; ninguém atravessa o móvel
    const g = M.criaLoja(5); g.din = 99999; for (const id of ['balcao2', 'balcao3', 'ajudante', 'ajudante']) assert(M.age(g, { t: 'melhora', id }, manha).ok, id); g.fama = 90; const ev = anda(g, 400, aberta, () => { for (const s of g.slots) if (s) s.q = CAP(s.p); for (const p of EX) assert(g.lado[p] >= 0 && g.lado[p] <= M.cabeLado(p) + 2, p + ': ' + g.lado[p]); for (const k of [...g.cli, g.rep]) assert(!(Math.abs(k.x - M.PLANTA.lado[0]) < .25 && Math.abs(k.z - M.PLANTA.lado[1]) < .28), 'atravessou o móvel'); });
    for (const p of EX) { assert(ev.some(e => e.t === 'ajudou' && e.i === p), 'repôs ' + p); assert(ev.some(e => e.t === 'aceitou' && e.p === p), 'vendeu ' + p); } assert(!g.slots.some(s => s && M.ehExtra(s.p))); assert(g.hoje.extras > 50);
    function CAP(p) { return M.CAPAC(p); }
  },
  'Figurinha Rara: um pacote por coleção, sem repetida dentro, e a loja de antes abre com o estoque convertido': async () => {
    const M = await import('../docs/figurinha/regras/motor.js'), D = await import('../docs/figurinha/regras/dados.js'), copia = o => JSON.parse(JSON.stringify(o)), REINOS = Object.keys(D.LUGARES);
    assert.equal(D.PACOTES.length, 3); assert.deepEqual(D.PRODUTOS.filter(p => p.tipo === 'pacote').map(p => p.id), D.PACOTES.map(p => p.id)); for (const g of REINOS) assert.equal(D.PACOTE[D.pacoteDe(g)].col, D.LUGARES[g].col);
    // 7 criaturas diferentes, todas da coleção, e a última é nova enquanto faltar alguma daquela raridade; juntando pacotes, a coleção fecha
    for (const p of D.PACOTES) { const l = M.criaLoja(11 + p.col); let n = 0; while (M.conta(l.alb, 0, p.col) < p.quantas && n++ < 1500) { const cs = M.sorteia(l, p.id, l.alb), u = cs[6], r = D.CARTA[u.id].rar; assert.equal(new Set(cs.map(c => c.id)).size, 7); assert(cs.every(c => D.CARTA[c.id].col === p.col)); assert(D.partes(u.v).foil > 0); if (l.alb[u.id]?.[u.v & 1]) assert(!D.CARTAS.some(k => k.col === p.col && k.rar === r && !l.alb[k.id]?.[u.v & 1] && !cs.some(c => c.id === k.id)), 'havia uma nova'); for (const c of cs) M.guarda(l, c.id, c.v); } assert.equal(M.conta(l.alb, 0, p.col), p.quantas); assert(n < 700, n + ' pacotes'); }
    // quem abre sem álbum (o cliente) não recebe o que falta para você
    const c = M.criaLoja(5); M.age(c, { t: 'abre', p: 'mata' }, {}); assert(c.hoje.pacotes === 1 || c.aberto === 1);
    // loja com um pacote por reino: nada some, nada muda de lugar, o preço é a média pelo estoque e o preço da pessoa continua dela
    const v = M.criaLoja(7); delete v.pk; v.slots = v.slots.map((_, i) => ({ p: REINOS[i % 15], q: i + 1 })); v.slots[11] = { p: 'capinha', q: 3 }; v.caixas = REINOS.map((p, i) => ({ id: 100 + i, p, q: 12, x: i, z: 0, y: 0 })); v.mao = { id: 200, p: 'neon', q: 7, x: 0, z: 0, y: 0 }; v.chegando = [{ p: 'ninho', t: 3 }]; v.precos = { ...Object.fromEntries(REINOS.map(g => [g, 10])), neon: 20, capinha: 9, fichario: 22 }; v.meu = { neon: 1, capinha: 1 }; v.alb = { trovante: [1, 0] }; v.tem = { trovante: { 0: 2 } };
    const qtd = (l, col) => [...l.slots, ...l.caixas, l.mao, ...l.chegando.map(x => ({ p: x.p, q: 12 }))].filter(x => x && D.LUGARES[x.p]?.col === col).reduce((n, x) => n + x.q, 0), n = M.reabre(copia(v));
    for (const k of [1, 2, 3]) assert.equal(qtd(n, k), qtd(v, k)); n.slots.forEach((s, i) => assert.deepEqual(s, i === 11 ? null : { p: D.pacoteDe(v.slots[i].p), q: v.slots[i].q })); assert.equal(M.estoque(n, 'capinha'), M.estoque(v, 'capinha')); assert.deepEqual(n.caixas.map(x => [x.id, x.q, x.x]), v.caixas.map(x => [x.id, x.q, x.x])); assert.equal(n.chegando[0].p, 'doce'); assert.equal(n.mao.p, 'gelo');
    assert.equal(n.precos.mata, 10); assert(n.precos.gelo > 10 && n.precos.gelo < 20); assert.equal(n.precos.capinha, 9); assert.deepEqual(Object.keys(n.precos).sort(), D.PRODUTOS.map(p => p.id).sort()); assert.deepEqual(n.meu, { gelo: 1, capinha: 1 }); assert.deepEqual([n.alb, n.tem, n.din], [v.alb, v.tem, v.din]);
    n.precos.gelo = 17; const o = M.reabre(copia(M.retrato(n, 0, 9))); assert.deepEqual([o.slots, o.precos], [n.slots, n.precos], 'abrir de novo não muda nada'); o.slots[0] = { p: 'rio', q: 4 }; assert.deepEqual(M.reabre(copia(o)).slots[0], { p: 'mata', q: 4 }, 'voltou de um jogo antigo'); assert.equal(M.reabre(copia(o)).precos.gelo, 17);
    // Meia-Noite: 3 cartas, sempre uma secreta e nenhuma fofa; as fantasias saem no pacote fofo
    const z = M.criaLoja(21); for (let i = 0; i < 400; i++) { const cs = M.sorteiaMeianoite(z); assert.equal(cs.length, 3); assert(cs[2].v & 1); assert(cs.every(c => D.CARTA[c.id].col !== 3)); } let fan = 0; for (let i = 0; i < 2000; i++) fan += M.sorteia(z, 'doce').filter(c => c.v & 1).length; assert(fan > 450 && fan < 720, fan + ' fantasias');
    // o pacote da moda é o que tem o reino da moda
    for (let d = 1; d < 40; d++) assert.equal(M.modaPac(3, d), D.pacoteDe(M.moda(3, d)));
  },
});
