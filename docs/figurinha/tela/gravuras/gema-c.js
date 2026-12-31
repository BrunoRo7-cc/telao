// Fundos exclusivos do bloco gema-c: hidragema, toupilar, rinolito, prismajestade
const TAU = Math.PI * 2;
const traca = (x, p, fecha = true) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); if (fecha) x.closePath(); };
const cheio = (x, p, cor = '#fff', a = 1) => { x.globalAlpha = a; x.fillStyle = cor; traca(x, p); x.fill(); x.fillStyle = '#fff'; x.globalAlpha = 1; };
const risca = (x, p, l = 3, a = 1, fecha = false) => { x.globalAlpha = a; x.lineWidth = l; traca(x, p, fecha); x.stroke(); x.globalAlpha = 1; };
const linha = (x, a, b, c, d) => { x.moveTo(a, b); x.lineTo(c, d); };
const disco = (x, cx, cy, r, cor = '#fff') => { x.fillStyle = cor; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.fillStyle = '#fff'; };
const anel = (x, cx, cy, r, l) => { x.lineWidth = l; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); };
// hachura paralela dentro de um polígono
function hachura(x, p, ang, passo, l, a) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy), c = Math.cos(ang), s = Math.sin(ang);
  x.save(); traca(x, p); x.clip(); x.globalAlpha = a; x.lineWidth = l; x.beginPath();
  for (let t = -R; t <= R; t += passo) linha(x, cx - s * t - c * R, cy + c * t - s * R, cx - s * t + c * R, cy + s * R + c * t);
  x.stroke(); x.restore();
}
// lapidações: contornos de raio 1
const roda = (n, g = 0) => Array.from({ length: n }, (_, i) => [Math.cos(g + i / n * TAU), Math.sin(g + i / n * TAU)]);
const CORTES = {
  brilhante: roda(12, TAU / 24),
  esmeralda: [[-.45, -1], [.45, -1], [.76, -.68], [.76, .68], [.45, 1], [-.45, 1], [-.76, .68], [-.76, -.68]],
  gota: [[0, -1.12], [.36, -.5], [.72, .06], [.74, .5], [.42, .88], [0, 1], [-.42, .88], [-.74, .5], [-.72, .06], [-.36, -.5]],
  navete: [[0, -1.15], [.4, -.62], [.6, 0], [.4, .62], [0, 1.15], [-.4, .62], [-.6, 0], [-.4, -.62]],
  trilhao: [[0, -1.05], [.42, -.56], [.84, .08], [.98, .56], [.5, .76], [0, .82], [-.5, .76], [-.98, .56], [-.84, .08], [-.42, -.56]],
  hexagono: roda(6, TAU / 12),
  almofada: [[-.5, -.92], [.5, -.92], [.9, -.5], [.9, .5], [.5, .92], [-.5, .92], [-.9, .5], [-.9, -.5]],
};
const poe = (f, cx, cy, r, g = 0) => { const c = Math.cos(g), s = Math.sin(g); return f.map(([a, b]) => [cx + (a * c - b * s) * r, cy + (a * s + b * c) * r]); };
// pedra lapidada vista de cima: mesa, coroa e facetas acesas pelo lado esquerdo
function pedra(x, corte, cx, cy, r, g = 0, l = 4) {
  const f = CORTES[corte], n = f.length, O = poe(f, cx, cy, r, g), I = poe(f.map((a, i) => { const b = f[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }), cx, cy, r * .56, g);
  cheio(x, O, '#000');
  const luz = t => { const mx = (t[0][0] + t[1][0] + t[2][0]) / 3 - cx, my = (t[0][1] + t[1][1] + t[2][1]) / 3 - cy; return (-mx * .7 - my * .72) / Math.hypot(mx, my); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const t of [[O[i], O[j], I[i]], [I[i], I[j], O[j]]]) { const v = luz(t); if (v > .55) cheio(x, t, '#fff', .95); else if (v > .1) cheio(x, t, '#fff', .45); else if (v < -.35 && r > 26) hachura(x, t, .8, 6, 1.6, .7); risca(x, t, Math.max(1.5, l * .5), .95, true); } }
  hachura(x, I, -.8, Math.max(6, r * .15), 1.6, .55); risca(x, I, l * .7, 1, true);
  const k = r * .2; cheio(x, [[cx - k * 1.7, cy + k * .5], [cx + k * .4, cy - k * 1.6], [cx + k * 1.1, cy - k * 1.1], [cx - k * 1.1, cy + k * 1.1]], '#fff', .95);
  risca(x, O, l, 1, true);
}
// cristal em ponta: base (bx,by), comprimento c, largura w, ângulo g
function ponta(x, bx, by, c, w, g, a = 1, l = 4) {
  const s = Math.sin(g), k = Math.cos(g), q = (u, v) => [bx + k * u - s * v, by + s * u + k * v], A = q(0, -w), B = q(c * .74, -w), T = q(c, 0), D = q(c * .74, w), E = q(0, w), M = q(0, -w * .25), N = q(c * .68, -w * .25);
  cheio(x, [A, B, T, D, E], '#000'); x.save(); cheio(x, [A, B, N, M], '#fff', a * .9); cheio(x, [B, T, N], '#fff', a * .5); hachura(x, [M, N, T, D, E], g + 1.1, 9, 2, a * .6);
  risca(x, [A, B, T, D, E], l, a, true); risca(x, [M, N, T], l * .6, a); risca(x, [N, D], l * .6, a); x.restore();
}
const brilho = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .16 : r, g = i * TAU / 8; x.lineTo(cx + Math.cos(g) * q, cy + Math.sin(g) * q); } x.closePath(); x.fill(); };

// carrinho de mina; com rodas no trilho ou pendurado no cabo
function carro(x, cx, cy, w, r, rodas) {
  for (const [a, t, c, g] of [[-.55, .4, 'almofada', .3], [.55, .42, 'hexagono', .2], [0, .52, 'brilhante', 0]]) pedra(x, c, cx + a * w, cy - w * .55, w * t, g, 3);
  const B = [[cx - w, cy - w * .3], [cx + w, cy - w * .3], [cx + w * .74, cy + w * .55], [cx - w * .74, cy + w * .55]]; cheio(x, B, '#000'); hachura(x, [[cx + w * .1, cy - w * .3], B[1], B[2], [cx + w * .1, cy + w * .55]], .8, 8, 2.4, .7); risca(x, B, 5, 1, true);
  cheio(x, [[cx - w * 1.1, cy - w * .4], [cx + w * 1.1, cy - w * .4], [cx + w * 1.1, cy - w * .2], [cx - w * 1.1, cy - w * .2]]);
  for (const a of [-.55, 0, .55]) disco(x, cx + a * w, cy + w * .02, w * .06);
  if (rodas) for (const a of [-.5, .5]) { disco(x, cx + a * w, cy + w * .66, w * .3, '#000'); anel(x, cx + a * w, cy + w * .66, w * .25, 5); disco(x, cx + a * w, cy + w * .66, w * .08); }
}

export default {
  // Sete pedras, sete lapidações: cada uma espalha a própria vontade em ecos, e onde duas se encontram o ar racha
  hidragema(x, r) {
    const P = [['brilhante', 360, 192, 74, 0], ['gota', 222, 134, 42, -.25], ['navete', 498, 134, 44, .35], ['esmeralda', 92, 196, 72, -.2], ['almofada', 630, 200, 70, .22], ['trilhao', 22, 560, 78, .15], ['hexagono', 706, 545, 74, .1]];
    const dentro = (p, a, b) => { const mx = (a[1] + b[1]) / 2, my = (a[2] + b[2]) / 2, nx = b[1] - a[1], ny = b[2] - a[2], f = q => (q[0] - mx) * nx + (q[1] - my) * ny, o = []; p.forEach((q, i) => { const w = p[(i + 1) % p.length], u = f(q), v = f(w); if (u <= 0) o.push(q); if (u * v < 0) { const t = u / (u - v); o.push([q[0] + (w[0] - q[0]) * t, q[1] + (w[1] - q[1]) * t]); } }); return o; };
    const racha = [];
    P.forEach((a, i) => {
      let c = [[-20, -20], [740, -20], [740, 920], [-20, 920]]; P.forEach((b, j) => { if (i !== j) c = dentro(c, a, b); });
      x.save(); traca(x, c); x.clip();
      for (let k = 1; k < 20; k++) { const e = a[3] * 1.2 + k * k * .8 + k * 16; risca(x, poe(CORTES[a[0]], a[1], a[2], e, a[4]), k % 2 ? 5 : 2.5, Math.max(.2, .8 - k * .06), true); }
      x.restore();
      c.forEach((q, k) => { const w = c[(k + 1) % c.length], mx = (q[0] + w[0]) / 2, my = (q[1] + w[1]) / 2, d = Math.hypot(mx - a[1], my - a[2]); P.forEach((b, j) => { if (j > i && Math.abs(Math.hypot(mx - b[1], my - b[2]) - d) < .01) racha.push([q, w]); }); });
    });
    for (const [a, b] of racha) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 34)), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, m = [];
      for (let i = 0; i <= n; i++) { const o = i % n ? (i % 2 ? 1 : -1) * (6 + r() * 9) : 0, t = i / n; m.push([a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o]); }
      x.strokeStyle = '#000'; risca(x, m, 34); x.strokeStyle = '#fff'; risca(x, m, 10);
      m.forEach((q, i) => { if (i && i < n) { const s = i % 2 ? 1 : -1, v = 14 + r() * 14; risca(x, [q, [q[0] + nx * s * v, q[1] + ny * s * v]], 3); } });
    }
    for (const [c, a, b, t, g] of P) { cheio(x, poe(CORTES[c], a, b, t * 1.17, g), '#000'); pedra(x, c, a, b, t, g, 5); }
    brilho(x, 322, 140, 24); brilho(x, 50, 142, 26); brilho(x, 676, 146, 26);
  },

  // Dentro da montanha que ele segura: a lanterna abre o escuro no teto de cristais, o elevador desce e o carrinho sai cheio
  toupilar(x, r) {
    const onda = (y, a) => 9 * Math.sin(a / 74 + y / 60) + 5 * Math.sin(a / 31 + y / 23);
    for (let y = 96, k = 0; y < 910; y += k % 3 ? 17 : 27, k++) {
      x.globalAlpha = k % 3 ? .3 : .6; x.lineWidth = k % 3 ? 2 : 4; x.beginPath(); for (let a = -10; a <= 730; a += 12) x.lineTo(a, y + onda(y, a)); x.stroke();
      if (k % 3 === 0) { x.globalAlpha = .5; for (let a = 8 + r() * 20; a < 720; a += 22 + r() * 26) { x.beginPath(); x.arc(a, y + 13 + onda(y, a), 1.6 + r() * 2.4, 0, TAU); x.fill(); } }
    }
    x.globalAlpha = 1;
    // facho da lanterna
    const F = [370, 232], c = [F, [176, -20], [588, -20]]; cheio(x, c, '#000'); x.save(); traca(x, c); x.clip();
    for (let i = 0; i < 11; i++) if (i % 2 === 0) { const a = 176 + i * 37.5; cheio(x, [F, [a, -20], [a + 37, -20]], '#fff', .22); }
    x.restore(); risca(x, [[176, -20], F, [588, -20]], 5);
    for (const [a, l, w, g] of [[236, 104, 17, 1.75], [274, 138, 22, 1.5], [316, 92, 15, 1.62], [420, 84, 14, 1.5], [462, 122, 20, 1.64], [505, 150, 22, 1.42], [548, 100, 16, 1.3]]) ponta(x, a, 62, l, w, g, 1, 4);
    brilho(x, 292, 226, 18); brilho(x, 470, 206, 16);
    // poço do elevador
    cheio(x, [[570, 90], [708, 90], [708, 930], [570, 930]], '#000');
    for (const a of [578, 690]) { cheio(x, [[a - 7, 90], [a + 7, 90], [a + 7, 930], [a - 7, 930]], '#000'); hachura(x, [[a, 90], [a + 7, 90], [a + 7, 930], [a, 930]], .7, 7, 2, .8); risca(x, [[a - 7, 90], [a + 7, 90], [a + 7, 930], [a - 7, 930]], 3, 1, true); }
    for (let y = 292; y < 860; y += 92) { risca(x, [[585, y], [683, y + 92]], 3, .45); risca(x, [[683, y], [585, y + 92]], 3, .45); cheio(x, [[574, y - 6], [694, y - 6], [694, y + 6], [574, y + 6]], '#000'); risca(x, [[574, y - 6], [694, y - 6], [694, y + 6], [574, y + 6]], 3, .9, true); }
    disco(x, 640, 206, 70, '#000'); anel(x, 640, 206, 66, 7); anel(x, 640, 206, 54, 3); for (let i = 0; i < 8; i++) { const g = i * TAU / 8 + .2; risca(x, [[640 + Math.cos(g) * 16, 206 + Math.sin(g) * 16], [640 + Math.cos(g) * 54, 206 + Math.sin(g) * 54]], 5); } disco(x, 640, 206, 17); disco(x, 640, 206, 7, '#000');
    risca(x, [[574, 200], [574, 90]], 4); risca(x, [[658, 270], [658, 304]], 5);
    carro(x, 658, 352, 38, r, false);
    risca(x, [[622, 330], [658, 302], [694, 330]], 4);
    // galeria com trilho e carrinho cheio
    const T = [[-20, 552], [30, 528], [120, 524], [186, 552], [214, 610], [214, 720], [-20, 720]]; cheio(x, T, '#000'); risca(x, T, 5, 1, true); hachura(x, [[-20, 552], [30, 528], [120, 524], [186, 552], [176, 566], [116, 542], [34, 546], [-20, 572]], 1.2, 8, 2.5, .8);
    risca(x, [[-10, 686], [214, 686]], 5); for (let a = 0; a < 214; a += 24) risca(x, [[a, 694], [a - 8, 706]], 5, .8);
    carro(x, 92, 632, 56, r, true);
    // concha fóssil presa na rocha
    disco(x, 34, 462, 42, '#000'); x.lineWidth = 5; x.beginPath(); for (let t = 0; t < 17; t += .2) x.lineTo(34 + Math.cos(t) * (3 + t * 2.05), 462 + Math.sin(t) * (3 + t * 2.05)); x.stroke(); for (let t = 10.8; t < 17; t += .36) { const a = 3 + t * 2.05, b = a - 11; risca(x, [[34 + Math.cos(t) * a, 462 + Math.sin(t) * a], [34 + Math.cos(t + .12) * b, 462 + Math.sin(t + .12) * b]], 2.5); }
    pedra(x, 'hexagono', 14, 372, 20, .3, 3); pedra(x, 'almofada', 22, 128, 24, .5, 3); pedra(x, 'gota', 110, 122, 20, .4, 3);
  },

  // A montanha racha ao meio e as duas metades se afastam apavoradas do chifre
  rinolito(x, r) {
    const O = [350, 112];
    for (let i = 0; i < 24; i++) { const g = Math.PI + (i + .5) / 24 * Math.PI, a = .032 + (i % 2) * .022; cheio(x, [[O[0] + Math.cos(g - a) * 40, O[1] + 60 + Math.sin(g - a) * 40], [O[0] + Math.cos(g - a) * 700, O[1] + 60 + Math.sin(g - a) * 700], [O[0] + Math.cos(g + a) * 700, O[1] + 60 + Math.sin(g + a) * 700]], '#fff', i % 2 ? .6 : .3); }
    // bandeira branca no pico da esquerda
    cheio(x, [[104, 74], [116, 74], [124, 196], [112, 196]]);
    x.beginPath(); x.moveTo(114, 82); x.bezierCurveTo(146, 60, 168, 92, 204, 68); x.lineTo(206, 124); x.bezierCurveTo(172, 146, 150, 114, 118, 134); x.closePath(); x.fillStyle = '#000'; x.lineWidth = 14; x.strokeStyle = '#000'; x.stroke(); x.fillStyle = x.strokeStyle = '#fff'; x.fill(); x.strokeStyle = '#000'; x.lineWidth = 3; x.beginPath(); x.moveTo(146, 84); x.quadraticCurveTo(152, 100, 148, 118); x.moveTo(176, 88); x.quadraticCurveTo(180, 104, 178, 124); x.stroke(); x.strokeStyle = '#fff';
    const E = [[-20, 330], [22, 284], [58, 240], [96, 192], [120, 178], [150, 200], [178, 232], [214, 254], [232, 306], [276, 338], [258, 410], [300, 470], [300, 930], [-20, 930]];
    const D = [[740, 236], [704, 196], [680, 158], [640, 132], [590, 122], [540, 138], [512, 178], [466, 200], [478, 256], [428, 312], [446, 400], [400, 470], [400, 930], [740, 930]];
    const N1 = [[14, 294], [58, 240], [96, 192], [120, 178], [150, 200], [178, 232], [204, 250], [196, 292], [178, 270], [160, 300], [138, 262], [116, 304], [92, 268], [66, 304], [44, 286], [26, 318]];
    const N2 = [[716, 210], [680, 158], [640, 132], [590, 122], [540, 138], [512, 178], [496, 188], [520, 214], [544, 186], [566, 218], [592, 184], [618, 222], [646, 190], [670, 226], [692, 200], [706, 236]];
    for (const [M, N, s] of [[E, N1, 1], [D, N2, -1]]) {
      cheio(x, M, '#000');
      const W = M.slice(6, 13), V = W.map(([a, b], i) => [a - s * (i ? 34 + (i % 2) * 16 : 8), b + 14]).reverse(); hachura(x, [...W, ...V], s * .9, 9, 3.5, .9); risca(x, V, 3);
      cheio(x, N); risca(x, M, 6, 1, true);
    }
    // cara da esquerda: olhos arregalados para ele
    for (const [a, b] of [[73, 341], [153, 341]]) { disco(x, a, b, 38, '#000'); disco(x, a, b, 32); disco(x, a + 9, b + 7, 12, '#000'); disco(x, a + 13, b + 3, 4); }
    risca(x, [[48, 314], [72, 298], [96, 290]], 8); risca(x, [[126, 288], [150, 296], [174, 310]], 8);
    x.lineWidth = 7; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(72 + i * 1.95, 402 + Math.sin(i * .95) * 8); x.stroke();
    // cara da direita: não quer nem olhar
    x.save(); x.translate(-40, -12);
    risca(x, [[572, 246], [606, 264], [572, 284]], 9); risca(x, [[686, 246], [652, 264], [686, 284]], 9);
    const B = [[596, 312], [676, 312], [670, 342], [602, 342]]; cheio(x, B); x.strokeStyle = '#000'; risca(x, [[599, 327], [673, 327]], 4); for (let a = 614; a < 670; a += 16) risca(x, [[a, 312], [a, 342]], 4); x.strokeStyle = '#fff'; risca(x, B, 5, 1, true); x.restore();
    // suor
    for (const [a, b, t] of [[20, 300, 13], [193, 286, 12], [27, 368, 13], [676, 262, 12]]) { x.fillStyle = '#000'; x.beginPath(); x.moveTo(a, b - t * 2); x.bezierCurveTo(a + t * 1.5, b, a + t, b + t, a, b + t); x.bezierCurveTo(a - t, b + t, a - t * 1.5, b, a, b - t * 2); x.fill(); x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; risca(x, [[a - t * .3, b], [a - t * .2, b + t * .5]], 3); }
    // cristais que brotam nos cantos
    for (const [a, l, w, g] of [[24, 230, 28, -1.72], [142, 170, 26, -1.36], [84, 306, 34, -1.55], [696, 230, 28, -1.42], [578, 170, 26, -1.78], [640, 306, 34, -1.5]]) ponta(x, a, 760, l, w, g, 1, 5);
    // lascas que voam da rachadura
    for (const [a, b, t] of [[262, 176, 22], [298, 226, 13], [240, 128, 12], [286, 128, 14], [432, 134, 20], [408, 192, 12], [456, 176, 10], [428, 238, 15], [478, 112, 12]]) { const p = roda(6, r() * 6).map(([u, v]) => { const e = t * (.75 + r() * .5); return [a + u * e, b + v * e]; }); cheio(x, p, '#000'); cheio(x, [p[2], p[3], p[4], [a, b]]); risca(x, p, 3.5, 1, true); risca(x, [p[0], [a, b], p[2]], 2.5); risca(x, [[a, b], p[4]], 2.5); }
  },

  // A luz entra branca, sai em sete: cada faixa vira uma pena do leque, com trama própria. A do meio, maciça, é a que ele guarda
  prismajestade(x, r) {
    const C = [356, 452];
    for (let i = 0; i < 72; i++) { const g = i / 72 * TAU; risca(x, [[C[0] + Math.cos(g) * 120, C[1] + Math.sin(g) * 120], [C[0] + Math.cos(g) * 640, C[1] + Math.sin(g) * 640]], 2, .28); }
    const pena = (ex, ey, w, trama) => {
      const dx = ex - C[0], dy = ey - C[1], L = Math.hypot(dx, dy), g = Math.atan2(dy, dx), F = L + w * 1.25;
      x.save(); x.translate(C[0], C[1]); x.rotate(g);
      const forma = () => { x.beginPath(); x.moveTo(30, 0); x.bezierCurveTo(L * .45, -w * .5, L * .7, -w * 1.25, L, -w * 1.12); x.quadraticCurveTo(L + w * .8, -w * .8, F, 0); x.quadraticCurveTo(L + w * .8, w * .8, L, w * 1.12); x.bezierCurveTo(L * .7, w * 1.25, L * .45, w * .5, 30, 0); x.closePath(); };
      forma(); x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = 18; x.fill(); x.stroke(); x.fillStyle = x.strokeStyle = '#fff';
      x.save(); forma(); x.clip(); trama(L, w, F); x.restore(); forma(); x.lineWidth = 5; x.stroke();
      // olho da pena: losango lapidado dentro de um anel
      disco(x, L, 0, w * .86, '#000'); anel(x, L, 0, w * .8, 5);
      const a = w * .62, b = w * .44, K = [[L - a, 0], [L, -b], [L + a, 0], [L, b]], k = K.map(([u, v]) => [L + (u - L) * .45, v * .45]);
      cheio(x, [K[0], K[1], k[1], k[0]]); cheio(x, [K[1], K[2], k[2], k[1]], '#fff', .5); hachura(x, [K[2], K[3], k[3], k[2]], .8, 5, 1.6, .8); cheio(x, k); risca(x, K, 4, 1, true); K.forEach((q, i) => risca(x, [q, k[i]], 2.5));
      x.restore();
    };
    const T = {
      barras: (L, w, F) => { x.lineWidth = 7; x.beginPath(); for (let a = 60; a < F; a += 17) linha(x, a, -w * 2, a, w * 2); x.stroke(); },
      fios: (L, w, F) => { x.lineWidth = 3.5; x.beginPath(); for (let i = -5; i <= 5; i++) linha(x, 30, 0, F, i * w * .34); x.stroke(); },
      setas: (L, w, F) => { x.lineWidth = 6; for (let a = 60; a < F + 60; a += 19) { x.beginPath(); x.moveTo(a - 46, -w * 1.4); x.lineTo(a, 0); x.lineTo(a - 46, w * 1.4); x.stroke(); } },
      macica: (L, w, F) => { x.fillRect(0, -w * 2, F, w * 4); x.strokeStyle = '#000'; x.lineWidth = 4; x.beginPath(); linha(x, 30, 0, F, 0); x.stroke(); x.strokeStyle = '#fff'; },
      pontos: (L, w, F) => { for (let a = 60, i = 0; a < F; a += 14, i++) for (let b = -w * 1.4 + (i % 2) * 8; b < w * 1.4; b += 16) { x.beginPath(); x.arc(a, b, 4.6, 0, TAU); x.fill(); } },
      rede: (L, w, F) => { x.lineWidth = 3; x.beginPath(); for (let a = -w * 3; a < F + w * 3; a += 17) { linha(x, a, -w * 1.5, a + w * 3, w * 1.5); linha(x, a + w * 3, -w * 1.5, a, w * 1.5); } x.stroke(); },
      ondas: (L, w, F) => { x.lineWidth = 4.5; for (let a = 50; a < F + 20; a += 16) { x.beginPath(); for (let b = -w * 1.4; b <= w * 1.4; b += 4) x.lineTo(a + Math.sin(b / 7) * 6, b); x.stroke(); } },
    };
    pena(50, 612, 36, T.barras); pena(672, 656, 38, T.ondas);
    pena(50, 150, 48, T.fios); pena(670, 150, 48, T.rede);
    pena(356, 86, 50, T.macica);
    pena(232, 146, 42, T.setas); pena(486, 146, 44, T.pontos);
    // o raio branco que chega
    const R = [[-10, 498], [170, 548], [170, 574], [-10, 532]]; x.strokeStyle = '#000'; risca(x, R, 16, 1, true); x.strokeStyle = '#fff'; cheio(x, R); risca(x, [[-10, 484], [170, 538]], 3); risca(x, [[-10, 546], [170, 586]], 3);
    brilho(x, 140, 118, 20); brilho(x, 580, 118, 20); brilho(x, 700, 470, 18);
  },
};
