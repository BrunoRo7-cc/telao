// Fundos exclusivos do bloco duna-c: Sarcofargo, Escaravante, Faixaraó e Areiarca.
const PI = Math.PI, TAU = PI * 2;
const linha = (x, ...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
const poli = (x, p, cor) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); if (cor) { x.fillStyle = cor; x.fill(); x.fillStyle = '#fff'; } };
const bola = (x, a, b, r, cor) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (cor) { x.fillStyle = cor; x.fill(); x.fillStyle = '#fff'; } };
const brilho = (x, a, b, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const t = i * PI / 4 - PI / 2, q = i % 2 ? r * .2 : r; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.fill(); };

// ---- Sarcofargo
function fechadura(x, y, s, cor) { bola(x, 0, y, s, cor); x.fillStyle = cor; x.beginPath(); x.moveTo(-s * .45, y); x.lineTo(s * .45, y); x.lineTo(s * .8, y + s * 2.1); x.lineTo(-s * .8, y + s * 2.1); x.fill(); x.fillStyle = '#fff'; }
function porta(x, w, h, tipo) { // pé em y=0, topo em y=-h; mais larga no alto, como quem olha o poço de dentro
  const arco = (m, cor) => { const a = w / 2 - m, b = a * .8, t = -h + a * .9 + m * .3; x.beginPath(); x.moveTo(-b, -m * .5); x.lineTo(-a, t); x.bezierCurveTo(-a, t - a * 1.15, a, t - a * 1.15, a, t); x.lineTo(b, -m * .5); x.closePath(); if (cor) { x.fillStyle = cor; x.fill(); x.fillStyle = '#fff'; } };
  const e = w / 100; arco(0, '#000'); x.lineWidth = 5 * e; x.stroke(); arco(11 * e, tipo === 1 ? '#fff' : '#000'); x.lineWidth = 3 * e; x.stroke();
  x.save(); arco(11 * e); x.clip(); const t = tipo === 1 ? '#000' : '#fff'; x.strokeStyle = t; x.lineWidth = 3 * e;
  if (tipo === 0) { linha(x, 0, 0, 0, -h); for (const k of [.24, .72]) { linha(x, -w, -h * k, w, -h * k); linha(x, -w, -h * k - 9 * e, w, -h * k - 9 * e); } for (const s of [-1, 1]) for (const k of [.12, .4, .58]) { x.fillStyle = t; x.beginPath(); x.arc(s * 24 * e, -h * k, 3.5 * e, 0, TAU); x.fill(); } }
  if (tipo === 1) { linha(x, 0, 0, 0, -h); for (const s of [-1, 1]) { linha(x, s * 20 * e, 0, s * 24 * e, -h); linha(x, 0, -h * .2, s * w, -h * .2); linha(x, 0, -h * .74, s * w, -h * .74); } }
  if (tipo === 2) { for (let k = 0; k < 9; k++) linha(x, -w, -k * h / 8, w, -k * h / 8); linha(x, -20 * e, 0, -20 * e, -h); linha(x, 20 * e, 0, 20 * e, -h); }
  if (tipo === 3) { for (let k = -6; k < 9; k++) { linha(x, -w, -k * 22 * e, w, -k * 22 * e - w * .9); linha(x, w, -k * 22 * e, -w, -k * 22 * e - w * .9); } }
  x.restore(); bola(x, 0, -h * .46, 15 * e, tipo === 1 ? '#000' : '#fff'); x.save(); x.translate(0, -h * .46 - 4 * e); fechadura(x, 0, 5 * e, tipo === 1 ? '#fff' : '#000'); x.restore();
}
function teia(x, cx, cy, a0, a1, R, n) {
  const A = i => a0 + (a1 - a0) * i / n; x.beginPath(); x.moveTo(cx, cy); for (let i = 0; i <= n; i++) { const c = cx + Math.cos(A(i)) * R, s = cy + Math.sin(A(i)) * R; if (!i) x.lineTo(c, s); else { const m = (A(i) + A(i - 1)) / 2; x.quadraticCurveTo(cx + Math.cos(m) * R * .84, cy + Math.sin(m) * R * .84, c, s); } } x.closePath(); x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; x.lineWidth = 3; for (let i = 0; i <= n; i++) linha(x, cx, cy, cx + Math.cos(A(i)) * R, cy + Math.sin(A(i)) * R);
  x.lineWidth = 2; for (let k = 1; k < 7; k++) { const q = R * (k / 6) ** 1.15; x.beginPath(); x.moveTo(cx + Math.cos(a0) * q, cy + Math.sin(a0) * q); for (let i = 0; i < n; i++) { const m = (A(i) + A(i + 1)) / 2; x.quadraticCurveTo(cx + Math.cos(m) * q * .84, cy + Math.sin(m) * q * .84, cx + Math.cos(A(i + 1)) * q, cy + Math.sin(A(i + 1)) * q); } x.stroke(); }
}

// ---- Escaravante
function sol(x, a, b, R, aceso, giro) {
  const n = 12; x.save(); x.translate(a, b); x.rotate(giro);
  x.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * TAU, d = TAU / n; x.lineTo(Math.cos(t) * R * 1.1, Math.sin(t) * R * 1.1); x.quadraticCurveTo(Math.cos(t + d * .25) * R * 1.3, Math.sin(t + d * .25) * R * 1.3, Math.cos(t + d * .85) * R * 1.52, Math.sin(t + d * .85) * R * 1.52); x.quadraticCurveTo(Math.cos(t + d * .7) * R * 1.25, Math.sin(t + d * .7) * R * 1.25, Math.cos(t + d) * R * 1.1, Math.sin(t + d) * R * 1.1); } x.closePath();
  x.lineWidth = 9; x.strokeStyle = '#000'; x.stroke(); x.strokeStyle = '#fff'; x.fillStyle = aceso ? '#fff' : '#000'; x.fill(); x.lineWidth = 3; x.stroke();
  x.beginPath(); x.arc(0, 0, R, 0, TAU); x.lineWidth = 4; x.fill(); x.strokeStyle = aceso ? '#000' : '#fff'; x.stroke();
  x.beginPath(); for (let t = 0; t < 3.6 * PI; t += .2) { const q = R * .82 * (1 - t / (3.9 * PI)); x.lineTo(Math.cos(t) * q, Math.sin(t) * q); } x.lineWidth = R * .1; x.stroke(); x.restore(); x.strokeStyle = x.fillStyle = '#fff';
}

// ---- Areiarca
function camelo(x, a, b, s, giro, carga) { // silhueta preta, pés em (a, b), andando para a direita
  x.save(); x.translate(a, b); x.rotate(giro); x.scale(s, s); x.fillStyle = x.strokeStyle = '#000';
  x.beginPath(); x.moveTo(-23, -26); x.bezierCurveTo(-22, -38, -12, -38, -8, -37); x.bezierCurveTo(-4, -54, 6, -54, 9, -37); x.bezierCurveTo(18, -36, 21, -34, 25, -44); x.lineTo(29, -57); x.bezierCurveTo(31, -63, 38, -62, 45, -57); x.lineTo(44, -52); x.lineTo(35, -51); x.bezierCurveTo(34, -36, 30, -24, 19, -22); x.bezierCurveTo(6, -17, -10, -18, -23, -26); x.fill();
  x.lineWidth = 5; linha(x, -19, -25, -23, -13, -19, 0); linha(x, -14, -24, -11, -12, -13, 0); linha(x, 14, -24, 11, -12, 7, 0); linha(x, 18, -24, 21, -12, 21, 0); x.lineWidth = 2.5; linha(x, -23, -28, -28, -17);
  if (carga) { x.beginPath(); x.moveTo(-7, -46); x.lineTo(-3, -72); x.quadraticCurveTo(0, -84, 5, -72); x.lineTo(11, -46); x.fill(); bola(x, 1, -78, 5.5, '#000'); }
  else { x.fillStyle = '#000'; x.fillRect(-12, -50, 24, 17); }
  x.restore(); x.fillStyle = x.strokeStyle = '#fff';
}

export default {
  // poço de cem portas trancadas em volta dele, com teias de quem nunca recebeu visita
  sarcofargo(x, r) {
    const cx = 370, cy = 440, aneis = [[258, 122, 116, 14, 1], [404, 160, 172, 14, 1], [592, 170, 240, 14, .8]];
    for (const [R, h, w, n, al] of aneis) {
      x.globalAlpha = al * .75; x.lineWidth = 4; bola(x, cx, cy, R - 6); x.stroke(); x.lineWidth = 2; bola(x, cx, cy, R - 14); x.stroke();
      for (let i = 0; i < n * 4; i++) { const t = i / (n * 4) * TAU; linha(x, cx + Math.cos(t) * (R - 14), cy + Math.sin(t) * (R - 14), cx + Math.cos(t) * (R - 6), cy + Math.sin(t) * (R - 6)); }
      for (let i = 0; i < n; i++) { const t = (i + .5) / n * TAU, c = Math.cos(t), s = Math.sin(t); for (let k = 0; k < 5; k++) { const q = R + h * (k + .5) / 5, d = .028; x.lineWidth = 2; x.globalAlpha = al * .5; x.beginPath(); x.arc(cx, cy, q, t - d, t + d); x.stroke(); } }
      for (let i = 0; i < n; i++) { const t = i / n * TAU; x.save(); x.globalAlpha = al; x.translate(cx + Math.cos(t) * R, cy + Math.sin(t) * R); x.rotate(t + PI / 2); porta(x, w * .9, h, (i * 3 + (R > 300 ? 2 : 0) + (R > 500 ? 1 : 0)) % 4); x.restore(); }
    }
    x.globalAlpha = 1; teia(x, 712, 92, PI * .5, PI, 135, 4);
    x.lineWidth = 2; linha(x, 612, 170, 612, 196); bola(x, 612, 203, 7, '#fff'); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) linha(x, 612, 203, 612 + s * (12 + k), 194 + k * 6, 612 + s * (17 - k), 203 + k * 8);
  },

  // o caminho do sol no céu, hora por hora: à esquerda ainda é noite, à direita ele já acendeu o dia
  escaravante(x, r) {
    const cx = 360, cy = 440, A = 326, B = 340, P = (t, d = 0) => [cx + Math.cos(t) * (A + d), cy - Math.sin(t) * (B + d)];
    x.save(); x.beginPath(); x.rect(cx, 0, 400, 900); x.clip(); for (let i = 0; i < 26; i++) { const t = -PI / 2 + i / 26 * PI, d = PI / 26 * (i % 2 ? .2 : .52); x.globalAlpha = i % 2 ? .55 : .9; x.beginPath(); x.moveTo(...P(t, 50)); x.lineTo(...P(t + d, 50)); x.lineTo(...P(t + d * 1.1, 520)); x.lineTo(...P(t, 520)); x.fill(); } x.restore();
    x.save(); x.beginPath(); x.rect(0, 0, cx, 900); x.clip(); x.lineWidth = 2; for (let k = 0; k < 14; k++) { x.globalAlpha = .5; x.beginPath(); x.ellipse(cx, cy, A + 52 + k * 17, B + 52 + k * 17, 0, PI, PI * 1.5); x.setLineDash([60 + r() * 120, 16 + r() * 30]); x.stroke(); } x.setLineDash([]); x.globalAlpha = 1;
    for (const [a, b, q] of [[92, 108, 12], [26, 226, 13], [84, 200, 8], [205, 104, 10], [24, 350, 11]]) { bola(x, a, b, q * 1.3, '#000'); brilho(x, a, b, q); }
    bola(x, 64, 156, 48, '#000'); x.beginPath(); x.arc(64, 156, 37, -1.1, 1.7, true); x.bezierCurveTo(37, 178, 38, 134, 80.8, 123); x.fill(); x.restore();
    for (const [d, l] of [[-34, 5], [34, 5], [-24, 2], [24, 2]]) { x.lineWidth = l; x.beginPath(); x.ellipse(cx, cy, A + d, B + d, 0, 0, TAU); x.stroke(); }
    x.lineWidth = 3; for (let i = 0; i < 120; i++) { const t = i / 120 * TAU; linha(x, ...P(t, i % 5 ? 26 : 14), ...P(t, 34)); linha(x, ...P(t, i % 5 ? -26 : -14), ...P(t, -34)); }
    for (const [g, on] of [[180, 0], [153, 0], [127, 0], [53, 1], [27, 1], [0, 1]]) { const t = g * PI / 180; sol(x, ...P(t, 8), 38, on, -t); }
    // dunas com o sulco da bola
    for (const [y0, amp, fase] of [[585, 16, 0], [635, 22, 2]]) { const Y = a => y0 + Math.sin(a / 95 + fase) * amp; x.beginPath(); x.moveTo(-10, 910); for (let a = -10; a <= 730; a += 10) x.lineTo(a, Y(a)); x.lineTo(730, 910); x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { x.lineWidth = k ? 2 : 5; x.globalAlpha = 1 - k * .15; x.beginPath(); for (let a = -10; a <= 730; a += 10) x.lineTo(a, Y(a + k * 14) + k * 10); x.stroke(); } x.globalAlpha = 1; }
  },

  // a obra: a pirâmide sobe à direita, o guindaste traz a ponta à esquerda, e outra pirâmide já tapou a vista
  faixarao(x, r) {
    const ponta = [112, 0];
    x.save(); for (let i = 0; i < 40; i++) { const t = i / 40 * TAU, g = i % 2 ? 150 : t > .2 && t < 3 ? 330 : 700; x.globalAlpha = i % 2 ? .35 : .5; x.lineWidth = i % 2 ? 3 : 5; linha(x, ponta[0] + Math.cos(t) * 72, 165 + Math.sin(t) * 72, ponta[0] + Math.cos(t) * g, 165 + Math.sin(t) * g); } x.restore();
    const piramide = (ax, ay, base, m1, m2, q, al, passo) => { // aresta deslocada para a direita: face clara e face em hachura
      const H = base - ay; poli(x, [ax, ay, ax - H * m1, base, ax + H * m2, base], '#000'); x.globalAlpha = al; x.lineWidth = 4; x.stroke(); linha(x, ax, ay, ax + H * q, base);
      x.save(); poli(x, [ax, ay, ax + H * q, base, ax + H * m2, base]); x.clip(); x.lineWidth = 3; for (let y = ay; y < base; y += passo / 3) linha(x, ax, y, ax + H * m2, y); x.restore();
      x.save(); poli(x, [ax, ay, ax - H * m1, base, ax + H * q, base]); x.clip(); x.lineWidth = 2; for (let y = ay + passo, k = 0; y < base; y += passo, k++) { linha(x, ax - H, y, ax + H, y); for (let a = ax - H - (k % 2) * passo * .9; a < ax + H; a += passo * 1.8) linha(x, a, y, a, y + passo); } x.restore(); x.globalAlpha = 1; };
    piramide(392, 100, 640, .8, .8, .25, .6, 22); piramide(250, 330, 640, .9, .8, .2, .6, 20);
    // a grande, em degraus, ainda sem ponta
    const L = 27, topo = 196, eixo = 668; for (let k = 18; k >= 0; k--) { const y = topo + k * L, e = 40 + k * 17, d = 26 + k * 17, q = eixo + k * 3; x.lineWidth = 4; poli(x, [eixo - e, y, q, y + 5, q, y + L + 5, eixo - e, y + L], '#000'); x.stroke(); poli(x, [q, y + 5, eixo + d, y, eixo + d, y + L, q, y + L + 5], '#fff'); x.lineWidth = 3; for (let a = eixo - e + (k % 2 ? 22 : 40); a < q - 8; a += 38) linha(x, a, y + 1, a, y + L); x.strokeStyle = '#000'; for (let a = q + 14; a < eixo + d; a += 30) linha(x, a, y + 4, a, y + L); x.lineWidth = 5; linha(x, q, y + L + 5, eixo + d, y + L); x.strokeStyle = '#fff'; }
    // bloco solto, andaime e bandeirola no alto da obra
    x.lineWidth = 4; for (const a of [634, 690]) linha(x, a, topo, a, 118); for (const y of [122, 158]) linha(x, 622, y, 704, y); x.lineWidth = 3; linha(x, 634, 194, 690, 160); linha(x, 690, 194, 634, 160); linha(x, 634, 156, 690, 124); linha(x, 690, 156, 634, 124);
    poli(x, [600, 168, 626, 168, 626, 192, 600, 192], '#fff');
    // guindaste: mastro em treliça, lança e a ponta dourada pendurada
    poli(x, [16, 96, 44, 96, 44, 720, 16, 720], '#000'); x.lineWidth = 5; linha(x, 20, 100, 20, 720); linha(x, 42, 100, 42, 720); x.lineWidth = 3; for (let y = 100, k = 0; y < 700; y += 30, k++) { linha(x, 20, y, 42, y); linha(x, k % 2 ? 20 : 42, y, k % 2 ? 42 : 20, y + 30); }
    x.lineWidth = 5; linha(x, 0, 100, 176, 100); linha(x, 42, 118, 176, 100); x.lineWidth = 3; for (let a = 54; a < 160; a += 20) linha(x, a, 100, a + 10, 117 - (a - 42) * .13);
    const [px, py] = [112, 130]; x.lineWidth = 14; x.strokeStyle = '#000'; poli(x, [px, py, px - 60, py + 68, px + 14, py + 82, px + 56, py + 64], '#000'); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 4; linha(x, px, 104, px, py);
    poli(x, [px, py, px - 60, py + 68, px + 14, py + 82], '#fff'); poli(x, [px, py, px + 14, py + 82, px + 56, py + 64], '#000'); x.stroke(); x.lineWidth = 2.5; for (let k = 1; k < 7; k++) linha(x, px + k * 2, py + k * 11.7, px + k * 8, py + k * 9.1);
    x.strokeStyle = '#000'; for (const k of [.4, .7]) linha(x, px - 60 * k, py + 68 * k, px + 14 * k, py + 82 * k); x.strokeStyle = '#fff';
  },

  // a caravana atravessa a lua sem saber que a duna é o lombo dele
  areiarca(x, r) {
    for (let i = 0; i < 46; i++) { const a = r() * 720, b = 100 + r() * 330; x.globalAlpha = .5 + r() * .5; if (i % 7) bola(x, a, b, 1.5 + r() * 1.8, '#fff'); else brilho(x, a, b, 7 + r() * 7); } x.globalAlpha = 1;
    bola(x, 178, 176, 150, '#000'); x.lineWidth = 3; x.stroke(); bola(x, 178, 176, 134, '#fff');
    x.strokeStyle = '#000'; x.lineWidth = 3; for (const [a, b, q] of [[110, 112, 13], [258, 130, 17], [232, 92, 8]]) { x.beginPath(); x.arc(a, b, q, .4, 4); x.stroke(); } x.strokeStyle = '#fff';
    // lombo: arcos de um corpo só, em anéis, que somem e voltam da areia
    const corpo = (ax, base, W, H, G, n, al) => { // meia elipse externa, espessura G
      const E = (t, d) => [ax - Math.cos(t) * (W + d), base - Math.sin(t) * (H + d)];
      x.beginPath(); x.ellipse(ax, base, W, H, 0, PI, TAU); x.ellipse(ax, base, W - G, H - G, 0, TAU, PI, true); x.closePath(); x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; x.globalAlpha = al; x.lineWidth = 6; x.stroke();
      for (let i = 0; i < n; i++) { const t = (i + .5) / n * PI, d = PI / n; x.lineWidth = 4; x.beginPath(); x.moveTo(...E(t, 0)); x.quadraticCurveTo(...E(t + d * .55, -G / 2), ...E(t, -G)); x.stroke();
        x.lineWidth = 2.5; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(...E(t + d * k * .13, -G * (.45 + k * .05))); x.quadraticCurveTo(...E(t + d * (.42 + k * .1), -G * .78), ...E(t + d * k * .13, -G)); x.stroke(); }
        const [a, b] = E(t + d * .72, -G * .26); x.beginPath(); x.ellipse(a, b, G * .1, G * .065, -(t - PI / 2), 0, TAU); x.fill(); }
      x.globalAlpha = 1; };
    corpo(560, 640, 215, 520, 90, 21, .8); corpo(150, 640, 300, 415, 120, 17, 1);
    const S = a => 640 - 415 * Math.sqrt(1 - ((a - 150) / 300) ** 2), G = a => Math.atan((S(a + 4) - S(a - 4)) / 8);
    for (const [a, s, c] of [[72, .95, 0], [150, 1.05, 1], [228, .95, 0]]) camelo(x, a, S(a) - 2, s, G(a), c);
    for (const [y0, amp, f] of [[560, 18, 1], [620, 22, 3]]) { const Y = a => y0 + Math.sin(a / 80 + f) * amp; x.beginPath(); x.moveTo(-10, 910); for (let a = -10; a <= 730; a += 10) x.lineTo(a, Y(a)); x.lineTo(730, 910); x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { x.lineWidth = k ? 2 : 5; x.beginPath(); for (let a = -10; a <= 730; a += 10) x.lineTo(a, Y(a + k * 12) + k * 11); x.stroke(); } }
  },
};
