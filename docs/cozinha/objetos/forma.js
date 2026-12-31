// Escultura por código: volumes gordinhos com cor, aspereza, metal e efeito por vértice. Tudo vira uma malha só.
import * as THREE from 'three';
export const PI = Math.PI, TAU = PI * 2;
const { sin, cos, abs, min, max, floor, hypot, sign, sqrt } = Math;
export const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, k) => a + (b - a) * k;
export const sv = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x) };
const SL = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, HX = new Map();
export const hex = h => { if (typeof h !== 'string') return h; let c = HX.get(h); if (!c) { const h6 = h; if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); HX.set(h6, c = [SL((n >> 16) / 255), SL((n >> 8 & 255) / 255), SL((n & 255) / 255)]) } return c };
export const mx = (a, b, k) => { a = hex(a); b = hex(b); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] };
export const vz = (c, k) => { c = hex(c); return [c[0] * k, c[1] * k, c[2] * k] };
export const sorteio = (s = 1) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
export const rui = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); x -= i; y -= j; z -= k; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); return mix(mix(mix(h3(i, j, k), h3(i + 1, j, k), x), mix(h3(i, j + 1, k), h3(i + 1, j + 1, k), x), y), mix(mix(h3(i, j, k + 1), h3(i + 1, j, k + 1), x), mix(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), x), y), z) };
// cor que varia em manchas entre duas
export const mancha = (a, b, f = 12, s = 0, lo = .35, hi = .65) => { a = hex(a); b = hex(b); return (x, y, z) => mx(a, b, sv(lo, hi, rui(x * f + s, y * f + s * 2, z * f))) };
// cor que muda com a altura
export const degrade = (a, b, y0, y1) => (x, y) => mx(a, b, sv(y0, y1, y));
// efeitos de superfície (ver tinta.js)
export const FX = { atlas: 1, madX: 2, madY: 3, madZ: 4, pintada: 5, esteira: 6, luz: 7, liquido: 8, barro: 9, po: 10, pano: 11, frito: 12, agua: 13, esmalte: 14 };

const m1 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), n3 = new THREE.Matrix3();
const compoe = (x, y, z, rx, ry, rz, s) => m1.compose(v1.set(x, y, z), q1.setFromEuler(e1.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? v2.set(s, s, s) : v2.set(...s));
const catm = (P, t) => { const n = P.length - 1, i = min(n - 1, floor(t * n)), k = t * n - i, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(n, i + 2)], r = [0, 0, 0]; for (let j = 0; j < 3; j++) r[j] = .5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k); return r };
export const roda = (r, n = 24, x = 0, z = 0, rz = r) => Array.from({ length: n }, (_, k) => [x + cos(k / n * TAU) * r, z + sin(k / n * TAU) * rz]);
export const retangulo = (w, d, r, n = 4) => { const o = []; for (let q = 0; q < 4; q++) for (let k = 0; k <= n; k++) { const a = (q + k / n) * PI / 2; o.push([(q === 0 || q === 3 ? 1 : -1) * (w / 2 - r) + cos(a) * r, (q < 2 ? 1 : -1) * (d / 2 - r) + sin(a) * r]) } return o };

export class Forma {
  static det = 1; // detalhe: 1 alta, .7 baixa
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.u = []; this.a = []; this.i = []; this.M = new THREE.Matrix4(); this.pilha = []; this.t('#ffffff') }
  // pincel: cor ('#', [r,g,b] linear ou função(x,y,z,nx,ny,nz,u,v)), aspereza e {me metal, fx efeito, w força do efeito}
  t(c, r = .6, o = {}) { this.T = { c: typeof c === 'string' ? hex(c) : c, r, me: o.me || 0, fx: o.fx || 0, w: o.w || 0 }; return this }
  em(x, y, z, fn, ry = 0, s = 1, rx = 0, rz = 0) { this.pilha.push(this.M.clone()); this.M.multiply(compoe(x, y, z, rx, ry, rz, s)); fn(this); this.M = this.pilha.pop(); return this }
  get nv() { return this.p.length / 3 }
  _fecha(P, I, o = {}, UV = null) {
    const N = P.length / 3, T = this.T;
    if (o.def) { const q = [0, 0, 0]; for (let k = 0; k < N; k++) { q[0] = P[k * 3]; q[1] = P[k * 3 + 1]; q[2] = P[k * 3 + 2]; o.def(q, UV ? UV[k * 2] : 0, UV ? UV[k * 2 + 1] : 0); P[k * 3] = q[0]; P[k * 3 + 1] = q[1]; P[k * 3 + 2] = q[2] } }
    // normais: soma das faces nos pontos que coincidem; o sinal do volume acerta o lado de fora
    let cx = 0, cy = 0, cz = 0; for (let k = 0; k < N; k++) { cx += P[k * 3]; cy += P[k * 3 + 1]; cz += P[k * 3 + 2] } cx /= N; cy /= N; cz /= N;
    const id = new Int32Array(N), H = new Map(); let g = 0; for (let k = 0; k < N; k++) { const h = ((Math.round(P[k * 3] * 2e4) + 65536) * 131072 + Math.round(P[k * 3 + 1] * 2e4) + 65536) * 131072 + Math.round(P[k * 3 + 2] * 2e4) + 65536; let j = H.get(h); if (j === undefined) H.set(h, j = g++); id[k] = j }
    const G = new Float64Array(g * 3); let vol = 0;
    for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, wx = P[c] - ax, wy = P[c + 1] - ay, wz = P[c + 2] - az, nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; vol += nx * (ax - cx) + ny * (ay - cy) + nz * (az - cz); for (const q of [I[k], I[k + 1], I[k + 2]]) { const j = id[q] * 3; G[j] += nx; G[j + 1] += ny; G[j + 2] += nz } }
    const s = (o.lado || (vol < 0 ? -1 : 1)), v0 = this.nv, L = compoe(o.x || 0, o.y || 0, o.z || 0, o.rx || 0, o.ry || 0, o.rz || 0, o.s ?? 1).premultiply(this.M), e = L.elements, f = n3.getNormalMatrix(L).elements, vira = (s < 0) !== (L.determinant() < 0), C = o.cor ? (typeof o.cor === 'string' ? hex(o.cor) : o.cor) : T.c, fn = typeof C === 'function', ao = o.ao, r = o.r ?? T.r, fx = o.fx ?? T.fx;
    for (let k = 0; k < N; k++) {
      const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], j = id[k] * 3, l = s / (hypot(G[j], G[j + 1], G[j + 2]) || 1), nx = G[j] * l, ny = G[j + 1] * l, nz = G[j + 2] * l, uu = UV ? UV[k * 2] : 0, vv = UV ? UV[k * 2 + 1] : 0;
      this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      const a = f[0] * nx + f[3] * ny + f[6] * nz, b = f[1] * nx + f[4] * ny + f[7] * nz, c = f[2] * nx + f[5] * ny + f[8] * nz, q = 1 / (hypot(a, b, c) || 1); this.n.push(a * q, b * q, c * q);
      const K = fn ? C(x, y, z, nx, ny, nz, uu, vv) : C, w = ao ? mix(ao[2], 1, sv(ao[0], ao[1], y)) : 1; this.c.push(K[0] * w, K[1] * w, K[2] * w); this.m.push(r, T.me, fx, T.w); if (o.uv) { const t = o.uv(uu, vv, x, y, z, nx, ny, nz); this.u.push(t[0], t[1]) } else this.u.push(uu, vv);
    }
    if (vira) for (let k = 0; k < I.length; k += 3) this.i.push(v0 + I[k], v0 + I[k + 2], v0 + I[k + 1]); else for (let k = 0; k < I.length; k++) this.i.push(v0 + I[k]);
    return this
  }
  _malha(nu, nv, volta = true) { const I = [], w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) } return I }
  // bola achatável; o.e > 2 deixa quadradona. Centro em (0,0,0)
  bola(a, b = a, c = a, o = {}) {
    const D = Forma.det, nu = max(5, Math.round((o.su || 20) * D)), nv = max(3, Math.round((o.sv || (o.su || 20) * .6) * D)), P = [], U = [], k = 2 / (o.e || 2), pw = v => k === 1 ? v : sign(v) * abs(v) ** k;
    for (let j = 0; j <= nv; j++) { const t = -PI / 2 + j / nv * PI, C = j === 0 || j === nv ? 0 : cos(t), S = sin(t); for (let i = 0; i <= nu; i++) { const g = i === nu ? 0 : i / nu * TAU; P.push(a * pw(C) * pw(cos(g)), b * pw(S), c * pw(C) * pw(sin(g))); U.push(i / nu, j / nv) } }
    return this._fecha(P, this._malha(nu, nv), o, U)
  }
  // caixa de cantos redondos, apoiada em y=0
  caixa(w, h, d, r = .03, o = {}) {
    const s = o.q || 3, P = [], U = [], I = []; r = min(r, w / 2, h / 2, d / 2); const n = 4 * (s + 1);
    for (const m of [-1, 1]) for (let j = 0; j <= s; j++) { const t = m < 0 ? -PI / 2 + j / s * PI / 2 : j / s * PI / 2; for (let q = 0; q < 4; q++) for (let k = 0; k <= s; k++) { const a = (q + k / s) * PI / 2, x = (q === 0 || q === 3 ? 1 : -1) * (w / 2 - r) + cos(t) * cos(a) * r, y = h / 2 + m * (h / 2 - r) + sin(t) * r, z = (q < 2 ? 1 : -1) * (d / 2 - r) + cos(t) * sin(a) * r; P.push(x, y, z); U.push(x / w + .5, y / h) } }
    const R = 2 * (s + 1); for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n) }
    for (const j of [0, R - 1]) { const a = j * n, b = a + s + 1, c = b + s + 1, d2 = c + s + 1; j ? I.push(a, c, b, a, d2, c) : I.push(a, b, c, a, c, d2) }
    return this._fecha(P, I, o, U)
  }
  // torno: perfil [[raio,y],...] fechado do eixo ao eixo; o.f arredonda as quinas
  torno(perf, seg = 28, o = {}) {
    seg = max(8, Math.round(seg * Forma.det)); let Q = perf; const f = o.f ?? .02;
    if (f > 0) { Q = [perf[0]]; for (let k = 1; k < perf.length - 1; k++) { const a = perf[k - 1], b = perf[k], c = perf[k + 1], la = hypot(a[0] - b[0], a[1] - b[1]), lc = hypot(c[0] - b[0], c[1] - b[1]), ff = min(b[2] ?? f, la * .48, lc * .48); if (ff < .001) { Q.push(b); continue } const A = [b[0] + (a[0] - b[0]) / la * ff, b[1] + (a[1] - b[1]) / la * ff], Z = [b[0] + (c[0] - b[0]) / lc * ff, b[1] + (c[1] - b[1]) / lc * ff], n = o.nf || 3; for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; Q.push([u * u * A[0] + 2 * u * t * b[0] + t * t * Z[0], u * u * A[1] + 2 * u * t * b[1] + t * t * Z[1]]) } } Q.push(perf[perf.length - 1]) }
    const P = [], U = [], L = Q.length - 1; for (let j = 0; j <= L; j++) for (let i = 0; i <= seg; i++) { const a = i === seg ? 0 : i / seg * TAU; P.push(cos(a) * Q[j][0], Q[j][1], sin(a) * Q[j][0]); U.push(i / seg, j / L) }
    return this._fecha(P, this._malha(seg, L), o, U)
  }
  // cano por uma curva, de pontas redondas; r pode ser função(t); o.ach achata a seção
  tubo(pts, r = .02, n = 14, rad = 8, o = {}) {
    n = max(2, Math.round(n * Forma.det)); rad = max(4, Math.round(rad * Forma.det)); const R = typeof r === 'function' ? r : () => r, C = [], P = [], U = [], ach = o.ach || 1, fe = o.fecha; const fpts = fe ? [...pts, pts[0]] : pts;
    if (fe) { const A = [0]; for (let k = 1; k < fpts.length; k++) A.push(A[k - 1] + hypot(fpts[k][0] - fpts[k - 1][0], fpts[k][1] - fpts[k - 1][1], fpts[k][2] - fpts[k - 1][2])); let j = 1; for (let k = 0; k <= n; k++) { const d = k / n * A[A.length - 1]; while (j < A.length - 1 && A[j] < d) j++; const w = lim((d - A[j - 1]) / (A[j] - A[j - 1] || 1)), a = fpts[j - 1], b = fpts[j]; C.push([mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)]) } } else for (let k = 0; k <= n; k++) C.push(catm(fpts, k / n)); if (fe) C[n] = C[0].slice();
    const tg = k => { const a = C[fe ? (k - 1 + n) % n : max(0, k - 1)], b = C[fe ? (k + 1) % n : min(n, k + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1; return d.map(v => v / l) }; const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let t0 = tg(0), up = o.cima || (abs(t0[1]) < .8 ? [0, 1, 0] : [1, 0, 0]); const an = (c, X, Y, q, u) => { for (let i = 0; i <= rad; i++) { const a = i === rad ? 0 : i / rad * TAU, x = cos(a) * q, y = sin(a) * q * ach; P.push(c[0] + X[0] * x + Y[0] * y, c[1] + X[1] * x + Y[1] * y, c[2] + X[2] * x + Y[2] * y); U.push(i / rad, u) } };
    let nl = 0; for (let k = 0; k <= n; k++) { const T = tg(fe && k === n ? 0 : k); let X = cr(up, T); const l = hypot(...X) || 1; X = X.map(v => v / l); const Y = cr(T, X); if (!o.cima) up = Y; const q = R(k / n), pt = !fe && !o.reta; if (k === 0 && !fe) { an(C[0].map((v, j) => v - (pt ? T[j] * q * ach : 0)), X, Y, 0, 0); nl++; if (pt) { an(C[0].map((v, j) => v - T[j] * q * ach * .7), X, Y, q * .7, 0); nl++ } } an(C[k], X, Y, q, k / n); nl++; if (k === n && !fe) { if (pt) { an(C[n].map((v, j) => v + T[j] * q * ach * .7), X, Y, q * .7, 1); nl++ } an(C[n].map((v, j) => v + (pt ? T[j] * q * ach : 0)), X, Y, 0, 1); nl++ } }
    return this._fecha(P, this._malha(rad, nl - 1), o, U)
  }
  // rótulo curvo colado num cilindro de raio r, centrado no ângulo a (0 = frente)
  faixa(reg, r, w, h, y, a = 0, o = {}) { return this.em(0, y, 0, () => this.cartaz(w, h, reg, { nx: 12, ...o, def: p => { const t = p[0] / r, R = r + (o.inc || 0) * p[1]; p[0] = sin(t) * R; p[2] = cos(t) * R } }), a) }
  // chapa: contorno [[x,z],...] com altura e beira redonda, apoiada em y=0. Cor recebe u = 1 na tampa, 0 na beira
  placa(poly, h, r = .02, o = {}) {
    const L = poly.length, s = o.q || 2; let ar = 0; for (let k = 0; k < L; k++) { const a = poly[k], b = poly[(k + 1) % L]; ar += a[0] * b[1] - b[0] * a[1] } if (ar < 0) poly = poly.slice().reverse(); r = min(r, h / 2);
    const nr = poly.map((p, k) => { const a = poly[(k + L - 1) % L], b = poly[(k + 1) % L]; let ux = p[1] - a[1], uz = a[0] - p[0], wx = b[1] - p[1], wz = p[0] - b[0]; const l1 = hypot(ux, uz) || 1, l2 = hypot(wx, wz) || 1; ux = ux / l1 + wx / l2; uz = uz / l1 + wz / l2; const l = hypot(ux, uz) || 1; return [ux / l, uz / l] }), P = [], U = [], I = []; let nl = 0;
    const an = (y, d, u) => { for (let k = 0; k < L; k++) { P.push(poly[k][0] - nr[k][0] * d, y, poly[k][1] - nr[k][1] * d); U.push(u, k / L) } nl++ };
    for (let j = 0; j <= s; j++) { const a = j / s * PI / 2; an(r * (1 - sin(a)), r * (1 - cos(a)), j / s ? 0 : 0) } for (let j = 0; j <= s; j++) { const a = j / s * PI / 2; an(h - r + r * sin(a), r * (1 - cos(a)), j / s) }
    for (let j = 0; j < nl - 1; j++) for (let i = 0; i < L; i++) { const a = j * L + i, b = j * L + (i + 1) % L; I.push(a, a + L, b, b, a + L, b + L) }
    if (o.aneis) { const c = o.cen || [0, 0], n = o.aneis, b = (nl - 1) * L; for (let j = 1; j <= n; j++) { const w = 1 - j / n; for (let k = 0; k < L; k++) { const q = (b + k) * 3; P.push(c[0] + (P[q] - c[0]) * w, h, c[1] + (P[q + 2] - c[1]) * w); U.push(1, k / L) } } for (let j = nl - 1; j < nl - 1 + n; j++) for (let i = 0; i < L; i++) { const a = j * L + i, e = j * L + (i + 1) % L; I.push(a, a + L, e, e, a + L, e + L) } }
    const pt = []; for (let k = 0; k < L; k++) pt.push(new THREE.Vector2(P[k * 3], P[k * 3 + 2])); const T = THREE.ShapeUtils.triangulateShape(pt, []), q = (nl - 1) * L; for (const t of T) { I.push(t[0], t[1], t[2]); if (!o.aneis) I.push(q + t[0], q + t[2], q + t[1]) }
    return this._fecha(P, I, o, U)
  }
  // pano ou folha: superfície f(u,v)->[x,y,z] com espessura e duas faces
  pano(nu, nv, f, esp = .008, o = {}) {
    nu = max(2, Math.round(nu * Forma.det)); nv = max(2, Math.round(nv * Forma.det)); const w = nu + 1, G = [], P = [], U = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) G.push(f(i / nu, j / nv));
    const g = (i, j) => G[lim(j, 0, nv) * w + lim(i, 0, nu)], N = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = g(i - 1, j), b = g(i + 1, j), c = g(i, j - 1), d = g(i, j + 1), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], x = d[0] - c[0], y = d[1] - c[1], z = d[2] - c[2], n = [uy * z - uz * y, uz * x - ux * z, ux * y - uy * x], l = hypot(...n) || 1; N.push(n.map(v => v / l)) }
    for (const s of [.5, -.5]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * w + i, e = esp * s * (i === 0 || i === nu || j === 0 || j === nv ? .5 : 1); P.push(G[k][0] + N[k][0] * e, G[k][1] + N[k][1] * e, G[k][2] + N[k][2] * e); U.push(i / nu, j / nv) }
    const I = [], B = w * (nv + 1); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); I.push(B + a, B + a + w, B + a + 1, B + a + 1, B + a + w, B + a + w + 1) }
    const bo = []; for (let i = 0; i < nu; i++) bo.push(i); for (let j = 0; j < nv; j++) bo.push(j * w + nu); for (let i = nu; i > 0; i--) bo.push(nv * w + i); for (let j = nv; j > 0; j--) bo.push(j * w); for (let k = 0; k < bo.length; k++) { const a = bo[k], b = bo[(k + 1) % bo.length]; I.push(a, a + B, b, b, a + B, b + B) }
    return this._fecha(P, I, { lado: 1, ...o }, U)
  }
  // retângulo solto virado para +z, com o desenho de uma região do atlas
  cartaz(w, h, reg, o = {}) { const nx = o.nx || 1, P = [], U = [], I = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= nx; i++) { P.push((i / nx - .5) * w, j * h, 0); U.push(i / nx, j) } for (let i = 0; i < nx; i++) I.push(i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1); return this._fecha(P, I, { lado: 1, fx: FX.atlas, ...o, uv: (u, v) => [reg.x + u * reg.w, reg.y + v * reg.h] }, U) }
  // enche os vértices novos desde v0 com um movimento: tipo 1 vapor, 2 bolha, 3 chama; recolhe a peça ao seu centro
  vivo(v0, tipo, cx, cy, cz, fase) { while (this.a.length < v0 * 4) this.a.push(0); for (let k = v0; k < this.nv; k++) { if (tipo === 3) { this.a.push(cx, cy, cz, 30 + fase); continue } this.a.push(this.p[k * 3] - cx, this.p[k * 3 + 1] - cy, this.p[k * 3 + 2] - cz, tipo * 10 + fase); this.p[k * 3] = cx; this.p[k * 3 + 1] = cy; this.p[k * 3 + 2] = cz } return this }
  // carvão: escurece e enruga tudo que foi feito desde v0
  queima(v0 = 0, k = 1) { for (let v = v0; v < this.nv; v++) { const j = v * 3, x = this.p[j], y = this.p[j + 1], z = this.p[j + 2], a = rui(x * 14, y * 14, z * 14), b = rui(x * 40 + 5, y * 40, z * 40), q = mx([.010, .008, .009], [.034, .020, .014], a * a * 1.3), w = k * (.972 + .028 * b); for (let c = 0; c < 3; c++) { this.c[j + c] = mix(this.c[j + c], q[c], w); this.p[j + c] += this.n[j + c] * (a - .5) * .022 * k } this.m[v * 4] = mix(this.m[v * 4], .92, k); this.m[v * 4 + 1] = 0; this.m[v * 4 + 2] = FX.po } return this }
  // multiplica a cor do que foi feito desde v0
  tinge(v0, c, k = 1) { c = hex(c); for (let v = v0 * 3; v < this.c.length; v++) this.c[v] = mix(this.c[v], c[v % 3], k); return this }
  get tris() { return this.i.length / 3 }
  pronta() {
    const g = new THREE.BufferGeometry(), N = this.nv, n = new Int8Array(N * 4); for (let k = 0; k < N; k++) { n[k * 4] = this.n[k * 3] * 127; n[k * 4 + 1] = this.n[k * 3 + 1] * 127; n[k * 4 + 2] = this.n[k * 3 + 2] * 127 }
    const c = new Uint16Array(N * 4); for (let k = 0; k < N; k++) for (let j = 0; j < 3; j++) c[k * 4 + j] = lim(this.c[k * 3 + j]) * 65535;
    const pos = new THREE.Float32BufferAttribute(this.p, 3); g.setAttribute('position', pos); g.setAttribute('aL', pos); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(n, 4), 3, 0, true)); g.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(c, 4), 3, 0, true));
    g.setAttribute('aM', new THREE.Float32BufferAttribute(this.m, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); if (this.a.length) { while (this.a.length < N * 4) this.a.push(0); g.setAttribute('aP', new THREE.Float32BufferAttribute(this.a, 4)) }
    g.setIndex(N > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); if (this.a.length) { g.boundingSphere.radius += .4; g.boundingBox.max.y += .5 } return g
  }
}
// junta geometrias prontas [{g, M:Matrix4, d:deslocamento do desenho da superfície}] numa só (sem as que têm movimento)
export function funde(L) {
  let N = 0, I = 0; for (const { g } of L) { N += g.attributes.position.count; I += g.index.count }
  const p = new Float32Array(N * 3), l = new Float32Array(N * 3), n = new Int8Array(N * 4), c = new Uint16Array(N * 4), m = new Float32Array(N * 4), u = new Float32Array(N * 2), ix = new Uint32Array(I); let v = 0, w = 0;
  for (const { g, M, d = 0 } of L) {
    const A = g.attributes, P = A.position.array, Q = A.normal.data.array, k = A.position.count, e = M.elements; c.set(A.color.data.array, v * 4); m.set(A.aM.array, v * 4); u.set(A.uv.array, v * 2);
    for (let j = 0; j < k; j++) { const x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2], o = (v + j) * 3, r = (v + j) * 4, a = Q[j * 4], b = Q[j * 4 + 1], f = Q[j * 4 + 2]; p[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; p[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; p[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; l[o] = x + d; l[o + 1] = y; l[o + 2] = z + d * .7; n[r] = e[0] * a + e[4] * b + e[8] * f; n[r + 1] = e[1] * a + e[5] * b + e[9] * f; n[r + 2] = e[2] * a + e[6] * b + e[10] * f }
    const X = g.index.array; for (let j = 0; j < X.length; j++) ix[w + j] = X[j] + v; v += k; w += X.length
  }
  const g = new THREE.BufferGeometry(), B = (a, s) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), 3, 0, true); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aL', new THREE.BufferAttribute(l, 3)); g.setAttribute('normal', B(n)); g.setAttribute('color', B(c)); g.setAttribute('aM', new THREE.BufferAttribute(m, 4)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g
}
