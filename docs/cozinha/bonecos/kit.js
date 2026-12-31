// Ferramentas de quem esculpe a trupe de vinil: medidas da cabeça, recortes de cor, roupa comum. Só matemática.
import { O, BU, BN, so, osso, rabo, LADO, el, elr, gel, cap, cai, su, sx, cano, hex, mx, sv } from './base.js';
const { abs, sin, cos, max, min, hypot, atan2, sqrt, PI, floor } = Math;
const ss = (a, b, k) => sx(a, -b, k), nz = v => { const l = hypot(...v) || 1; return v.map(q => q / l) }, cz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// cabeça desenhada em medida própria e levada para cima do pescoço
const E = 1.13, Y0 = .735, Y1 = .640, topo = f => (x, y, z) => f(x / E, (y - Y1) / E + Y0, z / E) * E, tp = p => [p[0] * E, (p[1] - Y0) * E + Y1, (p[2] ?? 0) * E], te = a => a.map(v => v * E);
// longe da forma basta a distância até uma bola: poupa a maior parte das contas
const perto = (f, c, R) => (X, y, z) => { const l = hypot(abs(X) - c[0], y - c[1], z - c[2]) - R; return l > .12 ? l : f(X, y, z) };
// bola em volta de um tubo: P pontos, R raios
const cerca = (P, R, k, n) => { const f = cano(P, R, k, n), c = [0, 1, 2].map(j => (min(...P.map(p => p[j])) + max(...P.map(p => p[j]))) / 2), l = max(...P.map((p, i) => hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) + R[i])) + .02; return (x, y, z) => { const d = hypot(x - c[0], y - c[1], z - c[2]) - l; return d > .09 ? d : f(x, y, z) } };
const gira = (o, rx, rz = 0) => { const C = cos(rx), S = sin(rx), K = cos(rz), Z = sin(rz); return (x, y, z) => { x -= o[0]; y -= o[1]; z -= o[2]; const Y = y * C + z * S, q = -y * S + z * C; return [x * K + Y * Z, -x * Z + Y * K, q] } };

// ---- recortes: {t tipo, c centro, r medidas, q giro, cor, rug, k: 1 = cor do jogador, m: espelha}
const quat = (n = [0, 0, 1], a = 0) => { n = nz(n); let u = abs(n[1]) > .95 ? [1, 0, 0] : nz(cz([0, 1, 0], n)), v = cz(n, u); if (a) { const c = cos(a), s = sin(a), U = u.map((q, i) => q * c + v[i] * s), V = v.map((q, i) => q * c - u[i] * s); u = U; v = V } const m = [u, v, n], t = m[0][0] + m[1][1] + m[2][2]; let q; const M = (r, c) => m[c][r];
  if (t > 0) { const s = sqrt(t + 1) * 2; q = [(M(2, 1) - M(1, 2)) / s, (M(0, 2) - M(2, 0)) / s, (M(1, 0) - M(0, 1)) / s, s / 4] } else if (M(0, 0) > M(1, 1) && M(0, 0) > M(2, 2)) { const s = sqrt(1 + M(0, 0) - M(1, 1) - M(2, 2)) * 2; q = [s / 4, (M(0, 1) + M(1, 0)) / s, (M(0, 2) + M(2, 0)) / s, (M(2, 1) - M(1, 2)) / s] } else if (M(1, 1) > M(2, 2)) { const s = sqrt(1 + M(1, 1) - M(0, 0) - M(2, 2)) * 2; q = [(M(0, 1) + M(1, 0)) / s, s / 4, (M(1, 2) + M(2, 1)) / s, (M(0, 2) - M(2, 0)) / s] } else { const s = sqrt(1 + M(2, 2) - M(0, 0) - M(1, 1)) * 2; q = [(M(0, 2) + M(2, 0)) / s, (M(1, 2) + M(2, 1)) / s, s / 4, (M(1, 0) - M(0, 1)) / s] } return q };
const rec = (t, c, r, cor, o = {}) => ({ t, c, r, cor: hex(cor), q: quat(o.n, o.a), rug: o.rug ?? -1, k: o.k || 0, m: o.m ? 1 : 0 });
const placa = (c, rx, ry, cor, o) => rec(0, c, [rx, ry, o?.fundo ?? .09], cor, o), bola = (c, r, cor, o) => rec(1, c, r, cor, o), lado = (c, n, lim, cor, o) => rec(2, c, [lim, 0, 0], cor, { ...o, n }), faixa = (c, n, lim, meia, cor, o) => rec(3, c, [lim, meia, 0], cor, { ...o, n }), listras = (c, n, lim, passo, meia, cor, o) => rec(4, c, [lim, passo, meia], cor, { ...o, n }), arco = (c, a, k, w, cor, o) => rec(5, c, [a, k, w], cor, o), roseta = (c, n, r, a, cor, o) => rec(6, c, [r, 0, .10], cor, { ...o, n, a });
const TOPO = r => ({ ...r, c: tp(r.c), r: r.t === 4 ? r.r : te(r.r) });
// ponto da superfície na direção d, com a normal: para assentar rosetas e botões
const acha = (f, o, d) => { d = nz(d); let p = [...o]; for (let i = 0; i < 90; i++) { const q = f(...p); if (q < .0005) break; p = p.map((v, k) => v + d[k] * q * .7) } return [p, normal(f, p, .006)] };
const normal = (f, p, e = .012) => { const [x, y, z] = p; return nz([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]) };

// peça de cor lisa
const peca = (nome, f, caixa, cor, o = {}) => ({ nome, f, caixa, h: 1, fr: 1, rug: .34, tinta: [], ...o, cor: hex(cor) });
const aoLongo = c => (x, y) => (abs(x) - c.p.om[0]) * BU[0] + (y - c.p.om[1]) * BU[1];
const pesaSaia = c => (x, y, z, W) => { c.pesaBaixo(x, y, z, W); const q = c.q; let s = 0; for (const k of [O.coxaE, O.coxaD, O.joelhoE, O.joelhoD, O.peE, O.peD]) { s += W[k]; W[k] = 0 } const e = sv(-.12, .12, x), b = sv(q + .08, q - .14, y); W[O.quadril] += s; const t = W[O.quadril] * b; W[O.quadril] -= t; W[O.saia] += t * .62; W[O.coxaE] += t * .38 * e; W[O.coxaD] += t * .38 * (1 - e) };
const luva = (c, a, cor, o) => { const p = [c.p.om[0] + BU[0] * a, c.p.om[1] + BU[1] * a, 0]; return lado(p, BU, .225, cor, { m: 1, ...o }) };
const PROP = { K: 1.13, B: .82, Lg: .80, W: 1.07, N: .60 };

const mx3 = (a, b, k) => a + (b - a) * k, normalDe = G => { const e = 1e-3, o = G(0, 0, 0)[1]; return nz([G(e, 0, 0)[1] - o, G(0, e, 0)[1] - o, G(0, 0, e)[1] - o]) };
// ---- roupa comum: tudo é casca do próprio corpo
const blusa = (c, folga, manga, barra, gola = .650) => { const al = aoLongo(c); return (x, y, z) => { let d = su(c.tronco(x, y, z), c.braco(x, y, z), .035) - folga; d = sx(d, (typeof barra === 'function' ? barra(x, y, z) : barra) - y, .013); d = sx(d, al(x, y) - manga, .013); return sx(d, y - gola, .012) } };
const rolo = (c, y0, r, inc = .06, R = .128) => (x, y, z) => hypot(hypot(x, z * 1.08) - R, y - y0 + inc * z) - r;
const punho = (c, a, meia, cor, o) => rec(7, [c.p.om[0] + BU[0] * a, c.p.om[1] + BU[1] * a, 0], [o?.raio || .094, meia, 0], cor, { m: 1, n: BU, ...o });
const saiote = c => (x, y, z) => su(c.tronco(x, y, z), el(x, y, z, 0, .21, .0, .226, .15, .200), .07) - .018;
export { ss, nz, cz, E, Y0, Y1, topo, tp, te, perto, cerca, gira, rec, placa, bola, lado, faixa, listras, arco, roseta, TOPO, acha, normal, peca, aoLongo, pesaSaia, luva, PROP, mx3, normalDe, blusa, rolo, punho, saiote };