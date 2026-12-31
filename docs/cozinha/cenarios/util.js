// Base dos cenários: sorteio, curvas, respiro entre pedaços de trabalho e construtor de malhas com tudo por vértice.
import * as THREE from 'three';
export const PI = Math.PI, TAU = PI * 2;
export const semente = (s = 1) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const H2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(H2(i, j), H2(i + 1, j), a), mix(H2(i, j + 1), H2(i + 1, j + 1), a), b); };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let k = 0; k < o; k++) { s += a * ruido(x, y); t += a; a *= .5; x = x * 2.03 + 11.7; y = y * 2.01 + 5.3; } return s / t; };
// cor em sRGB -> linear, sem depender do modo de cor do three
const s2l = c => c < .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
export const lin = h => { const n = typeof h === 'number' ? h : parseInt(h.slice(1), 16); return [s2l((n >> 16 & 255) / 255), s2l((n >> 8 & 255) / 255), s2l((n & 255) / 255)]; };
export const corL = h => { const c = new THREE.Color(), k = lin(h); c.r = k[0]; c.g = k[1]; c.b = k[2]; return c; };

// devolve a vez ao navegador sempre que o pedaço de trabalho passa de ~10 ms
const canal = new MessageChannel(), fila = []; canal.port1.onmessage = () => fila.shift()?.();
export const pausa = () => new Promise(r => { fila.push(r); canal.port2.postMessage(0); });
export class Ritmo { constructor(ms = 6) { this.ms = ms; this.t = performance.now(); this.maior = 0; } async ja() { const d = performance.now() - this.t; if (d > this.maior) this.maior = d; await pausa(); this.t = performance.now(); } async folga() { if (performance.now() - this.t > this.ms) await this.ja(); } }

// superfícies desenhadas no material e modos de movimento por vértice (materiais.js)
export const PAD = { pedra: 1, grama: 2, tabuaX: 3, tijolo: 4, telha: 5, onda: 6, terra: 7, asfalto: 8, reboco: 9, veio: 10, rocha: 11, ladrilho: 12, folha: 13, palha: 14, chita: 15, janela: 17, metal: 19, persiana: 20, tabuaZ: 21, lantejoula: 22, lona: 23, mata: 24, lajeMusgo: 25, gelo: 26, laje: 27, neve: 28, vinil: 30, vinilTinta: 201 };
export const MOV = { pano: 1, folha: 2, pula: 3, pisca: 4, pendulo: 5, boia: 6, chama: 7, corre: 8 };

const CX = (() => {
  const f = [], q = [], c3 = k => [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], P = (a, k) => c3(k).map((v, i) => i === a ? v : v * .8);
  const tri = (a, b, c, out) => { const A = P(...a), B = P(...b), C = P(...c), u = B.map((v, i) => v - A[i]), w = C.map((v, i) => v - A[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]), I = p => p[0] * 8 + p[1]; d > 0 ? out.push(I(a), I(b), I(c)) : out.push(I(a), I(c), I(b)); };
  for (let a = 0; a < 3; a++) { const b = 1 << (a + 1) % 3, c = 1 << (a + 2) % 3; for (const s of [0, 1 << a]) { tri([a, s], [a, s | b], [a, s | b | c], f); tri([a, s], [a, s | b | c], [a, s | c], f); } }
  for (let c = 0; c < 3; c++) { const a = (c + 1) % 3, b = (c + 2) % 3; for (const s of [0, 1 << a]) for (const t of [0, 1 << b]) { const k0 = s | t, k1 = k0 | 1 << c; tri([a, k0], [a, k1], [b, k1], q); tri([a, k0], [b, k1], [b, k0], q); } }
  for (let k = 0; k < 8; k++) tri([0, k], [1, k], [2, k], q);
  return { f, t: f.concat(q) };
})();
const v = new THREE.Vector3(), n3 = new THREE.Matrix3(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v2 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

export class Massa {
  // leve: caixas sem chanfro e curvas de poucos lados
  constructor(leve = false, s = 7) { this.leve = leve; this.usados = new Set(); this.rnd = semente(s); this.cap = 0; this.nv = 0; this.ni = 0; this.M = new THREE.Matrix4(); this.pilha = []; this.C = [1, 1, 1]; this.A = [180, 0, 0, 0]; this.S = 0; this.V = [0, 0, 0]; this.pw = null; this.ao = null; this._v(2048); this.ix = new Uint32Array(6144); }
  _v(c) { const g = (o, T, k) => { const a = new T(c * k); if (o) a.set(o); return a; }; this.p = g(this.p, Float32Array, 3); this.n = g(this.n, Float32Array, 3); this.c = g(this.c, Uint8Array, 4); this.m = g(this.m, Uint8Array, 4); this.w = g(this.w, Uint8Array, 4); this.cap = c; }
  I(...a) { if (this.ni + a.length > this.ix.length) { const o = this.ix; this.ix = new Uint32Array(o.length * 2); this.ix.set(o); } for (const k of a) this.ix[this.ni++] = k; }
  cor(h, r = .7, me = 0) { this.C = typeof h === 'object' ? h : lin(h); this.A = [Math.round(lim(r) * 255), Math.round(lim(me) * 255), 0, 0]; this.S = this.rnd() * 255 | 0; return this; }
  // mesma cor com pequeno desvio de tom
  tom(h, r = .7, me = 0, d = .1) { this.cor(h, r, me); const k = 1 + (this.rnd() - .5) * 2 * d, w = (this.rnd() - .5) * d * .6; this.C = [this.C[0] * (k + w), this.C[1] * k, this.C[2] * (k - w)]; return this; }
  pad(id) { this.A[2] = id; if (id < 30 || id === 200) this.usados.add(id); return this; } // vinil (30, 201) não tem desenho: não pede programa novo
  luz(e) { this.A[3] = Math.round(lim(e / 8) * 255); return this; } // brilho próprio, 0 a 8
  mov(modo, peso = 1, fase = this.rnd()) { this.V = [modo, typeof peso === 'function' ? 0 : Math.round(lim(peso) * 255), Math.round(fase * 255) & 255]; this.pw = typeof peso === 'function' ? peso : null; return this; }
  parado() { this.V = [0, 0, 0]; this.pw = null; return this; }
  em(x, y, z, ry, fn, s = 1, rx = 0, rz = 0) { this.pilha.push(this.M.clone()); q4.setFromEuler(e3.set(rx, ry, rz, 'YXZ')); v.set(x, y, z); typeof s === 'number' ? v2.set(s, s, s) : v2.set(...s); this.M.multiply(m4.compose(v, q4, v2)); fn(this); this.M = this.pilha.pop(); return this; }
  vert(x, y, z, nx, ny, nz) {
    if (this.nv >= this.cap) this._v(this.cap * 2); const e = this.M.elements, k = this.nv, a = k * 3, b = k * 4, wy = e[1] * x + e[5] * y + e[9] * z + e[13];
    this.p[a] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.p[a + 1] = wy; this.p[a + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; this.n[a] = nx; this.n[a + 1] = ny; this.n[a + 2] = nz;
    let f = 1; if (this.ao) f = mix(this.ao[2], 1, suave(this.ao[0], this.ao[1], wy)); const C = this.C, t = this.c; t[b] = Math.min(255, Math.sqrt(C[0] * f) * 255 + .5); t[b + 1] = Math.min(255, Math.sqrt(C[1] * f) * 255 + .5); t[b + 2] = Math.min(255, Math.sqrt(C[2] * f) * 255 + .5); t[b + 3] = this.S;
    this.m.set(this.A, b); this.w[b] = this.V[0]; this.w[b + 1] = this.pw ? lim(this.pw(x, y, z)) * 255 : this.V[1]; this.w[b + 2] = this.V[2]; return this.nv++;
  }
  _fim(v0, i0) { n3.getNormalMatrix(this.M); const e = n3.elements, N = this.n; for (let k = v0 * 3, f = this.nv * 3; k < f; k += 3) { const x = N[k], y = N[k + 1], z = N[k + 2], a = e[0] * x + e[3] * y + e[6] * z, b = e[1] * x + e[4] * y + e[7] * z, c = e[2] * x + e[5] * y + e[8] * z, l = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); N[k] = a * l; N[k + 1] = b * l; N[k + 2] = c * l; } if (this.M.determinant() < 0) for (let k = i0; k < this.ni; k += 3) { const t = this.ix[k + 1]; this.ix[k + 1] = this.ix[k + 2]; this.ix[k + 2] = t; } return this; }
  // caixa apoiada em y, com chanfro que pega luz
  caixa(w, h, d, x = 0, y = 0, z = 0, ch = .025, ry = 0) {
    if (ry) return this.em(x, y, z, ry, () => this.caixa(w, h, d, 0, 0, 0, ch)); if (this.leve) ch = 0; const v0 = this.nv, i0 = this.ni, a = [w / 2, h / 2, d / 2]; ch = Math.min(ch, a[0] * .7, a[1] * .7, a[2] * .7);
    for (let ax = 0; ax < 3; ax++) for (let k = 0; k < 8; k++) { const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1]; this.vert(s[0] * (ax === 0 ? a[0] : a[0] - ch) + x, s[1] * (ax === 1 ? a[1] : a[1] - ch) + y + a[1], s[2] * (ax === 2 ? a[2] : a[2] - ch) + z, ax === 0 ? s[0] : 0, ax === 1 ? s[1] : 0, ax === 2 ? s[2] : 0); }
    for (const k of ch > 0 ? CX.t : CX.f) this.I(v0 + k); return this._fim(v0, i0);
  }
  quad(a, b, c, d) { const v0 = this.nv, i0 = this.ni, ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], wx = d[0] - b[0], wy = d[1] - b[1], wz = d[2] - b[2], N = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; for (const q of [a, b, c, d]) this.vert(...q, ...N); this.I(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); return this._fim(v0, i0); }
  tri(a, b, c, dois) { this.quad(a, b, c, c); this.ni -= 3; if (dois) { this.quad(c, b, a, a); this.ni -= 3; } return this; }
  // sólido de revolução: perfil [[raio,y],...] de baixo para cima
  torno(perf, seg = 16, x = 0, y = 0, z = 0, volta = TAU, a0 = 0) {
    if (this.leve && volta === TAU) seg = seg > 8 ? Math.max(6, Math.round(seg * .5)) : Math.max(4, seg - 2); const v0 = this.nv, i0 = this.ni, L = perf.length, N = []; for (let k = 0; k < L - 1; k++) { const dr = perf[k + 1][0] - perf[k][0], dy = perf[k + 1][1] - perf[k][1], l = Math.hypot(dr, dy) || 1; N.push([dy / l, -dr / l]); }
    const jn = (p, q) => { if (!q || p[0] * q[0] + p[1] * q[1] < .6) return p; const a = p[0] + q[0], b = p[1] + q[1], l = Math.hypot(a, b); return [a / l, b / l]; };
    for (let k = 0; k < L - 1; k++) {
      const na = jn(N[k], N[k - 1]), nb = jn(N[k], N[k + 1]), b0 = this.nv, A = perf[k], B = perf[k + 1];
      for (let s = 0; s <= seg; s++) { const t = a0 + s / seg * volta, c = Math.cos(t), S = Math.sin(t); this.vert(x + c * A[0], y + A[1], z + S * A[0], c * na[0], na[1], S * na[0]); this.vert(x + c * B[0], y + B[1], z + S * B[0], c * nb[0], nb[1], S * nb[0]); }
      for (let s = 0; s < seg; s++) { const q = b0 + s * 2; if (A[0] > 1e-6) this.I(q, q + 1, q + 2); if (B[0] > 1e-6) this.I(q + 1, q + 3, q + 2); }
    } return this._fim(v0, i0);
  }
  cil(r1, r2, h, x = 0, y = 0, z = 0, seg = 12, ch = 0) { return this.torno(ch ? [[r1, 0], [r1, h - ch], [r2 - ch, h], [0, h]] : [[0, 0], [r1, 0], [r2, h], [0, h]], seg, x, y, z); }
  barra(a, b, r = .02, seg = 6, r2 = r) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), h = d.length(), q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()); this.pilha.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().compose(A, q, new THREE.Vector3(1, 1, 1))); this.torno([[r, 0], [r2, h]], seg); this.M = this.pilha.pop(); return this; }
  bola(r, x = 0, y = 0, z = 0, sy = 1, seg = 12) { const p = [], K = this.leve ? Math.max(3, seg >> 2) : Math.max(4, seg >> 1); for (let k = 0; k <= K; k++) { const a = -PI / 2 + k / K * PI; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * sy]); } p[0][0] = p[K][0] = 0; return this.torno(p, seg, x, y, z); }
  elip(rx, ry, rz, x, y, z, seg = 12, rotx = 0, roty = 0, rotz = 0) { return this.em(x, y, z, roty, () => this.bola(1, 0, 0, 0, 1, seg), [rx, ry, rz], rotx, rotz); }
  prisma(poly, d, x = 0, y = 0, z = 0, ry = 0) {
    if (x || y || z || ry) return this.em(x, y, z, ry, () => this.prisma(poly, d)); const v0 = this.nv, i0 = this.ni, pts = poly.map(q => new THREE.Vector2(...q)); if (THREE.ShapeUtils.area(pts) < 0) pts.reverse();
    const T = THREE.ShapeUtils.triangulateShape(pts, []); for (const s of [1, -1]) { const b = this.nv; for (const q of pts) this.vert(q.x, q.y, s * d / 2, 0, 0, s); for (const t of T) s > 0 ? this.I(b + t[0], b + t[1], b + t[2]) : this.I(b + t[0], b + t[2], b + t[1]); }
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], nx = b.y - a.y, ny = a.x - b.x, q = this.vert(a.x, a.y, d / 2, nx, ny, 0); this.vert(b.x, b.y, d / 2, nx, ny, 0); this.vert(b.x, b.y, -d / 2, nx, ny, 0); this.vert(a.x, a.y, -d / 2, nx, ny, 0); this.I(q, q + 2, q + 1, q, q + 3, q + 2); } return this._fim(v0, i0);
  }
  // laje: contorno [[x,z],...] com altura e chanfro no topo
  laje(poly, h, y = 0, ch = .02) {
    const v0 = this.nv, i0 = this.ni; const pts = poly.map(q => new THREE.Vector2(q[0], q[1])); if (THREE.ShapeUtils.area(pts) < 0) pts.reverse(); const L = pts.length, nr = pts.map((p, k) => { const a = pts[(k + L - 1) % L], b = pts[(k + 1) % L], u = p.clone().sub(a).normalize(), w = b.clone().sub(p).normalize(), t = u.add(w); if (t.lengthSq() < 1e-8) t.copy(w); t.normalize(); return new THREE.Vector2(t.y, -t.x); });
    const dn = pts.map((p, k) => p.clone().addScaledVector(nr[k], -ch)), T = THREE.ShapeUtils.triangulateShape(dn, []), b = this.nv; for (const q of dn) this.vert(q.x, y + h, q.y, 0, 1, 0); for (const t of T) this.I(b + t[0], b + t[2], b + t[1]);
    for (let k = 0; k < L; k++) { const j = (k + 1) % L, q = this.nv, A = pts[k], B = pts[j], a = dn[k], c = dn[j], na = nr[k], nb = nr[j]; this.vert(A.x, y, A.y, na.x, 0, na.y); this.vert(B.x, y, B.y, nb.x, 0, nb.y); this.vert(B.x, y + h - ch, B.y, nb.x, 0, nb.y); this.vert(A.x, y + h - ch, A.y, na.x, 0, na.y); this.vert(c.x, y + h, c.y, 0, 1, 0); this.vert(a.x, y + h, a.y, 0, 1, 0); this.I(q, q + 2, q + 1, q, q + 3, q + 2, q + 3, q + 4, q + 2, q + 3, q + 5, q + 4); } return this._fim(v0, i0);
  }
  // superfície paramétrica fn(u,v)->[x,y,z], u,v de 0 a 1; dois = visível dos dois lados; pinta(u,v,this) troca a cor por faixa
  pano(fn, nu = 8, nv = 4, dois = true, pinta = null) {
    const lados = dois ? [1, -1] : [1], h = 1e-3; if (this.leve) { nu = Math.max(1, Math.ceil(nu * .6)); nv = Math.max(1, Math.ceil(nv * .6)); }
    const G = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, w = j / nv, p = fn(u, w), a = fn(Math.min(1, u + h), w), a0 = fn(Math.max(0, u - h), w), b = fn(u, Math.min(1, w + h)), b0 = fn(u, Math.max(0, w - h)), ux = a[0] - a0[0], uy = a[1] - a0[1], uz = a[2] - a0[2], wx = b[0] - b0[0], wy = b[1] - b0[1], wz = b[2] - b0[2]; let N = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; if (Math.hypot(...N) < 1e-10 && G.length) { const q = G[G.length - 1]; N = [q[1], q[2], q[3]]; } G.push([p, ...N]); } // ponta que fecha em bico herda a normal da vizinha
    for (const s of lados) { const v0 = this.nv, i0 = this.ni; if (pinta) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { pinta((i + .5) / nu, (j + .5) / nv, this); const q = this.nv; for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) { const g = G[b * (nu + 1) + a]; this.vert(...g[0], g[1] * s, g[2] * s, g[3] * s); } s > 0 ? this.I(q, q + 1, q + 2, q, q + 2, q + 3) : this.I(q, q + 2, q + 1, q, q + 3, q + 2); } } else { for (const g of G) this.vert(...g[0], g[1] * s, g[2] * s, g[3] * s); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = v0 + j * (nu + 1) + i, a = q + 1, c = q + nu + 2, d = q + nu + 1; s > 0 ? this.I(q, a, c, q, c, d) : this.I(q, c, a, q, d, c); } } this._fim(v0, i0); } return this;
  }
  tubo(pts, r = .02, seg = 24, rad = 6, fecha = false) { if (this.leve) { seg = Math.max(4, seg >> 1); rad = 4; } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), fecha, 'centripetal'), seg, r, rad, fecha), P = g.attributes.position, N = g.attributes.normal, v0 = this.nv, i0 = this.ni; for (let k = 0; k < P.count; k++) this.vert(P.getX(k), P.getY(k), P.getZ(k), N.getX(k), N.getY(k), N.getZ(k)); for (let k = 0; k < g.index.count; k++) this.I(v0 + g.index.getX(k)); g.dispose(); return this._fim(v0, i0); }
  // malha de chão: fn(x,z)->y numa grade, pinta(x,z,y)-> chama cor()
  relevo(x0, z0, x1, z1, nx, nz, fn, pinta) { if (this.leve) { nx = Math.ceil(nx * .6); nz = Math.ceil(nz * .6); } const v0 = this.nv, i0 = this.ni, h = .05; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), z = mix(z0, z1, j / nz), y = fn(x, z); pinta?.(x, z, y); this.vert(x, y, z, fn(x - h, z) - fn(x + h, z), 2 * h, fn(x, z - h) - fn(x, z + h)); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = v0 + j * (nx + 1) + i; this.I(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); } return this._fim(v0, i0); }
  get tris() { return this.ni / 3; }
  pronta() {
    const g = new THREE.BufferGeometry(), N = this.nv, u8 = (a, norm) => { const b = new THREE.BufferAttribute(a.slice(0, N * 4), 4, norm); return b; };
    g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, N * 3), 3)); const n = new Int8Array(N * 4); for (let k = 0, j = 0; j < N * 4; k += 3, j += 4) { n[j] = this.n[k] * 127; n[j + 1] = this.n[k + 1] * 127; n[j + 2] = this.n[k + 2] * 127; } const ib = new THREE.InterleavedBuffer(n, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true));
    g.setAttribute('aC', u8(this.c, true)); g.setAttribute('aM', u8(this.m, false)); g.setAttribute('aV', u8(this.w, false)); g.setIndex(new THREE.BufferAttribute(N > 65535 ? this.ix.slice(0, this.ni) : new Uint16Array(this.ix.subarray(0, this.ni)), 1)); g.computeBoundingSphere(); g.userData.pads = this.usados; return g;
  }
}
export const redondo = (w, d, r, x = 0, z = 0, seg = 5) => { const o = []; for (const [sx, sz, a] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let k = 0; k <= seg; k++) { const t = a + k / seg * PI / 2; o.push([x + sx * (w / 2 - r) + Math.cos(t) * r, z + sz * (d / 2 - r) + Math.sin(t) * r]); } return o; };
