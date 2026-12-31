// Fundos exclusivos do bloco gema-d: Geodonte, Caracastelo, Ambarainha e Bodesafio. Branco = luz, preto = nada.
const { PI, sin, cos, exp, min, max, hypot } = Math, V = PI * 2;
const poli = (x, p, fecha = true) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (fecha) x.closePath(); };
// preenche de preto (tapa o que está atrás), clareia com f e contorna com a
const peca = (x, a = 1, l = 3, f = 0) => { x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; if (f) { x.globalAlpha = f; x.fill(); } if (l) { x.globalAlpha = a; x.lineWidth = l; x.stroke(); } x.globalAlpha = 1; };
const risca = (x, a, l) => { x.globalAlpha = a; x.lineWidth = l; x.stroke(); x.globalAlpha = 1; };
const cheia = (x, a = 1, cor = '#fff') => { x.globalAlpha = a; x.fillStyle = cor; x.fill(); x.fillStyle = '#fff'; x.globalAlpha = 1; };
const bola = (x, a, b, r, s = r, g = 0) => { x.beginPath(); x.ellipse(a, b, r, s, g, 0, V); };
const em = (x, a, b, g, e, f) => { x.save(); x.translate(a, b); x.rotate(g); x.scale(e, e); f(); x.restore(); };
const brilho = (x, a, b, r, f = 1) => { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .16 : r, t = i * PI / 4; x[i ? 'lineTo' : 'moveTo'](a + sin(t) * q, b - cos(t) * q); } x.closePath(); cheia(x, f); };

// ---------- Geodonte
const cristal = (x, w, l, a = 1, n = 0) => { const h = w / 2, o = l - w * .95; // nasce em 0,0 e cresce para +y
  poli(x, [[-h * .8, -12], [h * .8, -12], [h, o + w * .12], [w * .08, l], [-h, o - w * .1]]); peca(x, a, 3.5);
  poli(x, [[-h * .8, -12], [-w * .16, -12], [-w * .2, o + w * .16], [w * .08, l], [-h, o - w * .1]]); cheia(x, a * .9);
  x.beginPath(); x.moveTo(-w * .2, o + w * .16); x.lineTo(h, o + w * .12); risca(x, a, 2.5);
  if (n) { x.beginPath(); for (let y = 2; y < o; y += 8) { x.moveTo(h * .93, y); x.lineTo(h * .93 - w * .3 * (1 - y / l), y + 5); } risca(x, a * .7, 2); } };
const dancarino = (x, d) => { const gema = () => poli(x, [[0, -46], [19, -20], [14, 26], [-14, 26], [-19, -20]]); gema(); x.strokeStyle = '#000'; x.lineWidth = 20; x.stroke(); x.beginPath(); x.moveTo(-9, 24); x.lineTo(-14, 40); x.lineTo(-24, 50 - d * 8); x.moveTo(9, 24); x.lineTo(17, 37); x.lineTo(13, 52); x.moveTo(-15, -2); x.quadraticCurveTo(-36, -4, -33, -34); x.moveTo(15, -2); x.quadraticCurveTo(38, 4 - d * 10, 40, -30 + d * 26); x.lineWidth = 18; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.stroke();
  gema(); peca(x, 1, 3.5, 1); x.strokeStyle = '#000'; x.beginPath(); x.moveTo(-19, -20); x.lineTo(-3, -14); x.lineTo(19, -20); x.moveTo(-3, -14); x.lineTo(0, -46); risca(x, 1, 2.5); x.beginPath(); x.arc(0, 6, 7, .2, PI - .2); risca(x, 1, 3); x.strokeStyle = '#fff'; bola(x, -7, -2, 3); cheia(x, 1, '#000'); bola(x, 7, -2, 3); cheia(x, 1, '#000'); };

// ---------- Caracastelo
const torre = (x, w, h, t) => { const m = w / 2; // base em 0,0 e sobe para -y
  poli(x, [[-m, 14], [-m, -h], [m, -h], [m, 14]]); peca(x, 1, 3.5); x.beginPath(); for (let y = 0, k = 0; y > -h + 6; y -= 11, k++) { x.moveTo(-m, y); x.lineTo(m, y); for (let q = -m + (k % 2 ? 7 : 14); q < m; q += 14) { x.moveTo(q, y); x.lineTo(q, max(y - 11, -h)); } } risca(x, .55, 1.8);
  poli(x, [[m * .35, 10], [m * .35, -h], [m, -h], [m, 10]]); cheia(x, .28);
  x.beginPath(); x.moveTo(-m * .36, -h * .28); x.lineTo(-m * .36, -h * .58); x.arc(0, -h * .58, m * .36, PI, 0); x.lineTo(m * .36, -h * .28); x.closePath(); peca(x, 1, 3, 1);
  const g = m + 6; poli(x, [[-g, -h], [-g, -h - 14], [g, -h - 14], [g, -h]]); peca(x, 1, 3); for (let i = 0; i < 4; i++) { x.beginPath(); x.rect(-g + i * (g * 2 - 7) / 3, -h - 22, 7, 14); cheia(x); }
  const b = -h - 20; poli(x, [[-m - 1, b], [0, b - t], [m + 1, b]]); peca(x, 1, 3.5); poli(x, [[-m - 1, b], [0, b - t], [-m * .25, b]]); cheia(x, .95); x.beginPath(); for (let i = 1; i < 5; i++) { const q = i / 5; x.moveTo(m * q * .1, b - t * (1 - q)); x.lineTo(m * q, b - t * (1 - q)); } risca(x, .8, 2.5);
  x.beginPath(); x.moveTo(0, b - t); x.lineTo(0, b - t - 20); x.stroke(); poli(x, [[0, b - t - 20], [18, b - t - 14], [0, b - t - 8]]); cheia(x); };

// ---------- Ambarainha
const hexa = (x, r) => { x.beginPath(); for (let i = 0; i < 6; i++) x[i ? 'lineTo' : 'moveTo'](cos(i * PI / 3) * r, sin(i * PI / 3) * r); x.closePath(); };
const amonite = x => { const f = t => 62 * exp(-t * .17), p = (t, k = 1) => [cos(t) * f(t) * k, sin(t) * f(t) * k]; x.beginPath(); for (let t = 0; t < 19; t += .12) { const [a, b] = p(t); x[t ? 'lineTo' : 'moveTo'](a, b); } risca(x, 1, 4.5); x.beginPath(); for (let t = 0; t < 13; t += .24) { const [a, b] = p(t), [c, d] = p(t + .22, .36 + .03), k = .4; x.moveTo(a, b); x.quadraticCurveTo(cos(t + .02) * f(t) * .7, sin(t + .02) * f(t) * .7, cos(t + .2) * f(t) * k, sin(t + .2) * f(t) * k); } risca(x, .95, 3); };
const trilobita = x => { bola(x, 0, 6, 38, 56); peca(x, 1, 4); x.beginPath(); x.moveTo(-41, -14); x.bezierCurveTo(-42, -66, 42, -66, 41, -14); x.quadraticCurveTo(0, -30, -41, -14); peca(x, 1, 3, 1); bola(x, -20, -32, 7, 5, -.5); cheia(x, 1, '#000'); bola(x, 20, -32, 7, 5, .5); cheia(x, 1, '#000');
  for (let i = 0; i < 8; i++) { const y = -10 + i * 8.5, w = 37 * Math.sqrt(max(.05, 1 - ((y - 4) / 58) ** 2)); x.beginPath(); x.moveTo(-10, y); x.quadraticCurveTo(0, y - 5, 10, y); x.moveTo(-14, y); x.quadraticCurveTo(-w * .7, y, -w - 5, y + 9); x.moveTo(14, y); x.quadraticCurveTo(w * .7, y, w + 5, y + 9); risca(x, 1, 4.2); } };
const libelula = x => { for (const s of [-1, 1]) for (const [g, l, w] of [[-.28, 66, 11], [.3, 58, 12]]) { x.save(); x.scale(s, 1); x.translate(3, -14); x.rotate(g); bola(x, l / 2 + 3, 0, l / 2, w); peca(x, 1, 3); x.beginPath(); x.moveTo(4, 0); x.lineTo(l, -2); for (let q = 12; q < l - 4; q += 8) { x.moveTo(q, -w * .8); x.lineTo(q + 4, w * .8); } risca(x, .85, 1.8); x.restore(); }
  bola(x, 0, -12, 8, 14); cheia(x); bola(x, -6, -31, 7); cheia(x); bola(x, 6, -31, 7); cheia(x); for (let i = 0; i < 7; i++) { bola(x, 0, 6 + i * 9, 4.5 - i * .3, 4); cheia(x); } };
const feto = x => { x.beginPath(); x.moveTo(-4, 66); x.quadraticCurveTo(-12, 0, 8, -58); x.stroke(); for (let i = 0; i < 13; i++) { const t = i / 13, y = 48 - t * 104, b = -9 + t * t * 16, l = 40 * (1 - t) + 6; for (const s of [-1, 1]) { x.save(); x.translate(b, y); x.scale(s, 1); x.rotate(-.5); bola(x, l / 2, 0, l / 2, 3.6); cheia(x); x.restore(); } } };
const pegada = x => { for (const [g, l] of [[-.62, 50], [0, 62], [.62, 50]]) { x.save(); x.translate(0, 22); x.rotate(g); x.beginPath(); x.moveTo(-9, 0); x.quadraticCurveTo(-15, -l * .6, 0, -l - 16); x.quadraticCurveTo(15, -l * .6, 9, 0); x.closePath(); cheia(x); x.restore(); } x.beginPath(); x.moveTo(-18, 14); x.quadraticCurveTo(0, 56, 18, 14); x.closePath(); cheia(x); };
// a rainha em cada era: muda o acessório, nunca o penteado
const retrato = (x, era) => { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 15, -14); x.quadraticCurveTo(s * 34, -46, s * 50, -26); risca(x, 1, 4.5); bola(x, s * 51, -22, 6.5, 8); cheia(x); }
  x.beginPath(); x.moveTo(-42, 76); x.quadraticCurveTo(-36, 44, 0, 42); x.quadraticCurveTo(36, 44, 42, 76); x.closePath(); peca(x, 1, 3.5); x.beginPath(); for (let i = -3; i < 4; i++) { x.moveTo(i * 5, 46); x.lineTo(i * 11, 74); } risca(x, .7, 2.5);
  x.beginPath(); x.moveTo(-31, 0); x.bezierCurveTo(-36, 34, -14, 50, 0, 52); x.bezierCurveTo(14, 50, 36, 34, 31, 0); x.closePath(); peca(x, 1, 3.5, 1);
  [[33, -2, 9], [31, -16, 9], [27, -30, 9], [21, -43, 8.5], [14, -55, 8], [7, -65, 6]].forEach(([w, y, h]) => { bola(x, 0, y, w, h); peca(x, 1, 3.5); x.beginPath(); x.ellipse(0, y, w * .78, h * .45, 0, .5, 2.6); risca(x, .9, 2.5); });
  x.strokeStyle = '#000'; if (era === 2) { x.beginPath(); x.rect(-30, 13, 26, 13); cheia(x, 1, '#000'); x.beginPath(); x.rect(4, 13, 26, 13); cheia(x, 1, '#000'); x.beginPath(); x.moveTo(-32, 15); x.lineTo(32, 15); risca(x, 1, 4); } else for (const s of [-1, 1]) { x.save(); x.translate(s * 14, 20); x.rotate(s * -.3); bola(x, 0, 0, 10, 6); cheia(x, 1, '#000'); x.restore(); bola(x, s * 13, 20, 2.6); cheia(x); x.beginPath(); x.moveTo(s * 4, 13); x.lineTo(s * 26, 7); risca(x, 1, 3.5); }
  x.beginPath(); x.moveTo(-9, 38); x.quadraticCurveTo(2, 45, 11, 35); risca(x, 1, 3.5); x.strokeStyle = '#fff';
  if (era === 0) em(x, 0, -38, -.35, 1, () => { x.beginPath(); x.moveTo(-34, 0); x.lineTo(34, 0); risca(x, 1, 8); for (const [a, b] of [[-36, -5], [-36, 5], [36, -5], [36, 5]]) { bola(x, a, b, 6.5); cheia(x); } });
  if (era === 1) for (let i = -5; i < 6; i++) { bola(x, i * 8.4, 57 - Math.abs(i) * 1.6, 5.4, 11, i * -.16); peca(x, 1, 2.8); } };

// ---------- Bodesafio
const nuvem = (x, g, a = 1) => { x.globalAlpha = a; x.lineWidth = 9; for (const [p, q, r] of g) { bola(x, p, q, r); x.stroke(); } x.globalAlpha = 1; for (const [p, q, r] of g) { bola(x, p, q, r); cheia(x, 1, '#000'); }
  for (const [p, q, r, s = 1, sem] of g) if (!sem) { x.beginPath(); for (let t = 0; t < 8.6; t += .2) { const k = r * .84 * exp(-t * .2); x[t ? 'lineTo' : 'moveTo'](p + s * cos(t - 2.6) * k, q + sin(t - 2.6) * k); } risca(x, a * .9, 3.5); } };
const medrosa = (x, dx, dy) => { for (const s of [-1, 1]) { bola(x, s * 21, 0, 17, 20); peca(x, 1, 4, 1); bola(x, s * 21 + dx, dy, 7, 8.5); cheia(x, 1, '#000'); x.beginPath(); x.moveTo(s * 9, -33); x.quadraticCurveTo(s * 24, -34, s * 38, -22); risca(x, 1, 5); } x.beginPath(); x.moveTo(-20, 38); for (let i = 0; i < 5; i++) x.quadraticCurveTo(-16 + i * 8, i % 2 ? 46 : 28, -12 + i * 8, 37); risca(x, 1, 5); };
const gota = (x, a, b, r) => { x.beginPath(); x.moveTo(a, b - r * 2); x.quadraticCurveTo(a + r * 1.3, b, a, b + r); x.quadraticCurveTo(a - r * 1.3, b, a, b - r * 2); cheia(x); };
const pico = (x, a, b, w, h, f = 1) => { poli(x, [[a - w, b + h], [a, b], [a + w, b + h]]); peca(x, f, 3.5); poli(x, [[a, b], [a - w, b + h], [a - w * .3, b + h], [a - w * .1, b + h * .4]]); cheia(x, f * .85); x.beginPath(); x.moveTo(a, b); x.lineTo(a + w * .25, b + h * .45); x.lineTo(a + w * .1, b + h); for (let i = 3; i < 12; i++) { const q = i / 12; x.moveTo(a + w * q, b + h * q); x.lineTo(a + w * q * .55, b + h * q + 6); } risca(x, f * .7, 2.2); };

export default {
  // dentro do geodo: anéis de ágata, cristais apontando para o meio, globo de luz e cristais dançando
  geodonte(x, r) {
    const cx = 360, cy = 432, B = (t, k) => { const o = 1 + .018 * sin(t * 5 + 1) + .014 * sin(t * 9) + .008 * sin(t * 17 + 2); return [cx + cos(t) * (358 * o - k), cy + sin(t) * (338 * o - k)]; };
    const anel = k => { x.beginPath(); for (let i = 0; i < 180; i++) { const [a, b] = B(i / 180 * V, k); x[i ? 'lineTo' : 'moveTo'](a, b); } x.closePath(); };
    x.beginPath(); for (let i = 0; i < 150; i++) { const t = i / 150 * V, [a, b] = B(t, -14), l = 30 + r() * 90; x.moveTo(a, b); x.lineTo(a + cos(t) * l, b + sin(t) * l); } risca(x, .5, 3);
    anel(0); peca(x, 1, 7); anel(11); risca(x, .5, 3); anel(24); risca(x, .95, 10); anel(36); risca(x, .6, 2.5); anel(43); risca(x, .8, 4);
    const gx = 262, gy = 172, R = 60; x.save(); anel(48); x.clip();
    for (let i = 0; i < 16; i++) { const t = i / 16 * V + .12, l = .055 + (i % 3) * .022; poli(x, [[gx, gy], [gx + cos(t - l) * 900, gy + sin(t - l) * 900], [gx + cos(t + l) * 900, gy + sin(t + l) * 900]]); cheia(x, i % 2 ? .3 : .5); }
    x.restore();
    for (const [n, a, l0, w0] of [[38, .5, 66, 24], [27, 1, 50, 36]]) for (let i = 0; i < n; i++) { const t = (i + .5 + (r() - .5) * .4) / n * V, [a1, b1] = B(t, 44), topo = sin(t) < -.55; const l = (l0 + (i % 3 ? 14 : 62) + r() * 24) * (topo ? .6 : 1), w = w0 * (i % 3 ? .8 : 1.2) + r() * 6; if (a === 1 && a1 > 455 && b1 < 260) continue; x.save(); x.translate(a1, b1); x.rotate(t + PI / 2 + (r() - .5) * .5); cristal(x, w, l, a, a === 1); x.restore(); }
    x.beginPath(); x.moveTo(gx, 60); x.lineTo(gx, gy - R); risca(x, 1, 5); bola(x, gx, gy, R + 10); cheia(x, 1, '#000'); x.beginPath(); x.rect(gx - 13, gy - R - 12, 26, 14); cheia(x);
    x.save(); bola(x, gx, gy, R); x.clip(); for (let j = 0; j < 9; j++) { const v0 = -PI / 2 + j * PI / 9, v1 = v0 + PI / 9; for (let i = 0; i < 10; i++) { const u0 = -PI / 2 + i * PI / 10, u1 = u0 + PI / 10, q = (u, v) => [gx + sin(u) * cos(v) * R, gy + sin(v) * R]; poli(x, [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)]); const luz = hypot(i - 3, j - 2.5); cheia(x, luz < 1.6 ? 1 : (i * 7 + j * 5) % 4 === 0 ? .95 : .22 + ((i + j) % 2) * .3); x.strokeStyle = '#000'; risca(x, 1, 2.5); x.strokeStyle = '#fff'; } } x.restore(); bola(x, gx, gy, R); risca(x, 1, 4); brilho(x, gx - 26, gy - 28, 34);
    // palco: um cristal deitado que sai da parede direita
    em(x, 536, 206, -.1, 1.12, () => dancarino(x, 0)); em(x, 634, 217, .12, 1.12, () => dancarino(x, 1)); em(x, 726, 292, PI / 2 + .1, 1, () => cristal(x, 40, 232, 1, 1));
    for (let i = 0; i < 26; i++) { const a = 60 + r() * 600, b = 120 + r() * 480; em(x, a, b, r() * 3, 1, () => { x.beginPath(); x.rect(-7, -4, 14, 8); cheia(x); }); }
  },

  // a concha é a cidade: muralha em espiral, torres para fora, noite muda em volta
  caracastelo(x, r) {
    const cx = 372, cy = 478, k = .063, ini = PI * .42, f = p => 352 * exp(-k * p), P = (p, d = 0) => { const q = f(p) + d, t = ini + p; return [cx + cos(t) * q, cy + sin(t) * q]; }, fim = V * 3.4;
    for (let i = 0; i < 9; i++) { const R = 395 + i * 27; for (let t = r(); t < V;) { const l = .15 + r() * .5; x.beginPath(); x.arc(cx, cy, R, t, t + l); risca(x, .34, 2.2); const e = t + l; if (r() < .6) { bola(x, cx + cos(e) * R, cy + sin(e) * R, 3.4); cheia(x, .9); } t = e + .12 + r() * .3; } }
    x.beginPath(); for (let p = 0; p < V; p += .03) { const [a, b] = P(p); x[p ? 'lineTo' : 'moveTo'](a, b); } x.closePath(); cheia(x, 1, '#000');
    for (const [g, w, h, t] of [[172, 44, 40, 62], [197, 34, 20, 46], [219, 54, 52, 78], [242, 36, 24, 50], [299, 40, 26, 52], [321, 56, 50, 80], [343, 36, 22, 48], [363, 46, 34, 60]]) { const p = g * PI / 180 - ini, [a, b] = P(p); em(x, a, b, ini + p + PI / 2, 1.12, () => torre(x, w, h, t)); }
    for (let p = .1; p < V * .96; p += 15 / f(p) * 2) { const [a, b] = P(p); em(x, a, b, ini + p + PI / 2, 1, () => { x.beginPath(); x.rect(-8, -17, 16, 20); peca(x, 1, 3, .9); }); }
    const N = 6; for (let j = 0; j <= N; j++) { x.beginPath(); for (let p = 0; p < (j ? fim - V : fim); p += .05) { const q = f(p) + (f(p + V) - f(p)) * j / N, t = ini + p; x[p ? 'lineTo' : 'moveTo'](cx + cos(t) * q, cy + sin(t) * q); } risca(x, j % N ? .6 : 1, j % N ? 2 : 7); }
    x.beginPath(); for (let j = 0; j < N; j++) for (let p = (j % 2) * .06; p < V * 1.6; p += 30 / f(p)) { const g = f(p + V) - f(p), t = ini + p, a = f(p) + g * j / N, b = f(p) + g * (j + 1) / N; x.moveTo(cx + cos(t) * a, cy + sin(t) * a); x.lineTo(cx + cos(t) * b, cy + sin(t) * b); } risca(x, .6, 2);
    for (let p = .25, i = 0; p < V * 1.5; p += 74 / f(p), i++) { const g = f(p + V) - f(p), [a, b] = P(p, g * .62), e = f(p) / 330; em(x, a, b, ini + p + PI / 2, e, () => { x.beginPath(); x.moveTo(-13, 16); x.lineTo(-13, -14); x.arc(0, -14, 13, PI, 0); x.lineTo(13, 16); x.closePath(); peca(x, 1, 5, i % 3 ? 1 : 0); x.strokeStyle = i % 3 ? '#000' : '#fff'; x.beginPath(); x.moveTo(0, -26); x.lineTo(0, 16); x.moveTo(-12, -6); x.lineTo(12, -6); risca(x, 1, 2.5); x.strokeStyle = '#fff'; }); }
    for (const [a, b, l] of [[70, 640, 150], [20, 662, 120], [660, 604, 130], [690, 626, 110], [640, 650, 150]]) { x.beginPath(); x.moveTo(a - l / 2, b); x.lineTo(a + l / 2, b); risca(x, 1, 6); }
  },

  // museu de âmbar: cada favo guarda uma era, e em todas a rainha está com o mesmo penteado
  ambarainha(x, r) {
    const H = 100, C = [[60, 180, 'libelula'], [60, 353, 1], [60, 526, 'amonite'], [60, 699, 'feto'], [210, 93, 'feto'], [210, 266, ''], [210, 439, ''], [210, 612, ''], [360, 7, ''], [360, 180, ''], [360, 353, ''], [360, 526, ''], [360, 699, ''], [510, 93, 'trilobita'], [510, 266, ''], [510, 439, ''], [510, 612, 'pegada'], [660, 180, 0], [660, 353, 'amonite'], [660, 526, 2], [660, 699, 'trilobita'], [60, 7, ''], [660, 7, ''], [210, 785, ''], [510, 785, ''], [60, 872, ''], [660, 872, '']], D = { libelula, amonite, feto, trilobita, pegada };
    for (const [a, b, o] of C) em(x, a, b, 0, 1, () => { hexa(x, H - 5); peca(x, 1, 6); hexa(x, H - 16); risca(x, .6, 2.5);
      x.save(); hexa(x, H - 17); x.clip(); x.beginPath(); for (let i = 0; i < 9; i++) { x.moveTo(-90, 34 + i * 9); x.lineTo(90, 34 + i * 9 - 24); } risca(x, .26, 2.5); poli(x, [[-92, 10], [-40, -92], [-22, -92], [-84, 34]]); cheia(x, .3); poli(x, [[-14, -92], [-7, -92], [-74, 44], [-78, 36]]); cheia(x, .3); x.restore();
      for (let i = 0; i < 4; i++) { const t = r() * V, q = 62 + r() * 10; bola(x, cos(t) * q, sin(t) * q, 3 + r() * 4); risca(x, .8, 2.2); }
      if (o !== '') { x.save(); x.translate(a < 100 ? 16 : a > 600 ? -14 : 0, b < 100 ? 42 : 0); x.scale(b < 100 ? .75 : .9, b < 100 ? .75 : .9); if (o === 'amonite') x.rotate(a > 300 ? .6 : -1.9); if (o === 'libelula') x.rotate(-.25); typeof o === 'number' ? retrato(x, o) : D[o](x); x.restore(); } });
    // resina que escorre das paredes dos favos
    for (const [a, b, l, w] of [[34, 96, 24, 9], [178, 182, 46, 11], [240, 182, 22, 8], [482, 182, 26, 8], [542, 182, 48, 11], [690, 96, 26, 9], [30, 269, 30, 9], [692, 269, 28, 9], [32, 442, 34, 9], [690, 442, 30, 9], [30, 615, 30, 9], [692, 615, 30, 9]]) { x.beginPath(); x.moveTo(a - w * 2, b - 3); x.quadraticCurveTo(a - w * .5, b, a - w * .45, b + l); x.arc(a, b + l + w * .6, w * .85, PI * .85, PI * .15, true); x.quadraticCurveTo(a + w * .5, b, a + w * 2, b - 3); x.closePath(); peca(x, 1, 2, 1); }
  },

  // a safira do pico brilha atrás dele e as nuvens recuam, de olho arregalado
  bodesafio(x, r) {
    const cx = 380, cy = 330, A = (R, i, n = 16) => [cx + cos(i / n * V + PI / 16) * R, cy + sin(i / n * V + PI / 16) * R];
    for (let i = 0; i < 64; i++) { const t = i / 64 * V, a = 352 + (i % 2) * 14, b = a + 60 + (i % 4 ? i % 2 ? 0 : 60 : 420); x.beginPath(); x.moveTo(cx + cos(t) * a, cy + sin(t) * a); x.lineTo(cx + cos(t) * b, cy + sin(t) * b); risca(x, .55, 3.5); }
    const R0 = 335, R1 = 268, R2 = 196; for (let i = 0; i < 16; i++) { const f = [.75, .12, .4, 0][(i * 3 + (i >> 2)) % 4]; poli(x, [A(R0, i), A(R0, i + 1), A(R1, i + .5)]); peca(x, 1, 3, f); poli(x, [A(R0, i), A(R1, i + .5), A(R2, i), A(R1, i - .5)]); peca(x, 1, 3, [.08, .5, .2, .02][(i * 5) % 4]); }
    for (let i = 0; i < 16; i++) { poli(x, [A(R1, i + .5), A(R2, i), A(R2, i + 1)]); peca(x, 1, 3, i % 2 ? .3 : 0); } poli(x, Array.from({ length: 16 }, (_, i) => A(R0, i))); risca(x, 1, 7); poli(x, Array.from({ length: 16 }, (_, i) => A(R2, i))); risca(x, 1, 5);
    pico(x, 36, 500, 90, 400); pico(x, 116, 580, 80, 330); pico(x, 700, 520, 90, 380); pico(x, 640, 600, 76, 310);
    nuvem(x, [[-8, 190, 50, 1], [50, 176, 44, -1], [100, 196, 26, 1]]); x.save(); x.translate(172, 14); nuvem(x, [[66, 138, 34, -1], [118, 128, 50, 1], [196, 122, 52, 1, 1], [262, 128, 40, -1], [310, 138, 26, 1]]); em(x, 190, 128, .06, .82, () => medrosa(x, 7, 8)); x.restore();
    nuvem(x, [[-6, 420, 58, 1], [104, 424, 40, -1], [10, 330, 60, 1, 1], [70, 350, 60, 1, 1], [40, 440, 44, 1]]); em(x, 66, 347, -.1, 1, () => medrosa(x, 8, -3)); gota(x, 146, 318, 10); gota(x, 138, 376, 7);
    x.save(); x.translate(-14, 4); nuvem(x, [[740, 330, 54, -1], [610, 266, 30, 1], [668, 262, 56, 1, 1], [720, 250, 48, 1, 1]]); em(x, 672, 268, .1, .86, () => medrosa(x, -8, 5)); gota(x, 612, 216, 8); x.restore();
    nuvem(x, [[-10, 640, 52, 1], [54, 664, 46, -1], [116, 680, 34, 1]]); nuvem(x, [[730, 640, 54, -1], [668, 668, 44, 1], [610, 688, 30, -1]]);
    for (const [a, b, s] of [[470, 118, 24], [500, 150, 16], [570, 226, 20], [140, 236, 22]]) brilho(x, a, b, s);
  },
};
