// Ferramentas de base: sorteio, curvas de tempo, construtor de malhas ("Massa") com cor e material por vértice.
import * as THREE from 'three';
export const PI = Math.PI, TAU = PI * 2;
export const lin = h => new THREE.Color(h).convertSRGBToLinear();
export const semente = (s = 1) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
export const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x) };
export const E = { // curvas
  lin: k => k, io: k => k * k * (3 - 2 * k), in2: k => k * k, out2: k => 1 - (1 - k) * (1 - k), out3: k => 1 - (1 - k) ** 3, out4: k => 1 - (1 - k) ** 4, in3: k => k * k * k,
  volta: k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, quique: k => { const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + .75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + .9375 : n * (k -= 2.625 / d) * k + .984375 },
};
// ruído de valor 2D para relevo
const H2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
export const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(H2(i, j), H2(i + 1, j), a), mix(H2(i, j + 1), H2(i + 1, j + 1), a), b) };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let k = 0; k < o; k++) { s += a * ruido(x, y); t += a; a *= .5; x = x * 2.03 + 11.7; y = y * 2.01 + 5.3 } return s / t };

// padrões de superfície desenhados no material (ver materiais.js)
export const PAD = { pedra: 1, grama: 2, madeira: 3, tijolo: 4, telha: 5, onda: 6, areia: 7, asfalto: 8, concreto: 9, zinco: 10, rocha: 11, ladrilho: 12, folha: 13, morro: 14 };

// topologia da caixa chanfrada: 3 vértices por canto, um por face
const CX = (() => {
  const f = [], q = [], c3 = k => [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], P = (a, k) => { const c = c3(k); return c.map((v, i) => i === a ? v : v * .8) };
  const tri = (a, b, c, out) => { const A = P(...a), B = P(...b), C = P(...c), u = B.map((v, i) => v - A[i]), w = C.map((v, i) => v - A[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]), I = p => p[0] * 8 + p[1]; d > 0 ? out.push(I(a), I(b), I(c)) : out.push(I(a), I(c), I(b)) };
  for (let a = 0; a < 3; a++) { const b = 1 << (a + 1) % 3, c = 1 << (a + 2) % 3; for (const s of [0, 1 << a]) { tri([a, s], [a, s | b], [a, s | b | c], f); tri([a, s], [a, s | b | c], [a, s | c], f) } }
  for (let c = 0; c < 3; c++) { const a = (c + 1) % 3, b = (c + 2) % 3; for (const s of [0, 1 << a]) for (const t of [0, 1 << b]) { const k0 = s | t, k1 = k0 | 1 << c; tri([a, k0], [a, k1], [b, k1], q); tri([a, k0], [b, k1], [b, k0], q) } }
  for (let k = 0; k < 8; k++) tri([0, k], [1, k], [2, k], q);
  return { f, t: f.concat(q) };
})();
const v = new THREE.Vector3(), n3 = new THREE.Matrix3(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v2 = new THREE.Vector3();

// Massa.leve = true: as mesmas peças com caixas sem chanfro e curvas de poucos lados, para a qualidade baixa
export class Massa {
  static leve = false;
  constructor(s = 7) { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; this.M = new THREE.Matrix4(); this.pilha = []; this.C = [1, 1, 1]; this.A = [.7, 0, 0, 0]; this.rnd = semente(s); this.nv = 0; this.dir = 1 }
  // cor, aspereza, metal, brilho à noite: 0 nada, 0..1 janela, acima de 1 luminoso (a cor da peça, vezes brilho-1)
  cor(h, r = .7, me = 0, e = 0) { const k = h.isColor ? h : lin(h); this.C = [k.r, k.g, k.b]; this.A = [r, me, e, this.rnd()]; return this }
  // mesma cor com um pequeno desvio de tom, para não parecer tinta de computador
  tom(h, r = .7, me = 0, d = .08) { this.cor(h, r, me); const k = 1 + (this.rnd() - .5) * 2 * d, w = (this.rnd() - .5) * d * .5; this.C = [this.C[0] * (k + w), this.C[1] * k, this.C[2] * (k - w)]; return this }
  pad(id) { this.A = [this.A[0], this.A[1], -id, this.A[3]]; return this }
  sorte() { this.A = [this.A[0], this.A[1], this.A[2], this.rnd()]; return this }
  em(x, y, z, ry, fn, s = 1, rx = 0, rz = 0) { this.pilha.push(this.M.clone()); q4.setFromEuler(e3.set(rx, ry, rz, 'YXZ')); v.set(x, y, z); typeof s === 'number' ? v2.set(s, s, s) : v2.set(...s); this.M.multiply(m4.compose(v, q4, v2)); fn(this); this.M = this.pilha.pop(); return this }
  vert(x, y, z, nx, ny, nz) { const e = this.M.elements; this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); this.n.push(nx, ny, nz); this.c.push(...this.C); this.m.push(...this.A); return this.nv++ }
  // normais e sentido das faces acertados com a matriz atual
  _fim(v0, i0) { n3.getNormalMatrix(this.M); const e = n3.elements, N = this.n; for (let k = v0 * 3; k < N.length; k += 3) { const x = N[k], y = N[k + 1], z = N[k + 2], a = e[0] * x + e[3] * y + e[6] * z, b = e[1] * x + e[4] * y + e[7] * z, c = e[2] * x + e[5] * y + e[8] * z, l = 1 / (Math.hypot(a, b, c) || 1); N[k] = a * l; N[k + 1] = b * l; N[k + 2] = c * l } if (this.M.determinant() < 0) for (let k = i0; k < this.i.length; k += 3) { const t = this.i[k + 1]; this.i[k + 1] = this.i[k + 2]; this.i[k + 2] = t } return this }
  // caixa apoiada em y, com chanfro que pega luz (ch=0: caixa simples)
  caixa(w, h, d, x = 0, y = 0, z = 0, ch = .012, ry = 0) {
    if (ry) return this.em(x, y, z, ry, () => this.caixa(w, h, d, 0, 0, 0, ch)); if (Massa.leve) ch = 0; const v0 = this.nv, i0 = this.i.length, a = [w / 2, h / 2, d / 2]; ch = Math.min(ch, a[0] * .7, a[1] * .7, a[2] * .7);
    for (let ax = 0; ax < 3; ax++) for (let k = 0; k < 8; k++) { const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], q = s.map((g, i) => g * (i === ax ? a[i] : a[i] - ch)), N = [0, 0, 0]; N[ax] = s[ax]; this.vert(q[0] + x, q[1] + y + a[1], q[2] + z, ...N) }
    for (const k of ch > 0 ? CX.t : CX.f) this.i.push(v0 + k); return this._fim(v0, i0)
  }
  // plano solto, um quadrilátero de 4 pontos
  quad(a, b, c, d) { const v0 = this.nv, i0 = this.i.length, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const q of [a, b, c, d]) this.vert(...q, ...N); this.i.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); return this._fim(v0, i0) }
  // sólido de revolução: perfil [[raio,y],...] de baixo para cima, com quina viva quando o ângulo é forte
  torno(perf, seg = 16, x = 0, y = 0, z = 0, volta = TAU, a0 = 0) {
    if (Massa.leve && volta === TAU) seg = seg > 8 ? Math.max(8, Math.round(seg * .45)) : Math.max(3, seg - 2); const v0 = this.nv, i0 = this.i.length, L = perf.length, N = []; for (let k = 0; k < L - 1; k++) { const dr = perf[k + 1][0] - perf[k][0], dy = perf[k + 1][1] - perf[k][1], l = Math.hypot(dr, dy) || 1; N.push([dy / l, -dr / l]) }
    for (let k = 0; k < L - 1; k++) {
      const jn = (p, q) => { if (!q || p[0] * q[0] + p[1] * q[1] < .72) return p; const a = p[0] + q[0], b = p[1] + q[1], l = Math.hypot(a, b); return [a / l, b / l] }, na = jn(N[k], N[k - 1]), nb = jn(N[k], N[k + 1]), b0 = this.nv;
      for (let s = 0; s <= seg; s++) { const t = a0 + s / seg * volta, c = Math.cos(t), S = Math.sin(t); this.vert(x + c * perf[k][0], y + perf[k][1], z + S * perf[k][0], c * na[0], na[1], S * na[0]); this.vert(x + c * perf[k + 1][0], y + perf[k + 1][1], z + S * perf[k + 1][0], c * nb[0], nb[1], S * nb[0]) }
      for (let s = 0; s < seg; s++) { const q = b0 + s * 2; if (perf[k][0] > 1e-6) this.i.push(q, q + 1, q + 2); if (perf[k + 1][0] > 1e-6) this.i.push(q + 1, q + 3, q + 2) }
    } return this._fim(v0, i0)
  }
  cil(r1, r2, h, x = 0, y = 0, z = 0, seg = 12, ch = 0) { return this.torno(ch ? [[0, 0], [r1, 0], [r1, h - ch], [r2 - ch, h], [0, h]] : [[0, 0], [r1, 0], [r2, h], [0, h]], seg, x, y, z) }
  // barra redonda entre dois pontos
  barra(a, b, r = .01, seg = 6, r2 = r) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), h = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.pilha.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().compose(A, q, new THREE.Vector3(1, 1, 1))); this.torno([[r, 0], [r2, h]], seg); this.M = this.pilha.pop(); return this }
  bola(r, x = 0, y = 0, z = 0, sy = 1, seg = 14) { const p = [], K = Massa.leve ? Math.max(3, seg >> 2) : Math.max(4, seg >> 1); for (let k = 0; k <= K; k++) { const a = -PI / 2 + k / K * PI; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * sy]) } p[0][0] = p[K][0] = 0; return this.torno(p, seg, x, y, z) }
  // polígono [[x,y],...] puxado em z, centrado
  prisma(poly, d, x = 0, y = 0, z = 0, ry = 0) {
    if (x || y || z || ry) return this.em(x, y, z, ry, () => this.prisma(poly, d)); const v0 = this.nv, i0 = this.i.length, pts = poly.map(q => new THREE.Vector2(...q)); if (THREE.ShapeUtils.area(pts) < 0) { pts.reverse() }
    const T = THREE.ShapeUtils.triangulateShape(pts, []); for (const s of [1, -1]) { const b = this.nv; for (const q of pts) this.vert(q.x, q.y, s * d / 2, 0, 0, s); for (const t of T) s > 0 ? this.i.push(b + t[0], b + t[1], b + t[2]) : this.i.push(b + t[0], b + t[2], b + t[1]) }
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], nx = b.y - a.y, ny = a.x - b.x, q = this.vert(a.x, a.y, d / 2, nx, ny, 0); this.vert(b.x, b.y, d / 2, nx, ny, 0); this.vert(b.x, b.y, -d / 2, nx, ny, 0); this.vert(a.x, a.y, -d / 2, nx, ny, 0); this.i.push(q, q + 2, q + 1, q, q + 3, q + 2) } return this._fim(v0, i0)
  }
  // laje: contorno [[x,z],...] com altura, chanfro no topo
  laje(poly, h, y = 0, ch = .02) {
    const v0 = this.nv, i0 = this.i.length; let pts = poly.map(q => new THREE.Vector2(q[0], q[1])); if (THREE.ShapeUtils.area(pts) < 0) pts.reverse(); const L = pts.length, nr = pts.map((p, k) => { const a = pts[(k + L - 1) % L], b = pts[(k + 1) % L], u = p.clone().sub(a).normalize(), w = b.clone().sub(p).normalize(), t = u.add(w); if (t.lengthSq() < 1e-8) t.copy(w); t.normalize(); return new THREE.Vector2(t.y, -t.x) });
    const dn = pts.map((p, k) => p.clone().addScaledVector(nr[k], -ch)), T = THREE.ShapeUtils.triangulateShape(dn, []), b = this.nv; for (const q of dn) this.vert(q.x, y + h, q.y, 0, 1, 0); for (const t of T) this.i.push(b + t[0], b + t[2], b + t[1]);
    for (let k = 0; k < L; k++) { const j = (k + 1) % L, q = this.nv, A = pts[k], B = pts[j], a = dn[k], c = dn[j], na = nr[k], nb = nr[j]; this.vert(A.x, y, A.y, na.x, 0, na.y); this.vert(B.x, y, B.y, nb.x, 0, nb.y); this.vert(B.x, y + h - ch, B.y, nb.x, 0, nb.y); this.vert(A.x, y + h - ch, A.y, na.x, 0, na.y); this.vert(c.x, y + h, c.y, 0, 1, 0); this.vert(a.x, y + h, a.y, 0, 1, 0); this.i.push(q, q + 2, q + 1, q, q + 3, q + 2, q + 3, q + 4, q + 2, q + 3, q + 5, q + 4) } return this._fim(v0, i0)
  }
  // telhado de duas águas, cumeeira em x
  agua2(w, h, d, x = 0, y = 0, z = 0, ry = 0, b = .05, e = .025) { return this.em(x, y, z, ry, () => { const D = d / 2, k = h / D; this.em(0, 0, 0, PI / 2, () => this.prisma([[-D - b, -b * k], [-D - b, -b * k + e], [0, h + e], [D + b, -b * k + e], [D + b, -b * k], [0, h]], w + b * 2)) }) }
  // telhado de quatro águas
  agua4(w, h, d, x = 0, y = 0, z = 0, b = .05, r = .35) { const W = w / 2 + b, D = d / 2 + b, c = Math.max(0, W - D * (1 - r * 0)); return this.em(x, y, z, 0, () => { this.quad([-W, 0, D], [W, 0, D], [c, h, 0], [-c, h, 0]); this.quad([W, 0, -D], [-W, 0, -D], [-c, h, 0], [c, h, 0]); this.quad([W, 0, D], [W, 0, -D], [c, h, 0], [c, h, 0]); this.quad([-W, 0, -D], [-W, 0, D], [-c, h, 0], [-c, h, 0]); this.quad([-W, 0, -D], [W, 0, -D], [W, 0, D], [-W, 0, D]) }) }
  geo(g, M) { const v0 = this.nv, i0 = this.i.length; if (M) { this.pilha.push(this.M.clone()); this.M.multiply(M) } const P = g.attributes.position, N = g.attributes.normal; for (let k = 0; k < P.count; k++) this.vert(P.getX(k), P.getY(k), P.getZ(k), N.getX(k), N.getY(k), N.getZ(k)); if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(v0 + g.index.getX(k)); else for (let k = 0; k < P.count; k++) this.i.push(v0 + k); this._fim(v0, i0); if (M) this.M = this.pilha.pop(); g.dispose(); return this }
  tubo(pts, r = .02, seg = 32, rad = 6, fecha = false) { if (Massa.leve) { seg = Math.max(4, seg >> 1); rad = 4 } return this.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), fecha, 'centripetal'), seg, r, rad, fecha)) }
  // malha já pronta do escultor {p,n,c,m,i}
  crua(o) { const v0 = this.nv, i0 = this.i.length, e = this.M.elements; for (let k = 0; k < o.p.length; k += 3) { const x = o.p[k], y = o.p[k + 1], z = o.p[k + 2]; this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); this.n.push(o.n[k], o.n[k + 1], o.n[k + 2]); this.c.push(o.c[k], o.c[k + 1], o.c[k + 2]) } for (let k = 0; k < o.m.length; k++) this.m.push(o.m[k]); for (let k = 0; k < o.i.length; k++) this.i.push(v0 + o.i[k]); this.nv += o.p.length / 3; return this._fim(v0, i0) }
  get tris() { return this.i.length / 3 }
  pronta() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); const n = new Int8Array(this.n.length / 3 * 4); for (let k = 0, j = 0; k < this.n.length; k += 3, j += 4) { n[j] = this.n[k] * 127; n[j + 1] = this.n[k + 1] * 127; n[j + 2] = this.n[k + 2] * 127 } const ib = new THREE.InterleavedBuffer(n, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(this.m, 4)); g.setIndex(this.nv > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g }
}
// contorno de retângulo com cantos redondos, centrado
export const redondo = (w, d, r, x = 0, z = 0, seg = 5) => { const o = []; for (const [sx, sz, a] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let k = 0; k <= seg; k++) { const t = a + k / seg * PI / 2; o.push([x + sx * (w / 2 - r) + Math.cos(t) * r, z + sz * (d / 2 - r) + Math.sin(t) * r]) } return o };
export const roda = (r, x = 0, z = 0, seg = 40) => Array.from({ length: seg }, (_, k) => [x + Math.cos(k / seg * TAU) * r, z + Math.sin(k / seg * TAU) * r]);

// relógio de animações: tudo corre pelo dt de atualiza(), nunca por quadro
export class Relogio {
  constructor() { this.l = new Set(); this.vel = 1 }
  vai(dur, fn, curva = E.io) { return new Promise(ok => { const o = { t: 0, dur: Math.max(dur, 1e-4), fn, curva, ok }; this.l.add(o); fn(curva(0), 0) }) }
  espera(s) { return this.vai(s, () => { }) }
  passo(dt) { dt *= this.vel; for (const o of [...this.l]) { if (!this.l.has(o)) continue; o.t += dt; const k = Math.min(1, o.t / o.dur); o.fn(o.curva(k), k); if (k >= 1) { this.l.delete(o); o.ok(true) } } }
  // termina tudo já, no estado final
  acaba() { let g = 0; while (this.l.size && g++ < 60) for (const o of [...this.l]) { this.l.delete(o); o.fn(o.curva(1), 1); o.ok(false) } }
}
