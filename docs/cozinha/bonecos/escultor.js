// Escultor da Trupe: campos de distância virando malha com peso de osso, cor dupla, oclusão. Primitivas vindas do MetroQuadrado.
const { hypot, abs, min, max, sin, cos, sqrt, floor, exp, atan2 } = Math;
export const el = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const p = x / a, q = y / b, r = z / c, k0 = sqrt(p * p + q * q + r * r), u = p / a, v = q / b, w = r / c, k1 = sqrt(u * u + v * v + w * w); return k1 < 1e-9 ? -min(a, b, c) : k0 * (k0 - 1) / k1 };
// elipsoide girado em x (inclina para a frente) e em z
export const elr = (x, y, z, cx, cy, cz, a, b, c, rx, rz = 0) => { x -= cx; y -= cy; z -= cz; let C = cos(rx), S = sin(rx); let y1 = y * C + z * S, z1 = -y * S + z * C; C = cos(rz); S = sin(rz); const x2 = x * C + y1 * S, y2 = -x * S + y1 * C; return el(x2, y2, z1, 0, 0, 0, a, b, c) };
// o mesmo, com os giros calculados uma vez só: devolve a função pronta, e longe responde barato
export const gel = (cx, cy, cz, a, b, c, rx = 0, rz = 0) => { const C = cos(rx), S = sin(rx), K = cos(rz), Z = sin(rz), R = max(a, b, c); return (x, y, z) => { x -= cx; y -= cy; z -= cz; const l = hypot(x, y, z) - R; if (l > .12) return l; const y1 = y * C + z * S, z1 = -y * S + z * C; return el(x * K + y1 * Z, -x * Z + y1 * K, z1, 0, 0, 0, a, b, c) } };
export const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = max(0, min(1, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz))); return hypot(px - ux * t, py - uy * t, pz - uz * t) - (r1 + (r2 - r1) * t) };
export const cai = (x, y, z, cx, cy, cz, a, b, c, r) => { const p = abs(x - cx) - a + r, q = abs(y - cy) - b + r, s = abs(z - cz) - c + r; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r };
export const su = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25 };
export const sx = (a, b, k) => -su(-a, -b, k);
export const fio = (x, y, z, P, R, k = .04) => { let d = 9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], e = cap(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], R[i], R[i + 1]); d = i ? su(d, e, k) : e } return d };
const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
export const rui = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); x -= i; y -= j; z -= k; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); const m = (a, b, t) => a + (b - a) * t; return m(m(m(h3(i, j, k), h3(i + 1, j, k), x), m(h3(i, j + 1, k), h3(i + 1, j + 1, k), x), y), m(m(h3(i, j, k + 1), h3(i + 1, j, k + 1), x), m(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), x), y), z) };
// célula mais próxima: [distância, sorteio]
export const cel = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let m = 9, s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const I = i + a, J = j + b, K = k + c, d = hypot(I + .15 + .7 * h3(I, J, K) - x, J + .15 + .7 * h3(I + 57, J, K) - y, K + .15 + .7 * h3(I, J + 91, K) - z); if (d < m) { m = d; s = h3(I, J, K + 33) } } return [m, s] };
const SL = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
export const hex = h => { const n = parseInt(h.slice(1), 16); return [SL((n >> 16) / 255), SL((n >> 8 & 255) / 255), SL((n & 255) / 255)] };
export const mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const sv = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };

// caminho suave (Catmull-Rom) por entre os pontos
export const curva = (P, R, n = 3) => { const p = [], r = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; p.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); r.push(R[i] + (R[i + 1] - R[i]) * t) } p.push(P[P.length - 1]); r.push(R[R.length - 1]); return [p, r] };
// cano por uma curva, com caixa de corte para não custar longe; .t devolve onde se está ao longo dele, de 0 a 1
export const cano = (P, R, k = .03, n = 3) => {
  const [p, r] = curva(P, R, n), a = [9, 9, 9], b = [-9, -9, -9]; p.forEach((q, i) => q.forEach((v, j) => { a[j] = min(a[j], v - r[i]); b[j] = max(b[j], v + r[i]) }));
  const f = (x, y, z) => { const e = hypot(max(a[0] - x, x - b[0], 0), max(a[1] - y, y - b[1], 0), max(a[2] - z, z - b[2], 0)); return e > .09 ? e : fio(x, y, z, p, r, k) };
  f.t = (x, y, z) => { let m = 9, s = 0; for (let i = 0; i < p.length - 1; i++) { const A = p[i], B = p[i + 1], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], t = max(0, min(1, ((x - A[0]) * ux + (y - A[1]) * uy + (z - A[2]) * uz) / (ux * ux + uy * uy + uz * uz))), d = hypot(x - A[0] - ux * t, y - A[1] - uy * t, z - A[2] - uz * t) - r[i]; if (d < m) { m = d; s = (i + t) / (p.length - 1) } } return s }; return f
};
export const tor = (x, y, z, cx, cy, cz, R, r) => hypot(hypot(x - cx, z - cz) - R, y - cy) - r; // argola deitada
// limites suaves de pedaço: mantém dentro de um plano inclinado etc.
export const plano = (x, y, z, px, py, pz, nx, ny, nz) => (x - px) * nx + (y - py) * ny + (z - pz) * nz;
export const N_OSSOS = 28; const BR0 = [1, 1, 1];
// simplificação por quádricas, sempre fechando a aresta num vértice que já existe (assim cor, osso e normal continuam valendo)
export function* simplifica(P, I, preso, alvo, erro) {
  const nt = I.length / 3; if (nt <= alvo) return I; const nv = P.length / 3, Q = new Float64Array(nv * 10), T = Int32Array.from(I), viva = new Uint8Array(nt).fill(1), de = new Map(), borda = new Uint8Array(nv), tn = new Float32Array(nt * 3);
  const nor = (a, b, c, o) => { a *= 3; b *= 3; c *= 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = hypot(x, y, z); o[3] = l; const k = l || 1; o[0] = x / k; o[1] = y / k; o[2] = z / k; return o }, N = [0, 0, 0, 0];
  const viz = new Array(nv); for (let t = 0; t < nt; t++) { const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2]; nor(a, b, c, N); tn.set([N[0], N[1], N[2]], t * 3); const d = -(N[0] * P[a * 3] + N[1] * P[a * 3 + 1] + N[2] * P[a * 3 + 2]), q = [N[0] * N[0], N[0] * N[1], N[0] * N[2], N[0] * d, N[1] * N[1], N[1] * N[2], N[1] * d, N[2] * N[2], N[2] * d, d * d]; for (const v of [a, b, c]) { for (let k = 0; k < 10; k++) Q[v * 10 + k] += q[k]; (viz[v] ||= []).push(t) } } yield;
  { const E = new Map(); for (let t = 0; t < nt; t++) for (let j = 0; j < 3; j++) { const a = T[t * 3 + j], b = T[t * 3 + (j + 1) % 3], k = a < b ? a * nv + b : b * nv + a; E.set(k, (E.get(k) || 0) + 1) } for (const [k, c] of E) if (c === 1) { borda[k / nv | 0] = 1; borda[k % nv] = 1 } } yield;
  const er = (a, b) => { const x = P[b * 3], y = P[b * 3 + 1], z = P[b * 3 + 2]; let s = 0; const q = k => Q[a * 10 + k] + Q[b * 10 + k]; s = q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); const dx = P[a * 3] - x, dy = P[a * 3 + 1] - y, dz = P[a * 3 + 2] - z; return abs(s) + (dx * dx + dy * dy + dz * dz) * .0025 };
  let resta = nt; for (let pas = 0; pas < 26 && resta > alvo; pas++) { const lim = erro * ((pas + 1) / 26) ** 3, suja = new Uint8Array(nv); yield;
    for (let t = 0; t < nt && resta > alvo; t++) { if ((t & 2047) === 2047) yield; if (!viva[t]) continue; for (let j = 0; j < 3; j++) { let a = T[t * 3 + j], b = T[t * 3 + (j + 1) % 3]; if (suja[a] || suja[b]) continue; const pa = borda[a] || (preso && preso[a]), pb = borda[b] || (preso && preso[b]); if (pa && pb) continue; let ea = pa ? 9 : er(a, b), eb = pb ? 9 : er(b, a); if (eb < ea) { const s = a; a = b; b = s; ea = eb } if (ea > lim) continue;
        // a some em b: ninguém pode virar do avesso nem virar agulha
        let ok = true, comum = 0; for (const f of viz[a]) { if (!viva[f]) continue; const v = [T[f * 3], T[f * 3 + 1], T[f * 3 + 2]]; if (v.includes(b)) { comum++; continue } for (let q = 0; q < 3; q++) if (v[q] === a) v[q] = b; nor(v[0], v[1], v[2], N); const k = f * 3, L = max(hypot(P[v[0] * 3] - P[v[1] * 3], P[v[0] * 3 + 1] - P[v[1] * 3 + 1], P[v[0] * 3 + 2] - P[v[1] * 3 + 2]), hypot(P[v[1] * 3] - P[v[2] * 3], P[v[1] * 3 + 1] - P[v[2] * 3 + 1], P[v[1] * 3 + 2] - P[v[2] * 3 + 2]), hypot(P[v[2] * 3] - P[v[0] * 3], P[v[2] * 3 + 1] - P[v[0] * 3 + 1], P[v[2] * 3 + 2] - P[v[0] * 3 + 2])); if (N[0] * tn[k] + N[1] * tn[k + 1] + N[2] * tn[k + 2] < (preso ? .55 : .35) || N[3] < L * L * (preso ? .10 : .05)) { ok = false; break } } if (!ok || comum !== 2) continue;
        for (const f of viz[a]) { if (!viva[f]) continue; let c = false; for (let q = 0; q < 3; q++) if (T[f * 3 + q] === b) c = true; if (c) { viva[f] = 0; resta--; continue } for (let q = 0; q < 3; q++) { if (T[f * 3 + q] === a) T[f * 3 + q] = b; suja[T[f * 3 + q]] = 1 } nor(T[f * 3], T[f * 3 + 1], T[f * 3 + 2], N); tn[f * 3] = N[0]; tn[f * 3 + 1] = N[1]; tn[f * 3 + 2] = N[2]; viz[b].push(f) } for (let k = 0; k < 10; k++) Q[b * 10 + k] += Q[a * 10 + k]; suja[b] = 1; suja[a] = 1; break } } }
  const R = []; for (let t = 0; t < nt; t++) if (viva[t]) R.push(T[t * 3], T[t * 3 + 1], T[t * 3 + 2]); return R
}
// Malha por redes de superfície. É um gerador: devolve a vez a cada fatia, para nunca prender a página.
// D: campo da peça. caixa [x0,y0,z0,x1,y1,z1]. h: passo.
// op.pinta(x,y,z,nx,ny,nz,T): preenche a tinta T. op.pesa(x,y,z,W): pesos por osso. op.corta(x,y,z): campo de quem cobre (apaga o que ficou enterrado). op.tudo: campo da união, para a sombra das dobras.
export function* malha(D, B, h, op) {
  const nx = Math.ceil((B[3] - B[0]) / h) + 1, ny = Math.ceil((B[4] - B[1]) / h) + 1, nz = Math.ceil((B[5] - B[2]) / h) + 1, F = new Float32Array(nx * ny * nz).fill(1), S = 4, I = (i, j, k) => i + nx * (j + ny * k), lim = h * S * 1.75;
  for (let k = 0; k < nz; k += S) { for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) { const c = (S - 1) / 2, d = D(B[0] + (i + c) * h, B[1] + (j + c) * h, B[2] + (k + c) * h), perto = abs(d) < lim; for (let c2 = 0; c2 < S && k + c2 < nz; c2++) for (let b = 0; b < S && j + b < ny; b++) for (let a = 0; a < S && i + a < nx; a++) F[I(i + a, j + b, k + c2)] = perto ? D(B[0] + (i + a) * h, B[1] + (j + b) * h, B[2] + (k + c2) * h) : d } yield }
  const V = new Int32Array(nx * ny * nz).fill(-1), p = [], ix = [], C = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const o = I(i, j, k); let m = 0; for (let c = 0; c < 8; c++) if (F[o + C[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of ED) { if ((m >> a & 1) === (m >> b & 1)) continue; const fa = F[o + C[a]], t = fa / (fa - F[o + C[b]]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++ } V[o] = p.length / 3; p.push(B[0] + (i + x / n) * h, B[1] + (j + y / n) * h, B[2] + (k + z / n) * h) }
  yield;
  const Q = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c) };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = I(i, j, k), s = F[o] < 0; if (s !== F[o + 1] < 0) Q(V[o - nx - nx * ny], V[o - nx * ny], V[o], V[o - nx], s); if (s !== F[o + nx] < 0) Q(V[o - 1 - nx * ny], V[o - 1], V[o], V[o - nx * ny], s); if (s !== F[o + nx * ny] < 0) Q(V[o - 1 - nx], V[o - nx], V[o], V[o - 1], s) }
  yield;
  // assenta os vértices na superfície e descobre quem ficou enterrado
  const N = p.length / 3, nn = new Float32Array(p.length), g = [0, 0, 0], e = h * .35, morto = new Uint8Array(N);
  const grad = (x, y, z, e) => { const a = D(x + e, y - e, z - e), b = D(x - e, y - e, z + e), c = D(x - e, y + e, z - e), d = D(x + e, y + e, z + e); g[0] = a - b - c + d; g[1] = -a - b + c + d; g[2] = -a + b - c + d; const l = hypot(g[0], g[1], g[2]) || 1; g[0] /= l; g[1] /= l; g[2] /= l; return l / (4 * e) };
  for (let v = 0; v < N; v++) { if ((v & 255) === 255) yield; let x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2]; if (op.corta && op.corta(x, y, z) < -(op.fundo ?? .009)) morto[v] = 1; { const d = D(x, y, z), l = max(.5, grad(x, y, z, e)), s = max(-h * .6, min(h * .6, d / l)); x -= g[0] * s; y -= g[1] * s; z -= g[2] * s } p[v * 3] = x; p[v * 3 + 1] = y; p[v * 3 + 2] = z; nn[v * 3] = g[0]; nn[v * 3 + 1] = g[1]; nn[v * 3 + 2] = g[2] }
  let vivos = []; for (let t = 0; t < ix.length; t += 3) if (!(morto[ix[t]] && morto[ix[t + 1]] && morto[ix[t + 2]])) vivos.push(ix[t], ix[t + 1], ix[t + 2]);
  // simplifica guardando as fronteiras de cor; depois uma segunda vez, bem mais, para o contorno e a sombra
  const T0 = { c: [1, 1, 1] }, preso = new Uint8Array(N); if (op.reduz < 1) { for (let v = 0; v < N; v++) { if ((v & 511) === 511) yield; T0.d = null; T0.f = -1; T0.c = BR0; op.pinta(p[v * 3], p[v * 3 + 1], p[v * 3 + 2], nn[v * 3], nn[v * 3 + 1], nn[v * 3 + 2], T0); if (T0.d && abs(T0.f) < h * (op.contorno ? .75 * (op.prende || 1) : .32)) preso[v] = 1 } vivos = yield* simplifica(p, vivos, preso, vivos.length / 3 * op.reduz | 0, h * h * .10 * (op.erro || 1)) }
  const fino = op.contorno ? yield* simplifica(p, vivos, null, vivos.length / 3 * op.contorno | 0, h * h * 1.6) : null;
  { const visto = new Uint8Array(N); let q = 0; for (const v of vivos) { if (visto[v]) continue; visto[v] = 1; if ((++q & 255) === 255) yield; let x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2]; const d = D(x, y, z), l = grad(x, y, z, h * .5), s = max(-h * .3, min(h * .3, d / max(.5, l))); p[v * 3] = x - g[0] * s; p[v * 3 + 1] = y - g[1] * s; p[v * 3 + 2] = z - g[2] * s; nn[v * 3] = g[0]; nn[v * 3 + 1] = g[1]; nn[v * 3 + 2] = g[2] } }
  const novo = new Int32Array(N).fill(-1), i2 = []; let n = 0; for (const v of vivos) { if (novo[v] < 0) novo[v] = n++; i2.push(novo[v]) }
  const R = { n, i: i2, ic: fino ? fino.map(v => novo[v]) : [], pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), cor: new Float32Array(n * 3), cor2: new Float32Array(n * 3), aM: new Float32Array(n * 4), aX: new Float32Array(n * 4), si: new Uint8Array(n * 4), sw: new Float32Array(n * 4) };
  const T = {}, W = new Float32Array(N_OSSOS), tudo = op.tudo || D, BR = [1, 1, 1];
  for (let v = 0, ct = 0; v < N; v++) {
    const q = novo[v]; if (q < 0) continue; if ((++ct & 127) === 127) yield;
    const x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2], a = nn[v * 3], b = nn[v * 3 + 1], c = nn[v * 3 + 2];
    let oc = 0; for (let t = 1; t <= 4; t++) { const s = .034 * t; oc += max(0, s - tudo(x + a * s, y + b * s, z + c * s)) / s * (.42 - t * .06) }
    T.c = BR; T.d = null; T.f = -1; T.r = .5; T.p = 0; T.e = 0; T.k = 0; T.m = 0; T.w = 0; T.rosto = 0; T.r2 = -1; op.pinta(x, y, z, a, b, c, T); const d = T.d || T.c;
    for (let j = 0; j < 3; j++) { R.pos[q * 3 + j] = p[v * 3 + j]; R.nor[q * 3 + j] = nn[v * 3 + j]; R.cor[q * 3 + j] = T.c[j]; R.cor2[q * 3 + j] = d[j] }
    R.aM[q * 4] = T.r; R.aM[q * 4 + 1] = T.p + .05 + .9 * min(1, T.r2 < 0 ? T.r : T.r2); R.aM[q * 4 + 2] = T.e; R.aM[q * 4 + 3] = T.k; R.aX[q * 4] = T.d ? T.f : -1; R.aX[q * 4 + 1] = max(.36, 1 - oc * .60); R.aX[q * 4 + 2] = T.rosto ? 1 : -T.m; R.aX[q * 4 + 3] = T.w;
    W.fill(0); op.pesa(x, y, z, W); let so = 0; for (let j = 0; j < 4; j++) { let m = 0, o = 0; for (let k = 0; k < N_OSSOS; k++) if (W[k] > m) { m = W[k]; o = k } R.si[q * 4 + j] = o; R.sw[q * 4 + j] = m; W[o] = 0; so += m } so = so || 1; for (let j = 0; j < 4; j++) R.sw[q * 4 + j] /= so;
  }
  return R;
}
// junta pedaços numa malha só, com o número de triângulos de cada um
export function junta(L) {
  const n = L.reduce((s, m) => s + m.n, 0), t = L.reduce((s, m) => s + m.i.length, 0), R = { n, i: n > 65535 ? new Uint32Array(t) : new Uint16Array(t) }; let v = 0, k = 0;
  for (const c of ['pos', 'nor', 'cor', 'cor2', 'aM', 'aX', 'si', 'sw']) { const q = L[0][c].length / L[0].n; R[c] = new L[0][c].constructor(n * q); let o = 0; for (const m of L) { R[c].set(m[c], o); o += m[c].length } }
  let kc = 0, vc = 0; R.ic = new R.i.constructor(L.reduce((s, m) => s + m.ic.length, 0)); for (const m of L) { for (let j = 0; j < m.ic.length; j++) R.ic[kc + j] = m.ic[j] + vc; kc += m.ic.length; vc += m.n } for (const m of L) { for (let j = 0; j < m.i.length; j++) R.i[k + j] = m.i[j] + v; k += m.i.length; v += m.n } return R;
}