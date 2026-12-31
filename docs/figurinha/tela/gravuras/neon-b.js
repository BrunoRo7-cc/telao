// Fundos exclusivos do bloco neon-b: Cromossauro, Colossinal, Ratirano e Bumbarulho.
const PI = Math.PI, V = PI * 2, cos = Math.cos, sin = Math.sin;
const pol = (cx, cy, R, a) => [cx + cos(a) * R, cy + sin(a) * R];
const via = (x, p, fecha = true) => { x.beginPath(); for (const q of p) x.lineTo(q[0], q[1]); if (fecha) x.closePath(); };
// preenche de preto o que está atrás e traça por cima
const peca = (x, p, l = 3, dentro = 0) => { const a = x.globalAlpha; via(x, p); x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; if (dentro) { x.globalAlpha = a * dentro; x.fill(); } x.globalAlpha = a; x.lineWidth = l; x.stroke(); };
const disco = (x, cx, cy, R, l = 3, dentro = 0) => peca(x, Array.from({ length: 48 }, (_, i) => pol(cx, cy, R, i * V / 48)), l, dentro);
const cheio = (x, cx, cy, R) => { x.beginPath(); x.arc(cx, cy, R, 0, V); x.fill(); };
// hachura reta dentro do caminho p
const hachura = (x, p, ang, passo, l, forca = 1) => { x.save(); via(x, p); x.clip(); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } const R = Math.hypot(c - a, d - b) / 2 + passo; x.translate((a + c) / 2, (b + d) / 2); x.rotate(ang); x.globalAlpha *= forca; x.lineWidth = l; x.beginPath(); for (let y = -R; y < R; y += passo) { x.moveTo(-R, y); x.lineTo(R, y); } x.stroke(); x.restore(); };
// rachadura em zigue-zague que afina até a ponta
const racha = (x, r, X, Y, a, comp, l) => { const n = Math.max(3, comp / 24 | 0), e = [], d = []; for (let i = 0; i <= n; i++) { const g = l * (1 - i / n) / 2 + .4; e.push([X - sin(a) * g, Y + cos(a) * g]); d.unshift([X + sin(a) * g, Y - cos(a) * g]); const b = a + (i % 2 ? 1 : -1) * (.3 + r() * .45); X += cos(b) * comp / n; Y += sin(b) * comp / n; } via(x, e.concat(d)); x.fill(); };

export default {
  // O meteoro mordido, de olho arregalado, com a cauda de fogo varrendo o céu sobre a cidade
  cromossauro(x, r) {
    const cx = 440, cy = 326, R = 192, dir = [-.915, -.403], nor = [.403, -.915];
    // riscos da queda, longe
    for (let i = 0; i < 30; i++) { const o = -420 + i * 28 + r() * 14, t = 100 + r() * 300, l = 90 + r() * 260, X = cx + nor[0] * o + dir[0] * t, Y = cy + nor[1] * o + dir[1] * t; x.globalAlpha = .3 + r() * .25; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + dir[0] * l, Y + dir[1] * l); x.stroke(); }
    // cauda: fitas de fogo que ondulam e afinam, cada uma com miolo aceso
    const fita = (o, L, W, fase, a) => { const lado = (k, s) => Array.from({ length: 31 }, (_, i) => { const t = i / 30, q = o * (1 + .12 * t) + sin(t * 7 + fase) * 20 * t, w = W * k * Math.pow(1 - t, .75) * s, c = L * (k < 1 ? .06 + t * .74 : t); return [cx + dir[0] * c + nor[0] * (q + w), cy + dir[1] * c + nor[1] * (q + w)]; }), corpo = k => [...lado(k, 1), ...lado(k, -1).reverse()]; x.globalAlpha = a; peca(x, corpo(1), 4.5); via(x, corpo(.4)); x.fill(); };
    for (const [o, L, W, q, a] of [[158, 470, 30, 2.2, .75], [-150, 520, 32, .4, .75], [100, 540, 36, 5, 1], [-92, 540, 36, 3, 1], [36, 590, 38, 1.2, 1], [-30, 560, 34, 6, 1]]) fita(o, L, W, q, a);
    // corpo da rocha
    const rocha = Array.from({ length: 90 }, (_, i) => { const a = i * V / 90; return pol(cx, cy, R + 6 * sin(a * 7) + 4 * sin(a * 13 + 1) - (i % 6 ? 0 : 6), a); }); x.globalAlpha = 1; peca(x, rocha, 8);
    x.save(); via(x, rocha); x.clip();
    // sombra em arcos na barriga da pedra
    for (let i = 0; i < 8; i++) { x.globalAlpha = 1 - i * .08; x.lineWidth = 4.6 - i * .35; for (let k = 0; k < 12; k++) { const a = PI * (.02 + .6 * k / 12) + r() * .05 + i * .012; x.beginPath(); x.arc(cx, cy, R - 13 - i * 9, a, a + .07 + r() * .07); x.stroke(); } }
    // crateras no alto e embaixo
    x.globalAlpha = 1; for (const [a, b, q] of [[470, 164, 20], [408, 162, 12], [612, 402, 14], [566, 446, 17], [350, 180, 18]]) { const p = Array.from({ length: 22 }, (_, i) => { const t = i * V / 22; return [a + cos(t) * q * (1 + .08 * sin(t * 5)), b + sin(t) * q * .8]; }); peca(x, p, 4); x.beginPath(); x.ellipse(a - q * .1, b - q * .12, q * .6, q * .42, 0, 0, V); x.fill(); }
    for (const a of [-1.72, .42, .72]) racha(x, r, ...pol(cx, cy, 128, a), a, 78, 9);
    x.restore();
    // o olho apavorado, virado para a fera
    x.globalAlpha = 1; x.fillStyle = '#000'; cheio(x, 594, 316, 35); x.fillStyle = '#fff'; cheio(x, 594, 316, 28); x.fillStyle = '#000'; cheio(x, 583, 319, 9); x.fillStyle = '#fff'; cheio(x, 580, 315, 3); x.lineWidth = 7; x.beginPath(); x.moveTo(570, 280); x.quadraticCurveTo(594, 262, 617, 272); x.stroke();
    x.lineWidth = 3; for (const t of [.35, .6]) { x.beginPath(); x.arc(594, 316, 35, t, t + .8); x.stroke(); }
    // a mordida: arcos de dente e miolo em camadas
    { const mx = 612, my = 178, mr = 66, borda = []; for (let i = 0; i <= 7; i++) for (let k = 0; k < 8; k++) { const t = k / 8; borda.push(pol(mx, my, mr + 15 * sin(t * PI), PI * (.3 + (i + t) * .14))); }
      x.fillStyle = '#000'; via(x, [...borda, [mx - 30, my - 110], [760, my - 110], [760, my + 70]]); x.fill(); x.fillStyle = '#fff'; x.lineWidth = 8; via(x, borda, false); x.stroke(); x.save(); via(x, rocha); x.clip(); for (let i = 1; i < 3; i++) { x.globalAlpha = .9 - i * .2; x.lineWidth = 3; via(x, borda.map(([a, b]) => [mx + (a - mx) * (1 + i * .12), my + (b - my) * (1 + i * .12)]), false); x.stroke(); } x.restore(); }
    // lascas saindo da mordida
    x.globalAlpha = 1; for (const [a, b, q] of [[634, 178, 25], [606, 212, 14], [650, 226, 12], [590, 164, 11], [664, 144, 15], [604, 120, 18], [560, 92, 15], [676, 90, 22], [652, 268, 9], [500, 78, 12]]) { const g = r() * 6, p = Array.from({ length: 7 }, (_, i) => pol(a, b, q * (.75 + r() * .35), g + i * V / 7)); peca(x, p, 4); via(x, [p[0], p[1], p[2], [a, b]]); x.fill(); hachura(x, [p[3], p[4], p[5], [a, b]], .6, 6, 2, .8); }
    // cidade embaixo, torta com o tranco
    for (const [px, larg, alt, inc] of [[-12, 62, 210, -.05], [44, 54, 132, .07], [92, 70, 178, -.03], [168, 60, 110, .05], [232, 70, 140, 0], [306, 64, 96, -.04], [372, 66, 120, .04], [440, 64, 100, -.05], [506, 66, 150, .03], [566, 62, 212, -.05], [630, 48, 150, .06], [670, 70, 250, .05]]) {
      x.save(); x.translate(px, 712); x.rotate(inc); x.globalAlpha = 1; const j = 5 + (r() * 3 | 0), topo = Array.from({ length: j + 1 }, (_, i) => [larg * i / j, -alt + (i % 2 ? 20 : 0) * (.4 + r())]); peca(x, [[0, 40], ...topo, [larg, 40]], 4); hachura(x, [[larg * .74, 40], [larg * .74, -alt + 14], [larg, -alt + 14], [larg, 40]], 0, 6, 2, .7); for (let b = -alt + 34; b < 20; b += 17) for (let a = 8; a < larg * .66; a += 13) if (r() < .62) x.fillRect(a, b, 7, 9); x.restore(); }
    // chão estalado
    x.globalAlpha = .8; for (let i = 0; i < 11; i++) racha(x, r, 360 + (i - 5) * 34, 770, PI * (.95 - i * .09), 330, 9);
  },

  // O planeta lá embaixo, a cidade minúscula e o sinal dele chegando aos satélites
  colossinal(x, r) {
    const cx = 360, cy = 236;
    // estrelas
    for (let i = 0; i < 80; i++) { x.globalAlpha = .4 + r() * .5; cheio(x, r() * 720, r() * 520, 1 + r() * 1.7); }
    // anéis de sinal: aro grosso, dois finos e um trem de pulsos entre um aro e outro
    for (let k = 0; k < 5; k++) { const R = 178 + k * 72, f = 1 - k * .1; for (const [d, l, a] of [[0, 9, 1], [13, 3, .85], [22, 2.4, .6]]) { x.globalAlpha = f * a; x.lineWidth = l; x.beginPath(); x.arc(cx, cy, R + d, 0, V); x.stroke(); } const n = 40 + k * 14; x.globalAlpha = f * .9; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < n; i++) { const a = i * V / n, h = 5 + 13 * Math.abs(sin(i * .39 + k)); x.moveTo(...pol(cx, cy, R + 45 - h, a)); x.lineTo(...pol(cx, cy, R + 45 + h, a)); } x.stroke(); }
    // satélite: corpo, prato e painéis
    const sat = (X, Y, g, e) => { x.save(); x.translate(X, Y); x.rotate(g); x.scale(e, e); x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.ellipse(0, 0, 118, 52, 0, 0, V); x.fill(); x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.lineWidth = 5; x.beginPath(); x.moveTo(s * 22, 0); x.lineTo(s * 40, 0); x.stroke(); const q = [[s * 40, -27], [s * 108, -27], [s * 108, 27], [s * 40, 27]]; peca(x, q, 4); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const u = s * (43 + i * 16.3), v = -24 + j * 16.6; if ((i + j) % 2) x.fillRect(Math.min(u, u + s * 13), v, 13, 14); else hachura(x, [[u, v], [u + s * 13, v], [u + s * 13, v + 14], [u, v + 14]], .8, 4.5, 1.6); } } peca(x, [[-22, -30], [22, -30], [22, 30], [-22, 30]], 4); x.fillRect(-14, -21, 28, 9); hachura(x, [[-22, -4], [22, -4], [22, 30], [-22, 30]], 0, 6, 2); x.lineWidth = 4; x.beginPath(); x.moveTo(0, 30); x.lineTo(0, 44); x.stroke(); x.fillStyle = '#000'; x.beginPath(); x.moveTo(-30, 62); x.quadraticCurveTo(0, 24, 30, 62); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; cheio(x, 0, 66, 6); x.restore(); };
    sat(612, 208, 1.12, .72); sat(116, 152, -.2, .52);
    // planeta visto do alto
    const W = [360, 1620, 1010], sup = a => pol(W[0], W[1], W[2], a); x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.arc(...W, 0, V); x.fill(); x.fillStyle = '#fff';
    // cidade em volta da curva, prédios apontando para fora
    for (const [f, base, m] of [[.45, 14, 1.25], [1, -14, .85]]) for (let a = -PI / 2 - .4; a < -PI / 2 + .4;) { const l = .017 + r() * .02, alt = (46 + r() * 78) * m, p = (u, v) => pol(W[0], W[1], W[2] + base + v, a + l * u); x.globalAlpha = f; const t = r(); peca(x, t < .3 ? [p(0, -60), p(0, alt), p(.5, alt + 20), p(1, alt), p(1, -60)] : t < .6 ? [p(0, -60), p(0, alt), p(.25, alt), p(.25, alt + 14), p(.75, alt + 14), p(.75, alt), p(1, alt), p(1, -60)] : [p(0, -60), p(0, alt), p(1, alt), p(1, -60)], 3); if (t > .8) { x.beginPath(); x.moveTo(...p(.5, alt)); x.lineTo(...p(.5, alt + 34)); x.stroke(); cheio(x, ...p(.5, alt + 36), 3.5); } if (f === 1) { hachura(x, [p(.7, -60), p(.7, alt), p(1, alt), p(1, -60)], .1, 5, 1.8, .8); const c = Math.max(2, l * W[2] / 11 | 0); for (let v = 8; v < alt - 8; v += 12) for (let i = 0; i < c - 1; i++) if (r() < .6) { const q = p((i + .6) / c * .95, v); x.fillRect(q[0] - 2.5, q[1] - 3, 5, 6); } } a += l * 1.04; }
    x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.arc(W[0], W[1], W[2] - 10, 0, V); x.fill(); x.fillStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.arc(W[0], W[1], W[2] - 10, PI, V); x.stroke();
    // ruas da curva e a pegada enorme
    for (let i = 1; i < 11; i++) { x.globalAlpha = .75 - i * .05; x.lineWidth = 2.4; x.beginPath(); x.arc(W[0], W[1], W[2] - 10 - i * i * 2.1 - i * 5, PI, V); x.stroke(); } x.globalAlpha = .5; for (let i = -9; i < 10; i++) { const a = -PI / 2 + i * .045; x.beginPath(); x.moveTo(...sup(a).map((v, k) => W[k] + (v - W[k]) * .99)); x.lineTo(...sup(a).map((v, k) => W[k] + (v - W[k]) * .7)); x.stroke(); }
    x.globalAlpha = 1; for (const [X, Y, e] of [[560, 790, 1]]) { const p = [[-86, 44], [-74, -34], [74, -34], [86, 44]].map(([a, b]) => [X + a * e, Y + b * e]); peca(x, p, 5); hachura(x, p, -.6, 9, 3, .8); for (const s of [-50, 0, 50]) peca(x, [[X + s - 19, Y - 40], [X + s, Y - 82], [X + s + 19, Y - 40]], 5, .9); for (let i = 0; i < 9; i++) { const a = -PI * i / 8; racha(x, r, X + cos(a) * 98, Y + 20 + sin(a) * 74, a, 80, 8); } }
  },

  // A parede por dentro: toca de rei em arco, rede no lugar da teia e súditos nas frestas
  ratirano(x, r) {
    const cx = 360, cy = 392, RX = 276, RY = 268, arco = (k, a) => [cx + cos(a) * (RX + k), cy + sin(a) * (RY + k)];
    // tijolos
    for (let j = 0; j < 23; j++) for (let i = -1; i < 9; i++) { const a = i * 92 + (j % 2 ? 46 : 0), b = j * 40 + 2, d = () => r() * 4 - 2, p = [[a + 4 + d(), b + 4 + d()], [a + 88 + d(), b + 4 + d()], [a + 88 + d(), b + 36 + d()], [a + 4 + d(), b + 36 + d()]]; x.globalAlpha = .62; peca(x, p, 2.6); const t = r(); if (t < .3) hachura(x, p, -.7, 7, 2, .8); else if (t < .5) hachura(x, [[a + 4, b + 24], [a + 88, b + 24], [a + 88, b + 36], [a + 4, b + 36]], 0, 5, 2, .8); }
    // vão escuro da toca
    const boca = k => { const p = []; for (let i = 0; i <= 40; i++) p.push(arco(k, PI + PI * i / 40)); return [...p, [cx + RX + k, 930], [cx - RX - k, 930]]; };
    x.globalAlpha = 1; peca(x, boca(52), 5); x.save(); via(x, boca(0)); x.clip();
    // rede: raios e malhas, com nós acesos
    const n = 22, nos = []; for (let k = 0; k < 5; k++) { const linha = []; for (let i = 0; i <= n; i++) { const a = PI * .7 + PI * 1.6 * i / n, d = 120 + k * 42 + (r() - .5) * 12; linha.push([cx + cos(a) * d, cy + sin(a) * d * .98]); } nos.push(linha); }
    x.lineWidth = 2.6; for (let i = 0; i <= n; i++) { x.globalAlpha = .75; x.beginPath(); x.moveTo(cx, cy); for (const l of nos) x.lineTo(...l[i]); x.lineTo(...arco(0, PI * .7 + PI * 1.6 * i / n)); x.stroke(); }
    for (const [k, l] of nos.entries()) { x.globalAlpha = .9; for (let i = 0; i < n; i++) { if (r() < .16) continue; x.beginPath(); x.moveTo(...l[i]); const m = [(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2]; x.quadraticCurveTo(m[0] + (cx - m[0]) * .07, m[1] + (cy - m[1]) * .07, ...l[i + 1]); x.stroke(); } x.globalAlpha = 1; for (const [i, p] of l.entries()) if ((i + k) % 2) cheio(x, ...p, 5.5); else disco(x, ...p, 6.5, 3); }
    x.restore();
    // aduelas do arco
    x.globalAlpha = 1; for (let i = 0; i < 19; i++) { const a = PI + PI * i / 19, b = PI + PI * (i + 1) / 19 - .012, m = i === 9 ? 18 : 0, p = [arco(4, a), arco(50 + m, a), arco(50 + m, b), arco(4, b)]; peca(x, p, 4.5); if (i % 2) hachura(x, p, (a + b) / 2, 7, 2.6, .85); else hachura(x, [arco(4, a), arco(18, a), arco(18, b), arco(4, b)], (a + b) / 2 + PI / 2, 5, 2, .9); }
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) { const a = cx + s * (RX + 4), b = cx + s * (RX + 50), y = cy + 5 + j * 58, p = [[a, y], [b, y], [b, y + 52], [a, y + 52]]; peca(x, p, 4.5); if (j % 2) hachura(x, p, 0, 7, 2.6, .85); else hachura(x, [[a, y], [a + s * 14, y], [a + s * 14, y + 52], [a, y + 52]], PI / 2, 5, 2, .9); }
    // súdito espiando de um buraco na parede
    const rato = (X, Y, e, s) => { x.save(); x.translate(X, Y); x.scale(e * s, e); const b = Array.from({ length: 18 }, (_, i) => pol(0, 0, 62 * (i % 2 ? .9 : 1.08) + r() * 6, i * V / 18)); x.globalAlpha = 1; peca(x, b, 5.5);
      for (let i = 0; i < 18; i += 2) racha(x, r, ...b[i], i * V / 18, 26, 6);
      for (const q of [-1, 1]) { x.save(); x.translate(q * 31, -22); x.rotate(q * .5); x.fillStyle = '#000'; x.beginPath(); x.ellipse(0, 0, 16, 23, 0, 0, V); x.fill(); x.lineWidth = 4.5; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 3, 8, 13, 0, 0, V); x.fill(); x.restore(); }
      x.beginPath(); x.moveTo(-31, -10); x.quadraticCurveTo(-22, -31, 0, -30); x.quadraticCurveTo(22, -31, 31, -10); x.quadraticCurveTo(25, 14, 9, 38); x.quadraticCurveTo(0, 46, -9, 38); x.quadraticCurveTo(-25, 14, -31, -10); x.fillStyle = '#000'; x.fill(); x.lineWidth = 4.5; x.stroke(); x.fillStyle = '#fff';
      for (const q of [-1, 1]) { x.beginPath(); x.moveTo(q * 5, 4); x.quadraticCurveTo(q * 10, -13, q * 25, -13); x.quadraticCurveTo(q * 22, 7, q * 5, 4); x.fill(); x.lineWidth = 2.6; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(q * 12, 27 + i * 3); x.quadraticCurveTo(q * 30, 18 + i * 9, q * 47, 18 + i * 11); x.stroke(); } } x.beginPath(); x.ellipse(0, 33, 8, 6, 0, 0, V); x.fill(); x.fillRect(-6, 44, 5, 10); x.fillRect(1, 44, 5, 10); x.restore(); };
    rato(86, 170, .68, 1); rato(634, 180, .68, -1);
    // cabos que entram pela parede
    const cabo = p => { for (const [l, c] of [[17, '#000'], [13, '#fff'], [6, '#000']]) { x.lineWidth = l; x.strokeStyle = c; x.beginPath(); x.moveTo(p[0], p[1]); x.bezierCurveTo(...p.slice(2)); x.stroke(); } x.strokeStyle = '#fff'; };
    cabo([-10, 262, 40, 250, 14, 330, 26, 400]); cabo([26, 400, 40, 480, 0, 520, 20, 600]); cabo([730, 262, 680, 250, 706, 330, 694, 400]); cabo([694, 400, 680, 480, 720, 520, 700, 600]);
    cabo([128, 96, 220, 118, 250, 60, 360, 84]); cabo([592, 96, 500, 118, 470, 60, 360, 84]);
  },

  // Paredão de caixas de som e a vidraça que estoura na primeira nota
  bumbarulho(x, r) {
    const cx = 350, cy = 440;
    // caixas de som nas laterais
    const falante = (X, Y, R) => { x.globalAlpha = 1; disco(x, X, Y, R, 5); for (let i = 0; i < 8; i++) cheio(x, ...pol(X, Y, R * .91, i * V / 8 + .2), R * .045); disco(x, X, Y, R * .82, 4); for (let i = 0; i < 4; i++) { x.globalAlpha = .95 - i * .1; x.lineWidth = 3.4; x.beginPath(); x.arc(X, Y, R * (.74 - i * .085), 0, V); x.stroke(); } x.globalAlpha = .8; x.lineWidth = 2.4; x.beginPath(); for (let i = 0; i < 30; i++) { const a = i * V / 30; x.moveTo(...pol(X, Y, R * .44, a)); x.lineTo(...pol(X, Y, R * (i % 2 ? .6 : .74), a)); } x.stroke(); x.globalAlpha = 1; disco(x, X, Y, R * .3, 4); x.beginPath(); x.arc(X, Y, R * .19, PI * .9, PI * 1.7); x.lineWidth = R * .08; x.stroke(); };
    const caixa = (X, Y, L, A) => { peca(x, [[X, Y], [X + L, Y], [X + L, Y + A], [X, Y + A]], 6); x.lineWidth = 2.4; x.strokeRect(X + 8, Y + 8, L - 16, A - 16); };
    for (const s of [0, 1]) { const X = s ? 566 : 28, m = X + 63; caixa(X, 108, 126, 122); falante(m, 169, 52); caixa(X, 236, 126, 66); for (const k of [32, 94]) falante(X + k, 269, 24); caixa(X, 308, 126, 134); falante(m, 375, 56); caixa(X, 448, 126, 134); falante(m, 515, 56); caixa(X, 588, 126, 130); falante(m, 653, 55); }
    // vidraça estourada: cacos em leque que se afastam conforme voam
    const N = 15, ang = Array.from({ length: N + 1 }, (_, i) => PI * (1.06 + .88 * (i + (i && i < N ? (r() - .5) * .5 : 0)) / N)), rai = [140, 236, 322, 410, 500];
    const malha = ang.map(a => rai.map(R => pol(cx, cy, R + (r() - .5) * 34, a + (r() - .5) * .05)));
    for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { const q = [malha[i][k], malha[i][k + 1], malha[i + 1][k + 1], malha[i + 1][k]], t = r(), tri = t < .3 ? [q[0], q[1], q[2]] : t < .6 ? [q[1], q[2], q[3]] : q, mx = tri.reduce((s, p) => s + p[0], 0) / tri.length, my = tri.reduce((s, p) => s + p[1], 0) / tri.length, d = Math.hypot(mx - cx, my - cy); if ((mx < 168 || mx > 552) && my > 90) continue; const g = (r() - .5) * k * .22, e = .95 - k * .055, sx = (mx - cx) / d * k * 7, sy = (my - cy) / d * k * 7, p = tri.map(([a, b]) => { a = (a - mx) * e; b = (b - my) * e; return [mx + sx + a * cos(g) - b * sin(g), my + sy + a * sin(g) + b * cos(g)]; }); x.globalAlpha = 1; peca(x, p, 4); const c = r(); if (c < .3) { via(x, p); x.globalAlpha = .92; x.fill(); } else if (c < .72) hachura(x, p, -.9, 8, 2.4, .8); else { const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; x.globalAlpha = .9; via(x, [p[0], m, p[2]]); x.fill(); } }
    // palco: ondas do grave no piso
    x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.ellipse(360, 800, 470, 130, 0, 0, V); x.fill(); x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { x.globalAlpha = 1 - i * .08; x.lineWidth = 6 - i * .45; x.beginPath(); x.ellipse(360, 800, 470 - i * 50, 130 - i * 14, 0, 0, V); x.stroke(); }
  },
};
