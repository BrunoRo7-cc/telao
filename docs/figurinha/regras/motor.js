// Regras de uma loja. Cada pessoa roda a sua; a sala só combina o relógio e o placar. Sem tela, sem 3D, sem relógio próprio: tudo entra por `passo` e `age`.
import { CARTAS, CARTA, LUGARES, PRODUTOS, PRODUTO, MELHORIAS, PONTOS, PONTOS_LUGAR, VALOR, MEIANOITE, DINHEIRO, RIVAIS, NIVEIS, EDICAO, FOILS, FOIL_CHANCE, CARTAS_PACOTE, SEGUNDA, versao, extra, vezes, parteFoil } from './dados.js';
export const PLANTA = { // metros; a porta fica na frente (z positivo)
  larg: 10, fundo: 8, porta: [-2.6, 4.0], rua: [-2.6, 6.2], entrega: [-4.1, 3.0],
  prat: [[-3.1, -3.55, 0], [-.6, -3.55, 0], [1.9, -3.55, 0], [-4.6, -.8, Math.PI / 2]], // x, z, giro
  vitrine: [.1, .1], caixa: [3.3, 1.5], atende: [4.25, 1.5], fila: [[2.3, 1.5], [2.15, 2.6], [1.1, 2.95], [.05, 2.95], [-1.0, 2.8], [-1.75, 2.0]], mesa: [-2.6, .9], pc: [3.45, .75],
};
const mb = s => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return [((t ^ t >>> 14) >>> 0) / 4294967296, s]; };
const R = l => { const [v, s] = mb(l.rng); l.rng = s; return v; }, ri = (l, a, b) => a + Math.floor(R(l) * (b - a + 1)), pega = (l, v) => v[Math.floor(R(l) * v.length)];
const mistura = (...v) => { let h = 2166136261; for (const x of v) { h ^= x | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } return h | 0; };
const lim = (x, a, b) => Math.max(a, Math.min(b, x));

// ---- mercado: igual para todos na sala
export const moda = (semente, dia) => Object.keys(LUGARES)[Math.floor(mb(mistura(semente, dia, 77))[0] * Object.keys(LUGARES).length)];
const memo = new Map();
// o preço anda com os últimos 8 dias: assim ele sobe e desce para sempre, sem encostar no teto numa loja antiga
export function valor(semente, dia, id, ver = 0) { const k = semente + ':' + dia + ':' + id + ver; let v = memo.get(k); if (v) return v; const c = CARTA[id]; let f = 1; for (let d = Math.max(1, dia - 7); d <= dia; d++) f *= .82 + .40 * mb(mistura(semente, d, c.i * 3 + (ver & 1) * 2))[0]; f = lim(f, .55, 1.9); if (moda(semente, dia) === c.lugar) f *= 1.25; v = Math.max(1, Math.round(VALOR[ver & 1][c.rar] * vezes(ver) * f)); if (memo.size > 4000) memo.clear(); memo.set(k, v); return v; }

// ---- pacotes
const listas = new Map(), doLugar = (lugar, rar, col = 0) => { const k = lugar + ':' + rar + ':' + col; if (!listas.has(k)) listas.set(k, CARTAS.filter(c => c.rar === rar && (!lugar || c.lugar === lugar) && (!col || c.col === col))); return listas.get(k); };
const tipoFoil = (x, c) => { for (let i = 1; i < FOILS.length; i++) if ((x -= parteFoil(i, c)) < 0) return i; return 1; };
// sorteios separados: nível, 1ª edição, foil e, se for foil, qual
export function acabamento(l, lado, foilCerto = false, c = null) { let n = 0; for (let i = NIVEIS.length - 1; i > 0 && !n; i--) if (R(l) < NIVEIS[i].chance) n = i; const ed = !n && R(l) < EDICAO.chance ? 1 : 0, foil = R(l) < FOIL_CHANCE || foilCerto ? tipoFoil(R(l), c) : 0; return versao(lado, n, ed, foil); }
/* Pacote: 7 cartas. As 6 primeiras podem ser qualquer coisa, de comum a lendária, com os acabamentos da tabela.
   A última é sempre foil (1 em 25 é Ghost), com chance maior de criatura rara, e também pode subir para Prata, Ouro, EX ou Full Art. */
const RARIDADE = [[.62, .89, .98], [.40, .76, .95]]; // até onde vai comum, incomum e rara; o resto é lendária
export function sorteia(l, lugar) { const s = []; for (let i = 0; i < CARTAS_PACOTE; i++) { const fim = i === CARTAS_PACOTE - 1, x = R(l), f = RARIDADE[+fim], rar = x < f[0] ? 0 : x < f[1] ? 1 : x < f[2] ? 2 : 3, c = pega(l, doLugar(R(l) < .78 ? lugar : null, rar, LUGARES[lugar].col)), y = R(l); s.push({ id: c.id, v: acabamento(l, y < .014 ? 1 : 0, fim, c) }); } return s; }
export function sorteiaMeianoite(l) { const s = []; for (let i = 0; i < 3; i++) { const x = R(l), rar = x < .42 ? 0 : x < .74 ? 1 : x < .94 ? 2 : 3; const c = pega(l, doLugar(null, rar)); s.push({ id: c.id, v: acabamento(l, i === 2 || R(l) < .25 ? 1 : 0, false, c) }); } return s; }
// álbum: alb[id] = [normal, mutante]; 0 = não tem, senão 1 + acabamento da melhor que já passou pela sua mão
export const melhor = (alb, id, lado) => lado + 2 * ((alb[id]?.[lado] || 1) - 1);
export function pontos(alb) { let p = 0; for (const c of CARTAS) for (let v = 0; v < 2; v++) if (alb[c.id]?.[v]) p += PONTOS[v][c.rar] + extra(melhor(alb, c.id, v)); for (const g in LUGARES) for (const v of [0, 1]) if (CARTAS.every(c => c.lugar !== g || alb[c.id]?.[v])) p += PONTOS_LUGAR[LUGARES[g].col] * (v ? 2 : 1); return p; }
export const conta = (alb, v, col = 0) => CARTAS.reduce((n, c) => n + (alb[c.id]?.[v] && (!col || c.col === col) ? 1 : 0), 0);
const LETRAS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_.~!*()@:;'; // uma letra por carta; vai até 71
export const codifica = alb => [0, 1].map(v => CARTAS.map(c => LETRAS[alb[c.id]?.[v] | 0] || '1').join('')).join('-');
export const decodifica = t => { const p = String(t).split('-'), a = {}; CARTAS.forEach((c, i) => { a[c.id] = [0, 1].map(v => { const n = p[v]?.[i] ? LETRAS.indexOf(p[v][i]) : 0; return n >= 1 && n <= NIVEIS.length * 2 * FOILS.length ? n : 0; }); }); return a; };

// ---- loja
export function criaLoja(semente, quem = 0) {
  const l = { v: 2, semente, rng: mistura(semente, quem, 5), din: DINHEIRO, fama: 30, caixas: [], prat: 2, slots: Array(2 * ESPACOS).fill(null), precos: Object.fromEntries(PRODUTOS.map(p => [p.id, p.ref])), vit: Array(6).fill(null), alb: {}, tem: {}, cli: [], suj: [], fila: [], cx: null, mao: null, chegando: [], seq: 1, prox: 4, t: 0, mn: 0, dia: 1, hoje: zera(), dias: [], aberto: 0, novas: 0 };
  l.slots[0] = { p: 'mata', q: 10 }; l.slots[1] = { p: 'rio', q: 10 }; l.slots[2] = { p: 'capinha', q: 8 }; poeCaixa(l, 'noite', 12); poeCaixa(l, 'mar', 12); return l;
}
const zera = () => ({ vendas: 0, gasto: 0, clientes: 0, perdidos: 0, pegos: 0, furtos: 0, pacotes: 0 });
function poeCaixa(l, p, q) { const n = l.caixas.length; l.caixas.push({ id: l.seq++, p, q, x: PLANTA.entrega[0] + (n % 3) * .62 - .15, z: PLANTA.entrega[1] - Math.floor(n / 3) % 3 * .55, y: Math.floor(n / 9) }); }
export const estoque = (l, p) => l.slots.reduce((n, s) => n + (s?.p === p ? s.q : 0), 0) + l.caixas.reduce((n, c) => n + (c.p === p ? c.q : 0), 0) + (l.mao?.p === p ? l.mao.q : 0);
export const CAPAC = p => PRODUTO[p].caixa;
// cada prateleira tem 6 espaços, nesta ordem: andar do meio, de cima e de baixo, sempre esquerda e direita
export const ESPACOS = 6, embaixo = i => i % ESPACOS > 3;
export const lugarSlot = i => { const [x, z, a] = PLANTA.prat[Math.floor(i / ESPACOS)], s = (i & 1 ? .54 : -.54), y = [.72, 1.32, .10][i % ESPACOS >> 1]; return { x: x + Math.cos(a) * s, z: z - Math.sin(a) * s, y, a, fx: x + Math.cos(a) * s + Math.sin(a) * .95, fz: z - Math.sin(a) * s + Math.cos(a) * .95 }; };
const gasta = (l, v) => { l.din -= v; l.hoje.gasto += v; }, fama = (l, v) => { l.fama = lim(l.fama + v * (v > 0 && l.mel?.mesa ? 1.5 : 1), 0, 100); };
const soma = (l, id, v, n = 1) => { const a = l.tem[id] ||= {}; a[v] = (a[v] | 0) + n; };
// guarda a carta e devolve quantos pontos ela trouxe: criatura nova vale tudo, acabamento melhor vale a diferença
export const guarda = (l, id, v, n = 1) => { const b = l.alb[id] ||= [0, 0], m = v & 1, antes = b[m] ? extra(melhor(l.alb, id, m)) : -1, nova = !b[m]; soma(l, id, v, n); const g = nova ? PONTOS[m][CARTA[id].rar] + extra(v) : Math.max(0, extra(v) - antes); if (g > 0) { b[m] = (v >> 1) + 1; l.novas++; } return { nova, ganho: g }; };
const erro = e => ({ ok: false, erro: e });

/* ações da pessoa. ctx = {fase, dia}. Devolve {ok, ev:[...]} ou {ok:false, erro} */
export function age(l, a, ctx) {
  const ev = [], ok = x => ({ ok: true, ev, ...x });
  switch (a.t) {
    case 'pede': { const p = PRODUTO[a.p], n = lim(a.n | 0 || 1, 1, 9); if (!p) return erro('Produto?'); const c = p.custo * p.caixa * n; if (l.din < c) return erro('Falta dinheiro para essa caixa.'); if (l.caixas.length + l.chegando.length + n > 18) return erro('O depósito está cheio.'); gasta(l, c); for (let i = 0; i < n; i++) l.chegando.push({ p: a.p, t: 4 + i * .8 }); return ok(); }
    case 'preco': { if (!PRODUTO[a.p]) return erro('Produto?'); l.precos[a.p] = lim(Math.round(a.v), 1, 99); return ok(); }
    case 'melhora': { const m = MELHORIAS.find(m => m.id === a.id); if (!m || l.mel?.[m.id]) return erro('Você já tem.'); if (m.pede && !l.mel?.[m.pede]) return erro('Compre antes: ' + MELHORIAS.find(x => x.id === m.pede).nome + '.'); if (l.din < m.preco) return erro('Falta dinheiro.'); gasta(l, m.preco); (l.mel ||= {})[m.id] = 1; if (m.id.startsWith('prat')) { l.prat++; l.slots.push(...Array(ESPACOS).fill(null)); } if (m.id === 'vitrine') while (l.vit.length < 12) l.vit.push(null); ev.push({ t: 'melhora', id: m.id }); return ok(); }
    case 'pega': { if (l.mao) return erro('Você já está com uma caixa.'); const i = l.caixas.findIndex(c => c.id === a.id); if (i < 0) return erro('Essa caixa já saiu dali.'); l.mao = l.caixas.splice(i, 1)[0]; ev.push({ t: 'pega' }); return ok(); }
    case 'solta': { if (!l.mao) return ok(); if (l.mao.q > 0) l.caixas.push({ ...l.mao, x: lim(a.x, -4.6, 4.6), z: lim(a.z, -3.0, 3.6), y: 0 }); l.mao = null; ev.push({ t: 'solta' }); return ok(); }
    case 'repoe': { const s = l.slots[a.i], m = l.mao; if (a.i >= l.slots.length) return erro('?'); if (!m) return erro('Pegue uma caixa primeiro.'); if (s && s.q > 0 && s.p !== m.p) return erro('Aqui já tem ' + PRODUTO[s.p].nome + '.'); const cap = CAPAC(m.p), q = s?.p === m.p ? s.q : 0, n = Math.min(cap - q, m.q); if (n <= 0) return erro('Este espaço está cheio.'); l.slots[a.i] = { p: m.p, q: q + n }; m.q -= n; ev.push({ t: 'repoe', i: a.i, n }); if (!m.q) { l.mao = null; ev.push({ t: 'caixaVazia' }); } return ok(); }
    case 'recolhe': { const s = l.slots[a.i]; if (!s?.q) return erro('Está vazio.'); if (l.mao && l.mao.p !== s.p) return erro('A caixa na sua mão é de outro produto.'); if (l.mao) l.mao.q += s.q; else l.mao = { id: l.seq++, p: s.p, q: s.q, x: 0, z: 0, y: 0 }; l.slots[a.i] = null; ev.push({ t: 'pega' }); return ok(); }
    case 'limpa': { const i = l.suj.findIndex(s => s.id === a.id); if (i < 0) return ok(); l.suj.splice(i, 1); fama(l, .8); ev.push({ t: 'limpa' }); return ok(); }
    case 'bipa': { const c = l.cx; if (!c || c.pronto) return ok(); const k = c.itens.find((x, i) => !x.ok && (a.i == null || i === a.i)); if (!k) return ok(); k.ok = 1; ev.push({ t: 'bipe' }); if (c.itens.every(x => x.ok)) { c.pronto = 1; ev.push({ t: 'total' }); } return ok(); }
    case 'cobra': { const c = l.cx; if (!c?.pronto) return erro('Passe todos os itens primeiro.'); if (c.modo === 'dinheiro') { const tr = c.pago - c.total; if (a.troco < tr) return erro('Está faltando troco.'); l.din -= a.troco - tr; if (a.troco > tr) ev.push({ t: 'trocoAMais', v: a.troco - tr }); } fecha(l, ev, 1); return ok(); }
    case 'para': { const c = l.cli.find(c => c.id === a.id); if (!c || c.tipo !== 'esperto' || !c.furto?.length) return erro('Está tudo certo com esse cliente.'); for (const f of c.furto) devolve(l, f); c.furto = []; c.pego = 1; c.est = 'sai'; c.vel = 1.6; c.alvo = null; l.din += 12; l.hoje.pegos++; fama(l, 3); ev.push({ t: 'pegou', id: c.id }); return ok(); }
    case 'responde': { const c = l.cli.find(c => c.id === a.id), o = c?.oferta; if (!o) return erro('A conversa já acabou.'); const v = l.vit[o.i]; if (!v) { c.oferta = null; c.est = 'segue'; return ok(); }
      if (a.r === 'sim') { leva(l, c, o.i, o.v); ev.push({ t: 'negocio', id: c.id, v: o.v }); fama(l, .6); } else if (a.r === 'meio' && !o.contra) { const m = Math.round((o.v + v.preco) / 2); o.contra = 1; if (R(l) < .62) { leva(l, c, o.i, m); ev.push({ t: 'negocio', id: c.id, v: m }); } else { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } } else { if (o.v / v.preco > .85 && R(l) < .4) { leva(l, c, o.i, v.preco); ev.push({ t: 'negocio', id: c.id, v: v.preco }); } else { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } } return ok(); }
    case 'expoe': { const q = l.tem[a.id]?.[a.v] | 0; if (q < 1) return erro('Você não tem essa carta.'); const i = a.i ?? l.vit.indexOf(null); if (i < 0 || i >= l.vit.length || l.vit[i]) return erro('A vitrine está cheia.'); l.tem[a.id][a.v]--; l.vit[i] = { id: a.id, v: a.v, preco: lim(Math.round(a.preco || valor(l.semente, ctx.dia, a.id, a.v)), 1, 9999) }; ev.push({ t: 'expoe', i }); return ok(); }
    case 'retira': { const v = l.vit[a.i]; if (!v) return ok(); l.vit[a.i] = null; soma(l, v.id, v.v); return ok(); }
    case 'precoCarta': { const v = l.vit[a.i]; if (v) v.preco = lim(Math.round(a.v), 1, 9999); return ok(); }
    case 'abre': { if (!LUGARES[a.p]) return erro('Pacote?'); const c = l.caixas.find(c => c.p === a.p && c.q > 0) || (l.mao?.p === a.p && l.mao.q > 0 ? l.mao : null), s = !c && l.slots.find(s => s?.p === a.p && s.q > 0); if (!c && !s) return erro('Acabou o estoque desse pacote.'); (c || s).q--; l.caixas = l.caixas.filter(c => c.q > 0); if (l.mao && !l.mao.q) l.mao = null; return ok({ cartas: poeNoAlbum(l, sorteia(l, a.p)) }); }
    case 'meianoite': { if (ctx.fase !== 'noite') return erro('Ele só aparece à noite.'); if (l.mn >= MEIANOITE.porDia) return erro('Ele já foi embora.'); if (l.din < MEIANOITE.preco) return erro('Falta dinheiro.'); gasta(l, MEIANOITE.preco); l.mn++; return ok({ cartas: poeNoAlbum(l, sorteiaMeianoite(l)), escuro: true }); }
  } return erro('Não sei fazer isso.');
}
function poeNoAlbum(l, cs) { l.aberto++; l.hoje.pacotes++; return cs.map(c => ({ ...c, ...guarda(l, c.id, c.v) })); }
function devolve(l, f) { if (f.carta) { const i = l.vit.indexOf(null); if (i >= 0) l.vit[i] = f.carta; else soma(l, f.carta.id, f.carta.v); return; } const s = l.slots.find(s => s?.p === f.p && s.q < CAPAC(f.p)); if (s) s.q++; else { const v = l.slots.findIndex(s => !s || !s.q); if (v >= 0) l.slots[v] = { p: f.p, q: 1 }; else poeCaixa(l, f.p, 1); } }
function leva(l, c, i, v) { const k = l.vit[i]; l.vit[i] = null; c.itens.push({ carta: k, preco: v }); c.oferta = null; c.est = 'segue'; c.humor = 'feliz'; }
function fecha(l, ev, bem) { const c = l.cx, k = l.cli.find(x => x.id === c.cli); l.din += c.total; l.hoje.vendas += c.total; l.hoje.clientes++; fama(l, bem); l.cx = null; l.fila.shift(); if (k) { k.est = 'sai'; k.humor = 'feliz'; k.sacola = 1; } ev.push({ t: 'venda', v: c.total, id: c.cli }); }

// ---- clientes
const CORPOS = ['capivara', 'onca', 'tucano', 'tamandua', 'mico', 'lobo'];
function nasce(l) {
  const x = R(l), tipo = x < .09 && l.dia > 1 || x < .05 ? 'esperto' : x < .36 ? 'colecionador' : 'comum', c = { id: l.seq++, tipo, corpo: pega(l, CORPOS), cor: ri(l, 0, 7), x: PLANTA.rua[0] + (R(l) - .5), z: PLANTA.rua[1], dir: Math.PI, vel: 1.15 + R(l) * .4, est: 'entra', planos: [], itens: [], furto: [], paciencia: (l.mel?.mesa ? 62 : 42) + R(l) * 14, espera: 0, anda: 0, humor: null, bolso: .88 + R(l) * .62 };
  const cheios = l.slots.map((s, i) => i).filter(i => !embaixo(i) || l.slots[i]?.q), /* o andar de baixo vazio não conta como falta */ n = ri(l, 1, 3); if (tipo === 'colecionador' && l.vit.some(Boolean)) c.planos.push({ v: 1 }); for (let i = 0; i < n; i++) { const m = moda(l.semente, l.dia), quer = R(l) < .35 ? m : null, k = quer ? l.slots.findIndex(s => s?.p === quer) : -1; c.planos.push({ s: k >= 0 ? k : pega(l, cheios) }); } if (tipo !== 'colecionador' && R(l) < .25 && l.vit.some(Boolean)) c.planos.push({ v: 1 }); return c;
}
const PASSAGEM = [-1.6, 1.9]; // sala livre no meio, por onde todo mundo passa
function rota(c, x, z) { // desvia da vitrine e do balcão por pontos de passagem
  const r = [], V = PLANTA.vitrine, corta = (ax, az, bx, bz) => { for (let i = 1; i < 12; i++) { const t = i / 12, px = ax + (bx - ax) * t, pz = az + (bz - az) * t; if (Math.abs(px - V[0]) < 1.35 && Math.abs(pz - V[1]) < .85) return true; } return false; };
  if (c.z > 3.9 && z < 3.9) r.push([PLANTA.porta[0], 3.9]); else if (c.z < 3.9 && z > 3.9) r.push([PLANTA.porta[0], 3.7], [PLANTA.porta[0], 4.4]);
  const [ax, az] = r.length ? r.at(-1) : [c.x, c.z]; if (z < 3.9 && corta(ax, az, x, z)) { const cantos = [[-1.55, 1.25], [1.75, 1.25], [-1.55, -1.15], [1.75, -1.15]]; let m = null, d = 1e9; for (const p of cantos) for (const q of [null, ...cantos]) { const cam = q ? [p, q] : [p]; let ok = !corta(ax, az, ...p) && !corta(...cam.at(-1), x, z) && (!q || !corta(...p, ...q)); const L = Math.hypot(p[0] - ax, p[1] - az) + (q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0) + Math.hypot(x - cam.at(-1)[0], z - cam.at(-1)[1]); if (ok && L < d) { d = L; m = cam; } } r.push(...(m || [PASSAGEM])); }
  r.push([x, z]); return r;
}
function vai(c, x, z) { if (c.alvo && Math.hypot(c.alvo[0] - x, c.alvo[1] - z) < .05) return Math.hypot(c.x - x, c.z - z) < .08; c.alvo = [x, z]; c.rota = rota(c, x, z); return false; }
function caminha(c, dt) { if (!c.rota?.length) { c.anda = 0; return; } let p = c.vel * dt; c.anda = c.vel; while (p > 0 && c.rota.length) { const [x, z] = c.rota[0], dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d > .01) { const a = Math.atan2(dx, dz); let e = ((a - c.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI; c.dir += e * Math.min(1, dt * 9); } if (d <= p) { c.x = x; c.z = z; p -= d; c.rota.shift(); } else { c.x += dx / d * p; c.z += dz / d * p; p = 0; } } if (!c.rota.length) c.anda = 0; }
const vira = (c, x, z, dt) => { const a = Math.atan2(x - c.x, z - c.z), e = ((a - c.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI; c.dir += e * Math.min(1, dt * 7); };

export function passo(l, dt, ctx) {
  const ev = []; l.t += dt; l.dia = ctx.dia; const aberta = ctx.fase === 'aberta';
  for (const p of l.chegando) p.t -= dt; for (const p of l.chegando.filter(p => p.t <= 0)) { poeCaixa(l, p.p, CAPAC(p.p)); ev.push({ t: 'chegou', p: p.p }); } l.chegando = l.chegando.filter(p => p.t > 0);
  if (aberta && ctx.resta > 12) { l.prox -= dt; if (l.prox <= 0 && l.cli.length < 11) { l.cli.push(nasce(l)); ev.push({ t: 'entra', id: l.cli.at(-1).id }); l.prox = (8.8 - 4.2 * l.fama / 100) * (l.mel?.letreiro ? .8 : 1) * (.65 + .7 * R(l)) * (1 - .035 * Math.min(6, l.dia - 1)); } }
  for (const c of l.cli) {
    c.te = (c.te || 0) + dt; caminha(c, dt); const parado = !c.rota?.length;
    if (c.est === 'entra') { if (vai(c, PLANTA.porta[0] + .3, 3.1)) { c.est = 'segue'; } }
    else if (c.est === 'segue') { if (!aberta && ctx.resta != null) c.planos = []; const p = c.planos.shift(); if (!p) { if (c.furto.length) { c.est = 'foge'; c.vel = 1.7; ev.push({ t: 'fugindo', id: c.id }); } else if (c.itens.length) { c.est = 'fila'; l.fila.push(c.id); } else { c.est = 'sai'; if (!c.humor) c.humor = 'triste'; l.hoje.perdidos++; } } else { c.plano = p; c.est = 'olha'; c.te = 0; c.alvo = null; } }
    else if (c.est === 'olha') { const p = c.plano, s = p.v ? { x: PLANTA.vitrine[0], z: PLANTA.vitrine[1], fx: PLANTA.vitrine[0] + ((c.id % 3) - 1) * .7, fz: PLANTA.vitrine[1] + (c.id % 2 ? 1.12 : -1.12) } : lugarSlot(p.s); const cheg = vai(c, s.fx, s.fz); if (!cheg) { c.te = 0; continue; } vira(c, s.x, s.z, dt); if (c.te < 1.5 + (c.id % 5) * .25) continue; decide(l, c, p, ev); if (c.est === 'olha') c.est = 'segue'; }
    else if (c.est === 'oferta') { c.te = 0; c.oferta.t -= dt; vira(c, PLANTA.vitrine[0], PLANTA.vitrine[1], dt); if (c.oferta.t <= 0) { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } }
    else if (c.est === 'fila') { const i = l.fila.indexOf(c.id), q = PLANTA.fila[Math.min(i, PLANTA.fila.length - 1)], la = vai(c, q[0] - Math.max(0, i - 5) * .4, q[1]); if (la) vira(c, i ? PLANTA.fila[i - 1]?.[0] ?? 2 : PLANTA.caixa[0], i ? PLANTA.fila[i - 1]?.[1] ?? 2 : PLANTA.caixa[1], dt); if (i === 0 && la) { if (!l.cx) { const tot = c.itens.reduce((n, k) => n + k.preco, 0), din = R(l) < .45; let pago = tot; if (din) pago = [5, 10, 20, 50, 100, 200, 500, 1000, 2000].find(n => n >= tot) ?? tot; l.cx = { cli: c.id, itens: c.itens.map(k => ({ ...k, ok: 0 })), total: tot, modo: din && pago > tot ? 'dinheiro' : 'cartao', pago, pronto: 0, t: 0 }; ev.push({ t: 'noCaixa', id: c.id }); } else l.cx.t += dt; }
      if (!(i === 0 && l.cx && l.cx.itens.some(k => k.ok))) c.espera += dt * (i === 0 ? .7 : 1); if (c.espera > c.paciencia) { for (const k of c.itens) devolve(l, k.carta ? { carta: k.carta } : { p: k.p }); c.itens = []; l.fila.splice(i, 1); if (l.cx?.cli === c.id) l.cx = null; c.est = 'sai'; c.humor = 'bravo'; fama(l, -4); l.hoje.perdidos++; ev.push({ t: 'cansou', id: c.id }); } }
    else if (c.est === 'foge' || c.est === 'sai') { if (vai(c, PLANTA.rua[0] - .6, PLANTA.rua[1])) { c.fora = 1; if (c.furto.length) { l.hoje.furtos++; fama(l, -2); ev.push({ t: 'furto', n: c.furto.length }); } } }
    if (c.anda && c.z < 3.4 && l.suj.length < 6 && R(l) < dt * .006) { l.suj.push({ id: l.seq++, x: lim(c.x + (R(l) - .5) * .5, -4.3, 2.4), z: lim(c.z + (R(l) - .5) * .5, -2.4, 3.2), k: ri(l, 0, 2), a: R(l) * 6.28 }); }
  }
  l.cli = l.cli.filter(c => !c.fora); if (l.suj.length > 2) fama(l, -dt * .05 * (l.suj.length - 2));
  if (l.mel?.ajudante && l.cx) { l.aj = (l.aj || 0) + dt; if (l.aj > 1.5) { l.aj = 0; if (!l.cx.pronto) ev.push(...(age(l, { t: 'bipa' }, ctx).ev || [])); else { fecha(l, ev, .4); } } }
  return ev;
}
function decide(l, c, p, ev) {
  if (p.v) { const ops = l.vit.map((v, i) => v && { v, i, val: valor(l.semente, l.dia, v.id, v.v) }).filter(Boolean); if (!ops.length) return; const o = pega(l, ops), r = o.v.preco / o.val, q = c.bolso * (c.tipo === 'colecionador' ? 1.08 : .92);
    if (c.tipo === 'esperto' && o.val < 60) { l.vit[o.i] = null; c.furto.push({ carta: o.v }); return; }
    if (r <= q * .92) { leva(l, c, o.i, o.v.preco); return; } if (r <= q * 1.45 && l.cli.filter(x => x.oferta).length < 2) { c.oferta = { i: o.i, v: Math.max(1, Math.round(Math.min(o.v.preco * .93, o.val * q * (.8 + .15 * R(l))))), t: 22 }; c.est = 'oferta'; ev.push({ t: 'oferta', id: c.id }); return; } c.humor = 'caro'; ev.push({ t: 'caro', id: c.id }); return; }
  const s = l.slots[p.s]; if (!s?.q) { c.humor = 'vazio'; fama(l, -.25); ev.push({ t: 'vazio', id: c.id, i: p.s }); return; }
  const P = PRODUTO[s.p], m = moda(l.semente, l.dia) === s.p ? 1.32 : 1, n = Math.min(s.q, P.tipo === 'pacote' ? ri(l, 1, 3) : 1);
  if (c.tipo === 'esperto') { for (let i = 0; i < Math.min(2, n); i++) { s.q--; c.furto.push({ p: s.p }); } ev.push({ t: 'tirou', i: p.s }); return; }
  const lim2 = P.ref * c.bolso * m; let k = 0; for (let i = 0; i < n; i++) if (l.precos[s.p] <= lim2 * (1 - .07 * i)) { s.q--; k++; c.itens.push({ p: s.p, preco: l.precos[s.p] }); } if (k) { c.humor = 'feliz'; ev.push({ t: 'tirou', i: p.s }); } else { c.humor = 'caro'; fama(l, -.2); ev.push({ t: 'caro', id: c.id }); }
}
/* vira a página do dia: chamado uma vez quando a noite acaba */
export function viraDia(l) { l.dias.push(l.hoje); l.dias = l.dias.slice(-30); l.hoje = zera(); l.mn = 0; l.prox = 3; l.cli = []; l.fila = []; l.cx = null; }
/* fecha as portas no fim da tarde: quem ainda está na fila paga; os outros vão embora */
export function fechaPortas(l) { const ev = []; for (const c of l.cli) { if (c.est === 'fila') { const t = c.itens.reduce((n, k) => n + k.preco, 0); l.din += t; l.hoje.vendas += t; l.hoje.clientes++; ev.push({ t: 'venda', v: t, id: c.id }); } else if (c.est !== 'sai') { for (const f of [...c.furto, ...c.itens.map(k => k.carta ? { carta: k.carta } : { p: k.p })]) devolve(l, f); } } l.cli = []; l.fila = []; l.cx = null; return ev; }
/* o que vai para o computador da pessoa: a loja inteira, com a fase e o tempo que faltava. Quem estava lá dentro sai como no fim da tarde, e a mercadoria não se perde */
export function retrato(l, f, resta) { const c = structuredClone(l); fechaPortas(c); c.f = f; c.resta = Math.max(0, Math.round(resta * 10) / 10 || 0); return c; }
// até a 1.49.0 só 4 espaços de cada prateleira funcionavam: põe os dois de baixo, vazios, sem tirar nada do lugar
const comSeis = s => s.slots.length !== s.prat * 4 ? s.slots : Array.from({ length: s.prat * ESPACOS }, (x, i) => embaixo(i) ? null : s.slots[Math.floor(i / ESPACOS) * 4 + i % ESPACOS]);
/* abre uma loja guardada, mesmo que o jogo tenha mudado de cartas ou produtos desde então; null se não der para ler */
export function reabre(s) {
  if (!s || s.v !== 2 || !(s.dia >= 1) || !Number.isFinite(s.din) || !s.alb || !Array.isArray(s.slots) || !Array.isArray(s.vit)) return null;
  const n = criaLoja(s.semente | 0), so = o => Object.fromEntries(Object.entries(o || {}).filter(([id]) => CARTA[id])), ha = c => !!c && !!PRODUTO[c.p] && c.q > 0;
  return { ...n, ...s, precos: { ...n.precos, ...s.precos }, alb: so(s.alb), tem: so(s.tem), slots: comSeis(s).map(x => ha(x) ? x : null), caixas: (s.caixas || []).filter(ha), chegando: (s.chegando || []).filter(c => PRODUTO[c?.p]), mao: ha(s.mao) ? s.mao : null, vit: s.vit.map(v => v && CARTA[v.id] ? v : null), cli: [], fila: [], cx: null };
}
export const resumo = l => ({ pts: pontos(l.alb), din: l.din, alb: codifica(l.alb), fama: Math.round(l.fama), hoje: { v: l.hoje.vendas, p: l.hoje.pacotes }, novas: l.novas });

/* loja do computador: só o placar, calculado pela semente. frac = quanto do dia já passou.
   Os dias que já fecharam ficam na memória, senão uma partida longa refaria tudo a cada conta; do dia 400 em diante ela para de crescer */
const POR_DIA = [6, 9, 12, 15, 18], TETO = 400, contas = new Map();
function diaRival(b, d, f, dd, forca) { const l = b.l, q = Math.round(POR_DIA[Math.min(d, 5) - 1] * forca * (.8 + .4 * R(l)) * (SEGUNDA ? .84 : 1)), lug = pega(l, Object.keys(LUGARES)), lug2 = pega(l, Object.keys(LUGARES)), mn = R(l) < .6 ? 1 : 2, g = Math.round(90 + 60 * Math.min(d, 5) + 80 * R(l)); b.din += Math.round(g * dd); for (let i = 0; i < q; i++) { const cs = sorteia(l, i % 2 ? lug : lug2); if (i / q < f) { poeNoAlbum(l, cs); b.pk++; } } for (let i = 0; i < mn; i++) { const cs = sorteiaMeianoite(l); if (f >= 1) { poeNoAlbum(l, cs); b.din -= MEIANOITE.preco; } } }
export function rival(semente, n, dia, frac, forca = 1) {
  if (dia > TETO) { dia = TETO + 1; frac = 0; } const k = semente + ':' + n + ':' + forca; let b = contas.get(k); if (!b || b.d > dia) { if (contas.size > 24) contas.clear(); b = { d: 1, din: DINHEIRO, pk: 0, l: { rng: mistura(semente, n, 991), tem: {}, alb: {}, novas: 0, aberto: 0, hoje: zera() } }; contas.set(k, b); }
  for (; b.d < dia; b.d++) { diaRival(b, b.d, 1, 1, forca); b.l.tem = {}; } const h = structuredClone(b); diaRival(h, dia, lim((frac - .55) / .4, 0, 1), lim(frac / .7, 0, 1), forca);
  return { pts: pontos(h.l.alb), din: Math.max(20, h.din), alb: codifica(h.l.alb), fama: 40, nome: RIVAIS[n % RIVAIS.length], hoje: { v: 0, p: h.pk } };
}
