/* Gravuras do bloco neon-c: Turbinix, Latagiga, Tartanque e Trilhomotiva */
const PI = Math.PI, T2 = PI * 2, C = Math.cos, S = Math.sin;
const cam = (x, p, f = true) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (f) x.closePath(); };
const linha = (x, p, w, f = false) => { cam(x, p, f); x.lineWidth = w; x.stroke(); };
// forma opaca: apaga o que está atrás e contorna
const peca = (x, w, cor = '#000') => { const a = x.globalAlpha; x.globalAlpha = 1; x.fillStyle = cor; x.fill(); x.globalAlpha = a; x.fillStyle = '#fff'; if (w) { x.lineWidth = w; x.stroke(); } };
const placa = (x, p, w, cor) => { cam(x, p); peca(x, w, cor); };
const circ = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, T2); };
const em = (x, a, b, g, e, f) => { x.save(); x.translate(a, b); x.rotate(g); x.scale(e, e); f(); x.restore(); };
// hachura dentro do caminho atual
const hachura = (x, cx, cy, raio, ang, passo, w) => { x.save(); x.clip(); x.translate(cx, cy); x.rotate(ang); x.beginPath(); for (let i = -raio; i <= raio; i += passo) { x.moveTo(-raio, i); x.lineTo(raio, i); } x.lineWidth = w; x.stroke(); x.restore(); };
const estrela = (x, a, b, n, R, q, g = 0) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const k = i % 2 ? q : R, t = g + i * PI / n; x.lineTo(a + C(t) * k, b + S(t) * k); } x.closePath(); };
const base = x => { x.lineJoin = x.lineCap = 'round'; x.strokeStyle = x.fillStyle = '#fff'; };

function despertador(x, a, b, g, e) {
  em(x, a, b, g, e, () => {
    for (const s of [-1, 1]) { linha(x, [[s * 24, 38], [s * 38, 58]], 9); em(x, s * 33, -43, s * .65, 1, () => { x.beginPath(); x.arc(0, 0, 22, PI, 0); x.closePath(); peca(x, 4, '#fff'); }); }
    linha(x, [[0, -46], [0, -66]], 5); x.beginPath(); x.arc(0, -68, 9, 0, T2); peca(x, 4);
    circ(x, 0, 0, 50); peca(x, 6); circ(x, 0, 0, 39); x.lineWidth = 2.5; x.stroke();
    for (let i = 0; i < 12; i++) { const t = i * PI / 6, k = i % 3 ? 32 : 27; linha(x, [[C(t) * k, S(t) * k], [C(t) * 36, S(t) * 36]], i % 3 ? 2.5 : 5); }
    linha(x, [[0, 0], [0, -24]], 5); linha(x, [[0, 0], [-15, 9]], 6); circ(x, 0, 0, 5); x.fill();
    for (const s of [-1, 1]) for (const k of [70, 84]) { x.beginPath(); x.arc(0, -10, k, s < 0 ? PI * 1.02 : -.55, s < 0 ? PI * 1.2 : -.06); x.lineWidth = 4; x.stroke(); }
  });
}

function hidrante(x, a, b, e) {
  em(x, a, b, 0, e, () => {
    x.beginPath(); x.rect(-30, -14, 60, 14); peca(x, 5);
    x.beginPath(); x.rect(-21, -82, 42, 68); peca(x, 5);
    for (const s of [-1, 1]) { x.beginPath(); x.rect(s < 0 ? -36 : 21, -66, 15, 24); peca(x, 4, '#fff'); }
    x.beginPath(); x.arc(0, -86, 24, PI, 0); x.closePath(); peca(x, 5); x.beginPath(); x.rect(-28, -90, 56, 10); peca(x, 4, '#fff');
    x.beginPath(); x.rect(-7, -122, 14, 13); peca(x, 4);
    circ(x, 0, -53, 11); peca(x, 4); circ(x, 0, -53, 4); x.fill(); linha(x, [[-12, -30], [-12, -22]], 3); linha(x, [[0, -30], [0, -22]], 3); linha(x, [[12, -30], [12, -22]], 3);
  });
}

function missil(x, a, b, g, e, dobra = 0) {
  em(x, a, b, g, e, () => { // aponta para +x; dobra = o bico amassado contra o casco
    x.beginPath(); x.moveTo(-70, -18); x.lineTo(20, -18); x.lineTo(28, 0); x.lineTo(20, 18); x.lineTo(-70, 18); x.closePath(); peca(x, 5);
    x.beginPath(); x.rect(-48, -18, 12, 36); x.fill(); x.beginPath(); x.rect(-28, -18, 5, 36); x.fill(); for (let i = 7; i < 18; i += 5) linha(x, [[-16, i], [18, i]], 2);
    for (const s of [-1, 1]) placa(x, [[-52, s * 18], [-76, s * 42], [-92, s * 42], [-76, s * 18]], 5, '#fff');
    x.beginPath(); x.rect(-84, -12, 14, 24); peca(x, 4);
    em(x, 22, 0, dobra, 1, () => { x.beginPath(); x.moveTo(-4, -18); x.quadraticCurveTo(38, -14, 46, 0); x.quadraticCurveTo(38, 14, -4, 18); x.closePath(); peca(x, 5, '#fff'); });
    if (dobra) for (const k of [-10, 0, 10]) linha(x, [[8, k - 6], [16, k], [8, k + 6]], 2.5);
  });
}

function engrenagem(x, a, b, R, n, g) {
  x.beginPath(); for (let i = 0; i < n; i++) { const p = T2 / n, t = g + i * p; for (const [k, q] of [[-.28, .84], [-.18, 1], [.18, 1], [.28, .84]]) x.lineTo(a + C(t + k * p) * R * q, b + S(t + k * p) * R * q); } x.closePath(); peca(x, 5);
  circ(x, a, b, R * .64); x.lineWidth = 3; x.stroke();
  for (let i = 0; i < 5; i++) { const t = g + i * T2 / 5; linha(x, [[a + C(t) * R * .2, b + S(t) * R * .2], [a + C(t) * R * .62, b + S(t) * R * .62]], 8); } circ(x, a, b, R * .2); peca(x, 5);
}

export default {
  // o céu é uma vidraça: ele atravessa a barreira do som, o sol entra pelo rombo e a cidade acorda
  turbinix(x, r) {
    base(x); const cx = 365, cy = 385, N = 30, F = [1, 1.2, 1.5, 1.95, 2.7], g = [];
    for (let i = 0; i < N; i++) { const t = i * T2 / N + (r() - .5) * .1, k = i % 2 ? .93 : 1.07; g.push(F.map((f, j) => { const u = t + (j ? (r() - .5) * .09 : 0), q = f * (j ? 1 + (r() - .5) * .1 : k); return [cx + C(u) * 325 * q, cy + S(u) * 268 * q]; })); }
    // sol dentro do rombo
    x.save(); cam(x, g.map(p => p[0])); x.clip(); x.globalAlpha = .5; for (let i = 0; i < 36; i++) { const t = i * T2 / 36; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + C(t) * 520, cy + S(t) * 520); x.lineTo(cx + C(t + .085) * 520, cy + S(t + .085) * 520); x.fill(); } x.restore();
    // rachaduras
    for (let i = 0; i < N; i++) { const a = g[i], b = g[(i + 1) % N];
      x.globalAlpha = .95; linha(x, a.slice(0, 3), 4); x.globalAlpha = .6; linha(x, a.slice(2), 2.5);
      for (let j = 1; j < 4; j++) if (r() < .86) { x.globalAlpha = [0, .9, .7, .5][j]; linha(x, [a[j], b[j]], 4.4 - j * .8); }
      for (let j = 0; j < 4; j++) { const q = r(); if (q > .5) continue; const c = [a[j], a[j + 1], b[j + 1], b[j]], mx = (c[0][0] + c[2][0]) / 2, my = (c[0][1] + c[2][1]) / 2; x.globalAlpha = .8 - j * .13; if (q < .13) { cam(x, [c[0], c[1], c[3]]); x.fill(); } else { cam(x, q < .32 ? c : [c[1], c[2], c[3]]); hachura(x, mx, my, 170, -.75, 9, 2.2); } }
    }
    x.globalAlpha = 1; linha(x, g.map(p => p[0]), 8, true);
    // cacos arremessados
    for (const [a, b, e, u] of [[88, 168, 42, .5], [345, 118, 27, 2], [455, 150, 36, 1.1], [634, 196, 44, 2.7], [66, 262, 20, 1.9], [520, 650, 26, .3], [204, 598, 20, 1.2]]) em(x, a, b, u, e / 40, () => { const p = [[-44, -10], [6, -34], [40, 4], [-4, 30]]; placa(x, p, 6); cam(x, [p[0], p[1], [-2, 2]]); x.fill(); cam(x, [p[2], p[3], [-2, 2]]); hachura(x, 0, 0, 60, .2, 8, 2.5); linha(x, [p[0], [-2, 2], p[2]], 3); });
    // cidade levando o susto
    const pr = (a, l, h, g0) => em(x, a, 900, g0, 1, () => { x.beginPath(); x.rect(-l / 2, -h, l, h + 20); peca(x, 5); for (let j = 0; j < h / 34 - 1; j++) for (let i = 0; i < 3; i++) if (r() < .72) { x.beginPath(); x.rect(-l / 2 + 10 + i * (l - 14) / 3, -h + 14 + j * 34, (l - 14) / 3 - 7, 18); r() < .7 ? x.fill() : (x.lineWidth = 2, x.stroke()); } });
    pr(118, 80, 215, -.05); pr(40, 84, 258, -.11); pr(565, 78, 190, .05); pr(660, 90, 250, .1); pr(200, 74, 165, -.02); pr(505, 74, 160, .02);
    despertador(x, 98, 596, -.25, .66); despertador(x, 614, 664, .22, .9);
  },

  // a lua tem a marca da pata dele; a cidade é o quintal, com osso, bolinha, hidrante no telhado e guia no poste
  latagiga(x, r) {
    base(x); const cx = 350, cy = 385, R = 305;
    for (let i = 0; i < 50; i++) { const a = r() * 720, b = r() * 480, q = r(); x.globalAlpha = .5 + r() * .5; q < .2 ? estrela(x, a, b, 4, 9, 2.5) : circ(x, a, b, 1.3 + r() * 1.8); x.fill(); } x.globalAlpha = 1;
    // lua hachurada, com a pata em cratera
    circ(x, cx, cy, R); peca(x, 0); x.globalAlpha = .5; x.save(); circ(x, cx, cy, R - 12); hachura(x, cx, cy, R, -.35, 13, 2.5); x.restore(); x.globalAlpha = 1;
    for (const [a, b, w, h, g] of [[0, 70, 92, 74, 0], [-128, -20, 36, 52, -.5], [-48, -92, 38, 56, -.14], [48, -92, 38, 56, .14], [128, -20, 36, 52, .5]]) { x.beginPath(); x.ellipse(cx + a, cy + b, w, h, g, 0, T2); peca(x, 7); x.beginPath(); x.ellipse(cx + a, cy + b, w - 14, h - 14, g, 0, T2); x.fill(); }
    circ(x, cx, cy, R); x.lineWidth = 8; x.stroke(); circ(x, cx, cy, R + 14); x.lineWidth = 2.5; x.stroke();
    // osso
    em(x, 98, 146, -.42, 1, () => { const osso = (w, c) => { x.strokeStyle = x.fillStyle = c; linha(x, [[-26, 0], [26, 0]], 15 + w * 2); for (const s of [-1, 1]) for (const v of [-1, 1]) { circ(x, s * 32, v * 9, 11 + w); x.fill(); } }; osso(13, '#000'); osso(6, '#fff'); osso(1.5, '#000'); x.strokeStyle = x.fillStyle = '#fff'; linha(x, [[-20, -2], [16, -2]], 3); });
    // bolinha arremessada
    em(x, 392, 136, .5, 1, () => { circ(x, 0, 0, 38); peca(x, 0); circ(x, 0, 0, 27); peca(x, 0, '#fff'); x.save(); circ(x, 0, 0, 27); x.clip(); x.strokeStyle = '#000'; x.lineWidth = 6; for (const s of [-1, 1]) { circ(x, s * 33, 0, 22); x.stroke(); } x.restore(); });
    for (const [k, l] of [[-13, 62], [0, 84], [13, 56]]) linha(x, [[352, 134 + k], [352 - l, 144 + k * 1.25]], 5);
    // prédios
    const pr = (a, b, l, w, al) => { x.globalAlpha = al; x.beginPath(); x.rect(a, b, l, 920 - b); peca(x, w); const n = Math.round(l / 26), p = (l - 10) / n; for (let y = b + 18; y < 880; y += 32) for (let i = 0; i < n; i++) if (r() < .66) { x.beginPath(); x.rect(a + 9 + i * p, y, p - 8, 17); x.fill(); } x.globalAlpha = 1; };
    pr(72, 392, 70, 4, .6); pr(142, 470, 80, 4, .5); pr(560, 440, 84, 4, .5); pr(-6, 340, 112, 6, 1); x.beginPath(); x.rect(-10, 328, 122, 14); peca(x, 5, '#fff'); hidrante(x, 78, 328, .84);
    x.translate(-33, 24);
    // poste com a guia enrolada
    x.beginPath(); x.rect(658, 236, 22, 680); peca(x, 6); for (let y = 250; y < 900; y += 14) linha(x, [[672, y], [679, y]], 2.5);
    x.beginPath(); x.rect(648, 224, 42, 16); peca(x, 5, '#fff'); x.beginPath(); x.moveTo(644, 222); x.lineTo(632, 158); x.lineTo(706, 158); x.lineTo(694, 222); x.closePath(); peca(x, 6); placa(x, [[622, 158], [669, 122], [716, 158]], 5, '#fff'); circ(x, 669, 193, 15); x.fill(); for (let i = 0; i < 9; i++) { const t = i * T2 / 9; linha(x, [[669 + C(t) * 20, 193 + S(t) * 20], [669 + C(t) * 25, 193 + S(t) * 25]], 3); }
    const guia = f => { x.beginPath(); f(); x.strokeStyle = '#fff'; x.lineWidth = 22; x.stroke(); x.strokeStyle = '#000'; x.lineWidth = 13; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.setLineDash([8, 7]); x.stroke(); x.setLineDash([]); };
    for (const y of [300, 340, 380]) guia(() => { x.moveTo(645, y + 16); x.quadraticCurveTo(669, y + 20, 693, y - 6); });
    guia(() => { x.moveTo(693, 420); x.bezierCurveTo(730, 470, 700, 520, 696, 560); }); guia(() => { x.ellipse(690, 612, 24, 50, .12, 0, T2); }); x.beginPath(); x.rect(680, 548, 32, 22); peca(x, 4, '#fff');
  },

  // cúpula de casco: a artilharia inteira bate, entorta e vai embora
  tartanque(x, r) {
    base(x); const cx = 380, cy = 520, R = 372;
    // clarões e riscos de tiro ao longe
    x.globalAlpha = .55; for (let i = 0; i < 13; i++) { const t = -PI + .1 + i * (PI - .2) / 12, q = R + 60 + (i % 2) * 40; x.setLineDash([26, 12, 6, 12]); linha(x, [[cx + C(t) * q, cy + S(t) * q], [cx + C(t) * 800, cy + S(t) * 800]], 3); } x.setLineDash([]); x.globalAlpha = 1;
    circ(x, cx, cy, R); peca(x, 0); x.save(); circ(x, cx, cy, R - 10); x.clip();
    // placas do casco, em perspectiva de esfera
    const h = .215, esf = (u, v) => { const q = Math.hypot(u, v), k = q < 1e-6 ? 0 : S(Math.min(q, PI / 2)) / q; return [cx + u * k * (R - 10), cy - 60 + v * k * (R + 50)]; };
    for (let j = -8; j <= 8; j++) for (let i = -7; i <= 7; i++) { const u = (i + (j & 1) / 2) * h * 1.732, v = j * h * 1.5 - .1, q = Math.hypot(u, v); if (q > 1.75) continue; const hx = f => { const p = []; for (let k = 0; k < 6; k++) { const a = PI / 6 + k * PI / 3, b = a + PI / 3; for (let m = 0; m < 3; m++) p.push(esf(u + (C(a) * (3 - m) + C(b) * m) / 3 * h * f, v + (S(a) * (3 - m) + S(b) * m) / 3 * h * f)); } return p; };
      linha(x, hx(.93), 6, true); x.globalAlpha = .8; linha(x, hx(.72), 3, true); linha(x, hx(.54), 2.5, true); const p = hx(.36); cam(x, p); if ((i * 2 + j + 60) % 3 === 0) x.fill(); else hachura(x, ...esf(u, v), 60, -.7, 7, 2.2); x.globalAlpha = 1;
      const c = hx(.83); for (let k = 0; k < 6; k++) { circ(x, ...c[k * 3], 3.2); x.fill(); } }
    x.restore(); circ(x, cx, cy, R); x.lineWidth = 9; x.stroke(); circ(x, cx, cy, R + 13); x.lineWidth = 3; x.stroke();
    // pancadas
    const bate = (t, e) => { const a = cx + C(t) * R, b = cy + S(t) * R; estrela(x, a, b, 11, 66 * e, 34 * e, t); peca(x, 5); estrela(x, a, b, 9, 40 * e, 18 * e, t + .2); x.fill(); };
    bate(-2.237, .78); bate(-.853, .8); bate(-1.42, .66);
    missil(x, 103, 164, .93, .72, -1.0); missil(x, 650, 170, PI - 1.15, .72, 1.0);
    // o que ricocheteou
    x.setLineDash([12, 10]); x.beginPath(); x.moveTo(440, 140); x.quadraticCurveTo(470, 78, 512, 112); x.lineWidth = 4; x.stroke(); x.beginPath(); x.moveTo(120, 252); x.quadraticCurveTo(62, 270, 66, 350); x.stroke(); x.setLineDash([]);
    missil(x, 532, 150, 1.0, .58, .7); missil(x, 70, 396, 1.75, .56, -.8);
    // chão: sucata fincada
    x.beginPath(); x.moveTo(-10, 660); x.lineTo(90, 640); x.lineTo(630, 640); x.lineTo(730, 660); x.lineTo(730, 910); x.lineTo(-10, 910); x.closePath(); peca(x, 6);
    for (let i = 0; i < 9; i++) { const y = 672 + i * i * 3.4; x.globalAlpha = .8; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = 360 + s * (90 + k * 42) * (1 + i * .16), l = 15 * (1 + i * .16); linha(x, [[a - l, y], [a + l, y + 5]], 3 + i * .5); } } x.globalAlpha = 1;
    missil(x, 74, 606, 1.95, .62, .5);
  },

  // relógio de estação feito de trilho: os dormentes são os minutos e o trem-centopeia é o ponteiro
  trilhomotiva(x, r) {
    base(x); const cx = 360, cy = 405, A = 302, B = 300, pt = (t, k = 0) => { const a = C(t) / A, b = S(t) / B, n = Math.hypot(a, b); return [cx + C(t) * A + a / n * k, cy + S(t) * B + b / n * k]; };
    // raios do mostrador
    x.globalAlpha = .45; for (let i = 0; i < 60; i++) { const t = i * T2 / 60; if (i % 5) linha(x, [pt(t, -34), pt(t, -34 - (i % 5 === 2 ? 0 : 60))], 2.5); } x.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const t = i * T2 / 12; placa(x, [pt(t - .035, -32), pt(t + .035, -32), pt(t + .022, -92), pt(t - .022, -92)], 0, '#fff'); }
    // engrenagens do tempo nos cantos
    engrenagem(x, 62, 104, 66, 12, .1); engrenagem(x, 660, 104, 66, 12, .25); engrenagem(x, 60, 560, 60, 11, .2); engrenagem(x, 664, 566, 60, 11, 0);
    // trilho
    const anel = (k, w, cor) => { x.beginPath(); for (let i = 0; i <= 160; i++) x.lineTo(...pt(i * T2 / 160, k)); x.closePath(); x.strokeStyle = cor; x.lineWidth = w; x.stroke(); x.strokeStyle = '#fff'; };
    anel(0, 52, '#000'); for (let i = 0; i < 60; i++) { const t = i * T2 / 60; linha(x, [pt(t, -22), pt(t, 22)], 8); } for (const k of [-11, 11]) { anel(k, 12, '#000'); anel(k, 6, '#fff'); }
    // vagões-segmentos com patas, subindo pela esquerda e descendo pela direita
    const vagao = (a, b, n, e, cabeca) => { em(x, a, b, n, e, () => {
      for (const s of [-24, 0, 24]) linha(x, [[s, -8], [s - 9, 8], [s - 3, 24]], 6);
      linha(x, [[-46, -16], [46, -16]], 8);
      x.beginPath(); if (cabeca) { x.moveTo(-36, -8); x.lineTo(-36, -62); x.lineTo(-4, -62); x.lineTo(-4, -44); x.lineTo(30, -44); x.quadraticCurveTo(46, -28, 36, -8); } else { x.moveTo(-36, -8); x.lineTo(-36, -44); x.quadraticCurveTo(0, -66, 36, -44); x.lineTo(36, -8); } x.closePath(); peca(x, 5);
      if (cabeca) { x.beginPath(); x.rect(-28, -54, 16, 16); x.fill(); x.beginPath(); x.moveTo(12, -44); x.lineTo(8, -68); x.lineTo(30, -68); x.lineTo(26, -44); x.closePath(); peca(x, 4, '#fff'); circ(x, 28, -28, 6); x.fill(); placa(x, [[38, -20], [62, -4], [36, -4]], 4, '#fff'); }
      else for (const s of [-25, -7, 11]) { x.beginPath(); x.rect(s, -40, 14, 15); x.fill(); }
      linha(x, [[-34, -18], [36, -18]], 3); for (const s of [-20, 18]) { circ(x, s, -7, 9); peca(x, 4); circ(x, s, -7, 3); x.fill(); } }); };
    for (let i = 0; i < 13; i++) { const t = -PI * 1.1 + i * .31; vagao(...pt(t, 14), t + PI / 2, 1.08, i === 12); }
    // viaduto: a mesma composição passa por baixo dele, em pé
    x.beginPath(); x.rect(-10, 704, 740, 206); peca(x, 0);
    for (let a = 0; a <= 720; a += 120) { x.beginPath(); x.moveTo(a + 10, 910); x.lineTo(a + 10, 800); x.arc(a + 60, 800, 50, PI, 0); x.lineTo(a + 110, 910); x.lineWidth = 5; x.stroke(); for (let i = 0; i < 5; i++) { const t = PI + (i + .5) * PI / 5; linha(x, [[a + 60 + C(t) * 52, 800 + S(t) * 52], [a + 60 + C(t) * 62, 800 + S(t) * 62]], 3); } }
    for (let a = 6; a < 720; a += 22) linha(x, [[a, 712], [a, 728]], 8); linha(x, [[-10, 705], [730, 705]], 7); linha(x, [[-10, 732], [730, 732]], 5);
    for (const [i, a] of [-6, 90, 186, 282, 378, 474].entries()) vagao(a, 684, 0, 1.08, i === 5);
    for (const [a, b, q] of [[478, 612, 9], [458, 602, 13], [430, 596, 10]]) { circ(x, a, b, q); peca(x, 4); }
  },
};
