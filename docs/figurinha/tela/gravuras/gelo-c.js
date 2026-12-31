/* Gravuras do bloco gelo-c: invernox, pinguerreiro, focarrasco, geadragor */
const P = Math.PI, { sin, cos } = Math;
const risca = (x, p, l, a = 1, fecha) => { x.globalAlpha = a; x.lineWidth = l; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); if (fecha) x.closePath(); x.stroke(); };
const enche = (x, p, a = 1, cor = '#fff') => { x.globalAlpha = a; x.fillStyle = cor; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); x.fillStyle = '#fff'; };
const bloco = (x, p, l, a = 1) => { enche(x, p, 1, '#000'); risca(x, p, l, a, true); }; // forma opaca: tapa o que está atrás
const bola = (x, X, Y, R, a = 1, cor = '#fff') => { x.globalAlpha = a; x.fillStyle = cor; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.fillStyle = '#fff'; };
const aro = (x, X, Y, R, l, a = 1) => { x.globalAlpha = a; x.lineWidth = l; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); };
const recorta = (x, p) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.clip(); };
const mistura = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// hachura entre as retas a-b e c-d
const hachura = (x, a, b, c, d, n, l, al) => { for (let i = 1; i < n; i++) risca(x, [mistura(a, b, i / n), mistura(c, d, i / n)], l, al); };
const floco = (x, X, Y, R, l, a, g = 0) => { for (let k = 0; k < 6; k++) { const u = g + k * P / 3, c = cos(u), s = sin(u), q = (r, d) => [X + c * r - s * d, Y + s * r + c * d]; risca(x, [[X, Y], q(R, 0)], l, a); for (const [f, t] of [[.45, .2], [.7, .24]]) risca(x, [q(R * (f + t * .8), R * t), q(R * f, 0), q(R * (f + t * .8), -R * t)], l, a); } };
const pico = (x, X, Y, L, H, l, a) => { // montanha facetada com neve e sombra riscada
  const t = [X, Y], e = [X - L, Y + H], d = [X + L * .9, Y + H], m = [X + L * .12, Y + H]; bloco(x, [e, t, d], l, a); hachura(x, t, d, t, m, 26, 2, a * .7);
  const n = [t, mistura(t, e, .3), [X - L * .14, Y + H * .24], [X - L * .06, Y + H * .36], [X + L * .05, Y + H * .24]]; enche(x, n, a);
};

// ---------- Invernox: o encosto do trono é feito de cristais, e a primavera ficou presa dentro deles
const petala = (x, L, W, l, cheia) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(W, -L * .3, W * 1.15, -L * .95, W * .18, -L); x.lineTo(0, -L * .88); x.lineTo(-W * .18, -L); x.bezierCurveTo(-W * 1.15, -L * .95, -W, -L * .3, 0, 0); x.fillStyle = cheia ? '#fff' : '#000'; x.fill(); x.lineWidth = l; x.stroke(); x.fillStyle = '#fff'; };
const flor = (x, X, Y, R, n, g) => { bola(x, X, Y, R + 5, 1, '#000'); x.save(); x.translate(X, Y); x.globalAlpha = 1; for (let k = 0; k < n; k++) { x.save(); x.rotate(g + k * 2 * P / n); petala(x, R, R * 2 / n, 3, true); x.strokeStyle = '#000'; x.lineWidth = 2.5; for (const u of [-.16, 0, .16]) { x.beginPath(); x.moveTo(0, -R * .3); x.lineTo(R * u, -R * (u ? .58 : .7)); x.stroke(); } x.restore(); }
  x.restore(); bola(x, X, Y, R * .27, 1, '#000'); aro(x, X, Y, R * .2, 3); bola(x, X, Y, R * .09); };
const tulipa = (x, X, Y, R) => { x.save(); x.translate(X, Y); x.globalAlpha = 1; x.beginPath(); x.moveTo(-R * .72, -R * .8); x.quadraticCurveTo(-R * .95, R * .75, 0, R * .8); x.quadraticCurveTo(R * .95, R * .75, R * .72, -R * .8); x.lineTo(R * .32, -R * .25); x.lineTo(0, -R); x.lineTo(-R * .32, -R * .25); x.closePath(); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(-R * .32, -R * .25); x.quadraticCurveTo(-R * .3, R * .35, 0, R * .7); x.quadraticCurveTo(R * .3, R * .35, R * .32, -R * .25); x.stroke(); x.restore(); };
const haste = (x, X, Y, H, v) => { x.globalAlpha = 1; x.lineWidth = 5; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + v, Y + H * .5, X, Y + H); x.stroke(); for (const s of [-1, 1]) { const y = Y + H * (s < 0 ? .36 : .52); x.beginPath(); x.moveTo(X + v * .4, y + 26); x.quadraticCurveTo(X + s * 8, y - 12, X + s * 32, y - 16); x.quadraticCurveTo(X + s * 30, y + 16, X + v * .4, y + 26); x.fill(); } };
const prisma = (x, X, Y, L, B, dentro) => { // cristal de pé, com a ponta em Y
  const o = L * .72, p = [[X - L * .15, Y], [X + L, Y + o], [X + L, B], [X - L, B], [X - L, Y + o * 1.15]], q = [X + L * .5, Y + o * 1.35]; bloco(x, p, 5);
  risca(x, p, 5, 1, true); risca(x, [p[4], q, p[1]], 2.5, .8); risca(x, [p[0], q, [q[0], B]], 2.5, .8); enche(x, [p[1], p[2], [q[0], B], q], .85); x.strokeStyle = '#000'; hachura(x, [X + L, Y + o - 14], [X + L, B], [q[0], q[1]], [q[0], B], (B - Y) / 15 | 0, 4, 1); x.strokeStyle = '#fff'; enche(x, [p[0], p[1], q], .35); x.save(); recorta(x, p); dentro(); x.restore(); risca(x, p, 5, 1, true);
  risca(x, [[X - L + 10, Y + o * 1.6], [X - L + 10, Y + o * 1.6 + 70]], 4, .9); risca(x, [[X - L + 10, Y + o * 1.6 + 84], [X - L + 10, Y + o * 1.6 + 98]], 4, .9);
};
const andorinha = (x, X, Y, s, g, a) => { x.save(); x.translate(X, Y); x.rotate(g); x.scale(s, s); x.globalAlpha = a; x.beginPath(); x.moveTo(30, 0); x.quadraticCurveTo(18, -9, 6, -7); x.quadraticCurveTo(-4, -34, -34, -42); x.quadraticCurveTo(-18, -20, -14, -4); x.lineTo(-46, -12); x.lineTo(-24, 1); x.lineTo(-46, 13); x.lineTo(-12, 6); x.quadraticCurveTo(-10, 24, -26, 42); x.quadraticCurveTo(4, 32, 10, 7); x.quadraticCurveTo(20, 7, 30, 0); x.fill(); x.restore(); };

// ---------- Pinguerreiro: o sol derrete o castelo dos rivais; só a lança dele continua inteira
const gota = (x, X, Y, R, a = 1) => { x.globalAlpha = a; x.beginPath(); x.moveTo(X, Y - R * 2.1); x.quadraticCurveTo(X + R * 1.1, Y - R * .3, X + R, Y + R * .1); x.arc(X, Y + R * .1, R, 0, P); x.quadraticCurveTo(X - R * 1.1, Y - R * .3, X, Y - R * 2.1); x.fill(); };
const calda = (x, X, Y, L, n, r, H, a = 1) => { // cobertura derretida que escorre em pingos arredondados
  const p = L * 2 / n; x.globalAlpha = a; x.beginPath(); x.moveTo(X - L, Y - 12); x.lineTo(X + L, Y - 12); const hs = []; for (let i = n - 1; i >= 0; i--) { const h = (i % 2 ? .35 : 1) * H * (.55 + r() * .6), c = X - L + p * (i + .5), k = p * .34; hs.push([c, Y + h, k]); x.lineTo(c + p * .5, Y + 6); x.quadraticCurveTo(c + k, Y + 8, c + k, Y + 18); x.lineTo(c + k, Y + h); x.arc(c, Y + h, k, 0, P); x.lineTo(c - k, Y + 18); x.quadraticCurveTo(c - k, Y + 8, c - p * .5, Y + 6); } x.closePath(); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 3; x.stroke(); x.strokeStyle = '#fff'; return hs;
};
const torre = (x, X, Y, L, r, a, H) => { // torre de gelo com ameias
  bloco(x, [[X - L, Y], [X + L, Y], [X + L, 900], [X - L, 900]], 4, a); hachura(x, [X + L, Y], [X + L, 900], [X + L * .42, Y], [X + L * .42, 900], (900 - Y) / 9 | 0, 2.5, a * .75);
  for (let k = 0, y = Y + 60; y < 900; k++, y += 34) { risca(x, [[X - L, y], [X + L * .42, y]], 2, a * .55); for (let u = k % 2 ? -.72 : -.38; u < .4; u += .66) risca(x, [[X + L * u, y], [X + L * u, y + 34]], 2, a * .55); }
  const j = Y + 150; x.globalAlpha = a; x.beginPath(); x.moveTo(X - 13, j + 56); x.lineTo(X - 13, j + 12); x.quadraticCurveTo(X - 11, j - 6, X, j - 14); x.quadraticCurveTo(X + 11, j - 6, X + 13, j + 12); x.lineTo(X + 13, j + 56); x.closePath(); x.fill();
  const M = L + 12; for (const u of [-1, -.28, .44]) bloco(x, [[X + M * u, Y - 40], [X + M * (u + .56), Y - 40], [X + M * (u + .56), Y], [X + M * u, Y]], 4, a); bloco(x, [[X - M, Y - 12], [X + M, Y - 12], [X + M, Y + 14], [X - M, Y + 14]], 4, a);
  for (const [c, y, k] of calda(x, X, Y, M, 7, r, H, a)) if (k && r() < .6) gota(x, c, y + 40 + r() * 20, 6, a);
};
export default {
  invernox(x, r) {
    // raios do salão gelado, longe
    for (let k = 0; k < 40; k++) { const g = k * P / 20 + .04; risca(x, [[360 + cos(g) * 250, 400 + sin(g) * 250], [360 + cos(g) * 700, 400 + sin(g) * 700]], k % 2 ? 2 : 4, .2); }
    for (const s of [-1, 1]) { const m = X => 360 + s * X;
      prisma(x, m(120), 40, 60, 900, () => {});
      prisma(x, m(314), 196, 46, 900, () => { haste(x, m(312), 305, 190, s * 10); tulipa(x, m(310), 290, 36); haste(x, m(312), 520, 200, -s * 10); tulipa(x, m(312), 500, 32); });
      prisma(x, m(222), 84, 58, 900, () => { haste(x, m(224), 200, 300, s * 14); flor(x, m(224), 184, 48, 5, s * .2); });
    }
    // as andorinhas dão meia-volta
    andorinha(x, 56, 146, .62, P + .5, 1); andorinha(x, 664, 146, .62, -.5, 1);
    for (let i = 0; i < 26; i++) { const X = r() * 720, Y = 110 + r() * 460; if (X > 90 && X < 630) continue; bola(x, X, Y, 1.5 + r() * 2.5, .8); }
  },

  pinguerreiro(x, r) {
    const X = 112, Y = 196;
    for (let k = 0; k < 28; k++) { const g = k * P / 14 + .06, c = cos(g), s = sin(g), q = (R, o) => [X + c * R - s * o, Y + s * R + c * o]; if (k % 2) { const e = [], d = []; for (let i = 0; i <= 40; i++) { const o = sin(i * .4) * 9, w = 5 * (1 - i / 41); e.push(q(74 + i * 5.4, o + w)); d.unshift(q(74 + i * 5.4, o - w)); } enche(x, e.concat(d)); } else { bloco(x, [q(70, -15), q(k % 4 ? 200 : 620, 0), q(70, 15)], 4); enche(x, [q(70, 0), q(k % 4 ? 200 : 620, 0), q(70, 15)]); } }
    bola(x, X, Y, 70, 1, '#000'); aro(x, X, Y, 67, 7); aro(x, X, Y, 53, 3); bola(x, X, Y, 42); x.strokeStyle = '#000'; for (let k = 0; k < 5; k++) { x.lineWidth = 3; x.beginPath(); x.arc(X, Y, 34 - k * 6, .3 + k * .1, 1.9 - k * .1); x.stroke(); } x.strokeStyle = '#fff';
    torre(x, 578, 400, 40, r, .5, 60); torre(x, 658, 190, 48, r, 1, 100); torre(x, 52, 545, 46, r, 1, 70);
    // bandeira murcha no alto da torre
    risca(x, [[640, 150], [640, 60]], 5); enche(x, [[643, 104], [662, 112], [668, 146], [656, 138], [648, 148], [643, 130]]);
  },

  focarrasco(x, r) {
    const S = -.41, cortes = [-300, 34, 146, 288, 440, 1100], de = [-30, 44, -34, 40, -26], CX = 360, CY = 340; // retas y = c + S*(x-360)
    const cena = () => {
      pico(x, 20, 150, 170, 520, 6, 1); pico(x, 690, 190, 170, 480, 6, 1);
      bola(x, CX, CY, 300, 1, '#000'); bola(x, CX, CY, 290); x.strokeStyle = '#000'; aro(x, CX, CY, 268, 5); aro(x, CX, CY, 256, 2.5);
      floco(x, CX, CY, 236, 15, 1, P / 6); for (let k = 0; k < 6; k++) { const g = k * P / 3, q = (R, u) => [CX + cos(g + u) * R, CY + sin(g + u) * R]; bloco(x, [q(238, 0), q(205, .1), q(150, 0), q(205, -.1)], 4); for (const u of [-.2, .2]) risca(x, [q(240, u), q(196, u * .9)], 5); }
      x.strokeStyle = '#fff';
    };
    const y = (c, X) => c + S * (X - 360);
    for (let i = 0; i < 5; i++) { const a = cortes[i] + 13, b = cortes[i + 1] - 13; x.save(); recorta(x, [[-40, y(a, -40)], [760, y(a, 760)], [760, y(b, 760)], [-40, y(b, -40)]]); x.translate(de[i], de[i] * S); cena(); x.restore(); }
    // o risco do bigode: lâmina fina que engrossa no meio, com lascas saltando
    cortes.slice(1, 5).forEach((c, i) => { const m = i % 2 ? 620 : 100; enche(x, [[-10, y(c, -10)], [m, y(c, m) - 6], [730, y(c, 730)], [m, y(c, m) + 6]]); });
    for (let k = 0; k < 22; k++) { const X = k % 2 ? r() * 120 : 600 + r() * 120, c = cortes[1 + (r() * 4 | 0)], Y = y(c, X) + (r() - .5) * 60, R = 5 + r() * 9, g = r() * 6; const p = [0, 1.9, 3.6].map(u => [X + cos(g + u) * R, Y + sin(g + u) * R * .8]); enche(x, p); risca(x, p, 3, 1, true); }
  },

  geadragor(x, r) {
    const X = 330, Y = 430, q = (R, g) => [X + cos(g) * R, Y + sin(g) * R];
    pico(x, 24, 128, 130, 700, 5, .8);
    // a cabana no penhasco: o rugido vinha para cá
    const pe = [[590, 262], [574, 300], [600, 350], [590, 420], [622, 500], [616, 620], [640, 900], [740, 900], [740, 250]]; bloco(x, pe, 5); for (let k = 0; k < 30; k++) { const y = 290 + k * 20; risca(x, [[720, y], [648 + (k % 3) * 14, y + 16]], 3, .8); } risca(x, [[604, 300], [628, 360], [616, 420], [644, 500]], 3, .8);
    const pinho = (X, Y, L) => { enche(x, [[X - 4, Y], [X + 4, Y], [X + 4, Y - 14], [X - 4, Y - 14]]); for (const k of [0, 1, 2]) { const y = Y - 10 - k * L * .62, w = L * (1 - k * .24); bloco(x, [[X - w, y], [X, y - L * 1.05], [X + w, y]], 3); enche(x, [[X, y], [X, y - L * 1.05], [X + w, y]]); } };
    pinho(610, 268, 21); pinho(704, 262, 24);
    const cx = 659, cy = 266; bloco(x, [[cx + 10, 222], [cx + 10, 158], [cx + 23, 158], [cx + 23, 222]], 4); bloco(x, [[cx - 27, cy], [cx - 27, 214], [cx + 27, 214], [cx + 27, cy]], 4);
    bloco(x, [[cx - 40, 222], [cx, 166], [cx + 40, 222]], 4); enche(x, [[cx - 40, 222], [cx, 166], [cx + 40, 222], [cx + 27, 222], [cx, 185], [cx - 27, 222]]); bola(x, cx, 209, 6);
    for (const u of [-13, 13]) enche(x, [[cx + u - 7, 229], [cx + u + 7, 229], [cx + u + 7, 246], [cx + u - 7, 246]]); x.strokeStyle = '#000'; for (const u of [-13, 13]) { risca(x, [[cx + u, 228], [cx + u, 247]], 2.5); risca(x, [[cx + u - 8, 237], [cx + u + 8, 237]], 2.5); } x.strokeStyle = '#fff';
    x.globalAlpha = 1; x.lineWidth = 4; x.beginPath(); x.moveTo(676, 148); x.bezierCurveTo(664, 134, 692, 128, 680, 112); x.stroke();
    x.globalAlpha = 1; x.beginPath(); x.moveTo(576, 276); x.quadraticCurveTo(650, 240, 740, 262); x.lineTo(740, 288); x.quadraticCurveTo(690, 280, 676, 304); x.quadraticCurveTo(660, 280, 634, 296); x.quadraticCurveTo(618, 320, 606, 290); x.quadraticCurveTo(590, 296, 576, 276); x.fill();
    // o rugido congelado: a onda parou em cristais, quase encostando nas casas
    for (let k = 0; k < 90; k++) { const g = k * P / 45; risca(x, [q(150, g), q(k % 3 ? 200 : 220, g)], 3, .6); }
    for (const [R, n, H, a] of [[212, 26, 36, .7], [286, 34, 62, 1]]) {
      const v = 2 * P / n; for (let i = 0; i < n; i++) { const g = i * v + .05, h = H * (i % 2 ? .5 : 1) * (.85 + r() * .3), t = q(R + h, g + .03), e = q(R, g - v * .5), d = q(R, g + v * .5), m = q(R + 4, g + .01); bloco(x, [e, t, d], 4, a); enche(x, [t, d, m], a); risca(x, [t, m], 3, a); }
      x.lineWidth = 14; x.globalAlpha = a; x.beginPath(); x.arc(X, Y, R - 8, 0, 7); x.stroke(); aro(x, X, Y, R - 24, 3, a * .8);
      for (let i = 0; i < n; i++) { const p = q(R - 12, -P + (i + .5) * P / n); enche(x, [[p[0] - 7, p[1]], [p[0] + 7, p[1]], [p[0] + 1, p[1] + (i % 2 ? 24 : 46) + r() * 16]], a); }
    }
  },
};