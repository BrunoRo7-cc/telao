// PRONTO
// Pontos turísticos em miniatura cartum: um por terreno e estação. Desenho próprio, só com a forma geral de cada lugar.
//   criaPonto(id) -> { geo, anima?: fn(grupo, t, noite), tris }
// Origem no centro da base, frente em +z, dentro de 1,0 x 0,8 x 1,5. `anima` cria sozinha, na primeira chamada, as partes móveis dentro do
// grupo (mesmo programa de `cidade()`): chame uma vez antes do forno para nada compilar no meio do jogo.
import * as THREE from 'three';
import { Massa, PI, TAU, PAD, redondo, mix, lin } from './util.js';
import { cidade } from './materiais.js';
import { RIO } from './pontos-rio.js';
import { SP } from './pontos-sp.js';
import { CWB } from './pontos-cwb.js';

export const K = { branco: '#FFF8EA', creme: '#FBE6BC', pedra: '#D9C49C', calcada: '#E8D5AE', vidro: '#2F83A6', agua: '#12A5CC', raso: '#4FD0DC', grama: '#6FBF3A', folha: '#3C9A3B', folha2: '#5DB63F', pinho: '#1F7A4A', areia: '#FFDC8C', rocha: '#A08E7C', tronco: '#8A5530', telha: '#E0673A', ferro: '#3A4148', cinza: '#9AA4A8', vermelho: '#E5291F', amarelo: '#FFC21A', azul: '#2C74D6', rosa: '#F0568E', turquesa: '#22B8AE', laranja: '#FF8A2A', roxo: '#8C62CC', ouro: '#E2A72E', cobre: '#58B79A', luz: '#FFD98A' };
const { cos, sin, abs, max, min } = Math;

// ── chão e água
export const base = (m, c = K.calcada, o = {}) => { m.cor(o.borda || '#CDB48A', .75).laje(redondo(1, .8, .12, 0, 0, 4), .036, 0, .012); m.cor(c, o.r ?? .8); if (o.pad) m.pad(o.pad); m.laje(redondo(.965, .765, .105, 0, 0, 4), .016, .034, .006); return .05 };
export const mancha = (x, z, rx, rz, n = 22, w = .07, f = 0) => Array.from({ length: n }, (_, k) => { const a = k / n * TAU, r = 1 + w * sin(a * 3 + f) + w * .6 * sin(a * 2 + f * 2.3); return [x + cos(a) * rx * r, z + sin(a) * rz * r] });
export const lago = (m, p, y, c = K.agua) => m.cor(c, .06, .05).laje(p, .008, y, .003);
// ── superfície paramétrica fechada em volta, com normais suaves: P(u, a) -> [x,y,z], u de baixo para cima
export const casca = (m, nu, nv, P, cor) => {
  if (Massa.leve) { nu = max(3, nu >> 1); nv = max(8, nv >> 1) } const v0 = m.nv, i0 = m.i.length, e = 1e-3, D = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, a = j / nv * TAU, p = P(u, a), U = D(P(min(1, u + e), a), P(max(0, u - e), a)), A = D(P(u, a + e), P(u, a - e)); let n = [U[1] * A[2] - U[2] * A[1], U[2] * A[0] - U[0] * A[2], U[0] * A[1] - U[1] * A[0]]; const l = Math.hypot(...n); n = l < 1e-10 ? [0, u > .5 ? 1 : -1, 0] : n.map(q => q / l); if (cor) { const c = cor(p, n, u, a), L = c.isColor ? c : lin(c); m.C = [L.r, L.g, L.b] } m.vert(...p, ...n) }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const A = v0 + i * (nv + 1) + j, B = A + 1, C = A + nv + 1, E = C + 1; m.i.push(A, C, E, A, E, B) } return m._fim(v0, i0)
};
// ── morro: perfil [[raio,altura],...] do pé ao topo, amolecido, com ondulação e inclinação
export const monte = (m, x, y, z, perf, { sx = 1, sz = 1, ond = .06, f = 0, inc = [0, 0], nu = 12, nv = 22, mata = K.folha, mata2 = K.folha2, rocha = null, corte = .5 } = {}) => {
  const n = perf.length - 1, S = u => { const t = u * n, i = min(n - 1, Math.floor(t)), k = t - i, g = j => perf[max(0, min(n, j))], c = q => { const a = g(i - 1)[q], b = g(i)[q], d = g(i + 1)[q], e = g(i + 2)[q]; return .5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k) }; return [max(0, c(0)), c(1)] };
  const A = lin(mata), B = lin(mata2), R = lin(rocha || K.rocha), C = new THREE.Color(); m.cor(mata, .88);
  return casca(m, nu, nv, (u, a) => { const [r, h] = S(u), q = r * (1 + ond * sin(a * 3 + f + h * 4) + ond * .6 * sin(a * 5 + f * 2)); return [x + cos(a) * q * sx + inc[0] * h, y + h, z + sin(a) * q * sz + inc[1] * h] }, (p, q, u, a) => { C.copy(A).lerp(B, .5 + .5 * sin(a * 4 + p[1] * 14)); if (rocha && q[1] < corte + .16 * sin(a * 3 + f) && u > .22) C.copy(R).lerp(A, .12 + .12 * sin(a * 7)); return C })
};
// ── plantas gordinhas
export const arv = (m, x, y, z, s = 1, c = K.folha, c2 = K.folha2) => { m.cor(K.tronco, .85).cil(.02 * s, .014 * s, .09 * s, x, y, z, 6); m.cor(c, .85).bola(.075 * s, x, y + .14 * s, z, .92, 10); m.cor(c2, .85).bola(.052 * s, x + .035 * s, y + .19 * s, z + .025 * s, .95, 8); return m };
export const moita = (m, x, y, z, s = 1, c = K.folha) => m.cor(c, .88).bola(.045 * s, x, y + .02 * s, z, .8, 8);
export const palma = (m, x, y, z, s = 1, inc = .05) => { m.cor('#B07A46', .8); m.barra([x, y, z], [x + inc * .4 * s, y + .14 * s, z], .016 * s, 6, .012 * s); m.barra([x + inc * .4 * s, y + .14 * s, z], [x + inc * s, y + .28 * s, z], .012 * s, 6, .01 * s); const X = x + inc * s, Y = y + .28 * s; for (let k = 0; k < 7; k++) m.em(X, Y, z, k * TAU / 7 + .3, () => { m.cor(k % 2 ? K.folha : K.folha2, .75).em(0, -.004 * s, .062 * s, 0, () => m.bola(.075 * s, 0, 0, 0, 1, 6), [.36, .16, 1], .42) }); return m };
// araucária: tronco reto e copa em taça, plana em cima
export const arauc = (m, x, y, z, s = 1) => {
  m.cor('#7A4A2E', .85).cil(.026 * s, .015 * s, .47 * s, x, y, z, 7); const and = (h, r, n, t, g) => { for (let k = 0; k < n; k++) { const a = k / n * TAU + g, c = cos(a), q = sin(a); m.cor('#7A4A2E', .85).barra([x, y + (h - .06) * s, z], [x + c * r * s, y + h * s, z + q * r * s], .008 * s, 4); m.cor(k % 2 ? K.pinho : '#2F9152', .85).bola(.05 * t * s, x + c * r * s, y + (h + .016) * s, z + q * r * s, .62, 8) } };
  and(.33, .1, 5, .8, .5); and(.45, .155, 8, 1.05, 0); m.cor('#2F9152', .85).bola(.075 * s, x, y + .475 * s, z, .5, 9); return m
};
// ── gente de brinquedo, animais
export const pessoa = (m, x, y, z, c = K.vermelho, s = 1) => { const p = ['#8A5A3A', '#C98F62', '#5C3A26', '#E8B98E'][m.rnd() * 4 | 0]; m.cor(c, .6).torno([[.016 * s, 0], [.013 * s, .035 * s], [0, .042 * s]], 7, x, y, z); return m.cor(p, .6).bola(.0135 * s, x, y + .051 * s, z, 1, 7) };
export const capivara = (m, s = 1, nada = false) => m.em(0, 0, 0, 0, () => { // de lado, focinho em +x
  const p = '#B8763C', d = '#8E5428'; m.cor(p, .85).em(0, .075, 0, 0, () => m.bola(.062, 0, 0, 0, 1, 12), [1.5, 1, 1.05]); m.em(.105, .118, 0, 0, () => { m.caixa(.105, .07, .07, 0, -.035, 0, .024); m.cor(d, .8).caixa(.03, .05, .06, .046, -.034, 0, .014); m.cor('#241812', .3); for (const q of [-1, 1]) { m.bola(.0085, .006, .014, q * .035, 1, 6); m.bola(.006, .06, .004, q * .014, 1, 5) } m.cor(d, .8); for (const q of [-1, 1]) m.bola(.014, -.036, .038, q * .024, 1, 6) }, 1, 0, -.06); if (!nada) { m.cor(d, .85); for (const a of [-1, 1]) for (const b of [-1, 1]) m.cil(.017, .015, .045, a * .055, 0, b * .036, 6) }
}, s);
// ── peças de arquitetura
export const jan = (m, w, h, x, y, z, o = {}) => {
  const { arco = 0, c = K.branco, v = K.vidro, e = .012, b = 1 } = o; if (arco) { const P = (r, k) => { const p = [[-r, -k], [r, -k]]; for (let i = 0; i <= 6; i++) p.push([cos(i / 6 * PI) * r, h - w / 2 + sin(i / 6 * PI) * r]); return p }; if (e) m.cor(c, .6).prisma(P(w / 2 + e, e), .016, x, y, z + .004); m.cor(v, .15, .15, b).prisma(P(w / 2, 0), .006, x, y, z + .0105) }
  else { if (e) m.cor(c, .6).caixa(w + e * 2, h + e * 2, .014, x, y - e, z + .004, 0); m.cor(v, .15, .15, b).quad([x - w / 2, y, z + .0125], [x + w / 2, y, z + .0125], [x + w / 2, y + h, z + .0125], [x - w / 2, y + h, z + .0125]) } return m
};
export const lados = (m, w, d, x, y, z, fn) => { for (let f = 0; f < 4; f++) m.em(x, y, z, f * PI / 2, () => fn(f, f % 2 ? d : w, (f % 2 ? w : d) / 2)); return m };
export const perfilCupula = (r, h, n = 6, t = 0) => Array.from({ length: n + 1 }, (_, k) => { const a = k / n * PI / 2; return [k === n ? t : max(t, cos(a) * r), sin(a) * h] });
export const cupula = (m, r, h, x, y, z, seg = 18, n = 6) => m.torno(perfilCupula(r, h, n), seg, x, y, z);
// cúpula de vidro em gomos, cada um com a sua luz, e costelas
export const estufa = (m, perf, seg, x, y, z, { v = '#8FE0E6', c = K.branco, r = .009, aro = [], e = 1, m2 = .15 } = {}) => {
  for (let k = 0; k < seg; k++) { m.cor(v, .1, m2, e).torno(perf, 1, x, y, z, TAU / seg, k / seg * TAU); const a = k / seg * TAU, P = q => [x + cos(a) * q[0], y + q[1], z + sin(a) * q[0]]; m.cor(c, .45); for (let j = 0; j < perf.length - 1; j++) m.barra(P(perf[j]), P(perf[j + 1]), r, 4) }
  m.cor(c, .45); for (const j of aro) { const q = perf[j]; m.torno([[q[0] - .002, -r], [q[0] + r, -r], [q[0] + r, r], [q[0] - .002, r]], seg, x, y + q[1], z) } return m
};
export const ponta = (m, r, h, x, y, z, seg = 4) => m.torno([[r, 0], [0, h]], seg, x, y, z, TAU, seg === 4 ? PI / 4 : 0);
export const escada = (m, w, n, x, y, z, dh, dp) => { for (let k = 0; k < n; k++) m.caixa(w, dh * (n - k), dp, x, y, z + k * dp, .004); return m };
export const poste = (m, x, y, z, h = .24) => { m.cor(K.ferro, .5, .3).cil(.009, .007, h, x, y, z, 6); m.caixa(.09, .009, .009, x, y + h - .02, z, 0); m.cor(K.luz, .4, 0, 3.2); for (const s of [-1, 1]) m.bola(.02, x + s * .043, y + h + .004, z, 1, 8); return m };
export const guardaSol = (m, x, y, z, c, s = 1, c2 = K.branco) => { m.cor(K.branco, .5).cil(.005 * s, .005 * s, .11 * s, x, y, z, 5); for (let k = 0; k < 8; k++) m.cor(k % 2 ? c2 : c, .65).torno([[.088 * s, .1 * s], [.05 * s, .132 * s], [0, .145 * s]], 1, x, y, z, TAU / 8, k / 8 * TAU); return m };
// mostrador virado para +z; ponteiro das horas fixo, o dos minutos vira peça móvel
export const relogio = (m, r, x, y, z, borda = K.ouro) => m.em(x, y, z, 0, () => { m.cor(borda, .4, .4).torno([[0, -.004], [r * 1.2, -.004], [r * 1.2, .01], [r, .016]], 20); m.cor('#FFF6DC', .5, 0, 1.75).torno([[r, .011], [0, .012]], 20); m.cor('#2A2230', .6); for (let k = 0; k < 4; k++) m.em(0, .012, 0, k * PI / 2, () => m.caixa(r * .13, .003, r * .2, 0, 0, r * .8, 0)) }, 1, PI / 2);
export const ponteiro = (m, L, w) => m.cor('#2A2230', .6).caixa(w, L, .004, 0, -w / 2, 0, 0);
// carrinho sem marca, comprimento em x
export const auto = (m, x, y, z, ry, c, s = 1) => m.em(x, y, z, ry, () => { m.cor(c, .3, .05).caixa(.1, .028, .052, 0, .01, 0, .01); m.cor('#234', .15, .2).caixa(.052, .022, .046, -.006, .036, 0, .009); m.cor('#1D1D20', .8); for (const a of [-1, 1]) m.caixa(.02, .02, .056, a * .03, 0, 0, .006) }, s);
// bonde aberto, comprimento em x
export const bonde = (m, s = 1, c = K.amarelo) => m.em(0, 0, 0, 0, () => {
  m.cor('#33302E', .7); for (const a of [-1, 1]) for (const b of [-1, 1]) m.em(a * .085, .022, b * .05, 0, () => m.cil(.022, .022, .014, 0, -.007, 0, 9), 1, PI / 2); m.cor(c, .35).caixa(.32, .06, .125, 0, .03, 0, .014); m.cor(K.azul, .4).caixa(.324, .014, .129, 0, .05, 0, .004); for (const a of [-1, 1]) { m.cor(c, .35).caixa(.03, .115, .12, a * .14, .08, 0, .008); m.em(a * .1555, .115, 0, a * PI / 2, () => jan(m, .085, .055, 0, 0, 0, { e: 0 })); m.cor(K.luz, .4, 0, 3).bola(.015, a * .162, .078, 0, 1, 7) } m.cor('#8A5530', .7); for (let k = 0; k < 4; k++) m.caixa(.012, .06, .1, -.09 + k * .06, .085, 0, .003); m.cor(K.branco, .5); for (let k = 0; k < 4; k++) for (const b of [-1, 1]) m.caixa(.009, .105, .009, -.09 + k * .06, .088, b * .054, 0);
  const p = []; for (let k = 0; k <= 8; k++) p.push([cos(k / 8 * PI) * .08, sin(k / 8 * PI) * .034]); m.em(0, .19, 0, PI / 2, () => { m.cor(K.branco, .5).prisma([[-.082, -.012], [.082, -.012], [.082, .003], [-.082, .003]], .345); m.cor('#FFB400', .4).prisma(p, .335) }); m.cor(K.ferro, .5, .4).barra([0, .222, 0], [-.05, .275, 0], .005, 4)
}, s);
export { Massa, PI, TAU, PAD, redondo, mix, lin, THREE };

const TODOS = { ...CWB, ...SP, ...RIO }, cache = new Map(); let matPecas = null; const material = () => matPecas ||= cidade();
export const IDS = ['flores', 'largo', 'barigui', 'opera', 'mon', 'botanico', 'tubo', 'mercadao', 'se', 'municipal', 'ibirapuera', 'estaiada', 'masp', 'luz', 'selaron', 'lapa', 'amanha', 'ipanema', 'maracana', 'copacabana', 'santateresa', 'central', 'lagoa', 'paodeacucar', 'cristo'];
export function criaPonto(id) {
  const ch = id + (Massa.leve ? 'L' : ''); if (cache.has(ch)) return cache.get(ch); if (!TODOS[id]) throw new Error('ponto desconhecido: ' + id);
  const m = new Massa(IDS.indexOf(id) + 21), pecas = []; TODOS[id](m, (fn, mexe) => { const p = new Massa(5); fn(p); pecas.push({ geo: p.pronta(), mexe, tris: p.tris }) });
  const r = { geo: m.pronta(), tris: m.tris + pecas.reduce((s, p) => s + p.tris, 0) };
  if (pecas.length) r.anima = (g, t, noite = 0) => { let l = g.userData.pecasPonto; if (!l || l.de !== r) { l?.forEach(o => g.remove(o)); l = pecas.map(p => { const o = new THREE.Mesh(p.geo, material()); o.castShadow = o.receiveShadow = true; g.add(o); return o }); l.de = r; g.userData.pecasPonto = l } pecas.forEach((p, k) => p.mexe(l[k], t, noite)) };
  cache.set(ch, r); return r
}
