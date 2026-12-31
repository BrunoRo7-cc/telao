// Fundos exclusivos do bloco medo-b: Necropolvo, Ceifauno, Ossauro e Livrorror
const PI = Math.PI, TAU = PI * 2, { sin, cos, hypot, atan2, max, min, abs } = Math;
const B = '#fff', P = '#000';
// caminho: preenche com f, contorna com a espessura l
const forma = (x, cam, f, l = 0, a = 1) => { x.globalAlpha = 1; x.beginPath(); cam(); if (f) { x.fillStyle = f; x.fill(); } if (l) { x.globalAlpha = a; x.strokeStyle = B; x.lineWidth = l; x.stroke(); } x.globalAlpha = 1; };
const poli = (x, p, fecha) => { p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (fecha) x.closePath(); };
const risco = (x, p, l = 3, a = 1, c = B) => { x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = l; x.beginPath(); poli(x, p); x.stroke(); x.globalAlpha = 1; };
const bola = (x, a, b, r, f, l = 0, al = 1) => forma(x, () => x.arc(a, b, r, 0, TAU), f, l, al);
const em = (x, a, b, g, s, f) => { x.save(); x.translate(a, b); x.rotate(g); x.scale(s, abs(s)); f(); x.restore(); };
// curva suave que passa pelos pontos (Catmull-Rom)
const suave = (p, k = 14) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], d = p[min(p.length - 1, i + 2)]; for (let j = 0; j < k; j++) { const t = j / k, u = t * t, v = u * t; o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v))); } } o.push(p[p.length - 1]); return o; };
const normal = (p, i) => { const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
const desvia = (p, f) => p.map((q, i) => { const n = normal(p, i), d = f(i / (p.length - 1)); return [q[0] + n[0] * d, q[1] + n[1] * d]; });

// ---- Necropolvo
// tentáculo cheio, com ventosas vazadas do lado de dentro da curva
function tentaculo(x, pts, w0, w1, lado) {
  const e = suave(pts, 18), w = t => w0 + (w1 - w0) * t, a = desvia(e, t => w(t)), b = desvia(e, t => -w(t)).reverse();
  forma(x, () => poli(x, [...a, ...b], true), P, 12, 0); x.strokeStyle = P; x.lineWidth = 12; x.beginPath(); poli(x, [...a, ...b], true); x.stroke();
  forma(x, () => poli(x, [...a, ...b], true), B, 2);
  let ac = 0; for (let i = 1; i < e.length - 4; i++) { ac += hypot(e[i][0] - e[i - 1][0], e[i][1] - e[i - 1][1]); const l = w(i / e.length); if (ac > l * 1.55) { ac = 0; const n = normal(e, i); bola(x, e[i][0] + n[0] * lado * l * .42, e[i][1] + n[1] * lado * l * .42, l * .46, P); bola(x, e[i][0] + n[0] * lado * l * .42, e[i][1] + n[1] * lado * l * .42, l * .17, B); } }
}
const caracol = (cx, cy, r0, r1, a0, voltas, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, r = r0 + (r1 - r0) * t, a = a0 + voltas * TAU * t; return [cx + cos(a) * r, cy + sin(a) * r]; });
function portao(x) { // metade esquerda; a direita é espelho
  for (let i = 0; i < 8; i++) { const a = 146 + i * 30; risco(x, [[a, 470], [a, 900]], 6, .7); forma(x, () => poli(x, [[a, 430], [a + 9, 462], [a, 474], [a - 9, 462]], true), B); } risco(x, [[120, 500], [360, 500]], 6, .7);
  // arco de ferro
  const arco = d => suave([[118, 262 - d], [140, 176 - d], [230, 112 - d], [360, 88 - d]], 16);
  for (const [d, l] of [[0, 7], [24, 5]]) risco(x, arco(d), l);
  const m = arco(12); for (let i = 3; i < m.length; i += 5) bola(x, m[i][0], m[i][1], 6, P, 3.5);
  // braço de ferro que brota do arco e se enrola
  tentaculo(x, [[356, 84], [316, 88], [282, 112], [262, 152], ...caracol(216, 146, 43, 8, .45, 1.2, 12)], 21, 4, 1);
  // pilar de pedra
  forma(x, () => x.rect(-10, 268, 126, 640), P, 5);
  for (let j = 0; j < 12; j++) { const y = 300 + j * 52; risco(x, [[0, y], [116, y]], 4, .9); const v = j % 2 ? 58 : 88; risco(x, [[v, y], [v, y + 52]], 4, .9); for (let h = 0; h < 5; h++) risco(x, [[110, y + 8 + h * 9], [98 + h % 2 * 4, y + 8 + h * 9]], 2.5, .7); }
  forma(x, () => x.rect(-10, 250, 138, 22), B, 0);
}
function lampiao(x) { // no alto do pilar, chama acesa
  x.save(); x.translate(44, 14);
  forma(x, () => poli(x, [[14, 236], [2, 146], [74, 146], [62, 236]], true), P, 6); forma(x, () => poli(x, [[-8, 146], [38, 108], [84, 146]], true), B, 3);
  forma(x, () => { x.moveTo(38, 154); x.bezierCurveTo(64, 188, 58, 226, 38, 226); x.bezierCurveTo(18, 226, 16, 196, 38, 154); }, B); forma(x, () => { x.moveTo(39, 188); x.bezierCurveTo(50, 204, 47, 219, 38, 219); x.bezierCurveTo(28, 219, 28, 204, 39, 188); }, P);
  x.restore();
}

// ---- Ceifauno
function folha(x, a, b, g, s, pose, cheia) { // folha dançarina com braços e pernas
  em(x, a, b, g, s, () => {
    const m = [[[-16, 4], [-34, -8], [-44, -30]], [[16, 0], [34, 6], [48, -8]], [[-7, 34], [-12, 50], [-30, 60]], [[7, 34], [16, 48], [10, 66]]], n = [[[-16, 0], [-36, 6], [-46, -10]], [[16, -2], [32, -16], [36, -38]], [[-6, 34], [-2, 50], [-12, 68]], [[7, 34], [24, 42], [36, 30]]];
    for (const q of pose ? n : m) { risco(x, suave(q, 8), 12, 1, P); risco(x, suave(q, 8), 5); }
    const c = () => { x.moveTo(0, -56); x.quadraticCurveTo(6, -38, 18, -36); x.quadraticCurveTo(15, -26, 28, -14); x.quadraticCurveTo(18, -6, 24, 10); x.quadraticCurveTo(14, 14, 0, 42); x.quadraticCurveTo(-14, 14, -24, 10); x.quadraticCurveTo(-18, -6, -28, -14); x.quadraticCurveTo(-15, -26, -18, -36); x.quadraticCurveTo(-6, -38, 0, -56); };
    x.strokeStyle = P; x.lineWidth = 11; x.beginPath(); c(); x.stroke(); forma(x, c, cheia ? B : P, 4); const k = cheia ? P : B;
    risco(x, [[0, -44], [0, 34]], 3, 1, k); for (const [y, d] of [[-24, 12], [-6, 17], [12, 13]]) { risco(x, [[-d, y - 9], [0, y + 2], [d, y - 9]], 2.5, 1, k); }
  });
}
function trigo(x, bx, by, tx, ty, s) { // haste curva com espiga cheia
  const e = suave([[bx, by], [bx + (tx - bx) * .12, by + (ty - by) * .5], [tx, ty]], 16), n = e.length; risco(x, e, 4 * s, .9);
  const d = normal(e, n - 2), g = atan2(-d[0], d[1]); em(x, tx, ty, g, s, () => { for (let i = 0; i < 6; i++) for (const l of [-1, 1]) forma(x, () => x.ellipse(i * 14, l * 8, 11, 5.5, l * .5, 0, TAU), B, 0); forma(x, () => x.ellipse(88, 0, 12, 5, 0, 0, TAU), B); for (let i = 0; i < 6; i++) for (const l of [-1, 1]) risco(x, [[i * 14 + 8, l * 12], [i * 14 + 40, l * 25]], 2, .7); });
}

// ---- Ossauro
const osso = (x, a, b, g, s) => em(x, a, b, g, s, () => { const c = () => { x.moveTo(-34, -7); x.lineTo(34, -7); x.arc(42, -11, 11, 2.6, .9); x.arc(42, 11, 11, -.9, -2.6); x.lineTo(-34, 7); x.arc(-42, 11, 11, -.5, 4.05); x.arc(-42, -11, 11, 2.2, .5); x.closePath(); }; x.strokeStyle = P; x.lineWidth = 14; x.beginPath(); c(); x.stroke(); forma(x, c, B); risco(x, [[-26, 2], [22, 2]], 2.5, 1, P); });
function amonite(x, a, b, r, g, voltas = 2.6) {
  em(x, a, b, g, 1, () => {
    bola(x, 0, 0, r + 9, P); const f = t => r * Math.pow(.40, voltas - t), pt = (t, k = 1) => [cos(t * TAU) * f(t) * k, sin(t * TAU) * f(t) * k], n = 110, e = Array.from({ length: n + 1 }, (_, i) => pt(i / n * voltas));
    risco(x, e, 5); for (let t = voltas; t > .5; t -= .032 + .012 * (voltas - t)) { const o = pt(t, .97), i = t > 1 ? pt(t - 1, 1.08) : [0, 0], m = [(o[0] + i[0]) / 2 + sin(t * TAU) * f(t) * .07, (o[1] + i[1]) / 2 - cos(t * TAU) * f(t) * .07]; risco(x, suave([o, m, i], 4), max(1.6, r * .045 * (f(t) / r + .3)), .95); }
    risco(x, [pt(voltas), pt(voltas - 1)], 5); bola(x, 0, 0, r * .05, B);
  });
}
function trilobita(x, a, b, g, s) {
  em(x, a, b, g, s, () => { forma(x, () => x.ellipse(0, 0, 42, 62, 0, 0, TAU), P);
    forma(x, () => { x.moveTo(-36, -18); x.bezierCurveTo(-36, -70, 36, -70, 36, -18); x.quadraticCurveTo(0, -30, -36, -18); }, B); bola(x, -16, -36, 5, P); bola(x, 16, -36, 5, P); risco(x, suave([[-10, -24], [-9, -44], [0, -50], [9, -44], [10, -24]], 6), 2.5, 1, P);
    for (let i = 0; i < 8; i++) { const y = -12 + i * 8.2, w = 34 - i * i * .42; risco(x, suave([[-w, y + 7], [-w * .6, y - 1], [-9, y], [0, y - 3], [9, y], [w * .6, y - 1], [w, y + 7]], 5), 4.4); }
    risco(x, [[-9, -16], [-5, 54]], 2.5, 1, P); risco(x, [[9, -16], [5, 54]], 2.5, 1, P); });
}
function peixe(x, a, b, g, s) {
  em(x, a, b, g, s, () => { forma(x, () => x.ellipse(4, 0, 92, 34, 0, 0, TAU), P); risco(x, suave([[-46, 0], [0, -4], [62, 0]], 8), 5);
    for (let i = 0; i < 10; i++) { const u = -40 + i * 10, h = 24 * sin((i + 2.2) / 12 * PI); for (const l of [-1, 1]) risco(x, suave([[u, -2], [u + 5, l * h * .6], [u + 13, l * h]], 4), 3.2); }
    forma(x, () => { x.moveTo(-44, -19); x.quadraticCurveTo(-72, -19, -86, 0); x.lineTo(-66, 4); x.lineTo(-80, 11); x.quadraticCurveTo(-62, 21, -44, 18); x.quadraticCurveTo(-54, 0, -44, -19); }, B); bola(x, -62, -6, 5, P);
    for (const l of [-1, 1]) for (let i = 0; i < 4; i++) risco(x, [[62, 0], [88 - i * 3, l * (26 - i * 7)]], 3); });
}
function samambaia(x, pts, s) { const e = suave(pts, 14), n = e.length; risco(x, e, 14, 1, P); for (let i = 3; i < n - 1; i += 3) { const q = normal(e, i), h = s * (1 - i / n) + 5, d = [e[i + 1][0] - e[i][0], e[i + 1][1] - e[i][1]], k = hypot(...d) || 1; for (const l of [-1, 1]) { const f = [e[i][0] + q[0] * l * h + d[0] / k * h * .6, e[i][1] + q[1] * l * h + d[1] / k * h * .6]; risco(x, [e[i], f], 13, 1, P); risco(x, [e[i], f], 5.5); } } risco(x, e, 4); }

// ---- Livrorror
function dentes(x, cx, cy, r, h, n, r0) { // coroa de presas apontando para o meio
  for (let i = 0; i < n; i++) { const a = (i + r0) / n * TAU, d = TAU / n * .47, k = i % 3 ? .62 : 1, q = (t, s) => [cx + cos(t) * s, cy + sin(t) * s]; const c = () => { x.moveTo(...q(a - d, r + 3)); x.quadraticCurveTo(...q(a - d * .75, r - h * k * .6), ...q(a, r - h * k)); x.quadraticCurveTo(...q(a + d * .75, r - h * k * .6), ...q(a + d, r + 3)); x.closePath(); }; x.strokeStyle = P; x.lineWidth = 7; x.beginPath(); c(); x.stroke(); forma(x, c, B); risco(x, [q(a + d * .45, r - 3), q(a + d * .22, r - h * k * .5)], 2.5, 1, P); }
}
function lombada(x, w, h, tipo, cheio) { // livro em pé, base em y=0, topo em y=-h
  forma(x, () => x.rect(-w / 2, -h, w, h), cheio ? B : P, 3); const k = cheio ? P : B, f = (y, l) => risco(x, [[-w / 2 + 3, y], [w / 2 - 3, y]], l, 1, k);
  if (tipo === 0) { f(-h * .16, 3); f(-h * .22, 3); f(-h * .84, 3); f(-h * .78, 3); forma(x, () => poli(x, [[0, -h * .64], [w * .26, -h * .5], [0, -h * .36], [-w * .26, -h * .5]], true), k); }
  if (tipo === 1) { for (const t of [.15, .38, .62, .85]) f(-h * t, 5); }
  if (tipo === 2) { f(-h * .12, 3); f(-h * .88, 3); for (let i = 0; i < 7; i++) risco(x, [[-w * .22, -h * (.26 + i * .08)], [w * .22, -h * (.26 + i * .08)]], 2.5, 1, k); }
  if (tipo === 3) { // livro acordado: olho de fenda e boca
    forma(x, () => { x.moveTo(-w * .4, -h * .66); x.quadraticCurveTo(0, -h * .88, w * .4, -h * .66); x.quadraticCurveTo(0, -h * .5, -w * .4, -h * .66); }, k); forma(x, () => x.ellipse(0, -h * .68, w * .08, h * .085, 0, 0, TAU), cheio ? B : P);
    const z = []; for (let i = 0; i <= 6; i++) z.push([-w * .4 + i * w * .8 / 6, -h * (i % 2 ? .2 : .34)]); forma(x, () => poli(x, [[-w * .4, -h * .38], [w * .4, -h * .38], ...z.reverse()], true), k); f(-h * .1, 3); }
}

export default {
  // O portão do cemitério: arco de ferro com braços de polvo, dois lampiões acesos à espera de visita e a lua cheia.
  necropolvo(x, r) {
    x.save(); x.beginPath(); x.arc(360, 330, 250, 0, TAU); x.clip(); for (let y = 80; y < 585; y += 12) risco(x, [[60, y], [660, y]], 2 + 3 * abs(cos(y / 95)), .4); x.restore(); bola(x, 360, 330, 250, null, 5, .75);
    portao(x); lampiao(x); x.save(); x.translate(720, 0); x.scale(-1, 1); portao(x); lampiao(x); x.restore();
  },
  // A música da flauta vira uma pauta de vento que ondula em volta dele, com as folhas dançando no lugar das notas, sobre o trigal curvado.
  ceifauno(x, r) {
    for (const [a, b, c, d, s] of [[30, 930, 42, 672, 1.15], [70, 930, 82, 700, 1.15], [112, 930, 122, 734, 1.1], [30, 930, 6, 720, 1], [608, 930, 590, 736, 1.1], [650, 930, 628, 704, 1.15], [690, 930, 668, 674, 1.15], [700, 930, 706, 720, 1]]) trigo(x, a, b, c, d, s);
    // pauta de vento
    const e = suave([[190, 640], [112, 566], [66, 492], [112, 410], [122, 330], [66, 250], [76, 156], [170, 104], [270, 122], [360, 158], [450, 122], [550, 104], [644, 150], [658, 240], [602, 318], [622, 400], [668, 468], [630, 548], [540, 640]], 16), larg = t => 10 + 4 * sin(t * PI * 9);
    forma(x, () => poli(x, [...desvia(e, t => larg(t) * 2.7), ...desvia(e, t => -larg(t) * 2.7).reverse()], true), P); for (let k = -2; k <= 2; k++) risco(x, desvia(e, t => k * larg(t)), abs(k) === 2 ? 5 : 3);
    for (const [a, b, g, s, p, c] of [[112, 208, -.3, 1.15, 0, 1], [80, 372, .3, .95, 1, 1], [118, 496, -.25, .9, 0, 1], [318, 146, .3, .8, 1, 1], [404, 146, -.3, .8, 0, 1], [624, 208, .3, 1.15, 1, 1], [648, 352, -.25, .95, 0, 1], [616, 486, .25, .9, 1, 1]]) folha(x, a, b, g, s, p, c);
  },
  // Corte da terra em eras: camadas cheias de fósseis, e uma mordida enorme arrancada de sessenta milhões de anos.
  ossauro(x, r) {
    const cx = 390, cy = 640, onda = (q, a) => q + 9 * sin(a * 7 + q / 90) + 5 * sin(a * 13 + q / 60), pt = (q, a) => [cx + cos(a) * onda(q, a), cy + sin(a) * onda(q, a)], arco = q => Array.from({ length: 141 }, (_, i) => pt(q, -PI * 1.14 + i / 140 * PI * 1.28)), ang = i => -PI * 1.12 + i;
    const cheia = (a, b) => forma(x, () => poli(x, [...arco(a), ...arco(b).reverse()], true), B);
    for (let i = 0; i < 90; i++) for (let j = 0; j < 4; j++) { const p = pt(276 + j * 17, ang((i + j % 2 * .5) * .044)); bola(x, p[0], p[1], 3, B); }
    cheia(344, 366); for (let i = 0; i < 40; i++) risco(x, [pt(350, ang(i * .1)), pt(360, ang(i * .1 + .02))], 3, 1, P);
    for (let i = 0; i < 130; i++) risco(x, [pt(374, ang(i * .031)), pt(i % 3 ? 404 : 420, ang(i * .031 + .03))], 3, .7);
    for (const q of [434, 556]) risco(x, arco(q), 5);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 26; i++) { const s = ang((i + j % 2 * .5) * .15); risco(x, [pt(452 + j * 28, s), pt(452 + j * 28, s + .045)], 3.5, .6); }
    cheia(568, 590); for (let i = 0; i < 56; i++) risco(x, [pt(574, ang(i * .07)), pt(584, ang(i * .07 + .012))], 3, 1, P);
    for (const q of [628, 668, 712]) risco(x, arco(q), 4); for (let i = 0; i < 40; i++) { const s = ang(i * .1); risco(x, [pt(590, s), pt(628, s)], 4); risco(x, [pt(628, s + .05), pt(668, s + .05)], 4); risco(x, [pt(668, s), pt(712, s)], 4); }
    // a mordida: marcas redondas de dente na borda e migalhas caindo
    const mx = 692, my = 104, N = 5, bor = Array.from({ length: N + 1 }, (_, i) => { const a = .3 + i / N * 3.1; return [mx + cos(a) * 118, my + sin(a) * 118]; });
    const mord = () => { x.moveTo(800, -40); x.lineTo(800, bor[0][1]); x.lineTo(...bor[0]); for (let i = 1; i <= N; i++) { const a = bor[i - 1], b = bor[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = hypot(m[0] - mx, m[1] - my), u = (m[0] - mx) / d * 46, v = (m[1] - my) / d * 46; x.bezierCurveTo(a[0] + u, a[1] + v, b[0] + u, b[1] + v, b[0], b[1]); } x.lineTo(570, -40); x.closePath(); }; x.strokeStyle = P; x.lineWidth = 78; x.beginPath(); mord(); x.stroke(); x.strokeStyle = B; x.lineWidth = 54; x.beginPath(); mord(); x.stroke(); for (let i = 0; i < 26; i++) { const a = .3 + i * .123, q = 160 + (i * 7 % 4) * 7; bola(x, mx + cos(a) * q, my + sin(a) * q, 2.5 + i % 3 * 1.3, P); } forma(x, mord, P, 7);
    amonite(x, 106, 262, 50, .5); peixe(x, 138, 152, -.3, .95); trilobita(x, 84, 402, .2, .82); samambaia(x, [[262, 168], [310, 146], [362, 134], [426, 140]], 24); osso(x, 84, 520, -.7, .72); amonite(x, 688, 340, 30, 2);
    for (const [a, b, s] of [[632, 140, 12], [662, 172, 9], [660, 124, 6]]) em(x, a, b, a, 1, () => forma(x, () => poli(x, [[-s, -s * .4], [s * .3, -s], [s, s * .2], [-s * .2, s]], true), B));
  },
  // A biblioteca é uma garganta: anéis de estantes que descem até ele, cada prateleira com a sua fileira de presas.
  livrorror(x, r) {
    const cx = 360, cy = 345;
    for (const [q0, q1, n, h, nd] of [[566, 740, 40, 62, 36], [370, 494, 38, 56, 30], [226, 298, 32, 50, 22]]) {
      bola(x, cx, cy, q1 + 8, P);
      const passo = TAU / n; for (let i = 0; i < n; i++) { const a = i * passo, w = passo * q0 * .93, alt = (q1 - q0) * (.72 + r() * .24), t = r() < .3 ? 3 : r() * 3 | 0; x.save(); x.translate(cx + cos(a) * q0, cy + sin(a) * q0); x.rotate(a + PI / 2); if (r() < .12) x.rotate(.1); lombada(x, w, alt, t, r() < .36); x.restore(); }
      bola(x, cx, cy, q0 - 6, P, 12); dentes(x, cx, cy, q0 - 12, h, nd, .5); }
  },
};
