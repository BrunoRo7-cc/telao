// Enfeites das peças: olhos, bocas, adesivos lisos, chapéus, rodas, vidros. Tudo assentado na forma esculpida por sondagem.
import * as THREE from 'three';
import { lin, PI, TAU, lim, mix } from './util.js';
import { B, sonda } from './formas.js';
import { movel } from './escultor.js';
const { sin, cos, max, min, abs, pow, hypot } = Math, V3 = (...a) => new THREE.Vector3(...a);
const LATAO = '#D8A440', OURO = '#F2C04A', ESC = '#2A1712';

// ── base: apontar para a forma e colar nela
const normal = (id, x, y, z, e = .004) => { const f = B[id].f; return V3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize() };
const FRENTE = [0, 0, -1], de = (x, y, d = FRENTE, z = 1) => d[2] ? [x, y, -d[2] * z] : [-d[0], y, x]; // origem da sonda para frente, trás ou lados
// adesivo: mancha de contorno exato. r(a) = raio no ângulo a; c = origem, d = direção em que é colado
export const elipse = (a, b, g = 0) => t => { t -= g; return 1 / hypot(cos(t) / a, sin(t) / b) };
export const quadro = (a, b, n = 4, g = 0) => t => { t -= g; return pow(pow(abs(cos(t)) / a, n) + pow(abs(sin(t)) / b, n), -1 / n) };
export const estrela = (r, k = 5) => t => { const w = ((t - PI / 2) / TAU * k % 1 + 1) % 1, u = abs(w - .5) * 2; return r * mix(.52, 1, u * u) };
function adesivo(m, id, c, d, r, cor, asp = .4, { al = .003, an = 4, seg = 28, met = 0, brilho = 0, so = null } = {}) {
  const D = V3(...d).normalize(), up = abs(D.y) > .9 ? V3(0, 0, 1) : V3(0, 1, 0), U = V3().crossVectors(D, up).normalize(), W = V3().crossVectors(U, D), C = V3(...c); m.cor(cor, asp, met, brilho);
  const v0 = m.nv, i0 = m.i.length; let ant = null;
  const pt = (R, a) => { const o = C.clone().addScaledVector(U, R * cos(a)).addScaledVector(W, R * sin(a)), h = sonda(id, o.x, o.y, o.z, D.x, D.y, D.z); if (h[3] > .02 || (so && !so(h[0], h[1], h[2]))) return null; const n = normal(id, h[0], h[1], h[2]); return [h[0] + n.x * al, h[1] + n.y * al, h[2] + n.z * al, n.x, n.y, n.z] };
  const meio = pt(0, 0); if (!meio) return m; m.vert(...meio); const bons = Array(seg).fill(meio);
  for (let k = 1; k <= an; k++) for (let s = 0; s < seg; s++) { const a = s / seg * TAU, p = pt(r(a) * k / an, a) || bons[s]; bons[s] = p; m.vert(...p) }
  for (let s = 0; s < seg; s++) { const t = (s + 1) % seg; m.i.push(v0, v0 + 1 + s, v0 + 1 + t); for (let k = 0; k < an - 1; k++) { const a = v0 + 1 + k * seg + s, b = v0 + 1 + k * seg + t, e = a + seg, f = b + seg; m.i.push(a, e, f, a, f, b) } }
  return m._fim(v0, i0)
}
const cola = (m, id, x, y, r, cor, asp, o = {}) => adesivo(m, id, de(x, y, o.d, o.z), o.d || FRENTE, r, cor, asp, o);
// linha macia sobre a superfície, por pontos [x,y] vistos de frente
const linha = (m, id, P, r = .0075, cor = ESC, d = FRENTE, seg = P.length * 4) => { const Q = P.map(([x, y]) => sonda(id, ...de(x, y, d), ...d)).filter(q => q[3] < .02).map(q => q.slice(0, 3)); if (Q.length < 3) return m; m.cor(cor, .4).tubo(Q, r, seg, 6); for (const q of [Q[0], Q[Q.length - 1]]) m.bola(r, ...q, 1, 6); return m };
const arco = (x, y, w, h, n = 9) => Array.from({ length: n }, (_, k) => { const u = k / (n - 1) * 2 - 1; return [x + u * w, y + h * u * u] });
const volta = (m, id, y, inc, r, cor, asp = .6) => { const P = []; for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, Y = y + inc * cos(a), q = sonda(id, sin(a), Y, cos(a), -sin(a), 0, -cos(a)); P.push(q.slice(0, 3)) } return m.cor(cor, asp).tubo(P, r, 56, 6, true) };
const parte = (m, k, fn) => { const v0 = m.nv; fn(); for (let i = v0; i < m.nv; i++) m.m[i * 4 + 3] = movel(k, 1); return m };
const em = (m, x, y, z, dir, fn, s = 1) => { const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(...dir).normalize()); m.pilha.push(m.M.clone()); m.M.multiply(new THREE.Matrix4().compose(V3(x, y, z), q, typeof s === 'number' ? V3(s, s, s) : V3(...s))); fn(m); m.M = m.pilha.pop(); return m }; // y local aponta para dir

// ── olho grande: esclera, íris em degradê, pupila e dois brilhos. Fica assentado no rosto e olha para a frente
function calota(m, eixo, a0, a1, esc, cor, asp, an = 4, seg = 26, e = 0) {
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(...eixo).normalize()); m.pilha.push(m.M.clone()); m.M.multiply(new THREE.Matrix4().compose(V3(), q, V3(esc, esc, esc))); const v0 = m.nv, i0 = m.i.length, f = typeof cor === 'function' ? cor : (m.cor(cor, asp, 0, e), null); if (f) m.cor('#ffffff', asp, 0, e);
  for (let k = 0; k <= an; k++) { const t = mix(a0, a1, k / an); for (let s = 0; s <= seg; s++) { const a = s / seg * TAU; if (f) m.C = f(k / an, a); m.vert(sin(t) * cos(a), sin(t) * sin(a), cos(t), sin(t) * cos(a), sin(t) * sin(a), cos(t)) } }
  for (let k = 0; k < an; k++) for (let s = 0; s < seg; s++) { const a = v0 + k * (seg + 1) + s, b = a + seg + 1; if (k || a0 > 0) m.i.push(a, b + 1, a + 1); m.i.push(a, b, b + 1) } m._fim(v0, i0); m.M = m.pilha.pop(); return m
}
const T3 = c => { const k = lin(c); return [k.r, k.g, k.b] };
// olho de filhote: quase todo íris, escuro e brilhante, com um traço grosso em cima. palp é a pálpebra de sono, fecha diz quanto desce
function olho(m, id, x, y, { r = .092, alt = 1.16, prof = .50, iris = '#5A2D12', clara = '#C97B34', pup = .74, ir = 1.22, frente = .48, dentro = .06, sobe = 0, palp = null, fecha = .55, cilio = 0, e = 0, aro = ESC } = {}) {
  const L = Math.sign(x) || 1, h = sonda(id, x, y, 1, 0, 0, -1), n = normal(id, h[0], h[1], h[2], .02), d = n.multiplyScalar(1 - frente).add(V3(0, .03, frente)).normalize(), X = V3().crossVectors(V3(0, 1, 0), d).normalize(), Y = V3().crossVectors(d, X), M = new THREE.Matrix4().makeBasis(X, Y, d);
  M.setPosition(h[0] - d.x * r * prof * .22, h[1] - d.y * r * prof * .22, h[2] - d.z * r * prof * .22); M.scale(V3(r, r * alt, r * prof)); m.pilha.push(m.M.clone()); m.M.multiply(M);
  const cI = T3(iris), cC = T3(clara), cE = T3('#0E0708'), cA = T3(aro), ax = [-L * dentro, sobe, 1], mi = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  calota(m, [0, 0, 1], 0, 1.42, 1, '#FFFDF8', .1, 7, 36);
  { const pel = B[id].tinta(h[0], h[1], h[2], 0, 0, 1)[0]; calota(m, [0, 0, 1], 1.38, 3.0, 1.035, () => pel, .42, 8, 36) } // por trás o olho tem a cor da pele, como uma bochecha
  calota(m, ax, 0, ir, 1.012, (k, a) => k > .94 ? cA : mi(cI, cC, lim(-sin(a) * .95 + .10) * lim(k * 1.25)), .05, 8, 36, e); calota(m, ax, 0, pup, 1.022, () => cE, .05, 4, 30);
  calota(m, [-.36, .50, 1], 0, .30, 1.035, '#FFFFFF', .2, 4, 20, 1.8); calota(m, [.36, -.44, 1], 0, .135, 1.035, '#FFFFFF', .2, 2, 14, 1.5);
  if (palp) { calota(m, [L * .31, 1, .10], 0, fecha, 1.06, palp, .42, 8, 36); calota(m, [L * .31, 1, .10], fecha - .02, fecha + .09, 1.075, aro, .45, 2, 36) }
  // traço de cima, mais grosso no meio e virado para fora
  if (!palp) { const P = [], N = 14; for (let k = 0; k <= N; k++) { const a = mix(.30, PI - .55, k / N), g = 1.0 - .02 * abs(k / N - .4); P.push([cos(a) * L * g, sin(a) * g, .20]) } m.cor(aro, .45).tubo(P, .075, 28, 7); for (const q of [P[0], P[N]]) m.bola(.075, ...q, 1, 8) }
  for (let k = 0; k < cilio; k++) { const a = mix(.85, .22, cilio > 1 ? k / (cilio - 1) : 0), c = cos(a) * L, s = sin(a); m.cor(aro, .4).barra([c * .98, s * .98, .25], [c * 1.40, s * 1.32 + .06, .30], .085, 6, .02) }
  m.M = m.pilha.pop(); return m
}
const olhos = (m, id, x, y, o) => { for (const s of [-1, 1]) olho(m, id, s * x, y, o) }, corado = (m, id, x, y, cor = '#FF8F86', a = .045, b = .029, o) => { for (const s of [-1, 1]) cola(m, id, s * x, y, elipse(a, b), cor, .5, { seg: 20, an: 3, ...o }) };
// boca aberta: metade de baixo de uma elipse, com língua
const sorrisao = (m, id, x, y, w, h, cor = '#6E1F2A') => { const D = (a, b, t) => t0 => { const s = sin(t0); return s > 0 ? min(1 / hypot(cos(t0) / a, s / b), t / max(s, .001)) : 1 / hypot(cos(t0) / a, s / b) }; cola(m, id, x, y, D(w, h, h * .16), cor, .45, { al: .003, seg: 36 }); cola(m, id, x, y - h * .62, elipse(w * .52, h * .28), '#FF7F8E', .4, { al: .0055, seg: 20, an: 3 }) };
const laco = (m, x, y, z, cor, cor2, s = 1) => m.em(x, y, z, 0, () => { m.cor(cor, .4); for (const L of [-1, 1]) m.em(L * .068, 0, 0, L * .2, () => m.bola(.066, 0, 0, 0, .78, 18), [1.05, 1, .5], 0, L * .14); m.cor(cor2, .4).bola(.034, 0, 0, .014, 1, 14) }, s, -.12);
const focinho = (m, id, y, w, cor = ESC) => { for (const s of [-1, 1]) linha(m, id, Array.from({ length: 7 }, (_, k) => { const a = PI * (1 + k / 6); return [s * w * .5 + cos(a) * w * .5, y + sin(a) * w * .42] }), .0068, cor) };

// ── rodas gordas: eixo em x, L = lado de fora
function pneu(m, x, y, z, R, w, aro, tampa, L, raios = 5) {
  em(m, x, y, z, [L, 0, 0], () => { const h = w / 2; m.cor('#2B2D38', .62).torno([[R * .55, -h * .8], [R * .80, -h], [R * .95, -h * .72], [R, -h * .25], [R, h * .25], [R * .95, h * .72], [R * .80, h], [R * .62, h * .86]], 34); m.cor(aro, .3).torno([[R * .64, h * .84], [R * .60, h * 1.02], [R * .53, h * .92], [R * .48, h * .62], [0, h * .62]], 28); m.cor(tampa, .22).torno([[R * .24, h * .6], [R * .22, h * .98], [R * .13, h * 1.14], [0, h * 1.18]], 18); m.cor(tampa, .25); for (let k = 0; k < raios; k++) { const a = k / raios * TAU; m.bola(R * .068, cos(a) * R * .37, h * .66, sin(a) * R * .37, 1, 8) } m.cor(aro, .4).torno([[0, -h * .8], [R * .56, -h * .8]], 20) })
}
const farol = (m, x, y, z, r, d = [0, 0, 1], luz = '#FFF3C4', aro = '#E9EEF5') => em(m, x, y, z, d, () => { m.cor(aro, .15, .9).torno([[r * .75, -r * .5], [r * 1.02, -r * .3], [r * 1.10, r * .02], [r * 1.02, r * .18], [r * .9, r * .16]], 26); m.cor(luz, .08, 0, 2.6).torno([[r * .92, r * .12], [r * .74, r * .34], [r * .42, r * .48], [0, r * .53]], 24) });
const VID = '#4FB4E6', BR = '#DDF6FF';

// ───────── o que cada peça ganha por cima da escultura
export const ENFEITES = {
  capivara(m, id) {
    olhos(m, id, .142, .800, { r: .078, alt: 1.08, palp: '#C98A4E', fecha: .80, frente: .60 }); for (const s of [-1, 1]) adesivo(m, id, [s, .690, .28], [-s, 0, -.25], elipse(.034, .024), '#FF8E72', .5, { seg: 20, an: 3 });
    cola(m, id, 0, .706, quadro(.092, .040, 3), '#3A1E14', .22); for (const s of [-1, 1]) cola(m, id, s * .044, .702, elipse(.014, .017), '#170A07', .3, { al: .006, seg: 12, an: 2 }); linha(m, id, [[0, .676], [0, .655], [0, .636]], .006, ESC); linha(m, id, arco(0, .628, .10, .030), .0072);
    m.em(.02, .945, -.075, 0, () => { m.cor('#F5D27E', .6).torno([[0, 0], [.30, -.012], [.345, .006], [.352, .02], [.335, .028], [.215, .026], [.205, .07], [.19, .125], [.145, .158], [.07, .164], [0, .155]], 44); m.cor('#1FA08F', .4).torno([[.217, .022], [.224, .03], [.219, .068], [.207, .074]], 44); m.cor('#D9AE55', .65); for (const [r, y] of [[.25, .026], [.29, .0265], [.325, .0275]]) m.torno([[r - .005, y], [r, y + .005], [r + .005, y]], 44); em(m, .19, .065, .115, [.8, .5, .6], () => { m.cor('#FF6F91', .4); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; m.bola(.026, cos(a) * .032, 0, sin(a) * .032, .55, 10) } m.cor('#FFD84A', .4).bola(.02, 0, .01, 0, .8, 10) }) }, .80, -.10, -.09)
  },
  onca(m, id) {
    olhos(m, id, .140, .722, { r: .094, iris: '#23702F', clara: '#B9E35A' }); corado(m, id, .235, .635, '#FF8C6B');
    cola(m, id, 0, .672, t => { const s = sin(t); return .036 * (s > 0 ? 1 / hypot(cos(t), s / .55) : 1 / (abs(cos(t)) * .95 + abs(s) * 1.15)) }, '#E8637A', .25, { seg: 24 }); linha(m, id, [[0, .645], [0, .632], [0, .618]], .006, ESC); focinho(m, id, .618, .078);
    for (const s of [-1, 1]) for (const [x, y] of [[.085, .628], [.11, .645], [.11, .612]]) cola(m, id, s * x, y, elipse(.0075, .0075), '#7A3E1F', .5, { seg: 8, an: 1 });
    // pintas: anéis abertos no corpo, riscos no alto da cabeça
    for (const s of [-1, 1]) for (const [x, y, w, g] of [[.055, .90, .016, .35], [.125, .885, .016, .7], [.0, .855, .013, 0]]) if (x || s > 0) cola(m, id, s * x, y, elipse(w, .034, -s * g), '#3A1D0E', .4, { seg: 16, an: 2 });
    const fora = (x, y, z) => B.onca.rabo(x, y, z) > .02, ro = (c, d, r) => { adesivo(m, id, c, d, t => r * (1 + .13 * sin(t * 3 + c[1] * 40)), '#3A1D0E', .42, { seg: 18, an: 2, so: fora }); adesivo(m, id, c, d, t => r * .56 * (1 + .1 * sin(t * 2)), '#E07F12', .42, { al: .0055, seg: 14, an: 2, so: fora }) };
    const P = [0, .25, -.02]; for (const s of [-1, 1]) for (const [az, y, r] of [[1.15, .33, .036], [1.55, .19, .042], [2.05, .33, .040], [2.5, .18, .040], [2.75, .35, .034], [1.0, .15, .034]]) { const d = [-s * sin(az), 0, -cos(az)]; ro([P[0] - d[0], y, P[2] - d[2]], d, r) }
    for (const s of [-1, 1]) for (const [az, y, r] of [[1.35, .80, .036], [1.9, .70, .040], [2.4, .84, .040], [2.7, .66, .036]]) { const d = [-s * sin(az), 0, -cos(az)]; ro([-d[0], y, -d[2]], d, r) }
  },
  tucano(m, id) {
    for (const s of [-1, 1]) cola(m, id, s * .155, .735, elipse(.105, .115), '#2FA4F2', .35, { seg: 40, an: 7, so: (X, Y, Z) => B[id].bico(X, Y, Z) > .008 }); cola(m, id, 0, .43, t => 1 / hypot(cos(t) / .165, sin(t) / (sin(t) > 0 ? .20 : .17)), '#FFF3C4', .4, { seg: 40, an: 9, al: .004, so: (X, Y, Z) => B[id].bico(X, Y, Z) > .008 && Z > 0 }); cola(m, id, 0, .235, quadro(.10, .022, 2.4), '#E8362B', .4, { al: .0055 });
    olhos(m, id, .158, .735, { r: .086, iris: '#3A1C0C', clara: '#A85F22', frente: .5 }); linha(m, id, [[-.105, .655], [-.09, .63], [-.05, .615], [0, .61], [.05, .615], [.09, .63], [.105, .655]], .006, '#8A2417');
    volta(m, id, .895, .02, .016, '#7A4526'); for (const s of [-1, 1]) { const q = sonda(id, s * .082, .915, 1, 0, 0, -1), n = normal(id, q[0], q[1], q[2], .02); em(m, q[0], q[1], q[2] - .006, [n.x, n.y * .8, n.z], () => { m.cor('#F0B63C', .2, 1).torno([[.066, -.03], [.078, -.012], [.078, .022], [.066, .034], [.056, .028]], 28); m.cor('#8FE6F5', .05).torno([[.058, .016], [.036, .034], [0, .04]], 24); m.cor('#FFFFFF', .1).em(-.02, .036, -.022, .7, () => m.bola(.013, 0, 0, 0, .3, 8), [1.7, 1, .7]) }) } m.cor('#F0B63C', .25, 1).barra([-.02, .925, .225], [.02, .925, .225], .012, 8)
  },
  jacare(m, id) {
    olhos(m, id, .135, .872, { r: .090, alt: 1.06, iris: '#B5620A', clara: '#FFE04A' }); corado(m, id, .205, .70, '#FF9A7A', .036, .024);
    for (const s of [-1, 1]) { cola(m, id, s * .072, .742, elipse(.014, .011), '#1D4A26', .4, { seg: 12, an: 2 }); m.cor('#FFFDF2', .2); for (const [x, z] of [[.112, .355], [.153, .21]]) em(m, s * x, .612, z, [0, -1, 0], () => m.torno([[0, -.012], [.021, -.008], [.017, .014], [.006, .034], [0, .036]], 12)) }
    const P = []; for (let k = 0; k <= 24; k++) { const a = -1.75 + 3.5 * k / 24, q = sonda(id, sin(a) * .8, .606 + (abs(a) > 1.2 ? (abs(a) - 1.2) * .16 : 0), .12 + cos(a) * .8, -sin(a), 0, -cos(a)); P.push(q.slice(0, 3)) } m.cor('#1D4A26', .4).tubo(P, .0068, 60, 6);
    for (const y of [.36, .28, .20]) linha(m, id, arco(0, y, .10, .012), .005, '#DDBE6A'); laco(m, 0, .475, .205, '#F0403A', '#FFD84A', 1.1)
  },
  tatu(m, id) {
    olhos(m, id, .122, .695, { r: .086, iris: '#4A2470', clara: '#B679E8' }); corado(m, id, .165, .625, '#FF8C86', .034, .024); linha(m, id, arco(0, .565, .055, .02, 7), .0065);
    for (const y of [.36, .28, .20]) linha(m, id, arco(0, y, .13, .012), .0055, '#E0A183');
    m.em(0, .815, .045, 0, () => { m.cor('#FFC91F', .25).torno([[0, -.01], [.225, -.016], [.25, -.006], [.246, .012], [.222, .018], [.216, .06], [.185, .115], [.12, .155], [.05, .168], [0, .17]], 40); m.cor('#FFB400', .3); for (const x of [-.075, 0, .075]) m.em(x, 0, 0, 0, () => m.tubo([[0, .10 + (x ? -.01 : 0), -.18], [0, .165 - abs(x) * .25, -.08], [0, .178 - abs(x) * .3, 0], [0, .165 - abs(x) * .25, .08], [0, .10 + (x ? -.01 : 0), .18]], .016, 18, 8)); m.cor('#FFC91F', .25).em(0, -.004, .215, 0, () => m.bola(.12, 0, 0, 0, .12, 22), [1.15, 1, .62]); em(m, 0, .075, .215, [0, .12, 1], () => { m.cor('#59617A', .3, .6).torno([[.05, -.03], [.056, 0], [.05, .02], [.042, .018]], 22); m.cor('#FFFBE0', .1, 0, 3).torno([[.043, .014], [.024, .026], [0, .03]], 18) }) }, 1, .02)
  },
  mico(m, id) {
    olhos(m, id, .100, .735, { r: .088, iris: '#6B2F0E', clara: '#F0A040' }); corado(m, id, .155, .655, '#FF7F6E', .034, .024); for (const s of [-1, 1]) cola(m, id, s * .014, .672, elipse(.008, .006, s * .5), '#8A4636', .5, { seg: 10, an: 1 }); sorrisao(m, id, 0, .634, .056, .042);
    for (const s of [-1, 1]) linha(m, id, [[s * .055, .855], [s * .09, .868], [s * .125, .858]], .0085, '#C2540C');
    m.em(0, .285, .275, 0, () => { m.cor(OURO, .16, .9).torno([[0, -.018], [.098, -.018], [.106, -.008], [.106, .008], [.098, .018], [.084, .018], [.080, .009], [0, .009]], 36); m.cor('#FFE08A', .2, .8).torno([[.078, .0095], [0, .011]], 5); m.cor(OURO, .16, .9); m.caixa(.014, .012, .075, -.02, .009, 0, .003); m.caixa(.014, .012, .075, .02, .009, 0, .003); m.caixa(.075, .012, .014, 0, .009, .012, .003) }, 1, PI / 2 - .1)
  },
  preguica(m, id) {
    cola(m, id, 0, .675, quadro(.235, .158, 2.4), '#FFEBCB', .45, { seg: 44, an: 9, al: .004 }); for (const s of [-1, 1]) cola(m, id, s * .150, .675, elipse(.112, .058, -s * .62), '#7A5236', .45, { seg: 30, al: .0075, an: 5 });
    olhos(m, id, .122, .695, { r: .080, alt: 1.05, palp: '#7A5236', fecha: .86, frente: .7 }); for (const [x, y, r] of [[-.09, .985, .040], [.05, 1.055, .034], [.17, 1.10, .036], [.085, .965, .030], [.285, 1.03, .030]]) cola(m, id, x, y, estrela(r), '#FFD84A', .35, { seg: 40, an: 3, al: .004 }); cola(m, id, 0, .655, quadro(.045, .031, 2.4), '#3A221A', .22, { al: .009, seg: 22 }); linha(m, id, arco(0, .585, .115, .040), .0078); corado(m, id, .175, .595, '#FF9E8A', .034, .022, { al: .008 })
  },
  quati(m, id) {
    for (const s of [-1, 1]) { cola(m, id, s * .140, .735, elipse(.118, .080, -s * .55), '#4A2718', .42, { seg: 32, an: 5, al: .004 }); cola(m, id, s * .098, .842, elipse(.030, .020, s * .3), '#FFEBCB', .45, { seg: 16, an: 2 }); cola(m, id, s * .215, .655, elipse(.040, .026, s * .4), '#FFEBCB', .45, { seg: 18, an: 2 }) }
    olhos(m, id, .130, .742, { r: .086, iris: '#6B3410', clara: '#F0A03A' }); m.cor('#26130E', .15).em(0, .722, .455, 0, () => m.bola(.044, 0, 0, 0, .82, 18), [1.15, 1, .8]); m.cor('#FFFFFF', .2).bola(.009, -.014, .748, .478, .7, 8);
    { const P = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => { const a = -1.15 + 2.3 * k / 8, q = sonda(id, sin(a) * .7, .618 + .022 * a * a, .28 + cos(a) * .6, -sin(a), 0, -cos(a)); return q.slice(0, 3) }); m.cor(ESC, .4).tubo(P, .0066, 30, 6) }
    for (const s of [-1, 1]) { const P = [[.155, .47], [.16, .42], [.155, .36], [.145, .30], [.15, .22]].map(([x, y]) => sonda(id, s * x, y, 1, 0, 0, -1).slice(0, 3)); m.cor('#19A38C', .55).tubo(P, .024, 20, 8); const q = sonda(id, s * .156, .385, 1, 0, 0, -1); m.cor(OURO, .25, .8).caixa(.055, .034, .022, q[0], q[1] - .017, q[2] + .012, .008) }
    m.cor(OURO, .3, .7).em(0, .275, -.37, 0, () => m.caixa(.03, .04, .012, 0, -.02, 0, .004))
  },
  dragao(m, id) {
    olhos(m, id, .145, .765, { r: .096, iris: '#146B44', clara: '#8FF0A0' }); corado(m, id, .235, .665, '#FF9468', .040, .026); for (const s of [-1, 1]) cola(m, id, s * .068, .712, elipse(.013, .011), '#7A1420', .4, { seg: 12, an: 2 });
    linha(m, id, arco(0, .600, .115, .032), .0074, '#5A1018'); for (const s of [-1, 1]) { const q = sonda(id, s * .082, .612, 1, 0, 0, -1); m.cor('#FFFDF2', .2); em(m, q[0], q[1], q[2] - .004, [0, -1, .1], () => m.torno([[0, -.008], [.017, -.006], [.012, .014], [0, .032]], 10)) }
    for (const y of [.37, .29, .21, .13]) linha(m, id, arco(0, y, .105, .014), .0055, '#E0A958')
  },
  unicornio(m, id) {
    olhos(m, id, .155, .752, { r: .092, iris: '#4B2DB0', clara: '#C99BFF', cilio: 3, aro: '#4A2A5E' }); corado(m, id, .215, .665, '#FF9EC4', .040, .027); for (const s of [-1, 1]) cola(m, id, s * .055, .665, elipse(.011, .014), '#D9779C', .45, { seg: 12, an: 2 }); linha(m, id, arco(0, .595, .060, .024), .0072, '#A8456E');
    em(m, .0, .985, .075, [0, .93, .36], () => { const p = []; for (let k = 0; k <= 8; k++) p.push([.062 * (1 - k / 8) + .004, .27 * k / 8 - .02]); p[8][0] = 0; m.cor('#FFCF4A', .16, .75).torno(p, 22); const P = []; for (let k = 0; k <= 40; k++) { const t = k / 40, a = t * TAU * 3.4, r = .062 * (1 - t) + .003; P.push([cos(a) * r, .27 * t * .94 - .012, sin(a) * r]) } m.cor('#FFF1B8', .15, .5).tubo(P, .011, 90, 6) });
    volta(m, id, .455, .0, .019, '#A66BF0', .45); em(m, 0, .425, .205, [0, .12, 1], () => { m.cor(OURO, .18, .8); const S = []; for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = k % 2 ? .026 : .054; S.push([cos(a) * r, sin(a) * r]) } m.em(0, .008, 0, PI, () => m.prisma(S, .026), 1, PI / 2) })
  },
  fenix(m, id) {
    olhos(m, id, .148, .755, { r: .094, iris: '#A32018', clara: '#FFB52E', cilio: 2, aro: '#5A1414' }); corado(m, id, .215, .665, '#FF5E4A', .040, .027);
    em(m, 0, .695, .245, [0, -.22, 1], () => m.cor('#FFC020', .25).torno([[0, -.04], [.066, -.03], [.062, .01], [.040, .06], [.014, .092], [0, .097]], 20), [1.1, 1, .85]); linha(m, id, [[-.06, .672], [-.045, .655], [-.03, .650]], .006, '#8A2417'); linha(m, id, [[.06, .672], [.045, .655], [.03, .650]], .006, '#8A2417');
    for (const [x, y] of [[-.07, .34], [.07, .34], [0, .30], [-.055, .245], [.055, .245]]) linha(m, id, arco(x, y, .026, .014, 5), .006, '#F2A93A')
  },
  boitata(m, id) {
    olhos(m, id, .150, .770, { r: .098, iris: '#D92E14', clara: '#FFE23A', e: 1.35, pup: .62, aro: '#07363C' }); corado(m, id, .225, .665, '#FF9A5A', .036, .024); for (const s of [-1, 1]) cola(m, id, s * .058, .728, elipse(.011, .009), '#07363C', .4, { seg: 10, an: 2 });
    linha(m, id, arco(0, .628, .135, .036, 11), .0074, '#07363C'); for (const s of [-1, 1]) { const q = sonda(id, s * .062, .634, 1, 0, 0, -1); m.cor('#FFFDF2', .2); em(m, q[0], q[1], q[2] - .004, [0, -1, .1], () => m.torno([[0, -.008], [.014, -.006], [.010, .014], [0, .032]], 10)) }
    const q = sonda(id, 0, .622, 1, 0, 0, -1); m.cor('#FF4F6E', .35).tubo([[0, .622, q[2] - .01], [0, .600, q[2] + .035], [0, .605, q[2] + .062]], .010, 12, 6); for (const s of [-1, 1]) m.tubo([[0, .603, q[2] + .055], [s * .012, .606, q[2] + .075], [s * .026, .618, q[2] + .09]], .007, 8, 6)
  },
  boto(m, id) {
    olhos(m, id, .172, .765, { r: .086, iris: '#5A2A6E', clara: '#D98AE0', frente: .5, aro: '#5E1F42' }); corado(m, id, .225, .68, '#FF5C93', .036, .024);
    { const P = []; for (let k = 0; k <= 20; k++) { const u = k / 20 * 2 - 1, a = u * 1.95, q = sonda(id, sin(a) * .8, .648 + max(0, abs(a) - 1.2) * .10, .22 + cos(a) * .8, -sin(a), 0, -cos(a)); P.push(q.slice(0, 3)) } m.cor('#B83A6E', .4).tubo(P, .0068, 60, 6) }
    m.em(.0, .905, -.03, 0, () => { m.cor('#FFFFFF', .5).torno([[0, -.01], [.285, -.022], [.325, -.004], [.330, .012], [.312, .018], [.205, .014], [.198, .075], [.178, .135], [.12, .150], [.05, .138], [0, .134]], 44); m.cor('#E8323F', .4).torno([[.207, .012], [.214, .02], [.209, .060], [.200, .066]], 44); em(m, .175, .055, .125, [.75, .25, .6], () => { m.cor('#FF4157', .4); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; m.bola(.027, cos(a) * .034, 0, sin(a) * .034, .6, 10) } m.cor('#FFD84A', .4).bola(.021, 0, .012, 0, .8, 10) }) }, 1, -.12, .14)
  },
  // ── veículos
  carro(m, id) {
    for (const [k, z] of [[1, .245], [2, -.245]]) parte(m, k, () => { for (const L of [-1, 1]) pneu(m, L * .262, .145, z, .142, .125, '#FFF1D2', '#F0402F', L) });
    const v = { al: .004, an: 6, seg: 40 }; cola(m, id, 0, .528, quadro(.172, .052, 4), VID, .06, v); cola(m, id, 0, .525, quadro(.15, .052, 4), VID, .06, { ...v, d: [0, 0, 1] }); for (const s of [-1, 1]) { const d = [-s, 0, 0]; adesivo(m, id, [s, .515, .035], d, quadro(.085, .064, 3.6), VID, .06, v); adesivo(m, id, [s, .515, -.155], d, quadro(.075, .064, 3.6), VID, .06, v); adesivo(m, id, [s, .33, -.03], d, quadro(.028, .008, 3), '#E9EEF5', .2, { seg: 16, an: 1, met: .8, al: .007 }) }
    for (const x of [-.09, -.045]) cola(m, id, x, .530, quadro(x < -.06 ? .014 : .007, .034, 3, -.45), BR, .1, { al: .007, seg: 14, an: 2 });
    for (const s of [-1, 1]) { const q = sonda(id, s * .185, .335, 1, 0, 0, -1); farol(m, q[0], q[1], q[2] + .006, .058, [s * .12, .06, 1]); const t = sonda(id, s * .19, .34, -1, 0, 0, 1); em(m, t[0], t[1], t[2] - .002, [0, 0, -1], () => m.cor('#FF5A4A', .15, 0, 1.8).torno([[0, -.01], [.036, -.01], [.034, .012], [.018, .022], [0, .024]], 18)) }
    cola(m, id, 0, .300, t => { const s = sin(t); return s > 0 ? min(1 / hypot(cos(t) / .095, s / .05), .014 / max(s, .001)) : 1 / hypot(cos(t) / .095, s / .045) }, '#5A1512', .4, { seg: 36 }); for (const [y, z] of [[.205, 1], [.205, -1]]) { const P = [-.23, -.15, -.07, 0, .07, .15, .23].map(x => { const q = sonda(id, x, y, z, 0, 0, -z); return [q[0], q[1], q[2] + z * .012] }); m.cor('#E9EEF5', .18, .85).tubo(P, .024, 26, 10); for (const p of [P[0], P[6]]) m.bola(.024, ...p, 1, 10) }
    // bagageiro e prancha
    m.cor('#C9D2DE', .2, .9); for (const z of [.06, -.17]) m.tubo([[-.165, .625, z], [-.15, .69, z], [0, .697, z], [.15, .69, z], [.165, .625, z]], .0115, 18, 8);
    const prancha = (r, y, cor) => m.cor(cor, .2).em(0, .728 + y, -.04, .10, () => m.bola(r, 0, 0, 0, .19, 30), [.52, 1, 1.62]); prancha(.235, 0, '#19B8A6'); m.em(0, .728, -.04, .10, () => { const M = (x, w, c) => { const v0 = m.nv, i0 = m.i.length; m.cor(c, .2); for (let k = 0; k <= 16; k++) { const z = mix(-.355, .355, k / 16), lar = .1222 * Math.sqrt(max(0, 1 - (z / .3807) ** 2)); for (const s of [0, 1]) { const X = lim(x + (s - .5) * w, -lar * .9, lar * .9), Y = .04465 * Math.sqrt(max(0, 1 - (X / .1222) ** 2 - (z / .3807) ** 2)) + .0025; m.vert(X, Y, z, 0, 1, 0) } } for (let k = 0; k < 16; k++) { const a = v0 + k * 2; m.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } m._fim(v0, i0) }; M(0, .045, '#FFF6DF'); M(.05, .018, '#FFC93C'); M(-.05, .018, '#FFC93C') })
  },
  moto(m, id) {
    for (const [k, z] of [[1, .245], [2, -.245]]) parte(m, k, () => { for (const L of [-1, 1]) pneu(m, L * .042, .165, z, .163, .086, '#FFF1D2', '#FFC93C', L, 5) });
    for (const s of [-1, 1]) adesivo(m, id, [s, .500, .06], [-s, 0, 0], elipse(.090, .050, s * .25), '#FFF1D2', .22, { an: 5, seg: 32 });
    // guidão curto de punhos gordos, retrovisores redondos e farolão
    m.cor('#C9D2DE', .18, .9).tubo([[-.225, .765, .13], [-.14, .775, .175], [0, .715, .19], [.14, .775, .175], [.225, .765, .13]], .018, 30, 8); for (const s of [-1, 1]) { m.cor('#F0603C', .5).barra([s * .175, .774, .155], [s * .270, .750, .095], .033, 14); m.bola(.036, s * .272, .749, .093, 1, 14); m.cor('#C9D2DE', .18, .9).barra([s * .13, .772, .175], [s * .175, .865, .165], .010, 6); em(m, s * .178, .895, .160, [0, .05, -1], () => { m.cor('#2E7BF0', .2).torno([[0, -.034], [.036, -.026], [.050, 0], [.046, .010]], 24); m.cor('#DDF6FF', .04, .6).torno([[.046, .009], [0, .013]], 24) }) }
    farol(m, 0, .590, .345, .098, [0, .08, 1]); for (const s of [-1, 1]) { const q = sonda(id, s * .125, .500, 1, 0, 0, -1); m.cor('#FFB02E', .2, 0, 1.6).bola(.024, q[0], q[1], q[2], 1, 12) }
    for (const s of [-1, 1]) { m.cor('#F2C04A', .25, .8).caixa(.016, .040, .034, s * .246, .355, -.225, .006); em(m, s * .140, .165, -.10, [s * .12, .12, -1], () => { m.cor('#C9D2DE', .15, .95).torno([[0, -.06], [.030, -.05], [.034, .04], [.046, .13], [.046, .19], [.038, .20], [.030, .19], [.028, .12]], 20) }); m.cor('#59617A', .4, .5).barra([s * .10, .185, .02], [s * .205, .180, .02], .022, 12); m.bola(.022, s * .205, .180, .02, 1, 10) }
    { const q = sonda(id, 0, .455, -1, 0, 0, 1); em(m, 0, .455, q[2], [0, .1, -1], () => m.cor('#FF5A4A', .15, 0, 2).torno([[0, -.02], [.046, -.012], [.042, .016], [0, .030]], 20)) }
  },
  barco(m, id) {
    const jan = (c, d, r) => { adesivo(m, id, c, d, elipse(r * 1.25, r * 1.25), '#F2B632', .2, { met: .7, seg: 26, an: 2 }); adesivo(m, id, c, d, elipse(r, r), VID, .05, { al: .006, seg: 24, an: 2 }) }; cola(m, id, 0, .505, quadro(.120, .050, 4), VID, .05, { seg: 34, z: .25 }); for (const x of [-.07, -.04]) cola(m, id, x, .508, quadro(x < -.05 ? .011 : .006, .032, 3, -.4), BR, .1, { al: .006, seg: 12, an: 1, z: .25 }); for (const s of [-1, 1]) { jan([s, .50, -.14], [-s, 0, 0], .036); for (const z of [.18, .02, -.14]) jan([s, .235, z], [-s, 0, 0], .026) }
    // boia, mastro com bandeira, corrimão da proa e fumaça gorda
    for (const L of [-1, 1]) em(m, L * .172, .492, .005, [L, .02, 0], () => { for (let k = 0; k < 8; k++) m.cor(k % 2 ? '#FFFFFF' : '#FF5A3C', .35).geo(new THREE.TorusGeometry(.052, .020, 10, 6, TAU / 8), new THREE.Matrix4().makeRotationX(PI / 2).multiply(new THREE.Matrix4().makeRotationZ(k * TAU / 8))) });
    m.cor('#D99A56', .5).barra([0, .42, .335], [0, .70, .345], .0105, 8); m.cor('#FFC93C', .3).bola(.018, 0, .705, .345, 1, 10); m.cor('#FFC93C', .5); { const w = z => .012 * sin(z * 38), F = []; const v0 = m.nv, i0 = m.i.length; for (const f of [1, -1]) for (let k = 0; k <= 6; k++) { const t = k / 6, z = .335 - t * .13; for (const s of [0, 1]) m.vert(w(t * .17), .685 - (s ? .10 - t * .045 : t * .045), z, f, 0, 0) } for (const [o, f] of [[0, 1], [14, 0]]) for (let k = 0; k < 6; k++) { const a = v0 + o + k * 2; f ? m.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : m.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } m._fim(v0, i0) }
    m.cor('#FFFFFF', .85); for (const [x, y, z, r] of [[0, .845, -.155, .052], [.035, .905, -.185, .064], [-.02, .965, -.225, .050], [.03, 1.01, -.26, .034]]) m.bola(r, x, y, z, .92, 16); farol(m, 0, .662, .10, .036); m.cor('#F2B632', .3, .6); for (const s of [-1, 1]) m.bola(.022, s * .19, .372, .17, 1, 10)
  },
  aviao(m, id) {
    parte(m, 1, () => { m.cor('#F0402F', .2).em(0, .43, .392, 0, () => m.torno([[0, -.02], [.060, -.02], [.062, .01], [.045, .06], [.018, .092], [0, .097]], 22), 1, PI / 2); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; m.cor(k % 1 ? '#fff' : '#FFF8EA', .25).em(cos(a) * .135, .43 + sin(a) * .135, .418, 0, () => m.bola(.118, 0, 0, 0, .33, 18), [1, 1, .16], 0, a); m.cor('#F0402F', .25).em(cos(a) * .222, .43 + sin(a) * .222, .418, 0, () => m.bola(.034, 0, 0, 0, 1.05, 12), [1, 1, .62], 0, a) } });
    m.cor('#F0402F', .22).em(0, .43, .335, 0, () => m.torno([[.150, -.035], [.168, -.03], [.166, .012], [.140, .045], [.10, .055], [0, .055]], 34), 1, PI / 2); parte(m, 2, () => { for (const L of [-1, 1]) pneu(m, L * .200, .115, .12, .108, .085, '#FFF1D2', '#F0402F', L) });
    m.cor('#5CC4F0', .05).em(0, .585, .02, 0, () => m.bola(.128, 0, 0, 0, .86, 28), [.98, 1, 1.38]); m.cor('#FFF8EA', .25).em(0, .575, .02, 0, () => m.geo(new THREE.TorusGeometry(.126, .017, 8, 40), new THREE.Matrix4().makeRotationX(PI / 2)), [.99, 1, 1.38]); m.tubo([[0, .575, .198], [0, .655, .13], [0, .696, .02], [0, .655, -.10], [0, .575, -.158]], .012, 24, 6); m.cor('#FFFFFF', .1).em(-.058, .655, .10, .5, () => m.bola(.026, 0, 0, 0, .7, 10), [.6, 1, 1.4], -.5, .5);
    for (const s of [-1, 1]) { const d = [-s, 0, 0]; for (const z of [-.11, -.20]) adesivo(m, id, [s, .475, z], d, elipse(.026, .026), VID, .05, { seg: 20, an: 2 }); farol(m, s * .53, .455, .055, .022, [s, 0, .2], s > 0 ? '#7CFF9A' : '#FF6A5A') } m.cor('#59617A', .4).barra([0, .42, -.36], [0, .31, -.42], .012, 8); m.cor('#2B2D38', .6).bola(.038, 0, .29, -.42, 1, 14)
  },
  balao(m, id) {
    // pano em doze gomos cheios, cada um com a sua cor
    const G = 12, S = 4, N = 22, C = ['#7BCB3F', '#FFF6DF', '#FFC93C', '#FFF6DF'], pf = t => { const a = -PI / 2 + t * PI, r = cos(a) * .40, y = sin(a); return y < -.15 ? [mix(.105, .3955, pow(lim((y + 1) / .85), .72)), .885 + y * .37] : [r, .885 + y * .37] };
    for (let g = 0; g < G; g++) { m.cor(C[g % 4], .38); const v0 = m.nv, i0 = m.i.length, P = (t, s) => { const [r, y] = pf(t), b = 1 + .055 * sin(s * PI), a = (g + s) / G * TAU; return V3(sin(a) * r * b, y, cos(a) * r * b) }; for (let k = 0; k <= N; k++) for (let s = 0; s <= S; s++) { const t = k / N * .995, u = s / S, p = P(t, u), a = P(min(.999, t + .01), u).sub(P(max(0, t - .01), u)), b = P(t, u + .02).sub(P(t, u - .02)), n = b.cross(a).normalize(); m.vert(p.x, p.y, p.z, n.x, n.y, n.z) } for (let k = 0; k < N; k++) for (let s = 0; s < S; s++) { const a = v0 + k * (S + 1) + s, b = a + S + 1; m.i.push(a, a + 1, b + 1, a, b + 1, b) } m._fim(v0, i0) }
    m.cor('#4E9F2E', .4).em(0, 1.248, 0, 0, () => m.torno([[.0, .012], [.07, .004], [.075, -.006]].reverse(), 24)); m.cor('#FFC93C', .3).bola(.026, 0, 1.268, 0, 1, 12); m.cor('#4E9F2E', .45).torno([[.112, .505], [.122, .515], [.122, .545], [.112, .555]], 30); m.cor('#4A3A2A', .9).torno([[.108, .52], [0, .53]], 24);
    // bandeirolas em volta da barriga
    const y0 = .80, R = a => .397 * (1 + .055 * abs(sin(a * G / 2))) + .010; m.cor('#D9562B', .4).tubo(Array.from({ length: 48 }, (_, k) => { const a = k / 48 * TAU; return [sin(a) * R(a), y0 + .012 * cos(a * 12), cos(a) * R(a)] }), .0075, 96, 5, true); for (let k = 0; k < 24; k++) { const a = (k + .5) / 24 * TAU, r = R(a) + .004; m.cor(['#F0402F', '#2E9CE0', '#FF78B4'][k % 3], .45).em(sin(a) * r, y0 - .006, cos(a) * r, a, () => m.prisma([[-.034, 0], [.034, 0], [0, -.068]], .010), 1, .10) }
    m.cor('#8A5A2E', .7); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.barra([x * .148, .245, z * .148], [x * .080, .515, z * .080], .0085, 6); m.cor('#59617A', .3, .7).torno([[0, .335], [.045, .335], [.05, .36], [.036, .385], [.03, .385]], 18); for (const s of [-1, 1]) m.barra([s * .125, .335, 0], [s * .03, .35, 0], .007, 6);
    m.cor('#FFB02E', .4, 0, 4.2).torno([[0, .38], [.030, .395], [.034, .42], [.018, .465], [0, .50]], 14); m.cor('#F0402F', .45).em(0, .175, .168, 0, () => m.prisma([[-.075, .052], [.075, .052], [.075, -.018], [0, -.062], [-.075, -.018]], .014)); m.cor('#FFF6DF', .4).em(0, .175, .177, 0, () => { const S = []; for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = k % 2 ? .018 : .038; S.push([cos(a) * r, sin(a) * r]) } m.prisma(S, .012) })
  },
};
