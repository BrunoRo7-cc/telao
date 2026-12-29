// Escultor: volumes por campo de distância virando malha (redes de superfície), com normal analítica e oclusão por vértice.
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
// peça móvel: parte 1..4 e quanto o vértice acompanha (0..1)
export const movel = (k, w) => k + .98 * max(0, min(1, w));

// caixa [x0,y0,z0,x1,y1,z1], passo h. tinta(x,y,z,nx,ny,nz) -> [cor, aspereza, metal, brilho, parte]
export function malha(D, tinta, B, h) {
  const nx = Math.ceil((B[3] - B[0]) / h) + 1, ny = Math.ceil((B[4] - B[1]) / h) + 1, nz = Math.ceil((B[5] - B[2]) / h) + 1, F = new Float32Array(nx * ny * nz).fill(1), S = 4, I = (i, j, k) => i + nx * (j + ny * k), lim = h * S * 1.75;
  for (let k = 0; k < nz; k += S) for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) { const c = (S - 1) / 2, d = D(B[0] + (i + c) * h, B[1] + (j + c) * h, B[2] + (k + c) * h), perto = abs(d) < lim; for (let c2 = 0; c2 < S && k + c2 < nz; c2++) for (let b = 0; b < S && j + b < ny; b++) for (let a = 0; a < S && i + a < nx; a++) F[I(i + a, j + b, k + c2)] = perto ? D(B[0] + (i + a) * h, B[1] + (j + b) * h, B[2] + (k + c2) * h) : d }
  const V = new Int32Array(nx * ny * nz).fill(-1), p = [], ix = [], C = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const o = I(i, j, k); let m = 0; for (let c = 0; c < 8; c++) if (F[o + C[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of ED) { if ((m >> a & 1) === (m >> b & 1)) continue; const fa = F[o + C[a]], t = fa / (fa - F[o + C[b]]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++ } V[o] = p.length / 3; p.push(B[0] + (i + x / n) * h, B[1] + (j + y / n) * h, B[2] + (k + z / n) * h) }
  const Q = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c) };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = I(i, j, k), s = F[o] < 0; if (s !== F[o + 1] < 0) Q(V[o - nx - nx * ny], V[o - nx * ny], V[o], V[o - nx], s); if (s !== F[o + nx] < 0) Q(V[o - 1 - nx * ny], V[o - 1], V[o], V[o - nx * ny], s); if (s !== F[o + nx * ny] < 0) Q(V[o - 1 - nx], V[o - nx], V[o], V[o - 1], s) }
  const N = p.length / 3, nn = new Float32Array(p.length), cc = new Float32Array(p.length), mm = new Float32Array(N * 4), e = h * .35, g = [0, 0, 0];
  const grad = (x, y, z, e) => { const a = D(x + e, y - e, z - e), b = D(x - e, y - e, z + e), c = D(x - e, y + e, z - e), d = D(x + e, y + e, z + e); g[0] = a - b - c + d; g[1] = -a - b + c + d; g[2] = -a + b - c + d; const l = hypot(g[0], g[1], g[2]) || 1; g[0] /= l; g[1] /= l; g[2] /= l; return l / (4 * e) };
  for (let v = 0; v < N; v++) {
    let x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2]; for (let t = 0; t < 2; t++) { const d = D(x, y, z), l = max(.5, grad(x, y, z, e)), s = max(-h * .6, min(h * .6, d / l)); x -= g[0] * s; y -= g[1] * s; z -= g[2] * s } grad(x, y, z, h * .6); p[v * 3] = x; p[v * 3 + 1] = y; p[v * 3 + 2] = z; const [a, b, c] = g; nn[v * 3] = a; nn[v * 3 + 1] = b; nn[v * 3 + 2] = c;
    let oc = 0; for (let t = 1; t <= 4; t++) { const s = .035 * t; oc += max(0, s - D(x + a * s, y + b * s, z + c * s)) / s * (.42 - t * .06) } const ao = max(.42, 1 - oc * .62), T = tinta(x, y, z, a, b, c), K = T[0], mai = max(K[0], K[1], K[2], .02); for (let q = 0; q < 3; q++) cc[v * 3 + q] = K[q] * ao ** (1.35 - .6 * K[q] / mai); /* a sombra das dobras puxa para a cor da peça, não para o cinza */ mm[v * 4] = T[1] ?? .4; mm[v * 4 + 1] = T[2] ?? 0; mm[v * 4 + 2] = T[3] ?? 0; mm[v * 4 + 3] = T[4] ?? 0
  }
  return { p, n: nn, c: cc, m: mm, i: ix };
}
