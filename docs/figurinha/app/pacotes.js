// Modo só de pacotes: sem loja, sem dinheiro e sem sala. A pessoa toca num pacote, vira as cartas e elas ficam no álbum.
// É a página inicial do app web, e o Telão abre esta mesma página num quadro isolado (?telao), que guarda a coleção por ela.
import * as THREE from 'three';
import { criaAbertura } from '../mundo/abertura.js';
import { capas } from '../mundo/pinturas.js';
import { pintada } from '../mundo/util.js';
import { criaTela, h } from '../tela/tela.js';
import { criaSom } from '../tela/som.js';
import { cartaImg } from './imagens.js';
import * as M from '../regras/motor.js';
import { festa, maisCara } from '../tela/caixa12.js';
import { CARTA, CARTAS, COLECOES, PACOTES, PACOTE, CAPAS, LINHAS_CAPA, precoBase } from '../regras/dados.js';
const $ = i => document.getElementById(i), pai = new URLSearchParams(location.search).has('telao') && window.parent !== window ? window.parent : null, casa = $('casa'), canvas = $('mundo'), passos = $('passos'), som = criaSom(), CTX = { dia: 1, fase: 'noite' };

// ---- a coleção. É outra, separada da loja: aqui o pacote é de graça, e misturar estragaria o jogo de vender
const CHAVE = 'figurinha-pacotes', sorte = () => crypto.getRandomValues(new Int32Array(1))[0], nova = () => ({ v: 1, livre: 1, rng: sorte(), semente: 1, alb: {}, tem: {}, novas: 0, aberto: 0, col: 1, mudo: 0, lote: 1, semCara: 0 }); // lote: quantos pacotes abrem por vez, 1 ou 12
const num = x => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0;
export function reabre(s) { // null se não der para ler; carta que o jogo não conhece mais fica de fora
  let d; try { d = JSON.parse(s || 'null'); } catch { return null; } if (!d || d.v !== 1 || !d.alb || typeof d.alb !== 'object') return null; const n = nova(), alb = {}, tem = {};
  for (const [id, a] of Object.entries(d.alb)) if (CARTA[id] && Array.isArray(a)) alb[id] = [num(a[0]), num(a[1])];
  for (const [id, t] of Object.entries(d.tem || {})) if (CARTA[id] && t && typeof t === 'object') tem[id] = Object.fromEntries(Object.entries(t).filter(([v, q]) => num(q)));
  return { ...n, alb, tem, novas: num(d.novas), aberto: num(d.aberto), col: COLECOES.some(c => c.id === d.col) ? d.col : 1, mudo: d.mudo ? 1 : 0, lote: d.lote === M.CAIXA_ABRE ? M.CAIXA_ABRE : 1, semCara: d.semCara ? 1 : 0 };
}
let guarda = ''; // '' = guarda normal; 'velho' = Telão de antes disso; 'outra' = aberto em outra aba; 'cheio' = o navegador recusou
const tranca = () => !navigator.locks ? Promise.resolve(true) : new Promise(ok => navigator.locks.request(CHAVE, { signal: AbortSignal.timeout(1500) }, () => { ok(true); return new Promise(() => {}); }).catch(() => ok(false)));
const busca = async () => {
  if (!pai) { if (!await tranca()) guarda = 'outra'; try { return reabre(localStorage.getItem(CHAVE)); } catch { guarda = 'cheio'; return null; } }
  return new Promise(ok => { const t = setTimeout(() => { removeEventListener('message', le); guarda = 'velho'; ok(null); }, 4000); function le(e) { const d = e.data; if (e.source !== pai || d?.figurinha !== 1 || d.k !== 'pacotes') return; clearTimeout(t); removeEventListener('message', le); guarda = d.dona ? '' : 'outra'; ok(reabre(d.s)); } addEventListener('message', le); pai.postMessage({ figurinha: 1, k: 'le-pacotes' }, '*'); });
};
const cheio = () => { if (guarda) return; guarda = 'cheio'; monta(); };
const salva = () => { if (guarda) return; const s = JSON.stringify(p); if (pai) pai.postMessage({ figurinha: 1, k: 'guarda-pacotes', s }, '*'); else try { localStorage.setItem(CHAVE, s); } catch { cheio(); } };

let capaU = ''; const tela = criaTela({ raiz: $('tela'), som, cartaImg, capaURL: () => capaU });
const rend = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); rend.setPixelRatio(1);
const [C, guardado] = await Promise.all([capas(), busca()]), ab = criaAbertura(rend, pintada(C.cv)), p = guardado || nova(); let col = p.col;
capaU = await new Promise(ok => C.cv.toBlob(b => ok(URL.createObjectURL(b)), 'image/jpeg', .9)); som.mudo(!!p.mudo); tela.estado(p, CTX);

// a classe toque muda textos e tamanhos das janelas do jogo
const DEDO = matchMedia('(pointer:coarse)').matches; document.documentElement.classList.toggle('toque', DEDO);

// ---- a estante
const ICONE = { som: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', mudo: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9.5 5 5m0-5-5 5"/>', mais: '<path d="M4 7h16M4 12h16M4 17h16"/>' };
const redondo = (i, nome, f) => { const b = h('button', { c: 'redondo', 'aria-label': nome, title: nome, onclick: f }); b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[i]}</svg>`; return b; };
const LINHAS = LINHAS_CAPA, capa = id => { const i = CAPAS.indexOf(id); return h('div', { c: 'capa', st: `background-image:url(${capaU});background-size:400% ${LINHAS * 100}%;background-position:${(i % 4) / 3 * 100}% ${(i >> 2) / (LINHAS - 1) * 100}%` }); };
const AVISO = { velho: 'Este Telão ainda não guarda os seus pacotes. Atualize o Telão para não perder as cartas.', outra: 'Os pacotes já estão abertos em outra aba. Nesta aqui, nada será guardado.', cheio: 'O navegador não deixa guardar as suas cartas. O que você abrir agora se perde ao fechar.' };
function monta() {
  const total = M.conta(p.alb, 0) + M.conta(p.alb, 1), pct = (id, corpo, extra) => h('button', { c: 'pct', 'data-pacote': id, onclick: () => p.lote > 1 ? abreCaixa(id) : abre(id) }, corpo, extra);
  casa.replaceChildren(h('div', { c: 'cabeca' }, h('h1', { c: 'tit' }, 'Figurinha', h('em', {}, 'Rara')), redondo(p.mudo ? 'mudo' : 'som', p.mudo ? 'Ligar o som' : 'Desligar o som', trocaSom), redondo('mais', 'Opções', opcoes)),
    guarda ? h('p', { c: 'aviso', role: 'status' }, AVISO[guarda]) : '',
    h('div', { c: 'quantos', role: 'group', 'aria-label': 'Quantos pacotes abrir por vez' }, [1, M.CAIXA_ABRE].map(n => h('button', { 'aria-pressed': String(p.lote === n), onclick: () => { som.liga(); som.toca('clique'); p.lote = n; monta(); salva(); } }, n > 1 ? `Caixa com ${n}` : '1 pacote'))),
    h('div', { c: 'estante' }, PACOTES.map(k => { const n = M.conta(p.alb, 0, k.col), b = pct(k.id, capa(k.id), h('small', { c: n === k.quantas ? 'cheio' : '' }, n === k.quantas ? 'Completa' : `${n} de ${k.quantas}`)); b.setAttribute('aria-label', `Abrir ${p.lote > 1 ? p.lote + ' pacotes' : 'um pacote'} ${k.nome}. Você tem ${n} de ${k.quantas} criaturas.`); return b; }), pct('meianoite', capa('meianoite'), h('small', {}, '1 carta secreta'))),
    h('div', { c: 'rodape' }, h('div', { c: 'conta' }, h('b', {}, `${total} de ${CARTAS.length * 2} cartas`), `${M.pontos(p.alb)} pontos, ${p.aberto} ${p.aberto === 1 ? 'pacote aberto' : 'pacotes abertos'}`), h('button', { c: 'bt', id: 'album', onclick: () => { som.liga(); som.toca('clique'); tela.album(null, col); casa.querySelector('.rodape .novo')?.remove(); salva(); } }, 'Álbum', p.novas ? h('span', { c: 'novo' }, p.novas) : null)));
}
const trocaSom = () => { som.liga(); p.mudo = som.mudo(!som.mudo()) ? 1 : 0; monta(); salva(); };

// ---- opções: volume, pôr na Tela de Início e a loja completa
let convite = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; });
const instalado = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches, maca = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
function opcoes() {
  som.liga(); som.toca('clique'); tela.fecha(); const barra = (nome, k) => h('div', { c: 'linha' }, h('span', {}, nome), h('input', { type: 'range', min: 0, max: 1, step: .05, value: som.vol[k], 'aria-label': 'Volume: ' + nome, oninput: e => som.volume(k, +e.target.value) }));
  const inst = pai || instalado() ? null : [h('h3', {}, 'Pôr na Tela de Início'), maca ? h('ol', {}, h('li', {}, 'No Safari, toque em Compartilhar.'), h('li', {}, 'Escolha “Adicionar à Tela de Início”.')) : convite ? h('button', { c: 'bt v', onclick: async () => { const c = convite; convite = null; tela.fecha(); c.prompt(); } }, 'Instalar o app') : h('p', {}, 'No menu do navegador, escolha “Instalar app” ou “Adicionar à tela inicial”.'), maca && h('p', {}, 'Faça isso antes de abrir muitos pacotes: no iPhone, o app da Tela de Início guarda a coleção à parte da que fica no Safari.')];
  const f = h('div', { c: 'fundo', onpointerdown: e => { if (e.target === f) fecha(); } }, h('section', { c: 'jan p', role: 'dialog', 'aria-label': 'Opções' }, h('header', {}, h('div', { c: 'tit' }, 'Opções'), h('button', { c: 'fechar', 'aria-label': 'Fechar', onclick: () => fecha() }, '✕')), h('div', { c: 'corpo' }, h('div', { c: 'folha' },
    h('p', {}, 'Os pacotes são de graça e não acabam. As cartas ficam guardadas neste aparelho.'), h('div', { c: 'linha' }, h('span', {}, 'Ver o preço da carta mais cara antes de abrir'), (() => { const b = h('button', { c: 'bt n', role: 'switch', 'aria-label': 'Ver o preço da carta mais cara antes de abrir', onclick: () => { tela.quando.cara(!!p.semCara); pinta(); } }), pinta = () => { b.setAttribute('aria-checked', String(!p.semCara)); b.textContent = p.semCara ? 'Não' : 'Sim'; }; pinta(); return b; })()), barra('Música', 'musica'), barra('Efeitos', 'efeitos'), inst,
    pai ? null : [h('h3', {}, 'Loja completa'), h('p', {}, 'O jogo inteiro, em 3D: você cuida da loja, vende para os clientes e abre pacotes à noite. O álbum de lá é outro.'), h('a', { c: 'bt o', href: './index.html?loja=1' }, 'Abrir a loja')])))), fecha = () => { f.remove(); removeEventListener('keydown', esc, true); }, esc = e => { if (e.code === 'Escape') { e.stopPropagation(); fecha(); } };
  addEventListener('keydown', esc, true); $('tela').append(f); f.querySelector('.fechar').focus();
}

// ---- abrir pacote
let abrindo = false, daCaixa = false, cara = null, vista = null, outro = false, etapa = '', girando = false, ult = 0, W = 1, H = 1, esc = 1, toque = null;
const tamanho = () => { W = Math.max(1, innerWidth); H = Math.max(1, innerHeight); esc = Math.min(2, devicePixelRatio || 1, Math.sqrt(2.6e6 / (W * H))); rend.setSize(Math.round(W * esc), Math.round(H * esc), false); ab.tamanho(Math.round(W * esc), Math.round(H * esc)); }; addEventListener('resize', tamanho); tamanho();
const aponta = (x, y) => ab.mouse(x * esc, y * esc), centro = () => aponta(W / 2, H / 2);
const bt = (c, t, f) => h('button', { c, onclick: f }, t);
function botoes() { // muda junto com a etapa da abertura
  const e = ab.etapa || ''; tela.cara(e); if (e === etapa) return; etapa = e; passos.hidden = !e || e === 'sai' || e === 'rasga'; const v = DEDO ? 'Toque' : 'Clique';
  passos.replaceChildren(...(e === 'pacote' ? [h('p', {}, v + ' para rasgar o pacote.')] : e === 'cartas' ? [h('p', {}, v + ' para virar e passar.'), bt('leve', 'Mostrar tudo', () => ab.pula())] : e === 'leque' ? [h('div', { c: 'par' }, bt('bt n', 'Voltar', () => ab.clica()), daCaixa ? null : bt('bt', 'Abrir outro', () => { outro = true; ab.clica(); }))] : []));
  if (e === 'leque') { document.querySelector('.abre .bat')?.replaceChildren(); centro(); }
}
function quadro(t) { if (!abrindo) { girando = false; return; } requestAnimationFrame(quadro); const dt = Math.min(.1, Math.max(0, t - ult) / 1000); ult = t; if (ab.ativo) { if (!canvas.hidden && vista !== cara) { vista = cara; tela.abertura(true, cara); } if (canvas.hidden) { vista = cara; canvas.hidden = false; casa.hidden = true; tela.abertura(true, cara); } ab.atualiza(dt); } botoes(); }
// aqui nada se vende: o preço é o de tabela da carta, sem o sobe e desce do mercado da loja
const vale = c => Math.max(1, Math.round(precoBase(CARTA[c.id], c.v))); tela.quando.cara = v => { if (v != null) { p.semCara = v ? 0 : 1; salva(); } return !p.semCara; };
const sorteiaUm = qual => { const cs = (qual === 'meianoite' ? M.sorteiaMeianoite(p) : M.sorteia(p, qual, p.alb)).map(c => ({ ...c, ...M.guarda(p, c.id, c.v) })); p.aberto++; return cs; };
const prepara = () => { som.liga(); som.abafa(1); centro(); if (!girando) { girando = true; ult = performance.now(); requestAnimationFrame(quadro); } };
const mostra3D = (qual, cs) => { cara = maisCara(cs, vale); return ab.abre({ p: qual, cartas: cs, escuro: qual === 'meianoite', aoRasgar: () => som.toca('rasga'), aoVirar: (c, junto) => { const n = festa(c); if (!junto || n >= 3) som.toca('vira' + n); if (!junto) tela.virou(c); } }); };
const volta = () => { abrindo = daCaixa = false; som.abafa(0); tela.abertura(false); etapa = ''; passos.hidden = true; canvas.hidden = true; casa.hidden = false; tela.estado(p, CTX); };
function abreCaixa(qual) { // 12 pacotes de uma vez; todos ficam guardados antes de aparecer
  if (abrindo) return; som.liga(); som.toca('repoe'); const alb = structuredClone(p.alb), pacs = Array.from({ length: M.CAIXA_ABRE }, () => sorteiaUm(qual)); if (qual !== 'meianoite') col = p.col = PACOTE[qual].col; salva(); tela.fecha();
  tela.novaCaixa({ p: qual, pacs, alb, vale, mais: () => ({ t: `Abrir mais ${M.CAIXA_ABRE}`, f: () => abreCaixa(qual) }), aoFechar: monta, abreUm: async cs => { abrindo = daCaixa = true; prepara(); await mostra3D(qual, cs); volta(); } });
}
async function abre(qual) {
  if (abrindo) return; abrindo = true; prepara(); som.toca('clique'); const escuro = qual === 'meianoite';
  do {
    outro = false; if (!escuro) col = p.col = PACOTE[qual].col; const cs = sorteiaUm(qual); salva(); // guarda antes de mostrar: fechar no meio não perde nada
    casa.querySelector(`[data-pacote="${qual}"]`)?.classList.add('vindo'); if (escuro) som.toca('vira4'); await mostra3D(qual, cs);
    if (outro) centro();
  } while (outro);
  volta(); monta(); casa.querySelector(`[data-pacote="${qual}"]`)?.focus({ preventScroll: true });
}
// arrastar inclina a carta; só o toque parado vira e passa. No fim, tocar numa carta mostra ela mais de perto
canvas.addEventListener('pointerdown', e => { som.liga(); toque = { x: e.clientX, y: e.clientY, d: 0 }; aponta(e.clientX, e.clientY); });
addEventListener('pointermove', e => { if (!ab.ativo || e.pointerType !== 'mouse' && !toque) return; if (toque) toque.d = Math.max(toque.d, Math.hypot(e.clientX - toque.x, e.clientY - toque.y)); aponta(e.clientX, e.clientY); });
const larga = e => { const t = toque; toque = null; if (!t || !ab.ativo) return; if (e.pointerType !== 'mouse' && ab.etapa !== 'leque') centro(); if (e.type === 'pointerup' && t.d < 12 && ab.etapa !== 'leque') ab.clica(); }; addEventListener('pointerup', larga); addEventListener('pointercancel', larga);
const MINHAS = /^(Space|Enter|Escape|Tab|Arrow\w+|KeyE)$/;
addEventListener('keydown', e => { if (e.ctrlKey || e.altKey || e.metaKey) return; if (!ab.ativo) { if (e.code === 'Escape') tela.esc(); return; } if (e.target?.tagName === 'BUTTON' && !canvas.hidden && passos.contains(e.target) && /^(Space|Enter)$/.test(e.code)) return; if (/^(Space|Enter|KeyE|Escape)$/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (ab.etapa === 'leque') { if (/^(Space|Enter|KeyE)$/.test(e.code)) outro = !daCaixa; else if (e.code !== 'Escape') return; ab.clica(); } else if (e.code === 'Space' || e.code === 'Escape') ab.pula(); else if (e.code === 'Enter' || e.code === 'KeyE') ab.clica(); });
if (pai) { // os atalhos do Telão (falar, mudo) continuam valendo com o foco aqui
  for (const n of ['keydown', 'keyup']) addEventListener(n, e => { if (!e.repeat && !e.target?.matches?.('input') && (e.ctrlKey || e.altKey || !MINHAS.test(e.code))) pai.postMessage({ figurinha: 1, k: 'tecla', n, code: e.code, key: e.key, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey }, '*'); });
  addEventListener('blur', () => pai.postMessage({ figurinha: 1, k: 'solta' }, '*'));
}
const quieto = v => som.mudo(v || !!p.mudo); addEventListener('message', e => { const d = e.data; if (!pai || e.source !== pai || d?.figurinha !== 1) return; if (d.k === 'cheio') cheio(); else if (d.k === 'vista') quieto(!d.on); });
if (!pai) { document.addEventListener('visibilitychange', () => quieto(document.hidden)); navigator.storage?.persist?.().catch(() => {}); }

monta(); casa.hidden = false; $('carga').remove(); if (pai) pai.postMessage({ figurinha: 1, k: 'pronto' }, '*');
Object.assign(window, { PRONTO: true, P: { p, ab, tela, som, abre, reabre, get guarda() { return guarda; } } });
