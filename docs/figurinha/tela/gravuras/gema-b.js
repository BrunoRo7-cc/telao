// Gravuras do bloco gema-b: obsidrax, oniquimera, quartzalope, esmeragarra
const T = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;
const cam = (x, p, f = 1) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); if (f) x.closePath(); };
const tr = (x, p, l = 3, a = 1, f = 0) => { x.globalAlpha = a; x.lineWidth = l; cam(x, p, f); x.stroke(); };
const ch = (x, p, a = 1) => { x.globalAlpha = a; cam(x, p); x.fill(); };
const furo = (x, p) => { x.globalAlpha = 1; x.fillStyle = '#000'; cam(x, p); x.fill(); x.fillStyle = '#fff'; };
// hachura presa num polígono
const hac = (x, p, ang, g, l = 2, a = .5) => {
  const X = p.map(q => q[0]), Y = p.map(q => q[1]), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2;
  const R = Math.hypot(Math.max(...X) - cx, Math.max(...Y) - cy);
  x.save(); cam(x, p); x.clip(); x.translate(cx, cy); x.rotate(ang); x.globalAlpha = a; x.lineWidth = l; x.beginPath();
  for (let y = -R; y <= R; y += g) { x.moveTo(-R, y); x.lineTo(R, y); } x.stroke(); x.restore();
};
// curva suave pelos pontos, t de 0 a 1
const spl = P => t => {
  const n = P.length - 1, u = Math.min(Math.max(t, 0), 1) * n, i = Math.min(u | 0, n - 1), f = u - i;
  const a = P[Math.max(i - 1, 0)], b = P[i], c = P[i + 1], d = P[Math.min(i + 2, n)];
  return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
};
// fita: ponto (t, v), v de -1 a 1 na largura
const fita = (c, w) => (t, v) => {
  const p = c(t), a = c(Math.max(t - .004, 0)), b = c(Math.min(t + .004, 1)), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  return [p[0] + dy / d * w(t) * v, p[1] - dx / d * w(t) * v];
};
const fio = (g, v, a = 0, b = 1, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return g(t, typeof v === 'function' ? v(t) : v); });
const faixa = (g, v0, v1, a = 0, b = 1, n = 60) => fio(g, v0, a, b, n).concat(fio(g, v1, a, b, n).reverse());
// cristal de quartzo: base, ângulo, comprimento, meia largura
const cristal = (x, bx, by, ang, h, w, a = 1, l = 4) => {
  const c = Math.cos(ang), s = Math.sin(ang), q = (u, v) => [bx + c * u - s * v, by + s * u + c * v], o = h - w * 1.7;
  const fora = [q(0, -w), q(o, -w), q(h, 0), q(o * .97, w), q(0, w)], esc = [q(0, w * .3), q(o * .9, w * .3), q(h, 0), q(o * .97, w), q(0, w)];
  furo(x, fora); hac(x, esc, ang + .9, 8, 2.5, a * .75);
  tr(x, [q(0, w * .3), q(o * .9, w * .3), q(h, 0)], l * .6, a); tr(x, [q(o, -w), q(o * .9, w * .3), q(o * .97, w)], l * .6, a);
  tr(x, [q(h * .15, -w * .55), q(o * .75, -w * .55)], l * .6, a * .7); tr(x, fora, l, a, 1);
};
const lasca = (x, cx, cy, s, r, a = 1) => {
  const g = r() * T, p = [0, 1, 2, 3, 4].map(i => { const k = g + i * T / 5, m = s * (.65 + r() * .55); return [cx + Math.cos(k) * m, cy + Math.sin(k) * m]; });
  furo(x, p); ch(x, [p[0], p[1], [cx, cy]], a); hac(x, [p[1], p[2], [cx, cy]], g, 5, 2, a); p.forEach(q => tr(x, [[cx, cy], q], 2, a)); tr(x, p, 3.5, a, 1);
};

export default {
  // Erupção congelada no ar: a lava saiu, esfriou e virou arco de pedra com pingentes.
  obsidrax(x, r) {
    x.lineJoin = 'round'; x.lineCap = 'round';
    // coluna de fumaça que virou rocha facetada
    const nuv = [[150, 70, 62], [262, 48, 70], [390, 40, 78], [515, 52, 70], [625, 78, 58], [60, 40, 60], [690, 30, 60]];
    nuv.forEach(([cx, cy, R], k) => {
      const p = Array.from({ length: 9 }, (_, i) => { const g = i * T / 9 + k, m = R * (.9 + r() * .2); return [cx + Math.cos(g) * m, cy + Math.sin(g) * m]; });
      furo(x, p); const c = [cx - R * .15, cy - R * .2];
      p.forEach((q, i) => { const n = p[(i + 1) % 9], m = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; if (m[1] > cy + R * .2) hac(x, [q, n, c], .5 + i, 7, 2, .45); tr(x, [c, q], 2, .45); });
      tr(x, p, 3.5, .6, 1);
    });
    // montanha
    const enc = s => fio(t => [360 + s * (128 + 330 * Math.pow(t, 1.4)), 212 + 740 * t], 0, 0, 1, 20);
    const mont = enc(-1).concat(enc(1).reverse()); furo(x, mont);
    for (let i = -13; i <= 13; i++) { const u = i / 13; tr(x, Array.from({ length: 12 }, (_, k) => { const t = .05 + k / 11 * (.6 + .4 * r()); return [360 + u * (128 + 330 * Math.pow(t, 1.4)) + (k % 2 ? 5 : -5), 212 + 740 * t]; }), 3, .55, 0); }
    tr(x, mont, 5, .9, 1);
    // jorros: do mais distante ao mais próximo
    const jorro = (s, alc, alto, cai, w, a) => {
      const c = spl([[360 + s * 22, 262], [360 + s * alc * .2, alto + 48], [360 + s * alc * .5, alto], [360 + s * alc * .84, alto + 62], [360 + s * alc, cai]]);
      const g = fita(c, t => w * (.55 + .6 * t)), baixo = s > 0 ? -1 : 1;
      // pingentes pendurados no arco
      for (let i = 0; i < 8; i++) {
        const t = .3 + i * .083, q = g(t, baixo * .8), q2 = g(t + .074, baixo * .8), h = (i % 2 ? 62 : 112) * (.75 + r() * .4) * (w / 26), m = [(q[0] + q2[0]) / 2, Math.max(q[1], q2[1]) + h];
        const P = [q, q2, m]; furo(x, P); ch(x, [[(q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2], s > 0 ? q2 : q, m], a * .85); tr(x, P, 3, a, 1);
      }
      furo(x, faixa(g, -1, 1)); hac(x, faixa(g, baixo * .25, baixo), .8, 7, 2.2, a * .7);
      [.05].forEach((v, k) => tr(x, fio(g, t => v + .12 * Math.sin(t * 19 + k), .12, .93), 2.5, a * .8));
      ch(x, faixa(g, -baixo * .22, -baixo * .8, .1 + r() * .06, .94), a);
      tr(x, faixa(g, -1, 1), 4.5, a, 1);
      // a ponta é uma bomba de obsidiana
      const e = c(1); lasca(x, e[0], e[1] + w * .8, w * 1.75, r, a);
    };
    jorro(-1, 190, 196, 330, 17, .6); jorro(1, 200, 198, 330, 17, .6);
    jorro(-1, 306, 146, 330, 36, 1); jorro(1, 306, 146, 316, 36, 1);
    // boca da cratera e estilhaços parados
    x.globalAlpha = 1; x.lineWidth = 5; x.beginPath(); x.ellipse(360, 214, 130, 20, 0, 0, T); x.stroke(); x.lineWidth = 3; for (let i = 0; i < 26; i++) { const u = -122 + i * 9.8, y = 214 + 20 * Math.sqrt(1 - (u / 130) ** 2); const h = 14 + 26 * r(); ch(x, [[360 + u - 5, y], [360 + u + 5, y], [360 + u, y + h]]); }
    [[36, 470, 17], [690, 500, 18], [28, 590, 24], [694, 420, 12], [70, 640, 12], [22, 390, 10], [360, 120, 17], [304, 118, 12], [424, 122, 13]].forEach(([a, b, s]) => lasca(x, a, b, s, r));
    // cristais de geada na encosta
    [[0, 700, -1.15, 120, 17], [40, 710, -1.45, 85, 13], [720, 700, -1.95, 125, 17], [676, 712, -1.65, 90, 13]].forEach(c => cristal(x, ...c, 1, 4));
  },

  // Três gênios em choque: serpente colossal, chifre colossal e juba em chamas.
  oniquimera(x, r) {
    x.lineJoin = 'round'; x.lineCap = 'round';
    // juba: línguas em volta do centro, em duas coroas
    const juba = (n, R0, R1, w, a, off) => {
      for (let i = 0; i < n; i++) {
        const k = off + i * T / n, L = R1 * (i % 2 ? .9 : 1), e = (R, d) => [360 + Math.cos(k + d) * R, 400 + Math.sin(k + d) * R];
        const c = spl([e(R0, 0), e(mix(R0, L, .45), .05), e(mix(R0, L, .78), .02), e(L, -.09)]), g = fita(c, t => w * Math.pow(Math.sin(Math.PI * (.22 + .78 * t)), .8));
        const p = faixa(g, -1, 1, 0, 1, 18); furo(x, p); hac(x, faixa(g, 0, 1, 0, 1, 18), k + .6, 8, 2, a * .7);
        tr(x, fio(g, 0, 0, .92, 18), 2.5, a); tr(x, p, 4, a, 1);
      }
    };
    juba(22, 200, 430, 44, .5, .07); juba(18, 150, 335, 42, .75, 0);
    // serpente pela esquerda e por cima
    const sc = spl([[190, 960], [62, 740], [72, 580], [46, 440], [62, 310], [54, 212], [112, 150], [205, 150]]), sg = fita(sc, t => 40 - 12 * t);
    furo(x, faixa(sg, -1, 1));
    for (let i = 0; i < 74; i++) for (let j = 0; j < 4; j++) { // escamas
      const t = (i + (j % 2) * .5) / 74, v = -.72 + j * .36, p = [sg(t, v - .18), sg(t + .012, v - .1), sg(t + .016, v), sg(t + .012, v + .1), sg(t, v + .18)];
      if (((i / 6) | 0) % 2) ch(x, p, .95); else tr(x, p, 2.2, .85);
    }
    tr(x, fio(sg, .52), 3); for (let i = 0; i < 60; i++) tr(x, [sg(i / 60, .52), sg(i / 60 + .004, 1)], 2.4, .8);
    tr(x, faixa(sg, -1, 1), 5, 1, 1);
    // cabeça da serpente, boca aberta para o chifre
    x.save(); x.translate(212, 149); x.rotate(.06); x.scale(1.12, 1.12);
    const sup = [[-14, -27], [18, -40], [56, -36], [96, -22], [108, -10], [100, -2], [62, -4], [30, 6], [-12, 4]], inf = [[-14, 0], [26, 12], [60, 30], [90, 40], [84, 50], [48, 48], [10, 34], [-14, 24]];
    furo(x, sup.concat(inf.slice().reverse())); furo(x, inf); hac(x, inf, .4, 6, 2, .8); tr(x, inf, 4, 1, 1); furo(x, sup); tr(x, sup, 4.5, 1, 1);
    ch(x, [[84, -4], [94, -3], [85, 24]]); ch(x, [[62, -4], [72, -4], [65, 14]]); ch(x, [[76, 36], [84, 39], [84, 18]]);
    ch(x, [[34, -26], [62, -20], [48, -12]]); tr(x, [[26, -34], [66, -23]], 5); tr(x, [[94, -14], [98, -12]], 4);
    tr(x, fio(spl([[36, 16], [66, 20], [92, 12], [114, 22]]), 0, 0, 1, 16), 3.5); tr(x, [[128, 14], [114, 22], [126, 32]], 3);
    x.restore();
    // chifre pela direita e por cima, com anéis
    const cc = spl([[600, 980], [690, 720], [684, 540], [684, 400], [676, 275], [630, 180], [540, 142], [445, 154], [396, 190]]), cg = fita(cc, t => 50 * Math.pow(1 - t, .62) + 3);
    furo(x, faixa(cg, -1, 1));
    for (let i = 0; i < 34; i++) {
      const a = 1 - Math.pow(1 - i / 34, .9), b = 1 - Math.pow(1 - (i + .62) / 34, .9), o = v => .022 * (1 - v * v);
      const arco = (t, ini, fim) => Array.from({ length: 9 }, (_, k) => { const v = mix(ini, fim, k / 8); return cg(Math.min(t + o(v), 1), v); });
      ch(x, arco(a, .1, 1).concat(arco(b, .1, 1).reverse()), .95); tr(x, arco(a, -1, 1), 3); tr(x, arco(b, -1, .1), 2, .7);
    }
    tr(x, faixa(cg, -1, 1), 5, 1, 1);
    // choque onde os dois se encontram
    const cx = 362, cy = 176;
    for (let i = 0; i < 16; i++) { const k = i * T / 16 + .1, R = i % 2 ? 34 : 62; ch(x, [[cx + Math.cos(k - .09) * 14, cy + Math.sin(k - .09) * 14], [cx + Math.cos(k) * R, cy + Math.sin(k) * R], [cx + Math.cos(k + .09) * 14, cy + Math.sin(k + .09) * 14]]); }
    [[330, 90, 8], [402, 100, 9], [300, 214, 9], [424, 214, 8]].forEach(([a, b, s]) => lasca(x, a, b, s, r));
  },

  // O rastro atravessa a caverna: sete cores viram sete tramas de gravura.
  quartzalope(x, r) {
    x.lineJoin = 'round'; x.lineCap = 'round';
    // boca da caverna ao fundo e raios de luz
    for (let i = 0; i < 40; i++) { const k = i * T / 40; ch(x, [[330 + Math.cos(k) * 120, 400 + Math.sin(k) * 120], [330 + Math.cos(k - .022) * 330, 400 + Math.sin(k - .022) * 330], [330 + Math.cos(k + .022) * 330, 400 + Math.sin(k + .022) * 330]], .3); }
    // coroa de cristais vinda das bordas
    const pt = (k, m) => { const c = Math.cos(k), s = Math.sin(k), d = Math.min(390 / Math.abs(c || 1e-6), 480 / Math.abs(s || 1e-6)); return [360 + c * d * m, 440 + s * d * m]; };
    for (let i = 0; i < 30; i++) { const k = i * T / 30 + .1, p = pt(k, 1.04); cristal(x, p[0], p[1], k + Math.PI + (r() - .5) * .3, 150 + r() * 70, 17 + r() * 8, .4, 3); }
    for (let i = 0; i < 22; i++) { const k = i * T / 22, p = pt(k, 1.06); cristal(x, p[0], p[1], k + Math.PI + (r() - .5) * .45, 95 + r() * 75, 22 + r() * 11, .85, 4); }
    // a fita de sete tramas, em espiral que cresce até nós
    const c = spl([[150, 470], [92, 380], [112, 258], [222, 170], [372, 146], [520, 184], [622, 296], [656, 440], [628, 590], [520, 720], [320, 830], [-90, 900]]);
    const g = fita(c, t => 10 + 66 * Math.pow(t, .8)), N = 150;
    furo(x, faixa(g, -1, 1, 0, 1, 90));
    for (let b = 0; b < 7; b++) {
      const v0 = -1 + b * 2 / 7, v1 = v0 + 2 / 7, m = (v0 + v1) / 2, q = 2 / 7;
      if (b === 0) ch(x, faixa(g, v0, v1, 0, 1, 90));
      if (b === 1) for (let i = 0; i < N; i++) tr(x, [g(i / N, v0), g(i / N + .008, v1)], 2.4, .9);
      if (b === 2) { x.globalAlpha = 1; for (let i = 0; i < 110; i++) { const t = i / 110, p = g(t, m); x.beginPath(); x.arc(p[0], p[1], 1.2 + 4.6 * t, 0, T); x.fill(); } }
      if (b === 3) [.28, .5, .72].forEach(f => tr(x, fio(g, v0 + q * f, 0, 1, 90), 2.4, .9));
      if (b === 4) for (let i = 0; i < 64; i++) ch(x, [g(i / 64, v0), g((i + 1) / 64, v0), g((i + .5) / 64, v1)], .95);
      if (b === 5) tr(x, Array.from({ length: 181 }, (_, i) => g(i / 180, i % 2 ? v0 + q * .15 : v1 - q * .15)), 2.6, .9);
      if (b === 6) for (let i = 0; i < 60; i++) ch(x, faixa(g, v0, v1, i / 60, (i + .55) / 60, 3), .95);
      tr(x, fio(g, v0, 0, 1, 90), 3);
    }
    tr(x, faixa(g, -1, 1, 0, 1, 90), 5, 1, 1);
    // faíscas de casco
    [[60, 190, 26], [560, 128, 18], [36, 560, 20], [560, 470, 16], [680, 160, 22], [170, 330, 15]].forEach(([a, b, s]) => { const p = Array.from({ length: 8 }, (_, i) => { const k = i * T / 8, m = i % 2 ? s * .2 : s; return [a + Math.cos(k) * m, b + Math.sin(k) * m]; }); furo(x, p.map(q => [a + (q[0] - a) * 1.5, b + (q[1] - b) * 1.5])); ch(x, p); });
  },

  // Diamante colossal riscado por quatro unhas, com os testes anteriores marcados do lado.
  esmeragarra(x, r) {
    x.lineJoin = 'round'; x.lineCap = 'round';
    const A = [180, 300, 420, 540].map(a => [a, 104]), M = [84, 240, 360, 480, 636].map(a => [a, 204]), K = [40, 260, 460, 680].map(a => [a, 330]), F = [-40, 150, 360, 570, 760].map(a => [a, 330]), Q = [360, 930];
    const f = []; for (let i = 0; i < 3; i++) f.push([A[i], A[i + 1], M[i + 1]]);
    for (let i = 0; i < 4; i++) f.push([A[i], M[i], K[i], M[i + 1]]);
    for (let i = 0; i < 5; i++) { if (i) f.push([M[i], K[i - 1], F[i]]); if (i < 4) f.push([M[i], F[i], K[i]]); }
    const J = [-30, 100, 260, 460, 620, 750].map(a => [a, 352]);
    for (let i = 0; i < 5; i++) { const m = [mix(J[i][0], J[i + 1][0], .5), 352], d = [mix(m[0], 360, .55), 640]; f.push([J[i], m, d], [m, J[i + 1], d], [J[i], d, Q], [d, J[i + 1], Q]); }
    f.forEach((p, i) => { const k = i * 1.13 % 3; if (i % 3 !== 1) hac(x, p, k, [9, 0, 14][i % 3], 2.2, [.5, 0, .35][i % 3]); if (i % 7 === 4) ch(x, p, .3); tr(x, p, 4.5, .9, 1); });
    tr(x, [A[0], A[3], M[4], F[4], J[5], Q, J[0], F[0], M[0]], 6, .9, 1);
    for (let i = 0; i < 62; i++) tr(x, [[-30 + i * 13, 332], [-30 + i * 13, 350]], 2, .6);
    // raios de brilho acima da mesa
    for (let i = 0; i < 23; i++) { const k = Math.PI + (i + .5) * Math.PI / 23, a = i % 2 ? 400 : 470; ch(x, [[360 + Math.cos(k) * 322, 330 + Math.sin(k) * 262], [360 + Math.cos(k - .014) * a, 330 + Math.sin(k - .014) * a], [360 + Math.cos(k + .014) * a, 330 + Math.sin(k + .014) * a]], .5); }
    // quatro talhos
    [[372, 66, 590, 470, 17], [470, 40, 704, 500, 21], [566, 34, 770, 470, 21], [662, 60, 800, 380, 16]].forEach(([a, b, c, d, w], n) => {
      const g = fita(spl([[a, b], [mix(a, c, .36) + 12, mix(b, d, .33)], [mix(a, c, .7) + 8, mix(b, d, .68)], [c, d]]), t => w * Math.pow(Math.sin(Math.PI * Math.min(.04 + t * .96, 1)), .7) + 1);
      furo(x, faixa(g, -1.5, 1.5)); ch(x, faixa(g, -1, -.1));
      for (let i = 0; i < 46; i++) tr(x, [g(i / 46, .1), g(i / 46 + .012, 1)], 2, .8);
      tr(x, faixa(g, -1, 1), 4.5, 1, 1);
      // trincas que saem do talho
      for (let i = 0; i < 7; i++) { const t = .14 + i * .12, s = i % 2 ? 1 : -1, p = g(t, s * 1.3), L = 16 + r() * 20; tr(x, [p, [p[0] + s * L * .6, p[1] - L * .25], [p[0] + s * L, p[1] + L * .3]], 3, .95); }
    });
    // testes anteriores: grupos de quatro risquinhos
    [[26, 128, 1], [98, 118, .8], [16, 262, .9], [52, 402, .8], [14, 470, .9], [690, 560, .9]].forEach(([a, b, s]) => {
      furo(x, [[a - 8, b - 8], [a + 58 * s, b - 8], [a + 76 * s, b + 58 * s], [a + 10 * s, b + 58 * s]]);
      for (let i = 0; i < 4; i++) { const u = a + i * 15 * s; ch(x, [[u, b], [u + 13 * s, b + 22 * s], [u + 16 * s, b + 50 * s], [u + 6 * s, b + 26 * s]]); }
    });
    // lascas voando
    [[414, 150, 19], [688, 330, 25], [262, 150, 22], [684, 490, 21], [338, 122, 13], [40, 590, 20], [660, 410, 13]].forEach(([a, b, s]) => lasca(x, a, b, s, r));
  },
};
