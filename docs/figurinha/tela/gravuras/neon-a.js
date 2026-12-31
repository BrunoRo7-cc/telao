// Fundos exclusivos do bloco neon-a: Voltarca, Holotigre, Zunenxame e Escavatirano.
const T = Math.PI * 2;
const via = (x, p, fecha) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (fecha) x.closePath(); };
const risca = (x, p, l) => { if (l) x.lineWidth = l; via(x, p); x.stroke(); };
const cheia = (x, p, cor = '#fff') => { x.fillStyle = cor; via(x, p, true); x.fill(); };
const bola = (x, a, b, r, cor = '#fff') => { x.fillStyle = cor; x.beginPath(); x.arc(a, b, r, 0, T); x.fill(); };
const aro = (x, a, b, r, l, i = 0, f = T) => { x.lineWidth = l; x.beginPath(); x.arc(a, b, r, i, f); x.stroke(); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const em = (x, a, b, s, g, f, sx = 1) => { x.save(); x.translate(a, b); x.rotate(g); x.scale(s * sx, s); f(); x.restore(); };
// treliça entre duas bordas (a0-a1 e b0-b1), n vãos em X
const trelica = (x, a0, a1, b0, b1, n, l, fino = l * .5) => {
  cheia(x, [a0, a1, b1, b0], '#000'); risca(x, [a0, a1], l); risca(x, [b0, b1], l);
  for (let i = 0; i < n; i++) { const p = mix(a0, a1, i / n), q = mix(a0, a1, (i + 1) / n), s = mix(b0, b1, i / n), t = mix(b0, b1, (i + 1) / n); risca(x, [p, t], fino); risca(x, [s, q], fino); risca(x, [q, t], fino); }
};

// ---------- Voltarca
function raio(x, r, a, b, larg, desvio) { // raio cheio, afinando até a ponta
  const n = 6, e = [], d = [], dx = b[0] - a[0], dy = b[1] - a[1], c = Math.hypot(dx, dy), nx = -dy / c, ny = dx / c, p = [];
  for (let i = 0; i <= n; i++) { const m = i && i < n ? (i % 2 ? 1 : -1) * desvio * (.8 + r() * .5) : 0, k = i && i < n ? (i % 2 ? -.35 : .35) / n : 0, q = mix(a, b, i / n + k); p.push([q[0] + nx * m, q[1] + ny * m]); }
  const nor = (u, v) => { const h = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(u[1] - v[1]) / h, (v[0] - u[0]) / h]; };
  p.forEach((q, i) => { const u = nor(p[Math.max(0, i - 1)], p[Math.max(1, i)]), v = nor(p[Math.min(n - 1, i)], p[Math.min(n, i + 1)]), f = Math.max(.35, 1 + u[0] * v[0] + u[1] * v[1]), w = (larg * (1 - i / n) + .6) / 2; const mx = (u[0] + v[0]) / f * w, my = (u[1] + v[1]) / f * w; e.push([q[0] + mx, q[1] + my]); d.unshift([q[0] - mx, q[1] - my]); });
  x.lineWidth = 9; x.strokeStyle = '#000'; via(x, [...e, ...d], true); x.stroke(); x.strokeStyle = '#fff'; cheia(x, [...e, ...d]);
}
const cabo = (x, a, b, f, l) => { x.lineWidth = l; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + f, ...b); x.stroke(); };
function torre(x, l) { // torre de alta tensão, 0,0 no topo, 560 de altura; devolve os isoladores
  trelica(x, [-15, 90], [-62, 560], [15, 90], [62, 560], 5, l); trelica(x, [-5, 0], [-15, 90], [5, 0], [15, 90], 3, l);
  const p = [];
  for (const [y, w] of [[42, 62], [112, 92], [188, 74]]) for (const s of [-1, 1]) {
    const m = 10 + y * .06; via(x, [[s * m, y - 15], [s * w, y], [s * m, y + 9]], true); x.fillStyle = '#000'; x.fill(); x.lineWidth = l; x.stroke();
    for (let i = 1; i < 4; i++) { const t = i / 4, q = s * (m + (w - m) * t); risca(x, [[q, y - 15 * (1 - t)], [q - s * (w - m) / 8, y + 9 * (1 - t)]], l * .55); }
    for (let i = 0; i < 4; i++) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(s * w, y + 7 + i * 7, 8 - (i % 2) * 2, 2.6, 0, 0, T); x.fill(); }
    p.push([s * w, y + 34]);
  }
  return p;
}
function voltarca(x, r) {
  const V = [360, 350], pr = (a, h, z) => [V[0] + a / z, V[1] - h / z];
  // avenida: prédios dos dois lados, todos acesos, fugindo para trás do imperador
  for (const s of [-1, 1]) for (const [z0, z1, h, k] of [[1.6, 2.3, 250, .5], [1, 1.4, 90, .75]]) {
    const a = 232 * s, b = -560, q = (u, v) => pr(a, b + (h - b) * v, 1 / ((1 / z0) + (1 / z1 - 1 / z0) * u)), g = (u, v) => pr(a + s * 210 * u, b + (h - b) * v, z0);
    for (const [f, n] of [[q, 3], [g, 4]]) {
      x.globalAlpha = 1; via(x, [f(0, 0), f(1, 0), f(1, 1), f(0, 1)], true); x.fillStyle = '#000'; x.fill(); x.globalAlpha = k; x.lineWidth = 3; x.stroke();
      const m = Math.round((h - b) / 46);
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = (i + .22) / n, w = (i + .78) / n, v = (j + .25) / m, t = (j + .75) / m; x.globalAlpha = k * (r() < .72 ? .85 : .22); cheia(x, [f(u, v), f(w, v), f(w, t), f(u, t)]); }
    }
  }
  x.globalAlpha = 1;
  // torres de alta tensão como guarda de honra; os cabos levam a força até a coroa
  const pos = (px, py, s, l) => { let p; em(x, px, py, s, 0, () => { p = torre(x, l); }); return p.map(([a, b]) => [px + a * s, py + b * s]); };
  for (const s of [-1, 1]) {
    const perto = pos(360 + s * 262, 96, 1.02, 6);
    perto.forEach((p, i) => { if ((i % 2 ? 1 : -1) === s) cabo(x, p, [360 + s * 420, p[1] - 60], 16, 4); else cabo(x, p, [360 + s * 60, p[1] + 60], 30, 4); });
  }
  for (const [a, b, c, d, l] of [[186, 244, 326, 108, 17], [196, 160, 296, 100, 11]]) for (const s of [1, -1]) raio(x, r, [360 + s * (a - 360), b], [360 + s * (c - 360), d], l, 18);
}

// ---------- Holotigre
function rosto(x, l) { // tigre de perfil rugindo para a esquerda, uns 200 de largura
  const c = () => { x.beginPath(); x.moveTo(36, -62); x.quadraticCurveTo(38, -92, 60, -98); x.quadraticCurveTo(84, -86, 82, -56); x.lineTo(106, -40); x.lineTo(93, -24); x.lineTo(114, -2); x.lineTo(94, 6); x.lineTo(106, 34); x.lineTo(82, 34); x.lineTo(84, 62); x.lineTo(58, 54); x.lineTo(48, 82); x.quadraticCurveTo(28, 74, 14, 84); x.quadraticCurveTo(-18, 100, -48, 88); x.quadraticCurveTo(-62, 80, -58, 66); x.quadraticCurveTo(-24, 66, -4, 44); x.quadraticCurveTo(12, 24, 6, 4); x.quadraticCurveTo(-24, -2, -46, -6); x.quadraticCurveTo(-78, -4, -86, -22); x.quadraticCurveTo(-92, -40, -78, -50); x.quadraticCurveTo(-46, -52, -28, -64); x.quadraticCurveTo(0, -82, 36, -62); x.closePath(); };
  c(); x.fillStyle = '#000'; x.fill(); x.save(); x.clip(); const a = x.globalAlpha; x.globalAlpha = a * .32; for (let y = -98; y < 100; y += 7) risca(x, [[-100, y], [120, y]], 2); x.globalAlpha = a; x.restore();
  c(); x.lineWidth = l; x.stroke();
  // boca: presas, dentes e língua
  cheia(x, [[-76, -7], [-68, 36], [-54, -6]]); cheia(x, [[-54, 68], [-47, 32], [-36, 62]]); for (const [p, q] of [[-44, -5], [-30, -3], [-16, 0]]) cheia(x, [[p, q], [p + 6, q + 14], [p + 12, q + 2]]);
  x.lineWidth = l * .8; x.beginPath(); x.moveTo(-32, 60); x.quadraticCurveTo(-34, 34, -14, 34); x.quadraticCurveTo(0, 34, 2, 20); x.stroke();
  // focinho, olho e orelha
  cheia(x, [[-90, -34], [-78, -50], [-62, -48], [-74, -34]]); cheia(x, [[-32, -38], [4, -52], [2, -34], [-14, -30]]); cheia(x, [[-14, -45], [-9, -47], [-10, -32], [-14, -32]], '#000'); risca(x, [[-40, -48], [-4, -62], [12, -56]], l * 1.2);
  risca(x, [[50, -64], [60, -82], [70, -58]], l * .8);
  // listras em cunha
  for (const p of [[[20, -68], [26, -40], [32, -66]], [[92, -34], [50, -32], [92, -24]], [[96, -4], [44, -8], [92, 5]], [[90, 24], [40, 16], [82, 33]], [[72, 57], [34, 38], [58, 54]], [[38, 76], [14, 58], [24, 78]], [[4, -74], [12, -60], [12, -73]]]) cheia(x, p);
  for (const [p, q] of [[-54, -26], [-46, -20], [-56, -16]]) bola(x, p, q, 2.4);
}
function frontal(x, l) { // o sétimo, de frente
  const m = f => { f(1); f(-1); };
  const c = () => { x.beginPath(); x.moveTo(0, -66); x.quadraticCurveTo(18, -68, 32, -58); x.quadraticCurveTo(44, -88, 66, -74); x.quadraticCurveTo(74, -48, 62, -30); x.lineTo(80, -8); x.lineTo(66, 2); x.lineTo(76, 26); x.lineTo(56, 30); x.lineTo(56, 54); x.lineTo(38, 54); x.quadraticCurveTo(28, 84, 0, 86); };
  const inteiro = () => { m(s => { x.save(); x.scale(s, 1); c(); x.lineTo(0, -66); x.fillStyle = '#000'; x.fill(); x.restore(); }); }; inteiro();
  m(s => { x.save(); x.scale(s, 1); const a = x.globalAlpha; x.save(); c(); x.lineTo(0, -66); x.clip(); x.globalAlpha = a * .32; for (let y = -84; y < 88; y += 7) risca(x, [[0, y], [90, y]], 2); x.restore(); c(); x.lineWidth = l; x.stroke();
    cheia(x, [[14, -22], [46, -38], [42, -18], [24, -12]]); cheia(x, [[28, -30], [33, -32], [32, -16], [28, -15]], '#000'); cheia(x, [[0, -4], [15, -10], [0, 8]]); cheia(x, [[0, -62], [6, -62], [0, -32]]); cheia(x, [[14, -60], [22, -58], [12, -38]]);
    cheia(x, [[74, -10], [46, -4], [68, 0]]); cheia(x, [[70, 22], [44, 14], [60, 28]]);
    x.lineWidth = l * .9; x.beginPath(); x.moveTo(0, 10); x.quadraticCurveTo(12, 22, 34, 16); x.quadraticCurveTo(38, 62, 0, 70); x.fillStyle = '#000'; x.fill(); x.stroke(); cheia(x, [[14, 18], [30, 17], [21, 46]]); cheia(x, [[12, 66], [24, 58], [15, 44]]); cheia(x, [[0, 17], [10, 19], [5, 27]]); x.restore(); });
}
function holotigre(x, r) {
  const O = [360, 760], cab = [[80, 528, .62, -.1, 1], [78, 284, .6, .06, 1], [150, 168, .84, .3, 1], [360, 146, .7, 0, 0], [570, 168, .84, -.3, -1], [646, 312, .6, -.06, -1], [648, 500, .6, .1, -1]];
  // um projetor, sete feixes
  cab.forEach(([a, b, s]) => { const d = Math.hypot(a - O[0], b - O[1]), nx = -(b - O[1]) / d * 84 * s, ny = (a - O[0]) / d * 84 * s; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; x.globalAlpha = i % 8 ? .22 : .6; risca(x, [O, [a + nx * t, b + ny * t]], i % 8 ? 1.6 : 3); } });
  // rugidos: ondas saindo de cada boca
  cab.forEach(([a, b, s, g, d]) => em(x, a, b, s, g, () => { for (let i = 0; i < 6; i++) { x.globalAlpha = .8 - i * .12; if (d) aro(x, -20, 28, 78 + i * 17, 5 - i * .5, Math.PI - .5, Math.PI + .3); else for (const k of [0, Math.PI]) aro(x, 0, 0, 98 + i * 17, 5 - i * .5, k - .34, k + .34); } }, d || 1));
  x.globalAlpha = 1;
  cab.forEach(([a, b, s, g, d]) => em(x, a, b, s, g, () => d ? rosto(x, 5.4) : frontal(x, 5.4), d || 1));
  // pedaços de luz se soltando
  for (let i = 0; i < 46; i++) { const [a, b] = cab[i % 7], t = 3 + r() * 8, w = r() * T, d = 92 + r() * 40; x.globalAlpha = .4 + r() * .6; x.fillStyle = '#fff'; x.fillRect(a + Math.cos(w) * d, b + Math.sin(w) * d, t, t); }
}

// ---------- Zunenxame
function helice(x, a, b, s, g, forte) {
  em(x, a, b, s, g, () => { for (let i = 0; i < 3; i++) { x.rotate(T / 3); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-.5, -.35, -.42, -.95, .05, -1); x.bezierCurveTo(.3, -.75, .18, -.3, 0, 0); if (forte) { x.fillStyle = '#fff'; x.fill(); } else { x.lineWidth = .11; x.stroke(); } } });
  if (forte) bola(x, a, b, s * .17, '#000');
}
function zangao(x, g) { // drone abelha, uns 210 de largura
  for (const s of [-1, 1]) {
    risca(x, [[s * 22, -8], [s * 70, -30]], 9); risca(x, [[s * 20, 14], [s * 62, 26]], 6);
    for (const [a, b, w] of [[s * 72, -40, 40], [s * 64, 18, 28]]) {
      x.fillStyle = '#000'; x.beginPath(); x.ellipse(a, b, w, w * .36, 0, 0, T); x.fill(); x.lineWidth = 5; x.stroke(); x.lineWidth = 2; x.beginPath(); x.ellipse(a, b, w * .78, w * .24, 0, 0, T); x.stroke();
      for (let i = 0; i < 3; i++) { const t = g + s + i * T / 3; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(t) * w * .84, b + Math.sin(t) * w * .3); x.lineTo(a + Math.cos(t + .5) * w * .7, b + Math.sin(t + .5) * w * .25); x.fill(); } bola(x, a, b, 5);
    }
  }
  const corpo = () => { x.beginPath(); x.moveTo(-26, 0); x.bezierCurveTo(-34, 44, -14, 72, 0, 92); x.bezierCurveTo(14, 72, 34, 44, 26, 0); x.closePath(); };
  corpo(); x.fillStyle = '#000'; x.fill(); x.save(); x.clip(); x.lineWidth = 9; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-40, 26 + i * 18); x.quadraticCurveTo(0, 40 + i * 18, 40, 26 + i * 18); x.stroke(); } x.restore(); corpo(); x.lineWidth = 5; x.stroke(); cheia(x, [[-6, 84], [6, 84], [0, 112]]);
  const hex = (k, y) => Array.from({ length: 6 }, (_, i) => [Math.cos(i * T / 6) * k, y + Math.sin(i * T / 6) * k]);
  cheia(x, hex(36, -10), '#000'); x.lineWidth = 6; via(x, hex(33, -10), true); x.stroke(); x.lineWidth = 2; via(x, hex(24, -10), true); x.stroke(); bola(x, 0, -10, 14); bola(x, 0, -10, 6, '#000'); bola(x, 4, -14, 2.6);
  risca(x, [[-14, -40], [-24, -62]], 4); risca(x, [[14, -40], [24, -62]], 4); bola(x, -25, -64, 5); bola(x, 25, -64, 5);
}
function zunenxame(x, r) {
  const C = [360, 390], N = 560, bracos = 5;
  // o enxame inteiro forma uma hélice só: girassol de hélices, braços cheios e vãos em linha
  for (let i = 60; i < N; i++) {
    const d = 24.5 * Math.sqrt(i), t = i * 2.399963, a = C[0] + Math.cos(t) * d, b = C[1] + Math.sin(t) * d; if (a < -25 || a > 745 || b < -25 || b > 925) continue;
    let f = (t - d * .0052 + .5) % (T / bracos); if (f < 0) f += T / bracos; f /= T / bracos; const forte = f < .46; x.globalAlpha = forte ? 1 : .42; helice(x, a, b, forte ? 15 + d * .022 : 10 + d * .008, t, forte);
  }
  // contorno das cinco pás
  x.globalAlpha = 1; for (let k = 0; k < bracos; k++) for (const q of [-.035, .495]) { x.lineWidth = 4; x.beginPath(); for (let d = 150; d < 640; d += 10) { const t = d * .0052 - .5 + (k + q) * T / bracos; x[d === 150 ? 'moveTo' : 'lineTo'](C[0] + Math.cos(t) * d, C[1] + Math.sin(t) * d); } x.stroke(); }
  // batedores na frente
  for (const [a, b, s, g] of [[104, 178, .95, .2], [612, 172, .95, -.2], [60, 600, .8, .12], [668, 560, .62, -.1]]) em(x, a, b, s, g, () => { x.save(); x.strokeStyle = '#000'; x.fillStyle = '#000'; x.beginPath(); x.ellipse(0, -14, 126, 66, 0, 0, T); x.ellipse(0, 40, 48, 82, 0, 0, T); x.fill(); x.restore(); zangao(x, r() * T); });
}

// ---------- Escavatirano
function caveira(x) { // crânio fóssil de perfil para a esquerda, uns 210 de largura
  const cr = () => { x.beginPath(); x.moveTo(-104, 0); x.quadraticCurveTo(-112, -30, -88, -40); x.quadraticCurveTo(-62, -46, -30, -52); x.quadraticCurveTo(-4, -74, 26, -66); x.quadraticCurveTo(58, -74, 90, -56); x.quadraticCurveTo(108, -38, 98, -14); x.lineTo(84, 22); x.lineTo(66, 24); x.quadraticCurveTo(50, 6, 26, 14); x.quadraticCurveTo(-40, 22, -104, 0); x.closePath(); };
  const mb = () => { x.beginPath(); x.moveTo(86, 28); x.quadraticCurveTo(92, 52, 62, 66); x.quadraticCurveTo(0, 92, -66, 84); x.quadraticCurveTo(-92, 78, -88, 58); x.quadraticCurveTo(-30, 62, 16, 46); x.quadraticCurveTo(48, 28, 66, 28); x.closePath(); };
  x.strokeStyle = '#000'; x.lineWidth = 16; cr(); x.stroke(); mb(); x.stroke(); x.fillStyle = '#fff'; cr(); x.fill(); mb(); x.fill(); x.strokeStyle = '#fff';
  const alto = [15, 26, 30, 24, 28, 20, 16, 12]; alto.forEach((h, i) => { const a = -100 + i * 15, b = 3 + 9 * Math.sin(i / 7 * 1.8); cheia(x, [[a, b], [a + 5, b + h], [a + 12, b + 1]]); }); [14, 20, 18, 15, 12, 9].forEach((h, i) => { const a = -84 + i * 16, b = 64 - i * 2.6; cheia(x, [[a, b], [a + 7, b - h], [a + 12, b]]); });
  const furo = (a, b, w, h, g) => { x.fillStyle = '#000'; x.beginPath(); x.ellipse(a, b, w, h, g, 0, T); x.fill(); };
  furo(-86, -24, 9, 6, -.4); cheia(x, [[-60, -10], [-30, -40], [-12, -34], [-14, -6], [-38, -2]], '#000'); furo(18, -38, 13, 15, .2); cheia(x, [[12, -30], [26, -28], [22, -6]], '#000'); cheia(x, [[46, -46], [76, -46], [80, -14], [62, -2], [50, -18]], '#000'); furo(44, 50, 14, 5, -.35);
  bola(x, 17, -38, 4); // ainda olha feio
  x.strokeStyle = '#000'; for (let i = 0; i < 7; i++) risca(x, [[-80 + i * 13, -40 - i * 1.6], [-74 + i * 12, -32 - i]], 2); risca(x, [[92, -48], [84, -40], [90, -30], [84, -22]], 2.6); risca(x, [[30, -66], [34, -56], [28, -50]], 2.6); for (let i = 0; i < 8; i++) risca(x, [[-60 + i * 13, 82 - i * .6], [-54 + i * 13, 74 - i * 1.6]], 2); x.strokeStyle = '#fff';
}
function femur(x) { const c = () => { x.beginPath(); x.moveTo(-8, -52); x.bezierCurveTo(-30, -52, -34, -84, -12, -84); x.bezierCurveTo(-4, -84, 0, -76, 2, -74); x.bezierCurveTo(8, -90, 32, -82, 24, -62); x.bezierCurveTo(20, -52, 10, -52, 9, -40); x.quadraticCurveTo(2, 0, 11, 42); x.bezierCurveTo(14, 52, 32, 54, 28, 72); x.bezierCurveTo(22, 90, 4, 84, 2, 72); x.bezierCurveTo(-4, 88, -28, 84, -26, 66); x.bezierCurveTo(-24, 54, -10, 52, -9, 40); x.quadraticCurveTo(-14, 0, -8, -40); x.closePath(); }; c(); x.strokeStyle = '#000'; x.lineWidth = 12; x.stroke(); x.fillStyle = '#fff'; x.fill(); for (let i = 0; i < 7; i++) risca(x, [[8 - Math.abs(i - 3), -34 + i * 11], [1, -28 + i * 11]], 2); x.strokeStyle = '#fff'; }
function amonite(x) { x.lineWidth = 4; x.beginPath(); for (let t = 0; t < T * 3; t += .12) { const d = 4 * Math.exp(t * .125); x[t ? 'lineTo' : 'moveTo'](Math.cos(t) * d, Math.sin(t) * d); } x.stroke(); for (let t = T * 2; t < T * 3; t += .2) { const a = 4.4 * Math.exp((t - T) * .125), b = 4 * Math.exp(t * .125); risca(x, [[Math.cos(t) * a, Math.sin(t) * a], [Math.cos(t + .08) * b, Math.sin(t + .08) * b]], 2.4); } }
function gancho(x, a, b, topo) { x.globalAlpha = .9; risca(x, [[a - 7, topo], [a - 7, b - 34]], 2.4); risca(x, [[a + 7, topo], [a + 7, b - 34]], 2.4); x.globalAlpha = 1; x.fillStyle = '#fff'; x.fillRect(a - 13, b - 38, 26, 18); bola(x, a, b - 29, 5, '#000'); x.lineWidth = 6; x.beginPath(); x.moveTo(a, b - 20); x.lineTo(a, b - 10); x.arc(a, b, 10, -Math.PI / 2, Math.PI * .85); x.stroke(); }
function escavatirano(x, r) {
  // corte do terreno: camadas de rocha nos dois lados, com fósseis presos
  for (const s of [-1, 1]) {
    const borda = y => 360 + s * (300 - (y - 380) * .28 + Math.sin(y * .05) * 9 + Math.sin(y * .13 + s) * 6), fora = 360 + s * 380, p = [[fora, 372], [360 + s * 318, 384]]; for (let y = 392; y <= 900; y += 10) p.push([borda(y), y]); p.push([fora, 900]);
    cheia(x, p, '#000'); x.save(); via(x, p, true); x.clip();
    for (let i = 0; i < 9; i++) { const y = 420 + i * 58, onda = a => y + Math.sin(a * .022 + i * 1.7) * 9 + s * (a - 360) * .06; const l = []; for (let a = 0; a <= 720; a += 12) l.push([a, onda(a)]); x.globalAlpha = .9; risca(x, l, i % 3 ? 3 : 6); x.globalAlpha = .55; for (let a = i % 2 * 9; a < 720; a += i % 3 === 1 ? 11 : 20) { const b = onda(a); if (i % 3 === 0) risca(x, [[a, b + 10], [a - 12, b + 30]], 2.2); else if (i % 3 === 1) risca(x, [[a, b + 9], [a, b + 18 + r() * 10]], 2.2); else bola(x, a + r() * 6, b + 14 + r() * 30, 2 + r() * 2); } }
    x.restore(); x.globalAlpha = 1; risca(x, p.slice(0, -1), 6);
  }
  for (const [a, b, s, g] of [[44, 500, 1, .4], [682, 610, .95, 2.4], [58, 655, .7, 3]]) { bola(x, a, b, 47 * s, '#000'); em(x, a, b, s, g, () => amonite(x)); }
  // guindaste de torre atravessa o alto da carta
  trelica(x, [662, 60], [662, 470], [702, 60], [702, 470], 10, 5); trelica(x, [-20, 104], [730, 104], [-20, 132], [730, 132], 22, 5);
  trelica(x, [668, 104], [680, 30], [696, 104], [684, 30], 3, 4); x.globalAlpha = .8; risca(x, [[682, 32], [250, 104]], 3); risca(x, [[682, 32], [60, 104]], 3); x.globalAlpha = 1;
  // carga: o crânio de um lado, o fêmur do outro
  x.fillStyle = '#fff'; x.fillRect(76, 130, 52, 12); x.fillRect(606, 130, 40, 12);
  gancho(x, 102, 176, 142); risca(x, [[102, 188], [66, 216]], 3.4); risca(x, [[102, 188], [142, 212]], 3.4); em(x, 102, 246, .68, -.06, () => caveira(x));
  gancho(x, 626, 172, 142); em(x, 626, 226, .62, .22, () => femur(x));
}

export default { voltarca, holotigre, zunenxame, escavatirano };
