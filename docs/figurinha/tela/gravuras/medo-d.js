// Fundos exclusivos do bloco medo-d. Cada forma é preenchida de preto antes do traço, então o que está na frente tapa o que está atrás.
const TAU = Math.PI * 2;
// forma: f monta o caminho; a = força da luz, w = traço (0 = sem), cheio = 1 pinta de branco, 0 de preto, -1 não pinta
const F = (x, f, a = 1, w = 4, cheio = 0) => { x.beginPath(); f(x); if (cheio >= 0) { x.globalAlpha = cheio ? a : 1; x.fillStyle = cheio ? '#fff' : '#000'; x.fill(); } if (w) { x.globalAlpha = a; x.lineWidth = w; x.stroke(); } };
const T = (x, f, a = 1, w = 3) => F(x, f, a, w, -1);
const poli = (p, fecha = true) => x => { p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); if (fecha) x.closePath(); };
const macia = p => x => { x.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) { const f = i === p.length - 2; x.quadraticCurveTo(p[i][0], p[i][1], f ? p[i + 1][0] : (p[i][0] + p[i + 1][0]) / 2, f ? p[i + 1][1] : (p[i][1] + p[i + 1][1]) / 2); } };
const bola = (a, b, r, s = r, g = 0) => x => { x.moveTo(a + r * Math.cos(g), b + r * Math.sin(g)); x.ellipse(a, b, r, s, g, 0, TAU); };
const em = (x, a, b, e, g, f) => { x.save(); x.translate(a, b); x.rotate(g); x.scale(e, e); f(); x.restore(); };
const espiral = (a, b, R, voltas, g = 0, s = 1) => x => { for (let i = 0; i <= 60; i++) { const t = i / 60, q = g + s * t * voltas * TAU, k = R * (1 - t * .9); x[i ? 'lineTo' : 'moveTo'](a + k * Math.cos(q), b + k * Math.sin(q)); } };

// ---------- vampirante
const morcego = (x, a, b, e, g = 0, l = 1) => em(x, a, b, e, g, () => F(x, x => { x.moveTo(0, -8); x.lineTo(5, -17); x.lineTo(9, -7); x.quadraticCurveTo(28, -26, 58, -14); x.quadraticCurveTo(45, -4, 45, 12); x.quadraticCurveTo(34, 0, 25, 13); x.quadraticCurveTo(14, 4, 0, 22); x.quadraticCurveTo(-14, 4, -25, 13); x.quadraticCurveTo(-34, 0, -45, 12); x.quadraticCurveTo(-45, -4, -58, -14); x.quadraticCurveTo(-28, -26, -9, -7); x.lineTo(-5, -17); x.closePath(); }, l, 0, 1));
const coroa = (x, a, b, e, g = 0) => em(x, a, b, e, g, () => {
  F(x, poli([[-34, 16], [-42, -16], [-22, 0], [-14, -26], [0, -4], [14, -26], [22, 0], [42, -16], [34, 16]]), 1, 4); F(x, poli([[-34, 16], [34, 16], [32, 28], [-32, 28]]), 1, 0, 1);
  for (const [p, q] of [[-42, -20], [-14, -31], [14, -31], [42, -20]]) F(x, bola(p, q, 6), 1, 0, 1); });
const taca = (x, a, b, e, g = 0) => em(x, a, b, e, g, () => {
  F(x, x => { x.moveTo(-26, -34); x.bezierCurveTo(-32, 14, -10, 20, 0, 20); x.bezierCurveTo(10, 20, 32, 14, 26, -34); x.closePath(); }, 1, 4); F(x, x => { x.moveTo(-26, -14); x.quadraticCurveTo(-12, -22, 0, -14); x.quadraticCurveTo(12, -6, 26, -14); x.bezierCurveTo(24, 10, 8, 14, 0, 14); x.bezierCurveTo(-8, 14, -24, 10, -26, -14); }, 1, 0, 1);
  T(x, poli([[0, 20], [0, 52]], false), 1, 4); F(x, bola(0, 54, 18, 5), 1, 3); });
const convite = (x, a, b, e, g) => em(x, a, b, e, g, () => { F(x, poli([[-34, -22], [34, -22], [34, 22], [-34, 22]]), 1, 4); T(x, poli([[-34, -22], [0, 6], [34, -22]], false), 1, 3); T(x, x => { x.moveTo(-34, 22); x.lineTo(-10, 0); x.moveTo(34, 22); x.lineTo(10, 0); }, .7, 2); F(x, bola(0, 5, 8), 1, 0, 1); });
const espelho = (x, cx, cy, rx, ry, g, oq) => { // espelho oval pendurado; dentro, só o que ele veste
  T(x, poli([[cx, cy - ry - 16], [cx, 60]], false), .8, 3);
  em(x, cx, cy, 1, g, () => { const n = Math.round((rx + ry) / 5.2); for (let i = 0; i < n; i++) { const q = i / n * TAU; F(x, bola((rx + 11) * Math.cos(q), (ry + 11) * Math.sin(q), 7.5), 1, 3); }
    F(x, bola(0, 0, rx + 9, ry + 9), 1, 0, 1); F(x, bola(0, 0, rx, ry), 1, 0, 0); F(x, poli([[0, -ry - 30], [13, -ry - 14], [0, -ry - 4], [-13, -ry - 14]]), 1, 3, 1);
    x.save(); x.beginPath(); bola(0, 0, rx - 3, ry - 3)(x); x.clip(); for (const [o, w] of [[-14, 9], [2, 3], [52, 5]]) T(x, poli([[-rx, o + 24], [rx, o - 40]], false), .32, w); oq(); x.restore(); }); };

// ---------- aboborrasca
const folha = (x, a, b, e, g, l = 1, cheia = 0) => em(x, a, b, e, g, () => {
  F(x, x => { x.moveTo(0, -40); x.quadraticCurveTo(8, -28, 18, -28); x.quadraticCurveTo(15, -18, 27, -10); x.quadraticCurveTo(19, -3, 25, 9); x.quadraticCurveTo(13, 10, 10, 24); x.quadraticCurveTo(4, 22, 0, 30); x.quadraticCurveTo(-4, 22, -10, 24); x.quadraticCurveTo(-13, 10, -25, 9); x.quadraticCurveTo(-19, -3, -27, -10); x.quadraticCurveTo(-15, -18, -18, -28); x.quadraticCurveTo(-8, -28, 0, -40); x.closePath(); }, l, cheia ? 0 : 4, cheia);
  x.strokeStyle = cheia ? '#000' : '#fff'; T(x, x => { x.moveTo(0, -30); x.lineTo(0, 28); for (const y of [-14, 0, 13]) for (const s of [-1, 1]) { x.moveTo(0, y); x.lineTo(s * (y > 10 ? 7 : 15), y - 9); } }, l, 2.6); x.strokeStyle = '#fff'; T(x, macia([[0, 28], [2, 40], [9, 48]]), l, 4); });
const raio = (p, w) => { const n = p.length - 1, e = [], d = []; p.forEach((q, i) => { const k = w * (1 - i / n); e.push([q[0] - k, q[1] + k * .3]); d.unshift([q[0] + k, q[1] - k * .3]); }); return poli([...e, ...d]); };
const nuvem = (x, cx, cy, rx, ry, n, l, w) => { const p = i => [cx + rx * Math.cos(i / n * TAU), cy + ry * Math.sin(i / n * TAU)]; F(x, x => { x.moveTo(...p(0)); for (let i = 0; i < n; i++) { const a = p(i), b = p(i + 1), m = (i + .5) / n * TAU, k = 1.42 - .1 * (i % 2); x.quadraticCurveTo(cx + rx * k * Math.cos(m), cy + ry * k * Math.sin(m), b[0], b[1]); } x.closePath(); }, l, w); };

// ---------- gargatedral
const pedreiro = (x, a, b, e, s, l = 1) => em(x, a, b, e, 0, () => { x.scale(s, 1); F(x, bola(0, -40, 8), l, 0, 1); F(x, poli([[-12, -44], [0, -58], [12, -44]]), l, 0, 1); F(x, poli([[-8, -30], [8, -30], [12, -8], [-12, -8]]), l, 0, 1); T(x, x => { x.moveTo(-7, -8); x.lineTo(-9, 0); x.moveTo(7, -8); x.lineTo(9, 0); x.moveTo(7, -26); x.lineTo(22, -36); }, l, 5); T(x, poli([[17, -28], [30, -50]], false), l, 3); F(x, poli([[22, -57], [38, -48], [34, -41], [18, -50]]), l, 0, 1); });
const agulha = (x, cx, y, h, w, l) => { F(x, poli([[cx - w, y + h], [cx, y], [cx + w, y + h]]), l, 3.5); for (let i = 1; i < 7; i++) { const t = i / 7, k = w * t, v = y + h * t; for (const s of [-1, 1]) T(x, x => { x.moveTo(cx + s * k, v); x.quadraticCurveTo(cx + s * (k + 10), v, cx + s * (k + 9), v - 9); }, l, 3); T(x, poli([[cx - k, v], [cx + k, v]], false), l * .6, 2); } F(x, bola(cx, y - 5, 6), l, 0, 1);
  F(x, poli([[cx - w, y + h], [cx + w, y + h], [cx + w, 700], [cx - w, 700]]), l, 3.5); for (let v = y + h + 20; v < 640; v += 92) F(x, x => { x.moveTo(cx - w * .45, v + 62); x.lineTo(cx - w * .45, v + 26); x.quadraticCurveTo(cx - w * .4, v + 8, cx, v); x.quadraticCurveTo(cx + w * .4, v + 8, cx + w * .45, v + 26); x.lineTo(cx + w * .45, v + 62); x.closePath(); }, l, 3, l > .5 ? 1 : 0); };

// ---------- caldeiraz
const olho = (x, a, b, e, g) => em(x, a, b, e, g, () => { T(x, x => { x.moveTo(-26, 4); x.quadraticCurveTo(-44, 0, -52, 14); x.moveTo(-26, -2); x.quadraticCurveTo(-42, -14, -56, -8); }, 1, 4); F(x, bola(0, 0, 28), 1, 4); F(x, bola(8, 0, 14), 1, 0, 1); F(x, bola(10, 0, 6), 1, 0, 0); T(x, macia([[-24, -8], [-14, -10], [-10, -18]]), .8, 2); T(x, macia([[-24, 8], [-14, 9], [-9, 17]]), .8, 2); });
const espinha = (x, a, b, e, g) => em(x, a, b, e, g, () => { T(x, macia([[-34, 0], [0, -7], [52, 2]]), 1, 5); for (let i = 0; i < 6; i++) { const u = -20 + i * 11, h = 21 - i * 2.4; T(x, x => { x.moveTo(u - 5, -h - 3); x.quadraticCurveTo(u + 3, -8, u, -3); x.quadraticCurveTo(u + 3, 6, u - 5, h - 3); }, 1, 3.5); } F(x, x => { x.moveTo(-32, -17); x.quadraticCurveTo(-62, -14, -70, 3); x.lineTo(-56, 5); x.lineTo(-64, 12); x.quadraticCurveTo(-48, 20, -32, 16); x.closePath(); }, 1, 4); F(x, bola(-47, -3, 5), 1, 0, 1); F(x, poli([[50, 2], [70, -17], [64, 2], [70, 20]]), 1, 0, 1); });
const cogumelo = (x, a, b, e, g) => em(x, a, b, e, g, () => { F(x, x => { x.moveTo(-10, 0); x.quadraticCurveTo(-8, 20, -14, 34); x.quadraticCurveTo(0, 42, 14, 34); x.quadraticCurveTo(8, 20, 10, 0); x.closePath(); }, 1, 4); F(x, x => { x.moveTo(-34, 4); x.bezierCurveTo(-32, -44, 32, -44, 34, 4); x.quadraticCurveTo(0, 14, -34, 4); }, 1, 0, 1); for (const [p, q, r] of [[-14, -12, 7], [8, -20, 6], [18, -4, 5]]) F(x, bola(p, q, r), 1, 0, 0); });
const osso = (x, a, b, e, g) => em(x, a, b, e, g, () => { for (const s of [-1, 1]) for (const t of [-1, 1]) F(x, bola(s * 30, t * 7, 9), 1, 0, 1); F(x, poli([[-30, -5], [30, -5], [30, 5], [-30, 5]]), 1, 0, 1); });
const bota = (x, a, b, e, g) => em(x, a, b, e, g, () => { F(x, x => { x.moveTo(-20, -40); x.lineTo(12, -40); x.lineTo(12, 2); x.quadraticCurveTo(42, 4, 42, 24); x.lineTo(-20, 24); x.closePath(); }, 1, 4); F(x, poli([[-22, 24], [44, 24], [44, 33], [-22, 33]]), 1, 0, 1); T(x, x => { x.moveTo(-20, -30); x.lineTo(12, -30); for (const y of [-18, -8, 2]) { x.moveTo(0, y - 4); x.lineTo(12, y); } }, .9, 3); });
const tigela = (x, a, b, e, g) => em(x, a, b, e, g, () => { F(x, x => { x.moveTo(-42, -8); x.bezierCurveTo(-38, 34, 38, 34, 42, -8); x.closePath(); }, 1, 4); F(x, bola(0, -8, 42, 10), 1, 4); T(x, macia([[-36, 6], [0, 18], [36, 6]]), 1, 5); });

export default {
  // salão de espelhos à meia-noite: os espelhos refletem a coroa e o monóculo, mas ninguém dentro deles
  vampirante(x, r) {
    for (let i = 0; i < 48; i++) { const q = i / 48 * TAU, a = i % 2 ? 172 : 180, b = i % 2 ? 250 : 560; T(x, poli([[360 + a * Math.cos(q), 266 + a * Math.sin(q)], [360 + b * Math.cos(q), 266 + b * Math.sin(q)]], false), i % 2 ? .4 : .5, i % 2 ? 2 : 3); }
    F(x, poli([[0, 640], [720, 640], [720, 900], [0, 900]]), 1, 0); // piso xadrez em perspectiva
    const ys = [640, 660, 688, 728, 790, 900]; for (let j = 0; j < 5; j++) for (let i = -14; i < 14; i++) if ((i + j) & 1) { const k = y => (y - 560) / 80, X = (n, y) => 360 + n * 34 * k(y); F(x, poli([[X(i, ys[j]), ys[j]], [X(i + 1, ys[j]), ys[j]], [X(i + 1, ys[j + 1]), ys[j + 1]], [X(i, ys[j + 1]), ys[j + 1]]]), .4, 0, 1); }
    // relógio com os dois ponteiros no alto
    F(x, bola(360, 266, 160), 1, 5); F(x, bola(360, 266, 150), 1, 0, 1); F(x, bola(360, 266, 112), 1, 0, 0); T(x, bola(360, 266, 104), .8, 2.5); x.fillStyle = '#000';
    for (let i = 0; i < 60; i++) em(x, 360, 266, 1, i / 60 * TAU, () => i % 5 ? F(x, bola(0, -143, 2.2), 1, 0, 0) : F(x, poli([[0, -147], [8, -132], [0, -116], [-8, -132]]), 1, 0, 0));
    F(x, poli([[-8, 0], [-8, -70], [-19, -84], [0, -141], [19, -84], [8, -70], [8, 0]].map(p => [360 + p[0], 266 + p[1]])), 1, 0, 0); F(x, poli([[-5, 0], [-5, -72], [-13, -85], [0, -131], [13, -85], [5, -72], [5, 0]].map(p => [360 + p[0], 266 + p[1]])), 1, 0, 1);
    // espelhos: a coroa, o monóculo, a taça e o convite flutuam sem dono
    espelho(x, 641, 216, 31, 48, .08, () => { coroa(x, 0, -14, .56); F(x, bola(8, 20, 9), 1, 4); T(x, macia([[17, 22], [22, 36], [10, 48]]), .9, 2.5); });
    espelho(x, 640, 596, 36, 60, -.06, () => { coroa(x, 2, -28, .6); taca(x, 0, 22, .55, .18); });
    espelho(x, 74, 424, 30, 40, .1, () => { coroa(x, 0, -8, .5); F(x, bola(6, 17, 8), 1, 3.5); });
    for (const [a, b, e, g] of [[566, 158, .5, -.12], [150, 150, .5, .2], [72, 138, .42, -.25]]) morcego(x, a, b, e, g);
  },

  // o outono virou tempestade: a nuvem tem cara de abóbora e cospe raio; o vento arranca as folhas da árvore e entorta a vila
  aboborrasca(x, r) {
    // vento em voltas em torno dela
    for (let i = 0; i < 15; i++) { const R = 250 + i * 19, g0 = r() * TAU, l = .3 + .35 * (i % 3 === 0); for (let k = 0; k < 3; k++) { const a = g0 + k * TAU / 3; T(x, x => x.ellipse(360, 400, R, R * .92, -.25, a, a + 1.1 + r() * .7), l, i % 3 ? 2.5 : 5); } }
    // colinas e vila torta
    F(x, x => { x.moveTo(0, 640); x.quadraticCurveTo(170, 590, 360, 640); x.quadraticCurveTo(560, 690, 720, 610); x.lineTo(720, 900); x.lineTo(0, 900); x.closePath(); }, .9, 4);
    for (let i = 0; i < 26; i++) T(x, macia([[i * 30 - 20, 660 + 14 * Math.sin(i)], [i * 30 - 6, 690], [i * 30 - 26, 730]]), .35, 2.5);
    for (const [a, b, e, g] of [[688, 634, 1, .16], [612, 662, .72, .2]]) em(x, a, b, e, g, () => {
      F(x, poli([[-26, 0], [-26, -56], [26, -56], [26, 0]]), 1, 4); F(x, poli([[-36, -52], [0, -112], [36, -52]]), 1, 4); for (let i = 1; i < 5; i++) T(x, poli([[-36 + i * 7, -52], [i * 2 - 2, -106 + i * 6]], false), .8, 2); F(x, poli([[-12, -20], [-12, -40], [12, -40], [12, -20]]), 1, 0, 1); T(x, poli([[0, -112], [0, -142]], false), 1, 3); F(x, poli([[-20, -134], [10, -134], [10, -142], [24, -130], [10, -118], [10, -126], [-20, -126]]), 1, 0, 1); });
    // árvore pelada, vergada pelo vento
    x.save(); x.translate(58, 0); F(x, x => { x.moveTo(8, 712); x.bezierCurveTo(26, 660, 0, 600, 24, 540); x.bezierCurveTo(38, 500, 90, 498, 118, 520); x.bezierCurveTo(86, 512, 58, 520, 50, 548); x.bezierCurveTo(36, 600, 58, 660, 66, 712); x.closePath(); }, 1, 0, 1);
    for (const [p, w] of [[[[34, 540], [20, 490], [36, 440], [22, 400]], 9], [[[30, 480], [46, 450], [58, 450]], 5], [[[44, 560], [90, 540], [140, 566], [168, 560]], 8], [[[100, 552], [120, 580], [150, 590]], 5], [[[70, 514], [100, 500], [140, 516]], 5], [[[28, 450], [8, 430], [4, 404]], 5]]) T(x, macia(p), 1, w);
    x.strokeStyle = '#000'; for (const d of [0, 14, 26]) T(x, macia([[24 + d, 704], [26 + d * .6, 640], [24 + d * .5, 570]]), 1, 2.5); F(x, bola(33, 632, 6, 11), 1, 0, 0); x.strokeStyle = '#fff'; x.restore();
    // teto de nuvens
    nuvem(x, 30, 96, 100, 40, 9, .55, 4); nuvem(x, 400, 84, 120, 40, 10, .55, 4); nuvem(x, 226, 104, 86, 40, 9, .85, 4); T(x, espiral(226, 108, 28, 1.6, 2), .8, 3.5); T(x, espiral(36, 104, 26, 1.5, 1), .6, 3.5);
    for (let i = 0; i < 13; i++) { const a = 160 + i * 11, b = 160 + (i % 3) * 13; T(x, poli([[a, b], [a - 14, b + 40]], false), .5, 2.5); }
    // raios
    x.save(); x.translate(612, 246); x.scale(.86, .86); x.translate(-624, -252);
    F(x, raio([[588, 340], [560, 402], [604, 410], [650, 398], [640, 470], [690, 460], [668, 566]], 17), 1, 0, 1); F(x, raio([[700, 330], [690, 384], [718, 392], [704, 440]], 9), .9, 0, 1); F(x, raio([[26, 150], [6, 214], [36, 220], [14, 300], [40, 306], [22, 384]], 11), 1, 0, 1);
    // a nuvem-abóbora
    F(x, x => { x.moveTo(606, 146); x.quadraticCurveTo(604, 118, 582, 104); x.lineTo(618, 98); x.quadraticCurveTo(638, 118, 640, 146); x.closePath(); }, 1, 4);
    nuvem(x, 624, 252, 90, 90, 11, 1, 6); for (const k of [-66, -28, 28, 66]) T(x, x => { x.moveTo(624 + k * .5, 152); x.quadraticCurveTo(624 + k * 1.35, 172, 624 + k * 1.3, 206); }, .55, 3); for (const k of [-52, 0, 52]) T(x, x => { x.moveTo(624 + k * 1.2, 318); x.quadraticCurveTo(624 + k, 338, 624 + k * .7, 346); }, .55, 3);
    F(x, poli([[556, 206], [608, 238], [562, 246]]), 1, 0, 1); F(x, poli([[692, 206], [640, 238], [686, 246]]), 1, 0, 1); F(x, poli([[624, 246], [614, 262], [634, 262]]), 1, 0, 1);
    F(x, poli([[548, 266], [576, 282], [588, 272], [604, 288], [624, 276], [644, 288], [660, 272], [672, 282], [702, 266], [688, 308], [670, 302], [658, 326], [640, 306], [624, 330], [608, 306], [590, 326], [578, 302], [560, 308]]), 1, 0, 1); x.restore();
    // folhas arrancadas
    for (const [a, b, e, g, l, c] of [[446, 150, .95, .9, 1, 0], [494, 188, .5, 2.2, .9, 1], [386, 118, .5, -.5, .8, 1], [262, 190, .62, -.9, 1, 1], [176, 128, .55, 1.4, 1, 1], [172, 516, .5, 1.2, 1, 0], [150, 640, .55, 2.4, 1, 1], [84, 470, .4, .6, 1, 1], [700, 500, .5, -.8, 1, 0], [600, 540, .42, .6, .9, 1], [18, 344, .5, .5, 1, 0], [560, 610, .4, 1.5, .8, 1]]) folha(x, a, b, e, g, l, c);
  },

  // a obra parou o mundo para caber nela: falta só a pedra de fecho do arco, pendurada no guindaste
  gargatedral(x, r) {
    for (const [a, y, h, w] of [[92, 118, 120, 24], [196, 78, 110, 22], [520, 78, 110, 22], [30, 150, 130, 26]]) agulha(x, a, y, h, w, .42);
    const c = (o, t, s) => { const u = 1 - t, P = [[300 + o, 440], [300 + o, 270 - o * .5], [205 + o * .7, 168 - o * .9], [0, 158 - o]]; const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [360 + s * P.reduce((m, p, i) => m + p[0] * k[i], 0), P.reduce((m, p, i) => m + p[1] * k[i], 0)]; };
    const N = 11, fim = .87;
    for (const s of [-1, 1]) {
      // pilares em feixe até o chão
      for (const [o, w] of [[34, 24], [14, 18], [-2, 12]]) { const a = 360 + s * (300 + o); F(x, poli([[a - w / 2, 440], [a + w / 2, 440], [a + w / 2, 660], [a - w / 2, 660]]), 1, 4); for (let y = 470; y < 650; y += 26) T(x, poli([[a - w / 2, y], [a + w / 2, y]], false), .45, 2); T(x, poli([[a + s * w * .22, 446], [a + s * w * .22, 656]], false), .6, 2.5); }
      const a = 360 + s * 322; F(x, poli([[a - 44, 424], [a + 44, 424], [a + 34, 446], [a - 34, 446]]), 1, 4); F(x, poli([[a - 48, 416], [a + 48, 416], [a + 48, 425], [a - 48, 425]]), 1, 0, 1); F(x, poli([[a - 38, 654], [a + 38, 654], [a + 50, 676], [a - 50, 676]]), 1, 4); F(x, poli([[a - 56, 676], [a + 56, 676], [a + 56, 688], [a - 56, 688]]), 1, 0, 1);
      // aduelas do arco: três voltas
      for (let i = 0; i < N; i++) { const t0 = i / N * fim, t1 = (i + 1) / N * fim, q = (o0, o1, l, w, ch) => { const p = []; for (let k = 0; k <= 4; k++) p.push(c(o0, t0 + (t1 - t0) * k / 4, s)); for (let k = 4; k >= 0; k--) p.push(c(o1, t0 + (t1 - t0) * k / 4, s)); F(x, poli(p), l, w, ch); };
        q(0, 14, 1, 3, i % 2); q(14, 46, 1, 4, 0); for (let k = 1; k < 6; k++) { const t = t0 + (t1 - t0) * (.5 + k * .08); T(x, poli([c(20, t, s), c(20 + 4 * k, t, s)], false), .55, 2.2); }
        const m = c(47, (t0 + t1) / 2, s), n = c(62, (t0 + t1) / 2, s); F(x, bola((m[0] + n[0]) / 2, (m[1] + n[1]) / 2, 8), 1, 0, 1); T(x, bola(n[0], n[1], 5), .8, 3); }
    }
    // guindaste de roda, à direita
    T(x, x => { x.moveTo(690, 420); x.lineTo(690, 96); x.moveTo(672, 420); x.lineTo(672, 96); for (let y = 100; y < 410; y += 32) { x.moveTo(672, y); x.lineTo(690, y + 32); } }, 1, 3.5);
    F(x, poli([[716, 116], [716, 100], [352, 62], [352, 72]]), 1, 4); for (let i = 0; i < 12; i++) { const a = 372 + i * 28; T(x, poli([[a, 66 + i * 2.9], [a + 14, 76 + i * 3.1]], false), .7, 2.5); }
    F(x, bola(634, 178, 47), 1, 6); T(x, bola(634, 178, 35), 1, 3); for (let i = 0; i < 24; i++) { const q = i / 24 * TAU; T(x, poli([[634 + 36 * Math.cos(q), 178 + 36 * Math.sin(q)], [634 + 46 * Math.cos(q), 178 + 46 * Math.sin(q)]], false), .8, 2.5); } pedreiro(x, 630, 212, .8, 1); T(x, poli([[616, 136], [560, 86]], false), .9, 3);
    // a pedra de fecho, com a cara dela, descendo no vão
    T(x, x => { x.moveTo(360, 66); x.lineTo(360, 92); x.moveTo(330, 112); x.lineTo(360, 90); x.lineTo(390, 112); }, 1, 3.5); em(x, 360, 132, 1, -.07, () => { F(x, poli([[-36, -24], [36, -24], [23, 26], [-23, 26]]), 1, 5, 1); for (const s of [-1, 1]) F(x, poli([[s * 19, -12], [s * 5, -5], [s * 16, -2]]), 1, 0, 0); F(x, poli([[-17, 4], [17, 4], [12, 11], [8, 6], [4, 14], [0, 6], [-4, 14], [-8, 6], [-12, 11]]), 1, 0, 0); });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) T(x, poli([[360 + s * (48 + i * 8), 120 + i * 9], [360 + s * (56 + i * 10), 116 + i * 9]], false), .9, 3);
    // andaime e gente trabalhando
    T(x, x => { x.moveTo(50, 100); x.lineTo(50, 420); x.moveTo(50, 236); x.lineTo(104, 196); }, .9, 4); F(x, poli([[0, 188], [122, 188], [122, 197], [0, 197]]), 1, 0, 1); pedreiro(x, 82, 188, 1.1, 1);
    F(x, poli([[0, 700], [0, 690], [720, 690], [720, 700]]), .8, 0, 1); for (const [a, b] of [[92, 690], [118, 690], [105, 668], [540, 690], [566, 690], [592, 690], [553, 668], [579, 668], [566, 646]]) { F(x, poli([[a - 12, b], [a - 12, b - 20], [a + 12, b - 20], [a + 12, b]]), 1, 3); T(x, poli([[a + 2, b - 4], [a + 8, b - 14]], false), .6, 2); } pedreiro(x, 624, 690, .95, -1);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) T(x, x => x.rect(i * 60 - (j % 2) * 30, 704 + j * 28, 54, 23), .35, 2);
  },

  // a sopa que ninguém pediu: o vapor vira um cozinheiro fantasma, os ingredientes voam e os convidados largaram as cadeiras
  caldeiraz(x, r) {
    // vapor: fitas de linhas paralelas saindo da panela
    const fita = (p, n, d, l) => { F(x, x => { const e = p.map(([a, b]) => [a, b - d * n / 2]), g = p.map(([a, b]) => [a, b + d * n / 2]).reverse(); macia(e)(x); x.lineTo(...g[0]); macia([g[0], ...g.slice(1)])(x); }, 0, 0, -1); for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; T(x, macia(p.map(([a, b], j) => [a + k * d * .35, b + k * d * (.5 + .5 * Math.sin(j * 1.3 + 1))])), i === 0 || i === n - 1 ? l : l * .55, i === 0 || i === n - 1 ? 5 : 2.5); } };
    fita([[360, 300], [330, 200], [280, 168], [220, 220], [150, 300], [60, 300], [20, 400], [60, 480], [20, 600]], 6, 13, .8);
    fita([[400, 300], [420, 210], [500, 160], [560, 190], [640, 150], [700, 210], [690, 320], [716, 420]], 6, 13, .8);
    for (const [a, b, R, g, s] of [[470, 128, 36, 1, 1], [668, 122, 40, 3, -1], [30, 520, 34, 0, 1], [700, 300, 26, 2, -1], [304, 128, 24, 2, 1]]) { F(x, bola(a, b, R + 4), 1, 0); T(x, espiral(a, b, R, 2, g, s), .9, 4.5); }
    // cozinheiro fantasma
    x.save(); x.translate(146, 190); x.scale(.9, .9); x.translate(-118, -180);
    F(x, x => { x.moveTo(44, 178); x.bezierCurveTo(20, 236, 34, 276, 70, 282); x.quadraticCurveTo(96, 306, 122, 282); x.quadraticCurveTo(150, 296, 172, 266); x.bezierCurveTo(222, 262, 232, 226, 268, 234); x.bezierCurveTo(240, 200, 216, 214, 196, 178); x.closePath(); }, 1, 6);
    F(x, x => { x.moveTo(52, 180); x.lineTo(46, 142); x.bezierCurveTo(4, 128, 22, 82, 60, 94); x.bezierCurveTo(76, 58, 142, 54, 156, 88); x.bezierCurveTo(204, 74, 220, 128, 180, 142); x.lineTo(190, 180); x.quadraticCurveTo(120, 160, 52, 180); }, 1, 5); T(x, macia([[48, 152], [116, 134], [184, 152]]), 1, 4); for (const a of [84, 118, 152]) T(x, poli([[a, 136], [a + (118 - a) * .12, 108]], false), .7, 3);
    F(x, poli([[62, 188], [106, 206], [98, 224], [74, 220]]), 1, 0, 1); F(x, poli([[178, 188], [134, 206], [142, 224], [166, 220]]), 1, 0, 1);
    F(x, x => { x.moveTo(62, 234); x.quadraticCurveTo(120, 250, 180, 232); x.quadraticCurveTo(160, 274, 118, 274); x.quadraticCurveTo(76, 272, 62, 234); }, 1, 0, 1); x.strokeStyle = '#000'; T(x, x => { x.moveTo(66, 252); for (let i = 0; i < 9; i++) x.lineTo(78 + i * 11, i % 2 ? 260 : 248); }, 1, 4); x.strokeStyle = '#fff';
    x.restore();
    // ingredientes no ar
    espinha(x, 392, 142, .95, -.18); olho(x, 500, 164, .7, .5); bota(x, 656, 222, .66, .3); cogumelo(x, 30, 344, .8, -.35); osso(x, 34, 430, .8, .9);
    for (let i = 0; i < 16; i++) { const [a, b] = [[230, 130], [330, 172], [454, 186], [508, 106], [610, 176], [634, 96], [712, 160], [10, 300], [62, 392], [12, 476], [70, 556], [708, 480], [716, 540], [330, 104], [520, 176], [206, 292]][i], R = 4 + r() * 7; F(x, bola(a, b, R), .95, 3); T(x, x => x.arc(a, b, R * .5, 3.4, 4.6), .8, 2); }
    // mesa largada: cadeira caída à esquerda, tigelas à direita, fogo entre as pernas
    T(x, x => { for (let i = 0; i < 7; i++) { x.moveTo(0, 698 + i * i * 5); x.lineTo(720, 698 + i * i * 5); } }, .35, 2.5);
    em(x, 128, 664, .95, .1, () => { F(x, poli([[-78, 22], [-70, 8], [38, 8], [38, 22]]), 1, 4); F(x, poli([[30, 26], [30, -56], [44, -56], [44, 26]]), 1, 4); T(x, x => { x.moveTo(44, -48); x.lineTo(92, -40); x.moveTo(44, 16); x.lineTo(92, 22); }, 1, 7); for (const y of [-6]) T(x, poli([[-66, 8], [-60, -28], [20, -28], [30, -20]], false), 1, 6); T(x, x => { for (const a of [-44, -26, -8, 10]) { x.moveTo(a, -26); x.lineTo(a - 3, 8); } }, .9, 4); });
    tigela(x, 568, 634, .56, 0); T(x, macia([[560, 616], [551, 598], [569, 582], [559, 560]]), .9, 4); T(x, macia([[579, 616], [570, 598], [588, 578], [578, 548]]), .9, 4); tigela(x, 664, 664, .62, 0);
    for (const [a, h, w] of [[316, 74, 24], [404, 78, 24], [360, 112, 34]]) { F(x, x => { x.moveTo(a - w, 700); x.bezierCurveTo(a - w * 1.5, 700 - h * .5, a - w * .1, 700 - h * .5, a - w * .2, 700 - h); x.bezierCurveTo(a + w * 1.1, 700 - h * .7, a + w * 1.5, 700 - h * .3, a + w, 700); x.closePath(); }, 1, 4); F(x, x => { x.moveTo(a - w * .5, 700); x.quadraticCurveTo(a - w * .5, 700 - h * .3, a, 700 - h * .55); x.quadraticCurveTo(a + w * .8, 700 - h * .25, a + w * .5, 700); x.closePath(); }, 1, 0, 1); }
  },
};
