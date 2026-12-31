// O corpo comum da Trupe: juntas, grupos de forma com peso de osso, avental, lenço e ferramentas de mão.
// Medidas em metros, pés em y = 0, olhando para +z. Lado E = +x (esquerda do boneco), D = -x.
import { el, elr, gel, cap, cai, su, sx, cano, hex, mx, sv, tor } from './escultor.js';
const { abs, sin, cos, max, min, hypot, atan2, exp, sqrt, PI } = Math;
export const O = { quadril: 0, tronco: 1, cabeca: 2, ombroE: 3, cotoE: 4, maoE: 5, ombroD: 6, cotoD: 7, maoD: 8, coxaE: 9, joelhoE: 10, peE: 11, coxaD: 12, joelhoD: 13, peD: 14, rabo1: 15, rabo2: 16, rabo3: 17, orelhaE: 18, orelhaD: 19, chapeu: 20, saia: 21, queixo: 22, asaE: 23, asaD: 24, faca: 25, pilao: 26, esponja: 27 };
export const PAI = [-1, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 10, 0, 12, 13, 0, 15, 16, 2, 2, 2, 0, 2, 1, 1, 8, 8, 8];
// direções do braço em descanso: u = para onde vai o braço, n = palma, polegar em +z
export const BU = [.87, -.493, 0], BN = [-.493, -.87, 0];
export const BASE = { q: .30, t: .47, n: .650, om: [.150, .548], px: .100, pr: .084, pr2: .070, pz: .05, br: .060, br2: .053, bl: [.140, .126], mao: 1.30, barriga: [.205, .165, .185], peito: [.160, .15, .148], pe: [.076, .054, .115], fmao: 'mao' };

export function corpo(o) {
  const p = { ...BASE, ...o }, { q, t, n, om, bl } = p, cot = [om[0] + BU[0] * bl[0], om[1] + BU[1] * bl[0], 0], pul = [cot[0] + BU[0] * bl[1], cot[1] + BU[1] * bl[1], 0], joe = [p.px + .006, q * .5 + .02, .012], tor_ = [p.px + .012, .062, -.005];
  const E = a => a, D = a => [-a[0], a[1], a[2]], J = []; const poe = (k, v) => { J[k] = v };
  poe(O.quadril, [0, q, 0]); poe(O.tronco, [0, t - .06, 0]); poe(O.cabeca, [0, n, 0]);
  for (const [s, f] of [['E', E], ['D', D]]) { poe(O['ombro' + s], f([om[0], om[1], 0])); poe(O['coto' + s], f(cot)); poe(O['mao' + s], f(pul)); poe(O['coxa' + s], f([p.px, q, 0])); poe(O['joelho' + s], f(joe)); poe(O['pe' + s], f(tor_)) }
  const r3 = p.rabo || [[0, q + .02, -.16], [0, q + .02, -.26], [0, q + .02, -.36]]; for (let k = 0; k < 3; k++) poe(O.rabo1 + k, r3[k]);
  const ore = p.orelha || [.2, 1.1, 0]; poe(O.orelhaE, ore); poe(O.orelhaD, D(ore)); poe(O.chapeu, p.chapeu || [0, 1.1, 0]); poe(O.saia, [0, q + .10, 0]); poe(O.queixo, p.queixo || [0, n + .1, .1]); const asa = p.asa || [.12, .5, -.14]; poe(O.asaE, asa); poe(O.asaD, D(asa)); for (const k of [O.faca, O.pilao, O.esponja]) poe(k, [-pul[0] - BU[0] * .05 * p.mao, pul[1] + BU[1] * .05 * p.mao, 0]);

  // ---- formas
  const ba = p.barriga, pe = p.peito, tronco = p.tronco || ((x, y, z) => su(el(x, y, z, 0, q + .055, 0, ba[0], ba[1], ba[2]), el(x, y, z, 0, t + .055, 0, pe[0], pe[1], pe[2]), .11));
  const pb = p.pe, pes = (x, y, z) => { let d = el(x, y, z, tor_[0] + .008, pb[1] * .92, p.pz, pb[0], pb[1], pb[2]); if (p.dedos) for (const k of [-.040, 0, .040]) d = su(d, el(x, y, z, tor_[0] + .008 + k, .036, p.pz + pb[2] * .80 - abs(k) * .3, .025, .031, .040), .012); return max(d, .002 - y) };
  const perna = (X, y, z) => { const x = abs(X), l = hypot(x - p.px, max(0, y - q)) ; if (y > q + .16) return y - q - .02; return su(cap(x, y, z, p.px, q - .01, 0, tor_[0], .075, 0, p.pr, p.pr2), pes(x, y, z), .035) };
  const mk = p.mao, mao = p.formaMao || ((x, y, z) => { // luva de desenho: palma, três dedos gordos e polegar
    const X = x - pul[0], Y = y - pul[1], a = (X * BU[0] + Y * BU[1]) / mk, b = (X * BN[0] + Y * BN[1]) / mk, c = z / mk, l = hypot(a - .06, b, c); if (l > .22) return (l - .13) * mk;
    let d = el(a, b, c, .046, .002, 0, .056, .038, .052);
    if (p.fmao === 'luva') { d = su(d, el(a, b, c, .098, .012, -.004, .058, .040, .056), .03); d = su(d, cap(a, b, c, .035, .012, .040, .082, .026, .078, .026, .024), .02) }
    else { for (const k of [-1, 0, 1]) d = su(d, cap(a, b, c, .078, .004, k * .036, .122 - abs(k) * .010, .024, k * .043, .0215, .0195), .008); d = su(d, cap(a, b, c, .030, .012, .038, .070, .028, .070, .022, .0205), .014) } return d * mk });
  const bracoL = (X, y, z) => { const x = abs(X), l = hypot(x - cot[0], y - cot[1], z) - bl[0] - .16; if (l > .1) return l; return su(su(cap(x, y, z, om[0], om[1], 0, cot[0], cot[1], 0, p.br, p.br * .96), cap(x, y, z, cot[0], cot[1], 0, pul[0], pul[1], 0, p.br * .96, p.br2), .02), mao(x, y, z), .018) };
  const G = [
    { d: tronco, k: 0, w: (x, y, z, W, s) => { const a = sv(q + .04, t + .07, y); W[O.quadril] += s * (1 - a); W[O.tronco] += s * a } },
    { d: perna, k: .045, w: (x, y, z, W, s) => { const e = sv(-.03, .03, x), a = sv(joe[1] + .05, joe[1] - .05, y), b = sv(.085, .055, y) , c = sv(q - .01, q + .07, y); for (const [l, f] of [['E', e], ['D', 1 - e]]) { const w = s * f; W[O.quadril] += w * c; W[O['coxa' + l]] += w * (1 - c) * (1 - a); W[O['joelho' + l]] += w * (1 - c) * a * (1 - b); W[O['pe' + l]] += w * (1 - c) * a * b } } },
    { d: bracoL, k: .032, kw: .013, w: (x, y, z, W, s) => { const l = x > 0 ? 'E' : 'D', a = (abs(x) - om[0]) * BU[0] + (y - om[1]) * BU[1], f = sv(bl[0] - .045, bl[0] + .045, a), m = sv(bl[0] + bl[1] - .02, bl[0] + bl[1] + .025, a), c = sv(.02, -.04, a); W[O.tronco] += s * c; W[O['ombro' + l]] += s * (1 - c) * (1 - f); W[O['coto' + l]] += s * f * (1 - m); W[O['mao' + l]] += s * m } },
    ...(p.semPescoco ? [] : [{ d: (x, y, z) => cap(x, y, z, 0, n - .08, -.005, 0, n + .10, .0, p.nuca || .092, p.nuca || .092), k: .05, w: (x, y, z, W, s) => { const a = sv(n - .05, n + .08, y); W[O.tronco] += s * (1 - a); W[O.cabeca] += s * a } }]), ...(p.grupos || [])];
  const forma = (x, y, z) => { let d = tronco(x, y, z); for (let k = 1; k < G.length; k++) { const e = G[k].d(x, y, z); d = G[k].duro ? min(d, e) : su(d, e, G[k].k) } return d };
  const ds = new Float32Array(24), pesaDe = L => (x, y, z, W) => { let m = 9; L.forEach((g, i) => { ds[i] = g.d(x, y, z); m = min(m, ds[i]) }); L.forEach((g, i) => { const s = exp(-(ds[i] - m) / (g.kw || .022)); if (s > .004) g.w(x, y, z, W, s) }) };
  return { p, J, G, larg: pul[0] + .20 * p.mao, tronco, perna, braco: bracoL, mao, pul, cot, forma, pesa: pesaDe(G), pesaTronco: pesaDe(G.slice(0, 1)), pesaBaixo: pesaDe(G.slice(0, 2)), q, t, n };
}
export const so = k => (x, y, z, W) => { W[k] = 1 };
export const osso = k => (x, y, z, W, s) => { W[k] += s };
// grupo de rabo: um cano com três ossos ao longo
export const rabo = (c, k = .04, a = .30, b = .62) => ({ d: c, k, w: (x, y, z, W, s) => { const t = c.t(x, y, z), i = sv(a - .1, a + .1, t), j = sv(b - .1, b + .1, t), h = sv(.10, .0, t); W[O.quadril] += s * h; W[O.rabo1] += s * (1 - h) * (1 - i); W[O.rabo2] += s * i * (1 - j); W[O.rabo3] += s * i * j } });
export const LADO = (e, d) => (x, y, z, W, s) => { W[x > 0 ? e : d] += s };

// ---- avental: casca do próprio corpo, então acompanha a pele sem atravessar
export function avental(c, o = {}) {
  const { q, p } = c, w = { alto: .625, bx: .108, barra: q - .150, volta: 2.0, cinta: q + .150, folga: .019, bolso: 1, cor2: '#FFF3D6', laco: 1, peito: 1, ...o }, C2 = hex(w.cor2), BR = [1, 1, 1], ESC = [.62, .62, .62];
  const casco = (x, y, z) => su(su(c.tronco(x, y, z), el(x, y, z, 0, q - .015, .012, p.barriga[0] + .004, .185, p.barriga[2] + .012), .05), cap(abs(x), y, z, p.px, q - .02, 0, p.px + .01, .12, .0, p.pr * .95, p.pr2), .10);
  const pano = (X, y, z) => { const x = abs(X), a = atan2(x, z) * .2; let s = max(a - w.volta * .2 - (y - q) * .10, y - w.cinta, w.barra + .012 * cos(atan2(X, z) * 7) - y); if (!w.peito) return s; const b = hypot(max(0, x - w.bx + .03 + (y - w.cinta) * .20), max(0, abs(y - (w.alto + w.cinta) / 2) - (w.alto - w.cinta) / 2 + .03)) - .03; return su(s, max(b, -z), .07) };
  const cinta = (x, y, z) => abs(y - w.cinta + z * .06) - .021, alca = (x, y, z) => w.peito ? max(abs(abs(x) - w.bx + .036 + (z < 0 ? (w.alto - y) * -.10 : 0)) - .0165, w.cinta - y) : 9;
  const bol = (x, y, z) => z > 0 && w.bolso ? hypot(max(0, abs(x) - .052), max(0, abs(y - q + .012) - .030)) - .020 : 9;
  const lz = -(p.barriga[2] * .93 + .030), laco = (X, y, z) => { if (!w.laco || z > -.05) return 9; const x = abs(X), Y = y - w.cinta; let d = elr(x, Y, z, .070, .020, lz, .066, .042, .026, 0, .30); d = max(d, -elr(x, Y, z, .078, .022, lz - .012, .036, .020, .03, 0, .30)); d = min(d, el(x, Y, z, 0, 0, lz - .010, .028, .028, .026)); return su(d, cap(x, Y, z, .012, -.015, lz - .002, .060, -.130, lz - .024, .014, .024), .01) };
  const casca = (x, y, z) => { const b = bol(x, y, z); return sx(casco(x, y, z) - w.folga - (b < 0 ? .010 * sv(0, -.008, b) : 0), min(pano(x, y, z), cinta(x, y, z), alca(x, y, z)), .012) };
  const f = (x, y, z) => min(casca(x, y, z), laco(x, y, z)), r = p.barriga[0] + .06;
  return {
    nome: 'avental', f, caixa: [-r, .08, lz - .07, r, w.alto + .06, p.barriga[2] + .07], h: 1.0, fr: .86,
    pesa: (x, y, z, W) => { c.pesaBaixo(x, y, z, W); let s = 0; for (const k of [O.coxaE, O.coxaD, O.joelhoE, O.joelhoD, O.peE, O.peD]) { s += W[k]; W[k] = 0 } const e = sv(-.12, .12, x), b = sv(q + .08, q - .14, y); W[O.quadril] += s; const t = W[O.quadril] * b; W[O.quadril] -= t; W[O.saia] += t * .62; W[O.coxaE] += t * .38 * e; W[O.coxaD] += t * .38 * (1 - e) },
    pinta: (x, y, z, a, b, n, T) => { T.p = w.padrao || 4; T.r = .82; T.k = 1; T.c = BR; if (laco(x, y, z) < casca(x, y, z)) { T.c = [.92, .92, .92]; return } T.d = C2; const bo = bol(x, y, z); const pn = pano(x, y, z), e = .004, gr = hypot(pano(x + e, y, z) - pano(x - e, y, z), pano(x, y + e, z) - pano(x, y - e, z), pano(x, y, z + e) - pano(x, y, z - e)) / (2 * e), q1 = pn / max(.35, gr); T.f = max(min(q1 + .0145, .0145 - q1 * 3), z > .0 && w.bolso ? min(.012 - abs(y - q - .008), .068 - abs(x)) : -1) }
  };
}
// ---- lenço de pescoço, com nó na frente ou atrás
export function lenco(c, o = {}) {
  const w = { y: c.n + .012, R: .118, r: .052, no: 1, inc: .10, cor: [1, 1, 1], k: 1, z: 0, ponta: .13, p: 8, bico: 0, ...o };
  const f = (X, y, z) => { const Y = y + (z - w.z) * w.inc * w.no; let d = (hypot(hypot(X, z - w.z) - w.R, (Y - w.y) * .92) - w.r * (1 + .10 * sin(atan2(X, z) * 9 + y * 50))) * .93; const s = w.no, zf = w.z + s * (w.R + w.r * .75); if (w.bico) { const q = c.tronco(X, y, z) - .034, a = max(abs(X) * .80 + (w.y - .02 - y) - w.bico, y - w.y); d = su(d, sx(max(q, -s * z), a, .02), .02) } if (w.ponta) { d = su(d, el(X, Y, z, 0, w.y - .012, zf, .032, .034, .030), .008); const x = abs(X); d = su(d, cap(x, y, z, .012, w.y - .03 + s * .0, zf + s * .004, .048, w.y - w.ponta, zf + s * .016, .015, .030), .008) } return d };
  const L = w.R + w.r + .06; return { nome: 'lenco', f, caixa: [-L, w.y - (w.bico || 0) - .16, -L + w.z - .05, L, w.y + .09, L + w.z + .05], h: .95, fr: .75, pesa: (x, y, z, W) => { const a = sv(w.y - .06, w.y + .05, y); W[O.tronco] = 1 - a * .45; W[O.cabeca] = a * .45 }, pinta: (x, y, z, a, b, n, T) => { T.p = w.p; T.r = .8; T.k = w.k; T.c = w.cor } }
}
// ---- ferramentas: ficam na mão direita e crescem quando se usa
export function ferramentas(c) {
  const H = c.J[O.faca], m = c.p.mao, ac = hex('#DCE6EE'), cabo = hex('#8A4B26'), mad = hex('#C98A4E'), mad2 = hex('#8F5A2E'), esp = hex('#FFD23E'), verde = hex('#3FAE62');
  const loc = (x, y, z) => { const X = -(x - H[0]), Y = y - H[1]; return [X * BU[0] + Y * BU[1], X * BN[0] + Y * BN[1], z] };
  const ca = (r, z0, z1) => { const e = [H[0] - BU[0] * r, H[1] + BU[1] * r], i = [H[0], H[1]]; return [min(e[0], i[0]) - .10, min(e[1], i[1]) - .10, z0, max(e[0], i[0]) + .10, max(e[1], i[1]) + .10, z1] };
  const lam = (a, b, z) => { const s = max(.055 - a, a - .275, -.072 + max(0, a - .19) * .62 - z, z - .018); return sx(s, abs(b - .012) - .0085, .006) }, fk = (x, y, z) => { const [a, b, q] = loc(x, y, z); return min(lam(a, b, q), cai(a, b, q, .010, .012, 0, .062, .015, .020, .012)) };
  const pl = (x, y, z) => { const [a, b, q] = loc(x, y, z); return su(cap(a, b, q, .012, .022, .10, .012, .022, -.20, .020, .022), cap(a, b, q, .012, .022, -.20, .012, .022, -.27, .040, .046), .03) };
  const es = (x, y, z) => { const [a, b, q] = loc(x, y, z); return cai(a, b, q, .050, .062, 0, .088, .030, .064, .016) };
  return [
    { nome: 'esponja', f: es, caixa: ca(.10, -.09, .09), h: .85, fr: .6, pesa: so(O.esponja), pinta: (x, y, z, a, b, n, T) => { const v = loc(x, y, z)[1]; T.c = esp; T.d = verde; T.f = v - .070; T.r = .95; T.p = 12 } },
    { nome: 'faca', f: fk, caixa: ca(.24, -.09, .05), h: .60, fr: .7, pesa: so(O.faca), pinta: (x, y, z, a, b, n, T) => { const [u, v, q] = loc(x, y, z); if (lam(u, v, q) < .001) { T.c = ac; T.r = .22; T.m = .85 } else { T.c = cabo; T.r = .5 } } },
    { nome: 'pilao', f: pl, caixa: ca(.05, -.34, .15), h: .85, fr: .7, pesa: so(O.pilao), pinta: (x, y, z, a, b, n, T) => { T.c = mad; T.d = mad2; T.f = -.16 - z; T.r = .55; T.p = 10 } }];
}
// ---- pequenos auxiliares de forma
export const orelhaRedonda = (cx, cy, cz, r, e = .045, fundo = .62) => (X, y, z) => { const x = abs(X); return sx(el(x, y, z, cx, cy, cz, r, r, e), -el(x, y, z, cx, cy, cz + e * .95, r * fundo, r * fundo, e * .75), .014) };
export { el, elr, gel, cap, cai, su, sx, cano, hex, mx, sv, tor };