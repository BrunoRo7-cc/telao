// Peças que mais de um lugar usa: bichos da plateia, árvores, casas, toldos, frutas, varais, vasos.
import { PAD, MOV, PI, TAU, lin, corL, mix, lim } from './util.js';
export const ROUPAS = ['#e8452c', '#1f8fe0', '#f5b51b', '#2fae5b', '#9a4fd6', '#ff7fb0', '#ff8a2a', '#19b5b0', '#f4efe2', '#c2245a'].map(corL);
const ESPECIES = {
  sapo: { pele: '#6cab3e', cara: '#d8e59a' }, capivara: { pele: '#a8703f', cara: '#7d4d2b' }, arara: { pele: '#2676d2', cara: '#f6c22c' }, mico: { pele: '#e88a2c', cara: '#f6d2a0' },
  onca: { pele: '#f0b040', cara: '#fff0d0' }, coruja: { pele: '#8b6a4c', cara: '#f1e2c2' }, tatu: { pele: '#b99a80', cara: '#e6cdb4' },
}; export const NOMES = Object.keys(ESPECIES);
// bicho de plateia, origem nos pés, olha para +z, ~1,15 m. pose: 0 parado, 1 braços para cima, 2 batendo palma
export function bicho(m, esp, pose = 0, o = {}) {
  const E = ESPECIES[esp], veste = o.tinta ? null : ROUPAS[m.rnd() * ROUPAS.length | 0], tinta = (m, r = .85) => veste ? m.cor([veste.r, veste.g, veste.b], r) : m.cor([.5, .5, .5], r).pad(200), sg = o.sg ?? 10, py = o.sentado ? -.12 : 0; m.mov(MOV.pula, 1, 0);
  if (!o.sentado) for (const s of [-1, 1]) m.cor(E.pele, .85).elip(.085, .12, .11, s * .11, .09, .02, 6);
  tinta(m).torno([[0, .10], [.20, .13], [.245, .28], [.215, .46], [.13, .60], [0, .63]], sg, 0, py, 0);
  const cy = .82 + py; m.cor(E.pele, .85);
  if (esp === 'capivara') { m.elip(.215, .20, .23, 0, cy, 0, sg); m.cor(E.cara, .9).elip(.135, .115, .13, 0, cy - .05, .19, sg); m.cor('#2b1a14', .5).elip(.075, .04, .03, 0, cy + .0, .31, 6); for (const s of [-1, 1]) m.cor(E.cara, .9).elip(.05, .055, .03, s * .15, cy + .18, -.04, 6); }
  else if (esp === 'arara') { m.elip(.21, .225, .21, 0, cy, 0, sg); m.cor('#fff8ea', .7).elip(.13, .11, .05, 0, cy, .175, 8); m.cor('#27221f', .4).torno([[0, -.14], [.05, -.08], [.075, .03], [0, .09]], 7, 0, cy - .02, .22); m.cor(E.cara, .8); for (const k of [-1, 0, 1]) m.barra([k * .04, cy + .17, -.02], [k * .11, cy + .36, -.10], .035, 5, .008); }
  else if (esp === 'coruja') { m.elip(.24, .22, .21, 0, cy, 0, sg); m.cor(E.cara, .9); for (const s of [-1, 1]) m.elip(.10, .11, .05, s * .09, cy + .01, .17, 8); m.cor('#e59a2c', .5).torno([[0, -.06], [.03, 0], [0, .04]], 5, 0, cy - .04, .23); m.cor(E.pele, .85); for (const s of [-1, 1]) m.barra([s * .14, cy + .14, 0], [s * .20, cy + .31, .02], .05, 5, .006); }
  else if (esp === 'sapo') { m.elip(.24, .185, .21, 0, cy - .01, 0, sg); for (const s of [-1, 1]) m.bola(.085, s * .13, cy + .16, .06, 1, 8); m.cor(E.cara, .8).elip(.19, .075, .06, 0, cy - .08, .17, 8); }
  else { m.elip(.215, .205, .205, 0, cy, 0, sg); m.cor(E.cara, .85).elip(.13, .10, .09, 0, cy - .05, .15, 8); m.cor('#33201a', .5).elip(.04, .03, .025, 0, cy - .01, .24, 5); m.cor(E.pele, .85); const al = esp === 'tatu' ? .13 : .075; for (const s of [-1, 1]) m.elip(.07, al, .04, s * (esp === 'mico' ? .21 : .15), cy + (esp === 'mico' ? .05 : .19), 0, 7); if (esp === 'mico') m.cor('#f6a53c', .9).elip(.27, .25, .13, 0, cy + .02, -.09, 9); }
  if (!o.simples) { const ox = esp === 'sapo' ? .13 : .085, oy = esp === 'sapo' ? .17 : .045, oz = esp === 'sapo' ? .125 : esp === 'coruja' ? .21 : esp === 'arara' ? .20 : .185; for (const s of [-1, 1]) { if (esp === 'coruja') m.cor('#1b1416', .2).elip(.05, .055, .03, s * .09, cy + .01, .21, 7); else m.cor('#1b1416', .18).elip(.034, .044, .026, s * ox, cy + oy, oz, 6); } }
  for (const s of [-1, 1]) { const a = [s * .20, .50 + py, 0], b = pose === 1 ? [s * .33, .98 + py, .05] : pose === 2 ? [s * .06, .55 + py, .27] : [s * .29, .27 + py, .06]; tinta(m).barra(a, [mix(a[0], b[0], .6), mix(a[1], b[1], .6), mix(a[2], b[2], .6)], .062, 6, .055); m.cor(E.pele, .85).bola(.062, b[0], b[1], b[2], 1, 6); m.barra([mix(a[0], b[0], .55), mix(a[1], b[1], .55), mix(a[2], b[2], .55)], b, .045, 5); }
  if (o.chapeu === 'palha') { m.cor('#e2bb62', .9).torno([[.36, .0], [.355, .025], [.17, .05], [.15, .16], [0, .19]], 12, 0, cy + .15, -.01); m.cor('#c8321f', .8).torno([[.172, .05], [.165, .085]], 10, 0, cy + .15, -.01); }
  if (o.chapeu === 'pluma') { const k = ['#ff3f8f', '#ffd23c', '#29c5e8']; for (let i = -2; i <= 2; i++) { m.cor(k[(i + 2) % 3], .7).em(i * .05, cy + .17, -.08, 0, () => m.elip(.055, .24, .02, 0, .22, 0, 7), 1, -.25, -i * .33); } m.cor('#ffd25a', .25, .9).torno([[.2, 0], [.21, .05]], 10, 0, cy + .12, 0); }
  return m.parado();
}
// plateia: escolhe espécies e poses; lista de lugares {x,y,z,ry,s}
export function plateia(C, lugares, o = {}) {
  const tipos = o.tipos || ['capivara', 'sapo', 'arara', 'mico', 'onca', 'coruja'], por = tipos.map(() => []), R = C.massa(o.semente || 31).rnd;
  for (const p of lugares) { if (C.baixa && R() > .45) continue; por[R() * tipos.length | 0].push({ ...p, s: (p.s || 1) * (.9 + R() * .22), cor: ROUPAS[R() * ROUPAS.length | 0] }); }
  return tipos.map((t, i) => { const m = C.massa(9); bicho(m, t, o.poses ? o.poses[i % o.poses.length] : i % 3, { tinta: true, sg: o.sg ?? (C.baixa ? 7 : 9), simples: o.simples, sentado: o.sentado, chapeu: Array.isArray(o.chapeu) ? o.chapeu[i % o.chapeu.length] : o.chapeu }); return o.volta ? por[i].length && C.rola(m, por[i], o.volta, o.vel ?? 1, 0) : C.inst(m, por[i], C.mats.geral, o.sombra ?? 1); });
}

// ---------- plantas ----------
// folhas soltas por cima de uma copa: cada uma é um losango que cai para fora, mais claro no alto
export function folhas(m, x, y, z, rx, ry, rz, n, tam, cor, desv = .14) {
  if (m.leve) { n = Math.ceil(n * .42); tam *= 1.5; } const g = m.rnd() * TAU; for (let k = 0; k < n; k++) {
    const h = 1 - (k + .5) / n * 1.5, r = Math.sqrt(Math.max(0, 1 - h * h)), a = g + k * 2.39996 + m.rnd() * .5, c = Math.cos(a), s = Math.sin(a), N = [c * r, h, s * r], D = [N[0] * .5 + c * h * .85, h * .5 - r * .85, N[2] * .5 + s * h * .85], t = tam * (.8 + m.rnd() * .45), P = [x + N[0] * rx, y + h * ry, z + N[2] * rz];
    m.tom(cor, .85, 0, desv); const q = mix(.70, 1.30, (h + .5) / 1.5); m.C = m.C.map(i => i * q); const v0 = m.nv, i0 = m.ni, nn = [N[0], N[1] + .35, N[2]], S = t * .40, u = N.map(i => i * t * .10); m.vert(P[0] - D[0] * t * .35, P[1] - D[1] * t * .35, P[2] - D[2] * t * .35, ...nn); m.vert(P[0] - s * S + u[0], P[1] + u[1], P[2] + c * S + u[2], ...nn); m.vert(P[0] + D[0] * t * .8, P[1] + D[1] * t * .8, P[2] + D[2] * t * .8, ...nn); m.vert(P[0] + s * S + u[0], P[1] + u[1], P[2] - c * S + u[2], ...nn); m.I(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); m._fim(v0, i0);
  } return m;
}
const escura = (c, k) => { const a = typeof c === 'string' ? lin(c) : c; return a.map(i => i * k); };
// tufo de grimpa: estrela de pontas que sobem, em dois andares
function tufo(m, x, y, z, r, cor) { const an = m.leve ? [[7, 1, 0, .85]] : [[9, 1, 0, .78], [7, .66, .13, 1.22]]; for (const [n, q, dy, luz] of an) { m.tom(cor, .85, 0, .14); m.C = m.C.map(i => i * luz); const g = m.rnd() * 6; for (let k = 0; k < n; k++) { const a = g + k / n * TAU, b = PI / n * 1.05, R = r * q, i = .22 * R, e = (t, l, h) => [x + Math.cos(t) * l, y + (dy + h) * r, z + Math.sin(t) * l], T = e(a, R * (.9 + m.rnd() * .2), .20), A = e(a - b, i * 1.6, 0), B = e(a + b, i * 1.6, 0), O = e(a, i * .4, .22); m.tri(O, T, A).tri(O, B, T); } } return m; }
export function arvore(m, x, y, z, s = 1, cor = '#4f9a3a', flor = null) {
  m.em(x, y, z, m.rnd() * 6, () => {
    m.tom('#7b5538', .9).pad(PAD.veio).torno([[.20, 0], [.13, .25], [.10, 1.1], [.12, 1.5]], 8); for (const [a, h] of [[0, 1.25], [2.1, 1.15], [4.2, 1.35]]) m.barra([0, h - .3, 0], [Math.cos(a) * .45, h + .35, Math.sin(a) * .45], .06, 5, .035);
    m.mov(MOV.folha, .8); for (const [a, r, h, t] of [[0, 0, 2.15, .85], [.4, .62, 1.75, .62], [2.3, .66, 1.85, .60], [4.4, .62, 1.7, .64], [3.4, .3, 2.5, .5]]) { const X = Math.cos(a) * r, Z = Math.sin(a) * r; m.cor(escura(cor, .62), .95).elip(t * .94, t * .73, t * .94, X, h, Z, 9); folhas(m, X, h, Z, t, t * .78, t, Math.round(62 * t), .30, cor); }
    if (flor) for (let k = 0; k < (m.leve ? 10 : 26); k++) { const a = m.rnd() * TAU, r = .4 + m.rnd() * .75, h = 1.75 + m.rnd() * .9; m.tom(flor, .8).elip(.12, .08, .12, Math.cos(a) * r, h, Math.sin(a) * r, 6); }
    m.parado();
  }, s); return m;
}
export function palmeira(m, x, y, z, s = 1, inc = .1, cor = '#5fa03a') {
  m.em(x, y, z, m.rnd() * 6, () => {
    const H = 3.3, px = h => inc * h * h * .28; m.tom('#9a7a58', .95).pad(PAD.veio); for (let k = 0; k < 6; k++) m.em(px(k * H / 6), k * H / 6, 0, 0, () => m.torno([[.15 - k * .010, 0], [.12 - k * .009, H / 6 + .02]], 8), 1, 0, -inc * k * .1);
    const tx = px(H); m.mov(MOV.folha, .9); const n = m.leve ? 6 : 9; for (let k = 0; k < n; k++) { const a = k / n * TAU + m.rnd() * .3, q = 1.5 + m.rnd() * .4; m.tom(cor, .7, 0, .16).em(tx, H, 0, a, () => m.pano((u, v) => { const l = u * q, w = .26 * Math.sin(Math.min(1, u * 1.15 + .1) * PI) ** .7; return [l, .38 * Math.sin(u * 2.1) - u * u * 1.0 - Math.abs(v - .5) * w * .9, (v - .5) * 2 * w]; }, 7, 2)); }
    m.parado(); m.cor('#7c5a30', .7); for (let k = 0; k < 4; k++) m.bola(.12, tx + Math.cos(k * 1.6) * .16, H - .12, Math.sin(k * 1.6) * .16, 1, 7);
  }, s); return m;
}
// araucária: tronco alto, copa em candelabro
export function araucaria(m, x, y, z, s = 1, cor = '#2f6b45') {
  m.em(x, y, z, m.rnd() * 6, () => { m.tom('#7a5a46', .95).torno([[.17, 0], [.12, .6], [.085, 3.9]], 7); m.mov(MOV.folha, .5); const an = m.leve ? 2 : 3; for (let j = 0; j < an; j++) { const n = m.leve ? 5 : 8, h = 3.0 + j * .48, R = 1.45 - j * .34; for (let k = 0; k < n; k++) { const a = k / n * TAU + j * .4, c = Math.cos(a), q = Math.sin(a); m.tom('#6b5040', .95).barra([0, h - .2, 0], [c * R * .85, h + .10, q * R * .85], .035, 4, .02); tufo(m, c * R, h + .12, q * R, .52, cor); if (!m.leve && j < 2) tufo(m, c * R * .55, h + .02, q * R * .55, .36, cor); } } tufo(m, 0, 4.15, 0, .62, cor); m.parado(); }, s); return m;
}
export function arbusto(m, x, y, z, s = 1, cor = '#4c9440', flor = null) { m.mov(MOV.folha, .3); m.em(x, y, z, m.rnd() * 6, () => { for (const [a, b, c, r] of [[0, .24, 0, .34], [.28, .18, .08, .25], [-.24, .17, .12, .26], [.02, .17, -.24, .26]]) m.tom(cor, .9, 0, .14).pad(PAD.folha).elip(r, r * .8, r, a, b, c, 9); if (flor) for (let k = 0; k < (m.leve ? 4 : 8); k++) { const a = k * 2.4 + m.rnd() * .5, r = .06 + Math.sqrt(k / 8) * .40; m.tom(flor, .75, 0, .12).elip(.115, .065, .115, Math.cos(a) * r, .47 - r * r * 1.25 + m.rnd() * .04, Math.sin(a) * r, 7); m.cor('#ffe07a', .7).bola(.035, Math.cos(a) * r, .53 - r * r * 1.25, Math.sin(a) * r, 1, 5); } }, s); return m.parado(); }
export function vaso(m, x, y, z, s = 1, cor = '#c8623a', flor = '#ff5a7a') { m.em(x, y, z, 0, () => { m.tom(cor, .8).torno([[.17, 0], [.25, .34], [.28, .34], [.28, .42], [.23, .42], [.22, .38], [0, .38]], 14); arbusto(m, 0, .34, 0, .8, '#4f9a42', flor); }, s); return m; }
export function capim(m, x, y, z, s = 1, cor = '#7aa53c', n = 7) { m.mov(MOV.folha, .45); for (let k = 0; k < n; k++) { const a = m.rnd() * TAU, l = (.3 + m.rnd() * .35) * s, r = m.rnd() * .16 * s; m.tom(cor, .9, 0, .18); const bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, w = .035 * s; m.tri([bx - w, y, bz], [bx + w, y, bz], [bx + Math.cos(a) * l * .5, y + l, bz + Math.sin(a) * l * .5], true); } return m.parado(); }

// ---------- feira ----------
export const FRUTAS = { tomate: ['#e2402c', .085], laranja: ['#f7922a', .09], limao: ['#a9cc3a', .07], manga: ['#f5b03a', .10], maca: ['#cf2f36', .085], uva: ['#6a3a8a', .05], repolho: ['#a9cf6a', .15], coco: ['#7a5232', .13], abobora: ['#ee8a2c', .17], melancia: ['#3c7f3c', .2], mamao: ['#f0a23a', .12], berinjela: ['#5a2a6a', .1] };
// caixote inclinado cheio de fruta; frente para +z
export function caixote(m, x, y, z, ry, fr, w = .85, d = .6, inc = .28) {
  const [cor, r] = FRUTAS[fr]; m.em(x, y, z, ry, () => { m.tom('#c99a5e', .85).pad(PAD.veio); m.caixa(w, .04, d, 0, 0, 0, .008); for (const s of [-1, 1]) { m.caixa(w, .17, .035, 0, .02, s * d / 2, .01); m.caixa(.035, .19, d, s * w / 2, .02, 0, .01); }
    const nx = Math.max(2, Math.floor((w - .06) / (r * 1.95))), nz = Math.max(2, Math.floor((d - .04) / (r * 1.8))); for (let j = 0; j < nz; j++) for (let i = 0; i < nx - j % 2; i++) { m.tom(cor, .42, 0, .13); m.elip(r, r * (fr === 'manga' || fr === 'mamao' || fr === 'berinjela' ? .8 : .95), r * (fr === 'mamao' || fr === 'berinjela' ? 1.35 : 1), (i + (j % 2) * .5 - (nx - 1) / 2) * r * 1.98, .15 + m.rnd() * .025, (j - (nz - 1) / 2) * r * 1.78, m.leve ? 5 : 8); }
  }, 1, inc); return m;
}
// toldo listrado com babado; frente para +z. w largura, d profundidade
export function toldo(m, x, y, z, ry, w, d, a, b, o = {}) {
  const n = o.n || Math.max(4, Math.round(w / .36)), q = o.queda ?? .42, A = lin(a), B = lin(b); m.em(x, y, z, ry, () => {
    m.mov(MOV.pano, (px, py, pz) => .10 + .35 * (pz / d + .5), .3); m.pano((u, v) => [(u - .5) * w, q * (1 - v) + Math.sin(v * PI) * -.07 * q * 2 + Math.abs(Math.sin(u * n * PI)) * .018, (v - .5) * d], n, 5, true, (u, v, k) => k.cor(Math.floor(u * n) % 2 ? B : A, .85).pad(PAD.lona));
    m.mov(MOV.pano, (px, py) => lim(-py / .22 + .25), .3); for (let k = 0; k < n; k++) { m.cor(k % 2 ? B : A, .85).pad(PAD.lona); const x0 = (k / n - .5) * w, lw = w / n; m.pano((u, v) => { const e = Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)); return [x0 + u * lw, .012 - v * (.10 + .11 * e), d / 2 + .012]; }, 5, 1); } m.parado();
  }); return m;
}
export function barraca(m, x, y, z, ry, o) {
  const w = o.w || 2.6, d = o.d || 1.5, h = o.h || 1.95; m.em(x, y, z, ry, () => {
    m.tom(o.pau || '#8a5c3a', .85).pad(PAD.veio); for (const sx of [-1, 1]) { m.barra([sx * (w / 2 - .06), 0, d / 2 - .1], [sx * (w / 2 - .06), h - .18, d / 2 - .1], .04, 6); m.barra([sx * (w / 2 - .06), 0, -d / 2 + .1], [sx * (w / 2 - .06), h + .22, -d / 2 + .1], .04, 6); }
    m.tom(o.balcao || '#d9a765', .85).pad(PAD.tabuaX).caixa(w - .1, .5, d - .45, 0, 0, .02, .02); if (o.saia) { m.cor(o.saia, .9).pad(PAD.chita); m.caixa(w - .04, .42, .03, 0, .06, d / 2 - .2, .01); } const fr = o.frutas || ['laranja', 'tomate', 'manga'], n = fr.length, cw = (w - .2) / n; fr.forEach((f, i) => caixote(m, (i - (n - 1) / 2) * cw, .58, .06, 0, f, cw - .06, d - .62)); toldo(m, 0, h, .06, 0, w + .35, d + .45, o.a, o.b);
    if (o.penca) { for (let k = 0; k < 3; k++) { const px = (k - 1) * w * .3; m.cor('#6a5030', .9).barra([px, h + .02, d / 2 - .12], [px, h - .28, d / 2 - .12], .008, 4); for (let j = 0; j < 7; j++) { m.tom('#f4c92e', .55).em(px, h - .32, d / 2 - .12, j * .9, () => m.elip(.03, .11, .04, .065, -.05, 0, 6, 0, 0, -.35)); } } }
  }); return m;
}
// guarda-sol gomado
export function guardasol(m, x, y, z, r, cores, h = 2.0) { m.cor('#e9e2d2', .5).barra([x, y, z], [x, y + h + .1, z], .03, 6); const n = 10; m.em(x, y + h, z, 0, () => { for (let k = 0; k < n; k++) { m.cor(cores[k % cores.length], .85).pad(PAD.lona); const a0 = k / n * TAU, a1 = (k + 1) / n * TAU; m.pano((u, v) => { const a = mix(a0, a1, u), q = (.03 + v * .97) * r * (1 - .035 * Math.sin(u * PI)); return [Math.cos(a) * q, .42 * (1 - v ** 1.7) - .02, -Math.sin(a) * q]; }, 3, 4); } m.cor(cores[0], .5).bola(.06, 0, .43, 0, 1, 8); }); return m; }

// ---------- varais de bandeirinha, luz e lanterna ----------
export const FESTA = ['#ff3b30', '#ffd21f', '#1fa3ff', '#30c05a', '#ff7ab8', '#ff8c1a', '#fff4dc'];
export const curva = (a, b, q) => t => [mix(a[0], b[0], t), mix(a[1], b[1], t) - q * 4 * t * (1 - t), mix(a[2], b[2], t)];
export function bandeirinhas(m, a, b, q = .5, passo = .34, tam = .24, cores = FESTA) {
  const f = curva(a, b, q), L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(3, Math.round(L / passo)), ang = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); m.cor('#efe6d2', .9); const S = m.leve ? 5 : 10; for (let k = 0; k < S; k++) m.barra(f(k / S), f((k + 1) / S), .009, 3);
  for (let k = 0; k < n; k++) { const p = f((k + .5) / n); m.cor(cores[k % cores.length], .9).em(...p, ang, () => { const w = tam * .5, h = tam * 1.25; m.mov(MOV.pano, (x, y) => lim(-y / h), k * .13 % 1); for (const s of [0, 1]) { const N = s ? -1 : 1, P = [[-w, 0, 0], [w, 0, 0], [w, -h, 0], [0, -h * .72, 0], [-w, -h, 0]], v0 = m.nv, i0 = m.ni; for (const r of P) m.vert(...r, 0, 0, N); if (s) m.I(v0, v0 + 1, v0 + 3, v0 + 1, v0 + 2, v0 + 3, v0, v0 + 3, v0 + 4); else m.I(v0, v0 + 3, v0 + 1, v0 + 1, v0 + 3, v0 + 2, v0, v0 + 4, v0 + 3); m._fim(v0, i0); } }); } return m.parado();
}
export function luzinhas(m, a, b, q = .4, passo = .5, cores = ['#ffd58a'], e = 5, r = .055, pisca = false) { const f = curva(a, b, q), L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / passo)); m.cor('#3a2c26', .9); const S = m.leve ? 4 : 9; for (let k = 0; k < S; k++) m.barra(f(k / S), f((k + 1) / S), .010, 3); for (let k = 0; k < n; k++) { const p = f((k + .5) / n); m.cor(cores[k % cores.length], .4).luz(e); pisca ? m.mov(MOV.pisca, 1, k * .17 % 1) : m.parado(); m.bola(r, p[0], p[1] - r * 1.2, p[2], 1.25, 6); } return m.parado(); }
// balãozinho de papel pregado no varal (lanterna japonesa/junina)
export function lanterna(m, x, y, z, r = .2, cor = '#ff6a2a', e = 3, cor2 = '#ffd23c') { m.mov(MOV.pendulo, (a, b) => .15 + .3 * lim(-b / (r * 3)), m.rnd()); m.em(x, y, z, 0, () => { m.cor('#4a3528', .9).barra([0, 0, 0], [0, -.14, 0], .008, 3); m.cor(cor, .8).luz(e).torno([[.3 * r, -.14 - r * 2], [.86 * r, -.14 - r * 1.62], [r, -.14 - r], [.86 * r, -.14 - r * .38], [.3 * r, -.14]].map(p => p), 12); m.cor(cor2, .8).luz(e * .8).torno([[.99 * r, -.14 - r * 1.15], [1.02 * r, -.14 - r * .85]], 12); m.cor('#3a2a20', .8).torno([[0, -.16 - r * 2], [.33 * r, -.16 - r * 2], [.33 * r, -.12 - r * 2]], 8).torno([[.33 * r, -.15], [.33 * r, -.11], [0, -.11]], 8); }); return m.parado(); }

// ---------- casario ----------
export function janela(m, x, y, z, w, h, o = {}) {
  m.cor(o.moldura || '#fff6e4', .7).caixa(w + .16, h + .16, .07, x, y - .08, z, .02); if (o.arco) m.em(x, y + h, z, 0, () => m.prisma(Array.from({ length: 9 }, (_, k) => [Math.cos(k / 8 * PI) * (w / 2 + .08), Math.sin(k / 8 * PI) * w * .42]), .07));
  m.cor('#33506a', .16, .15).pad(PAD.janela).luz(3.4); m.S = m.rnd() * 255; m.caixa(w, h, .05, x, y, z + .025, 0); m.parado(); m.cor(o.moldura || '#fff6e4', .7).caixa(.035, h, .03, x, y, z + .05, 0).caixa(w, .035, .03, x, y + h * .55, z + .05, 0);
  if (o.folhas) for (const s of [-1, 1]) m.tom(o.folhas, .7).pad(PAD.persiana).caixa(w * .48, h + .04, .045, x + s * (w * .76), y - .02, z + .05, .01); m.cor(o.moldura || '#fff6e4', .75).caixa(w + .26, .06, .16, x, y - .12, z + .04, .015);
  return m;
}
export function casa(m, x, y, z, ry, o) {
  const { w, h, d = 2.6, cor, det = '#fff6e4', porta = '#2f6b8f', folhas = '#2f7d5a', andares = 2 } = o; m.em(x, y, z, ry, () => {
    const f = d / 2; m.tom(cor, .9, 0, .03).pad(PAD.reboco).caixa(w, h, d, 0, 0, 0, .02); m.tom(o.barra || '#8d6b5a', .9).pad(PAD.reboco).caixa(w + .06, .42, d + .06, 0, -.02, 0, .02); m.cor(det, .8); for (const s of [-1, 1]) m.caixa(.15, h, .08, s * (w / 2 - .06), 0, f, .02); m.caixa(w + .16, .13, .2, 0, h - .13, f, .03); if (andares > 1) m.caixa(w + .06, .09, .1, 0, h / andares, f, .02);
    const n = Math.max(1, Math.round(w / 1.05)), pa = h / andares; for (let a = 0; a < andares; a++) for (let k = 0; k < n; k++) { const px = (k - (n - 1) / 2) * (w / n), jw = Math.min(.46, w / n * .42), jh = Math.min(.8, pa * .5); if (a === 0 && k === (o.portaEm ?? 0)) { m.cor(det, .75).caixa(.76, 1.36, .08, px, 0, f, .02); m.tom(porta, .6).pad(PAD.persiana).caixa(.60, 1.26, .07, px, 0, f + .03, .015); m.cor('#e8c060', .3, .8).bola(.03, px + .2, .6, f + .08, 1, 6); m.cor('#cfc3ae', .9).caixa(.9, .1, .35, px, 0, f + .2, .02); } else { janela(m, px, a * pa + pa * .32, f, jw, jh, { moldura: det, folhas, arco: o.arco && a === andares - 1 }); if (a > 0 && o.sacada) { m.cor('#2c3138', .5, .5); m.caixa(jw + .5, .05, .34, px, a * pa + pa * .20, f + .17, .01); for (let i = 0; i <= 6; i++) m.barra([px - (jw + .44) / 2 + i * (jw + .44) / 6, a * pa + pa * .2, f + .31], [px - (jw + .44) / 2 + i * (jw + .44) / 6, a * pa + pa * .2 + .34, f + .31], .011, 4); m.caixa(jw + .5, .03, .03, px, a * pa + pa * .2 + .34, f + .31, 0); if (m.rnd() < .7) arbusto(m, px, a * pa + pa * .24, f + .2, .42, '#4c9440', m.rnd() < .5 ? '#ff5f86' : '#ffc72c'); } } }
    // telhado colonial de duas águas com beiral
    const te = o.telha || '#c4653c', rh = o.rh || .85, bz = f + .28, bx = w / 2 + .1; m.tom(te, .85).pad(PAD.telha); for (const s of [1, -1]) { m.quad([-bx * s, h - .06, bz * s], [bx * s, h - .06, bz * s], [bx * s, h + rh, 0], [-bx * s, h + rh, 0]); } m.tom('#a5502f', .85); m.caixa(w + .24, .1, .22, 0, h + rh - .05, 0, .04); m.caixa(w + .2, .09, .1, 0, h - .13, bz - .03, .03); m.tom(cor, .9, 0, .03).pad(PAD.reboco); for (const s of [1, -1]) m.tri([s * w / 2, h, f], [s * w / 2, h, -f], [s * w / 2, h + rh * .9, 0], true); if (o.chamine) { m.tom('#b98a70', .9).pad(PAD.tijolo).caixa(.34, .7, .34, w * .25, h + rh * .4, -.4, .02); }
  }); return m;
}
// morro de fundo como relevo com matinha
export const morro = (cx, cz, r, h) => (x, z) => { const d = Math.hypot((x - cx) / r, (z - cz) / r); return d < 1 ? h * (Math.cos(d * PI) * .5 + .5) : 0; };
export function flama(m, x, y, z, r, h, cor, e, n = 1) { for (let k = 0; k < n; k++) { const a = k * 2.4, q = n > 1 ? r * .55 : 0, hh = h * (1 - .18 * (k % 3)); m.cor(cor, .9).luz(e).mov(MOV.chama, (px, py) => lim(py / hh) ** 1.4, k * .31 % 1); m.em(x + Math.cos(a) * q, y, z + Math.sin(a) * q, a, () => m.torno([[r * .55, 0], [r, hh * .22], [r * .74, hh * .5], [r * .32, hh * .8], [0, hh]], 8)); } return m.parado(); }
