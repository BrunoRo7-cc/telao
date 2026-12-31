// Fundos exclusivos do bloco gema-a: Diamantor, Lapidário, Rubirano e Topajuba.
const { PI, cos, sin, atan2 } = Math, V = PI * 2, G = PI / 180;
const B = '#fff', N = '#000';
const via = (x, p, fecha = true) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (fecha) x.closePath(); };
// chapa: recorte preto com contorno branco (tampa o que está atrás)
const chapa = (x, p, lw = 4, a = 1) => { via(x, p); x.globalAlpha = 1; x.fillStyle = N; x.fill(); x.globalAlpha = a; x.lineWidth = lw; x.strokeStyle = B; x.stroke(); };
const cheio = (x, p, a = 1, cor = B) => { via(x, p); x.globalAlpha = a; x.fillStyle = cor; x.fill(); };
const linha = (x, p, lw = 3, a = 1, cor = B) => { via(x, p, false); x.globalAlpha = a; x.strokeStyle = cor; x.lineWidth = lw; x.stroke(); };
const roda = (x, a, b, r, lw = 3, al = 1) => { x.beginPath(); x.arc(a, b, r, 0, V); x.globalAlpha = al; x.strokeStyle = B; x.lineWidth = lw; x.stroke(); };
const bola = (x, a, b, r, cor = B, al = 1) => { x.beginPath(); x.arc(a, b, r, 0, V); x.globalAlpha = al; x.fillStyle = cor; x.fill(); };
const em = (x, a, b, rot, s, f) => { x.save(); x.translate(a, b); x.rotate(rot); x.scale(s, s); f(); x.restore(); };
// hachura paralela dentro de um polígono
const hachura = (x, p, ang, passo, lw = 2, a = .8, cor = B) => {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy);
  x.save(); via(x, p); x.clip(); x.translate(cx, cy); x.rotate(ang); x.beginPath(); for (let i = -R; i <= R; i += passo) { x.moveTo(-R, i); x.lineTo(R, i); } x.globalAlpha = a; x.strokeStyle = cor; x.lineWidth = lw; x.stroke(); x.restore();
};
const estrela = (x, a, b, R, r, n, rot = 0) => { const p = []; for (let i = 0; i < n * 2; i++) { const q = rot + i * PI / n, k = i % 2 ? r : R; p.push([a + cos(q) * k, b + sin(q) * k]); } return p; };
const pol = (cx, cy, r, a) => [cx + cos(a) * r, cy + sin(a) * r];
const curva = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
// fita de largura variável ao longo de uma curva
const fita = (c, w0, w1) => { const e = [], d = []; c.forEach((p, i) => { const q = c[Math.min(i + 1, c.length - 1)], o = c[Math.max(i - 1, 0)], a = atan2(q[1] - o[1], q[0] - o[0]) + PI / 2, w = w0 + (w1 - w0) * i / (c.length - 1); e.push([p[0] + cos(a) * w, p[1] + sin(a) * w]); d.unshift([p[0] - cos(a) * w, p[1] - sin(a) * w]); }); return [...e, ...d]; };

// ---- Diamantor
function broca(x) { // aponta para +x, ponta amassada
  chapa(x, [[-190, -14], [-104, -14], [-104, 14], [-190, 14]], 4);
  const c = [[-112, -34], [-96, -46], [-40, -46], [-28, -34], [-28, 34], [-40, 46], [-96, 46], [-112, 34]]; chapa(x, c, 5);
  for (const i of [-94, -78, -62, -46]) linha(x, [[i, -32], [i, 32]], 6);
  chapa(x, [[-28, -26], [-10, -26], [-10, 26], [-28, 26]], 4);
  const cone = [[-10, -40], [62, -17], [70, -30], [84, -8], [98, -20], [94, 4], [112, 14], [88, 16], [80, 30], [66, 15], [-10, 40]]; chapa(x, cone, 5);
  x.save(); via(x, cone); x.clip(); x.fillStyle = B; x.globalAlpha = 1;
  for (let i = -30; i < 74; i += 23) { x.beginPath(); x.moveTo(i, 44); x.quadraticCurveTo(i + 24, 6, i + 17, -44); x.lineTo(i + 28, -44); x.quadraticCurveTo(i + 38, 6, i + 11, 44); x.fill(); } x.restore();
}
function machado(x) { // golpe para +x, fio com mordida em forma de diamante
  const cabo = [[-11, -170], [11, -170], [11, 170], [-11, 170]]; chapa(x, cabo, 4); for (let i = 62; i < 165; i += 15) linha(x, [[-9, i], [9, i + 11]], 4);
  const L = [[6, -26], [34, -40], [58, -96], [80, -70], [94, -40], [98, -20], [60, 2], [97, 26], [93, 44], [80, 70], [58, 96], [34, 40], [6, 26]]; chapa(x, L, 5);
  cheio(x, [[58, -96], [80, -70], [94, -40], [98, -20], [76, -8], [72, -44]]); cheio(x, [[58, 96], [80, 70], [93, 44], [97, 26], [76, 13], [72, 46]]);
  linha(x, [[60, 2], [44, -6], [36, 6], [20, -2]], 4); hachura(x, [[10, 6], [40, 14], [62, 40], [58, 80], [36, 36], [10, 24]], .5, 8, 2.5, .8);
  chapa(x, [[-34, -24], [14, -34], [14, 34], [-34, 24]], 5); cheio(x, [[-10, -14], [2, 0], [-10, 14], [-22, 0]]);
  for (const [a, b, r, s] of [[108, -14, .4, 1], [124, 12, 1.7, .8], [112, 34, 2.6, .7]]) em(x, a, b, r, s, () => cheio(x, [[-13, -7], [12, -3], [2, 10]]));
}
function diamantor(x, r) {
  const X = 352, Y = 335, R = 342, n = 8, o = PI / 8;
  // golpes vindo de todo lado
  for (let i = 0; i < 120; i++) { const a = i * V / 120, k = 356 + (i % 3) * 16; linha(x, [pol(X, Y, k, a), pol(X, Y, 620, a)], i % 3 ? 2 : 3.5, i % 3 ? .3 : .6); }
  // lapidação brilhante vista de cima
  const T = i => pol(X, Y, R * .5, o + i * V / n), M = i => pol(X, Y, R * .71, o + (i + .5) * V / n), E = i => pol(X, Y, R, o + i * V / n), H = i => pol(X, Y, R, o + (i + .5) * V / n), Q = i => pol(X, Y, R, o + (i + .25) * V / n);
  via(x, Array.from({ length: 32 }, (_, i) => pol(X, Y, R, o + i * V / 32))); x.globalAlpha = 1; x.fillStyle = N; x.fill();
  for (let i = 0; i < n; i++) {
    const pipa = [T(i), M(i), E(i), M(i - 1)], g1 = [M(i), E(i), Q(i)], g2 = [M(i), Q(i), H(i)], g3 = [M(i), H(i), pol(X, Y, R, o + (i + .75) * V / n)], g4 = [M(i), pol(X, Y, R, o + (i + .75) * V / n), E(i + 1)], a = o + i * V / n;
    hachura(x, g1, a, 9, 2.5, .75); cheio(x, g2, i % 2 ? .95 : .3); hachura(x, g4, a + 1.2, 13, 2, .5); cheio(x, g3, i % 2 ? .12 : .6);
    hachura(x, [T(i), M(i), E(i)], a, 15, 2, .4);
    for (const p of [pipa, g1, g2, g3, g4]) { via(x, p); x.globalAlpha = 1; x.strokeStyle = B; x.lineWidth = 3; x.stroke(); }
  }
  roda(x, X, Y, R + 1, 6); roda(x, X, Y, R + 11, 2, .7);
  // armas que se quebraram nele
  const arma = (a, b, s, f) => em(x, a, b, atan2(Y - b, X - a), s, f);
  const sombra = (a, b, f, s, g = atan2(Y - b, X - a)) => em(x, a, b, g, s, () => { x.fillStyle = N; x.globalAlpha = 1; f(); });
  sombra(92, 186, () => { via(x, [[-200, -30], [-120, -62], [-30, -62], [70, -34], [126, 12], [70, 40], [-30, 62], [-120, 62], [-200, 30]]); x.fill(); broca(x); }, 1.02);
  sombra(646, 200, () => { via(x, [[-48, -40], [-24, -180], [24, -180], [30, -50], [66, -104], [112, -36], [74, 0], [112, 36], [66, 104], [30, 50], [24, 180], [-24, 180], [-48, 40]]); x.fill(); machado(x); }, .74, PI - .16);
  // estouros do impacto
  for (const [a, b, k] of [[214, 116, 24]]) { cheio(x, estrela(x, a, b, k * 1.7, k * .62, 8, .2), 1, N); cheio(x, estrela(x, a, b, k * 1.35, k * .4, 8, .2)); }
  // flechas e lanças partidas nos lados
  for (const [a, b, s] of [[14, 508, .8], [30, 566, .7], [716, 566, .8]]) arma(a, b, s, () => { x.fillStyle = N; x.globalAlpha = 1; x.fillRect(-80, -16, 130, 32); linha(x, [[-80, 0], [8, 0], [2, -8], [16, 4]], 6); cheio(x, [[24, -12], [54, 2], [26, 16], [32, 3]]); });
  // chão coberto de lâminas quebradas
  cheio(x, [[0, 640], [720, 640], [720, 900], [0, 900]], 1, N); linha(x, [[0, 742], [300, 700], [720, 752]], 4);
  for (let i = 0; i < 17; i++) { const a = 8 + i * 44 + r() * 14, h = 60 + r() * 70, t = (r() - .5) * .7; em(x, a, 748, t, 1, () => { const l = [[-13, 0], [-13, -h], [-3, -h + 14], [3, -h - 10], [13, -h + 6], [13, 0]]; chapa(x, l, 3.5, .9); cheio(x, [[0, 0], [0, -h + 6], [3, -h - 10], [13, -h + 6], [13, 0]], .85); }); }
}

// ---- Lapidário
function cara(x, pronta) { // rosto do titã, 150 de largura, centro no olho
  const cx = [[-62, -58], [-40, -92], [30, -98], [66, -60], [66, 26], [50, 92], [-46, 92], [-64, 30]]; chapa(x, cx, 5);
  // testa e nariz
  chapa(x, [[-10, -34], [10, -34], [18, 28], [-18, 28]], 4); hachura(x, [[0, -34], [10, -34], [18, 28], [0, 28]], 0, 7, 2, .9);
  chapa(x, [[-44, 44], [46, 44], [40, 66], [-38, 66]], 4); for (const i of [-24, -8, 8, 24]) linha(x, [[i, 45], [i, 65]], 3);
  const olho = s => { bola(x, s * 32, -6, 25, N); roda(x, s * 32, -6, 23, 8); bola(x, s * 32, -6, 9); cheio(x, [[s * 6, -36], [s * 58, -46], [s * 60, -32], [s * 8, -22]]); };
  olho(-1);
  if (pronta) { olho(1); hachura(x, [[44, 30], [66, 26], [50, 92], [36, 92]], -.6, 8, 2, .8); }
  else { // metade ainda é bloco, só com as linhas de guia
    const bl = [[2, -112], [84, -106], [96, -20], [90, 104], [10, 100], [20, 60], [4, 34], [16, 0], [2, -40]]; chapa(x, bl, 5); hachura(x, [[52, -109], [84, -106], [96, -20], [90, 104], [66, 103]], .9, 13, 3, .8);
    bola(x, 46, -6, 27, N); x.setLineDash([7, 8]); roda(x, 46, -6, 23, 3); linha(x, [[46, -44], [46, 32]], 3); linha(x, [[12, -6], [84, -6]], 3); x.setLineDash([]);
  }
}
function lapidario(x, r) {
  const X = 352, Y = 400;
  // raios de medida e transferidor gigante
  for (let i = 0; i <= 24; i++) { const a = PI + i * PI / 24; linha(x, [pol(X, Y, 150, a), pol(X, Y, i % 4 ? 268 : 560, a)], 2, i % 4 ? .25 : .4); }
  x.beginPath(); x.arc(X, Y, 316, PI, V); x.arc(X, Y, 262, V, PI, true); x.closePath(); x.globalAlpha = 1; x.fillStyle = N; x.fill(); x.lineWidth = 5; x.strokeStyle = B; x.stroke();
  for (let i = 0; i <= 90; i++) { const a = PI + i * PI / 90, g = i % 15 ? i % 5 ? 14 : 26 : 44; linha(x, [pol(X, Y, 312, a), pol(X, Y, 312 - g, a)], i % 5 ? 2 : 4.5, i % 5 ? .75 : 1); }
  // colossos: o da esquerda pela metade, o da direita pronto
  const corpo = (a, s, pronta) => {
    const t = [[a - 120, 268], [a + 70, 268], [a + 88, 330], [a + 74, 640], [a - 120, 640]].map(([p, q]) => [s > 0 ? p : 2 * a - p, q]); chapa(x, t, 5);
    for (let i = 0; i < 7; i++) { const u = a + s * (-52 + i * 18), h = 26 + 22 * sin((i + .5) * PI / 7); chapa(x, [[u - 9, 272], [u + 9, 272], [u + 9, 272 + h * .6], [u, 272 + h], [u - 9, 272 + h * .6]], 3); cheio(x, [[u, 272], [u + 9, 272], [u + 9, 272 + h * .6], [u, 272 + h]]); }
    if (pronta) for (let i = 0; i < 5; i++) { const y = 352 + i * 58, p = [[a - 100, y], [a + 100, y], [a + 100, y + 44], [a - 100, y + 44]]; chapa(x, p, 3.5); hachura(x, p, i % 2 ? .8 : -.8, 11, 2.5, .8); }
    else for (let i = 0; i < 9; i++) linha(x, curva([a - 70, 350 + i * 34], [a - 20, 330 + i * 34], [a + 20, 385 + i * 34], [a + 76, 350 + i * 34]), i % 3 ? 2.5 : 5, .85);
  };
  corpo(50, 1, false); em(x, 90, 188, -.05, .86, () => cara(x, false));
  corpo(708, -1, true); em(x, 706, 200, 0, .98, () => cara(x, true));
  // chifre do colosso pronto
  chapa(x, fita(curva([664, 134], [634, 126], [628, 100], [646, 70]), 15, 1), 4);
  // andaime do inacabado
  for (const a of [6, 118]) { x.fillStyle = N; x.globalAlpha = 1; x.fillRect(a - 8, 292, 16, 360); linha(x, [[a, 292], [a, 700]], 6); }
  for (const b of [296, 420, 540]) { chapa(x, [[-6, b], [134, b], [134, b + 13], [-6, b + 13]], 4); } linha(x, [[6, 432], [118, 540]], 3.5, .9); linha(x, [[118, 432], [6, 540]], 3.5, .9);
  // compasso: mede o titã de cima
  for (const s of [-1, 1]) { const a = [X - 12, 128], b = [X - 12 + s * 316, 690], d = atan2(b[1] - a[1], b[0] - a[0]), n = [cos(d + PI / 2), sin(d + PI / 2)], k = (p, w) => [p[0] + n[0] * w, p[1] + n[1] * w];
    cheio(x, [k(a, 26), k(b, 10), k(b, -10), k(a, -26)], 1, N); const p = [k(a, 17), k(b, 2), k(b, -2), k(a, -17)]; chapa(x, p, 4.5); cheio(x, [a, b, k(b, -2 * s), k(a, -17 * s)]); }
  bola(x, X - 12, 124, 47, N); roda(x, X - 12, 124, 40, 6); hachura(x, Array.from({ length: 24 }, (_, i) => pol(X - 12, 124, 36, i * V / 24)), .8, 7, 2, .7);
  const hx = Array.from({ length: 6 }, (_, i) => pol(X - 12, 124, 25, i * PI / 3 + PI / 6)); chapa(x, hx, 5); cheio(x, [hx[3], hx[4], hx[5], [X - 12, 124]]); hx.forEach(p => linha(x, [[X - 12, 124], p], 2.5));
  // lascas voando
  for (let i = 0; i < 9; i++) { const a = 190 + r() * 80, b = 116 + r() * 52, s = 4 + r() * 7; em(x, a, b, r() * 6, s, () => { cheio(x, [[-1.6, -1], [1.5, -1.2], [1.9, .9], [-.9, 1.5]], 1, N); cheio(x, [[-1, -.6], [1, -.8], [1.2, .5], [-.5, 1]]); }); }
  // chão de blocos
  cheio(x, [[0, 640], [720, 640], [720, 900], [0, 900]], 1, N);
  for (let j = 0; j < 4; j++) { linha(x, [[0, 642 + j * 62], [720, 642 + j * 62]], 4, .9 - j * .15); for (let i = 0; i < 8; i++) { const a = i * 100 + (j % 2) * 50; linha(x, [[a, 642 + j * 62], [a, 704 + j * 62]], 3, .7); } }
}

// ---- Rubirano: emblemas de guerra (cabem num raio de 34)
const GUERRA = [
  (x, c) => { for (const s of [-1, 1]) em(x, 0, 0, s * .72, 1, () => { cheio(x, [[-4.5, 14], [-4.5, -28], [0, -37], [4.5, -28], [4.5, 14]], 1, c); cheio(x, [[-14, 13], [14, 13], [14, 19], [-14, 19]], 1, c); cheio(x, [[-3, 18], [3, 18], [3, 32], [-3, 32]], 1, c); }); },
  (x, c, f) => { cheio(x, [[-20, 32], [-16, -6], [-24, -6], [-24, -22], [-14, -22], [-14, -14], [-5, -14], [-5, -22], [5, -22], [5, -14], [14, -14], [14, -22], [24, -22], [24, -6], [16, -6], [20, 32]], 1, c); x.beginPath(); x.arc(0, 18, 8, PI, V); x.lineTo(8, 32); x.lineTo(-8, 32); x.fillStyle = f; x.fill(); x.beginPath(); x.moveTo(-9, -24); x.quadraticCurveTo(-12, -36, 1, -46); x.quadraticCurveTo(0, -36, 9, -33); x.quadraticCurveTo(12, -28, 8, -24); x.fillStyle = c; x.fill(); },
  (x, c, f) => { x.beginPath(); x.moveTo(-24, 28); x.lineTo(-25, -2); x.quadraticCurveTo(-24, -29, 0, -30); x.quadraticCurveTo(24, -29, 25, -2); x.lineTo(24, 28); x.lineTo(7, 34); x.lineTo(5, 6); x.lineTo(-5, 6); x.lineTo(-7, 34); x.closePath(); x.fillStyle = c; x.globalAlpha = 1; x.fill(); cheio(x, [[-19, -4], [-4, 0], [-4, 6], [-19, 3]], 1, f); cheio(x, [[19, -4], [4, 0], [4, 6], [19, 3]], 1, f); cheio(x, [[-4, -28], [0, -44], [4, -28]], 1, c); },
  (x, c) => { for (const i of [-15, 0, 15]) { cheio(x, [[i - 2.5, 24], [i - 2.5, -20], [i + 2.5, -20], [i + 2.5, 24]], 1, c); cheio(x, [[i - 8, -18], [i, -36], [i + 8, -18]], 1, c); cheio(x, [[i - 6, 34], [i - 6, 22], [i, 14], [i + 6, 22], [i + 6, 34], [i, 27]], 1, c); } },
  (x, c, f) => { cheio(x, [[-28, 22], [-32, -18], [-14, 0], [-4, -28], [4, -10], [12, -28], [16, 0], [32, -18], [28, 22]], 1, c); linha(x, [[2, -14], [-6, 0], [5, 8], [-2, 24]], 5, 1, f); },
  (x, c, f) => { cheio(x, [[-22, 34], [-22, -38], [-17, -38], [-17, 34]], 1, c); cheio(x, [[-15, -34], [30, -28], [18, -16], [32, -4], [14, -2], [20, 12], [-15, 8]], 1, c); linha(x, [[-6, -14], [10, -12]], 5, 1, f); },
];
function rubirano(x, r) {
  const X = 360, Y = 372; let k = 0;
  // cada escama guarda uma guerra; as de fora ficam por baixo
  const anel = (ponta, L, n, giro, s, lw, a) => { for (let i = 0; i < n; i++) { const g = giro + i * V / n; if (sin(g) > .55) continue;
    em(x, X + cos(g) * (ponta - L), Y + sin(g) * (ponta - L), g, 1, () => { const w = PI * (ponta - L * .42) / n * 1.03, p = [...curva([0, -w * .8], [L * .35, -w * 1.12], [L * .72, -w * .92], [L, 0], 12), ...curva([L, 0], [L * .72, w * .92], [L * .35, w * 1.12], [0, w * .8], 12)], claro = k % 3 === 1, f = claro ? B : N, c = claro ? N : B;
      via(x, p); x.globalAlpha = 1; x.fillStyle = N; x.fill(); x.lineWidth = lw + 7; x.strokeStyle = N; x.stroke();
      cheio(x, p, a, f); via(x, p); x.globalAlpha = a; x.lineWidth = lw; x.strokeStyle = B; x.stroke();
      const q = p.map(([u, v]) => [(u - L * .5) * .84 + L * .49, v * .84]); via(x, q); x.lineWidth = 2; x.strokeStyle = c; x.globalAlpha = a * .8; x.stroke();
      if (!claro) hachura(x, [...q.slice(13), [L * .4, w * .5], [L * .8, 0]], .9, 7, 1.8, a * .7);
      if (s) em(x, L * .62, 0, PI / 2, s, () => { const m = i % 2 ? k + 2 : k; bola(x, 0, 0, 36, f); GUERRA[m % 6](x, c, f); }); k++; }); } };
  anel(520, 190, 18, PI / 18, 1.05, 5, .8);
  anel(404, 176, 18, 0, 1.06, 5, 1);
  anel(296, 130, 18, PI / 18, .74, 4, 1);
  // campo de batalha: colinas, lanças e estandartes rasgados
  const morro = [[-10, 520], [60, 500], [170, 560], [360, 610], [560, 540], [660, 486], [730, 500], [730, 910], [-10, 910]]; chapa(x, morro, 5);
  for (let i = 0; i < 9; i++) linha(x, morro.slice(0, 7).map(([a, b]) => [a, b + 26 + i * 24]), 2.5, .6 - i * .04);
  for (const [a, b, h, t, m] of [[20, 640, 190, -.06, 1], [72, 700, 100, .1, 0], [112, 740, 134, -.05, 1], [150, 720, 130, .16, 0], [186, 720, 96, -.05, 0], [652, 640, 160, -.1, 0], [704, 650, 200, .03, 2], [676, 700, 130, .14, 0]]) em(x, a, b, t, 1, () => {
    linha(x, [[0, 0], [0, -h]], 14, 1, N); linha(x, [[0, 0], [0, -h]], 5); cheio(x, [[-9, -h], [0, -h - 32], [9, -h]]);
    if (m) { const s = m > 1 ? -1 : 1, f = [[s * 4, -h + 10], [s * 58, -h + 20], [s * 44, -h + 34], [s * 60, -h + 52], [s * 38, -h + 56], [s * 42, -h + 78], [s * 4, -h + 66]]; chapa(x, f, 4); hachura(x, f, .2, 8, 3, 1); } });
}

// ---- Topajuba
function girafa(x) { // pescoço erguido para a luz, 0,0 = nuca
  const pesc = fita(curva([-64, 420], [-44, 280], [-30, 120], [-6, 6], 30), 50, 17), cab = [[-16, -14], [8, -24], [34, -14], [74, 6], [82, 20], [70, 30], [36, 26], [4, 26], [-14, 14]];
  via(x, pesc); x.lineWidth = 34; x.strokeStyle = N; x.globalAlpha = 1; x.stroke(); via(x, cab); x.stroke();
  // crina
  for (let i = 0; i < 19; i++) { const c = curva([-64, 420], [-44, 280], [-30, 120], [-6, 6], 18)[i], w = 50 - 33 * i / 18; em(x, c[0] - w + 2, c[1], -.25, 1, () => cheio(x, [[2, -9], [-15, -3], [2, 10]])); }
  chapa(x, pesc, 5);
  x.save(); via(x, pesc); x.clip(); // manchas lapidadas
  for (let j = 0; j < 15; j++) for (let i = -3; i < 4; i++) { const t = 1 - j / 15, c = curva([-64, 420], [-44, 280], [-30, 120], [-6, 6], 15)[j], s = 12 + 9 * t; const a = c[0] + (i + (j % 2) / 2) * s * 2.1, b = c[1], p = [[-.85, -.5], [0, -1.02], [.85, -.5], [.8, .5], [0, 1.02], [-.85, .45]].map(([u, v]) => [a + u * s, b + v * s * 1.02]); cheio(x, p, .95); linha(x, [p[0], [a, b], p[2]], 2, 1, N); linha(x, [[a, b], p[4]], 2, 1, N); }
  x.restore();
  chapa(x, cab, 5); bola(x, 30, -1, 6); linha(x, [[70, 18], [48, 17]], 3.5); bola(x, 72, 9, 2.6); hachura(x, [[-14, 0], [10, 6], [30, 26], [-10, 26]], .8, 7, 2, .8);
  for (const a of [-4, 10]) { linha(x, [[a, -18], [a - 5, -44]], 6); bola(x, a - 5, -46, 6.5); } chapa(x, [[-12, -12], [-44, -22], [-34, -2], [-12, 2]], 4);
}
function acacia(x, a, b, s, al, vira = 1) { // 0,0 = pé do tronco
  x.save(); x.translate(a, b); x.scale(s * vira, s);
  const ramos = [[[0, 0], [8, -120], [-26, -170], [-8, -290], 20, 9], [[0, -150], [-10, -210], [-70, -240], [-104, -290], 11, 5], [[-6, -190], [10, -240], [50, -270], [70, -376], 10, 5]];
  const copas = [[-96, -292, 112, 46], [70, -372, 128, 54], [-6, -330, 86, 34]];
  for (const [p, q, u, v, w0, w1] of ramos) { const f = fita(curva(p, q, u, v), w0, w1); via(x, f); x.globalAlpha = 1; x.strokeStyle = N; x.lineWidth = 14; x.stroke(); cheio(x, f, 1, N); cheio(x, f, al); }
  for (const [u, v, w, h] of copas) { const p = []; for (let i = 0; i <= 14; i++) { const g = PI + i * PI / 14; p.push([u + cos(g) * w, v + sin(g) * h * (i % 2 ? 1.12 : .92)]); } p.push([u + w * .8, v + 12], [u + w * .3, v + 5], [u - w * .2, v + 13], [u - w * .75, v + 8]);
    via(x, p); x.globalAlpha = 1; x.strokeStyle = N; x.lineWidth = 15; x.stroke(); cheio(x, p, 1, N); cheio(x, p, al); hachura(x, p.map(([m, n]) => [m, n < v - h * .42 ? v - h * .42 : n]), 0, 9, 4, 1, N); }
  x.restore();
}
function topajuba(x, r) {
  const X = 345, Y = 345;
  // a juba como sol: lâminas de topázio
  for (let i = 0; i < 32; i++) { const g = i * V / 32 + .04, L = i % 2 ? 372 : i % 4 ? 440 : 520, w = i % 2 ? .022 : .056, a = pol(X, Y, 232, g - w * .7), b = pol(X, Y, L - 50, g - w), c = pol(X, Y, L, g), d = pol(X, Y, L - 50, g + w), e = pol(X, Y, 232, g + w * .7), al = i % 2 ? .55 : .9; cheio(x, [a, b, c, d, e], 1, N); cheio(x, [a, b, c, e], al * .95); via(x, [a, b, c, d, e]); x.globalAlpha = al; x.strokeStyle = B; x.lineWidth = 3; x.stroke(); }
  // teto da caverna com cristais pendurados
  const teto = [[-10, -10], [-10, 150], [22, 128], [58, 140], [96, 112], [150, 122], [196, 98], [260, 104], [330, 84], [420, 100], [486, 92], [540, 116], [600, 104], [650, 134], [690, 122], [730, 156], [730, -10]]; chapa(x, teto, 5);
  for (let j = 1; j < 6; j++) linha(x, teto.slice(1, -1).map(([a, b]) => [a, b - j * 13]), 2.5, .8 - j * .1);
  for (const [a, b, w, h, t] of [[208, 92, 13, 58, .02], [250, 92, 9, 36, 0], [470, 80, 12, 58, -.04], [512, 92, 20, 100, .03], [556, 96, 12, 50, -.04]]) em(x, a, b, t, 1, () => { const p = [[-w, 0], [w, 0], [w, h * .7], [0, h], [-w, h * .7]]; via(x, p); x.globalAlpha = 1; x.strokeStyle = N; x.lineWidth = 16; x.stroke(); chapa(x, p, 4.5); cheio(x, [[-w * .3, 0], [w * .35, 0], [w * .35, h * .74], [0, h], [-w * .3, h * .74]]); });
  // savana: planos de capim
  const capim = (y, h, p, al, cor) => { const l = [[-10, 910]]; for (let a = -10; a <= 730; a += p) l.push([a, y + sin(a * .012) * 12], [a + p * .55, y + sin(a * .012) * 12 - h * (.6 + r() * .6)]); l.push([730, 910]); chapa(x, l, 4, al); if (cor) cheio(x, l, cor); };
  acacia(x, 22, 566, .42, .6, -1); acacia(x, 640, 590, .96, 1, 1);
  capim(560, 26, 17, .7);
  girafa.call(null, (x.save(), x.translate(76, 192), x.scale(1.1, 1.1), x)); x.restore();
  capim(640, 40, 22, 1); capim(690, 46, 26, 1);
}

export default { diamantor, lapidario, rubirano, topajuba };
