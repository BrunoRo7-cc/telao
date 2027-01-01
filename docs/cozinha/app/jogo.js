// Junta tudo: motor, ajudantes, rede, mundo, tela e som. Aqui não há regra de jogo nem desenho, só a ordem das coisas.
// Um módulo que falhar é avisado uma vez no console e o resto segue.
import * as dados from '../regras/dados.js';
import * as motor from '../regras/motor.js';
import { ambiente } from '../regras/ambiente.js';
import * as fases from '../fases/fases.js';
import { Sala } from './rede.js';
import { criaEntrada } from './entrada.js';
import * as teclas from './teclas.js';

const P = new URLSearchParams(location.search), pai = P.has('sala') && window.parent !== window ? window.parent : null, $ = id => document.getElementById(id);
const manda = m => pai?.postMessage({ cozinha: 1, ...m }, '*');
const falhas = {}, tenta = (nome, f, senao) => { try { return f(); } catch (e) { falhas[nome] = (falhas[nome] || 0) + 1; if (falhas[nome] === 1) console.error('jogo: ' + nome, e?.stack || e); return senao; } };
const pega = async (url, nome) => { try { const m = await import(url); if (nome && !m[nome]) throw new Error('falta ' + nome); return m; } catch (e) { console.warn('jogo: ' + url + ' não abriu', e.message); return null; } };
const guarda = { le: () => { try { return JSON.parse(localStorage.getItem('cqq-estrelas')) || {}; } catch { return {}; } }, poe: v => { try { localStorage.setItem('cqq-estrelas', JSON.stringify(v)); } catch { /* quadro isolado: quem guarda é o Telão */ } if (pai) manda({ k: 'guarda', v: { estrelas: v } }); } };
// os controles de cada um: aqui no navegador, e no Telão quando o jogo roda dentro dele
const controles = { ...teclas, mapas: teclas.padrao(), poe(m, guardar = true) { m = teclas.confere(m); if (!m) return; controles.mapas = m; entrada.mapas(m); if (!guardar) return; const v = teclas.ehPadrao(m) ? null : m; try { localStorage.setItem('cqq-teclas', JSON.stringify(v)); } catch { /* quadro isolado: quem guarda é o Telão */ } if (pai) manda({ k: 'guarda', v: { teclas: v } }); } };
document.title = dados.NOME;

const [mTela, mSom, mRet, mIco, mBots, mMundo] = await Promise.all([pega('../tela/tela.js', 'criaTela'), pega('../som/som.js', 'criaSom'), pega('../bonecos/retratos.js', 'RETRATOS'), pega('../objetos/icones.js', 'ICONES'), pega('../fases/bots.js', 'pensa'), pega('../mundo/mundo.js', 'criaMundo')]);
const som = mSom && tenta('som', () => mSom.criaSom()), canvas = $('mundo');
const tela = mTela && tenta('tela', () => mTela.criaTela({ raiz: $('tela'), dados, fases: fases.FASES, retratos: mRet?.RETRATOS || null, icones: mIco?.ICONES || null, som, controles, proximo: motor.proximo, mundoDe: motor.mundoDe, ambiente }));
if (!tela) { $('erro').hidden = false; $('erro').textContent = 'A cozinha não abriu neste navegador. Atualize a página para tentar de novo.'; }

const entrada = criaEntrada({ ativo: () => !tela?.ocupada?.(), agora: naMao, mira: miraEm });
try { controles.poe(JSON.parse(localStorage.getItem('cqq-teclas')), false); } catch { /* idem */ } let pegouTeclas = false;
/* para o botão que faz várias coisas: o que a pessoa daqui tem na mão e na frente. Quem não conduz pergunta à própria previsão */
function quemE(k) { const E = sala.conduz ? sala.E : sala.P, id = E && sala.meus().find(i => (sala.lugares[+i.slice(1)]?.local || 0) === k), c = id && E.coz.find(c => c.id === id); return c ? { E, c } : null; }
/* ponto da cozinha debaixo do ponteiro. Um colega vale pelo corpo inteiro; um balcão vale pelo tampo, que é o que se vê */
function miraEm(px, py, k) {
  const q = quemE(k); if (!q || !mundo?.ponto) return null; const { E, c } = q, V = sala.retrato() || E; let perto = null, d0 = 1;
  for (const o of V.coz) if (o.id !== c.id && !o.caiu && !o.voo) { const w = motor.mundoDe(E, sala.fase, o), a = mundo.projeta(w.x, .1, w.z).slice(), b = mundo.projeta(w.x, 1.4, w.z).slice(), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * (b[0] - a[0]) + (py - a[1]) * (b[1] - a[1])) / l / l)), d = Math.hypot(a[0] + (b[0] - a[0]) * t - px, a[1] + (b[1] - a[1]) * t - py) / (l * .32); if (d < d0) { d0 = d; perto = [w.x, w.z]; } }
  if (perto) return perto;
  const alto = mundo.ponto(px, py, .93); if (alto && E.est.some(s => { const w = motor.mundoDe(E, sala.fase, s); return Math.abs(w.x - alto[0]) <= .5 && Math.abs(w.z - alto[1]) <= .5; })) return alto;
  return mundo.ponto(px, py, 0);
}
function naMao(k) {
  const q = quemE(k); if (!q) return null; const { E, c } = q;
  const s = c.alvo && E.est.find(e => e.id === c.alvo), t = c.mao?.t, r = s && (t === 'ing' || t === 'lenha') && !['tabua', 'pilao', 'liquidificador'].includes(s.e) && miraEm(entrada.rato.x, entrada.rato.y, k), w = r && motor.mundoDe(E, sala.fase, s); return { longe: !!r && Math.hypot(r[0] - w.x, r[1] - w.z) > 1.3, mao: !t ? '' : t === 'ing' || t === 'lenha' ? 'leve' : t === 'extintor' ? t : 'outra', alvo: !!c.alvo, usa: !!s && motor.usavel(s), fogo: E.est.some(e => e.fogo > 0), cheio: c.jeito >= 1 };
}
let mundo = null, carregando = '', pronta = '', fundo = null, muda = false, gente = null, ultimoModo = null, avisouMudo = false, visivel = true, estrelas = '';
const sala = new Sala({
  dados, fases, motor, pensa: mBots?.pensa || (() => null), manda, sorte: () => crypto.getRandomValues(new Uint32Array(1))[0],
  aoCena: cena, aoEvento: evento, aoErro: t => tenta('aviso', () => tela?.aviso(t)), aoMudar: mudou,
});
Object.assign(sala.guardadas, guarda.le());

// ---------- do jogo para a tela, o mundo e o som ----------
const TREME = { pega: [.1, .3, 40], larga: [.1, .2, 35], poe: [.15, .2, 40], corre: [.25, .15, 70], esbarra: [.6, .4, 120], arremessa: [.35, .3, 80], pega_no_ar: [.4, .5, 90], corta_passo: [0, .25, 30], soca_passo: [.3, .1, 45], cortou: [.2, .5, 60], socou: [.4, .4, 70], errou: [.3, 0, 90], entrega: [.5, .7, 180], atropela: [1, .8, 300], caiu: [.8, .6, 250], jeito: [.6, .9, 250] };
function evento(ev, estado) {
  const meus = sala.meus(); prova?.evento?.(ev);
  tenta('mundo.evento', () => mundo?.evento(ev, estado)); tenta('tela.evento', () => tela?.evento(ev, estado)); tenta('som.evento', () => som?.evento(ev, estado, meus));
  const k = meus.indexOf(ev.c); if (k >= 0 && TREME[ev.t]) entrada.vibra(sala.lugares[+ev.c.slice(1)]?.local ?? 0, ...TREME[ev.t]);
}
function cena(c, eu) {
  tenta('tela.cena', () => tela?.cena(c, eu)); entrada.locais(Math.max(1, eu.lugares.length));
  const e = JSON.stringify(c.mesa.estrelas || {}); if (e !== estrelas) { estrelas = e; guarda.poe(c.mesa.estrelas || {}); }
  if (c.modo === 'jogo') { if (c.partida !== pronta && c.partida !== carregando) carrega(c.partida); else if (c.partida === pronta) aguarda(); }
  else { if (carregando) { carregando = ''; tenta('tela', () => tela?.carregando(1, null)); } if (c.modo === 'mesa') { if (ultimoModo !== 'mesa') { pronta = ''; tenta('som', () => som?.musica('menu')); } cenario(c.mesa.fase); time(); } else if (ultimoModo !== 'fim') setTimeout(() => { if (sala.cena?.modo === 'fim') tenta('som', () => som?.musica('fim')); }, 2500); /* o evento 'fim' já toca a fanfarra e troca a música; isto é só para quem não o ouviu */ }
  ultimoModo = c.modo;
}
function mudou(eu) {
  const n = eu.gente.map(p => p.nome); if (gente && eu.sala) { for (const x of n) if (!gente.includes(x)) tenta('aviso', () => tela?.aviso(x + ' entrou na cozinha')); for (const x of gente) if (!n.includes(x)) tenta('aviso', () => tela?.aviso(x + ' saiu; um ajudante segue no lugar')); } gente = n;
  if (sala.cena) { tenta('tela.cena', () => tela?.cena(sala.cena, eu)); if (sala.cena.modo === 'jogo' && sala.cena.partida === pronta) aguarda(); }
}
/* o time de pé no vão do meio da mesa. Espera a tela se arrumar para medir o vão; o mundo só refaz o lugar que mudou */
const vao = () => { const r = s => document.querySelector('.tela-mesa ' + s)?.getBoundingClientRect(), a = r('.cardapio'), b = r('.mando'), c = r('.rota'), d = r('.carroceria'); return a && b && c && d ? { esq: a.right, dir: innerWidth - b.left, topo: c.bottom, base: innerHeight - d.top } : {}; };
let pedeTime = 0; function time() { if (!mundo || pedeTime) return; pedeTime = setTimeout(() => { pedeTime = 0; if (sala.cena?.modo === 'mesa') tenta('vitrine', () => mundo?.vitrine(sala.cena.mesa.lugares, vao())); }, 30); }
/* a parada escolhida aparece atrás da mesa, sem recomeçar a cada clique */
let esperaCenario = 0, fazendo = Promise.resolve();
function cenario(id) { const tema = fases.fase(id)?.tema; if (!mundo || !tema || tema === fundo) return; clearTimeout(esperaCenario); esperaCenario = setTimeout(() => { if (sala.cena?.modo !== 'mesa' || fundo === tema) return; fundo = tema; fazendo = Promise.resolve(tenta('mundo.menu', () => mundo.menu(tema))).catch(e => console.warn('menu', e)); }, 180); }
async function carrega(partida) {
  carregando = partida; clearTimeout(esperaCenario); tenta('tela', () => tela?.carregando(0, 'Acendendo o fogo')); tenta('som', () => som?.prepara?.(sala.fase.tema)); const t0 = performance.now();
  try { if (!mundo) await nasceMundo; fundo = null; if (carregando !== partida) return; await mundo?.prepara(sala.fase, sala.retrato(), (f, t) => { if (carregando === partida) tela?.carregando(f, t); }); await mundo?.menu(null); } catch (e) { console.error('jogo: carregar', e?.stack || e); }
  if (carregando !== partida || sala.cena?.partida !== partida) return; carregando = ''; pronta = partida; medidas.carga = Math.round(performance.now() - t0); tenta('som', () => som?.musica(sala.fase.tema)); sala.carreguei(partida); aguarda(); requestAnimationFrame(folgas);
}
function aguarda() { const c = sala.cena; if (carregando) return; if (c?.modo === 'jogo' && c.espera) { const q = sala.resumo().carregando; tenta('tela', () => tela?.carregando(1, q.length ? 'Esperando ' + q.join(', ') : 'Esperando o time chegar')); } else tenta('tela', () => tela?.carregando(1, null)); }

// ---------- da tela para o jogo ----------
tela?.aoPedir(o => {
  tenta('som', () => som?.acorda());
  if (o.t === 'qualidade') return void tenta('qualidade', () => mundo ? mundo.qualidade(o.v) : (qual = o.v)); if (o.t === 'tremor') { tremor = o.v; return void tenta('tremor', () => mundo?.tremor(o.v)); }
  if (o.t === 'sair') { if (pai) return manda({ k: 'sai' }); return sala.cena?.modo === 'mesa' ? tela.aviso('Para sair, feche esta janela.') : sala.pede({ t: 'mesa' }); }
  sala.pede(o);
});
tela?.toque(t => entrada.toque(t));
let qual = P.get('q') || tela?.ajustes?.().qualidade || 'auto', tremor = tela?.ajustes?.().tremor ?? true;

// ---------- o relógio: a tela desenha no ritmo dela, e um Worker segue contando quando a aba some ----------
const medidas = { quadros: [], carga: 0, desenho: 0, eventos: 0 }; let ultPasso = performance.now(), ultQuadro = ultPasso, prova = null;
const escondido = () => document.hidden || !visivel || !innerWidth; // ninguém está vendo: o jogo segue, o desenho e o som param
const le = k => prova?.le ? prova.le(k) : entrada.le(k);
function anda() { ultPasso = performance.now(); sala.teto = escondido() ? 1200 : 140; tenta('entrada', () => entrada.atualiza()); tenta('rede', () => sala.avanca(ultPasso, le)); }
function bate() { if (performance.now() - ultPasso > 30) anda(); }
try { const b = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),15)'], { type: 'text/javascript' })), w = new Worker(b); w.onmessage = bate; w.onerror = e => { e.preventDefault?.(); medidas.semWorker = true; }; } catch { medidas.semWorker = true; }
setInterval(bate, 50); // plano B; além disso, todo recado que chega também empurra o relógio
function quadro() {
  requestAnimationFrame(quadro); if (escondido()) { bate(); ultQuadro = performance.now(); return; } anda(); const agora = performance.now(), dt = (agora - ultQuadro) / 1000; ultQuadro = agora; medidas.quadros.push(dt * 1000); if (medidas.quadros.length > 1200) medidas.quadros.shift();
  const jogando = sala.cena?.modo !== 'mesa' && pronta === sala.cena?.partida, E = jogando ? tenta('retrato', () => sala.retrato(), null) : null, meus = E ? sala.meus() : [];
  tenta('mundo.quadro', () => mundo?.quadro(E, E ? sala.fase : null, dt, meus));
  if (E) { tenta('tela.quadro', () => tela?.quadro(E, sala.fase, meus, mundo ? mundo.projeta : semMundo)); tenta('som.quadro', () => som?.quadro?.(E, sala.fase, meus)); prova?.quadro?.(E, meus); }
  if (sala.mudo !== avisouMudo) { avisouMudo = sala.mudo; if (avisouMudo) tenta('aviso', () => tela?.aviso('A ligação falhou. Voltando para a cozinha…')); }
  medidas.desenho += (performance.now() - agora - medidas.desenho) * .05;
}
const semMundo = () => [0, 0, false];

// ---------- a janela ----------
function folgas() { tenta('margens', () => { const m = tela?.margens?.(); if (m) mundo?.margens?.(m); }); }
const mede = () => { mundo?.tamanho(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); if (pronta) requestAnimationFrame(folgas); };
addEventListener('resize', () => { if (innerWidth) mede(); time(); calado(); }); addEventListener('contextmenu', e => e.preventDefault());
const calado = () => { const on = escondido(); if (on !== muda) { muda = on; tenta('som', () => som?.mudo(on)); } };
document.addEventListener('visibilitychange', calado); for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => tenta('som', () => som?.acorda()), { capture: true, passive: true });

const nasceMundo = (async () => { if (!mMundo) return; try { mundo = await mMundo.criaMundo({ canvas, qualidade: qual }); mundo.tremor(tremor); mede(); if (sala.cena?.modo === 'mesa') { cenario(sala.cena.mesa.fase); time(); } } catch (e) { console.error('jogo: mundo', e?.stack || e); $('erro').hidden = false; $('erro').textContent = 'A placa de vídeo não abriu a cozinha. Feche outras abas pesadas e atualize a página.'; } })();
$('carga')?.classList.add('some'); setTimeout(() => $('carga')?.remove(), 500);

if (pai) {
  addEventListener('message', e => {
    const d = e.data; if (e.source !== pai || !objeto(d) || d.cozinha !== 1) return;
    tenta('recado', () => { sala.agora = performance.now(); if (d.k === 'papel') { sala.somaEstrelas(d.guarda?.estrelas); if (!pegouTeclas) { pegouTeclas = true; controles.poe(d.guarda?.teclas, false); } sala.papel(d); } else if (d.k === 'de') sala.recado(d.id, d.m); else if (d.k === 'rt') sala.rapido(d.id, d.m); else if (d.k === 'vista') { visivel = !!d.on; if (!d.on) entrada.solta(); calado(); } });
    bate();
  });
  // teclas que o jogo não usa seguem para o Telão, para os atalhos dele continuarem valendo
  const minhas = c => /^(Escape|Tab)$/.test(c) || entrada.usada(c) || tela?.ocupada?.() && /^(Space|Enter|Arrow\w+|Key[WASD])$/.test(c); // nos menus, estas movem o foco
  for (const n of ['keydown', 'keyup']) addEventListener(n, e => { if (!e.repeat && !e.target?.matches?.('input,select,textarea') && (e.ctrlKey || e.altKey || !minhas(e.code))) manda({ k: 'tecla', n, code: e.code, key: e.key, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey }); });
  addEventListener('blur', () => manda({ k: 'solta' })); manda({ k: 'pronto' });
} else sala.sozinho();
function objeto(v) { return !!v && typeof v === 'object'; }
requestAnimationFrame(quadro);

/* para as provas: J.prova = {le(local), quadro(E, meus), evento(ev)} */
window.J = { sala, entrada, tela, som, motor, fases, bots: mBots, medidas, falhas, get mundo() { return mundo; }, get prova() { return prova; }, set prova(v) { prova = v; }, get pronta() { return pronta; }, nasceMundo };
window.PRONTO = true;
