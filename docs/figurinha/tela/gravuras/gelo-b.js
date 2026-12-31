// gelo-b: borealia, zerograu, aurorujal, lebrasgo
const P = Math.PI, C = Math.cos, S = Math.sin;
const linha = (x, pts, fecha) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (fecha) x.closePath(); };
const traco = (x, lw, a = 1) => { x.globalAlpha = a; x.lineWidth = lw; x.stroke(); x.globalAlpha = 1; };
const enche = (x, a = 1) => { x.globalAlpha = a; x.fill(); x.globalAlpha = 1; };
const apaga = x => { x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; };
const risco = (x, a, b, c, d) => { x.moveTo(a, b); x.lineTo(c, d); };
// curva lisa pelos pontos, amostrada a cada `passo` px: [x, y, ângulo]
function curva(pts, passo) {
  const b = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; for (let k = 0; k < 40; k++) { const t = k / 40, f = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); b.push([f(0), f(1)]); } }
  const o = []; let falta = 0; for (let i = 1; i < b.length; i++) { const dx = b[i][0] - b[i - 1][0], dy = b[i][1] - b[i - 1][1], L = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); while (falta < L) { o.push([b[i - 1][0] + dx * falta / L, b[i - 1][1] + dy * falta / L, a]); falta += passo; } falta -= L; } return o;
}
const estrela = (x, cx, cy, r, a = 1) => { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * P / 4, R = i % 2 ? r * .17 : r; x.lineTo(cx + S(q) * R, cy - C(q) * R); } x.closePath(); enche(x, a); };
// hachura paralela dentro do caminho atual
function hachura(x, ang, passo, lw, a, cx = 360, cy = 450, R = 600) { x.save(); x.clip(); x.translate(cx, cy); x.rotate(ang); x.beginPath(); for (let y = -R; y < R; y += passo) risco(x, -R, y, R, y); traco(x, lw, a); x.restore(); }
function pinheiro(x, cx, base, h, a = 1) { const n = 5, w = h * .3; x.beginPath(); x.moveTo(cx, base - h); for (let i = 1; i <= n; i++) { const y = base - h + h * .9 * i / n, l = w * i / n; x.lineTo(cx + l, y); x.lineTo(cx + l * .5, y - 3); } for (let i = n; i >= 1; i--) { const y = base - h + h * .9 * i / n, l = w * i / n; x.lineTo(cx - l * .5, y - 3); x.lineTo(cx - l, y); } x.closePath(); apaga(x); traco(x, 3, a); x.save(); x.clip(); x.beginPath(); x.rect(cx, base - h, w, h); x.clip(); x.beginPath(); for (let y = base - h; y < base; y += 6) risco(x, cx, y, cx + w, y + 8); traco(x, 2, a * .8); x.restore(); }
function montanha(x, pts, base, a) { linha(x, [[pts[0][0], base], ...pts, [pts[pts.length - 1][0], base]], true); apaga(x); linha(x, pts); traco(x, 4, a); for (let i = 1; i < pts.length - 1; i++) { const [px, py] = pts[i]; if (py >= pts[i - 1][1] || py >= pts[i + 1][1]) continue; const q = pts[i + 1], h = q[1] - py; linha(x, [[px, py], [px - 8, py + h * .35], [px + 6, py + h * .55], [px - 4, py + h], [q[0], q[1]]], true); hachura(x, 1.05, 8, 2.5, a * .8); } }

export default {
  // A aurora é o corpo dela: faixa de escamas que cruza o céu e termina em cauda de plumas, acesa sobre o fiorde.
  borealia(x, r) {
    x.lineJoin = x.lineCap = 'round';
    for (let i = 0; i < 34; i++) estrela(x, r() * 720, r() * 430, 3 + r() * 8, .5 + r() * .4);
    montanha(x, [[-20, 560], [30, 470], [74, 530], [130, 440], [200, 540], [250, 470], [330, 580], [420, 500], [480, 560], [530, 470], [600, 560], [660, 450], [740, 540]], 640, .6);
    const c = curva([[-34, 700], [22, 560], [8, 420], [34, 290], [104, 190], [220, 118], [340, 84], [450, 104], [545, 128], [640, 112], [692, 160], [682, 232], [634, 240], [612, 206]], 4), N = c.length;
    const larg = i => 31 * Math.min(1, (N - i) / 130 + .16);
    // véu de luz: raios para fora do corpo, em pregas
    for (let i = 0; i < N - 70; i += 2) { const [a, b, g] = c[i], w = larg(i), f = .5 + .5 * S(i * .115), L = 24 + 105 * f * f + 26 * r(), nx = S(g), ny = -C(g); x.beginPath(); x.moveTo(a + nx * (w + 7), b + ny * (w + 7)); x.lineTo(a + nx * (w + L), b + ny * (w + L) - 8); traco(x, i % 6 ? 2 : 4.5, i % 6 ? .5 : .95); }
    // véu que pende para dentro, em pregas compridas
    for (let i = 60; i < N - 78; i += 2) { const [a, b, g] = c[i], w = larg(i), f = .5 + .5 * S(i * .16 + 1), L = 34 + 120 * f * f; x.beginPath(); risco(x, a - S(g) * w, b + C(g) * w, a - S(g) * w, b + C(g) * w + L); traco(x, i % 6 ? 2 : 4.5, i % 6 ? .45 : .9); }
    // corpo
    const lado = s => c.map(([a, b, g], i) => [a + S(g) * larg(i) * s, b - C(g) * larg(i) * s]);
    const A = lado(1), B = lado(-1); linha(x, [...A, ...B.reverse()], true); apaga(x);
    x.save(); x.clip(); for (let i = 0; i < N; i += 4) for (let v = -2; v <= 2; v++) { if ((i / 4 + v + 8) % 2) continue; const [a, b, g] = c[i], w = larg(i), q = w * .42, px = a + S(g) * w * v * .42, py = b - C(g) * w * v * .42; x.beginPath(); x.ellipse(px, py, q * 1.15, q, g, -P / 2, P / 2); traco(x, v < 0 ? 4 : 2.6, v < 0 ? 1 : .8); if (v === 1) { x.beginPath(); x.ellipse(px, py, q * .6, q * .5, g, -P / 2, P / 2); enche(x, .9); } } x.restore();
    linha(x, A); traco(x, 6); linha(x, B); traco(x, 4);
    // plumas da cauda
    const [tx, ty] = c[N - 1]; for (let i = -3; i <= 3; i++) { const g = c[N - 1][2] + i * .4, L = 62 - Math.abs(i) * 7; x.save(); x.translate(tx, ty); x.rotate(g); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .6, -11, L, 0); x.quadraticCurveTo(L * .6, 11, 0, 0); apaga(x); traco(x, 3); x.beginPath(); x.moveTo(L * .55, -6); x.lineTo(L, 0); x.lineTo(L * .55, 6); enche(x); x.restore(); }
    // fiorde e reflexo
    x.beginPath(); x.rect(0, 640, 720, 260); apaga(x); x.beginPath(); risco(x, 0, 640, 720, 640); traco(x, 5, .9);
    for (let y = 654, k = 0; y < 890; y += 13, k++) { x.beginPath(); for (let q = -40 + r() * 60; q < 720; q += 90 + r() * 90) risco(x, q, y, q + 26 + r() * 60, y); traco(x, 3, .85 - k * .025); }
    for (const [a, h] of [[14, 130], [58, 92], [704, 140], [664, 98]]) pinheiro(x, a, 644, h);
  },

  // Relógio do mundo partido ao meio pelo golpe, engrenagens presas no gelo.
  zerograu(x, r) {
    x.lineJoin = x.lineCap = 'round'; const X = 360, Y = 338, R = 326;
    const roda = (cx, cy, q, n, a) => { x.beginPath(); for (let i = 0; i < n; i++) { const g = i / n * 2 * P, d = P / n; for (const [k, f] of [[-.95, .86], [-.5, 1], [.5, 1], [.95, .86]]) x.lineTo(cx + C(g + d * k) * q * f, cy + S(g + d * k) * q * f); } x.closePath(); apaga(x); traco(x, 5, a); x.beginPath(); x.arc(cx, cy, q * .7, 0, 7); traco(x, 3, a); x.beginPath(); x.arc(cx, cy, q * .7, 0, 7); x.arc(cx, cy, q * .82, 0, 7, true); hachura(x, .8, 7, 2.5, a * .8); for (let i = 0; i < 5; i++) { const g = i * P * .4 + .3; x.beginPath(); risco(x, cx + C(g) * q * .24, cy + S(g) * q * .24, cx + C(g) * q * .68, cy + S(g) * q * .68); traco(x, q * .1, a); } x.beginPath(); x.arc(cx, cy, q * .24, 0, 7); apaga(x); traco(x, 5, a); x.beginPath(); x.arc(cx, cy, q * .1, 0, 7); enche(x, a); };
    roda(30, 74, 108, 14, .55); roda(690, 60, 96, 12, .55); roda(700, 640, 120, 16, .55); roda(20, 660, 118, 15, .55); roda(596, 742, 62, 10, .6);
    const arco = q => { x.beginPath(); x.arc(X, Y, q, 0, 7); };
    const pingente = (cx, cy, w, h) => { linha(x, [[cx - w, cy], [cx - w * .35, cy + h * .55], [cx, cy + h], [cx + w * .45, cy + h * .5], [cx + w, cy]], true); apaga(x); traco(x, 3); linha(x, [[cx - w * .5, cy + 2], [cx - w * .1, cy + h * .55], [cx, cy + h * .9], [cx + w * .1, cy + 2]], true); enche(x, .95); };
    const gelos = Array.from({ length: 21 }, (_, i) => [-P + .12 + i * (P - .24) / 20, 7 + r() * 6, 26 + r() * 58]);
    const face = () => {
      arco(R); apaga(x); traco(x, 9); arco(R - 14); traco(x, 3); arco(R - 44); traco(x, 5);
      x.beginPath(); for (let i = 0; i < 180; i++) { const g = i * P / 90; risco(x, X + C(g) * (R - 18), Y + S(g) * (R - 18), X + C(g + .05) * (R - 40), Y + S(g + .05) * (R - 40)); } traco(x, 2.4, .75);
      for (let i = 0; i < 60; i++) { const g = i * P / 30, m = i % 5 === 0; x.beginPath(); risco(x, X + C(g) * (R - 56), Y + S(g) * (R - 56), X + C(g) * (R - (m ? 100 : 70)), Y + S(g) * (R - (m ? 100 : 70))); x.lineCap = 'butt'; traco(x, m ? 17 : 4, m ? 1 : .8); x.lineCap = 'round'; }
      arco(R - 112); traco(x, 3, .8);
      for (let k = 0; k < 24; k++) { const g = k * P / 12; x.beginPath(); x.ellipse(X + C(g) * 105, Y + S(g) * 105, 104, 40, g, 0, 7); traco(x, 2, .42); }
      for (const [g, L, w] of [[-2.2, 262, 15], [-.62, 200, 19]]) { x.save(); x.translate(X, Y); x.rotate(g); linha(x, [[0, -6], [L * .7, -6], [L * .68, -w], [L, 0], [L * .68, w], [L * .7, 6], [0, 6]], true); apaga(x); enche(x); x.restore(); }
      for (const [g, w, h] of gelos) pingente(X + C(g) * (R - 42), Y + S(g) * (R - 42), w, h);
    };
    // corte da espada: do alto à direita ao baixo à esquerda
    const g = Math.atan2(560, -640), ux = C(g), uy = S(g), nx = -uy, ny = ux;
    for (const s of [1, -1]) { x.save(); x.translate(nx * 24 * s + ux * 20 * s, ny * 24 * s + uy * 20 * s); linha(x, [[X - ux * 900, Y - uy * 900], [X + ux * 900, Y + uy * 900], [X + ux * 900 + nx * 900 * s, Y + uy * 900 + ny * 900 * s], [X - ux * 900 + nx * 900 * s, Y - uy * 900 + ny * 900 * s]], true); x.clip(); face(); x.beginPath(); risco(x, X - ux * R, Y - uy * R, X + ux * R, Y + uy * R); traco(x, 9); x.restore(); }
    linha(x, [[X - ux * 900, Y - uy * 900], [X + nx * 15, Y + ny * 15], [X + ux * 900, Y + uy * 900], [X - nx * 15, Y - ny * 15]], true); enche(x);
    // estilhaços parados no ar
    for (const t of [-345, -300, -262, -228, 285, 318, 352, 392]) for (const s of [1, -1]) { const d = (40 + r() * 34) * s, cx = X + ux * t + nx * d, cy = Y + uy * t + ny * d, q = 9 + r() * 13, h = r() * 3, p = [0, 1.9, 3.3, 4.6].map((a, i) => [cx + C(a + h) * q * (i % 2 ? .6 : 1.25), cy + S(a + h) * q * (i % 2 ? .6 : 1.25)]); linha(x, p, true); apaga(x); traco(x, 3); linha(x, [p[0], p[1], p[2]], true); enche(x); }
  },

  // As asas dele abertas no céu inteiro: cada pena é uma cortina de luz. Corujinhas assistem dos galhos.
  aurorujal(x, r) {
    x.lineJoin = x.lineCap = 'round';
    for (let i = 0; i < 40; i++) estrela(x, r() * 720, r() * 560, 3 + r() * 9, .5 + r() * .4);
    const pena = (ox, oy, g, L, w, a) => { x.save(); x.translate(ox, oy); x.rotate(g);
      const forma = () => { x.beginPath(); x.moveTo(0, -5); x.bezierCurveTo(L * .4, -w * .7, L * .8, -w * 1.25, L, 0); x.bezierCurveTo(L * .84, w * .95, L * .4, w * .7, 0, 5); x.closePath(); };
      forma(); apaga(x); x.save(); x.clip();
      x.beginPath(); for (let q = L * .3; q < L * 1.1; q += 9) { risco(x, q, 0, q - w * .9, -w * 1.1); risco(x, q, 0, q - w * .9, w * 1.1); } traco(x, 2.4, a * .7);
      for (const [q, e] of [[.62, 20], [.78, 13]]) { linha(x, [[L * q - w, -w * 1.2], [L * q, 0], [L * q - w, w * 1.2], [L * q - w + e, w * 1.2], [L * q + e, 0], [L * q - w + e, -w * 1.2]], true); enche(x, a); }
      linha(x, [[L * .9 - w, -w * 1.2], [L * .9, 0], [L * .9 - w, w * 1.2], [L * 1.1, w * 1.2], [L * 1.1, -w * 1.2]], true); enche(x, a); x.restore();
      forma(); traco(x, 4.5, a); x.beginPath(); risco(x, 0, 0, L * .97, 0); x.strokeStyle = '#000'; traco(x, 7); x.strokeStyle = '#fff'; x.beginPath(); risco(x, 0, 0, L * .92, 0); traco(x, 2.5, a); x.restore(); };
    for (const s of [-1, 1]) { const O = 360 + s * 60, y0 = 350, an = d => s > 0 ? -d : -P + d;
      for (let i = 0; i < 8; i++) pena(O, y0, an(.12 + i * .222), 395 - Math.abs(i - 3) * 12 + 40, 34, .5);
      for (let i = 0; i < 8; i++) pena(O, y0, an(.03 + i * .222), 335 - Math.abs(i - 3) * 14, 33, 1); }
    // montes e galhos
    montanha(x, [[-20, 640], [40, 575], [90, 612], [160, 548], [235, 640], [300, 600], [420, 640], [500, 560], [560, 610], [640, 540], [740, 630]], 900, .4);
    const coruja = (cx, cy, k, v) => { x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.moveTo(-26, -58); x.quadraticCurveTo(0, -44, 26, -58); x.bezierCurveTo(36, -20, 30, 2, 0, 4); x.bezierCurveTo(-30, 2, -36, -20, -26, -58); x.closePath(); apaga(x); traco(x, 4); for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 12, -36, 10, 0, 7); enche(x); x.fillStyle = '#000'; x.beginPath(); x.arc(s * 12 + v * 3, -40, 4.5, 0, 7); x.fill(); x.fillStyle = '#fff'; } linha(x, [[-4, -28], [4, -28], [0, -19]], true); enche(x); for (let j = 0; j < 2; j++) for (let i = -1; i <= 1; i++) { x.beginPath(); x.arc(i * 12 + (j ? 6 : 0) - (j ? 3 : 0), -14 + j * 8, 5, 0, P); traco(x, 2.4); } x.restore(); };
    const galho = (p, w) => { const c = curva(p, 4), n = c.length; linha(x, [...c.map(([a, b, g], i) => [a + S(g) * w * (1 - i / n), b - C(g) * w * (1 - i / n)]), ...c.map(([a, b, g], i) => [a - S(g) * w * (1 - i / n), b + C(g) * w * (1 - i / n)]).reverse()], true); apaga(x); traco(x, 4); x.save(); x.clip(); x.beginPath(); c.forEach(([a, b], i) => i % 3 || risco(x, a, b, a + 8, b + w)); traco(x, 2.2, .9); x.restore(); };
    galho([[-10, 668], [70, 652], [150, 664], [236, 628]], 13); galho([[120, 660], [160, 690], [205, 690]], 6);
    galho([[730, 676], [650, 656], [580, 664], [512, 634]], 13); galho([[610, 660], [570, 694], [530, 696]], 6);
    coruja(46, 643, 1.15, 1); coruja(122, 648, .85, 1); coruja(192, 640, .7, 1); coruja(672, 648, 1.15, -1); coruja(598, 650, .85, -1);
  },

  // O lago rachado em duas paredes de gelo, com os peixes ainda dentro, e o giro subindo ao céu.
  lebrasgo(x, r) {
    x.lineJoin = x.lineCap = 'round';
    for (let i = 0; i < 26; i++) estrela(x, r() * 720, r() * 330, 3 + r() * 7, .5 + r() * .4);
    // rastro do giro: fita em espiral que abre para cima
    const V = 5.2, n = 420, e = []; for (let i = 0; i <= n; i++) { const t = i / n, g = t * V * 2 * P, q = 60 + 290 * Math.pow(t, 1.15); e.push([360 + C(g) * q, 560 - 490 * t + S(g) * q * .2, S(g), t]); }
    for (let i = 0; i < n; i++) { const [a, b, f, t] = e[i], [c, d] = e[i + 1]; x.beginPath(); risco(x, a, b, c, d); traco(x, (2 + (f + 1) * 5.5) * Math.min(1, t * 8 + .1, (1 - t) * 9 + .05), f > -.25 ? 1 : .5); if (i % 3 === 0) { x.beginPath(); risco(x, a, b + 12, a, b + 14 + (f + 1) * 9); traco(x, 2, .6); } }
    const peixe = (cx, cy, k, g) => { x.save(); x.translate(cx, cy); x.rotate(g); x.scale(k, k); linha(x, [[-34, 0], [-62, -22], [-54, 0], [-62, 22]], true); apaga(x); enche(x, .95); x.beginPath(); x.moveTo(-36, 0); x.quadraticCurveTo(4, -36, 46, 0); x.quadraticCurveTo(4, 36, -36, 0); apaga(x); traco(x, 4.5); x.beginPath(); x.arc(20, 0, 19, 2, 4.28); traco(x, 3); for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) { x.beginPath(); x.arc(-20 + i * 11, j * 8, 5, 1.6, 4.7); traco(x, 2.4); } x.beginPath(); x.arc(30, -4, 4.5, 0, 7); enche(x); linha(x, [[-6, -19], [6, -34], [16, -15]], true); enche(x); x.restore(); };
    // cada parede: face clara em cima (neve), corte com camadas
    const parede = (m, topo, dentro, camadas) => { x.save(); if (m) { x.translate(720, 0); x.scale(-1, 1); }
      const corpo = [[-20, topo[0][1]], ...topo, ...dentro, [-20, 720]];
      linha(x, corpo, true); apaga(x); traco(x, 6); x.save(); linha(x, corpo, true); x.clip();
      for (const [o, lw, a] of camadas) { linha(x, topo.map(([a1, b1], i) => [a1 * 2, b1 * .3 + 140 + o])); traco(x, lw, a); }
      linha(x, [...topo.map(p => [p[0], p[1] - 4]), ...topo.slice().reverse().map(([a, b], i) => [a, b + (i % 2 ? 26 : 15)])], true); enche(x);
      const D = [topo[topo.length - 1], ...dentro], L = D.map(([a, b], i) => [a - 26 - (i % 2) * 14, b + 8]); linha(x, [...D, ...L.reverse()], true); apaga(x); hachura(x, -.5, 7, 2.6, .9); linha(x, L); traco(x, 3.5);
      x.restore(); x.restore(); };
    parede(0, [[-20, 178], [28, 196], [62, 184], [104, 214], [150, 222]], [[142, 290], [168, 350], [158, 430], [196, 500], [190, 570], [246, 640], [262, 720]], [[78, 3, .5], [210, 4, .6], [300, 3, .5], [400, 4, .6]]);
    parede(1, [[-20, 142], [30, 164], [66, 150], [98, 186], [128, 196]], [[118, 270], [140, 340], [130, 420], [172, 500], [168, 580], [226, 640], [240, 720]], [[90, 3, .5], [230, 4, .6], [330, 3, .5], [430, 4, .6]]);
    peixe(60, 262, .82, -.5); peixe(44, 420, .72, -1.2); peixe(96, 606, 1.15, -.25); peixe(666, 246, .86, -2.6); peixe(690, 430, .6, -1.9); peixe(612, 622, 1.15, -2.85);
    for (let i = 0; i < 26; i++) { const e1 = i % 2, h = 250 + r() * 440, w = 60 + (h - 250) * .22; x.beginPath(); x.arc(e1 ? 712 - r() * w : 8 + r() * w, h, 2.5 + r() * 5, 0, 7); traco(x, 2.4, .85); }
    // lascas que voam do corte
    for (const [a, b, q, g] of [[186, 130, 20, .4], [236, 176, 13, 1.2], [130, 150, 15, 2], [560, 124, 22, .9], [606, 178, 14, 2.4], [532, 196, 12, .2], [330, 122, 13, 1.5], [410, 150, 16, .6], [292, 640, 14, .5], [466, 640, 16, 1.1]]) { const p = [[1.5, 0], [.2, -.7], [-1.2, -.1], [-.1, .75]].map(([u, v]) => [a + (u * C(g) - v * S(g)) * q, b + (u * S(g) + v * C(g)) * q]); linha(x, p, true); apaga(x); traco(x, 3.5); linha(x, [p[0], p[1], p[2]], true); enche(x); }
    // lago partido no chão
    linha(x, [[-10, 720], [330, 720], [300, 780], [330, 830], [290, 910], [-10, 910]], true); apaga(x); traco(x, 5); linha(x, [[730, 720], [400, 720], [420, 780], [386, 830], [424, 910], [730, 910]], true); apaga(x); traco(x, 5);
    for (const s of [0, 1]) for (let i = 1; i < 4; i++) { x.beginPath(); x.ellipse(s ? 580 : 150, 800, i * 36, i * 11, 0, 0, 7); traco(x, 3, .6); }
  },
};
