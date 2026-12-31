// Fundos exclusivos do bloco gelo-d: avalancor, ursoberbo, nevastador, cervinverno
const T = Math.PI * 2;
const reta = (pts, fecha = true) => { const p = new Path2D(); pts.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); if (fecha) p.closePath(); return p; };
const curva = (pts, fecha = false) => { // passa por todos os pontos
  const p = new Path2D(), n = pts.length, g = i => fecha ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  p.moveTo(...pts[0]);
  for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (fecha) p.closePath(); return p;
};
const bola = (a, b, s) => { const p = new Path2D(); p.arc(a, b, s, 0, T); return p; };
const tinta = (x, p, cor, a = 1) => { x.globalAlpha = a; x.fillStyle = cor ? '#fff' : '#000'; x.fill(p); };
const traco = (x, p, w, a = 1, cor = 1) => { x.globalAlpha = a; x.lineWidth = w; x.strokeStyle = cor ? '#fff' : '#000'; x.stroke(p); };
const vulto = (x, p, w, a = 1) => { tinta(x, p, 0); traco(x, p, w, a); };
const dentro = (x, p, f) => { x.save(); x.clip(p); f(); x.restore(); };
const pronto = x => { x.lineCap = x.lineJoin = 'round'; };
const espelha = (x, f) => { f(); x.save(); x.translate(720, 0); x.scale(-1, 1); f(); x.restore(); };
// linhas paralelas dentro de uma forma
const hachura = (x, p, [x0, y0, x1, y1], inc, passo, w, a, cor = 1) => dentro(x, p, () => {
  const h = new Path2D(), d = (y1 - y0) * inc; for (let u = x0 - Math.abs(d); u < x1 + Math.abs(d); u += passo) { h.moveTo(u, y0); h.lineTo(u + d, y1); } traco(x, h, w, a, cor);
});
const pinheiro = (x, a, b, h, ang = 0, al = 1) => { // base em (a,b)
  x.save(); x.translate(a, b); x.rotate(ang);
  vulto(x, reta([[-h * .05, 0], [-h * .05, -h * .2], [h * .05, -h * .2], [h * .05, 0]]), 2.5, al);
  for (let i = 0; i < 3; i++) { const y = -h * (.14 + i * .24), l = h * (.3 - i * .07), t = y - h * .38;
    const p = reta([[-l, y], [-l * .5, y - h * .05], [0, y + h * .02], [l * .5, y - h * .05], [l, y], [0, t]]); vulto(x, p, 2.5, al);
    tinta(x, reta([[0, t], [l * .55, y - h * .17], [l * .2, y - h * .2], [0, y - h * .13], [-l * .25, y - h * .22], [-l * .5, y - h * .17]]), 1, al); }
  x.restore();
};
const floco = (x, a, b, s, w, al = 1, rot = 0) => {
  const p = new Path2D();
  for (let i = 0; i < 6; i++) { const t = rot + i * T / 6, c = Math.cos(t), n = Math.sin(t), q = (u, v) => [a + (c * u - n * v) * s, b + (n * u + c * v) * s];
    p.moveTo(a, b); p.lineTo(...q(1, 0));
    for (const [u, l] of [[.42, .22], [.68, .26]]) { p.moveTo(...q(u + l * .8, l)); p.lineTo(...q(u, 0)); p.lineTo(...q(u + l * .8, -l)); } }
  traco(x, p, w, al);
};

// ---------- avalancor: as montanhas em disparada ----------
function montanha(x, px, py, w, h, al, lw, fx = 0) {
  const P = (u, v) => [px + u * w, py + v * h];
  const corpo = reta([[-.04, 0], [-.15, .1], [-.1, .17], [-.2, .27], [-.2, .36], [-.34, .5], [-.36, .64], [-.5, .8], [-.56, 1.1], [-1.6, 5], [3.6, 5], [1.05, 1.15], [.74, .82], [.6, .66], [.52, .5], [.36, .38], [.31, .26], [.17, .16], [.1, .05]].map(q => P(...q)));
  vulto(x, corpo, lw, al);
  const sombra = reta([[.1, .05], [.13, .22], [.24, .34], [.26, .5], [.4, .66], [.42, .84], [.56, 1.1], [2, 5], [4, 5], [1.2, .9], [1, .5], [.3, 0]].map(q => P(...q)));
  dentro(x, corpo, () => hachura(x, sombra, [px - w, py, px + w * 3.6, py + h * 5], -.55, 9, 2, al * .7));
  const neve = reta([[-.04, 0], [-.15, .1], [-.1, .17], [-.17, .245], [-.09, .23], [-.05, .29], [.01, .21], [.07, .27], [.12, .2], [.2, .27], [.25, .21], [.17, .16], [.1, .05]].map(q => P(...q)));
  tinta(x, neve, 1, al);
  // cara de poucos amigos
  for (const s of [-1, 1]) {
    const e = (u, v) => P(fx + s * u, v);
    const olho = reta([e(.035, .435), e(.2, .345), e(.215, .42), e(.13, .47)]); tinta(x, olho, 1, al);
    tinta(x, bola(...P(fx + s * .115 - .012, .425), w * .026), 0);
    traco(x, reta([e(.02, .4), e(.21, .305)], false), lw * 1.5, al);
  }
  const boca = reta([P(fx - .2, .58), P(fx - .06, .53), P(fx + .07, .53), P(fx + .2, .57), P(fx + .17, .7), P(fx, .75), P(fx - .19, .71)]);
  tinta(x, boca, 0); hachura(x, boca, [px - w, py, px + w, py + h], .1, 8, 1.6, al * .45); traco(x, boca, lw * .8, al);
  dentro(x, boca, () => { for (let i = 0; i < 5; i++) { const u = fx - .2 + i * .08; tinta(x, reta([P(u, .5), P(u + .08, .5), P(u + .04, .625)]), 1, al); tinta(x, reta([P(u + .04, .78), P(u + .12, .78), P(u + .08, .665)]), 1, al); } });
}
function rolo(x, a, b, s, al = 1, g = 0) { // bola de neve da avalanche
  vulto(x, bola(a, b, s), 4, al); const p = new Path2D();
  for (let i = 0; i <= 40; i++) { const t = g + i / 40 * T * 1.35, q = s * (.8 - i / 40 * .62); p[i ? 'lineTo' : 'moveTo'](a + Math.cos(t) * q, b + Math.sin(t) * q); }
  traco(x, p, 3, al * .85);
  dentro(x, bola(a, b, s), () => { const c = new Path2D(); c.arc(a, b, s * .94, 3.3, 4.9); traco(x, c, s * .2, al); });
}

// ---------- nevastador ----------
function impacto(x, r, a, b, s, alc) { // gelo rachado em volta de uma bola cravada
  const n = 13, raio = [], ang = [];
  for (let i = 0; i < n; i++) { ang.push((i + r() * .55) * T / n); raio.push([1.32 + r() * .2, 1.85 + r() * .35, alc * (.75 + r() * .5)].map(q => q * s)); }
  const q = (i, k) => { const j = (i + n) % n; return [a + Math.cos(ang[j]) * raio[j][k], b + Math.sin(ang[j]) * raio[j][k]]; };
  for (let i = 0; i < n; i++) {
    const m = q(i, 1), f = q(i, 2), d = (r() - .5) * s * .3;
    traco(x, reta([q(i, 0), m, [(m[0] + f[0]) / 2 + d, (m[1] + f[1]) / 2 - d], f], false), 3, .8);
    if (i % 2) { const g = [(m[0] + f[0]) / 2 + d, (m[1] + f[1]) / 2 - d]; traco(x, reta([g, [g[0] + (f[0] - m[0]) * .3 - (f[1] - m[1]) * .3, g[1] + (f[1] - m[1]) * .3 + (f[0] - m[0]) * .3]], false), 2, .6); }
    const caco = reta([q(i, 0), q(i, 1), q(i + 1, 1), q(i + 1, 0)]); vulto(x, caco, 3, .9);
    if (i % 3 === 0) tinta(x, caco, 1, .85); else if (i % 3 === 1) hachura(x, caco, [a - 3 * s, b - 3 * s, a + 3 * s, b + 3 * s], .5, 7, 1.6, .7);
  }
  for (let i = 0; i < n; i++) if (i % 4 !== 2) { // segundo anel de rachaduras
    const u = q(i, 2), v = q(i + 1, 2), k = .8, g = (p, z) => [a + (p[0] - a) * z, b + (p[1] - b) * z]; const A = g(u, k), B = g(v, k);
    traco(x, reta([A, [(A[0] + B[0]) / 2 + (r() - .5) * s * .2, (A[1] + B[1]) / 2 + (r() - .5) * s * .2], B], false), 2.5, .65);
    if (i % 4 === 0) hachura(x, reta([q(i, 1), A, B, q(i + 1, 1)]), [a - 4 * s, b - 4 * s, a + 4 * s, b + 4 * s], -.4, 9, 1.6, .45);
  }
  const c = bola(a, b, s); tinta(x, bola(a, b, s * 1.12), 0); tinta(x, c, 1);
  dentro(x, c, () => { for (let i = 0; i < 7; i++) { const p = new Path2D(); p.arc(a - s * (.18 + i * .09), b - s * (.2 + i * .1), s * (1.02 - i * .015), .15 + i * .05, 1.45 - i * .05); traco(x, p, 4 - i * .35, 1, 0); } });
  for (const [u, v, k] of [[-.35, -.3, .13], [.1, -.5, .08], [-.45, .15, .07]]) traco(x, bola(a + u * s, b + v * s, k * s), 2.5, 1, 0);
}
function torre(x, x0, x1, y, r, alto, px) { // forte de blocos de neve pedindo trégua
  const c = px, L = x1 - x0;
  const m = [[c + 4, y], [c - 3, alto]]; traco(x, reta(m, false), 5);
  const w = 74, d = c < 360 ? 1 : -1, bx = m[1][0], by = alto + 4;
  const pano = new Path2D(); pano.moveTo(bx, by); pano.bezierCurveTo(bx + d * w * .35, by - 20, bx + d * w * .6, by + 20, bx + d * w, by - 4); pano.lineTo(bx + d * w * .86, by + 14); pano.lineTo(bx + d * w * .98, by + 26); pano.lineTo(bx + d * w * .82, by + 48); pano.bezierCurveTo(bx + d * w * .55, by + 66, bx + d * w * .35, by + 28, bx, by + 48); pano.closePath();
  tinta(x, pano, 1); for (const u of [.3, .56]) { const p = new Path2D(); p.moveTo(bx + d * w * u, by + 8); p.quadraticCurveTo(bx + d * w * (u + .1), by + 22, bx + d * w * u, by + 36); traco(x, p, 2.5, 1, 0); }
  const corpo = [[x0, 900], [x0, y + 24]]; const k = L / 5;
  for (let i = 0; i < 5; i++) { const h = i % 2 ? y + 24 : y; corpo.push([x0 + i * k, h], [x0 + (i + 1) * k, h]); } corpo.push([x1, 900]);
  const p = reta(corpo); vulto(x, p, 4);
  dentro(x, p, () => { for (let j = 0, v = y + 24; v < 900; v += 30, j++) { traco(x, reta([[x0, v], [x1, v]], false), 2.5, .75); for (let u = x0 + (j % 2 ? 20 : 42); u < x1; u += 44) { traco(x, reta([[u, v], [u, v + 30]], false), 2.5, .75); if (r() < .22) hachura(x, reta([[u, v], [u + 44, v], [u + 44, v + 30], [u, v + 30]]), [u, v, u + 44, v + 30], .6, 7, 1.6, .7); } } });
}

// ---------- cervinverno ----------
function galho(x, pts, g0, g1, al = 1) { // galho que afina, com neve por cima
  const n = pts.length, A = [], B = [], C = [], N = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = g0 + (g1 - g0) * i / (n - 1), u = -(b[1] - a[1]) / l * w, v = (b[0] - a[0]) / l * w; A.push([pts[i][0] + u, pts[i][1] + v]); B.unshift([pts[i][0] - u, pts[i][1] - v]); }
  const p = curva([...A, ...B], true); vulto(x, p, 3.5, al); return p;
}
function monteNeve(x, a, b, l, h, inc = 0) { // montinho de neve pousado no galho
  x.save(); x.translate(a, b); x.rotate(inc);
  const p = curva([[-l, 2], [-l * .8, -h * .55], [-l * .3, -h], [l * .25, -h * .85], [l * .8, -h * .5], [l, 3], [l * .72, h * .3], [l * .45, 1], [l * .15, h * .55], [-l * .15, 2], [-l * .5, h * .4], [-l * .75, 2]], true);
  traco(x, p, 7, 1, 0); tinta(x, p, 1); x.restore();
}
function folha(x, a, b, s, rot, al = 1) {
  x.save(); x.translate(a, b); x.rotate(rot);
  const p = new Path2D(); p.moveTo(0, -s * 1.1); p.bezierCurveTo(s * .75, -s * .6, s * .75, s * .35, 0, s * .75); p.bezierCurveTo(-s * .75, s * .35, -s * .75, -s * .6, 0, -s * 1.1);
  vulto(x, p, 3, al); const m = new Path2D(); m.moveTo(0, -s * .85); m.lineTo(0, s * .75); m.quadraticCurveTo(0, s * 1.1, s * .25, s * 1.3); traco(x, m, 3, al);
  dentro(x, p, () => { tinta(x, reta([[0, -s * 1.2], [s, -s], [s, s], [0, s]]), 1, al); for (const v of [-.45, -.12, .21]) { traco(x, reta([[0, v * s + s * .2], [-s * .6, v * s - s * .15]], false), 2.2, al); traco(x, reta([[s * .06, v * s + s * .2], [s * .6, v * s - s * .15]], false), 2.5, 1, 0); } }); x.restore();
}

export default {
  avalancor(x, r) {
    pronto(x);
    for (let i = 0; i < 34; i++) { const a = r() * 800 - 40, b = r() * 560 + 40, l = 50 + r() * 110; traco(x, reta([[a, b], [a - l, b + l * .5]], false), 2 + r() * 1.5, .3); }
    montanha(x, 548, 78, 215, 205, .7, 3.5);
    montanha(x, 346, 42, 215, 185, .85, 3.5);
    montanha(x, 106, 74, 215, 300, 1, 5);
    // a avalanche que elas levantam
    for (const [a, b, s, g] of [[700, 420, 46, 1], [585, 540, 34, 2], [650, 515, 50, 0], [706, 570, 48, 4], [545, 610, 40, 3], [612, 600, 44, 1.4], [668, 640, 48, 2.6], [548, 690, 46, 0], [628, 712, 54, 5], [706, 720, 56, 1]]) rolo(x, a, b, s, 1, g);
    pinheiro(x, 672, 600, 84, -.7);
    for (const [a, b, s, g] of [[6, 470, 34, 2], [30, 712, 54, 3], [120, 730, 56, 1], [-4, 640, 38, 0], [210, 745, 54, 4], [300, 740, 50, 2]]) rolo(x, a, b, s, 1, g);
    for (let i = 0; i < 40; i++) { const e = i % 2 ? [[165, 250, 455, 650][i / 2 % 4] + r() * 36, 105 + r() * 110] : [r() * 720, 400 + r() * 290], s = 2 + r() * 5; tinta(x, bola(...e, s + 3), 0); tinta(x, bola(...e, s), 1, .9); }
  },

  ursoberbo(x, r) {
    pronto(x);
    // resplendor atrás da coroa
    for (let i = 0; i < 48; i++) { const t = i * T / 48, k = i % 2 ? 330 : 400; traco(x, reta([[360 + Math.cos(t) * 210, 330 + Math.sin(t) * 210], [360 + Math.cos(t) * k, 330 + Math.sin(t) * k]], false), i % 2 ? 2 : 4, .4); }
    for (const s of [205, 196]) traco(x, bola(360, 330, s), 2.5, .45);
    espelha(x, () => {
      // cauda da capa, abaixo do nó
      const cauda = curva([[84, 214], [104, 300], [116, 440], [100, 580], [122, 720], [110, 900], [-40, 900], [-40, 340], [34, 250]], true); vulto(x, cauda, 4);
      dentro(x, cauda, () => { for (let i = 0; i < 8; i++) traco(x, curva([[80, 210], [90 - i * 11, 310], [102 - i * 15, 440], [84 - i * 15, 580], [106 - i * 17, 900]]), i % 3 ? 2.5 : 5, .85); });
      // pano da geleira: pregas que saem do nó e abrem no alto
      const pano = new Path2D(); pano.moveTo(362, -9); pano.lineTo(362, 108); pano.bezierCurveTo(300, 150, 180, 122, 98, 196); pano.lineTo(62, 206); pano.bezierCurveTo(40, 190, 10, 178, -20, 172); pano.lineTo(-20, -9); pano.closePath();
      vulto(x, pano, 5);
      dentro(x, pano, () => {
        for (let i = 0; i < 15; i++) { const u = i / 14, tx = -60 + u * 420, p = new Path2D(); p.moveTo(66 + u * 30, 208); p.bezierCurveTo(56 + u * 60, 160, tx * .8 + 16, 130 - u * 10, tx, -20); traco(x, p, i % 3 === 0 ? 5 : 2.2, i % 3 === 0 ? 1 : .7); }
        // camadas de gelo cortando as pregas
        for (const [k, w] of [[1, 3], [1.1, 2], [1.62, 3], [1.72, 2]]) { const p = []; for (let i = 0; i < 26; i++) { const t = -2.7 + i / 25 * 2.6, s = 98 * k + (i % 2 ? 5 : -5); p.push([80 + Math.cos(t) * s * 1.3, 208 + Math.sin(t) * s * .8]); } traco(x, reta(p, false), w, .8); }
      });
      // barra de neve com pinheirinhos e franja de pingentes
      const bz = t => { const f = (a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d; return [f(362, 300, 180, 98), f(108, 150, 122, 196)]; };
      const L = []; for (let i = 0; i <= 15; i++) L.push(bz(i / 15));
      for (let i = 1; i < L.length - 1; i++) { const [a, b] = L[i], h = 26 + (i * 7 % 5) * 7; const g = reta([[a - 8, b + 6], [a + 8, b + 6], [a + 1, b + h + 12]]); vulto(x, g, 2.5); traco(x, reta([[a - 2, b + 10], [a, b + h]], false), 2, .8); }
      traco(x, curva(L), 30, 1, 0); traco(x, curva(L), 23, 1);
      for (let i = 1; i < L.length - 1; i += 2) { const [a, b] = L[i]; tinta(x, reta([[a, b - 9], [a + 5, b - 1], [a + 2, b - 1], [a + 6, b + 7], [a - 6, b + 7], [a - 2, b - 1], [a - 5, b - 1]]), 0); }
      // nó: broche de gelo facetado
      const br = (s, k = 0) => reta([0, 1, 2, 3, 4, 5].map(i => [82 + Math.cos(i * T / 6 + k) * s, 206 + Math.sin(i * T / 6 + k) * s]));
      vulto(x, br(36), 5); tinta(x, br(27), 1); tinta(x, br(15), 0); for (let i = 0; i < 6; i++) traco(x, reta([[82, 206], [82 + Math.cos(i * T / 6) * 27, 206 + Math.sin(i * T / 6) * 27]], false), 2.5, 1, 0); tinta(x, br(8), 1);
    });
  },

  nevastador(x, r) {
    pronto(x);
    // rastro de cada bola, vindo de trás dele
    const rastro = (a, b, s, c, d) => { const l = Math.hypot(c - a, d - b), nx = -(d - b) / l, ny = (c - a) / l; for (let i = -4; i <= 4; i++) { const k = i / 4 * s * .92; traco(x, reta([[a + nx * k, b + ny * k], [c + nx * k * .35, d + ny * k * .35]], false), i % 2 ? 2.5 : 5, .5); } };
    rastro(104, 212, 62, 380, 330); rastro(112, 676, 34, 300, 420); rastro(562, 640, 32, 420, 420);
    impacto(x, r, 104, 212, 62, 3.4);
    torre(x, -14, 104, 664, r, 600, 30);
    impacto(x, r, 112, 676, 33, 2.7);
    impacto(x, r, 562, 642, 31, 2.8);
    torre(x, 616, 734, 640, r, 562, 654);
    for (let i = 0; i < 16; i++) { const a = 190 + r() * 510, b = 105 + r() * 90, s = 5 + r() * 9, t = r() * T; const p = reta([0, 1, 2].map(k => [a + Math.cos(t + k * 2.1) * s * (k ? .6 : 1.4), b + Math.sin(t + k * 2.1) * s * (k ? .6 : 1.4)])); traco(x, p, 5, 1, 0); tinta(x, p, 1, .9); }
  },

  cervinverno(x, r) {
    pronto(x);
    // lua da primeira neve
    const lua = bola(360, 238, 158);
    for (let i = 0; i < 60; i++) { const t = i * T / 60, k = i % 5 ? 186 : 204; traco(x, reta([[360 + Math.cos(t) * 172, 238 + Math.sin(t) * 172], [360 + Math.cos(t) * k, 238 + Math.sin(t) * k]], false), i % 5 ? 2 : 4, .5); }
    vulto(x, lua, 4, .8);
    dentro(x, lua, () => { for (let v = 84; v < 400; v += 9) traco(x, reta([[200, v], [520, v]], false), 1 + (v - 84) / 90, .45); });
    // mata ao longe
    for (const u of [128, 160, 556, 598]) { traco(x, reta([[u, 760], [u + 3, 150]], false), 3, .3); for (let v = 200; v < 640; v += 62) traco(x, reta([[u - 24, v - 26], [u + 2, v], [u + 26, v - 34]], false), 2, .3); }
    // duas árvores com forma de galhada, fechando em arco
    espelha(x, () => {
      galho(x, [[72, 350], [104, 326], [122, 292], [122, 262]], 8, 2);
      galho(x, [[64, 520], [96, 500], [116, 468], [120, 436]], 8, 2);
      galho(x, [[86, 236], [60, 206], [50, 166], [54, 118]], 9, 2);
      galho(x, [[168, 146], [184, 184], [214, 204], [246, 204]], 7, 2);
      galho(x, [[118, 176], [104, 140], [112, 104], [130, 76]], 8, 2);
      const t = galho(x, [[56, 900], [60, 720], [54, 560], [66, 430], [68, 320], [88, 226], [138, 162], [208, 138], [272, 142], [330, 124]], 22, 3);
      dentro(x, t, () => { for (let i = -2; i < 3; i++) traco(x, curva([[56 + i * 9, 900], [60 + i * 8, 720], [54 + i * 8, 560], [66 + i * 7, 430], [68 + i * 6, 320], [88 + i * 5, 226], [138, 162 + i * 5]]), 2, .7); });
      monteNeve(x, 216, 128, 48, 20, .05); monteNeve(x, 142, 146, 32, 17, -.5); monteNeve(x, 104, 318, 22, 13, -.6); monteNeve(x, 98, 490, 22, 13, -.5); monteNeve(x, 290, 130, 26, 13, -.2); monteNeve(x, 218, 194, 24, 12, .2);
    });
    // a última folha vira o primeiro floco
    for (const [a, b, s, t] of [[104, 610, 26, .5], [616, 624, 28, -.6], [88, 680, 22, -.4]]) { tinta(x, bola(a, b, s * 1.2), 0); folha(x, a, b, s, t); }
    for (const [a, b, s, w, t] of [[640, 540, 25, 4, .2], [628, 400, 18, 3, .4], [92, 400, 18, 3, .1], [84, 556, 16, 3, .2], [238, 226, 22, 3.5, .3], [482, 226, 22, 3.5, 0], [690, 270, 15, 3, .3], [30, 260, 13, 2.5, .1]]) { tinta(x, bola(a, b, s * 1.1), 0); floco(x, a, b, s, w, 1, t); }
    for (let i = 0; i < 46; i++) tinta(x, bola(r() * 720, 100 + r() * 560, 1.5 + r() * 3), 1, .85);
    const chao = curva([[-20, 690], [120, 668], [300, 690], [460, 672], [620, 688], [740, 664], [740, 920], [-20, 920]], true); vulto(x, chao, 4);
    for (const [a, b, t] of [[150, 700, 1.2], [560, 705, -1], [330, 715, 2]]) folha(x, a, b, 18, t, .8);
  },
};
