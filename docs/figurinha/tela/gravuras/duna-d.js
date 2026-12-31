// Fundos exclusivos do bloco duna-d: simunante, najestade, mandacarrasco e abutremor
const T = Math.PI * 2, { sin, cos, exp, log, min, max, hypot, atan2, abs } = Math;
const B = (x, a = 1) => { x.globalAlpha = a; x.strokeStyle = x.fillStyle = '#fff'; };
// pontos -> caminho; liso = curva passando perto dos pontos
function cam(p, fecha, liso) {
  const c = new Path2D(); c.moveTo(p[0][0], p[0][1]);
  if (liso) { for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[p.length - 1]); } else for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
  if (fecha) c.closePath(); return c;
}
const disco = (a, b, r) => { const c = new Path2D(); c.arc(a, b, r, 0, T); return c; };
const caixa = (a, b, w, h) => { const c = new Path2D(); c.rect(a, b, w, h); return c; };
// forma que tapa o que está atrás: miolo preto (ou branco com força f) e contorno
function forma(x, c, w = 4, a = 1, f = 0) {
  x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(c);
  if (f) { B(x, f); x.fill(c); } if (w) { B(x, a); x.lineWidth = w; x.stroke(c); }
}
// hachura dentro de c (e, se vier, também dentro de c2)
function hachura(x, c, ang, passo, w, a, c2) {
  x.save(); x.clip(c); if (c2) x.clip(c2); x.translate(360, 450); x.rotate(ang); B(x, a); x.lineWidth = w; x.beginPath();
  for (let i = -620; i < 620; i += passo) { x.moveTo(-620, i); x.lineTo(620, i); } x.stroke(); x.restore();
}
const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map(j => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]); });
// desloca a linha p de lado; o quanto = g(i)
const lado = (p, g) => p.map((q, i) => { const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], h = hypot(b[0] - a[0], b[1] - a[1]) || 1, k = g(i); return [q[0] - (b[1] - a[1]) / h * k, q[1] + (b[0] - a[0]) / h * k]; });
const faixa = (p, g, h) => cam([...lado(p, g), ...lado(p, h).reverse()], true);

/* ---------- simunante ---------- */
// sopro que sai da narina, engorda e enrola numa voluta
function sopro(x, de, c1, cx, cy, R, dir, a0, voltas, larg, q = .4, garras) {
  const k = -log(q) / T, sp = [], n = 150;
  for (let i = 0; i <= n; i++) { const t = i / n * voltas * T, r = R * exp(-k * t), a = a0 + dir * t; sp.push([cx + cos(a) * r, cy + sin(a) * r]); }
  const s = sp[0], tx = -sin(a0) * dir, ty = cos(a0) * dir, L = R * 1.25, ent = de ? bez(de, c1, [s[0] - tx * L, s[1] - ty * L], s, 50) : [];
  const p = [...ent.slice(0, -1), ...sp], m = max(0, ent.length - 1), W = i => i < m ? 5 + (R * larg - 5) * (i / m) ** 1.25 : hypot(p[i][0] - cx, p[i][1] - cy) * larg;
  forma(x, faixa(p, i => W(i) * .5, i => -W(i) * .5), 0);
  if (garras) for (let j = 0; j < 15; j++) { // ondas de areia rasgando a borda
    const i = m - 14 + j * 5, a = p[i], b = p[i + 1], g = atan2(b[1] - a[1], b[0] - a[0]), f = W(i), [u, v] = lado(p, () => dir * f * -.46)[i], h = f * (j % 2 ? .3 : .5);
    x.save(); x.translate(u, v); x.rotate(g); x.scale(1, dir); const c = new Path2D(); c.moveTo(-h * .8, 4); c.quadraticCurveTo(-h * .3, -h * .8, h * .9, -h); c.quadraticCurveTo(h * .1, -h * .45, h * .5, 4); c.closePath(); forma(x, c, 3, 1, j % 2 ? 0 : 1); x.restore();
  }
  B(x, 1); x.fill(faixa(p, i => dir * W(i) * -.5, i => dir * W(i) * -.36));      // fio de luz de fora
  B(x, .95); x.fill(faixa(p, i => dir * W(i) * -.24, i => dir * W(i) * -.05));
  B(x, .7); x.fill(faixa(p, i => dir * W(i) * .06, i => dir * W(i) * .15));
  B(x, .5); x.fill(faixa(p, i => dir * W(i) * .25, i => dir * W(i) * .31));
  B(x, .4); x.fill(faixa(p, i => dir * W(i) * .4, i => dir * W(i) * .44));
}
const CAMELO = 'M-50 4C-58 -8 -52 -20 -42 -22C-36 -24 -34 -44 -22 -45C-12 -45 -10 -28 -2 -28C6 -28 8 -46 20 -45C32 -43 32 -24 40 -22C50 -22 52 -44 62 -52C70 -58 86 -54 88 -46C86 -42 76 -42 71 -40C66 -24 62 -2 44 6L50 28L62 48L55 50L41 30L34 10L28 10L22 30L30 50L23 51L13 30L14 9L-26 9L-34 28L-52 46L-58 42L-44 24L-40 9L-46 8L-52 24L-72 34L-74 28L-58 18Z';
function camelo(x, a, b, s, vira = 1, giro = 0, al = 1) { x.save(); x.translate(a, b); x.scale(s * vira, s); x.rotate(giro); const c = new Path2D(CAMELO); x.lineJoin = 'round'; x.strokeStyle = '#000'; x.globalAlpha = 1; x.lineWidth = 10; x.stroke(c); B(x, al); x.fill(c); x.restore(); }
function duna(x, p, passo, w, a, n = 7) { // crista com linhas de vento embaixo
  const c = cam([...p, [760, 960], [-40, 960]], true, false); forma(x, c, 0); B(x, a); x.lineWidth = w; x.stroke(cam(p, false, true));
  for (let k = 1; k <= n; k++) { B(x, a * (.75 - k * .07)); x.lineWidth = max(1.6, w * .55); x.stroke(cam(p.map((q, i) => [q[0], q[1] + k * passo * (1 + k * .14) + sin(i * 1.7 + k) * 3]), false, true)); }
}

/* ---------- palmeira que se curva ---------- */
function folha(x, a, b, ang, L, cai, w, al) {
  const f = bez([a, b], [a + cos(ang) * L * .4, b + sin(ang) * L * .4], [a + cos(ang) * L * .8, b + sin(ang) * L * .8 + cai * .35], [a + cos(ang) * L, b + sin(ang) * L + cai], 22), c = new Path2D();
  for (let i = 1; i < 22; i++) for (const s of [-1, 1]) {
    const p = f[i], q = f[i + 1], t = atan2(q[1] - p[1], q[0] - p[0]), g = t + s * .95, m = w * (sin(i / 22 * Math.PI) ** .55) * (s * cos(t) > 0 ? 1.15 : .8), e = [p[0] + cos(g) * m, p[1] + sin(g) * m + m * .22];
    c.moveTo(p[0], p[1]); c.quadraticCurveTo((p[0] + e[0]) / 2 + cos(t) * 5, (p[1] + e[1]) / 2 + sin(t) * 5, e[0], e[1]); c.lineTo(q[0], q[1]); c.closePath();
  }
  x.lineJoin = 'round'; x.globalAlpha = 1; x.strokeStyle = '#000'; x.lineWidth = 7; x.stroke(c); B(x, al); x.fill(c); x.lineWidth = 3; x.stroke(cam(f));
}
// copa pendurada como cabeça baixa: folhas caem como cabelo
function curvada(x, p, w, L, vira) {
  const n = p.length - 1, W = i => w * (1.1 - .5 * i / n), A = lado(p, i => W(i) / 2), Z = lado(p, i => -W(i) / 2), t = cam([...A, ...Z.slice().reverse()], true), [a, b] = p[n];
  for (const [g, l] of [[-.5, .8], [.35, .9], [3.0, .75]]) folha(x, a, b, vira > 0 ? g : Math.PI - g, L * l, L * .55, L * .2, .6);
  forma(x, t, 4); B(x, 1); x.lineWidth = 3; for (let i = 1; i < n; i++) { x.beginPath(); x.moveTo(...A[i]); x.quadraticCurveTo(...p[i + 1], ...Z[i]); x.stroke(); }
  for (const [g, l] of [[.75, .95], [2.45, .8], [1.15, 1], [1.95, .95], [1.55, 1.08]]) folha(x, a, b, vira > 0 ? g : Math.PI - g, L * l, L * .12, L * .19, 1);
  for (const [i, j] of [[-9, 4], [9, 4], [0, 15]]) forma(x, disco(a + i, b + j, 9), 3);
}
// camelo ajoelhado, com a testa na areia
function reverencia(x, a, b, s, vira = 1, al = 1) {
  x.save(); x.translate(a, b); x.scale(s * vira, s); x.lineJoin = 'round';
  const c = new Path2D('M-62 -40C-52 -54 -40 -52 -34 -56C-28 -84 -8 -84 -2 -50C4 -44 8 -42 12 -44C22 -66 40 -58 40 -30C44 -14 44 4 52 16C58 22 62 16 70 16C82 18 90 30 88 36C78 42 62 42 48 38C36 34 28 20 24 6C24 18 34 26 40 32L40 40L8 40C2 36 4 30 12 30C6 20 2 10 0 0C-14 4 -28 2 -38 -4L-34 14L-46 36L-34 40L-58 40L-50 12L-60 -8C-64 -4 -64 8 -70 14C-76 0 -72 -30 -62 -40Z');
  x.globalAlpha = 1; x.strokeStyle = '#000'; x.lineWidth = 10; x.stroke(c); B(x, al); x.fill(c); x.globalAlpha = 1; x.strokeStyle = '#000'; x.lineWidth = 3; x.stroke(new Path2D('M-34 -54C-26 -46 -12 -44 -2 -50M12 -44C20 -36 32 -34 40 -34M-32 -34L-24 -8M-22 -34L-14 -8M-12 -34L-4 -8M60 24L68 22')); x.restore();
}
/* ---------- mandacarrasco ---------- */
function sino(x, a, b, s, giro) {
  x.save(); x.translate(a, b); x.rotate(giro); x.scale(s, s);
  forma(x, disco(0, 86, 11), 0, 1, 1);
  const c = new Path2D('M-14 0C-34 6 -36 40 -40 56C-43 68 -56 74 -58 82L58 82C56 74 43 68 40 56C36 40 34 6 14 0Z'); forma(x, c, 5, 1);
  x.save(); x.clip(c); B(x, 1); x.fill(new Path2D('M-60 82L-40 56C-36 40 -34 6 -14 0L-4 0C-16 14 -14 44 -16 82Z')); x.lineWidth = 3; for (const i of [10, 17, 24, 31]) { x.beginPath(); x.moveTo(i, 8); x.quadraticCurveTo(i + 4, 44, i + 9, 82); x.stroke(); } x.restore();
  forma(x, caixa(-61, 76, 122, 9), 3, 1, 1); x.restore();
}
function cacto(x, a, b, s, giro, al = 1) { // caído, com olhos em xis
  x.save(); x.translate(a, b); x.rotate(giro); x.scale(s, s); x.lineCap = x.lineJoin = 'round';
  const l = c => { x.globalAlpha = 1; x.strokeStyle = '#000'; for (const [w, cor, g] of [[42, '#000', 1], [34, '#fff', al], [26, '#000', 1]]) { x.lineWidth = w; x.strokeStyle = cor; x.globalAlpha = g; x.stroke(c); } };
  l(new Path2D('M0 0V-96M0 -34H-36V-62M0 -48H36V-78')); B(x, al); x.lineWidth = 2.5; for (const i of [-6, 6]) { x.beginPath(); x.moveTo(i, 4); x.lineTo(i, -50); x.stroke(); }
  x.lineWidth = 4; for (const i of [-7, 7]) { x.beginPath(); x.moveTo(i - 4, -84); x.lineTo(i + 4, -76); x.moveTo(i + 4, -84); x.lineTo(i - 4, -76); x.stroke(); } x.restore();
}
function chapeu(x, a, b, s, giro) {
  x.save(); x.translate(a, b); x.rotate(giro); x.scale(s, s); x.lineJoin = 'round';
  const aba = new Path2D('M-62 -6C-40 18 40 18 62 -6C52 30 -52 30 -62 -6Z'), copa = new Path2D('M-32 10C-34 -20 -30 -40 -14 -38C-6 -37 -5 -31 0 -31C5 -31 6 -37 14 -38C30 -40 34 -20 32 10C14 16 -14 16 -32 10Z');
  forma(x, copa, 4, 1, 1); x.fillStyle = '#000'; x.globalAlpha = 1; x.fill(new Path2D('M-32 -4C-14 4 14 4 32 -4L32 5C14 13 -14 13 -32 5Z')); forma(x, aba, 4, 1, 1); forma(x, disco(10, -20, 5), 3, 1); x.restore();
}
/* ---------- abutremor ---------- */
function abutre(x, a, b, s, giro, bate = 1, al = 1) { // visto de baixo, planando
  x.save(); x.translate(a, b); x.rotate(giro); x.scale(s, s * bate); x.lineJoin = 'round'; const asas = new Path2D();
  for (const d of [-1, 1]) {
    asas.moveTo(0, -12); asas.bezierCurveTo(d * 24, -26, d * 48, -32, d * 72, -22);
    for (let i = 0; i < 6; i++) { const g = -.5 + i * .31, l = 40 - i * 3; asas.lineTo(d * (70 + cos(g) * l), -18 + i * 3 + sin(g) * l); asas.lineTo(d * (74 - i * 4), -10 + i * 4); }
    for (let i = 0; i < 5; i++) { const u = 52 - i * 9; asas.quadraticCurveTo(d * (u + 3), 24, d * (u - 4), 16); } asas.lineTo(0, 16);
  }
  const corpo = new Path2D('M0 -24C9 -20 10 0 7 16L16 40L6 36L0 43L-6 36L-16 40L-7 16C-10 0 -9 -20 0 -24Z'), cab = new Path2D('M-6 -24C-8 -36 6 -38 7 -30L14 -25L6 -25L4 -20Z');
  x.globalAlpha = 1; x.strokeStyle = '#000'; x.lineWidth = 9; for (const c of [asas, corpo, cab]) x.stroke(c);
  B(x, al); x.fill(asas); x.fill(corpo); x.fill(cab); x.globalAlpha = 1; x.strokeStyle = '#000'; x.lineWidth = 2.4; x.stroke(corpo);
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 12, -8); x.quadraticCurveTo(d * 40, -16, d * 68, -8); for (let i = 0; i < 6; i++) { x.moveTo(d * (16 + i * 9), -9 - i); x.lineTo(d * (18 + i * 8.5), 13); } x.stroke(); } x.restore();
}
function coluna(x, a, base, topo, w, inteira, r, al = 1, luz = 1) {
  const h = w / 2, q = []; for (let i = 0; i <= 6; i++) q.push([a - h + w * i / 6, inteira ? topo : topo + [0, 3, 24, 19, 44, 40, 64][luz > 0 ? i : 6 - i] * w / 60 + r() * 5]);
  const f = cam([[a - h * 1.08, base], ...q, [a + h * 1.08, base]], true); forma(x, f, 4, al);
  x.save(); x.clip(f); B(x, al); x.fillRect(luz > 0 ? a + h * .5 : a - h, topo - 9, h * .5, base - topo + 9); x.lineWidth = 2.6;
  for (const i of [-.62, -.3, .02, .3]) { x.globalAlpha = al * .8; x.beginPath(); x.moveTo(a + i * w * .5 * luz, topo); x.lineTo(a + i * w * .52 * luz, base); x.stroke(); }
  for (let y = base - 88; y > topo; y -= 88) { x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(a - w, y - 3, w * 2, 7); B(x, al); x.lineWidth = 2.5; x.beginPath(); x.moveTo(a - w, y + 5); x.lineTo(a + w, y + 5); x.stroke(); } x.restore();
  for (const [e, g] of [[1.5, 0], [1.28, 15]]) forma(x, caixa(a - h * e, base - g - 2, w * e, 15), 3.5, al);
  if (inteira) { forma(x, cam([[a - h, topo + 4], [a - h * 1.5, topo - 22], [a + h * 1.5, topo - 22], [a + h, topo + 4]], true), 4, al); hachura(x, cam([[a - h, topo + 4], [a - h * 1.5, topo - 22], [a + h * 1.5, topo - 22], [a + h, topo + 4]], true), 1.57, 7, 2.5, al * .8); forma(x, caixa(a - h * 1.65, topo - 36, w * 1.65, 15), 4, al, al); }
}

export default {
  // O sopro das narinas vira duas tempestades enroladas que engolem o sol e a caravana
  simunante(x, r) {
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 40; i++) { const a = i / 40 * T, g = i % 2 ? 118 : 160; B(x, i % 2 ? .45 : .8); x.beginPath(); x.moveTo(362 + cos(a - .035) * 88, 178 + sin(a - .035) * 88); x.lineTo(362 + cos(a) * g, 178 + sin(a) * g); x.lineTo(362 + cos(a + .035) * 88, 178 + sin(a + .035) * 88); x.fill(); }
    const s = disco(362, 178, 72); forma(x, s, 5, 1, 1); x.save(); x.clip(s); x.fillStyle = '#000'; x.globalAlpha = 1; for (let i = 0; i < 7; i++) x.fillRect(280, 162 + i * 13, 180, 2 + i * 1.5); x.restore();
    duna(x, [[-40, 640], [60, 610], [190, 632], [330, 600], [470, 628], [610, 596], [760, 630]], 13, 3, .55, 5);
    // tempestades pequenas de apoio, ao longe
    sopro(x, [330, 560], [250, 540], 38, 455, 74, 1, 1.9, 2, .52, .42); sopro(x, [390, 560], [470, 540], 690, 440, 74, -1, Math.PI - 1.9, 2, .52, .42);
    sopro(x, [285, 470], [180, 560], 128, 238, 132, 1, 2.2, 2.7, .6, .4, true); sopro(x, [350, 470], [480, 560], 606, 232, 132, -1, Math.PI - 2.2, 2.7, .6, .4, true);
    duna(x, [[-40, 720], [50, 690], [170, 706], [300, 684], [430, 712], [560, 690], [660, 700], [760, 676]], 15, 4.5, .9, 9);
    camelo(x, 546, 672, .42, -1, .05); camelo(x, 48, 668, .5, -1, .04); camelo(x, 654, 668, .5, -1, .06);
    // pedras e tijolos arrancados do chão
    for (const [a, b, t, g] of [[212, 316, 12, .4], [18, 352, 11, .9], [250, 90, 9, .2], [500, 262, 12, 1], [704, 344, 12, .3], [480, 96, 8, .7]]) { x.save(); x.translate(a, b); x.rotate(g); forma(x, cam([[-t, -t * .6], [t * .5, -t * .8], [t, 0], [t * .4, t * .8], [-t * .8, t * .5]], true), 3, 1); B(x, 1); x.fill(cam([[t * .5, -t * .8], [t, 0], [t * .4, t * .8], [0, 0]], true)); x.restore(); }
  },
  // Palmeiras, obelisco e camelos: o deserto inteiro curvado diante da naja
  najestade(x) {
    x.lineCap = 'round'; x.lineJoin = 'round'; const cx = 400, cy = 350;
    for (let i = 0; i < 40; i++) { const a = (i + .5) / 40 * T, w = i % 2 ? .02 : .045; B(x, i % 2 ? .9 : .4); x.fill(cam([[cx + cos(a) * 262, cy + sin(a) * 262], [cx + cos(a - w) * 640, cy + sin(a - w) * 640], [cx + cos(a + w) * 640, cy + sin(a + w) * 640]], true)); }
    forma(x, disco(cx, cy, 264), 6); B(x, 1); x.lineWidth = 3; x.stroke(disco(cx, cy, 214)); x.lineWidth = 2; x.stroke(disco(cx, cy, 206));
    for (let i = 0; i < 40; i++) { x.save(); x.translate(cx, cy); x.rotate(i / 40 * T); B(x, 1); const c = cam([[223, 0], [239, -9], [255, 0], [239, 9]], true); i % 2 ? x.fill(c) : (x.lineWidth = 2.5, x.stroke(c)); x.restore(); }
    duna(x, [[-40, 540], [80, 500], [200, 530], [330, 510], [480, 532], [640, 496], [760, 520]], 12, 3, .55, 5);
    reverencia(x, 640, 566, .62, 1, .9);
    duna(x, [[-40, 640], [100, 618], [240, 632], [400, 610], [560, 624], [680, 590], [760, 606]], 15, 4, .9, 9);
    reverencia(x, 158, 592, .7, 1);
    curvada(x, bez([10, 760], [-6, 470], [36, 60], [140, 226], 30), 30, 170, 1); curvada(x, bez([706, 760], [716, 400], [716, 40], [560, 128], 30), 28, 130, -1);
  },
  // Relógio do meio-dia em ponto, sino tocando e rivais no chão
  mandacarrasco(x) {
    x.lineCap = 'butt'; x.lineJoin = 'round'; const cx = 360, cy = 350;
    for (let i = 0; i < 36; i++) { const a = i / 36 * T; B(x, i % 2 ? .3 : .6); x.beginPath(); x.moveTo(cx + cos(a - .03) * 282, cy + sin(a - .03) * 282); x.lineTo(cx + cos(a - .05) * 640, cy + sin(a - .05) * 640); x.lineTo(cx + cos(a + .05) * 640, cy + sin(a + .05) * 640); x.lineTo(cx + cos(a + .03) * 282, cy + sin(a + .03) * 282); x.fill(); }
    forma(x, disco(cx, cy, 266), 9); B(x, 1); x.lineWidth = 3; x.stroke(disco(cx, cy, 254)); x.stroke(disco(cx, cy, 204));
    for (let i = 0; i < 60; i++) { x.save(); x.translate(cx, cy); x.rotate(i / 60 * T); if (i % 5) { x.fillRect(-1.5, -250, 3, 14); } else x.fill(i ? cam([[-8, -248], [8, -248], [4, -210], [-4, -210]], true) : cam([[0, -252], [15, -229], [0, -206], [-15, -229]], true)); x.restore(); }
    for (let i = 0; i < 72; i++) { const a = i / 72 * T; B(x, .5); x.lineWidth = 2; x.beginPath(); x.moveTo(cx + cos(a) * 196, cy + sin(a) * 196); x.lineTo(cx + cos(a) * (i % 2 ? 172 : 150), cy + sin(a) * (i % 2 ? 172 : 150)); x.stroke(); }
    forma(x, new Path2D('M360 152C372 172 384 178 382 194C380 206 368 206 368 214L372 350H348L352 214C352 206 340 206 338 194C336 178 348 172 360 152Z'), 5, 1, 1);
    // campanário à esquerda
    x.save(); x.translate(30, 34); x.fillStyle = '#000'; x.globalAlpha = 1; x.fillRect(-40, 160, 40, 560);
    const torre = caixa(-10, 292, 118, 420); forma(x, torre, 5); hachura(x, torre, 0, 15, 2, .45); hachura(x, torre, .8, 8, 2.4, .8, caixa(-10, 292, 34, 420));
    const vao = new Path2D('M-20 296V160H112V296Z'); forma(x, vao, 0);
    for (const a of [-8, 98]) forma(x, caixa(a, 160, 20, 134), 4, 1, a < 0 ? 0 : 1); forma(x, new Path2D('M-20 164L52 92L132 164Z'), 5); hachura(x, new Path2D('M-20 164L52 92L132 164Z'), 0, 10, 3, .9);
    forma(x, caixa(-20, 156, 156, 14), 4, 1, 1); forma(x, caixa(-20, 288, 146, 16), 4, 1, 1); sino(x, 52, 178, 1, .34);
    B(x, 1); x.lineWidth = 5; x.lineCap = 'round'; for (const [q, w] of [[96, 5], [116, 4], [136, 3]]) { x.lineWidth = w; x.beginPath(); x.arc(52, 226, q, -.42, .3); x.stroke(); }
    forma(x, new Path2D('M30 470V396C30 366 78 366 78 396V470Z'), 4); hachura(x, new Path2D('M30 470V396C30 366 78 366 78 396V470Z'), 1.57, 8, 2.5, .7);
    // casarão à direita
    x.restore();
    const casa = new Path2D('M628 712V262H644V236H664C668 206 700 200 740 200V712Z'); forma(x, casa, 5); hachura(x, casa, 1.57, 17, 2, .5); forma(x, caixa(616, 300, 120, 14), 4, 1, 1); forma(x, caixa(616, 470, 120, 14), 4, 1, 1);
    for (const y of [334, 510]) { forma(x, caixa(676, y, 60, 104), 4); hachura(x, caixa(676, y, 60, 104), 0, 11, 3, .9); }
    // chão e rivais caídos
    duna(x, [[-40, 648], [120, 640], [360, 634], [600, 640], [760, 648]], 17, 4, .9, 9);
    cacto(x, 596, 672, .95, 1.42); cacto(x, 112, 694, .7, -1.5); chapeu(x, 510, 186, .8, .5);
  },
  // Três voltas de abutres descendo sobre o templo em ruínas
  abutremor(x, r) {
    x.lineCap = 'round'; x.lineJoin = 'round';
    forma(x, disco(364, 178, 128), 5, 1, 0); hachura(x, disco(364, 178, 118), 0, 9, 4, .9);
    // espiral de três voltas: longe e fina no alto, perto e grossa embaixo
    const p = [], n = 240; for (let i = 0; i <= n; i++) { const t = i / n, a = -2.6 + t * T * 3, e = 120 + 262 * t; p.push([362 + cos(a) * e, 128 + 390 * t ** 1.25 + sin(a) * e * (.16 + .2 * t)]); }
    const W = i => 8 + 40 * (i / n) ** 1.5; forma(x, faixa(p, i => W(i) * .7, i => -W(i) * .7), 0);
    B(x, 1); x.fill(faixa(p, i => W(i) * .5, i => W(i) * .12)); B(x, .75); x.fill(faixa(p, i => -W(i) * .08, i => -W(i) * .24)); B(x, .5); x.fill(faixa(p, i => -W(i) * .42, i => -W(i) * .5));
    duna(x, [[-40, 640], [110, 606], [260, 636], [420, 612], [560, 634], [760, 600]], 14, 3, .6, 5);
    coluna(x, 196, 640, 560, 26, false, r, .55); coluna(x, 262, 640, 520, 26, true, r, .55); coluna(x, 560, 640, 540, 26, false, r, .55, -1);
    duna(x, [[-40, 700], [120, 682], [300, 704], [460, 688], [620, 700], [760, 680]], 16, 4, .9, 9);
    coluna(x, 62, 690, 560, 62, true, r); coluna(x, 146, 694, 618, 50, false, r); coluna(x, 660, 690, 556, 62, true, r, 1, -1); coluna(x, 574, 694, 610, 50, false, r, 1, -1);
    abutre(x, 300, 150, .42, -.25, .8); abutre(x, 440, 154, .46, .3, .8); abutre(x, 372, 122, .3, .1, .8);
    abutre(x, 92, 452, .82, .42); abutre(x, 640, 468, .62, -.4);
    // caveira de boi meio enterrada
    x.save(); x.translate(288, 668); x.rotate(-.14); x.scale(.72, .72); forma(x, new Path2D('M-20 -18C-40 -16 -56 -26 -60 -46C-46 -34 -32 -34 -18 -32C-8 -38 8 -38 18 -32C32 -34 46 -34 60 -46C56 -26 40 -16 20 -18C22 -4 12 6 11 26C6 32 -6 32 -11 26C-12 6 -22 -4 -20 -18Z'), 3, 1, 1); x.fillStyle = '#000'; x.globalAlpha = 1; for (const d of [-1, 1]) { x.fill(cam([[d * 5, -10], [d * 15, -16], [d * 13, -4]], true)); x.fill(cam([[d * 2, 20], [d * 6, 12], [d * 7, 22]], true)); } x.restore();
  },
};
