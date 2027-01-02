// A concorrência e quem trabalha na loja: preços das outras lojas, gerente, compras, segurança, faxina e a venda extra no caixa. Mesma regra do motor.js: sem tela e sem relógio próprio.
import { PRODUTOS, PRODUTO, EQUIPE, RIVAIS, PACOTES, NA_MODA } from './dados.js';
import { PLANTA, LOTE, CAPAC, modaPac, valor, estoque, age, R, mb, mistura, lim, vai, vira, caminha } from './motor.js';

// ---- níveis: 0 = não contratado. Os vendedores vêm com o segundo balcão, já no nível 1
export const nivel = (l, id) => id === 'vendedor' ? (l.mais.length ? Math.max(1, l.mel?.vendedor | 0) : 0) : l.mel?.[id] | 0;
export const proximo = (l, id) => EQUIPE.find(e => e.id === id)?.niveis[nivel(l, id)] || null; // o que dá para pagar agora; null no último nível

// ---- as outras lojas
/* O jeito de cada loja do computador: umas vivem de barganha, outras cobram caro. O preço muda todo dia e sobe no que está na moda. */
const JEITO = [.93, 1.02, 1.1, .97, 1.05], memo = new Map();
export function precosRival(semente, n, dia) {
  const k = semente + ':' + n + ':' + dia; let r = memo.get(k); if (r) return r; const m = modaPac(semente, dia);
  r = Object.fromEntries(PRODUTOS.map((p, i) => [p.id, Math.max(p.custo + 1, Math.round(p.ref * JEITO[n % JEITO.length] * (.92 + .16 * mb(mistura(semente, dia, n * 101 + i, 313))[0]) * (p.id === m ? 1.12 : 1)))]));
  if (memo.size > 200) memo.clear(); memo.set(k, r); return r;
}
export const nomeRival = n => RIVAIS[n % RIVAIS.length];
// os preços de uma pessoa viajam pela sala como "10,0,12": 0 = sem esse produto na loja
export const mandaPrecos = l => PRODUTOS.map(p => estoque(l, p.id) ? l.precos[p.id] : 0).join();
export const lePrecos = t => { const v = String(t || '').split(','), r = {}; if (v.length !== PRODUTOS.length) return r; /* outra versão do jogo, com outra lista de produtos */ PRODUTOS.forEach((p, i) => { const n = v[i] | 0; if (n >= 1 && n <= 99) r[p.id] = n; }); return r; };
/* conc = [{nome, pr: {produto: preço}}]. A loja que vende esse produto mais barato, ou null */
export function maisBarata(conc, p) { let m = null; for (const c of conc || []) { const v = c.pr[p]; if (v && (!m || v < m.v)) m = { v, nome: c.nome }; } return m; }
// preço bom corre de boca em boca: vender abaixo da média das outras traz até 25% mais gente, e acima afasta até 20%
export function movimento(l, conc) { let s = 0, n = 0; for (const p of new Set([...l.slots.map(s => s?.q ? s.p : null), ...EXTRAS.filter(p => l.lado[p] > 0)])) { const v = p && (conc || []).map(c => c.pr[p]).filter(Boolean); if (!v?.length) continue; s += l.precos[p] / (v.reduce((a, b) => a + b, 0) / v.length); n++; } return n ? lim(1 + (1 - s / n), .8, 1.25) : 1; }
// metade da clientela pesquisa antes e aceita pagar até tanto a mais que na loja mais barata; a outra metade nem olha (nesse caso, 99)
export const PESQUISA = .5, FOLGA = .25, tolera = l => R(l) < PESQUISA ? 1 + R(l) * FOLGA : 99;
/* O preço que rende mais: lucro por venda vezes a chance de o cliente levar, com o bolso dele, a moda e a loja mais barata */
export function precoIdeal(l, p, conc) {
  const P = PRODUTO[p], alto = P.ref * (modaPac(l.semente, l.dia) === p ? NA_MODA : 1), c = maisBarata(conc, p); let m = P.ref, melhor = -1;
  for (let v = P.custo + 1; v <= Math.min(99, P.ref * 3); v++) { const bolso = lim((1.5 - v / alto) / .62, 0, 1), fica = c ? 1 - PESQUISA + PESQUISA * lim((1 + FOLGA - v / c.v) / FOLGA, 0, 1) : 1, g = (v - P.custo) * (bolso * fica) ** 1.2; if (g > melhor + 1e-9) { melhor = g; m = v; } }
  return m;
}

// ---- gerente de preços
export const CARTA_ACIMA = 1.08; // a vitrine fica um pouco acima do valor, porque o cliente pechincha
function gerencia(l, dt, ctx, ev) {
  const n = nivel(l, 'gerente'); if (!n) return; const g = l.ger ||= { k: '', t: 0 }; g.t += dt;
  const dia = l.dia + ':' + n, k = dia + (n > 2 ? '|' + (ctx.conc || []).map(c => Object.values(c.pr).join()).join('/') : ''); if (ctx.fase !== 'noite' && (g.k !== k || n > 2 && g.t > 15)) {
    const novo = g.dia !== dia; g.k = k; g.dia = dia; g.t = 0; let q = 0;
    for (const p of PRODUTOS) { if (l.meu?.[p.id]) continue; let v = precoIdeal(l, p.id, ctx.conc); if (n > 2 && ctx.fase === 'aberta' && l.slots.some(s => s?.p === p.id) && estoque(l, p.id) <= 3 && !l.chegando.some(c => c.p === p.id)) v++; /* está acabando: não precisa correr */ if (v !== l.precos[p.id]) { l.precos[p.id] = v; q++; } }
    if (n > 1) for (const c of l.vit) if (c && !c.meu) { const v = lim(Math.round(valor(l.semente, l.dia, c.id, c.v) * CARTA_ACIMA), 1, 9999); if (v !== c.preco) { c.preco = v; q++; } }
    if (q && novo) ev.push({ t: 'precos', n: q });
  }
  // no último nível ele responde a pechincha que ficou sem resposta
  if (n > 2) for (const c of l.cli) if (c.oferta && !c.oferta.eu && c.oferta.t < 16) { const o = c.oferta, v = l.vit[o.i]; ev.push(...age(l, { t: 'responde', id: c.id, r: !v || o.v >= valor(l.semente, l.dia, v.id, v.v) * .92 ? 'sim' : 'meio' }, ctx).ev || []); }
}

// ---- repositor inteligente (ajudante no nível 2)
/* Quantos espaços cada produto merece: 40% para o que está na moda, e o resto dividido entre os pacotes, começando pelos que a loja já vende. Capinha e fichário ficam ao lado do caixa: uma caixa de cada basta */
export function plano(l) {
  const N = l.slots.length, m = modaPac(l.semente, l.dia), a = { [m]: Math.max(2, Math.round(N * .4)), capinha: 1, fichario: 1 }; let resta = N - a[m]; const ps = PACOTES.map(p => p.id).filter(p => p !== m).sort((x, y) => !!estoque(l, y) - !!estoque(l, x));
  for (let i = 0; resta > 0; i++, resta--) { const p = ps[i % ps.length]; a[p] = (a[p] | 0) + 1; } return a;
}
export const RESERVA = 100, reserva = l => l.ord?.reserva ?? RESERVA;
function compra(l, dt, ctx, ev) {
  if (nivel(l, 'ajudante') < 2 || l.ord?.semCompra || ctx.fase === 'noite' || ctx.fase === 'aberta' && ctx.resta < 45) return; l.tc = (l.tc ?? 1) - dt; if (l.tc > 0) return; l.tc = 1.5;
  if (l.caixas.length + l.chegando.length + (l.rep?.cx ? 1 : 0) >= Math.min(LOTE, 14)) return; const a = plano(l); let m = null, n = 0; const na = modaPac(l.semente, l.dia);
  for (const p in a) { const c = CAPAC(p), tem = (estoque(l, p) + l.chegando.filter(x => x.p === p).length * c) / c, falta = a[p] - tem; if (falta < (a[p] > 1 ? .9 : .6)) continue; const v = falta / a[p] + (p === na ? 1 : 0) + (tem ? 0 : .3); if (v > n && l.din - PRODUTO[p].custo * c >= reserva(l)) { n = v; m = p; } }
  if (m && age(l, { t: 'pede', p: m, so: 1 }, ctx).ok) ev.push({ t: 'comprou', p: m });
}
/* A moda mudou e não há espaço livre para ela: devolve o espaço de onde tirar outro produto, ou -1. Só mexe em pacote repetido ou no que menos tem */
export function abreEspaco(l) {
  const m = modaPac(l.semente, l.dia); if (!l.caixas.some(c => c.p === m && !c.tirada) || l.caixas.filter(c => c.tirada).length > 5 || l.slots.some(s => !s || !s.q)) return -1; const conta = {}; for (const s of l.slots) conta[s.p] = (conta[s.p] | 0) + 1; if ((conta[m] | 0) >= plano(l)[m]) return -1;
  let r = -1, n = -1e9; l.slots.forEach((s, i) => { if (s.p === m || PRODUTO[s.p].tipo !== 'pacote') return; const v = conta[s.p] * 100 - s.q; if (v > n) { n = v; r = i; } }); return r;
}

// ---- comprador de cartas: atende a mesa de trocas
/* Carta que melhora o álbum fica guardada; cópia vai para a vitrine. Sem espaço, a cópia espera em l.esp e entra quando alguém comprar. O que ele não pode comprar fica na mesa para a pessoa decidir */
export const ESPERA_VIT = 6, RES_CARTAS = 200, resCartas = l => l.ord?.resCartas ?? RES_CARTAS; // guarda mais que o repositor: carta para o álbum não volta como dinheiro
const faltaNoAlbum = (l, v) => ((v.ver >> 1) + 1) > (l.alb[v.id]?.[v.ver & 1] | 0);
const pedido = (l, v) => nivel(l, 'comprador') > 1 ? Math.max(1, Math.round(v.v * .9)) : v.v;
// por que ele deixaria esta carta para a pessoa: '' = compra; 'caixa' = passaria da reserva; 'vitrine' = cópia demais esperando lugar
export const travaCompra = (l, v) => l.din - pedido(l, v) < resCartas(l) ? 'caixa' : !faltaNoAlbum(l, v) && !l.vit.includes(null) && (l.esp?.length | 0) >= ESPERA_VIT ? 'vitrine' : '';
export const compraSo = l => nivel(l, 'comprador') > 0 && !l.ord?.semCartas;
function atendeTrocas(l, dt, ctx, ev) {
  if (!nivel(l, 'comprador')) return;
  // as cópias que esperavam lugar na vitrine; as que a pessoa já usou de outro jeito saem da lista
  if (l.esp?.length) { l.esp = l.esp.filter(e => l.tem[e.id]?.[e.v] > 0); while (l.esp.length && l.vit.includes(null)) expoeCopia(l, l.esp.shift(), ctx, ev); }
  const [x, z] = PLANTA.comprador, g = l.comp ||= { x, z, t: 0, dir: Math.PI / 2 }, c = compraSo(l) ? l.cli.find(c => c.venda && !c.venda.visto && !travaCompra(l, c.venda)) : null; if (c?.id !== g.id) { g.id = c?.id; g.t = 0; }
  vira(g, c ? c.x : x + 2, c ? c.z : z, dt); if (!c || (g.t += dt) < (nivel(l, 'comprador') > 1 ? 1.5 : 3)) return;
  const v = c.venda; v.v = pedido(l, v); const r = age(l, { t: 'compra', id: c.id, r: 'sim' }, ctx); if (!r.ok) return; ev.push(...r.ev);
  const album = r.ganho > 0, k = { id: v.id, v: v.ver }; let espera = 0; if (!album) { if (l.vit.includes(null)) expoeCopia(l, k, ctx, ev); else { (l.esp ||= []).push(k); espera = 1; } } ev.push({ t: 'compradorFez', ...k, pagou: r.pagou, album, espera });
}
const expoeCopia = (l, k, ctx, ev) => ev.push(...age(l, { t: 'expoe', id: k.id, v: k.v, preco: Math.max(1, Math.round(valor(l.semente, ctx.dia ?? l.dia, k.id, k.v) * l.revende / 100)) }, ctx).ev || []);

// ---- segurança, faxina e divulgador
export const PEGA = [0, .6, .95], TRAZ = [1, 1.12, 1.22, 1.35];
function vigia(l, dt, ctx, ev) {
  const n = nivel(l, 'seguranca'); if (!n) return; const [x, z] = PLANTA.seguranca, g = l.seg ||= { x, z, dir: Math.PI }; let alvo = null;
  for (const c of l.cli) if (c.est === 'foge' && c.furto.length) { c.visto ??= R(l) < PEGA[n] ? 1 : 0; alvo = c; if (c.visto && Math.hypot(c.x - x, c.z - z) < 1.6) ev.push(...age(l, { t: 'para', id: c.id }, ctx).ev || []); } vira(g, alvo ? alvo.x : x - 1, alvo ? alvo.z : z - 3, dt);
}
function faxina(l, dt, ctx) {
  const n = nivel(l, 'faxina'); if (!n) return; const [x, z] = PLANTA.faxina, f = l.fax ||= { x, z, dir: Math.PI, anda: 0, t: 0 }; f.vel = n > 1 ? 2.5 : 1.5; caminha(f, dt); const s = l.suj[0]; if (!s) { f.t = 0; if (vai(f, x, z, l)) vira(f, x - 1, z - 2, dt); return; }
  const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz); if (d > .55) { f.t = 0; vai(f, s.x, s.z, l); return; } f.rota = []; f.alvo = null; vira(f, s.x, s.z, dt); if ((f.t += dt) > (n > 1 ? .7 : 1.6)) { f.t = 0; age(l, { t: 'limpa', id: s.id }, ctx); }
}
export function equipe(l, dt, ctx, ev) { gerencia(l, dt, ctx, ev); compra(l, dt, ctx, ev); vigia(l, dt, ctx, ev); faxina(l, dt, ctx); atendeTrocas(l, dt, ctx, ev); }

// ---- venda extra no caixa: uma oferta por cliente. A mercadoria sai do móvel ao lado do caixa
export const EXTRAS = PRODUTOS.filter(p => p.tipo === 'extra').map(p => p.id);
export const temExtra = (l, p) => l.lado[p] > 0;
/* Capinha combina com carta avulsa; fichário, com quem leva vários pacotes. jeito = quanto o vendedor convence */
export function chanceExtra(l, c, k, p, jeito = 1) { const carta = c.itens.some(i => i.carta), pcs = c.itens.filter(i => i.p && PRODUTO[i.p].tipo === 'pacote').length, ja = c.itens.some(i => i.p === p); if (l.precos[p] > PRODUTO[p].ref * k.bolso * 1.05) return 0; return lim(((p === 'capinha' ? .45 + (carta ? .3 : 0) + (pcs > 1 ? .05 : 0) : .25 + (pcs > 1 ? .25 : 0) + (carta ? .1 : 0)) * (ja ? .3 : 1)) * jeito, 0, .95); }
// o que o vendedor oferece: os dois têm vez, e o que deve render mais com este cliente sai mais. Nada, se nenhum interessa a ele
export function melhorExtra(l, c, k) { const v = EXTRAS.filter(p => temExtra(l, p)).map(p => [chanceExtra(l, c, k, p) * (l.precos[p] - PRODUTO[p].custo), p]).filter(x => x[0] > 0); if (!v.length) return; let x = R(l) * v.reduce((n, y) => n + y[0], 0); return (v.find(y => (x -= y[0]) < 0) || v[0])[1]; }
export const OFERECE = [.6, .6, .85, 1], JEITO_VEND = [1, 1, 1.1, 1.35], RITMO = [1.5, 1.5, 1.15, .85];
