// Gravuras do bloco gelo-a: glaciarca, polarca, mamutemplo, aranhiverna
const T = Math.PI * 2, { sin, cos, PI, hypot, atan2 } = Math;
const lin = (x, p, w = 3, a = 1, fecha) => { x.globalAlpha = a; x.lineWidth = w; x.beginPath(); p.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); if (fecha) x.closePath(); x.stroke(); };
const chapa = (x, p, cor = '#fff', a = 1) => { x.globalAlpha = a; x.fillStyle = cor; x.beginPath(); p.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.closePath(); x.fill(); x.fillStyle = '#fff'; };
const arco = (x, cx, cy, r, w = 3, a = 1, i = 0, f = T) => { x.globalAlpha = a; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, i, f); x.stroke(); };
const disco = (x, cx, cy, r, cor = '#fff', a = 1) => { x.globalAlpha = a; x.fillStyle = cor; x.beginPath(); x.arc(cx, cy, r, 0, T); x.fill(); x.fillStyle = '#fff'; };
const bez = (a, b, c, d, t) => { const s = 1 - t; return [s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0], s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]; };
const comeca = x => { x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#fff'; };
// floco de seis pontas
const floco = (x, cx, cy, r, w, a, g = 0) => { x.globalAlpha = a; x.lineWidth = w; x.beginPath(); for (let i = 0; i < 6; i++) { const k = g + i * T / 6, c = cos(k), s = sin(k); x.moveTo(cx, cy); x.lineTo(cx + c * r, cy + s * r); for (const [d, l] of [[.45, .3], [.72, .22]]) for (const m of [-1, 1]) { x.moveTo(cx + c * r * d, cy + s * r * d); x.lineTo(cx + c * r * d + cos(k + m * .9) * r * l, cy + s * r * d + sin(k + m * .9) * r * l); } } x.stroke(); };
// pingente: metade acesa, metade em contorno
const pingente = (x, u, v, w, h, a = 1) => { chapa(x, [[u - w / 2 - 7, v], [u + w / 2 + 7, v], [u, v + h + 16]], '#000', 1); chapa(x, [[u - w / 2, v], [u - w * .02, v], [u, v + h]], '#fff', a); lin(x, [[u - w / 2, v], [u, v + h], [u + w / 2, v]], 2, a); };
// pinheiro nevado
const pinho = (x, u, v, h, a) => { for (let i = 0; i < 4; i++) { const t = v - h + i * h * .22, l = h * (.13 + i * .075), b = t + h * .32; chapa(x, [[u, t], [u + l, b], [u - l, b]], '#000'); chapa(x, [[u, t], [u - l, b], [u - l * .15, b - h * .06]], '#fff', a); lin(x, [[u, t], [u + l, b], [u - l, b]], 2, a, 1); } };

// ---------- glaciarca ----------
const engrena = (x, g, a, raios, neve, r) => {
  const { cx, cy, R, n, f } = g, p = T / n, h = 11, q = [];
  for (let i = 0; i < n; i++) { const k = f + i * p; for (const [d, e] of [[-.29, -h], [-.17, h], [.17, h], [.29, -h]]) q.push([cx + cos(k + d * p) * (R + e), cy + sin(k + d * p) * (R + e)]); }
  chapa(x, q, '#000'); lin(x, q, 4, a, 1); arco(x, cx, cy, R - 22, 2, a * .8);
  if (raios) {
    const e = R * .3, m = R - 34; arco(x, cx, cy, m, 3, a);
    for (let i = 0; i < raios; i++) { const k = f + (i + .5) * T / raios, d = T / raios * .36; // janelas vazadas, com hachura na sombra
      x.globalAlpha = a; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, m - 7, k - d, k + d); x.arc(cx, cy, e + 9, k + d * .55, k - d * .55, true); x.closePath(); x.stroke();
      x.save(); x.clip(); x.lineWidth = 2; x.globalAlpha = a * .5; x.beginPath(); for (let j = -R; j < R; j += 8) { x.moveTo(cx + j, cy - R); x.lineTo(cx + j + R * .8, cy + R); } x.stroke(); x.restore(); }
    disco(x, cx, cy, e, '#000'); arco(x, cx, cy, e, 4, a); disco(x, cx, cy, e * .5, '#fff', a); disco(x, cx, cy, e * .2, '#000');
  }
  if (neve) { // neve acumulada no alto e pingentes embaixo
    const s = [], b = []; for (let i = 0; i <= 26; i++) { const k = -PI * .86 + i / 26 * PI * .72, c = sin(i / 26 * PI); s.push([cx + cos(k) * (R + 13 + 15 * c), cy + sin(k) * (R + 13 + 22 * c * (.8 + .2 * sin(i * .9)))]); b.unshift([cx + cos(k) * (R - 2 - 13 * c * (i % 4 ? .35 : 1)), cy + sin(k) * (R - 2 - 13 * c * (i % 4 ? .35 : 1))]); }
    x.strokeStyle = '#000'; lin(x, [...s, ...b], 12, 1, 1); x.strokeStyle = '#fff'; chapa(x, [...s, ...b], '#000'); lin(x, [...s, ...b], 4, a, 1); for (let i = 3; i < 24; i++) lin(x, [b[26 - i], [b[26 - i][0] * .55 + s[i][0] * .45, b[26 - i][1] * .55 + s[i][1] * .45]], 2, a * .7);
    for (let i = 0; i < neve; i++) { const k = PI * (.2 + .6 * i / (neve - 1)); pingente(x, cx + cos(k) * (R + 4), cy + sin(k) * (R + 4) - 3, 15 + r() * 7, 30 + r() * 58, a); }
  }
};
const casa = (g, a, n) => { const R = g.R * n / g.n, d = g.R + R + 2, z = ((a - g.f) / (T / g.n) % 1 + 1) % 1; return { cx: g.cx + cos(a) * d, cy: g.cy + sin(a) * d, R, n, f: a + PI + (z + .5) * T / n }; };

// ---------- polarca ----------
const bussola = (x, cx, cy, R, alvo, a) => {
  const k = atan2(alvo[1] - cy, alvo[0] - cx), j = -.5, tx = cx + cos(j - 1.1) * (R + 16), ty = cy + sin(j - 1.1) * (R + 16);
  disco(x, tx, ty, 17, '#000'); arco(x, tx, ty, 15, 6, a); disco(x, cx, cy, R + 7, '#000'); arco(x, cx, cy, R, 7, a); arco(x, cx, cy, R - 11, 2, a); arco(x, cx, cy, R * .5, 2, a * .6);
  for (let i = 0; i < 48; i++) { const q = i * T / 48, l = i % 12 ? i % 4 ? 6 : 11 : 18; lin(x, [[cx + cos(q) * (R - 16), cy + sin(q) * (R - 16)], [cx + cos(q) * (R - 16 - l), cy + sin(q) * (R - 16 - l)]], i % 4 ? 2 : 4, a * .9); }
  for (let i = 0; i < 8; i++) { const q = i * T / 8, l = R * (i % 2 ? .34 : .5), p = [cx + cos(q) * l, cy + sin(q) * l]; for (const m of [-1, 1]) { const v = [cx + cos(q + m * .39) * R * .15, cy + sin(q + m * .39) * R * .15]; m > 0 ? lin(x, [[cx, cy], p, v], 2, a * .55, 1) : chapa(x, [[cx, cy], p, v], '#fff', a * .5); } }
  const N = R * .78, w = R * .15, nx = -sin(k) * w, ny = cos(k) * w, A = [cx + cos(k) * N, cy + sin(k) * N], B = [cx - cos(k) * N, cy - sin(k) * N]; // agulha apontando para ela
  for (const q of [A, B]) { chapa(x, [q, [cx + nx * 1.7, cy + ny * 1.7], [cx - nx * 1.7, cy - ny * 1.7]], '#000'); }
  chapa(x, [A, [cx + nx, cy + ny], [cx - nx, cy - ny]], '#fff', a); lin(x, [B, [cx + nx, cy + ny], [cx - nx, cy - ny]], 3, a, 1); disco(x, cx, cy, R * .1, '#000'); arco(x, cx, cy, R * .1, 3, a);
};
const mastro = (x, u, v, h, t, a) => { // polo antigo, torto e abandonado
  const s = sin(t), c = -cos(t), p = d => [u + s * d, v + c * d], nx = -c * h * .045, ny = s * h * .045;
  const q = [p(0), p(h)], L = (d, m) => [p(d)[0] + nx * m, p(d)[1] + ny * m]; chapa(x, [L(0, 1), L(h, 1), L(h, -1), L(0, -1)], '#000'); lin(x, [L(0, 1), L(h, 1), L(h, -1), L(0, -1)], 3, a, 1);
  for (let i = 0; i < 6; i++) chapa(x, [L(h * (i / 6 + .02), 1), L(h * (i / 6 + .1), 1), L(h * (i / 6 + .16), -1), L(h * (i / 6 + .08), -1)], '#fff', a);
  disco(x, ...p(h * 1.08), h * .1, '#fff', a); x.globalAlpha = a; x.beginPath(); x.ellipse(u, v, h * .28, h * .07, 0, 0, T); x.fill(); return q;
};

// ---------- mamutemplo ----------
const presa = (x, A, B, C, D, w, a, faixas) => {
  const n = 60, e = [], d = [], P = []; for (let i = 0; i <= n; i++) { const t = i / n, p = bez(A, B, C, D, t), q = bez(A, B, C, D, Math.min(1, t + .01)), o = bez(A, B, C, D, Math.max(0, t - .01)), l = hypot(q[0] - o[0], q[1] - o[1]), nx = -(q[1] - o[1]) / l, ny = (q[0] - o[0]) / l, s = w * Math.pow(1 - t, .62) + 1; P.push([p, nx, ny, s]); e.push([p[0] + nx * s, p[1] + ny * s]); d.unshift([p[0] - nx * s, p[1] - ny * s]); }
  chapa(x, [...e, ...d], '#000'); const em = (i, m) => { const [p, u, v, s] = P[i]; return [p[0] + u * s * m, p[1] + v * s * m]; }, lado = A[0] < 360 ? -1 : 1;
  const luz = [], sb = []; for (let i = 0; i <= n; i++) { luz.push(em(i, lado * .92)); sb.unshift(em(i, lado * .42)); } chapa(x, [...luz, ...sb], '#fff', a * .92); // gume de luz
  x.globalAlpha = a * .6; x.lineWidth = 2; x.beginPath(); for (let i = 1; i < n - 4; i++) { x.moveTo(...em(i, -lado * .9)); x.lineTo(...em(i + 1, -lado * (.25 + .25 * (i % 2)))); } x.stroke();
  lin(x, [...e, ...d], 4, a, 1);
  for (const f of faixas) { const i = Math.round(f * n), j = i + 5; chapa(x, [em(i, 1.16), em(j, 1.16), em(j, -1.16), em(i, -1.16)], '#000'); lin(x, [em(i, 1.16), em(j, 1.16), em(j, -1.16), em(i, -1.16)], 4, a, 1); const z = []; for (let k = 0; k <= 6; k++) z.push(em(k % 2 ? i + 1 : j - 1, 1 - k / 3)); lin(x, z, 3, a); }
};
const lanterna = (x, u, v0, v, s, a) => {
  lin(x, [[u, v0], [u, v]], 2, a * .8); const h = s * 1.5, y = v + s * .45;
  for (let i = 0; i < 16; i++) { const k = i * T / 16, m = i % 2 ? 1.55 : 1.8; lin(x, [[u + cos(k) * s * 1.25, y + h / 2 + sin(k) * s * 1.35], [u + cos(k) * s * m, y + h / 2 + sin(k) * s * m * 1.05]], 2, a * .55); }
  chapa(x, [[u - s * .5, y], [u, v], [u + s * .5, y]], '#fff', a); x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.ellipse(u, y + h / 2, s * .85, h / 2, 0, 0, T); x.fill(); x.fillStyle = '#fff'; x.globalAlpha = a; x.lineWidth = 3; x.stroke();
  for (const m of [.2, .62]) { x.beginPath(); x.ellipse(u, y + h / 2, s * m, h / 2, 0, 0, T); x.stroke(); } lin(x, [[u - s * .8, y + h / 2], [u + s * .8, y + h / 2]], 3, a); lin(x, [[u - s * .45, y + h], [u + s * .45, y + h]], 5, a); for (const m of [-1, 0, 1]) lin(x, [[u + m * s * .25, y + h], [u + m * s * .3, y + h + s * .7]], 2, a);
};
const torre = (x, u, base, w, n, a) => { // torre de telhados curvos, de baixo para cima
  let y = base, l = w; for (let i = 0; i < n; i++) { const h = l * .42, t = l * .3, b = l * .36; chapa(x, [[u - b, y], [u + b, y], [u + b, y - h], [u - b, y - h]], '#000'); lin(x, [[u - b, y], [u - b, y - h], [u + b, y - h], [u + b, y]], 2, a); for (let k = -1; k <= 1; k++) chapa(x, [[u + k * b * .58 - b * .15, y - 2], [u + k * b * .58 + b * .15, y - 2], [u + k * b * .58 + b * .15, y - h * .62], [u + k * b * .58 - b * .15, y - h * .62]], '#fff', a * .9);
    y -= h; x.beginPath(); x.moveTo(u - l * .68, y - t * .35); x.quadraticCurveTo(u - l * .45, y + t * .12, u, y + t * .1); x.quadraticCurveTo(u + l * .45, y + t * .12, u + l * .68, y - t * .35); x.quadraticCurveTo(u + l * .36, y - t * .3, u + l * .26, y - t); x.lineTo(u - l * .26, y - t); x.quadraticCurveTo(u - l * .36, y - t * .3, u - l * .68, y - t * .35); x.closePath(); x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; x.globalAlpha = a; x.lineWidth = 3; x.stroke();
    x.save(); x.clip(); x.lineWidth = 2; x.beginPath(); for (let k = -7; k <= 7; k++) { x.moveTo(u + k * l * .035, y - t); x.lineTo(u + k * l * .1, y + t * .2); } x.stroke(); x.restore(); y -= t; l *= .76; }
  lin(x, [[u, y], [u, y - w * .4]], 4, a); disco(x, u, y - w * .2, w * .07, '#fff', a);
};

// ---------- aranhiverna ----------
const novelo = (x, cx, cy, R, a) => {
  for (const [k, s] of [[-2.25, 1], [-.95, -1]]) { const p = [cx + cos(k) * R * 1.75, cy + sin(k) * R * 1.75], q = [cx - cos(k) * R * .6, cy - sin(k) * R * .6]; lin(x, [q, p], 11, a); x.strokeStyle = '#000'; lin(x, [q, p], 4, 1); x.strokeStyle = '#fff'; disco(x, ...p, 13, '#000'); disco(x, ...p, 11, '#fff', a); }
  disco(x, cx, cy, R + 4, '#000'); x.save(); x.beginPath(); x.arc(cx, cy, R, 0, T); x.clip();
  for (const [g, d, y0, y1] of [[.5, .2, -1, 1], [-.75, .45, -.95, .2], [1.75, .55, -.9, 0]]) { x.save(); x.translate(cx, cy); x.rotate(g); if (y0 > -1) { x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.ellipse(0, y0 * R * .55, R * 1.05, R * .62, 0, 0, T); x.fill(); x.fillStyle = '#fff'; }
    x.globalAlpha = a; x.lineWidth = 4; const m = y0 > -1 ? 5 : 10; for (let i = 0; i < m; i++) { const v = y0 > -1 ? y0 * R * .55 : 0, h = y0 > -1 ? R * .62 : R; x.beginPath(); x.ellipse(0, v + h * (i / (m - 1) * 1.9 - .95), R * 1.05, R * d, 0, .05, PI - .05); x.stroke(); } x.restore(); }
  x.restore(); arco(x, cx, cy, R, 5, a);
};

export default {
  // A máquina do tempo congelada: o mostrador dentado gira um dente por século, travado de neve e pingentes
  glaciarca(x, r) {
    comeca(x); const C = [360, 376];
    for (let i = 0; i < 72; i++) { const k = i * T / 72; lin(x, [[C[0] + cos(k) * 275, C[1] + sin(k) * 275], [C[0] + cos(k) * (i % 2 ? 620 : 470), C[1] + sin(k) * (i % 2 ? 620 : 470)]], 2, .2); }
    const M = { cx: C[0], cy: C[1], R: 232, n: 48, f: -PI * .8 }, e = casa(M, -PI * .8, 21), d = casa(M, -PI * .2, 21);
    engrena(x, casa(e, PI * .56, 15), .5, 0, 0, r); engrena(x, casa(d, PI * .44, 15), .5, 0, 0, r);
    engrena(x, casa(e, -PI * .36, 12), .5, 4, 0, r); engrena(x, casa(d, -PI * .64, 12), .5, 4, 0, r);
    engrena(x, M, 1, 0, 0, r); arco(x, ...C, 164, 5, 1); arco(x, ...C, 156, 2, .7);
    for (let i = 0; i < 100; i++) { const k = i * T / 100 - PI / 2, l = i % 25 ? i % 5 ? 7 : 14 : 0; if (l) lin(x, [[C[0] + cos(k) * 172, C[1] + sin(k) * 172], [C[0] + cos(k) * (172 + l), C[1] + sin(k) * (172 + l)]], 2, .8); }
    for (let i = 0; i < 16; i++) { const k = i * T / 16 - PI / 2 + PI / 16, u = C[0] + cos(k) * 197, v = C[1] + sin(k) * 197, f = (i + .5) / 8 - 1; disco(x, u, v, 11); if (Math.abs(f) < .95) disco(x, u + f * 24, v, 12, '#000'); arco(x, u, v, 11, 2, 1); } // um ano de luas por volta
    engrena(x, e, 1, 6, 7, r); engrena(x, d, 1, 6, 7, r);
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) { const p = [], y = 560 + j * 24; for (let i = 0; i <= 12; i++) p.push([360 + s * (120 + i * 22), y - i * i * .5 + sin(i * .9 + j * .5) * 5]); lin(x, p, j % 3 ? 2 : 5, .75 - j * .04); } // camadas da geleira
    for (let i = 0; i < 26; i++) disco(x, r() * 720, 100 + r() * 420, 1.5 + r() * 2.5, '#fff', .8);
  },
  // O céu gira em volta dela, e toda bússola, linha e estrela corre atrás do polo novo
  polarca(x, r) {
    comeca(x); const P = [391, 142];
    for (let i = 0; i < 46; i++) { const R = 60 + i * 15 + r() * 6, k = r() * T, l = .25 + r() * .7; arco(x, ...P, R, 3, .45, k, k + l); disco(x, P[0] + cos(k + l) * R, P[1] + sin(k + l) * R, 3.5, '#fff', .6); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const L = 170 + i * 105, p = []; for (let j = 2; j <= 60; j++) { const t = j / 60 * PI * .93, R = L * sin(t) ** 2 * 1.15; p.push([P[0] + s * R * sin(t), P[1] - R * cos(t) * .95]); } lin(x, p, 5 - i * .4, .85 - i * .06); // linhas do campo magnético
      for (const m of [16, 27, 38]) { const a = p[m], b = p[m - 2], k = atan2(b[1] - a[1], b[0] - a[0]); chapa(x, [[a[0] + cos(k) * 13, a[1] + sin(k) * 13], [a[0] + cos(k + 2.4) * 12, a[1] + sin(k + 2.4) * 12], [a[0] + cos(k - 2.4) * 12, a[1] + sin(k - 2.4) * 12]], '#fff', .9 - i * .06); } }
    for (let i = 0; i < 24; i++) { const k = i * T / 24; lin(x, [[P[0] + cos(k) * 44, P[1] + sin(k) * 44], [P[0] + cos(k) * (i % 2 ? 60 : 82), P[1] + sin(k) * (i % 2 ? 60 : 82)]], i % 2 ? 2 : 5, 1); }
    const h = []; for (let i = 0; i <= 36; i++) h.push([i * 20, 505 + sin(i * .45) * 16 + sin(i * 1.1) * 6]); chapa(x, [...h, [720, 900], [0, 900]], '#000'); lin(x, h, 4, .9);
    for (let j = 1; j < 9; j++) lin(x, h.map(([u, v], i) => [u, v + j * j * 5 + sin(i * .6 + j) * 5]), 2, .55 - j * .03);
    mastro(x, 46, 540, 84, -.2, .95); mastro(x, 664, 668, 100, .16, 1);
    bussola(x, 112, 232, 88, P, 1); bussola(x, 642, 236, 50, P, 1); bussola(x, 54, 380, 27, P, .85);
  },
  // Portal de presas de mamute ancestrais, com lanternas, diante da cidade-templo no alto da serra
  mamutemplo(x, r) {
    comeca(x); const L = [374, 250];
    for (let i = 0; i < 9; i++) arco(x, ...L, 204 + i * 17 + i * i * 2, i % 3 ? 2 : 4, .5 - i * .04);
    x.save(); x.beginPath(); x.arc(...L, 186, 0, T); x.clip(); x.globalAlpha = .4; x.lineWidth = 2; x.beginPath(); for (let v = 72; v < 430; v += 9) { x.moveTo(200, v); x.lineTo(580, v); } x.stroke(); x.restore(); arco(x, ...L, 186, 6, 1);
    const serra = (p, a) => { chapa(x, [...p, [p[p.length - 1][0], 900], [p[0][0], 900]], '#000'); lin(x, p, 4, a); for (let i = 1; i < p.length - 1; i++) if (p[i][1] < p[i - 1][1] && p[i][1] < p[i + 1][1]) for (let j = 0; j < 9; j++) lin(x, [[p[i][0] + j * 7, p[i][1] + 8 + j * 13], [p[i][0] + j * 3 - 6, p[i][1] + 52 + j * 20]], 2, a * .6); };
    serra([[-10, 400], [40, 352], [96, 388], [150, 330], [230, 420], [330, 470], [470, 430], [560, 350], [610, 392], [668, 338], [730, 400]], .55);
    torre(x, 186, 350, 84, 3, .9); torre(x, 562, 350, 84, 3, .9);
    serra([[-10, 470], [60, 430], [140, 500], [240, 540], [480, 540], [580, 480], [650, 440], [730, 490]], .8);
    for (let i = -9; i <= 9; i++) lin(x, [[360 + i * 26, 545], [360 + i * 92, 900]], 2, .45); for (let i = 0; i < 9; i++) lin(x, [[0, 552 + i * i * 5], [720, 552 + i * i * 5]], 2, .45); // terreiro de laje
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const v = 700 - i * 14, u = 360 + s * (250 + sin(i * .42) * 34), w = 46 - i * 2; lin(x, [[u - w, v], [u + w, v]], 4 - i * .12, .9); } // escadaria
    for (const s of [-1, 1]) { const m = u => 360 + s * u; presa(x, [m(278), 770], [m(338), 480], [m(352), 178], [m(140), 112], 38, 1, [.2, .42]); }
    lanterna(x, 104, 196, 318, 23, 1); lanterna(x, 616, 196, 318, 23, 1);
    for (let i = 0; i < 12; i++) floco(x, 60 + r() * 600, 110 + r() * 400, 6 + r() * 8, 2, .7, r());
  },
  // Uma teia em forma de floco, feita com o fio que sai do novelo e termina num floco arrematado
  aranhiverna(x, r) {
    comeca(x); const C = [360, 330], n = 12, k = i => i * T / n - PI / 2, ponto = (i, R) => [C[0] + cos(k(i)) * R, C[1] + sin(k(i)) * R];
    for (let j = 0; j < 13; j++) { x.globalAlpha = j % 3 ? .3 : .75; x.lineWidth = j % 3 ? 2 : 4; const R = 70 + j * 34 + j * j; x.beginPath(); x.moveTo(...ponto(0, R)); for (let i = 1; i <= n; i++) x.quadraticCurveTo(...ponto(i - .5, R * .8), ...ponto(i, R * (i % 2 ? .93 : 1))); x.stroke();
      if (j > 3) for (let i = 0; i < n; i++) for (const t of [.25, .5, .75]) { const a = ponto(i, R * (i % 2 ? .93 : 1)), b = ponto(i + .5, R * .8), c = ponto(i + 1, R * (i % 2 ? 1 : .93)), s = 1 - t; disco(x, s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1], t === .5 ? 5 : 3, '#fff', .9); } }
    for (let i = 0; i < n; i++) { lin(x, [C, ponto(i, 700)], i % 2 ? 2 : 6, i % 2 ? .6 : 1); if (i % 2 === 0) for (const [R, l] of [[190, 52], [250, 74], [316, 56], [380, 34]]) for (const m of [-1, 1]) { const p = ponto(i, R), q = [p[0] + cos(k(i) + m * .95) * l, p[1] + sin(k(i) + m * .95) * l]; lin(x, [p, q], 6, 1); disco(x, ...q, 6); } }
    const V = (u, v, s, a) => { for (const m of [-1, 1]) { x.globalAlpha = a; x.beginPath(); x.ellipse(u + m * s * .25, v, s * .17, s * .44, -m * .5, 0, T); x.fill(); } };
    for (let j = 0; j < 14; j++) for (let i = 0; i < 31; i++) { const u = i * 24, t = 610 + sin(u * .011 + 1) * 26, v = t + j * 19; if (!j) chapa(x, [[u - 13, v - 10], [u + 13, v - 10], [u + 13, 900], [u - 13, 900]], '#000'); V(u, v, 24, j < 2 ? 1 : (i + j) % 6 === 0 || (i - j + 60) % 6 === 0 ? .8 : .3); } // neve de tricô
    pinho(x, 38, 600, 128, .95); pinho(x, 690, 604, 140, .95);
    const N = [98, 190], U = [634, 184]; // floco arrematado
    disco(x, ...U, 76, '#000'); for (const [R, w] of [[16, 3], [30, 3], [44, 3], [66, 5]]) { x.globalAlpha = 1; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 6; i++) { const q = i * T / 6 - PI / 2, m = q - T / 12, a = [U[0] + cos(q) * R, U[1] + sin(q) * R]; i ? x.quadraticCurveTo(U[0] + cos(m) * R * .72, U[1] + sin(m) * R * .72, ...a) : x.moveTo(...a); } x.stroke(); }
    floco(x, ...U, 66, 5, 1, -PI / 2); for (let i = 0; i < 6; i++) disco(x, U[0] + cos(i * T / 6 - PI / 2) * 66, U[1] + sin(i * T / 6 - PI / 2) * 66, 7);
    disco(x, ...N, 78, '#000'); novelo(x, ...N, 62, 1);
    x.strokeStyle = '#000'; for (const [w, c] of [[12, '#000'], [5, '#fff']]) { x.strokeStyle = c; x.globalAlpha = 1; x.lineWidth = w; x.beginPath(); x.moveTo(N[0] + 58, N[1] - 22); x.bezierCurveTo(200, 185, 290, 150, 262, 118); x.bezierCurveTo(244, 98, 214, 130, 250, 142); x.bezierCurveTo(330, 160, 400, 110, 480, 138); x.bezierCurveTo(530, 156, 520, 104, 498, 116); x.bezierCurveTo(476, 134, 520, 172, U[0] - 57, U[1] - 33); x.stroke(); x.beginPath(); x.moveTo(N[0] - 40, N[1] + 52); x.bezierCurveTo(10, 320, 100, 330, 50, 400); x.bezierCurveTo(20, 440, 10, 380, 46, 392); x.bezierCurveTo(90, 410, 20, 470, 36, 480); x.stroke(); }
    x.strokeStyle = '#fff';
  },
};
