// Regras de uma loja. Cada pessoa roda a sua; a sala só combina o relógio e o placar. Sem tela, sem 3D, sem relógio próprio: tudo entra por `passo` e `age`.
import { CARTAS, CARTA, LUGARES, PACOTES, PACOTE, pacoteDe, NA_MODA, PRODUTOS, PRODUTO, MELHORIAS, EQUIPE, PONTOS, PONTOS_LUGAR, VALOR, MEIANOITE, LADO_CHANCE, DINHEIRO, RIVAIS, NIVEIS, EDICAO, FOILS, FOIL_CHANCE, CARTAS_PACOTE, SEGUNDA, versao, extra, vezes, precoBase, parteFoil, TROCA } from './dados.js';
import { nivel, proximo, equipe, abreEspaco, maisBarata, movimento, tolera, mandaPrecos, temExtra, chanceExtra, melhorExtra, EXTRAS, OFERECE, JEITO_VEND, RITMO, TRAZ, avaliaGiro } from './equipe.js';
export const PLANTA = { // metros; a porta fica na frente (z positivo)
  larg: 14, fundo: 10, porta: [-2.6, 5.0], rua: [-2.6, 7.2], entrega: [-6.3, 4.4],
  prat: [[-1.0, -4.55, 0], [.8, -4.55, 0], [-2.8, -4.55, 0], [2.6, -4.55, 0], [-4.6, -4.55, 0], [4.4, -4.55, 0], [-6.55, -2.3, Math.PI / 2], [-6.55, -.5, Math.PI / 2]], // x, z, giro
  lpr: 1.56, // largura de uma prateleira
  vitrine: [-1.6, -.5], mesa: [-4.7, 1.5], troca: [-3.95, -1.6],
  sala: 4.5, vao: .45, // largura de cada sala comprada, à esquerda; da frente até z = vao não há parede entre a loja e a primeira
  trocas: [[-3.95, -1.6], [-9.3, -3.3], [-9.3, -.5], [-13.8, -3.3], [-13.8, -.5]], jogos: [[1.9, -1.0], [-9.3, 2.6], [-13.8, 2.6]], // a primeira de cada fica na loja de sempre; as outras, nas salas
  atende: [6.25, .45], ajudante: [6.22, 1.15],
  balcoes: [[5.35, .4, 2.4], [5.35, 3.35, 1.8], [5.35, -2.4, 1.7]], // x, z, comprimento. O primeiro é o da pessoa; os outros vêm com vendedor
  lado: [5.35, -1.175, .5, .56], // o móvel de capinhas e fichários, encostado no primeiro balcão: x, z, largura, comprimento
  comprador: [-4.98, -1.6], // atrás da mesa de trocas
  seguranca: [-1.35, 4.3], faxina: [2.9, 4.4], divulgador: [-.9, 5.9], gerente: [3.9, -3.75], // onde cada um espera
};
export const LOTE = 30; // caixas que cabem na loja, contando as que estão chegando
const FRENTE = PLANTA.fundo / 2;
// quantas salas a loja já abriu, e até onde ela vai para a esquerda
export const salas = l => l.mel?.sala2 ? 2 : l.mel?.sala1 ? 1 : 0, esquerda = l => -PLANTA.larg / 2 - PLANTA.sala * salas(l);
// os números das mesas que a loja tem: a de trocas vem de graça, as outras são compradas
export const mesasTroca = l => PLANTA.trocas.map((m, i) => i).filter(i => !i || l.mel?.['troca' + (i + 1)]), mesasJogo = l => PLANTA.jogos.map((m, i) => i).filter(i => l.mel?.[i ? 'jogo' + (i + 1) : 'mesa']);
// um lugar na fila de cada balcão: sete em linha reta, e a partir daí a fila dobra
export const lugarFila = (b, i) => { const [x, z] = PLANTA.balcoes[b]; return i < 7 ? [x - 1 - i * .7, z] : [x - 5.2 + (i - 7) * .7, z + .75]; };
export const mb = s => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return [((t ^ t >>> 14) >>> 0) / 4294967296, s]; };
export const R = l => { const [v, s] = mb(l.rng); l.rng = s; return v; }, ri = (l, a, b) => a + Math.floor(R(l) * (b - a + 1)), pega = (l, v) => v[Math.floor(R(l) * v.length)];
export const mistura = (...v) => { let h = 2166136261; for (const x of v) { h ^= x | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } return h | 0; };
export const lim = (x, a, b) => Math.max(a, Math.min(b, x));

// ---- mercado: igual para todos na sala
export const moda = (semente, dia) => Object.keys(LUGARES)[Math.floor(mb(mistura(semente, dia, 77))[0] * Object.keys(LUGARES).length)];
// o pacote que tem o reino da moda é o que todo mundo procura
export const modaPac = (semente, dia) => pacoteDe(moda(semente, dia));
const memo = new Map();
// o preço anda com os últimos 8 dias: assim ele sobe e desce para sempre, sem encostar no teto numa loja antiga
export function valor(semente, dia, id, ver = 0) { const k = semente + ':' + dia + ':' + id + ver; let v = memo.get(k); if (v) return v; const c = CARTA[id]; let f = 1; for (let d = Math.max(1, dia - 7); d <= dia; d++) f *= .82 + .40 * mb(mistura(semente, d, c.i * 3 + (ver & 1) * 2))[0]; f = lim(f, .55, 1.9); if (moda(semente, dia) === c.lugar) f *= 1.25; v = Math.max(1, Math.round(precoBase(c, ver) * f)); if (memo.size > 4000) memo.clear(); memo.set(k, v); return v; }

// ---- pacotes
const listas = new Map(), doLugar = (lugar, rar, col = 0) => { const k = lugar + ':' + rar + ':' + col; if (!listas.has(k)) listas.set(k, CARTAS.filter(c => c.rar === rar && (!lugar || c.lugar === lugar) && (!col || c.col === col))); return listas.get(k); };
const doMeianoite = rar => MEIANOITE.cols.flatMap(k => doLugar(null, rar, k));
const tipoFoil = (x, c) => { for (let i = 1; i < FOILS.length; i++) if ((x -= parteFoil(i, c)) < 0) return i; return 1; };
// sorteios separados: nível, 1ª edição, foil e, se for foil, qual
export function acabamento(l, lado, foilCerto = false, c = null) { let n = 0; for (let i = NIVEIS.length - 1; i > 0 && !n; i--) if (R(l) < NIVEIS[i].chance) n = i; const ed = !n && R(l) < EDICAO.chance ? 1 : 0, foil = R(l) < FOIL_CHANCE || foilCerto ? tipoFoil(R(l), c) : 0; return versao(lado, n, ed, foil); }
/* Pacote: 7 cartas. As 6 primeiras podem ser qualquer coisa, de comum a lendária, com os acabamentos da tabela.
   Nenhuma criatura sai duas vezes no mesmo pacote. Com o álbum de quem abre, a última é uma que ele ainda não tem, enquanto faltar alguma daquela raridade.
   A última é sempre foil (1 em 25 é Ghost), com chance maior de criatura rara, e também pode subir para Prata, Ouro, EX ou Full Art. */
const RARIDADE = [[.62, .89, .98], [.40, .76, .95]]; // até onde vai comum, incomum e rara; o resto é lendária
export function sorteia(l, p, alb = null) {
  const s = [], col = PACOTE[p].col, novas = (v, lado) => alb ? v.filter(c => !alb[c.id]?.[lado]) : []; for (let i = 0; i < CARTAS_PACOTE; i++) {
    const fim = i === CARTAS_PACOTE - 1, x = R(l), f = RARIDADE[+fim], rar = x < f[0] ? 0 : x < f[1] ? 1 : x < f[2] ? 2 : 3, lado = R(l) < LADO_CHANCE(col) ? 1 : 0, v = doLugar(null, rar, col).filter(c => !s.some(k => k.id === c.id)), falta = fim ? novas(v, lado) : [], c = pega(l, falta.length ? falta : v);
    s.push({ id: c.id, v: acabamento(l, lado, fim, c) }); } return s;
}
export function sorteiaMeianoite(l) { const s = []; for (let i = 0; i < 3; i++) { const x = R(l), rar = x < .42 ? 0 : x < .74 ? 1 : x < .94 ? 2 : 3; const c = pega(l, doMeianoite(rar)); s.push({ id: c.id, v: acabamento(l, i === 2 || R(l) < .25 ? 1 : 0, false, c) }); } return s; }
// álbum: alb[id] = [normal, mutante]; 0 = não tem, senão 1 + acabamento da melhor que já passou pela sua mão
export const melhor = (alb, id, lado) => lado + 2 * ((alb[id]?.[lado] || 1) - 1);
export function pontos(alb) { let p = 0; for (const c of CARTAS) for (let v = 0; v < 2; v++) if (alb[c.id]?.[v]) p += PONTOS[v][c.rar] + extra(melhor(alb, c.id, v)); for (const g in LUGARES) for (const v of [0, 1]) if (CARTAS.every(c => c.lugar !== g || alb[c.id]?.[v])) p += PONTOS_LUGAR[LUGARES[g].col] * (v ? 2 : 1); return p; }
export const conta = (alb, v, col = 0) => CARTAS.reduce((n, c) => n + (alb[c.id]?.[v] && (!col || c.col === col) ? 1 : 0), 0);
const LETRAS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_.~!*()@:;'; // uma letra por carta; vai até 71
export const codifica = alb => [0, 1].map(v => CARTAS.map(c => LETRAS[alb[c.id]?.[v] | 0] || '1').join('')).join('-');
export const decodifica = t => { const p = String(t).split('-'), a = {}; CARTAS.forEach((c, i) => { a[c.id] = [0, 1].map(v => { const n = p[v]?.[i] ? LETRAS.indexOf(p[v][i]) : 0; return n >= 1 && n <= NIVEIS.length * 2 * FOILS.length ? n : 0; }); }); return a; };

// ---- loja
export function criaLoja(semente, quem = 0) {
  const l = { v: 2, pv: 2, pk: 2, semente, rng: mistura(semente, quem, 5), din: DINHEIRO, fama: 30, caixas: [], prat: 2, pl: 2, slots: Array(2 * ESPACOS).fill(null), lado: { capinha: 8, fichario: 0 }, precos: Object.fromEntries(PRODUTOS.map(p => [p.id, p.ref])), vit: Array(6).fill(null), alb: {}, tem: {}, cli: [], suj: [], fila: [], cx: null, mais: [], rep: null, mao: null, chegando: [], seq: 1, prox: 4, t: 0, mn: 0, dia: 1, hoje: zera(), dias: [], aberto: 0, novas: 0, paga: TROCA.paga, revende: TROCA.revende };
  const p = i => PACOTES[i % PACOTES.length].id; l.slots[0] = { p: p(0), q: 10 }; l.slots[1] = { p: p(1), q: 10 }; l.slots[2] = { p: p(2), q: 6 }; poeCaixa(l, p(2), 12); poeCaixa(l, p(0), 12); return l;
}
const zera = () => ({ vendas: 0, gasto: 0, clientes: 0, perdidos: 0, pegos: 0, furtos: 0, pacotes: 0, extras: 0, compradas: 0 });
// as caixas chegam empilhadas perto da porta: 4 por fileira, 3 fileiras, no primeiro lugar livre de baixo para cima
function poeCaixa(l, p, q, id = l.seq++) { let n = 0, x, y, z; do { x = PLANTA.entrega[0] + n % 4 * .6; z = PLANTA.entrega[1] - Math.floor(n / 4) % 3 * .5; y = Math.floor(n++ / 12); } while (l.caixas.some(c => c.y === y && Math.abs(c.x - x) < .5 && Math.abs(c.z - z) < .4)); l.caixas.push({ id, p, q, x, z, y }); }
// caixa largada onde agora há um móvel (mesa comprada, ou que chegou numa versão nova) vai para a entrega
function desocupa(l) { const M = [...mesas(l), [PLANTA.lado[0], PLANTA.lado[1], .55, .5]], fora = l.caixas.filter(c => M.some(([x, z, w, d]) => Math.abs(c.x - x) < w + .1 && Math.abs(c.z - z) < d)); if (!fora.length) return; l.caixas = l.caixas.filter(c => !fora.includes(c)); for (const c of fora) poeCaixa(l, c.p, c.q, c.id); }
// onde a caixa cai: dentro da loja, e não na parede entre as salas
const chao = (l, x, z) => { x = lim(x, esquerda(l) + .4, 6.6); z = lim(z, -4.0, 4.6); if (salas(l) && z < PLANTA.vao + .2 && Math.abs(x - divisoria[0]) < .4) x = divisoria[0] + (x < divisoria[0] ? -.4 : .4); return { x, z }; };
// tira uma caixa do chão; as que estavam em cima dela descem
function tiraCaixa(l, i) { const c = l.caixas.splice(i, 1)[0]; for (const o of l.caixas) if (o.y > c.y && Math.abs(o.x - c.x) < .05 && Math.abs(o.z - c.z) < .05) o.y--; return c; }
// o primeiro balcão é a própria loja (fila e cx); os comprados ficam em `mais`, no mesmo formato
export const balcoes = l => [l, ...l.mais]; const novoBalcao = () => ({ fila: [], cx: null, aj: 0 });
const caixasNaLoja = l => l.caixas.length + l.chegando.length + (l.rep?.cx ? 1 : 0);
export const estoque = (l, p) => (l.lado?.[p] | 0) + l.slots.reduce((n, s) => n + (s?.p === p ? s.q : 0), 0) + l.caixas.reduce((n, c) => n + (c.p === p ? c.q : 0), 0) + (l.mao?.p === p ? l.mao.q : 0) + (l.rep?.cx?.p === p ? l.rep.cx.q : 0);
export const CAPAC = p => PRODUTO[p].caixa;
// capinhas e fichários não vão para a prateleira: ficam no móvel ao lado do caixa, duas caixas de cada, e quem atende oferece dali
export const ehExtra = p => PRODUTO[p]?.tipo === 'extra', cabeLado = p => CAPAC(p) * 2;
export const lugarLado = p => { const [x, z] = PLANTA.lado; return { x, z, y: p === 'capinha' ? .9 : .1, a: -Math.PI / 2, fx: x - .95, fz: z }; };
const lugar = i => typeof i === 'string' ? lugarLado(i) : lugarSlot(i); // o ajudante leva a um espaço (número) ou ao móvel do lado (nome do produto)
// cada prateleira tem 6 espaços, nesta ordem: andar do meio, de cima e de baixo, sempre esquerda e direita
export const ESPACOS = 6, embaixo = i => i % ESPACOS > 3;
export const lugarSlot = i => { const [x, z, a] = PLANTA.prat[Math.floor(i / ESPACOS)], s = (i & 1 ? .375 : -.375), y = [.72, 1.32, .10][i % ESPACOS >> 1]; return { x: x + Math.cos(a) * s, z: z - Math.sin(a) * s, y, a, fx: x + Math.cos(a) * s + Math.sin(a) * .95, fz: z - Math.sin(a) * s + Math.cos(a) * .95 }; };
export const gasta = (l, v) => { l.din -= v; l.hoje.gasto += v; }, fama = (l, v) => { l.fama = lim(l.fama + v * (v > 0 && l.mel?.mesa ? 1.5 : 1), 0, 100); };
const soma = (l, id, v, n = 1) => { const a = l.tem[id] ||= {}; a[v] = (a[v] | 0) + n; };
// guarda a carta e devolve quantos pontos ela trouxe: criatura nova vale tudo, acabamento melhor vale a diferença
export const guarda = (l, id, v, n = 1) => { const b = l.alb[id] ||= [0, 0], m = v & 1, antes = b[m] ? extra(melhor(l.alb, id, m)) : -1, nova = !b[m]; soma(l, id, v, n); const g = nova ? PONTOS[m][CARTA[id].rar] + extra(v) : Math.max(0, extra(v) - antes); if (g > 0) { b[m] = (v >> 1) + 1; l.novas++; } return { nova, ganho: g }; };
const erro = e => ({ ok: false, erro: e });

/* ações da pessoa. ctx = {fase, dia}. Devolve {ok, ev:[...]} ou {ok:false, erro} */
export function age(l, a, ctx) {
  const ev = [], ok = x => ({ ok: true, ev, ...x });
  switch (a.t) {
    case 'pede': { const p = PRODUTO[a.p], n = lim(a.n | 0 || 1, 1, 9); if (!p) return erro('Produto?'); const c = p.custo * p.caixa * n; if (l.din < c) return erro('Falta dinheiro para essa caixa.'); if (caixasNaLoja(l) + n > LOTE) return erro('O depósito está cheio.'); gasta(l, c); for (let i = 0; i < n; i++) l.chegando.push({ p: a.p, t: 4 + i * .8, ...(a.so && { so: 1 }) }); return ok(); }
    case 'preco': { if (!PRODUTO[a.p]) return erro('Produto?'); l.precos[a.p] = lim(Math.round(a.v), 1, 99); if (nivel(l, 'gerente')) (l.meu ||= {})[a.p] = 1; return ok(); } // com gerente, o preço que você mexe passa a ser seu, e ele não toca mais
    case 'devolve': { if (a.p) delete l.meu?.[a.p]; else if (l.vit[a.i]) delete l.vit[a.i].meu; if (l.ger) l.ger.k = ''; return ok(); }
    case 'tranca': { const v = a.p ? PRODUTO[a.p] : l.vit[a.i]; if (!v) return erro('?'); if (!a.v) return age(l, { t: 'devolve', p: a.p, i: a.i }, ctx); if (a.p) (l.meu ||= {})[a.p] = 1; else v.meu = 1; return ok(); } // preço trancado: o gerente não mexe
    case 'ordem': { const o = l.ord ||= {}; if (a.compra != null) o.semCompra = a.compra ? 0 : 1; if (a.reserva != null) o.reserva = lim(Math.round(a.reserva) || 0, 0, 1e6); if (a.cartas != null) o.semCartas = a.cartas ? 0 : 1; if (a.resCartas != null) o.resCartas = lim(Math.round(a.resCartas) || 0, 0, 1e6); return ok(); }
    case 'oferece': return oferece(l, l, a.p, ev) ? ok() : erro(!l.cx ? 'Não há ninguém no caixa.' : l.cx.of ? 'Você já ofereceu algo a este cliente.' : ehExtra(a.p) ? `${PRODUTO[a.p].nome}: acabou ao lado do caixa.` : 'Isso não se oferece no caixa.');
    case 'melhora': { const e = EQUIPE.find(e => e.id === a.id); if (e) { if (e.pede && !l.mel?.[e.pede]) return erro('Compre antes: ' + MELHORIAS.find(x => x.id === e.pede).nome + '.'); const n = proximo(l, e.id); if (!n) return erro('Já está no nível mais alto.'); if (l.din < n.preco) return erro('Falta dinheiro.'); gasta(l, n.preco); (l.mel ||= {})[e.id] = nivel(l, e.id) + 1; ev.push({ t: 'equipe', id: e.id, n: l.mel[e.id] }); return ok(); }
      const m = MELHORIAS.find(m => m.id === a.id); if (!m || l.mel?.[m.id]) return erro('Você já tem.'); if (m.pede && !l.mel?.[m.pede]) return erro('Compre antes: ' + MELHORIAS.find(x => x.id === m.pede).nome + '.'); if (l.din < m.preco) return erro('Falta dinheiro.'); gasta(l, m.preco); (l.mel ||= {})[m.id] = 1; if (m.id.startsWith('prat')) { l.prat++; l.slots.push(...Array(ESPACOS).fill(null)); } if (m.id.startsWith('balcao')) l.mais.push(novoBalcao()); if (m.id === 'vitrine') while (l.vit.length < 12) l.vit.push(null); desocupa(l); ev.push({ t: 'melhora', id: m.id }); return ok(); }
    case 'pega': { if (l.mao) return erro('Você já está com uma caixa.'); const i = l.caixas.findIndex(c => c.id === a.id); if (i < 0) return erro('Essa caixa já saiu dali.'); l.mao = tiraCaixa(l, i); ev.push({ t: 'pega' }); return ok(); }
    case 'solta': { if (!l.mao) return ok(); if (l.mao.q > 0) l.caixas.push({ ...l.mao, ...chao(l, a.x, a.z), y: 0 }); l.mao = null; ev.push({ t: 'solta' }); return ok(); }
    case 'repoe': { const s = l.slots[a.i], m = l.mao; if (a.i >= l.slots.length) return erro('?'); if (!m) return erro('Pegue uma caixa primeiro.'); if (ehExtra(m.p)) return erro('Isso fica no móvel ao lado do caixa.'); if (s && s.q > 0 && s.p !== m.p) return erro('Aqui já tem ' + PRODUTO[s.p].nome + '.'); const cap = CAPAC(m.p), q = s?.p === m.p ? s.q : 0, n = Math.min(cap - q, m.q); if (n <= 0) return erro('Este espaço está cheio.'); l.slots[a.i] = { p: m.p, q: q + n }; m.q -= n; ev.push({ t: 'repoe', i: a.i, n }); if (!m.q) { l.mao = null; ev.push({ t: 'caixaVazia' }); } return ok(); }
    case 'lado': { const m = l.mao; if (!m) return erro('Pegue uma caixa primeiro.'); if (!ehExtra(m.p)) return erro('Aqui só ficam capinhas e fichários.'); const n = Math.min(cabeLado(m.p) - l.lado[m.p], m.q); if (n <= 0) return erro('Já está cheio.'); l.lado[m.p] += n; m.q -= n; ev.push({ t: 'repoe', i: m.p, n }); if (!m.q) { l.mao = null; ev.push({ t: 'caixaVazia' }); } return ok(); }
    case 'recolhe': { const s = l.slots[a.i]; if (!s?.q) return erro('Está vazio.'); if (l.mao && l.mao.p !== s.p) return erro('A caixa na sua mão é de outro produto.'); if (l.mao) l.mao.q += s.q; else l.mao = { id: l.seq++, p: s.p, q: s.q, x: 0, z: 0, y: 0, tirada: 1 }; l.slots[a.i] = null; ev.push({ t: 'pega' }); return ok(); }
    case 'limpa': { const i = l.suj.findIndex(s => s.id === a.id); if (i < 0) return ok(); l.suj.splice(i, 1); fama(l, .8); ev.push({ t: 'limpa' }); return ok(); }
    case 'bipa': { const c = l.cx; if (!c || c.pronto) return ok(); const k = c.itens.find((x, i) => !x.ok && (a.i == null || i === a.i)); if (!k) return ok(); k.ok = 1; ev.push({ t: 'bipe' }); if (c.itens.every(x => x.ok)) { c.pronto = 1; ev.push({ t: 'total' }); } return ok(); }
    case 'cobra': { const c = l.cx; if (!c?.pronto) return erro('Passe todos os itens primeiro.'); if (c.modo === 'dinheiro') { const tr = c.pago - c.total; if (a.troco < tr) return erro('Está faltando troco.'); l.din -= a.troco - tr; if (a.troco > tr) ev.push({ t: 'trocoAMais', v: a.troco - tr }); } fecha(l, ev, 1); return ok(); }
    case 'para': { const c = l.cli.find(c => c.id === a.id); if (!c || c.tipo !== 'esperto' || !c.furto?.length) return erro('Está tudo certo com esse cliente.'); for (const f of c.furto) devolve(l, f); c.furto = []; c.pego = 1; c.est = 'sai'; c.vel = 1.6; c.alvo = null; l.din += 12; l.hoje.pegos++; fama(l, 3); ev.push({ t: 'pegou', id: c.id }); return ok(); }
    case 'responde': { const c = l.cli.find(c => c.id === a.id), o = c?.oferta; if (!o) return erro('A conversa já acabou.'); const v = l.vit[o.i]; if (!v) { c.oferta = null; c.est = 'segue'; return ok(); }
      if (a.r === 'sim') { leva(l, c, o.i, o.v); ev.push({ t: 'negocio', id: c.id, v: o.v }); fama(l, .6); } else if (a.r === 'meio' && !o.contra) { const m = Math.round((o.v + v.preco) / 2); o.contra = 1; if (R(l) < .62) { leva(l, c, o.i, m); ev.push({ t: 'negocio', id: c.id, v: m }); } else { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } } else { if (o.v / v.preco > .85 && R(l) < .4) { leva(l, c, o.i, v.preco); ev.push({ t: 'negocio', id: c.id, v: v.preco }); } else { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } } return ok(); }
    case 'taxas': { const [a1, b1] = TROCA.limPaga, [a2, b2] = TROCA.limRevende; if (a.paga) l.paga = lim(Math.round(a.paga), a1, b1); if (a.revende) l.revende = lim(Math.round(a.revende), a2, b2); return ok(); }
    case 'conversa': { const v = l.cli.find(c => c.id === a.id)?.venda; if (!v) return erro('A conversa já acabou.'); if (!v.visto) { v.visto = 1; v.t = TROCA.espera; } return ok(); } // quem é atendido espera mais um pouco, uma vez só
    case 'compra': { const c = l.cli.find(c => c.id === a.id), v = c?.venda; if (!v) return erro('A conversa já acabou.'); if (a.r === 'nao') { levanta(c, 'triste'); return ok(); } const menos = a.r === 'menos', p = menos ? pedeMenos(v.v) : v.v; if (menos && v.contra) return erro('Ele não baixa mais.'); if (l.din < p) return erro('Falta dinheiro para essa carta.');
      if (menos) { v.contra = 1; if (R(l) >= .5) { levanta(c, 'bravo'); ev.push({ t: 'semVenda', id: c.id }); return ok({ recusou: 1 }); } } gasta(l, p); l.hoje.compradas = (l.hoje.compradas | 0) + 1; fama(l, .5); const g = guarda(l, v.id, v.ver); levanta(c, 'feliz'); ev.push({ t: 'comprouCarta', id: c.id, v: p }); return ok({ carta: { id: v.id, v: v.ver }, pagou: p, ...g }); }
    case 'expoe': { const q = l.tem[a.id]?.[a.v] | 0; if (q < 1) return erro('Você não tem essa carta.'); const i = a.i ?? l.vit.indexOf(null); if (i < 0 || i >= l.vit.length || l.vit[i]) return erro('A vitrine está cheia.'); l.tem[a.id][a.v]--; l.vit[i] = { id: a.id, v: a.v, preco: lim(Math.round(a.preco || valor(l.semente, ctx.dia, a.id, a.v)), 1, 9999), ...(a.meu ? { meu: 1 } : {}) }; ev.push({ t: 'expoe', i }); return ok(); }
    case 'retira': { const v = l.vit[a.i]; if (!v) return ok(); l.vit[a.i] = null; soma(l, v.id, v.v); return ok(); }
    case 'precoCarta': { const v = l.vit[a.i]; if (v) { v.preco = lim(Math.round(a.v), 1, 9999); if (nivel(l, 'gerente') > 1) v.meu = 1; } return ok(); }
    case 'abre': { if (!PACOTE[a.p]) return erro('Pacote?'); const c = l.caixas.find(c => c.p === a.p && c.q > 0) || (l.mao?.p === a.p && l.mao.q > 0 ? l.mao : null), s = !c && l.slots.find(s => s?.p === a.p && s.q > 0); if (!c && !s) return erro('Acabou o estoque desse pacote.'); (c || s).q--; if (c && c !== l.mao && !c.q) tiraCaixa(l, l.caixas.indexOf(c)); if (l.mao && !l.mao.q) l.mao = null; return ok({ cartas: poeNoAlbum(l, sorteia(l, a.p, l.alb)) }); }
    case 'meianoite': { if (ctx.fase !== 'noite') return erro('Ele só aparece à noite.'); if (l.mn >= MEIANOITE.porDia) return erro('Ele já foi embora.'); if (l.din < MEIANOITE.preco) return erro('Falta dinheiro.'); gasta(l, MEIANOITE.preco); l.mn++; return ok({ cartas: poeNoAlbum(l, sorteiaMeianoite(l)), escuro: true }); }
  } return erro('Não sei fazer isso.');
}
function poeNoAlbum(l, cs) { l.aberto++; l.hoje.pacotes++; return cs.map(c => ({ ...c, ...guarda(l, c.id, c.v) })); }
function devolve(l, f) { if (f.carta) { const i = l.vit.indexOf(null); if (i >= 0) l.vit[i] = f.carta; else soma(l, f.carta.id, f.carta.v); return; } if (ehExtra(f.p)) { l.lado[f.p]++; return; } const s = l.slots.find(s => s?.p === f.p && s.q < CAPAC(f.p)); if (s) s.q++; else { const v = l.slots.findIndex(s => !s || !s.q); if (v >= 0) l.slots[v] = { p: f.p, q: 1 }; else poeCaixa(l, f.p, 1); } }
function leva(l, c, i, v) { const k = l.vit[i]; l.vit[i] = null; c.itens.push({ carta: k, preco: v }); c.oferta = null; c.est = 'segue'; c.humor = 'feliz'; }
function fecha(l, ev, bem, B = l) { const c = B.cx, k = l.cli.find(x => x.id === c.cli); l.din += c.total; l.hoje.vendas += c.total; l.hoje.clientes++; fama(l, bem); B.cx = null; B.fila.shift(); if (k) { k.est = 'sai'; k.humor = 'feliz'; k.sacola = 1; const p = k.itens.filter(i => PACOTE[i.p]); if (p.length && R(l) < .2 + .6 * l.paga / 100) k.abre = pega(l, p).p; /* comprou pacote: pode abrir um ali mesmo, e loja que paga melhor atrai mais gente */ } ev.push({ t: 'venda', v: c.total, id: c.cli }); }

// ---- mesa de trocas: o cliente que pagou por um pacote abre ali, e oferece a melhor carta à loja
export const CARTA_A_CADA = .8, mesaDe = lug => PLANTA.trocas[lug >> 1], lugarTroca = lug => [mesaDe(lug)[0], mesaDe(lug)[1] + (lug & 1 ? -.88 : .88)], // lug = mesa * 2 + lado
  pedeMenos = v => Math.max(1, Math.round(v * .85));
const levanta = (c, humor) => { c.venda = c.pac = null; c.est = 'sai'; c.humor = humor; c.alvo = null; };
function senta(l, c, ctx) { const p = c.abre; c.abre = null; if (ctx.fase !== 'aberta' || !(ctx.resta > 50)) return; for (const i of mesasTroca(l).flatMap(m => [m * 2, m * 2 + 1])) if (!l.cli.some(x => x.est === 'troca' && x.lug === i)) { c.est = 'troca'; c.lug = i; c.pac = { p, t: 0, n: 0 }; c.alvo = null; return; } }
function naTroca(l, c, dt, ctx, ev) {
  const [x, z] = lugarTroca(c.lug); if (!vai(c, x, z, l)) return; vira(c, ...mesaDe(c.lug), dt); const v = c.venda, k = c.pac;
  if (v) { if (ctx.fase !== 'aberta') v.t = Math.min(v.t, 20); /* de noite a loja quer fechar */ if ((v.t -= dt) <= 0) { levanta(c, 'triste'); ev.push({ t: 'semVenda', id: c.id }); } return; }
  if (!k.cartas) { if ((k.t += dt) < 1) return; k.t = 0; k.cartas = sorteia(l, k.p); ev.push({ t: 'rasgou', id: c.id }); return; }
  if ((k.t += dt) < CARTA_A_CADA) return; k.t = 0; if (++k.n < k.cartas.length) return;
  let m = null, val = 0; for (const y of k.cartas) { const w = valor(l.semente, l.dia, y.id, y.v); if (w > val) { val = w; m = y; } }
  // o mínimo que ele aceita vai de 50% a 85% do valor. Se a loja paga menos, ele pede o dele ou, quanto maior a diferença, vai embora sem oferecer
  const min = .5 + .35 * R(l), falta = min - l.paga / 100; if (val < TROCA.minimo) return levanta(c, 'triste'); if (falta > 0 && R(l) < falta * 2.5) { levanta(c, 'pouco'); ev.push({ t: 'pagaPouco', id: c.id }); return; }
  c.venda = { id: m.id, ver: m.v, val, v: Math.max(1, Math.round(val * Math.max(min, l.paga / 100))), t: TROCA.espera }; ev.push({ t: 'querVender', id: c.id });
}

// ---- mesa de jogo: quem já pagou senta, espera outro cliente, e os dois jogam uma partida
export const JOGO = { chance: .4, comPar: .85, espera: 14, dura: [18, 32] }, lugarJogo = (m, la) => [PLANTA.jogos[m][0] + (la ? -.85 : .85), PLANTA.jogos[m][1]];
export const parceiro = (l, c) => l.cli.find(x => x !== c && x.est === 'joga' && x.jg === c.jg);
function vaiJogar(l, c, ctx) {
  const ms = mesasJogo(l); if (!ms.length || c.jogou || !c.sacola || c.humor === 'bravo' || c.humor === 'pouco' || c.z > FRENTE - .5 || ctx.fase !== 'aberta' || !(ctx.resta > 45)) return;
  const gente = m => l.cli.filter(x => x.est === 'joga' && x.jg === m), so = ms.find(m => gente(m).length === 1), m = so ?? ms.find(m => !gente(m).length); if (m == null) return;
  c.jogou = 1; if (R(l) > (so != null ? JOGO.comPar : JOGO.chance)) return; c.la = gente(m)[0]?.la === 0 ? 1 : 0; /* antes de ele mesmo contar como gente da mesa */ c.est = 'joga'; c.jg = m; c.tj = 0; c.te = 0; c.par = 0; c.humor = null; c.alvo = null;
}
function noJogo(l, c, dt, ctx, ev) {
  const sai = h => { c.est = 'sai'; c.humor = h; c.alvo = null; c.par = 0; }; if (!vai(c, ...lugarJogo(c.jg, c.la), l)) { c.te = 0; return; } vira(c, ...PLANTA.jogos[c.jg], dt); const o = parceiro(l, c);
  if (!c.par) { if (o && !o.rota?.length && o.alvo) { const t = JOGO.dura[0] + R(l) * (JOGO.dura[1] - JOGO.dura[0]); c.par = o.id; o.par = c.id; c.tj = o.tj = t; ev.push({ t: 'comecaJogo', m: c.jg }); } else if (c.te > JOGO.espera && !o || ctx.fase !== 'aberta') sai(null); return; }
  if (ctx.fase !== 'aberta') c.tj = Math.min(c.tj, 6); if ((c.tj -= dt) > 0 || !o) { if (!o) sai(null); return; }
  const g = R(l) < .5; sai(g ? 'feliz' : null); o.est = 'sai'; o.humor = g ? null : 'feliz'; o.alvo = null; o.par = 0; fama(l, .5); l.hoje.partidas = (l.hoje.partidas | 0) + 1; ev.push({ t: 'fimJogo', m: c.jg, id: g ? c.id : o.id });
}

// ---- clientes
const prateleira = (l, i) => l.slots.slice(i - i % ESPACOS, i - i % ESPACOS + ESPACOS);
const CORPOS = ['capivara', 'onca', 'tucano', 'tamandua', 'mico', 'lobo'];
function nasce(l) {
  const x = R(l), tipo = x < .09 && l.dia > 1 || x < .05 ? 'esperto' : x < .36 ? 'colecionador' : 'comum', c = { id: l.seq++, tipo, corpo: pega(l, CORPOS), cor: ri(l, 0, 7), x: PLANTA.rua[0] + (R(l) - .5), z: PLANTA.rua[1], dir: Math.PI, vel: 1.15 + R(l) * .4, est: 'entra', planos: [], itens: [], furto: [], paciencia: (l.mel?.mesa ? 62 : 42) + R(l) * 14, espera: 0, anda: 0, humor: null, bolso: .88 + R(l) * .62 };
  const cheios = l.slots.map((s, i) => i).filter(i => l.slots[i]?.q || !embaixo(i) && (i < 2 * ESPACOS || prateleira(l, i).some(s => s?.p))), /* o andar de baixo vazio não conta como falta, nem a prateleira comprada que ainda não foi usada */ n = ri(l, 1, 3); if (tipo === 'colecionador' && l.vit.some(Boolean)) c.planos.push({ v: 1 }); for (let i = 0; i < n; i++) { const m = modaPac(l.semente, l.dia), quer = R(l) < .35 ? m : null, k = quer ? l.slots.findIndex(s => s?.p === quer && s.q > 0) : -1; c.planos.push({ s: k >= 0 ? k : pega(l, cheios) }); } if (tipo !== 'colecionador' && R(l) < .25 && l.vit.some(Boolean)) c.planos.push({ v: 1 }); return c;
}
/* Caminho de quem anda sozinho: os móveis são retângulos já com folga para o corpo, e o caminho mais curto passa pelos cantos deles */
const mesas = l => [...mesasTroca(l).map(i => [...PLANTA.trocas[i], .8, .75]), ...mesasJogo(l).map(i => [...PLANTA.jogos[i], .75, .65])];
// a parede que sobra entre a loja e a primeira sala: meio e metade do comprimento
export const divisoria = [-PLANTA.larg / 2, (PLANTA.vao - FRENTE) / 2, .1, (PLANTA.vao + FRENTE) / 2];
const moveis = l => [[...PLANTA.vitrine, 1.3, .8], [...PLANTA.mesa, .75, .75], ...mesas(l), ...salas(l) ? [[divisoria[0], divisoria[1], .35, divisoria[3] + .3]] : [], [PLANTA.lado[0], PLANTA.lado[1], .55, .56], ...PLANTA.balcoes.slice(0, 1 + l.mais.length).map(([x, z, c]) => [x, z, .65, c / 2 + .28])];
const cruza = (M, ax, az, bx, bz) => M.some(([x, z, w, d]) => { let a = 0, b = 1; for (const [p, q, c, s] of [[ax, bx - ax, x, w], [az, bz - az, z, d]]) { if (Math.abs(q) < 1e-9) { if (Math.abs(p - c) >= s) return false; continue; } const t1 = (c - s - p) / q, t2 = (c + s - p) / q; a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); } return b - a > 1e-6; });
function contorna(M, ax, az, x, z, esq) { // devolve só os pontos do meio
  M = M.filter(m => ![[ax, az], [x, z]].some(([p, q]) => Math.abs(p - m[0]) < m[2] && Math.abs(q - m[1]) < m[3])); if (!cruza(M, ax, az, x, z)) return [];
  const N = [[ax, az], [x, z], ...M.flatMap(([a, b, w, d]) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([i, j]) => [a + i * (w + .03), b + j * (d + .03)])).filter(([a, b]) => a > esq + .3 && a < PLANTA.larg / 2 - .3 && Math.abs(b) < FRENTE - .3)], D = N.map((n, i) => i ? 1e9 : 0), de = [], feito = new Set();
  for (;;) { let i = -1; for (let k = 0; k < N.length; k++) if (!feito.has(k) && D[k] < 1e9 && (i < 0 || D[k] < D[i])) i = k; if (i < 0) return []; if (i === 1) break; feito.add(i); for (let k = 1; k < N.length; k++) { const L = D[i] + Math.hypot(N[k][0] - N[i][0], N[k][1] - N[i][1]); if (!feito.has(k) && L < D[k] && !cruza(M, ...N[i], ...N[k])) { D[k] = L; de[k] = i; } } }
  const r = []; for (let k = de[1]; k; k = de[k]) r.unshift(N[k]); return r;
}
function rota(c, x, z, l) { const r = [], P = PLANTA.porta[0], F = FRENTE - .1; if (c.z > F && z < F) r.push([P, F]); else if (c.z < F && z > F) r.push([P, F - .2], [P, F + .5]); const de = c.z > F ? [P, F] : [c.x, c.z], ate = z > F ? [P, F - .2] : [x, z]; r.splice(c.z > F ? 1 : 0, 0, ...c.z > F && z > F ? [] : contorna(moveis(l), ...de, ...ate, esquerda(l))); r.push([x, z]); return r; }
export function vai(c, x, z, l) { if (c.alvo && Math.hypot(c.alvo[0] - x, c.alvo[1] - z) < .05) return Math.hypot(c.x - x, c.z - z) < .08; c.alvo = [x, z]; c.rota = rota(c, x, z, l); return false; }
export function caminha(c, dt) { if (!c.rota?.length) { c.anda = 0; return; } let p = c.vel * dt; c.anda = c.vel; while (p > 0 && c.rota.length) { const [x, z] = c.rota[0], dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d > .01) { const a = Math.atan2(dx, dz); let e = ((a - c.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI; c.dir += e * Math.min(1, dt * 9); } if (d <= p) { c.x = x; c.z = z; p -= d; c.rota.shift(); } else { c.x += dx / d * p; c.z += dz / d * p; p = 0; } } if (!c.rota.length) c.anda = 0; }
export const vira = (c, x, z, dt) => { const a = Math.atan2(x - c.x, z - c.z), e = ((a - c.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI; c.dir += e * Math.min(1, dt * 7); };

export function passo(l, dt, ctx) {
  const ev = []; l.t += dt; l.dia = ctx.dia; const aberta = ctx.fase === 'aberta';
  for (const p of l.chegando) p.t -= dt; for (const p of l.chegando.filter(p => p.t <= 0)) { poeCaixa(l, p.p, CAPAC(p.p)); ev.push({ t: 'chegou', p: p.p, so: p.so }); } l.chegando = l.chegando.filter(p => p.t > 0);
  if (aberta && ctx.resta > 12) { l.prox -= dt; if (l.prox <= 0 && l.cli.length < 14 + 4 * salas(l)) { l.cli.push(nasce(l)); ev.push({ t: 'entra', id: l.cli.at(-1).id }); l.prox = (8.8 - 4.2 * l.fama / 100) * (l.mel?.letreiro ? .8 : 1) * (.65 + .7 * R(l)) * (1 - .035 * Math.min(6, l.dia - 1)) / (TRAZ[nivel(l, 'divulgador')] * movimento(l, ctx.conc) * (1 + .1 * salas(l))); } }
  for (const c of l.cli) {
    if (c.abre && c.est === 'sai') senta(l, c, ctx); if (c.est === 'sai' && !c.abre) vaiJogar(l, c, ctx); c.te = (c.te || 0) + dt; caminha(c, dt); const parado = !c.rota?.length;
    if (c.est === 'entra') { if (vai(c, PLANTA.porta[0] + .3, FRENTE - .9, l)) { c.est = 'segue'; } }
    else if (c.est === 'segue') { const p = c.planos.shift(); if (!p) { if (c.furto.length) { c.est = 'foge'; c.vel = 1.7; ev.push({ t: 'fugindo', id: c.id }); } else if (c.itens.length) { entraNaFila(l, c, ctx); } else { c.est = 'sai'; if (!c.humor) c.humor = 'triste'; l.hoje.perdidos++; } } else { c.plano = p; c.est = 'olha'; c.te = 0; c.alvo = null; } }
    else if (c.est === 'olha') { const p = c.plano, s = p.v ? { x: PLANTA.vitrine[0], z: PLANTA.vitrine[1], fx: PLANTA.vitrine[0] + ((c.id % 3) - 1) * .7, fz: PLANTA.vitrine[1] + (c.id % 2 ? 1.12 : -1.12) } : lugarSlot(p.s); const cheg = vai(c, s.fx, s.fz, l); if (!cheg) { c.te = 0; continue; } vira(c, s.x, s.z, dt); if (c.te < 1.5 + (c.id % 5) * .25) continue; decide(l, c, p, ev, ctx); if (c.est === 'olha') c.est = 'segue'; }
    else if (c.est === 'troca') naTroca(l, c, dt, ctx, ev);
    else if (c.est === 'joga') noJogo(l, c, dt, ctx, ev);
    else if (c.est === 'oferta') { c.te = 0; c.oferta.t -= dt; vira(c, PLANTA.vitrine[0], PLANTA.vitrine[1], dt); if (c.oferta.t <= 0) { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } }
    else if (c.est === 'fila') { const B = balcoes(l)[c.bal], i = B.fila.indexOf(c.id), q = lugarFila(c.bal, i), la = vai(c, q[0], q[1], l); if (la) vira(c, ...i ? lugarFila(c.bal, i - 1) : PLANTA.balcoes[c.bal], dt); if (i === 0 && la) { if (!B.cx) { B.cx = { cli: c.id, itens: c.itens.map(k => ({ ...k, ok: 0 })), pronto: 0, t: 0 }; cobranca(B.cx, R(l) < .45); ev.push({ t: 'noCaixa', id: c.id }); } else B.cx.t += dt; }
      if (!(i === 0 && B.cx && B.cx.itens.some(k => k.ok))) c.espera += dt * (i === 0 ? .7 : 1); if (c.espera > c.paciencia && !aberta) { B.fila.splice(i, 1); if (B.cx?.cli === c.id) B.cx = null; paga(l, c, ev); c.est = 'sai'; c.humor = 'feliz'; c.sacola = 1; } /* de porta fechada ninguém desiste: deixa o dinheiro no balcão e sai */ else if (c.espera > c.paciencia) { for (const k of c.itens) devolve(l, k.carta ? { carta: k.carta } : { p: k.p }); c.itens = []; B.fila.splice(i, 1); if (B.cx?.cli === c.id) B.cx = null; c.est = 'sai'; c.humor = 'bravo'; fama(l, -4); l.hoje.perdidos++; ev.push({ t: 'cansou', id: c.id }); } }
    else if (c.est === 'foge' || c.est === 'sai') { if (vai(c, PLANTA.rua[0] - .6, PLANTA.rua[1], l)) { c.fora = 1; if (c.furto.length) { l.hoje.furtos++; fama(l, -2); ev.push({ t: 'furto', n: c.furto.length }); } } }
    if (c.anda && c.z < FRENTE - .6 && l.suj.length < 6 && R(l) < dt * .006) { l.suj.push({ id: l.seq++, x: lim(c.x + (R(l) - .5) * .5, esquerda(l) + .8, 4.4), z: lim(c.z + (R(l) - .5) * .5, -3.6, 4.2), k: ri(l, 0, 2), a: R(l) * 6.28 }); }
  }
  l.cli = l.cli.filter(c => !c.fora); if (l.suj.length > 2) fama(l, -dt * .05 * (l.suj.length - 2));
  divideFila(l, ctx); l.mais.forEach(B => atende(l, B, dt, ev, nivel(l, 'vendedor'))); if (l.mel?.ajudante) ajuda(l, dt, ctx, ev); equipe(l, dt, ctx, ev);
  return ev;
}
// ---- balcões e ajudante
const temGente = (l, b, ctx) => b > 0 || !!ctx.noCaixa; // alguém parado atrás desse balcão
function entraNaFila(l, c, ctx) { const custo = (B, b) => B.fila.length + (temGente(l, b, ctx) ? 0 : 1.5), v = balcoes(l).map(custo); c.bal = v.indexOf(Math.min(...v)); c.est = 'fila'; balcoes(l)[c.bal].fila.push(c.id); }
// um vendedor ficou livre e há gente esperando em outra fila: o último de lá vem para cá
function divideFila(l, ctx) { const Bs = balcoes(l), b = Bs.findIndex((B, b) => temGente(l, b, ctx) && !B.fila.length); if (b < 0) return; let m = -1; Bs.forEach((B, k) => { const sobra = B.fila.length - (temGente(l, k, ctx) || B.cx?.itens.some(x => x.ok) ? 1 : 0); if (k !== b && sobra > 0 && (m < 0 || B.fila.length > Bs[m].fila.length)) m = k; }); if (m < 0) return; const id = Bs[m].fila.pop(), c = l.cli.find(c => c.id === id); if (Bs[m].cx?.cli === id) Bs[m].cx = null; if (!c) return; c.bal = b; Bs[b].fila.push(id); }
// quanto deu e como a pessoa paga; refeito quando ela leva mais alguma coisa no caixa
function cobranca(c, din) { c.total = c.itens.reduce((n, k) => n + k.preco, 0); c.pago = din ? [5, 10, 20, 50, 100, 200, 500, 1000, 2000].find(n => n >= c.total) ?? c.total : c.total; c.din = din; c.modo = din && c.pago > c.total ? 'dinheiro' : 'cartao'; }
// capinha ou fichário para quem já está pagando: devolve se deu para oferecer, e cx.of guarda a resposta
function oferece(l, B, p, ev, jeito = 1) {
  const c = B.cx, k = c && l.cli.find(x => x.id === c.cli); if (!k || c.of || !EXTRAS.includes(p) || !temExtra(l, p)) return false; const sim = R(l) < chanceExtra(l, c, k, p, jeito); c.of = { p, sim }; if (!sim) { ev.push({ t: 'recusou', id: k.id, p, meu: B === l }); return true; }
  l.lado[p]--; if (l.giro?.[p] != null) l.giro[p]++; const it = { p, preco: l.precos[p], extra: 1 }; k.itens.push(it); c.itens.push({ ...it, ok: 0 }); c.pronto = 0; cobranca(c, c.din); l.hoje.extras = (l.hoje.extras | 0) + it.preco; ev.push({ t: 'aceitou', id: k.id, p, v: it.preco, meu: B === l }); return true;
}
function atende(l, B, dt, ev, n = 1) { if (!B.cx) { B.aj = 0; return; } B.aj = (B.aj || 0) + dt; if (B.aj < RITMO[n]) return; B.aj = 0; if (!B.cx.viu) { B.cx.viu = 1; if (!B.cx.of && R(l) < OFERECE[n]) { const p = melhorExtra(l, B.cx, l.cli.find(c => c.id === B.cx.cli) || { bolso: 1 }); if (p) oferece(l, B, p, ev, JEITO_VEND[n]); } } const k = B.cx.itens.find(x => !x.ok); if (k) { k.ok = 1; if (B === l) ev.push({ t: 'bipe' }); if (B.cx.itens.every(x => x.ok)) { B.cx.pronto = 1; if (B === l) ev.push({ t: 'total' }); } } else fecha(l, ev, .4, B); }
// onde cabe uma caixa deste produto (capinha e fichário, só no móvel ao lado do caixa): primeiro onde ele acabou, depois um espaço livre se ele não está em nenhum, depois onde está baixando. -1 se não compensa a viagem
export function ondeRepor(l, c) {
  if (ehExtra(c.p)) { const q = l.lado[c.p], livre = cabeLado(c.p) - q; return !q ? [c.p, 0] : livre >= Math.min(c.q, Math.ceil(CAPAC(c.p) / 3)) ? [c.p, 2 + q / cabeLado(c.p)] : [-1, 9]; }
  const cap = CAPAC(c.p), posto = l.slots.some(s => s?.p === c.p), espera = p => l.caixas.some(x => x.p === p) || l.chegando.some(x => x.p === p); let m = -1, n = 9;
  l.slots.forEach((s, i) => { let v = 9; if (s?.p === c.p) { const livre = cap - s.q; if (!s.q) v = 0; else if (livre >= Math.min(c.q, Math.ceil(cap / 3))) v = 2 + s.q / cap; } else if (!s && !c.tirada) v = posto ? 4 : 1; else if (s && !s.q && !c.tirada && !espera(s.p)) v = posto ? 5 : 1.5; if (v < n) { n = v; m = i; } }); if (c.p === modaPac(l.semente, l.dia) && !c.tirada) { if (n >= 4 && nivel(l, 'ajudante') > 1) { const i = l.slots.findIndex(s => !s || !s.q); if (i >= 0) return [i, .1]; } if (n < 9) return [m, n / 10]; } // o que está na moda passa na frente
  return n < 9 ? [m, n] : [-1, 9];
}
function ajuda(l, dt, ctx, ev) {
  const a = l.rep ||= { x: PLANTA.ajudante[0], z: PLANTA.ajudante[1], dir: -Math.PI / 2, vel: 1.9, anda: 0, cx: null, t: 0 }, N = nivel(l, 'ajudante'), pressa = N > 2 ? .45 : 1; a.vel = N > 2 ? 3 : 1.9; caminha(a, dt);
  if (a.cx) { const [i] = ondeRepor(l, a.cx); if (i < 0) { const [x, z] = [PLANTA.entrega[0] + 1, PLANTA.entrega[1] - 1.7]; if (vai(a, x, z, l)) { const { p, q, id, tirada } = a.cx; a.cx = null; poeCaixa(l, p, q, id); if (tirada) l.caixas.at(-1).tirada = 1; } return; }
    const s = lugar(i); if (!vai(a, s.fx, s.fz, l)) { a.t = 0; return; } vira(a, s.x, s.z, dt); if ((a.t += dt) < .7 * pressa) return; a.t = 0; const p = a.cx.p, k = l.slots[i], q = i === p ? l.lado[p] : k?.p === p ? k.q : 0, n = Math.min((i === p ? cabeLado(p) : CAPAC(p)) - q, a.cx.q); if (i === p) l.lado[p] += n; else l.slots[i] = { p, q: q + n }; a.cx.q -= n; ev.push({ t: 'ajudou', i, n }); if (!a.cx.q) a.cx = null; return; }
  // a caixa que mais faz falta
  let m = null, n = 9; for (const c of l.caixas) { const v = ondeRepor(l, c)[1]; if (v < n) { n = v; m = c; } }
  // repor vem primeiro. Ele só vai para o caixa se você não está lá e a fila apertou, ou se não há o que repor; quem ele começou a atender, ele termina
  const [ax, az] = PLANTA.ajudante, aperto = l.fila.length > 2 || l.fila.some(id => { const c = l.cli.find(c => c.id === id); return c && c.espera > c.paciencia * .3; });
  if (l.fila.length && !ctx.noCaixa && (!m || aperto || l.cx?.itens.some(k => k.ok))) { if (vai(a, ax, az, l)) { vira(a, PLANTA.balcoes[0][0], az, dt); atende(l, l, dt, ev); } return; }
  const tira = N > 1 ? abreEspaco(l) : -1; if (tira >= 0) { const s = lugarSlot(tira); if (!vai(a, s.fx, s.fz, l)) { a.t = 0; return; } vira(a, s.x, s.z, dt); if ((a.t += dt) < .7 * pressa) return; a.t = 0; const k = l.slots[tira]; a.cx = { id: l.seq++, p: k.p, q: k.q, tirada: 1 }; l.slots[tira] = null; return; }
  if (m) { const dx = -3.4 - m.x, dz = 2.2 - m.z, d = Math.hypot(dx, dz) || 1, k = Math.min(.65, d); if (vai(a, m.x + dx / d * k, m.z + dz / d * k, l)) { const { x, z } = m; vira(a, x, z, dt); if ((a.t += dt) > .4 * pressa) { a.t = 0; a.cx = tiraCaixa(l, l.caixas.indexOf(m)); } } else a.t = 0; return; }
  if (vai(a, ax, az, l)) vira(a, PLANTA.balcoes[0][0], az, dt);
}
function decide(l, c, p, ev, ctx) {
  if (p.v) { const ops = l.vit.map((v, i) => v && { v, i, val: valor(l.semente, l.dia, v.id, v.v) }).filter(Boolean); if (!ops.length) return; const o = pega(l, ops), r = o.v.preco / o.val, q = c.bolso * (c.tipo === 'colecionador' ? 1.08 : .92);
    if (c.tipo === 'esperto' && o.val < 60) { l.vit[o.i] = null; c.furto.push({ carta: o.v }); return; }
    if (r <= q * .92) { leva(l, c, o.i, o.v.preco); return; } if (r <= q * 1.45 && l.cli.filter(x => x.oferta).length < 2) { c.oferta = { i: o.i, v: Math.max(1, Math.round(Math.min(o.v.preco * .93, o.val * q * (.8 + .15 * R(l))))), t: 22 }; c.est = 'oferta'; ev.push({ t: 'oferta', id: c.id }); return; } c.humor = 'caro'; ev.push({ t: 'caro', id: c.id }); return; }
  const s = l.slots[p.s]; if (!s?.q) { c.humor = 'vazio'; fama(l, -.25); ev.push({ t: 'vazio', id: c.id, i: p.s }); return; }
  const P = PRODUTO[s.p], m = modaPac(l.semente, l.dia) === s.p ? NA_MODA : 1, n = Math.min(s.q, P.tipo === 'pacote' ? ri(l, 1, 3) : 1);
  if (c.tipo === 'esperto') { for (let i = 0; i < Math.min(2, n); i++) { s.q--; c.furto.push({ p: s.p }); } ev.push({ t: 'tirou', i: p.s }); return; }
  const lim2 = P.ref * c.bolso * m, la = maisBarata(ctx?.conc, s.p); if (la && l.precos[s.p] <= lim2 && l.precos[s.p] > la.v * (c.tol ??= tolera(l))) { c.humor = 'caro'; c.la = la; ev.push({ t: 'concorrente', id: c.id, p: s.p, ...la }); return; } /* viu mais barato em outra loja */ let k = 0; for (let i = 0; i < n; i++) if (l.precos[s.p] <= lim2 * (1 - .07 * i)) { s.q--; k++; c.itens.push({ p: s.p, preco: l.precos[s.p] }); } if (k) { if (l.giro) l.giro[s.p] = (l.giro[s.p] | 0) + k; c.humor = 'feliz'; ev.push({ t: 'tirou', i: p.s }); } else { c.humor = 'caro'; c.la = null; fama(l, -.2); ev.push({ t: 'caro', id: c.id }); }
}
/* vira a página do dia: chamado uma vez quando a noite acaba */
export function viraDia(l) { if (nivel(l, 'gerente')) avaliaGiro(l); l.giro = null; l.dias.push(l.hoje); l.dias = l.dias.slice(-30); l.hoje = zera(); l.mn = 0; l.prox = 3; esvazia(l); }
const esvazia = l => { l.cli = []; for (const B of balcoes(l)) { B.fila = []; B.cx = null; } };
const paga = (l, c, ev) => { const t = c.itens.reduce((n, k) => n + k.preco, 0); l.din += t; l.hoje.vendas += t; l.hoje.clientes++; ev.push({ t: 'venda', v: t, id: c.id }); };
/* No fim da tarde a porta fecha, mas quem está dentro termina a compra e sai sozinho, já de noite. Isto aqui esvazia a loja de uma vez, para guardar ou quando o dia vira antes de o último sair: quem está na fila paga; os outros devolvem e vão embora */
export function fechaPortas(l) { const ev = []; for (const c of l.cli) { if (c.est === 'fila') paga(l, c, ev); else if (!['sai', 'troca', 'joga'].includes(c.est)) { /* quem está nas mesas já pagou */ for (const f of [...c.furto, ...c.itens.map(k => k.carta ? { carta: k.carta } : { p: k.p })]) devolve(l, f); } } esvazia(l); return ev; }
// o ajudante não fica guardado no meio do caminho: a caixa que ele levava volta para a pilha
const largaCaixa = l => { const c = l.rep?.cx; l.rep = l.fax = l.seg = null; if (c?.q > 0 && PRODUTO[c.p]) poeCaixa(l, c.p, c.q); };
/* o que vai para o computador da pessoa: a loja inteira, com a fase e o tempo que faltava. Quem estava lá dentro sai como no fim da tarde, e a mercadoria não se perde */
export function retrato(l, f, resta) { const c = structuredClone(l); fechaPortas(c); largaCaixa(c); c.f = f; c.resta = Math.max(0, Math.round(resta * 10) / 10 || 0); return c; }
// até a 1.49.0 só 4 espaços de cada prateleira funcionavam: põe os dois de baixo, vazios, sem tirar nada do lugar
const comSeis = s => s.slots.length !== s.prat * 4 ? s.slots : Array.from({ length: s.prat * ESPACOS }, (x, i) => embaixo(i) ? null : s.slots[Math.floor(i / ESPACOS) * 4 + i % ESPACOS]);
// até a 1.50.0 o acabamento valia pouco: a carta que já estava na vitrine sobe junto com o valor, senão o primeiro cliente levaria um Ghost por R$ 26
const precoNovo = v => { const c = CARTA[v.id]; return { ...v, preco: lim(Math.round(v.preco * precoBase(c, v.v) / (VALOR[v.v & 1][c.rar] * vezes(v.v))), 1, 9999) }; };
/* antes havia um pacote por reino. Cada um vira o pacote da coleção dele, no mesmo espaço e na mesma caixa, sem somar nem perder nada; o preço é a média do que estava valendo, pesada pelo estoque */
function juntaPacotes(s) {
  const d = structuredClone(s), eh = p => typeof p === 'string' && Object.hasOwn(LUGARES, p), tudo = [...d.slots, ...(d.caixas || []), ...(d.chegando || []), d.mao, d.rep?.cx].filter(c => eh(c?.p)), antes = d.precos || {}, novo = {};
  if (s.pk === 2) for (const p of PACOTES) novo[p.id] = antes[p.id] ?? PRODUTO[p.id].ref; // o preço já é do pacote novo; só o estoque pode ter voltado de um jogo antigo
  else for (const p of PACOTES) { const gs = Object.keys(LUGARES).filter(g => LUGARES[g].col === p.col), preco = g => antes[g] ?? PRODUTO[p.id].ref, tem = g => tudo.reduce((n, c) => n + (c.p === g ? c.q ?? PRODUTO[p.id].caixa : 0), 0), q = gs.reduce((n, g) => n + tem(g), 0);
    novo[p.id] = lim(Math.round(gs.reduce((n, g) => n + preco(g) * (q ? tem(g) : 1), 0) / (q || gs.length)), 1, 99); if (d.meu) { const meu = gs.some(g => d.meu[g]); for (const g of gs) delete d.meu[g]; if (meu) d.meu[p.id] = 1; } }
  for (const c of tudo) c.p = pacoteDe(c.p); d.precos = { ...Object.fromEntries(Object.entries(antes).filter(([p]) => !eh(p))), ...novo }; d.pk = 2; return d;
}
// até a 1.57.0 capinhas e fichários ficavam na prateleira: vão para o móvel ao lado do caixa, e o que não couber volta para a entrega em caixas
function levaParaOLado(r, antes) {
  r.lado = Object.fromEntries(PRODUTOS.filter(p => ehExtra(p.id)).map(p => [p.id, Math.max(0, Math.floor(antes?.[p.id]) || 0)])); const sobra = {};
  r.slots = r.slots.map(s => { if (!s || !ehExtra(s.p)) return s; const n = Math.max(0, Math.min(s.q, cabeLado(s.p) - r.lado[s.p])); r.lado[s.p] += n; sobra[s.p] = (sobra[s.p] | 0) + s.q - n; return null; });
  for (const p in sobra) for (let q = sobra[p]; q > 0; q -= CAPAC(p)) poeCaixa(r, p, Math.min(q, CAPAC(p)));
}
/* abre uma loja guardada, mesmo que o jogo tenha mudado de cartas ou produtos desde então; null se não der para ler */
export function reabre(s) {
  if (!s || s.v !== 2 || !(s.dia >= 1) || !Number.isFinite(s.din) || !s.alb || !Array.isArray(s.slots) || !Array.isArray(s.vit)) return null;
  s = juntaPacotes(s); const n = criaLoja(s.semente | 0), so = o => Object.fromEntries(Object.entries(o || {}).filter(([id]) => CARTA[id])), ha = c => !!c && !!PRODUTO[c.p] && c.q > 0;
  const r = { ...n, ...s, precos: { ...n.precos, ...s.precos }, alb: so(s.alb), tem: so(s.tem), slots: comSeis(s).map(x => ha(x) ? x : null), caixas: (s.caixas || []).filter(ha), chegando: (s.chegando || []).filter(c => PRODUTO[c?.p]), mao: ha(s.mao) ? s.mao : null, vit: s.vit.map(v => v && CARTA[v.id] ? s.pv === 2 ? v : precoNovo(v) : null), esp: (Array.isArray(s.esp) ? s.esp : []).filter(e => CARTA[e?.id]), cli: [], fila: [], cx: null, mais: ['balcao2', 'balcao3'].filter(id => s.mel?.[id]).map(novoBalcao), suj: s.pl === 2 ? s.suj || [] : [], pl: 2 };
  desocupa(r);
  largaCaixa(r); if (s.pl !== 2) { const cs = r.caixas; r.caixas = []; for (const c of cs) poeCaixa(r, c.p, c.q, c.id); } levaParaOLado(r, s.lado); return r; // a loja cresceu na 1.50.0: as caixas do lugar antigo vão para a entrega nova
}
export const resumo = l => ({ pts: pontos(l.alb), din: l.din, alb: codifica(l.alb), fama: Math.round(l.fama), hoje: { v: l.hoje.vendas, p: l.hoje.pacotes }, novas: l.novas, pr: mandaPrecos(l) });

/* loja do computador: só o placar, calculado pela semente. frac = quanto do dia já passou.
   Os dias que já fecharam ficam na memória, senão uma partida longa refaria tudo a cada conta; do dia 400 em diante ela para de crescer */
const POR_DIA = [6, 9, 12, 15, 18], TETO = 400, contas = new Map();
function diaRival(b, d, f, dd, forca) { const l = b.l, q = Math.round(POR_DIA[Math.min(d, 5) - 1] * forca * (.8 + .4 * R(l)) * (SEGUNDA ? .84 : 1)), lug = pega(l, PACOTES).id, lug2 = pega(l, PACOTES).id, mn = R(l) < .6 ? 1 : 2, g = Math.round(90 + 60 * Math.min(d, 5) + 80 * R(l)); b.din += Math.round(g * dd); for (let i = 0; i < q; i++) { const cs = sorteia(l, i % 2 ? lug : lug2, l.alb); if (i / q < f) { poeNoAlbum(l, cs); b.pk++; } } for (let i = 0; i < mn; i++) { const cs = sorteiaMeianoite(l); if (f >= 1) { poeNoAlbum(l, cs); b.din -= MEIANOITE.preco; } } }
export function rival(semente, n, dia, frac, forca = 1) {
  if (dia > TETO) { dia = TETO + 1; frac = 0; } const k = semente + ':' + n + ':' + forca; let b = contas.get(k); if (!b || b.d > dia) { if (contas.size > 24) contas.clear(); b = { d: 1, din: DINHEIRO, pk: 0, l: { rng: mistura(semente, n, 991), tem: {}, alb: {}, novas: 0, aberto: 0, hoje: zera() } }; contas.set(k, b); }
  for (; b.d < dia; b.d++) { diaRival(b, b.d, 1, 1, forca); b.l.tem = {}; } const h = structuredClone(b); diaRival(h, dia, lim((frac - .55) / .4, 0, 1), lim(frac / .7, 0, 1), forca);
  return { pts: pontos(h.l.alb), din: Math.max(20, h.din), alb: codifica(h.l.alb), fama: 40, nome: RIVAIS[n % RIVAIS.length], hoje: { v: 0, p: h.pk } };
}
