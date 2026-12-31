// Fundos exclusivos do bloco medo-a: Assombrax, Galealma, Corvorei e Teclausura.
const T = Math.PI * 2, B = '#fff', K = '#000';
const pinta = (x, a, cor = B) => { x.globalAlpha = a; x.fillStyle = cor; x.fill(); x.fillStyle = B; x.globalAlpha = 1; };
const risca = (x, l, a = 1, cor = B) => { x.globalAlpha = a; x.lineWidth = l; x.strokeStyle = cor; x.stroke(); x.strokeStyle = B; x.globalAlpha = 1; };
const poli = (x, p, fecha) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (fecha) x.closePath(); };
const bola = (x, a, b, r, s = r, g = 0) => { x.beginPath(); x.ellipse(a, b, r, s, g, 0, T); };
const em = (x, a, b, g, s, f) => { x.save(); x.translate(a, b); x.rotate(g); if (Array.isArray(s)) x.scale(...s); else x.scale(s, s); f(); x.restore(); };
const base = x => { x.lineCap = x.lineJoin = 'round'; };
// curva suave por pontos, já amostrada
const curva = (p, n = 16) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); } } o.push(p[p.length - 1]); return o; };
const lado = (p, w) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = w(i / (p.length - 1)); return [q[0] - dy / l * k, q[1] + dx / l * k]; });

// ---------- Assombrax ----------
// casa com cara: base em y=0, telhado para cima; v = lado para onde o telhado entorta
function casa(x, w, h, v, tipo) {
  const p = [[-w * .4, 0], [-w * .5, -h * .52], [w * .5, -h * .52], [w * .4, 0]];
  x.beginPath(); x.rect(-v * w * .3 - w * .08, -h * .86, w * .16, h * .3); pinta(x, 1, K); risca(x, 3.5);
  poli(x, p, 1); pinta(x, 1, K); x.save(); x.clip();
  for (let y = 6; y < h * .52; y += 8) { x.beginPath(); x.moveTo(v > 0 ? w * .5 : -w * .5, -y); x.lineTo(v * w * (.26 + .06 * (y / 8 % 2 | 0)), -y); risca(x, 2.4, .7); }
  x.restore(); poli(x, p, 1); risca(x, 4);
  for (const s of [-1, 1]) { // janelas zangadas
    poli(x, [[s * w * .09, -h * .3], [s * w * .09, -h * .38], [s * w * .35, -h * .47], [s * w * .33, -h * .3]], 1); pinta(x, 1);
    x.beginPath(); x.moveTo(s * w * .21, -h * .29); x.lineTo(s * w * .22, -h * .45); x.moveTo(s * w * .08, -h * .355); x.lineTo(s * w * .35, -h * .37); risca(x, 3, 1, K);
  }
  x.beginPath(); x.moveTo(-w * .2, 0); x.lineTo(-w * .2, -h * .1); x.quadraticCurveTo(0, -h * .32, w * .2, -h * .1); x.lineTo(w * .2, 0); x.closePath(); pinta(x, 1);
  poli(x, [[-w * .14, 0], [-w * .14, -h * .1], [-w * .07, -h * .06], [0, -h * .12], [w * .07, -h * .06], [w * .14, -h * .1], [w * .14, 0]], 1); pinta(x, 1, K);
  const t = () => { x.beginPath(); x.moveTo(-w * .7, -h * .47); x.quadraticCurveTo(-w * .22, -h * .6, v * w * .1 - w * .06, -h * .86); x.quadraticCurveTo(v * w * .14, -h * .97, v * w * .42, -h); x.quadraticCurveTo(v * w * .22, -h * .9, v * w * .1 + w * .1, -h * .8); x.quadraticCurveTo(w * .26, -h * .6, w * .7, -h * .47); x.quadraticCurveTo(0, -h * .58, -w * .7, -h * .47); x.closePath(); };
  t(); pinta(x, 1); x.save(); t(); x.clip();
  for (let i = 0; i < 6; i++) { const y = -h * (.56 + i * .07); x.beginPath(); for (let k = -6; k < 7; k++) { const a = (k + (i % 2) / 2) * w * .16; x.moveTo(a, y); x.arc(a + w * .08, y, w * .08, Math.PI, 0, true); } risca(x, 2.6, 1, K); }
  x.restore(); t(); risca(x, 3);
  if (tipo) { bola(x, 0, -h * .64, w * .1); pinta(x, 1, K); risca(x, 3); bola(x, 0, -h * .64, w * .035); pinta(x, 1); }
}
const moeda = (x, a, b, s, g) => em(x, a, b, g, 1, () => { bola(x, 3 * s / 14, 3 * s / 14, s * .72, s); pinta(x, 1, K); risca(x, 2, .8); bola(x, 0, 0, s * .72, s); pinta(x, 1); bola(x, 0, 0, s * .46, s * .68); risca(x, 2, 1, K); poli(x, [[0, -s * .38], [s * .2, 0], [0, s * .38], [-s * .2, 0]], 1); pinta(x, 1, K); });
function fantasma(x, s) { // cauda para a esquerda
  em(x, 0, 0, 0, s, () => {
    x.beginPath(); x.moveTo(8, -30); x.bezierCurveTo(44, -32, 46, 26, 10, 28); x.bezierCurveTo(-14, 30, -34, 14, -66, 30); x.bezierCurveTo(-46, 6, -26, -28, 8, -30); x.closePath(); pinta(x, 1); risca(x, 5, 1, K);
    bola(x, 8, -8, 5.5, 8); pinta(x, 1, K); bola(x, 25, -7, 5, 8); pinta(x, 1, K); bola(x, 16, 12, 6, 8); pinta(x, 1, K);
  });
}

// ---------- Corvorei ----------
function corvo(x, anel) { // curvado, virado para a direita, pés em y=0
  const c = () => { x.beginPath(); x.moveTo(-78, -70); x.lineTo(-52, -76); x.quadraticCurveTo(-12, -72, 16, -52); x.quadraticCurveTo(34, -58, 46, -42); x.quadraticCurveTo(52, -34, 50, -28); x.quadraticCurveTo(66, -20, 72, 0); x.quadraticCurveTo(54, -12, 38, -14); x.quadraticCurveTo(26, -10, 18, -18); x.quadraticCurveTo(-2, -6, -22, -20); x.quadraticCurveTo(-36, -32, -46, -46); x.lineTo(-84, -56); x.closePath(); };
  x.beginPath(); for (const a of [-14, 2]) { x.moveTo(a, -18); x.lineTo(a + 2, 0); x.moveTo(a - 8, 1); x.lineTo(a + 12, 1); } risca(x, 5);
  c(); risca(x, 9, 1, K); c(); pinta(x, 1);
  x.beginPath(); x.moveTo(12, -40); x.quadraticCurveTo(-8, -18, -34, -36); x.quadraticCurveTo(-50, -50, -70, -62); for (const [a, b] of [[-2, -44], [-16, -52], [-30, -58]]) { x.moveTo(a, b); x.quadraticCurveTo(a - 10, b + 12, a - 24, b + 12); } x.moveTo(50, -28); x.lineTo(36, -24); risca(x, 3, 1, K);
  bola(x, 37, -36, 4.6); pinta(x, 1, K);
  poli(x, [[14, -56], [12, -76], [21, -68], [28, -80], [33, -67], [43, -72], [38, -52]], 1); pinta(x, 1, K); risca(x, 3);
  if (anel) { bola(x, 72, 14, 12); risca(x, 5); poli(x, [[64, 26], [80, 26], [86, 34], [72, 48], [58, 34]], 1); pinta(x, 1); }
}
const voa = (x, a, b, s, g, al) => em(x, a, b, g, s, () => { x.beginPath(); x.moveTo(20, 2); x.quadraticCurveTo(10, -4, 5, -2); x.quadraticCurveTo(-1, -20, -22, -24); x.quadraticCurveTo(-12, -14, -10, -2); x.lineTo(-24, 3); x.lineTo(-10, 5); x.quadraticCurveTo(-10, 14, -18, 24); x.quadraticCurveTo(0, 18, 5, 5); x.closePath(); pinta(x, al); });
const carta = (x, a, b, s, g) => em(x, a, b, g, s, () => { x.beginPath(); x.rect(-34, -23, 68, 46); risca(x, 9, 1, K); pinta(x, 1, K); risca(x, 4); x.beginPath(); x.moveTo(-34, 23); x.lineTo(-6, 0); x.moveTo(34, 23); x.lineTo(6, 0); risca(x, 2.5, .7); poli(x, [[-34, -23], [34, -23], [0, 8]], 1); pinta(x, 1, K); risca(x, 3.5); bola(x, 0, 5, 9); pinta(x, 1); });

export default {
  // As casas assombradas se amontoam atrás do senhorio, de cara feia, e os fantasmas trazem o aluguel em moedas
  assombrax(x, r) {
    base(x); const cx = 360, cy = 400;
    for (let i = 0; i < 60; i++) { const a = i / 60 * T, d = i % 2 ? .008 : .018, r0 = i % 2 ? 300 : 210; poli(x, [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a - d) * 640, cy + Math.sin(a - d) * 640], [cx + Math.cos(a + d) * 640, cy + Math.sin(a + d) * 640]], 1); pinta(x, .4); }
    const s = [[188, 306, 128, 206, 1, 1, .1], [58, 372, 92, 178, 1, 0, .06], [30, 726, 96, 170, 1, 1, .08]];
    for (const [a, b, w, h, v, t, g] of s) for (const e of [1, -1]) em(x, e > 0 ? a : 720 - a, b, g * e, [e, 1], () => casa(x, w, h, v, t));
    // fantasmas inquilinos trazem o aluguel
    for (const e of [1, -1]) { em(x, e > 0 ? 88 : 632, 146, .12 * e, [e, 1], () => fantasma(x, .9)); }
    for (const [a, b, s, g] of [[84, 200, 14, .3], [636, 200, 14, -.3], [276, 140, 15, .4], [420, 140, 15, -.4], [66, 246, 12, .5], [654, 246, 12, -.5]]) moeda(x, a, b, s, g);
  },

  // A neblina é uma onda viva que se curva sobre um farol minúsculo
  galealma(x, r) {
    base(x);
    for (let i = 0; i < 46; i++) { const a = r() * 720, b = 60 + r() * 420; bola(x, a, b, 1.2 + r() * 1.8); pinta(x, .7); }
    // farol
    x.save(); x.translate(588, 248); x.scale(.64, .64);
    poli(x, [[62, 512], [-160, 440], [-160, 560]], 1); pinta(x, .3);
    poli(x, [[-10, 720], [10, 668], [34, 656], [92, 658], [122, 690], [134, 720]], 1); pinta(x, 1, K); risca(x, 4);
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(10 + i * 18, 676 + i % 2 * 8); x.lineTo(2 + i * 20, 716); risca(x, 2.5, .6); }
    poli(x, [[40, 660], [48, 534], [78, 534], [86, 660]], 1); pinta(x, 1); for (const y of [560, 598, 636]) { poli(x, [[36, y + 14], [36, y - 2], [90, y - 12], [90, y + 4]], 1); pinta(x, 1, K); }
    poli(x, [[40, 660], [48, 534], [78, 534], [86, 660]], 1); risca(x, 3.5);
    x.beginPath(); x.rect(51, 502, 24, 26); pinta(x, 1); x.beginPath(); x.moveTo(42, 531); x.lineTo(84, 531); risca(x, 6); poli(x, [[44, 502], [63, 478], [82, 502]], 1); pinta(x, 1);
    x.restore();
    // mastro naufragado
    em(x, 96, 726, -.22, .8, () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -172); risca(x, 9); x.beginPath(); x.moveTo(-34, -122); x.lineTo(36, -128); risca(x, 6); x.beginPath(); x.moveTo(-30, -118); x.lineTo(32, -122); x.quadraticCurveTo(42, -84, 30, -44); x.lineTo(18, -62); x.lineTo(8, -40); x.lineTo(-4, -64); x.lineTo(-16, -44); x.quadraticCurveTo(-20, -90, -30, -118); pinta(x, 1); for (const a of [-12, 4, 19]) { x.beginPath(); x.moveTo(a, -116); x.quadraticCurveTo(a + 8, -90, a + 2, -66); risca(x, 3, 1, K); } });
    // onda
    const c = [105, 238], p = [[800, 470], [748, 330], [684, 214], [580, 140], [440, 112], [270, 106], [150, 106]];
    for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 - .15 - i / 14 * T * .9, q = 128 - i / 14 * 58; p.push([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]); }
    const m = curva(p, 14), w = t => 66 * (1 - t) ** .8 + .5, A = lado(m, t => w(t)), Z = lado(m, t => -w(t));
    poli(x, A.concat([...Z].reverse()), 1); pinta(x, 1, K);
    // cristas de espuma do lado de fora
    for (let i = 8; i < m.length * .28; i += 9) { const a = Z[i], b = A[i], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy); em(x, a[0], a[1], Math.atan2(dy, dx), 1, () => { x.beginPath(); x.arc(0, 0, 22 - i * .03, -Math.PI / 2, Math.PI / 2); pinta(x, 1, K); risca(x, 4); x.beginPath(); x.arc(-1, 0, 11, -Math.PI / 2, Math.PI * .7); risca(x, 3, .8); }); }
    for (let i = 0; i <= 8; i++) { const k = -1 + i / 4, L = lado(m, t => k * w(t)); poli(x, L); risca(x, i == 0 || i == 8 ? 6 : i % 2 ? 2.6 : 5.4, i % 2 ? .7 : 1); }
    // cabeça do fantasma no miolo da onda
    bola(x, c[0], c[1], 58, 60); pinta(x, 1); risca(x, 6, 1, K);
    em(x, c[0] + 4, c[1], .12, 1, () => { bola(x, -20, -14, 12, 17, .35); pinta(x, 1, K); bola(x, 22, -14, 12, 17, -.35); pinta(x, 1, K); bola(x, -16, -10, 3.5); pinta(x, 1); bola(x, 20, -10, 3.5); pinta(x, 1); x.beginPath(); x.moveTo(-20, 18); x.quadraticCurveTo(0, 6, 22, 18); x.quadraticCurveTo(18, 50, 0, 50); x.quadraticCurveTo(-18, 48, -20, 18); pinta(x, 1, K); for (const a of [-10, 2, 13]) { poli(x, [[a - 5, 12], [a + 5, 12], [a, 24]], 1); pinta(x, 1); } });
    // mar de neblina embaixo
    const novelo = (a, b, q, e) => { // rolo de neblina: espiral com cauda comprida
      x.beginPath(); x.arc(a, b, q + 5, 0, T); pinta(x, 1, K);
      for (const [d, l, o] of [[0, 6, 1], [.17, 2.6, .7]]) { x.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, g = -Math.PI / 2 + e * u * T * 1.75, z = q * (1 - u * .9) * (1 - d); x[i ? 'lineTo' : 'moveTo'](a + Math.cos(g) * z, b + Math.sin(g) * z); } risca(x, l, o); }
      for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(a, b - q + k * 11); x.bezierCurveTo(a - e * q, b - q + k * 11, a - e * q * 1.5, b + q * .55 + k * 9, a - e * q * 3.2, b + q * .5 + k * 12); risca(x, k % 2 ? 2.6 : 5, k % 2 ? .7 : 1); }
    };
    x.beginPath(); x.moveTo(0, 706); x.quadraticCurveTo(180, 660, 360, 706); x.quadraticCurveTo(540, 660, 720, 706); x.lineTo(730, 910); x.lineTo(-10, 910); x.closePath(); pinta(x, 1, K); risca(x, 5);
    novelo(190, 712, 42, 1); novelo(520, 716, 38, -1); novelo(330, 772, 48, 1); novelo(640, 800, 52, -1); novelo(90, 826, 46, 1); novelo(440, 860, 44, -1);
  },

  // O anel roubado é o trono: a corte de corvos se curva em volta dele, e o correio não para
  corvorei(x, r) {
    base(x); const cx = 412, cy = 480, R = 326;
    for (let b = 0; b < 5; b++) for (let i = 0; i < 26; i++) { const a = b / 5 * T + i * .085, q = 350 + i * 13 + (r() - .5) * 34; voa(x, cx + Math.cos(a) * q, cy + Math.sin(a) * q, .5 + i * .02, a + Math.PI / 2 + (r() - .5) * .5, .5 + r() * .35); }
    // aro
    bola(x, cx, cy, R + 24); pinta(x, 1, K); risca(x, 6); bola(x, cx, cy, R - 24); risca(x, 5);
    bola(x, cx, cy, R + 12); risca(x, 2.4, .8); bola(x, cx, cy, R - 12); risca(x, 2.4, .8);
    for (let i = 0; i < 84; i++) { const a = i / 84 * T; em(x, cx + Math.cos(a) * R, cy + Math.sin(a) * R, a, 1, () => { if (i % 3 == 0) { poli(x, [[-9, 0], [0, -7], [9, 0], [0, 7]], 1); pinta(x, 1); } else { x.beginPath(); x.moveTo(-6, -4); x.lineTo(6, 4); risca(x, 2.4, .7); } }); }
    // raios internos, para o anel brilhar
    for (let i = 0; i < 72; i++) { const a = i / 72 * T; x.beginPath(); x.moveTo(cx + Math.cos(a) * 290, cy + Math.sin(a) * 290); x.lineTo(cx + Math.cos(a) * (i % 2 ? 262 : 226), cy + Math.sin(a) * (i % 2 ? 262 : 226)); risca(x, 2.4, .45); }
    // pedra lapidada
    em(x, 124, 268, -.5, 1.05, () => {
      const c = [[-46, -52], [46, -52], [74, -16], [0, 52], [-74, -16]]; poli(x, c, 1); risca(x, 14, 1, K); pinta(x, 1); risca(x, 5);
      poli(x, [[-74, -16], [-30, -16], [-46, -52]], 1); pinta(x, .55, K); poli(x, [[30, -16], [74, -16], [0, 52]], 1); pinta(x, .7, K);
      x.beginPath(); x.moveTo(-74, -16); x.lineTo(74, -16); x.moveTo(-46, -52); x.lineTo(-30, -16); x.lineTo(0, 52); x.lineTo(30, -16); x.lineTo(46, -52); x.moveTo(-30, -16); x.lineTo(0, -52); x.lineTo(30, -16); risca(x, 3.4, 1, K);
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 70, 30); x.quadraticCurveTo(s * 66, 2, s * 48, -4); risca(x, 13, 1, K); risca(x, 8); }
    });
    // corte
    em(x, 106, 208, -.24, .86, () => corvo(x, 1)); em(x, 640, 184, .2, [-.86, .86], () => corvo(x, 0)); em(x, 300, 146, 0, .7, () => corvo(x, 0));
    carta(x, 88, 420, .8, -.3); carta(x, 84, 604, .72, .35); carta(x, 640, 570, .8, -.3);
  },

  // O teclado é uma escada em espiral sem fim, e a plateia não consegue ir embora
  teclausura(x, r) {
    base(x); const cx = 360, cy = 400, g = 1.8, R0 = 285, f = .7, N = 42, rr = t => R0 * Math.pow(g, t), pt = (t, k) => { const a = t * T - Math.PI / 2, q = rr(t) * k; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; };
    const faixa = (a, b, k0, k1) => { const p = []; for (let i = 0; i <= 5; i++) p.push(pt(a + (b - a) * i / 5, k0)); for (let i = 5; i >= 0; i--) p.push(pt(a + (b - a) * i / 5, k1)); poli(x, p, 1); };
    // pauta que corre no vão da espiral
    for (let j = 0; j < 5; j++) { const p = []; for (let i = -40; i <= 130; i++) p.push(pt(i / 80, .59 + j * .022)); poli(x, p); risca(x, 2.2, .6); }
    for (let i = -8; i < 26; i++) { const t = i / 16 + .02, k = .59 + (i * 7 % 5 + 5) % 5 * .022, [a, b] = pt(t, k), s = rr(t) / 330; em(x, a, b, t * T, s, () => { bola(x, 0, 0, 9, 6.5, -.4); pinta(x, 1); x.beginPath(); x.moveTo(8, -2); x.lineTo(8, -34); if (i % 2) x.quadraticCurveTo(12, -22, 22, -18); risca(x, 3.4); }); }
    for (let i = -N; i < N * 1.7; i++) {
      const a = i / N, b = (i + 1) / N;
      faixa(a, b, 1, 1.055); pinta(x, 1, K); risca(x, 2.4, .7); // espelho do degrau
      for (let k = 1; k < 4; k++) { poli(x, [pt(a + k / 4 / N, 1), pt(a + k / 4 / N, 1.055)]); risca(x, 2, .5); }
      faixa(a + .0014, b - .0014, f, 1); pinta(x, 1);
    }
    for (let i = -N; i < N * 1.7; i++) if ([0, 1, 3, 4, 5].includes((i % 7 + 7) % 7)) { const a = (i + 1) / N; faixa(a - .0075, a + .0075, f - .005, .895); pinta(x, 1, K); faixa(a - .004, a + .0035, f + .02, .865); risca(x, 2, .75); }
    // ouvintes presos no concerto
    for (const [a, b, s, d] of [[86, 152, .95, 1], [634, 152, .95, -1], [96, 640, .95, 1]]) { em(x, a, b, 0, [s * d, s], () => { bola(x, 18, -4, 46, 48); pinta(x, 1, K); x.beginPath(); x.rect(-20, -72, 68, 40); pinta(x, 1, K); fantasma(x, 1.15); x.beginPath(); x.rect(-4, -66, 36, 30); x.rect(-14, -40, 56, 8); risca(x, 5, 1, K); pinta(x, 1); x.beginPath(); x.moveTo(-4, -46); x.lineTo(32, -46); risca(x, 4, 1, K); }); }
  },
};
