// Regras de uma loja. Cada pessoa roda a sua; a sala só combina o relógio e o placar. Sem tela, sem 3D, sem relógio próprio: tudo entra por `passo` e `age`.
import { CARTAS, CARTA, LUGARES, PACOTES, PACOTE, pacoteDe, NA_MODA, PRODUTOS, PRODUTO, MELHORIAS, EQUIPE, PONTOS, PONTOS_LUGAR, MEIANOITE, LADO_CHANCE, DINHEIRO, RIVAIS, NIVEIS, EDICAO, FOILS, FOIL_CHANCE, CARTAS_PACOTE, SEGUNDA, ESPECIAIS, VERSOES, CARTA_MAX, versao, partes, semEx, extra, precoBase, precoAntigo, TROCA, PRECO_MAX, PACOTE_SUBIU, evento, PROMO, INSCRICAO, ACESSORIOS, TORNEIO_VENDE } from './dados.js';
import { ageVida, vida, amanhece, fechaConta, ganha, gente, reabreVida, totais } from './vida.js';
import { torneio, jogaTorneio, ageTorneio, fechaTorneio, reabreTorneio } from './torneio.js';
import { nivel, nivelCheio, pagaEquipe, equipe, compraSo, minimoCartas, especialistas, planograma, abreEspaco, arruma, maisBarata, movimento, tolera, mandaPrecos, temExtra, chanceExtra, melhorExtra, EXTRAS, OFERECE, JEITO_VEND, RITMO, TRAZ, avaliaGiro, SOBRA_MAX } from './equipe.js';
export const PLANTA = { // metros; a porta fica na frente (z positivo)
  larg: 14, fundo: 10, porta: [-2.6, 5.0], rua: [-2.6, 7.2],
  lpr: 1.56, // largura de uma prateleira
  mesa: [-4.7, 1.5],
  sala: 4.5, vao: .45, // largura de cada sala comprada, à esquerda; da frente até z = vao não há parede entre a loja e a primeira
  atende: [6.25, .45], caixa: [6.22, 1.15], // onde fica você, e onde fica quem vende no primeiro balcão
  balcoes: [[5.35, .4, 2.4], [5.35, 3.2, 1.5], [5.35, -2.26, 1.5]], // x, z, comprimento. Cada um tem o próprio vendedor; no primeiro, você também atende
  lados: [[5.35, -1.175, .5, .56], [5.35, 4.31, .5, .56], [5.35, -3.37, .5, .56]], // o móvel de capinhas e fichários de cada balcão: x, z, largura, comprimento
  seguranca: [-1.35, 4.3], divulgador: [-.9, 5.9], // onde cada um espera
  // a sala de estoque, à direita, atrás dos balcões: os limites dela, a porta (de z a z) e as estantes de caixas (x da primeira caixa, z, colunas, lado)
  estoque: { x0: 7, x1: 11.4, z0: -5, z1: 1.4, porta: [-4.4, -3.3], estantes: [[8.0, -4.6, 6, 1], [8.6, -2.3, 4, -1], [8.6, -1.84, 4, 1]], passo: .58, andares: 6 },
  // o porão, comprado, fica embaixo da sala de estoque. Para a conta do caminho ele é uma sala à parte, mais à direita, e a escada liga as duas: topo = ao lado da porta dela em cima, pe = ao pé dela embaixo. As duas últimas estantes também são compradas
  porao: { x0: 13.2, x1: 18.9, z0: -4.3, z1: 1.9, andares: 5, topo: [10.95, -3.45], pe: [13.75, -2.75], estantes: [[14.7, -3.95, 7, 1], [14.7, -1.55, 7, -1], [14.7, -1.09, 7, 1], [14.7, 1.55, 7, -1]] }, // lado: para onde a estante abre. A terceira e o último andar são comprados
  // o segundo andar, comprado: as mesas de trocas, as outras vitrines e as mesas de torneio. Também é uma sala à parte na conta do caminho, mais à direita ainda. escada = o que ela ocupa embaixo (x, z, largura, comprimento); topo = ao pé dela, no térreo; pe = onde se chega em cima
  alto: { x0: 24, x1: 38, z0: -5, z1: 5, escada: [-3.95, -1.4, 1.3, 2.6], topo: [-3.95, .4], pe: [24.75, -3.9],
    trocas: [[27.9, -3.0], [30.4, -3.0], [27.9, -.3], [30.4, -.3], [29.15, 2.5]], vits: [[24.75, 2.7, Math.PI / 2, 1], [24.75, -1.0, Math.PI / 2, 1]],
    torneio: [[33.7, -2.5], [36.3, -2.5], [33.7, .3], [36.3, .3]], plateia: [[32.3, 3.0], [33.3, 3.3], [34.3, 3.5], [35.3, 3.5], [36.3, 3.3], [37.2, 3.0], [32.1, 1.6], [37.4, 1.7]], premio: [35, 2.1] },
  armario: [-5.6, 4.72, 1.8, .46], // os pacotes que você separou para abrir: x, z, largura, fundo. Abre para dentro da loja
  gerente: [10.3, .62], almoxarife: [8.2, .62], ajudante: [[7.6, -2.0], [7.6, -1.2]], mesinhas: [[10.3, -.05, 1.3, .6], [8.2, -.05, 1.1, .6]],
};
/* A arrumação da loja, refeita a cada sala que abre: prateleiras (x, z, giro), mesas de troca, mesas de jogo e vitrines (x, z, giro; o 1 no fim diz que ela fica encostada na parede, e só se chega pela frente). As prateleiras se espalham pelas salas, e as mesas de troca ficam juntas na primeira sala, para o comprador andar pouco entre elas */
const DEITADA = Math.PI / 2;
export const PLANTAS = [
  { prat: [[-1.0, -4.55, 0], [.8, -4.55, 0], [-2.8, -4.55, 0], [2.6, -4.55, 0], [-4.6, -4.55, 0], [-6.55, -2.3, DEITADA], [-6.55, -.5, DEITADA], [-6.55, 1.3, DEITADA], [-6.55, 3.1, DEITADA]], trocas: [[-3.95, -1.6]], jogos: [[1.9, -1.0]], vits: [[-1.6, -.5, 0], [-1.6, 1.9, 0]] },
  { prat: [[-1.0, -4.55, 0], [.8, -4.55, 0], [-2.8, -4.55, 0], [-8.3, -4.55, 0], [2.6, -4.55, 0], [-4.6, -4.55, 0], [-10.2, -4.55, 0], [-6.55, -2.3, DEITADA], [-6.55, -.5, DEITADA]], trocas: [[-8.95, -1.9], [-8.95, .8], [-8.95, 3.5]], jogos: [[1.9, -1.0], [-3.95, -1.6]], vits: [[-1.6, -.5, 0], [-1.6, 1.9, 0], [-11.0, .8, DEITADA, 1]] },
  { prat: [[-1.0, -4.55, 0], [.8, -4.55, 0], [-2.8, -4.55, 0], [-9.25, -4.55, 0], [2.6, -4.55, 0], [-13.75, -4.55, 0], [-4.6, -4.55, 0], [-6.55, -2.3, DEITADA], [-6.55, -.5, DEITADA]], trocas: [[-9.3, -1.9], [-9.3, .8], [-9.3, 3.5], [-13.5, -1.9], [-13.5, .8]], jogos: [[1.9, -1.0], [-3.95, -1.6], [-13.8, 3.6]], vits: [[-1.6, -.5, 0], [-1.6, 1.9, 0], [-11.55, -.6, DEITADA], [-15.5, .8, DEITADA, 1]] },
], NPRAT = PLANTAS[0].prat.length, NTROCAS = PLANTAS[2].trocas.length, NJOGOS = PLANTAS[2].jogos.length, NVITS = PLANTAS[2].vits.length;
/* com o segundo andar, as mesas de trocas e as vitrines do fim sobem, e as duas da entrada ficam. No lugar da primeira mesa de trocas entra a escada, e as mesas de jogo se espalham pelas salas que sobraram */
const AL = PLANTA.alto, JOGOS2 = [[1.9, -1.0], [-9.2, -1.0], [-13.6, -1.0]];
export const PLANTAS_ALTO = PLANTAS.map((p, i) => ({ ...p, trocas: AL.trocas, jogos: JOGOS2.slice(0, i + 1), vits: [...p.vits.slice(0, 2), ...AL.vits] })), planta = l => (l.mel?.andar2 ? PLANTAS_ALTO : PLANTAS)[salas(l)];
// as mesas de torneio vêm depois das de jogo na numeração: a 3 é a primeira delas
export const mesaJogo = (l, m) => m < NJOGOS ? planta(l).jogos[m] : AL.torneio[m - NJOGOS];
// em que parte da loja um ponto está: 0 = térreo, 1 = porão, 2 = segundo andar
export const piso = x => x > AL.x0 - 1 ? 2 : x > PLANTA.porao.x0 - .5 ? 1 : 0;
// caixas que cabem no estoque, contando as que estão chegando: as colunas das estantes que a loja tem, vezes os andares
export const estantes = l => PLANTA.estoque.estantes.slice(0, l.mel?.estoque2 ? 3 : 2), andares = l => l.mel?.estoque3 ? 6 : 5, noPiso = es => es.reduce((n, e) => n + e[2], 0), racksPorao = l => PLANTA.porao.estantes.slice(0, l.mel?.porao2 ? 4 : l.mel?.porao ? 2 : 0), lote = l => noPiso(estantes(l)) * andares(l) + noPiso(racksPorao(l)) * PLANTA.porao.andares;
export const ARMARIO = 144; // pacotes que cabem no seu armário: 12 caixas
const FRENTE = PLANTA.fundo / 2;
// quantas salas a loja já abriu, e até onde ela vai para a esquerda
export const salas = l => l.mel?.sala2 ? 2 : l.mel?.sala1 ? 1 : 0, esquerda = l => -PLANTA.larg / 2 - PLANTA.sala * salas(l);
// os números das mesas que a loja tem: a de trocas vem de graça, as outras são compradas
export const mesasTroca = l => planta(l).trocas.map((m, i) => i).filter(i => !i || l.mel?.['troca' + (i + 1)]), mesasJogo = l => planta(l).jogos.map((m, i) => i).filter(i => l.mel?.[i ? 'jogo' + (i + 1) : 'mesa']);
/* vitrines: cada 12 cartas de l.vit são uma vitrine, na ordem em que foram compradas. lugarVit = onde o cliente fica para olhar; pontaVit = onde o especialista fica, na ponta dela */
export const POR_VIT = 12, vitrines = l => planta(l).vits.slice(0, Math.ceil(l.vit.length / POR_VIT)), daVit = (l, k) => l.vit.slice(k * POR_VIT, (k + 1) * POR_VIT);
const aoLado = ([x, z, a], ao, frente) => [x + Math.cos(a) * ao + Math.sin(a) * frente, z - Math.sin(a) * ao + Math.cos(a) * frente];
export const lugarVit = (l, k, id) => { const v = vitrines(l)[k] || planta(l).vits[0]; return aoLado(v, ((id % 3) - 1) * .7, v[3] || id % 2 ? 1.12 : -1.12); }, pontaVit = (l, k) => aoLado(vitrines(l)[k], 1.62, 0);
// a melhoria que falta ter antes desta, ou nada
export const faltaPara = (l, m) => [m.pede, m.sala].find(id => id && !l.mel?.[id]);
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
export function valor(semente, dia, id, ver = 0) { const k = semente + ':' + dia + ':' + id + ver; let v = memo.get(k); if (v) return v; const c = CARTA[id]; let f = 1; for (let d = Math.max(1, dia - 7); d <= dia; d++) f *= .82 + .40 * mb(mistura(semente, d, c.i * 3 + (ver & 1) * 2))[0]; f = lim(f, .55, 1.9); if (moda(semente, dia) === c.lugar) f *= 1.25; v = lim(Math.round(precoBase(c, ver) * f), 1, CARTA_MAX); if (memo.size > 4000) memo.clear(); memo.set(k, v); return v; }

// ---- pacotes
const listas = new Map(), doLugar = (lugar, rar, col = 0) => { const k = lugar + ':' + rar + ':' + col; if (!listas.has(k)) listas.set(k, CARTAS.filter(c => c.rar === rar && (!lugar || c.lugar === lugar) && (!col || c.col === col))); return listas.get(k); };
const doMeianoite = rar => MEIANOITE.cols.flatMap(k => doLugar(null, rar, k));
const tipoFoil = x => { for (let i = 1; i < FOILS.length; i++) if ((x -= FOILS[i].parte) < 0) return i; return 1; };
// primeiro as especiais, da tabela ESPECIAIS; quem não passa em nenhuma tenta Ouro, Prata e foil comum. foilCerto = última carta do pacote
export function acabamento(l, lado, foilCerto = false) {
  const ed = R(l) < EDICAO.chance ? 1 : 0; let x = R(l);
  for (const e of ESPECIAIS) if ((!foilCerto || e.foil || e.ghost) && (x -= e.chance) < 0) return versao(lado, e.nivel, ed, e.ghost ? (R(l) < .5 ? 2 : 3) : e.foil ? tipoFoil(R(l)) : 0, e.ex);
  const n = R(l) < NIVEIS[2].chance ? 2 : R(l) < NIVEIS[1].chance ? 1 : 0; return versao(lado, n, ed, foilCerto || R(l) < FOIL_CHANCE ? tipoFoil(R(l)) : 0);
}
/* Pacote: 7 cartas. As 6 primeiras podem ser qualquer coisa, de comum a lendária, com os acabamentos da tabela.
   Nenhuma criatura sai duas vezes no mesmo pacote. Com o álbum de quem abre, a última é uma que ele ainda não tem, enquanto faltar alguma daquela raridade.
   A última é sempre foil (1 em 25 é Ghost), com chance maior de criatura rara, e também pode subir para Prata, Ouro, EX ou Full Art. */
const RARIDADE = [[.62, .89, .98], [.40, .76, .95]]; // até onde vai comum, incomum e rara; o resto é lendária
export function sorteia(l, p, alb = null) {
  const s = [], col = PACOTE[p].col, novas = (v, lado) => alb ? v.filter(c => !alb[c.id]?.[lado]) : []; for (let i = 0; i < CARTAS_PACOTE; i++) {
    const fim = i === CARTAS_PACOTE - 1, x = R(l), f = RARIDADE[+fim], rar = x < f[0] ? 0 : x < f[1] ? 1 : x < f[2] ? 2 : 3, lado = R(l) < LADO_CHANCE(col) ? 1 : 0, v = doLugar(null, rar, col).filter(c => !s.some(k => k.id === c.id)), falta = fim ? novas(v, lado) : [], c = pega(l, falta.length ? falta : v);
    s.push({ id: c.id, v: acabamento(l, lado, fim) }); } return s;
}
// quantos pacotes dele ainda dá para comprar esta noite, com o dinheiro que há
export const secretos = l => Math.max(0, Math.min(MEIANOITE.porDia - l.mn, Math.floor(l.din / MEIANOITE.preco)));
export function sorteiaMeianoite(l) { const s = []; for (let i = 0; i < 3; i++) { const x = R(l), rar = x < .42 ? 0 : x < .74 ? 1 : x < .94 ? 2 : 3; const c = pega(l, doMeianoite(rar)); s.push({ id: c.id, v: acabamento(l, i === 2 || R(l) < .25 ? 1 : 0) }); } return s; }
// álbum: alb[id] = [normal, mutante]; 0 = não tem, senão 1 + acabamento da melhor que já passou pela sua mão
// todas as versões desta criatura que já passaram pela sua mão, da mais simples à melhor; a carta normal vem sempre, porque é ela que preenche o álbum
export const variacoes = (l, id, lado) => !l.alb[id]?.[lado] ? [] : [...new Set([lado, melhor(l.alb, id, lado), ...(l.vars?.[id] || []), ...Object.keys(l.tem[id] || {}).map(Number)])].filter(v => (v & 1) === lado && v >= 0 && v < VERSOES).sort((a, b) => extra(a) - extra(b) || a - b);
export const soVars = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([id, a]) => CARTA[id] && Array.isArray(a)).map(([id, a]) => [id, [...new Set(a.filter(v => Number.isInteger(v) && v > 1 && v < VERSOES))]]).filter(([, a]) => a.length));
export const melhor = (alb, id, lado) => lado + 2 * ((alb[id]?.[lado] || 1) - 1);
export function pontos(alb) { let p = 0; for (const c of CARTAS) for (let v = 0; v < 2; v++) if (alb[c.id]?.[v]) p += PONTOS[v][c.rar] + extra(melhor(alb, c.id, v)); for (const g in LUGARES) for (const v of [0, 1]) if (CARTAS.every(c => c.lugar !== g || alb[c.id]?.[v])) p += PONTOS_LUGAR[g] * (v ? 2 : 1); return p; }
export const conta = (alb, v, col = 0) => CARTAS.reduce((n, c) => n + (alb[c.id]?.[v] && (!col || c.col === col) ? 1 : 0), 0);
const LETRAS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_.~!*()@:;'; // uma letra por carta; vai até 71
// a terceira parte diz quais delas são também EX; um Telão de antes da cadeia não a lê e mostra a Full Art comum
export const codifica = alb => { const ex = [], t = [0, 1].map(v => CARTAS.map((c, i) => { const n = alb[c.id]?.[v] | 0; if (!n) return '0'; const m = melhor(alb, c.id, v), s = semEx(m); if (s !== m) ex.push((i * 2 + v).toString(36)); return LETRAS[(s >> 1) + 1] || '1'; }).join('')).join('-'); return ex.length ? t + '-' + ex.join('.') : t; };
export const decodifica = t => { const p = String(t).split('-'), a = {}, ex = new Set((p[2] || '').split('.')); CARTAS.forEach((c, i) => { a[c.id] = [0, 1].map(v => { const n = p[v]?.[i] ? LETRAS.indexOf(p[v][i]) : 0; if (!(n >= 1 && n <= NIVEIS.length * 2 * FOILS.length)) return 0; if (!ex.has((i * 2 + v).toString(36))) return n; const q = partes(n * 2 - 2); return q.nivel === 4 ? (versao(0, 4, q.ed, q.foil, 1) >> 1) + 1 : n; }); }); return a; };

// ---- loja
export function criaLoja(semente, quem = 0) {
  const l = { v: 2, pv: 4, vars: {}, ac: 1, guia: 1, nv: 1, tot: totais([]), conq: {}, fil: {}, enc: [], dec: {}, temDec: {}, esc: null, pk: 2, semente, rng: mistura(semente, quem, 5), din: DINHEIRO, fama: 30, caixas: [], prat: PACOTES.length, pl: 3, eq: 6, slots: Array(PACOTES.length * ESPACOS).fill(null), lado: { ...ladoVazio(), capinha: 8 }, precos: Object.fromEntries(PRODUTOS.map(p => [p.id, p.ref])), vit: Array(6).fill(null), alb: {}, tem: {}, cli: [], suj: [], fila: [], cx: null, mais: [], rep: null, mao: null, chegando: [], seq: 1, prox: 4, t: 0, mn: 0, dia: 1, hoje: zera(), dias: [], aberto: 0, novas: 0, paga: TROCA.paga, revende: TROCA.revende };
  const p = i => PACOTES[i % PACOTES.length].id; l.slots[0] = { p: p(0), q: 10 }; l.slots[ESPACOS] = { p: p(1), q: 10 }; for (let i = 2; i < PACOTES.length; i++) l.slots[i * ESPACOS] = { p: p(i), q: 6 }; poeCaixa(l, p(2), 12); poeCaixa(l, p(0), 12); return l;
}
const zera = () => ({ vendas: 0, gasto: 0, clientes: 0, perdidos: 0, pegos: 0, furtos: 0, pacotes: 0, extras: 0, compradas: 0 });
// as caixas ficam nas estantes da sala de estoque, no primeiro lugar livre, de baixo para cima. y é o andar; no chão da loja é sempre 0
const E = PLANTA.estoque, PO = PLANTA.porao, colunas = es => es.flatMap(([x, z, n]) => Array.from({ length: n }, (_, i) => [x + i * E.passo, z]));
// onde alguém para, de pé, para mexer na estante que fica neste z: na frente dela
export const naEstante = z => z + .75 * ([...E.estantes, ...PO.estantes].find(e => Math.abs(e[1] - z) < .1)?.[3] ?? 1);
export const noEstoque = c => c.x > E.x0, noPorao = c => piso(c.x) === 1, baseCaixa = c => noEstoque(c) ? .12 + .5 * c.y : .4 * c.y; // a altura do fundo da caixa
// enche primeiro a sala de cima, e depois o porão
function vaga(l) { const A = andares(l), cima = colunas(estantes(l)), baixo = colunas(racksPorao(l)), livre = (C, y) => C.find(([x, z]) => !l.caixas.some(c => c.y === y && Math.abs(c.x - x) < .3 && Math.abs(c.z - z) < .2)), tenta = (C, a, b) => { for (let y = a; y < b; y++) { const v = livre(C, y); if (v) return { x: v[0], z: v[1], y }; } }; return tenta(cima, 0, A) || tenta(baixo, 0, PO.andares) || tenta(cima, A, 999); }
function poeCaixa(l, p, q, id = l.seq++, tirada = 0) { l.caixas.push({ id, p, q, ...vaga(l), ...(tirada && { tirada: 1 }) }); }
// caixa largada onde agora há um móvel (mesa comprada, ou que chegou numa versão nova) vai para a entrega
function desocupa(l) { const M = [...l.mel?.andar2 ? [[AL.escada[0], AL.escada[1], AL.escada[2] / 2 + .3, AL.escada[3] / 2 + .3]] : [], ...mesas(l), ...vitrines(l).map(([x, z, a]) => a ? [x, z, .5, 1.05] : [x, z, 1.05, .5]), ...prats(l).map(([x, z, a]) => a ? [x, z, .35, .9] : [x, z, .9, .35]), [PLANTA.armario[0], PLANTA.armario[1], .9, .5], ...PLANTA.lados.slice(0, 1 + l.mais.length).map(([x, z]) => [x, z, .55, .5]), ...PLANTA.balcoes.slice(0, 1 + l.mais.length).map(([x, z, c]) => [x, z, .5, c / 2])], fora = l.caixas.filter(c => !noEstoque(c) && M.some(([x, z, w, d]) => Math.abs(c.x - x) < w + .1 && Math.abs(c.z - z) < d)); if (!fora.length) return; l.caixas = l.caixas.filter(c => !fora.includes(c)); for (const c of fora) poeCaixa(l, c.p, c.q, c.id, c.tirada); }
// onde a caixa cai: dentro da loja, e não na parede entre as salas
const chao = (l, x, z) => { x = lim(x, esquerda(l) + .4, 6.6); z = lim(z, -4.0, 4.6); if (salas(l) && z < PLANTA.vao + .2 && Math.abs(x - divisoria[0]) < .4) x = divisoria[0] + (x < divisoria[0] ? -.4 : .4); return { x, z }; };
// tira uma caixa do chão ou da estante. No chão, as que estavam em cima dela descem
export function tiraCaixa(l, i) { const c = l.caixas.splice(i, 1)[0]; if (!noEstoque(c)) for (const o of l.caixas) if (o.y > c.y && Math.abs(o.x - c.x) < .05 && Math.abs(o.z - c.z) < .05) o.y--; return c; }
// o primeiro balcão é a própria loja (fila e cx); os comprados ficam em `mais`, no mesmo formato
export const balcoes = l => [l, ...l.mais]; const novoBalcao = () => ({ fila: [], cx: null, aj: 0, lado: ladoVazio() });
// os repositores: Tico e, no último nível, Teco
export const reps = l => [l.rep, l.rep2].filter(Boolean), caixasNaLoja = l => l.caixas.length + l.chegando.length + reps(l).filter(a => a.cx).length;
// o que há de capinha ou fichário nos móveis de todos os balcões
export const nosLados = (l, p) => balcoes(l).reduce((n, B) => n + (B.lado?.[p] | 0), 0);
export const estoque = (l, p) => nosLados(l, p) + l.slots.reduce((n, s) => n + (s?.p === p ? s.q : 0), 0) + l.caixas.reduce((n, c) => n + (c.p === p ? c.q : 0), 0) + (l.mao?.p === p ? l.mao.q : 0) + reps(l).reduce((n, a) => n + (a.cx?.p === p ? a.cx.q : 0), 0);
// o seu armário: pacotes separados para você abrir. Não contam como estoque da loja, e ninguém da equipe mexe neles. l.chegaMeu = caixas que você pediu já para ele
export const separados = l => Object.values(l.meus || {}).reduce((n, q) => n + q, 0), vemParaMim = (l, p) => (l.chegaMeu || []).filter(c => !p || c.p === p).length;
const separa = (l, p, q) => { const n = Math.min(q, ARMARIO - separados(l)); if (n > 0) (l.meus ||= {})[p] = (l.meus[p] | 0) + n; return Math.max(0, n); };
// quantos pacotes dá para abrir agora: os separados, as caixas do estoque, a da sua mão e a prateleira
export const paraAbrir = (l, p) => (l.meus?.[p] | 0) + l.caixas.reduce((n, c) => n + (c.p === p ? c.q : 0), 0) + (l.mao?.p === p ? l.mao.q : 0) + l.slots.reduce((n, s) => n + (s?.p === p ? s.q : 0), 0);
function tiraPacote(l, p) { // os separados vão primeiro; a prateleira, por último
  if (l.meus?.[p] > 0) { l.meus[p]--; return; } const c = l.caixas.find(c => c.p === p && c.q > 0) || (l.mao?.p === p && l.mao.q > 0 ? l.mao : null) || l.slots.find(s => s?.p === p && s.q > 0); c.q--; if (!c.q) { if (c === l.mao) l.mao = null; else if (l.caixas.includes(c)) tiraCaixa(l, l.caixas.indexOf(c)); }
}
export const CAIXA_ABRE = 12; // pacotes de uma caixa: é o máximo que se abre de uma vez
export const CAPAC = p => PRODUTO[p].caixa;
// capinhas, protetores e fichários não vão para a prateleira: cada balcão tem um móvel, com duas caixas de cada, e quem atende ali oferece dele. O lugar se escreve 'capinha' no primeiro balcão e 'capinha:1' no segundo
export const ehExtra = p => PRODUTO[p]?.tipo === 'extra', ehAcessorio = p => PRODUTO[p]?.tipo === 'acessorio', ladoVazio = () => Object.fromEntries(PRODUTOS.filter(p => p.tipo === 'extra').map(p => [p.id, 0])), cabeLado = p => CAPAC(p) * 2;
export const qualLado = i => { const [p, b] = i.split(':'); return [p, +b || 0]; }, noLado = (p, b) => b ? p + ':' + b : p;
export const lugarLado = i => { const [p, b] = qualLado(i), [x, z] = PLANTA.lados[b]; return { x, z, y: { capinha: .9, protetor: .5 }[p] ?? .1, a: -Math.PI / 2, fx: x - .95, fz: z }; };
const lugar = (i, l) => typeof i === 'string' ? lugarLado(i) : lugarSlot(i, l); // o repositor leva a um espaço (número) ou ao móvel de um balcão
// cada prateleira tem 6 espaços, nesta ordem: andar do meio, de cima e de baixo, sempre esquerda e direita
export const ESPACOS = 6, embaixo = i => i % ESPACOS > 3;
export const prats = l => planta(l).prat.slice(0, l.prat), lugarSlot = (i, l) => { const [x, z, a] = planta(l).prat[Math.floor(i / ESPACOS)], s = (i & 1 ? .375 : -.375), y = [.72, 1.32, .10][i % ESPACOS >> 1]; return { x: x + Math.cos(a) * s, z: z - Math.sin(a) * s, y, a, fx: x + Math.cos(a) * s + Math.sin(a) * .95, fz: z - Math.sin(a) * s + Math.cos(a) * .95 }; };
export const gasta = (l, v) => { l.din -= v; l.hoje.gasto += v; }, fama = (l, v) => { l.fama = lim(l.fama + v * (v > 0 && l.mel?.mesa ? 1.5 : 1), 0, 100); };
const soma = (l, id, v, n = 1) => { const a = l.tem[id] ||= {}; a[v] = (a[v] | 0) + n; };
// guarda a carta e devolve quantos pontos ela trouxe: criatura nova vale tudo, acabamento melhor vale a diferença
export const guarda = (l, id, v, n = 1) => { const b = l.alb[id] ||= [0, 0], m = v & 1, antes = b[m] ? extra(melhor(l.alb, id, m)) : -1, nova = !b[m]; soma(l, id, v, n); if (v > 1) { const t = (l.vars ||= {})[id] ||= []; if (!t.includes(v)) t.push(v); } const g = nova ? PONTOS[m][CARTA[id].rar] + extra(v) : Math.max(0, extra(v) - antes); if (g > 0) { b[m] = (v >> 1) + 1; l.novas++; } return { nova, ganho: g }; };
const erro = e => ({ ok: false, erro: e }), investe = (l, v) => { gasta(l, v); l.hoje.invest = (l.hoje.invest | 0) + v; };

/* ações da pessoa. ctx = {fase, dia}. Devolve {ok, ev:[...]} ou {ok:false, erro} */
export function age(l, a, ctx) {
  const ev = [], ok = x => ({ ok: true, ev, ...x });
  switch (a.t) {
    case 'pede': { const p = PRODUTO[a.p], n = lim(a.n | 0 || 1, 1, 9); if (!p || a.meu && !PACOTE[a.p]) return erro('Produto?'); const c = precoCaixa(l, p.id) * n, fiado = l.din < c && n === 1 && !a.meu && PACOTE[a.p] && semPacote(l); /* sem pacote e sem dinheiro a loja travaria: a distribuidora entrega uma caixa para pagar com as vendas */ if (l.din < c && !fiado) return erro(n > 1 ? 'Falta dinheiro para essas caixas.' : 'Falta dinheiro para essa caixa.'); if (a.meu ? separados(l) + (vemParaMim(l) + n) * p.caixa > ARMARIO : caixasNaLoja(l) + n > lote(l)) return erro(a.meu ? 'O seu armário está cheio.' : 'O estoque está cheio.'); if (fiado) { l.deve = (l.deve | 0) + c; ev.push({ t: 'fiado', p: a.p, v: c }); } else gasta(l, c); const t = nivel(l, 'almoxarife') > 1 ? 2 : 4; for (let i = 0; i < n; i++) (a.meu ? l.chegaMeu ||= [] : l.chegando).push({ p: a.p, t: t + i * .2 * t, ...(a.so && { so: 1 }) }); return ok(); }
    case 'preco': { if (!PRODUTO[a.p]) return erro('Produto?'); l.precos[a.p] = lim(Math.round(a.v), 1, 99); if (nivel(l, 'gerente')) (l.meu ||= {})[a.p] = 1; return ok(); } // com gerente, o preço que você mexe passa a ser seu, e ele não toca mais
    case 'devolve': { if (a.p) delete l.meu?.[a.p]; else if (l.vit[a.i]) delete l.vit[a.i].meu; if (l.ger) l.ger.k = ''; return ok(); }
    case 'tranca': { const v = a.p ? PRODUTO[a.p] : l.vit[a.i]; if (!v) return erro('?'); if (!a.v) return age(l, { t: 'devolve', p: a.p, i: a.i }, ctx); if (a.p) (l.meu ||= {})[a.p] = 1; else v.meu = 1; return ok(); } // preço trancado: o gerente não mexe
    case 'ordem': { const o = l.ord ||= {}; if (a.compra != null) o.semCompra = a.compra ? 0 : 1; if (a.reserva != null) o.reserva = lim(Math.round(a.reserva) || 0, 0, 1e6); if (a.arruma != null) o.semArruma = a.arruma ? 0 : 1; if (a.sobra != null) o.sobra = lim(a.sobra | 0, 1, SOBRA_MAX); if (a.meus != null) o.meus = lim(a.meus | 0, 0, 4); if (a.cartas != null) o.semCartas = a.cartas ? 0 : 1; if (a.parcela != null) o.semParcela = a.parcela ? 0 : 1; if (a.folga && EQUIPE.some(e => e.id === a.folga)) (l.fora ||= {})[a.folga] = a.on ? 0 : 1; if (a.aces != null) o.semAces = a.aces ? 0 : 1; if (a.album != null) o.semAlbum = a.album ? 0 : 1; if (a.resCartas != null) o.resCartas = lim(Math.round(a.resCartas) || 0, 0, 1e6); return ok(); }
    case 'oferece': return oferece(l, l, a.p, ev, 1, true) ? ok() : erro(!l.cx ? 'Não há ninguém no caixa.' : l.cx.of ? 'Você já ofereceu algo a este cliente.' : ehExtra(a.p) ? `${PRODUTO[a.p].nome}: acabou ao lado do caixa.` : 'Isso não se oferece no caixa.');
    case 'melhora': { const eq = EQUIPE.map(e => nivelCheio(l, e.id)); const m = MELHORIAS.find(m => m.id === a.id); if (!m || l.mel?.[m.id]) return erro('Você já tem.'); const falta = faltaPara(l, m); if (falta) return erro('Compre antes: ' + MELHORIAS.find(x => x.id === falta).nome + '.'); if (l.din < m.preco) return erro('Falta dinheiro.'); investe(l, m.preco); (l.mel ||= {})[m.id] = 1; if (m.id.startsWith('prat')) { l.prat++; l.slots.push(...Array(ESPACOS).fill(null)); } if (m.id.startsWith('balcao')) l.mais.push(novoBalcao()); if (m.id.startsWith('vitrine')) { const n = Math.floor(l.vit.length / POR_VIT + 1) * POR_VIT; while (l.vit.length < n) l.vit.push(null); } desocupa(l); ev.push({ t: 'melhora', id: m.id }); EQUIPE.forEach((e, i) => { const n = nivelCheio(l, e.id); if (n > eq[i]) ev.push({ t: 'equipe', id: e.id, n }); }); return ok(); }
    case 'pega': { if (l.mao) return erro('Você já está com uma caixa.'); const i = l.caixas.findIndex(c => c.id === a.id); if (i < 0) return erro('Essa caixa já saiu dali.'); l.mao = tiraCaixa(l, i); ev.push({ t: 'pega' }); return ok(); }
    case 'solta': { if (!l.mao) return ok(); if (l.mao.q > 0) { if (a.x > E.x0 - .3) /* no segundo andar também */ poeCaixa(l, l.mao.p, l.mao.q, l.mao.id, l.mao.tirada); /* na sala de estoque ela vai para a estante */ else l.caixas.push({ ...l.mao, ...chao(l, a.x, a.z), y: 0, em: l.t }); } l.mao = null; ev.push({ t: 'solta' }); return ok(); }
    // separar uma caixa para você abrir: a da sua mão, uma do estoque (id) ou a mais cheia deste pacote (p)
    case 'separa': { const c = a.id != null ? l.caixas.find(c => c.id === a.id) : a.p ? l.caixas.filter(c => c.p === a.p).sort((x, y) => y.q - x.q)[0] : l.mao; if (!c) return erro(a.p ? 'Não há caixa desse pacote no estoque.' : a.id != null ? 'Essa caixa já saiu dali.' : 'Pegue uma caixa primeiro.'); if (!PACOTE[c.p]) return erro('O armário é só para pacotes.'); const n = separa(l, c.p, c.q); if (!n) return erro('O seu armário está cheio.'); c.q -= n; if (!c.q) { if (c === l.mao) l.mao = null; else tiraCaixa(l, l.caixas.indexOf(c)); } ev.push({ t: 'separou', p: c.p, n }); return ok({ n }); }
    case 'repoe': { const s = l.slots[a.i], m = l.mao; if (a.i >= l.slots.length) return erro('?'); if (!m) return erro('Pegue uma caixa primeiro.'); if (ehExtra(m.p)) return erro('Isso fica no móvel ao lado do caixa.'); if (s && s.q > 0 && s.p !== m.p) return erro('Aqui já tem ' + PRODUTO[s.p].nome + '.'); const cap = CAPAC(m.p), q = s?.p === m.p ? s.q : 0, n = Math.min(cap - q, m.q); if (n <= 0) return erro('Este espaço está cheio.'); l.slots[a.i] = { p: m.p, q: q + n }; m.q -= n; ev.push({ t: 'repoe', i: a.i, n }); if (!m.q) { l.mao = null; ev.push({ t: 'caixaVazia' }); } return ok(); }
    case 'lado': { const m = l.mao, L = balcoes(l)[a.b | 0]?.lado; if (!L) return erro('?'); if (!m) return erro('Pegue uma caixa primeiro.'); if (!ehExtra(m.p)) return erro('Aqui só ficam capinhas, protetores e fichários.'); const n = Math.min(cabeLado(m.p) - L[m.p], m.q); if (n <= 0) return erro('Já está cheio.'); L[m.p] += n; m.q -= n; ev.push({ t: 'repoe', i: noLado(m.p, a.b | 0), n }); if (!m.q) { l.mao = null; ev.push({ t: 'caixaVazia' }); } return ok(); }
    case 'recolhe': { const s = l.slots[a.i]; if (!s?.q) return erro('Está vazio.'); if (l.mao && l.mao.p !== s.p) return erro('A caixa na sua mão é de outro produto.'); if (l.mao) l.mao.q += s.q; else l.mao = { id: l.seq++, p: s.p, q: s.q, x: 0, z: 0, y: 0, tirada: 1 }; l.slots[a.i] = null; ev.push({ t: 'pega' }); return ok(); }
    case 'limpa': { const i = l.suj.findIndex(s => s.id === a.id); if (i < 0) return ok(); l.suj.splice(i, 1); fama(l, .8); ev.push({ t: 'limpa', so: a.so }); return ok(); }
    case 'bipa': { const c = l.cx; if (!c || c.pronto) return ok(); const k = c.itens.find((x, i) => !x.ok && (a.i == null || i === a.i)); if (!k) return ok(); k.ok = 1; ev.push({ t: 'bipe' }); if (c.itens.every(x => x.ok)) { c.pronto = 1; ev.push({ t: 'total' }); } return ok(); }
    case 'cobra': { const c = l.cx; if (!c?.pronto) return erro('Passe todos os itens primeiro.'); if (c.modo === 'dinheiro') { const tr = c.pago - c.total; if (a.troco < tr) return erro('Está faltando troco.'); l.din -= a.troco - tr; if (a.troco > tr) ev.push({ t: 'trocoAMais', v: a.troco - tr }); } fecha(l, ev, 1); return ok(); }
    case 'para': { const c = l.cli.find(c => c.id === a.id); if (!c || c.tipo !== 'esperto' || !c.furto?.length) return erro('Está tudo certo com esse cliente.'); for (const f of c.furto) devolve(l, f); c.furto = []; c.pego = 1; c.est = 'sai'; c.vel = 1.6; c.alvo = null; ganha(l, 12); l.hoje.pegos++; fama(l, 3); ev.push({ t: 'pegou', id: c.id }); return ok(); }
    case 'responde': { const c = l.cli.find(c => c.id === a.id), o = c?.oferta; if (!o) return erro('A conversa já acabou.'); const v = l.vit[o.i]; if (!v) { c.oferta = null; c.est = 'segue'; return ok(); }
      if (a.r === 'tenta') { const m = R(l) < .62 ? Math.round((o.v + v.preco) / 2) : o.v; leva(l, c, o.i, m); ev.push({ t: 'negocio', id: c.id, v: m, so: 1 }); fama(l, .6); } /* o especialista pede mais, mas não deixa o cliente ir embora */ else if (a.r === 'sim') { leva(l, c, o.i, o.v); ev.push({ t: 'negocio', id: c.id, v: o.v }); fama(l, .6); } else if (a.r === 'meio' && !o.contra) { const m = Math.round((o.v + v.preco) / 2); o.contra = 1; if (R(l) < .62) { leva(l, c, o.i, m); ev.push({ t: 'negocio', id: c.id, v: m }); } else { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } } else { if (o.v / v.preco > .85 && R(l) < .4) { leva(l, c, o.i, v.preco); ev.push({ t: 'negocio', id: c.id, v: v.preco }); } else { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } } return ok(); }
    case 'taxas': { const [a1, b1] = TROCA.limPaga, [a2, b2] = TROCA.limRevende; if (a.paga) l.paga = lim(Math.round(a.paga), a1, b1); if (a.revende) l.revende = lim(Math.round(a.revende), a2, b2); return ok(); }
    case 'deixa': { const v = l.cli.find(c => c.id === a.id)?.venda; if (v) v.olha = 0; return ok(); } // fechou a janela sem decidir: o comprador pode atender
    case 'conversa': { const v = l.cli.find(c => c.id === a.id)?.venda; if (!v) return erro('A conversa já acabou.'); v.olha = 1; if (!v.visto) { v.visto = 1; v.t = TROCA.espera; } return ok(); } // quem é atendido espera mais um pouco, uma vez só
    case 'compra': { const c = l.cli.find(c => c.id === a.id), v = c?.venda; if (!v) return erro('A conversa já acabou.'); if (a.r === 'nao') { levanta(c, 'triste'); return ok(); } const menos = a.r === 'menos', p = menos ? pedeMenos(v.v) : v.v; if (menos && v.contra) return erro('Ele não baixa mais.'); const ja = a.parcela ? lim(Math.floor(l.din - minimoCartas(l)), 0, p) : p; /* parcela: paga o que o caixa aguenta, e o resto sai das próximas vendas */ if (l.din < ja) return erro('Falta dinheiro para essa carta.');
      if (menos) { v.contra = 1; if (R(l) >= .5) { levanta(c, 'bravo'); ev.push({ t: 'semVenda', id: c.id }); return ok({ recusou: 1 }); } } gasta(l, ja); l.hoje.gCartas = (l.hoje.gCartas | 0) + ja; if (ja < p) l.deve = (l.deve | 0) + p - ja; l.hoje.compradas = (l.hoje.compradas | 0) + 1; fama(l, .5); const g = guarda(l, v.id, v.ver); levanta(c, 'feliz'); ev.push({ t: 'comprouCarta', id: c.id, v: ja }); return ok({ carta: { id: v.id, v: v.ver }, pagou: p, resta: p - ja, ...g }); }
    case 'expoe': { const q = l.tem[a.id]?.[a.v] | 0; if (q < 1) return erro('Você não tem essa carta.'); const i = a.i ?? l.vit.indexOf(null); if (i < 0 || i >= l.vit.length || l.vit[i]) return erro('A vitrine está cheia.'); l.tem[a.id][a.v]--; l.vit[i] = { id: a.id, v: a.v, preco: lim(Math.round(a.preco || valor(l.semente, ctx.dia, a.id, a.v)), 1, PRECO_MAX), ...(a.meu ? { meu: 1 } : {}) }; ev.push({ t: 'expoe', i }); return ok(); }
    // escolhe as cartas das vitrines: junta as que estão à venda com as repetidas e põe da mais cara para a mais barata. A carta que um cliente está negociando fica onde está
    case 'enche': {
      const onde = l.vit.map((v, i) => i).filter(i => !l.cli.some(c => c.oferta?.i === i)), la = onde.map(i => l.vit[i]).filter(Boolean), v = [...la.map(c => ({ c, val: valor(l.semente, ctx.dia, c.id, c.v) })), ...repetidas(l, ctx.dia).map(q => ({ q, val: q.val }))].sort((a, b) => b.val - a.val || !!b.c - !!a.c);
      if (!v.length) return erro('Você não tem carta repetida.'); const vai = v.slice(0, onde.length); let n = 0; for (const x of v.slice(onde.length)) if (x.c) soma(l, x.c.id, x.c.v); onde.forEach((i, k) => { const x = vai[k]; if (x?.q) { l.tem[x.q.id][x.q.v]--; n++; } l.vit[i] = !x ? null : x.c || { id: x.q.id, v: x.q.v, preco: lim(Math.round(x.val * 1.05), 1, PRECO_MAX) }; }); ev.push({ t: 'expoe', i: onde[0] }); return ok({ n });
    }
    case 'quita': { const v = Math.min(l.deve | 0, Math.floor(l.din)); if (!(l.deve > 0)) return erro('Você não deve nada.'); if (v < 1) return erro('Falta dinheiro.'); gasta(l, v); l.deve -= v; return ok({ v }); }
    case 'retira': { const v = l.vit[a.i]; if (!v) return ok(); l.vit[a.i] = null; soma(l, v.id, v.v); return ok(); }
    case 'precoCarta': { const v = l.vit[a.i]; if (v) { v.preco = lim(Math.round(a.v), 1, PRECO_MAX); if (nivel(l, 'gerente') > 1) v.meu = 1; } return ok(); }
    case 'abre': { if (!PACOTE[a.p]) return erro('Pacote?'); const n = lim(a.n | 0 || 1, 1, CAIXA_ABRE), tem = paraAbrir(l, a.p); if (tem < n) return erro(tem ? `Só há ${tem} desse pacote.` : 'Acabou o estoque desse pacote.'); const pacs = []; for (let i = 0; i < n; i++) { tiraPacote(l, a.p); pacs.push(poeNoAlbum(l, sorteia(l, a.p, l.alb))); } return ok({ cartas: pacs[0], pacs }); }
    case 'meianoite': { if (ctx.fase !== 'noite') return erro('Ele só aparece à noite.'); const n = lim(a.n | 0 || 1, 1, CAIXA_ABRE), resta = MEIANOITE.porDia - l.mn; if (resta < 1) return erro('Ele já foi embora.'); if (resta < n) return erro(`Ele só tem mais ${resta} hoje.`); if (secretos(l) < n) return erro('Falta dinheiro.'); const pacs = []; for (let i = 0; i < n; i++) { gasta(l, MEIANOITE.preco); l.hoje.gCartas = (l.hoje.gCartas | 0) + MEIANOITE.preco; l.mn++; pacs.push(poeNoAlbum(l, sorteiaMeianoite(l))); } return ok({ cartas: pacs[0], pacs, escuro: true }); }
  } return ageVida(l, a, ctx) || ageTorneio(l, a, ctx) || erro('Não sei fazer isso.');
}
function poeNoAlbum(l, cs) { l.aberto++; l.hoje.pacotes++; return cs.map(c => ({ ...c, ...guarda(l, c.id, c.v) })); }
/* as cópias que sobram de cada carta, da mais cara para a mais barata. A última de cada criatura e lado fica com a pessoa */
export function repetidas(l, dia) { const r = []; for (const id in l.tem) for (const lado of [0, 1]) { const vs = Object.entries(l.tem[id]).filter(([v, n]) => n > 0 && (v & 1) === lado).flatMap(([v, n]) => Array(n).fill({ id, v: +v, val: valor(l.semente, dia, id, +v) })).sort((a, b) => a.val - b.val); vs.pop(); r.push(...vs); } return r.sort((a, b) => b.val - a.val); }
// não sobrou pacote nenhum para vender, nem há caixa chegando
export const semPacote = l => PACOTES.every(p => !estoque(l, p.id)) && !l.chegando.some(c => PACOTE[c.p]);
// quanto custa uma caixa hoje: no nível 2 o almoxarife consegue 10% de desconto
export const precoCaixa = (l, p) => Math.round(PRODUTO[p].custo * PRODUTO[p].caixa * (nivel(l, 'almoxarife') > 1 ? .9 : 1) * (evento(l.dia) === 'promo' ? PROMO : 1));
function devolve(l, f) { if (f.carta) { const i = l.vit.indexOf(null); if (i >= 0) l.vit[i] = f.carta; else soma(l, f.carta.id, f.carta.v); return; } if (ehExtra(f.p)) { (balcoes(l)[f.bal | 0] || l).lado[f.p]++; return; } const s = l.slots.find(s => s?.p === f.p && s.q < CAPAC(f.p)); if (s) s.q++; else { const v = l.slots.findIndex(s => !s || !s.q); if (v >= 0) l.slots[v] = { p: f.p, q: 1 }; else poeCaixa(l, f.p, 1); } }
function leva(l, c, i, v) { const k = l.vit[i]; l.hoje.cartas = (l.hoje.cartas | 0) + 1; l.vit[i] = null; c.itens.push({ carta: k, preco: v }); c.oferta = null; c.est = 'segue'; c.humor = 'feliz'; }
// parte de cada venda paga as cartas que os especialistas compraram parceladas
export function entra(l, v) { l.din += v; const p = Math.min(l.deve | 0, Math.ceil(v * .2)); if (p > 0) { gasta(l, p); l.hoje.gCartas = (l.hoje.gCartas | 0) + p; l.deve -= p; } }
function fecha(l, ev, bem, B = l) { const c = B.cx, k = l.cli.find(x => x.id === c.cli); entra(l, c.total); l.hoje.vendas += c.total; l.hoje.clientes++; fama(l, bem); B.cx = null; B.fila.shift(); if (k) { k.est = 'sai'; k.humor = 'feliz'; k.sacola = 1; const p = k.itens.filter(i => PACOTE[i.p]); if (p.length && R(l) < .2 + .6 * l.paga / 100) k.abre = pega(l, p).p; /* comprou pacote: pode abrir um ali mesmo, e loja que paga melhor atrai mais gente */ } ev.push({ t: 'venda', v: c.total, id: c.cli }); }

// ---- mesa de trocas: o cliente que pagou por um pacote abre ali, e oferece a melhor carta à loja
export const CARTA_A_CADA = .8, mesaDe = (lug, l) => planta(l).trocas[lug >> 1], lugarTroca = (lug, l) => [mesaDe(lug, l)[0], mesaDe(lug, l)[1] + (lug & 1 ? -.88 : .88)], // lug = mesa * 2 + lado
  pedeMenos = v => Math.max(1, Math.round(v * .85));
const semTrato = l => { l.hoje.semTrato = (l.hoje.semTrato | 0) + 1; }; // quem queria vender e saiu sem acordo
export const levanta = (c, humor) => { c.venda = c.pac = null; c.est = 'sai'; c.humor = humor; c.alvo = null; };
function senta(l, c, ctx) { const p = c.abre; c.abre = null; if (ctx.fase !== 'aberta' || !(ctx.resta > 50)) return; for (const i of mesasTroca(l).flatMap(m => [m * 2, m * 2 + 1])) if (!l.cli.some(x => x.est === 'troca' && x.lug === i)) { c.est = 'troca'; c.lug = i; c.pac = { p, t: 0, n: 0 }; c.alvo = null; return; } }
function naTroca(l, c, dt, ctx, ev) {
  const [x, z] = lugarTroca(c.lug, l); if (!vai(c, x, z, l)) return; vira(c, ...mesaDe(c.lug, l), dt); const v = c.venda, k = c.pac;
  if (v) { if (ctx.fase !== 'aberta') v.t = Math.min(v.t, 20); /* de noite a loja quer fechar */ else if (compraSo(l)) dt *= .5; /* com especialista na loja, o cliente espera o dobro */ if ((v.t -= dt) <= 0) { levanta(c, 'triste'); semTrato(l); ev.push({ t: 'semVenda', id: c.id }); } return; }
  if (!k.cartas) { if ((k.t += dt) < 1) return; k.t = 0; k.cartas = sorteia(l, k.p); ev.push({ t: 'rasgou', id: c.id }); return; }
  if ((k.t += dt) < CARTA_A_CADA) return; k.t = 0; if (++k.n < k.cartas.length) return;
  let m = null, val = 0; for (const y of k.cartas) { const w = valor(l.semente, l.dia, y.id, y.v); if (w > val) { val = w; m = y; } }
  // o mínimo que ele aceita vai de 50% a 85% do valor. Se a loja paga menos, ele pede o dele ou, quanto maior a diferença, vai embora sem oferecer
  const min = .5 + .35 * R(l), falta = min - l.paga / 100, esp = compraSo(l); if (val < (esp ? TROCA.minimoEsp : TROCA.minimo)) return levanta(c, esp ? null : 'triste'); if (!esp /* o especialista chega no preço dele */ && falta > 0 && R(l) < falta * 2.5) { levanta(c, 'pouco'); semTrato(l); ev.push({ t: 'pagaPouco', id: c.id }); return; }
  c.venda = { id: m.id, ver: m.v, val, v: Math.max(1, Math.round(val * Math.max(min, l.paga / 100))), t: TROCA.espera }; ev.push({ t: 'querVender', id: c.id });
}

// ---- mesa de jogo: quem já pagou senta, espera outro cliente, e os dois jogam uma partida
export const JOGO = { chance: .4, comPar: .85, espera: 14, dura: [18, 32] }, lugarJogo = (m, la, l) => { const [x, z] = mesaJogo(l, m); return [x + (la ? -.85 : .85), z]; };
export const parceiro = (l, c) => l.cli.find(x => x !== c && x.est === 'joga' && x.jg === c.jg);
function vaiJogar(l, c, ctx) {
  const ms = mesasJogo(l); if (!ms.length || c.jogou || !c.sacola || c.humor === 'bravo' || c.humor === 'pouco' || c.z > FRENTE - .5 || ctx.fase !== 'aberta' || !(ctx.resta > 45)) return;
  const gente = m => l.cli.filter(x => x.est === 'joga' && x.jg === m), so = ms.find(m => gente(m).length === 1), m = so ?? ms.find(m => !gente(m).length); if (m == null) return;
  c.jogou = 1; if (R(l) > (so != null ? JOGO.comPar : JOGO.chance)) return; c.la = gente(m)[0]?.la === 0 ? 1 : 0; /* antes de ele mesmo contar como gente da mesa */ c.est = 'joga'; c.jg = m; c.tj = 0; c.te = 0; c.par = 0; c.humor = null; c.alvo = null;
}
function noJogo(l, c, dt, ctx, ev) {
  const sai = h => { c.est = 'sai'; c.humor = h; c.alvo = null; c.par = 0; }; if (!vai(c, ...lugarJogo(c.jg, c.la, l), l)) { c.te = 0; return; } vira(c, ...mesaJogo(l, c.jg), dt); const o = parceiro(l, c);
  if (!c.par) { if (o && !o.rota?.length && o.alvo) { const t = JOGO.dura[0] + R(l) * (JOGO.dura[1] - JOGO.dura[0]); c.par = o.id; o.par = c.id; c.tj = o.tj = t; ev.push({ t: 'comecaJogo', m: c.jg }); } else if (c.te > JOGO.espera && !o || ctx.fase !== 'aberta') sai(null); return; }
  if (ctx.fase !== 'aberta') c.tj = Math.min(c.tj, 6); if ((c.tj -= dt) > 0 || !o) { if (!o) sai(null); return; }
  const g = R(l) < .5; sai(g ? 'feliz' : null); o.est = 'sai'; o.humor = g ? null : 'feliz'; o.alvo = null; o.par = 0; fama(l, .5); l.hoje.partidas = (l.hoje.partidas | 0) + 1; if (evento(l.dia) === 'torneio') { ganha(l, INSCRICAO); fama(l, .5); ev.push({ t: 'inscricao', v: INSCRICAO, id: c.id }); } ev.push({ t: 'fimJogo', m: c.jg, id: g ? c.id : o.id });
}

// ---- clientes
const prateleira = (l, i) => l.slots.slice(i - i % ESPACOS, i - i % ESPACOS + ESPACOS);
const CORPOS = ['capivara', 'onca', 'tucano', 'tamandua', 'mico', 'lobo'];
/* acessório é uma compra a mais: não toma o lugar do pacote, e quem não acha não reclama. Devolve o espaço onde está o que ele quer, ou -1 */
function querAcessorio(l, tipo) {
  const torneio = evento(l.dia) === 'torneio', v = ACESSORIOS.map(p => [l.slots.findIndex(s => s?.p === p.id && s.q > 0), p.quer[tipo === 'colecionador' ? 1 : 0] * (torneio && p.joga ? TORNEIO_VENDE : 1)]).filter(x => x[0] >= 0); if (!v.length) return -1;
  let x = R(l); for (const [i, c] of v) if ((x -= c) < 0) return i; return -1;
}
function nasce(l) {
  const x = R(l), tipo = x < .09 && l.dia > 1 || x < .05 ? 'esperto' : x < .36 ? 'colecionador' : 'comum', c = { id: l.seq++, tipo, corpo: pega(l, CORPOS), cor: ri(l, 0, 7), x: PLANTA.rua[0] + (R(l) - .5), z: PLANTA.rua[1], dir: Math.PI, vel: 1.15 + R(l) * .4, est: 'entra', planos: [], itens: [], furto: [], paciencia: ((l.mel?.mesa ? 62 : 42) + R(l) * 14) * (l.mel?.ar ? 1.35 : 1), espera: 0, anda: 0, humor: null, bolso: .88 + R(l) * .62 };
  const cheios = l.slots.map((s, i) => i).filter(i => !ehAcessorio(l.slots[i]?.p)).filter(i => l.slots[i]?.q || i % ESPACOS < 2 && prateleira(l, i).some(s => s?.p)), /* só o andar do meio vazio conta como falta, e numa prateleira que já foi usada */ n = ri(l, 1, 3) + (l.mel?.som && R(l) < 1 / 3 ? 1 : 0); const vs = vitrines(l).map((x, k) => k + 1).filter(k => daVit(l, k - 1).some(Boolean)); if (tipo === 'colecionador' && vs.length) { const v = pega(l, vs); c.planos.push({ v }); for (const k of vs) if (k !== v && R(l) < .5) c.planos.push({ v: k }); } /* quem coleciona passa por mais de uma vitrine */ for (let i = 0; i < n; i++) { const m = modaPac(l.semente, l.dia), quer = R(l) < .35 ? m : null, k = quer ? l.slots.findIndex(s => s?.p === quer && s.q > 0) : -1; const s = k >= 0 ? k : pega(l, cheios); if (s != null) c.planos.push({ s }); } const ac = querAcessorio(l, tipo); if (ac >= 0) c.planos.push({ s: ac }); if (tipo !== 'colecionador' && R(l) < .25 && vs.length) c.planos.push({ v: pega(l, vs) }); return c;
}
/* Caminho de quem anda sozinho: os móveis são retângulos já com folga para o corpo, e o caminho mais curto passa pelos cantos deles */
const mesas = l => [...mesasTroca(l).map(i => [...planta(l).trocas[i], .8, .75]), ...mesasJogo(l).map(i => [...planta(l).jogos[i], .75, .65])];
// a parede que sobra entre a loja e a primeira sala: meio e metade do comprimento
export const divisoria = [-PLANTA.larg / 2, (PLANTA.vao - FRENTE) / 2, .1, (PLANTA.vao + FRENTE) / 2];
// a parede da direita, com a porta da sala de estoque, e o que há dentro dela. Só entra na conta de quem vai ou está lá
export const PAREDES = [[E.x0, (E.z0 + E.porta[0]) / 2, .1, (E.porta[0] - E.z0) / 2], [E.x0, (E.porta[1] + FRENTE) / 2, .1, (FRENTE - E.porta[1]) / 2]];
const LA = l => [...racksPorao(l).map(([x, z, n]) => [x + (n - 1) * E.passo / 2, z, n * E.passo / 2 + .3, .5]), ...PAREDES.map(([x, z, w, d]) => [x, z, w + .25, d + .25]), ...estantes(l).map(([x, z, n]) => [x + (n - 1) * E.passo / 2, z, n * E.passo / 2 + .3, .5]), ...PLANTA.mesinhas.map(([x, z, w, d]) => [x, z, w / 2 + .25, d / 2 + .25])];
const moveis = (l, la) => [...la ? LA(l) : [], ...l.mel?.andar2 ? [[AL.escada[0], AL.escada[1], AL.escada[2] / 2 + .25, AL.escada[3] / 2 + .25], ...AL.torneio.map(([x, z]) => [x, z, .75, .65]), [...AL.premio, .5, .5]] : [], [PLANTA.armario[0], PLANTA.armario[1], 1.15, .5], ...vitrines(l).map(([x, z, a]) => a ? [x, z, .8, 1.3] : [x, z, 1.3, .8]), [...PLANTA.mesa, .75, .75], ...mesas(l), ...salas(l) ? [[divisoria[0], divisoria[1], .35, divisoria[3] + .3]] : [], ...PLANTA.lados.slice(0, 1 + l.mais.length).map(([x, z]) => [x, z, .55, .56]), ...PLANTA.balcoes.slice(0, 1 + l.mais.length).map(([x, z, c]) => [x, z, .65, c / 2 + .28])];
const cruza = (M, ax, az, bx, bz) => M.some(([x, z, w, d]) => { let a = 0, b = 1; for (const [p, q, c, s] of [[ax, bx - ax, x, w], [az, bz - az, z, d]]) { if (Math.abs(q) < 1e-9) { if (Math.abs(p - c) >= s) return false; continue; } const t1 = (c - s - p) / q, t2 = (c + s - p) / q; a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); } return b - a > 1e-6; });
function contorna(M, ax, az, x, z, esq, dir = PLANTA.larg / 2) { // devolve só os pontos do meio
  /* quem está encostado num móvel, ou vai para junto dele, só encolhe a folga daquele lado: o móvel continua no caminho */ M = M.filter(m => m[0] + m[2] > esq && m[0] - m[2] < dir).map(m => { let [a, b, w, d] = m; for (const [p, q] of [[ax, az], [x, z]]) { const u = Math.abs(p - a), v = Math.abs(q - b); if (u < w && v < d) { if (w - u < d - v) w = u - .001; else d = v - .001; } } return w > 0 && d > 0 ? [a, b, w, d] : null; }).filter(Boolean); if (!cruza(M, ax, az, x, z)) return [];
  const N = [[ax, az], [x, z], ...M.flatMap(([a, b, w, d]) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([i, j]) => [a + i * (w + .03), b + j * (d + .03)])).filter(([a, b]) => a > esq + .3 && a < dir - .3 && Math.abs(b) < FRENTE - .3)], D = N.map((n, i) => i ? 1e9 : 0), de = [], feito = new Set();
  for (;;) { let i = -1; for (let k = 0; k < N.length; k++) if (!feito.has(k) && D[k] < 1e9 && (i < 0 || D[k] < D[i])) i = k; if (i < 0) return []; if (i === 1) break; feito.add(i); for (let k = 1; k < N.length; k++) { const L = D[i] + Math.hypot(N[k][0] - N[i][0], N[k][1] - N[i][1]); if (!feito.has(k) && L < D[k] && !cruza(M, ...N[i], ...N[k])) { D[k] = L; de[k] = i; } } }
  const r = []; for (let k = de[1]; k; k = de[k]) r.unshift(N[k]); return r;
}
// entre a loja e o porão: vai até a escada, passa para o outro lado e segue dali. O ponto com 1 no fim é a passagem
const LIGA = [null, [PO.topo, PO.pe], [AL.topo, AL.pe]];
function rota(c, x, z, l) { const de = piso(c.x), ate = piso(x); if (de === ate) return rotaPiso(c, x, z, l); const r = []; let eu = c; for (const [a, b] of [de && [...LIGA[de]].reverse(), ate && LIGA[ate]].filter(Boolean)) { r.push(...rotaPiso(eu, ...a, l), [...b, 1]); eu = { x: b[0], z: b[1] }; } return [...r, ...rotaPiso(eu, x, z, l)]; }
function rotaPiso(c, x, z, l) { const a = piso(x); if (a) { const S = a > 1 ? AL : PO; return [...contorna(moveis(l, a === 1), c.x, c.z, x, z, S.x0, S.x1), [x, z]]; } const r = [], P = PLANTA.porta[0], F = FRENTE - .1, la = x > E.x0 - .3 || c.x > E.x0 - .3; if (c.z > F && z < F) r.push([P, F]); else if (c.z < F && z > F) r.push([P, F - .2], [P, F + .5]); const de = c.z > F ? [P, F] : [c.x, c.z], ate = z > F ? [P, F - .2] : [x, z]; r.splice(c.z > F ? 1 : 0, 0, ...c.z > F && z > F ? [] : contorna(moveis(l, la), ...de, ...ate, esquerda(l), la ? E.x1 : undefined)); r.push([x, z]); return r; }
export function vai(c, x, z, l) { if (c.alvo && Math.hypot(c.alvo[0] - x, c.alvo[1] - z) < .05) return Math.hypot(c.x - x, c.z - z) < .08; c.alvo = [x, z]; c.rota = rota(c, x, z, l); return false; }
export function caminha(c, dt) { if (!c.rota?.length) { c.anda = 0; return; } let p = c.vel * dt; c.anda = c.vel; while (p > 0 && c.rota.length) { const [x, z, pula] = c.rota[0]; if (pula) { c.x = x; c.z = z; c.rota.shift(); continue; } const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d > .01) { const a = Math.atan2(dx, dz); let e = ((a - c.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI; c.dir += e * Math.min(1, dt * 9); } if (d <= p) { c.x = x; c.z = z; p -= d; c.rota.shift(); } else { c.x += dx / d * p; c.z += dz / d * p; p = 0; } } if (!c.rota.length) c.anda = 0; }
export const vira = (c, x, z, dt) => { const a = Math.atan2(x - c.x, z - c.z), e = ((a - c.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI; c.dir += e * Math.min(1, dt * 7); };

const olhaVit = (l, k, id) => { const [x, z] = vitrines(l)[k] || planta(l).vits[0], [fx, fz] = lugarVit(l, k, id); return { x, z, fx, fz }; };

export function passo(l, dt, ctx) {
  const ev = []; l.t += dt; l.dia = ctx.dia; const aberta = ctx.fase === 'aberta';
  for (const p of l.chegando) p.t -= dt; for (const p of l.chegando.filter(p => p.t <= 0)) { poeCaixa(l, p.p, CAPAC(p.p)); ev.push({ t: 'chegou', p: p.p, so: p.so }); } l.chegando = l.chegando.filter(p => p.t > 0);
  if (l.chegaMeu?.length) { for (const p of l.chegaMeu) if ((p.t -= dt) <= 0) { const n = separa(l, p.p, CAPAC(p.p)); if (n < CAPAC(p.p)) poeCaixa(l, p.p, CAPAC(p.p) - n); ev.push({ t: 'chegouMeu', p: p.p, so: p.so }); } l.chegaMeu = l.chegaMeu.filter(p => p.t > 0); }
  if (aberta && ctx.resta > 12) { l.prox -= dt; if (l.prox <= 0 && l.cli.length < 14 + 4 * salas(l)) { l.cli.push(nasce(l)); ev.push({ t: 'entra', id: l.cli.at(-1).id }); l.prox = (8.8 - 4.2 * l.fama / 100) * (l.mel?.letreiro ? .8 : 1) * (.65 + .7 * R(l)) * (1 - .035 * Math.min(6, l.dia - 1)) / (TRAZ[nivel(l, 'divulgador')] * (l.mel?.toldo ? 1.1 : 1) * movimento(l, ctx.conc) * (1 + .1 * salas(l)) * gente(l)); } }
  if (aberta && ctx.resta < 220 && ctx.resta > 60 && !l.hoje.rico && evento(l.dia) === 'rico' && l.vit.some(Boolean)) { l.hoje.rico = 1; const c = nasce(l); Object.assign(c, { tipo: 'colecionador', rico: 1, corpo: 'dragao', bolso: 1.5, paciencia: 120, leva: 3, planos: vitrines(l).map((v, k) => ({ v: k + 1 })).filter(p => daVit(l, p.v - 1).some(Boolean)) }); l.cli.push(c); ev.push({ t: 'rico', id: c.id }); }
  for (const c of l.cli) {
    if (c.abre && c.est === 'sai') senta(l, c, ctx); if (c.est === 'sai' && !c.abre) vaiJogar(l, c, ctx); c.te = (c.te || 0) + dt; caminha(c, dt); const parado = !c.rota?.length;
    if (c.est === 'entra') { if (vai(c, PLANTA.porta[0] + .3, FRENTE - .9, l)) { c.est = c.torn ? 'torneio' : 'segue'; } }
    else if (c.est === 'segue') { const p = c.planos.shift(); if (!p) { if (c.furto.length) { c.est = 'foge'; c.vel = 1.7; ev.push({ t: 'fugindo', id: c.id }); if (l.mel?.antifurto) c.apita = R(l) < .5 ? 1 : 0; } else if (c.itens.length) { entraNaFila(l, c, ctx); } else { c.est = 'sai'; if (!c.humor) c.humor = 'triste'; l.hoje.perdidos++; } } else { c.plano = p; c.est = 'olha'; c.te = 0; c.alvo = null; } }
    else if (c.est === 'olha') { const p = c.plano, s = p.v ? olhaVit(l, p.v - 1, c.id) : lugarSlot(p.s, l); const cheg = vai(c, s.fx, s.fz, l); if (!cheg) { c.te = 0; continue; } vira(c, s.x, s.z, dt); if (c.te < 1.5 + (c.id % 5) * .25) continue; decide(l, c, p, ev, ctx); if (c.est === 'olha') c.est = 'segue'; }
    else if (c.est === 'troca') naTroca(l, c, dt, ctx, ev);
    else if (c.est === 'joga') noJogo(l, c, dt, ctx, ev);
    else if (c.est === 'torneio') jogaTorneio(l, c, dt);
    else if (c.est === 'oferta') { c.te = 0; c.oferta.t -= dt; { const s = olhaVit(l, Math.floor(c.oferta.i / POR_VIT), c.id); vira(c, s.x, s.z, dt); } if (c.oferta.t <= 0) { c.oferta = null; c.est = 'segue'; c.humor = 'triste'; ev.push({ t: 'semNegocio', id: c.id }); } }
    else if (c.est === 'fila') { const B = balcoes(l)[c.bal], i = B.fila.indexOf(c.id), q = lugarFila(c.bal, i), la = vai(c, q[0], q[1], l); if (la) vira(c, ...i ? lugarFila(c.bal, i - 1) : PLANTA.balcoes[c.bal], dt); if (i === 0 && la) { if (!B.cx) { B.cx = { cli: c.id, itens: c.itens.map(k => ({ ...k, ok: 0 })), pronto: 0, t: 0 }; cobranca(B.cx, R(l) < .45); ev.push({ t: 'noCaixa', id: c.id }); } else B.cx.t += dt; }
      if (!(i === 0 && B.cx && B.cx.itens.some(k => k.ok))) c.espera += dt * (i === 0 ? .7 : 1); if (c.espera > c.paciencia && !aberta) { B.fila.splice(i, 1); if (B.cx?.cli === c.id) B.cx = null; paga(l, c, ev); c.est = 'sai'; c.humor = 'feliz'; c.sacola = 1; } /* de porta fechada ninguém desiste: deixa o dinheiro no balcão e sai */ else if (c.espera > c.paciencia) { for (const k of c.itens) devolve(l, k.carta ? { carta: k.carta } : { p: k.p, bal: c.bal }); c.itens = []; B.fila.splice(i, 1); if (B.cx?.cli === c.id) B.cx = null; c.est = 'sai'; c.humor = 'bravo'; fama(l, -4); l.hoje.perdidos++; ev.push({ t: 'cansou', id: c.id }); } }
    else if (c.est === 'foge' || c.est === 'sai') { if (c.apita && c.furto.length && c.z > FRENTE - 1.3) { c.apita = 0; ev.push({ t: 'apitou', id: c.id }, ...age(l, { t: 'para', id: c.id, so: 1 }, ctx).ev || []); } if (vai(c, PLANTA.rua[0] - .6, PLANTA.rua[1], l)) { c.fora = 1; if (c.furto.length) { l.hoje.furtos++; fama(l, -2); ev.push({ t: 'furto', n: c.furto.length }); } } }
    if (c.anda && !piso(c.x) && c.z < FRENTE - .6 && l.suj.length < 6 && R(l) < dt * .006) { l.suj.push({ id: l.seq++, x: lim(c.x + (R(l) - .5) * .5, esquerda(l) + .8, 4.4), z: lim(c.z + (R(l) - .5) * .5, -3.6, 4.2), k: ri(l, 0, 2), a: R(l) * 6.28 }); }
  }
  l.cli = l.cli.filter(c => !c.fora); if (l.suj.length > 2) fama(l, -dt * .05 * (l.suj.length - 2));
  divideFila(l, ctx); const nv = nivel(l, 'vendedor'); balcoes(l).forEach((B, b) => { if (nv && (b || !ctx.noCaixa)) atende(l, B, dt, ev, nv); }); /* com você no caixa, o vendedor do primeiro balcão espera */ for (let k = 0; k < (nivel(l, 'ajudante') > 2 ? 2 : nivel(l, 'ajudante') ? 1 : 0); k++) ajuda(l, k, dt, ctx, ev); equipe(l, dt, ctx, ev); torneio(l, dt, ctx, ev); vida(l, dt, ctx, ev);
  return ev;
}
// ---- torneios: quem vem só para jogar, e os pacotes que saem do estoque e voltam
export function vemParaTorneio(l) { const c = nasce(l); Object.assign(c, { tipo: 'comum', torn: 1, planos: [], furto: [], vel: 2.3, paciencia: 120 }); l.cli.push(c); return c; }
// primeiro as caixas, as mais vazias antes; depois as prateleiras. Os que você separou para abrir ficam por último
export function separaPacotes(l, p, n) { for (const c of l.caixas.filter(c => c.p === p).sort((a, b) => a.q - b.q)) { const k = Math.min(n, c.q); c.q -= k; n -= k; if (!c.q) tiraCaixa(l, l.caixas.indexOf(c)); if (!n) return 0; } for (let i = l.slots.length - 1; i >= 0 && n; i--) { const s = l.slots[i]; if (s?.p !== p) continue; const k = Math.min(n, s.q); s.q -= k; n -= k; } if (n && l.mao?.p === p) { const k = Math.min(n, l.mao.q); l.mao.q -= k; n -= k; if (!l.mao.q) l.mao = null; } for (const a of reps(l)) if (n && a.cx?.p === p) { const k = Math.min(n, a.cx.q); a.cx.q -= k; n -= k; if (!a.cx.q) a.cx = null; } return n; }
export function guardaPacotes(l, p, n) { for (const c of l.caixas) if (n && c.p === p && c.q < CAPAC(p)) { const k = Math.min(n, CAPAC(p) - c.q); c.q += k; n -= k; } while (n > 0) { const k = Math.min(n, CAPAC(p)); poeCaixa(l, p, k); n -= k; } }
// ---- balcões e repositores
const temGente = (l, b, ctx) => nivel(l, 'vendedor') > 0 || !b && !!ctx.noCaixa; // alguém parado atrás desse balcão
function entraNaFila(l, c, ctx) { const custo = (B, b) => B.fila.length + (temGente(l, b, ctx) ? 0 : b ? 99 : 1.5), v = balcoes(l).map(custo); c.bal = v.indexOf(Math.min(...v)); c.est = 'fila'; balcoes(l)[c.bal].fila.push(c.id); }
// um vendedor ficou livre e há gente esperando em outra fila: o último de lá vem para cá
function divideFila(l, ctx) { const Bs = balcoes(l), b = Bs.findIndex((B, b) => temGente(l, b, ctx) && !B.fila.length); if (b < 0) return; let m = -1; Bs.forEach((B, k) => { const sobra = B.fila.length - (temGente(l, k, ctx) || B.cx?.itens.some(x => x.ok) ? 1 : 0); if (k !== b && sobra > 0 && (m < 0 || B.fila.length > Bs[m].fila.length)) m = k; }); if (m < 0) return; const id = Bs[m].fila.pop(), c = l.cli.find(c => c.id === id); if (Bs[m].cx?.cli === id) Bs[m].cx = null; if (!c) return; c.bal = b; Bs[b].fila.push(id); }
// quanto deu e como a pessoa paga; refeito quando ela leva mais alguma coisa no caixa
function cobranca(c, din) { c.total = c.itens.reduce((n, k) => n + k.preco, 0); c.pago = din ? [5, 10, 20, 50, 100, 200, 500, 1000, 2000].find(n => n >= c.total) ?? c.total : c.total; c.din = din; c.modo = din && c.pago > c.total ? 'dinheiro' : 'cartao'; }
// capinha ou fichário para quem já está pagando: devolve se deu para oferecer, e cx.of guarda a resposta
function oferece(l, B, p, ev, jeito = 1, meu = false) {
  const c = B.cx, k = c && l.cli.find(x => x.id === c.cli); if (!k || c.of || !EXTRAS.includes(p) || !temExtra(B, p)) return false; const sim = R(l) < chanceExtra(l, c, k, p, jeito); c.of = { p, sim }; if (!sim) { ev.push({ t: 'recusou', id: k.id, p, meu }); return true; }
  B.lado[p]--; if (l.giro?.[p] != null) l.giro[p]++; const it = { p, preco: l.precos[p], extra: 1 }; k.itens.push(it); c.itens.push({ ...it, ok: 0 }); c.pronto = 0; cobranca(c, c.din); l.hoje.extras = (l.hoje.extras | 0) + it.preco; ev.push({ t: 'aceitou', id: k.id, p, v: it.preco, meu }); return true;
}
function atende(l, B, dt, ev, n = 1) { if (!B.cx) { B.aj = 0; return; } B.aj = (B.aj || 0) + dt; if (B.aj < RITMO[n] * (l.mel?.maquininha ? .8 : 1)) return; B.aj = 0; if (!B.cx.viu) { B.cx.viu = 1; if (!B.cx.of && R(l) < OFERECE[n]) { const p = melhorExtra(l, B, l.cli.find(c => c.id === B.cx.cli) || { bolso: 1 }); if (p) oferece(l, B, p, ev, JEITO_VEND[n]); } } const k = B.cx.itens.find(x => !x.ok); if (k) { k.ok = 1; if (B === l) ev.push({ t: 'bipe', so: 1 }); if (B.cx.itens.every(x => x.ok)) { B.cx.pronto = 1; if (B === l) ev.push({ t: 'total', so: 1 }); } } else fecha(l, ev, .4, B); }
/* onde cabe uma caixa deste produto: [lugar, urgência]; quanto menor, mais urgente, e -1 se não compensa a viagem. Capinha e fichário vão para o móvel do balcão que tem menos.
   Com as prateleiras organizadas pelo repositor, o espaço vazio espera o produto que o plano do dia reserva para ele. fora = o lugar para onde o outro repositor já está indo */
export function ondeRepor(l, c, fora) {
  if (ehExtra(c.p)) { let m = -1, n = 9; balcoes(l).forEach((B, b) => { const i = noLado(c.p, b), q = B.lado[c.p], livre = cabeLado(c.p) - q, v = !q ? 0 : livre >= Math.min(c.q, Math.ceil(CAPAC(c.p) / 3)) ? 2 + q / cabeLado(c.p) : 9; if (i !== fora && v < n) { n = v; m = i; } }); return [m, n]; }
  const P = planograma(l), cap = CAPAC(c.p), na = c.p === modaPac(l.semente, l.dia), posto = l.slots.some(s => s?.p === c.p), espera = p => l.caixas.some(x => x.p === p) || l.chegando.some(x => x.p === p); let m = -1, n = 9;
  l.slots.forEach((s, i) => { if (i === fora) return; let v = 9; const meu = P?.[i] === c.p; if (s?.p === c.p && s.q) { const livre = cap - s.q; if (livre >= Math.min(c.q, Math.ceil(cap / 3))) v = 2 + s.q / cap; } else if (s?.p === c.p && (!P || meu)) v = 0; else if (!s?.q && !c.tirada) { if (meu) v = posto ? 1.2 : 1; else if (P ? !espera(P[i]) : !s || !espera(s.p)) v = posto ? 4 : 1.5; } if (v < n - 1e-9) { n = v; m = i; } });
  return n < 9 ? [m, na && !c.tirada ? n / 10 : n] : [-1, 9]; // o que está na moda passa na frente
}
// para qual espaço este produto deve ir quando o repositor organiza: um reservado para ele, que esteja vazio ou com outro produto. livre = não há cliente olhando para lá
export const destino = (l, P, p, livre = () => true) => P.findIndex((q, j) => q === p && (!l.slots[j]?.q || l.slots[j].p !== p) && livre(j));
/* Tico (k = 0) e Teco (k = 1). Primeiro o espaço que acabou, depois a sujeira, depois completar o que está baixando; sem nada disso, leva para o estoque a caixa esquecida no chão e organiza as prateleiras */
function ajuda(l, k, dt, ctx, ev) {
  const eu = k ? 'rep2' : 'rep', o = l[k ? 'rep' : 'rep2'], [X, Z] = PLANTA.ajudante[k], a = l[eu] ||= { x: X, z: Z, dir: -Math.PI / 2, vel: 2.4, anda: 0, cx: null, t: 0 }, rapido = nivel(l, 'ajudante') > 1; a.vel = rapido ? 4 : 2.4; caminha(a, dt);
  const leva = s => { if ((a.t += dt) < s * (rapido ? .5 : 1)) return false; a.t = 0; return true; }, ate = (x, z, vx, vz) => { if (!vai(a, x, z, l)) { a.t = 0; return false; } vira(a, vx, vz, dt); return true; }, fora = o?.para; a.para = a.quer = a.sujo = null;
  if (a.cx) {
    const c = a.cx; if (c.vai != null && (!planograma(l) || l.slots[c.vai]?.p === c.p && l.slots[c.vai].q)) delete c.vai;
    const i = c.vai ?? ondeRepor(l, c, fora)[0]; if (i === -1) { const v = vaga(l); if (ate(v.x, naEstante(v.z), v.x, v.z) && leva(.5)) { a.cx = null; poeCaixa(l, c.p, c.q, c.id, c.tirada); } return; }
    a.para = i; const s = lugar(i, l); if (!ate(s.fx, s.fz, s.x, s.z) || !leva(.7)) return;
    if (c.vai != null) { const tinha = l.slots[i]; l.slots[i] = { p: c.p, q: c.q }; a.cx = null; if (tinha?.q) { const P = planograma(l), d = destino(l, P, tinha.p); a.cx = { id: l.seq++, p: tinha.p, q: tinha.q, tirada: 1, de: c.de, vai: d >= 0 ? d : l.slots[c.de]?.q ? undefined : c.de }; } ev.push({ t: 'ajudou', i, n: c.q }); return; } // organizando: troca o que estava ali
    const [p, b] = typeof i === 'string' ? qualLado(i) : [c.p], L = b != null && balcoes(l)[b].lado, q = L ? L[p] : l.slots[i]?.p === p ? l.slots[i].q : 0, n = Math.min((L ? cabeLado(p) : CAPAC(p)) - q, c.q); if (L) L[p] += n; else l.slots[i] = { p, q: q + n }; c.q -= n; ev.push({ t: 'ajudou', i, n }); if (!c.q) a.cx = null; return;
  }
  // a caixa que mais faz falta
  let m = null, n = 9, onde = null; for (const c of l.caixas) { if (c.id === o?.quer) continue; let [i, v] = ondeRepor(l, c, fora); if (v < 9 && noPorao(c)) v += .05; /* entre duas iguais, a de cima */ if (v < n) { n = v; m = c; onde = i; } }
  const pega = m => { a.quer = m.id; const la = noEstoque(m), dx = -3.4 - m.x, dz = 2.2 - m.z, d = Math.hypot(dx, dz) || 1, r = Math.min(.65, d); if (ate(la ? m.x : m.x + dx / d * r, la ? naEstante(m.z) : m.z + dz / d * r, m.x, m.z) && leva(.4)) { const { em, y, ...c } = tiraCaixa(l, l.caixas.indexOf(m)); a.cx = c; } };
  let lixo = null, perto = 1e9; for (const s of l.suj) { const d = Math.hypot(s.x - a.x, s.z - a.z); if (s.id !== o?.sujo && d < perto) { perto = d; lixo = s; } }
  if (m && (n < 2 || !lixo)) { a.para = onde; return pega(m); }
  if (lixo) { a.sujo = lixo.id; if (perto > .55) { a.t = 0; vai(a, lixo.x, lixo.z, l); return; } a.rota = []; a.alvo = null; vira(a, lixo.x, lixo.z, dt); if (leva(1)) ev.push(...age(l, { t: 'limpa', id: lixo.id, so: 1 }, ctx).ev); return; }
  const largada = l.caixas.find(c => !noEstoque(c) && c.id !== o?.quer && l.t - (c.em || 0) > 12); if (largada) return pega(largada);
  if (!k) { const tira = abreEspaco(l), par = tira < 0 && arruma(l), i = tira >= 0 ? tira : par ? par[0] : -1; if (i >= 0) { const s = lugarSlot(i, l); a.para = i; if (!ate(s.fx, s.fz, s.x, s.z) || !leva(.7)) return; const q = l.slots[i]; a.cx = { id: l.seq++, p: q.p, q: q.q, tirada: 1, ...(par && { vai: par[1], de: i }) }; l.slots[i] = null; return; } }
  if (vai(a, X, Z, l)) vira(a, X + 2, Z, dt);
}
function decide(l, c, p, ev, ctx) {
  if (p.v) { const ops = l.vit.map((v, i) => v && Math.floor(i / POR_VIT) === p.v - 1 && { v, i, val: valor(l.semente, l.dia, v.id, v.v) }).filter(Boolean); if (!ops.length) return; if (c.rico) { for (const o of ops.sort((a, b) => b.v.preco - a.v.preco)) if (c.leva > 0 && o.v.preco <= o.val * 1.4) { leva(l, c, o.i, o.v.preco); c.leva--; } return; } const o = pega(l, ops), r = o.v.preco / o.val, q = c.bolso * (c.tipo === 'colecionador' ? 1.08 : .92);
    if (c.tipo === 'esperto' && o.val < 60) { l.vit[o.i] = null; c.furto.push({ carta: o.v }); return; }
    if (r <= q * .92) { leva(l, c, o.i, o.v.preco); return; } const esp = especialistas(l); if (r <= q * (esp ? 1.9 : 1.45) && l.cli.filter(x => x.oferta).length < 2 + esp) { c.oferta = { i: o.i, v: Math.max(1, Math.round(Math.min(o.v.preco * .93, o.val * q * (.8 + .15 * R(l))))), t: 22 }; c.est = 'oferta'; ev.push({ t: 'oferta', id: c.id }); return; } c.humor = 'caro'; ev.push({ t: 'caro', id: c.id }); return; }
  const s = l.slots[p.s]; if (!s?.q && ehAcessorio(s?.p)) return; if (!s?.q && !p.de) { let k = -1, n = 1e9; const [x0, z0] = [c.x, c.z]; l.slots.forEach((o, i) => { if (!o?.q || s && o.p !== s.p) return; const a = lugarSlot(i, l), d = Math.hypot(a.fx - x0, a.fz - z0); if (d < n) { n = d; k = i; } }); if (k >= 0) { c.planos.unshift({ s: k, de: 1 }); return; } } /* acabou aqui, mas há em outro espaço: ele vai até lá antes de reclamar */ if (!s?.q) { c.humor = 'vazio'; fama(l, -.25); ev.push({ t: 'vazio', id: c.id, i: p.s }); return; }
  const P = PRODUTO[s.p], m = modaPac(l.semente, l.dia) === s.p ? NA_MODA : 1, n = Math.min(s.q, P.tipo === 'pacote' ? ri(l, 1, 3) : 1);
  if (c.tipo === 'esperto') { for (let i = 0; i < Math.min(2, n); i++) { s.q--; c.furto.push({ p: s.p }); } ev.push({ t: 'tirou', i: p.s }); return; }
  const lim2 = P.ref * c.bolso * m, la = maisBarata(ctx?.conc, s.p); if (la && l.precos[s.p] <= lim2 && l.precos[s.p] > la.v * (c.tol ??= tolera(l))) { c.humor = 'caro'; c.la = la; ev.push({ t: 'concorrente', id: c.id, p: s.p, ...la }); return; } /* viu mais barato em outra loja */ let k = 0; for (let i = 0; i < n; i++) if (l.precos[s.p] <= lim2 * (1 - .07 * i)) { s.q--; k++; c.itens.push({ p: s.p, preco: l.precos[s.p] }); } if (k) { if (l.giro) l.giro[s.p] = (l.giro[s.p] | 0) + k; c.humor = 'feliz'; ev.push({ t: 'tirou', i: p.s }); } else { c.humor = 'caro'; c.la = null; fama(l, -.2); ev.push({ t: 'caro', id: c.id }); }
}
/* vira a página do dia: chamado uma vez quando a noite acaba */
export { amanhece };
export function viraDia(l) { fechaTorneio(l); pagaEquipe(l); if (nivel(l, 'gerente')) avaliaGiro(l); l.giro = null; fechaConta(l); l.dias.push(l.hoje); l.dias = l.dias.slice(-30); l.hoje = zera(); l.mn = 0; l.prox = 3; esvazia(l); }
const esvazia = l => { l.cli = []; for (const B of balcoes(l)) { B.fila = []; B.cx = null; } };
const paga = (l, c, ev) => { const t = c.itens.reduce((n, k) => n + k.preco, 0); entra(l, t); l.hoje.vendas += t; l.hoje.clientes++; ev.push({ t: 'venda', v: t, id: c.id }); };
/* No fim da tarde a porta fecha, mas quem está dentro termina a compra e sai sozinho, já de noite. Isto aqui esvazia a loja de uma vez, para guardar ou quando o dia vira antes de o último sair: quem está na fila paga; os outros devolvem e vão embora */
export function fechaPortas(l) { const ev = []; for (const c of l.cli) { if (c.est === 'fila') paga(l, c, ev); else if (!['sai', 'troca', 'joga', 'torneio'].includes(c.est)) { /* quem está nas mesas já pagou */ for (const f of [...c.furto, ...c.itens.map(k => k.carta ? { carta: k.carta } : { p: k.p })]) devolve(l, f); } } esvazia(l); return ev; }
// o ajudante não fica guardado no meio do caminho: a caixa que ele levava volta para a pilha
const largaCaixa = l => { const cs = reps(l).map(a => a.cx); l.rep = l.rep2 = l.seg = l.alm = null; delete l.fax; delete l.comp; delete l.comps; delete l.esp; delete l.cuida; for (const c of cs) if (c?.q > 0 && PRODUTO[c.p]) poeCaixa(l, c.p, c.q, undefined, c.tirada); };
/* o que vai para o computador da pessoa: a loja inteira, com a fase e o tempo que faltava. Quem estava lá dentro sai como no fim da tarde, e a mercadoria não se perde */
export function retrato(l, f, resta) { const c = structuredClone(l); fechaTorneio(c); fechaPortas(c); largaCaixa(c); c.f = f; c.resta = Math.max(0, Math.round(resta * 10) / 10 || 0); return c; }
// até a 1.49.0 só 4 espaços de cada prateleira funcionavam: põe os dois de baixo, vazios, sem tirar nada do lugar
const comSeis = s => s.slots.length !== s.prat * 4 ? s.slots : Array.from({ length: s.prat * ESPACOS }, (x, i) => embaixo(i) ? null : s.slots[Math.floor(i / ESPACOS) * 4 + i % ESPACOS]);
// o valor das cartas mudou na 1.50.0 e na 1.67.0: a carta que já estava na vitrine acompanha, e a margem da pessoa continua a mesma
const precoNovo = (v, pv) => { const c = CARTA[v.id]; return { ...v, preco: lim(Math.round(v.preco * precoBase(c, v.v) / precoAntigo(c, v.v, pv)), 1, PRECO_MAX) }; };
/* antes havia um pacote por reino. Cada um vira o pacote da coleção dele, no mesmo espaço e na mesma caixa, sem somar nem perder nada; o preço é a média do que estava valendo, pesada pelo estoque */
function juntaPacotes(s) {
  const d = structuredClone(s), eh = p => typeof p === 'string' && Object.hasOwn(LUGARES, p), tudo = [...d.slots, ...(d.caixas || []), ...(d.chegando || []), d.mao, d.rep?.cx, d.rep2?.cx].filter(c => eh(c?.p)), antes = d.precos || {}, novo = {}, ref = p => s.pv >= 3 ? PRODUTO[p].ref : Math.round(PRODUTO[p].ref / PACOTE_SUBIU);
  if (s.pk === 2) for (const p of PACOTES) novo[p.id] = antes[p.id] ?? ref(p.id); // o preço já é do pacote novo; só o estoque pode ter voltado de um jogo antigo
  else for (const p of PACOTES) { const gs = Object.keys(LUGARES).filter(g => LUGARES[g].col === p.col), preco = g => antes[g] ?? ref(p.id), tem = g => tudo.reduce((n, c) => n + (c.p === g ? c.q ?? PRODUTO[p.id].caixa : 0), 0), q = gs.reduce((n, g) => n + tem(g), 0);
    novo[p.id] = lim(Math.round(gs.reduce((n, g) => n + preco(g) * (q ? tem(g) : 1), 0) / (q || gs.length)), 1, 99); if (d.meu) { const meu = gs.some(g => d.meu[g]); for (const g of gs) delete d.meu[g]; if (meu) d.meu[p.id] = 1; } }
  for (const c of tudo) c.p = pacoteDe(c.p); d.precos = { ...Object.fromEntries(Object.entries(antes).filter(([p]) => !eh(p))), ...novo }; d.pk = 2; return d;
}
// até a 1.57.0 capinhas e fichários ficavam na prateleira: vão para o móvel ao lado do caixa, e o que não couber volta para a entrega em caixas
function levaParaOLado(r, antes) {
  r.lado = Object.fromEntries(PRODUTOS.filter(p => ehExtra(p.id)).map(p => [p.id, Math.max(0, Math.floor(antes?.[p.id]) || 0)])); const sobra = {};
  r.slots = r.slots.map(s => { if (!s || !ehExtra(s.p)) return s; const n = Math.max(0, Math.min(s.q, cabeLado(s.p) - r.lado[s.p])); r.lado[s.p] += n; sobra[s.p] = (sobra[s.p] | 0) + s.q - n; return null; });
  for (const p in sobra) for (let q = sobra[p]; q > 0; q -= CAPAC(p)) poeCaixa(r, p, Math.min(q, CAPAC(p)));
}
/* até a 1.59.0 havia faxineira, o repositor atendia no caixa e, no nível 2, comprava caixas. O que a pessoa pagou por isso não se perde: a faxina volta em dinheiro, a compra vira o almoxarife e o caixa vira o vendedor do primeiro balcão. `mudou` fica até a tela contar */
function novaEquipe(r) {
  const m = r.mel, volta = [0, 170, 390][lim(m.faxina | 0, 0, 2)], veio = []; delete m.faxina; r.din += volta; if (m.ajudante > 1 && !m.almoxarife) { m.almoxarife = 1; veio.push('almoxarife'); } if (m.ajudante && !m.vendedor && !r.mais.length) { m.vendedor = 1; veio.push('vendedor'); }
  if (r.ord) { r.ord = { ...r.ord }; delete r.ord.resCartas; } r.eq = 2; r.mudou = { volta, veio };
}
const meusDe = m => { const r = {}; let cabe = ARMARIO; for (const p of PACOTES) { const n = Math.min(cabe, Math.max(0, Math.floor(m?.[p.id]) || 0)); if (n) { r[p.id] = n; cabe -= n; } } return r; };
/* abre uma loja guardada, mesmo que o jogo tenha mudado de cartas ou produtos desde então; null se não der para ler */
export function reabre(s) {
  if (!s || s.v !== 2 || !(s.dia >= 1) || !Number.isFinite(s.din) || !s.alb || !Array.isArray(s.slots) || !Array.isArray(s.vit)) return null;
  s = juntaPacotes(s); const n = criaLoja(s.semente | 0), so = o => Object.fromEntries(Object.entries(o || {}).filter(([id]) => CARTA[id])), ha = c => !!c && !!PRODUTO[c.p] && c.q > 0;
  const r = { ...n, ...s, precos: { ...n.precos, ...s.precos }, alb: so(s.alb), tem: so(s.tem), slots: comSeis(s).map(x => ha(x) ? x : null), caixas: (s.caixas || []).filter(ha), chegando: (s.chegando || []).filter(c => PRODUTO[c?.p]), mao: ha(s.mao) ? s.mao : null, meus: meusDe(s.meus), chegaMeu: (Array.isArray(s.chegaMeu) ? s.chegaMeu : []).filter(c => PACOTE[c?.p]), vit: s.vit.map(v => v && CARTA[v.id] ? s.pv === 4 ? v : precoNovo(v, s.pv) : null), cli: [], fila: [], cx: null, mel: { ...s.mel }, mais: ['balcao2', 'balcao3'].filter(id => s.mel?.[id]).map((id, i) => { const B = novoBalcao(); for (const p in B.lado) B.lado[p] = lim(Math.floor(s.mais?.[i]?.lado?.[p]) || 0, 0, cabeLado(p) + 2); return B; }), suj: s.pl >= 2 ? s.suj || [] : [], pl: 3, pv: 4, vars: soVars(s.vars) };
  if (!(s.pv >= 3)) for (const p of PACOTES) r.precos[p.id] = lim(Math.round(r.precos[p.id] * PACOTE_SUBIU), 1, 99); // e o pacote lacrado custa e vale mais
  if (!(s.eq >= 2)) novaEquipe(r); if (!(s.eq >= 3)) { r.eq = 3; if (nivel(r, 'comprador')) r.mudou = { volta: 0, veio: [], ...r.mudou, esp: 1, so: s.eq === 2 }; } /* o comprador virou especialista; so = a loja já era da 1.60.0 */ else if (s.eq === 3 && nivel(r, 'comprador')) r.mudou = { volta: 0, veio: [], so: 1, menos: nivel(r, 'comprador') }; r.eq = 4; /* na 1.63.0 eram três, e cinco no nível 3; agora é um por nível */ if (s.pl !== 3) { const cs = r.caixas; r.caixas = []; for (const c of cs) poeCaixa(r, c.p, c.q, c.id, c.tirada); } else desocupa(r); // na 1.60.0 a loja ganhou a sala de estoque: as caixas vão todas para lá
  if (!(s.eq >= 5)) { r.eq = 5; r.pago = r.dia; r.novoSal = 1; } /* até a 1.68.0 a equipe era contratada e não recebia salário: o primeiro pagamento é só no dia seguinte */
  const nPrat = PACOTES.length + MELHORIAS.filter(m => m.id.startsWith('prat') && r.mel[m.id]).length; while (r.slots.length < nPrat * ESPACOS) { r.slots.push(null); r.prat = Math.ceil(r.slots.length / ESPACOS); } /* uma prateleira por pacote: quem jogava com menos pacotes ganha as que faltam, sem perder as que comprou */
  if (!(s.eq >= 6)) { r.eq = 6; if (!r.mel.andar2 && ['troca2', 'troca3', 'troca4', 'troca5', 'vitrine3', 'vitrine4'].some(k => r.mel[k])) { r.mel.andar2 = 1; r.novoAndar = 1; } } /* até a 1.69.0 as mesas de trocas e as vitrines a mais ficavam nas salas de baixo: quem já tinha alguma ganha o segundo andar */ reabreTorneio(r, s);
  largaCaixa(r); levaParaOLado(r, s.lado); reabreVida(r, s); if (!s.ac) { r.ac = 1; r.novoAc = 1; } /* até a 1.67.0 não havia acessórios: a tela conta a novidade uma vez */ return r;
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
