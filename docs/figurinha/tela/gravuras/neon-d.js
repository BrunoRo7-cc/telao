// Fundos exclusivos do bloco neon-d: Nucleon, Cabolosso, Lasamurai e Motorugido
const PI = Math.PI, cos = Math.cos, sin = Math.sin;
const linha = (x, p, l, a = 1) => { x.lineWidth = l; x.globalAlpha = a; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); };
const roda = (x, cx, cy, r, l, a = 1, i = 0, f = PI * 2) => { x.lineWidth = l; x.globalAlpha = a; x.beginPath(); x.arc(cx, cy, r, i, f); x.stroke(); };
const disco = (x, cx, cy, r, cor = '#fff', a = 1) => { x.globalAlpha = a; x.fillStyle = cor; x.beginPath(); x.arc(cx, cy, r, 0, PI * 2); x.fill(); x.fillStyle = '#fff'; };
// forma fechada: enche (preto tapa o que está atrás) e contorna
const forma = (x, p, l, a = 1, cor = '#000') => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.globalAlpha = a; if (cor !== '#000') { x.fillStyle = cor; x.fill(); } x.fillStyle = '#fff'; if (l) { x.lineWidth = l; x.stroke(); } };
const cheia = (x, p, a = 1) => forma(x, p, 0, a, '#fff');
const dentro = (x, traca, f) => { x.save(); x.beginPath(); traca(); x.clip(); f(); x.restore(); };
const polar = (cx, cy, r, a) => [cx + cos(a) * r, cy + sin(a) * r];
const setor = (cx, cy, r1, r2, a, b, n = 8) => { const p = []; for (let i = 0; i <= n; i++) p.push(polar(cx, cy, r2, a + (b - a) * i / n)); for (let i = n; i >= 0; i--) p.push(polar(cx, cy, r1, a + (b - a) * i / n)); return p; };

export default {
  // O sol pequeno visto por dentro do reator: coroa de fogo atrás da cabeça, anel de contenção em volta e planetas no lugar dos elétrons
  nucleon(x, r) {
    const cx = 360, cy = 335;
    // órbitas que saem do anel e carregam os planetas
    for (const s of [-1, 1]) for (const k of [0, 14]) { x.globalAlpha = k ? .35 : .8; x.lineWidth = k ? 2 : 4; x.beginPath(); x.ellipse(cx, cy, 455 + k, 190 + k, s * .78, 0, PI * 2); x.stroke(); }
    disco(x, cx, cy, 366, '#000');
    // coroa: raios finos retos e chamas onduladas alternadas
    for (let i = 0; i < 144; i++) { const a = i / 144 * PI * 2; linha(x, [polar(cx, cy, 150, a), polar(cx, cy, i % 3 ? 262 : 312, a)], 2.5, .5); }
    const N = 18;
    for (let i = 0; i < N; i++) {
      const a = (i + .5) / N * PI * 2 - PI / 2, g = i % 2 === 1, R = g ? 262 : 226, e = [], d = [], m = [];
      for (let k = 0; k <= 14; k++) { const t = k / 14, q = 125 + (R - 125) * t, s = sin(t * PI * 1.7) * .08 * (g ? 1 : -1), w = .19 * (1 - t) ** .75; e.push(polar(cx, cy, q, a + s + w)); d.unshift(polar(cx, cy, q, a + s - w)); if (t < .8) m.push(polar(cx, cy, q, a + s)); }
      if (g) { forma(x, [...e, ...d], 5); linha(x, m, 3, .8); } else cheia(x, [...e, ...d]);
    }
    disco(x, cx, cy, 134, '#000'); roda(x, cx, cy, 134, 6);
    // anel de contenção com placas, parafusos e janelas acesas
    x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, 366, 0, PI * 2); x.arc(cx, cy, 322, 0, PI * 2, true); x.fill(); x.fillStyle = '#fff';
    roda(x, cx, cy, 366, 6); roda(x, cx, cy, 322, 5); roda(x, cx, cy, 357, 2, .5);
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * PI * 2 + PI / 32; linha(x, [polar(cx, cy, 322, a), polar(cx, cy, 366, a)], 4);
      const b = a + PI / 32; if (i % 2) cheia(x, setor(cx, cy, 334, 349, b - .055, b + .055)); else { for (let h = -3; h <= 3; h++) linha(x, [polar(cx, cy, 330, b + h * .02 - .012), polar(cx, cy, 351, b + h * .02 + .012)], 2, .6); }
    }
    // planetas-elétrons nos cantos do alto
    const planeta = (px, py, q, anel) => {
      disco(x, px, py, q + 18, '#000');
      if (anel) { x.lineWidth = 5; x.globalAlpha = 1; x.beginPath(); x.ellipse(px, py, q * 1.75, q * .5, -.35, 0, PI * 2); x.stroke(); x.lineWidth = 2; x.beginPath(); x.ellipse(px, py, q * 1.5, q * .38, -.35, 0, PI * 2); x.stroke(); }
      disco(x, px, py, q, '#000'); dentro(x, () => x.arc(px, py, q, 0, PI * 2), () => {
        if (anel) for (let i = -4; i < 5; i++) { x.globalAlpha = i % 2 ? .9 : .5; x.lineWidth = i % 2 ? 6 : 2; x.beginPath(); x.ellipse(px, py + i * q * .24, q * 1.1, q * .28, -.35, 0, PI); x.stroke(); }
        else { for (const [u, v, w] of [[-.35, -.3, .26], [.3, .1, .34], [-.25, .45, .2], [.35, -.55, .15]]) { roda(x, px + u * q, py + v * q, w * q, 3); roda(x, px + u * q, py + v * q, w * q * .6, 2, .6, .3, 2.6); } for (let i = 0; i < 9; i++) roda(x, px - q * .5, py - q * .5, q * (1.05 + i * .07), 2, .7, .1, 1.5); }
      });
      roda(x, px, py, q, 5);
      if (anel) { x.lineWidth = 5; x.globalAlpha = 1; x.beginPath(); x.ellipse(px, py, q * 1.75, q * .5, -.35, .15, PI - .15); x.stroke(); }
    };
    planeta(212, 162, 25, true); planeta(512, 166, 27, false); planeta(36, 640, 24, false); planeta(690, 628, 22, true);
    // varetas de combustível entre as pernas
    for (let i = 0; i < 7; i++) { const px = 246 + i * 38; forma(x, [[px - 11, 900], [px - 11, 735], [px + 11, 735], [px + 11, 900]], 4, .9); for (let k = 0; k < 6; k++) if ((i + k) % 2) cheia(x, [[px - 6, 748 + k * 24], [px + 6, 748 + k * 24], [px + 6, 762 + k * 24], [px - 6, 762 + k * 24]], .8); }
  },

  // Ele se espreguiça para ligar os pinos da cabeça na lua-tomada, arranca as torres de energia e apaga metade da cidade
  cabolosso(x, r) {
    const cx = 361, cy = 190, R = 172;
    // brilho gravado em volta da lua
    for (let i = 0; i < 96; i++) { const a = i / 96 * PI * 2; linha(x, [polar(cx, cy, R + 16, a), polar(cx, cy, R + (i % 4 ? i % 2 ? 30 : 44 : 78), a)], 3, .65); }
    disco(x, cx, cy, R, '#000'); roda(x, cx, cy, R, 7); roda(x, cx, cy, R - 16, 3, .7);
    dentro(x, () => x.arc(cx, cy, R - 16, 0, PI * 2), () => { for (let i = 0; i < 13; i++) roda(x, cx - 60, cy + 30, 178 + i * 8, 2.5, .55, -1.5, .6); for (const [u, v, q] of [[-112, -20, 20], [-86, 30, 12], [118, 10, 17], [0, -128, 13], [-62, -112, 9]]) { roda(x, cx + u, cy + v, q, 3, .8); roda(x, cx + u, cy + v, q * .6, 2, .5, .4, 2.6); } });
    // fendas da tomada, bem em cima dos dois pinos, com faísca saltando
    for (const [px, ix] of [[303, 303], [437, 436]]) { cheia(x, [[px - 14, 114], [px + 14, 114], [px + 14, 152], [px - 14, 152]]); x.lineWidth = 3; x.globalAlpha = 1; x.strokeRect(px - 24, 104, 48, 58); }
    // torres de energia tortas, puxadas para dentro
    const torre = (bx, tx, s) => {
      const p = (u, v) => [bx + (tx - bx) * v ** 1.6 + u * (70 * (1 - v) + 13) , 720 - v * 612], T = 9;
      linha(x, [0, .25, .5, .75, .9, 1].map(v => p(-1, v)), 6); linha(x, [0, .25, .5, .75, .9, 1].map(v => p(1, v)), 6);
      for (let i = 0; i < T; i++) { const a = i / T, b = (i + 1) / T; linha(x, [p(-1, a), p(1, b)], 3, .85); linha(x, [p(1, a), p(-1, b)], 3, .85); linha(x, [p(-1, b), p(1, b)], 3, .85); }
      for (const [v, w] of [[.97, 62], [.8, 88], [.63, 72]]) { const [mx, my] = p(0, v), q = s * .1; const P = (u, h) => [mx + u, my + h + u * q]; forma(x, [P(-w, 0), P(-14, -20), P(14, -20), P(w, 0), P(14, 5), P(-14, 5)], 4); for (let k = 1; k < 4; k++) for (const g of [-1, 1]) linha(x, [P(g * w * k / 4, 1), P(g * w * (k - .5) / 4, -20 + 20 * k / 4)], 2, .8);
        for (const g of [-1, 1]) { const [ix, iy] = P(g * w, 0); for (let k = 0; k < 3; k++) { x.globalAlpha = 1; x.beginPath(); x.ellipse(ix, iy + 7 + k * 7, 8 - k, 3, 0, 0, PI * 2); x.fill(); } } }
    };
    // cabos esticados até a criatura
    const cabo = (a, b, f, l, op) => { x.lineWidth = l; x.globalAlpha = op; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + f, ...b); x.stroke(); };
    for (let i = 0; i < 4; i++) { for (const o of [0, 9]) { cabo([-10, 170 + i * 74 + o], [250, 300 + i * 40 + o], 60, o ? 2 : 5, o ? .6 : 1); cabo([730, 150 + i * 74 + o], [480, 300 + i * 40 + o], 60, o ? 2 : 5, o ? .6 : 1); } }
    torre(22, 74, 1); torre(698, 646, -1);
    // cidade: à esquerda ainda acesa, à direita só o contorno apagado
    const predio = (a, y, b, aceso, k) => { forma(x, [[a, 910], [a, y], [b, y], [b, 910]], 5, aceso ? 1 : .55); linha(x, [[(a + b) / 2, y], [(a + b) / 2, y - 34]], 3, aceso ? 1 : .55); for (let v = y + 18; v < 880; v += 26) for (let u = a + 12; u < b - 14; u += 22) if (aceso) { if (r() < k) cheia(x, [[u, v], [u + 12, v], [u + 12, v + 15], [u, v + 15]]); } else { x.globalAlpha = .28; x.lineWidth = 2; x.strokeRect(u, v, 12, 15); } };
    predio(-20, 500, 62, true, .85); predio(70, 610, 168, true, .8); predio(664, 500, 742, false); predio(566, 610, 654, false); predio(176, 640, 262, true, .55); predio(470, 640, 558, false); predio(270, 600, 356, true, .3); predio(364, 620, 462, false);
    // cabos rompidos soltando faísca
    for (const [px, py] of [[180, 385], [566, 380]]) for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + .2; linha(x, [polar(px, py, 9, a), polar(px, py, i % 2 ? 22 : 38, a)], 5); }
  },

  // Um risco só: a lua, a torre do castelo e as nuvens cortadas na mesma linha, com a metade de cima escorregando
  lasamurai(x, r) {
    const A = [-20, 392], B = [740, 206], dx = B[0] - A[0], dy = B[1] - A[1], t = Math.hypot(dx, dy), ux = dx / t, uy = dy / t, nx = uy, ny = -ux; // n aponta para cima
    const cena = alto => {
      // lua enorme à direita
      const mx = 606, my = 252, R = 128;
      for (let i = 0; i < 7; i++) roda(x, mx, my, R + 18 + i * (11 + i), 3 - i * .25, .7 - i * .08);
      disco(x, mx, my, R, '#000'); dentro(x, () => x.arc(mx, my, R, 0, PI * 2), () => { x.globalAlpha = 1; if (alto) x.fillRect(mx - R, my - R, 2 * R, 2 * R); else for (let y = my - R; y < my + R; y += 12) x.fillRect(mx - R, y, 2 * R, 3.5); for (const [u, v, q] of [[62, -62, 19], [6, -88, 13], [92, -22, 11], [66, 62, 22], [22, 92, 13]]) { disco(x, mx + u, my + v, q, '#000'); roda(x, mx + u, my + v, q, 3); roda(x, mx + u, my + v, q * .6, 2, .7, .4, 2.6); } });
      roda(x, mx, my, R, 6);
      // arranha-céu distante, cortado também
      forma(x, [[158, 910], [158, 236], [186, 206], [224, 206], [224, 910]], 4, .7); for (let v = 246; v < 480; v += 24) for (const u of [170, 187, 204]) if (r() < .65) cheia(x, [[u, v], [u + 10, v], [u + 10, v + 13], [u, v + 13]], .7);
      // torre do castelo à esquerda, telhados curvos empilhados
      const c = 92, andar = [[640, 118, 150], [532, 96, 124], [430, 78, 102], [336, 60, 82], [250, 44, 64]];
      for (const [y, w, b] of andar) {
        forma(x, [[c - w * .74, y + 8], [c + w * .74, y + 8], [c + w * .8, y + 84], [c - w * .8, y + 84]], 4);
        for (let i = -3; i <= 3; i++) { const u = c + i * w * .2; if (i % 2) cheia(x, [[u - w * .06, y + 30], [u + w * .06, y + 30], [u + w * .06, y + 62], [u - w * .06, y + 62]]); else linha(x, [[u, y + 26], [u, y + 82]], 2, .5); }
        const T = () => { x.moveTo(c - b, y - 4); x.quadraticCurveTo(c - w * .8, y - 4, c - w * .5, y - 46); x.lineTo(c + w * .5, y - 46); x.quadraticCurveTo(c + w * .8, y - 4, c + b, y - 4); x.quadraticCurveTo(c + w * .9, y + 18, c + w * .7, y + 18); x.lineTo(c - w * .7, y + 18); x.quadraticCurveTo(c - w * .9, y + 18, c - b, y - 4); x.closePath(); };
        x.beginPath(); T(); x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff';
        dentro(x, T, () => { for (let i = -9; i <= 9; i++) linha(x, [[c + i * w * .055, y - 46], [c + i * w * .115, y + 8]], 3, .8); x.globalAlpha = 1; x.fillRect(c - b, y + 7, b * 2, 12); });
        x.beginPath(); T(); x.lineWidth = 5; x.globalAlpha = 1; x.stroke();
      }
      forma(x, [[c - 26, 204], [c, 168], [c + 26, 204]], 5); linha(x, [[c, 168], [c, 128]], 5); for (const s of [-1, 1]) { x.lineWidth = 5; x.beginPath(); x.moveTo(c + s * 22, 204); x.quadraticCurveTo(c + s * 34, 188, c + s * 24, 176); x.stroke(); }
      // nuvens em faixas
      const nuvem = (px, py, w) => { const N = () => { x.moveTo(px, py + 22); x.arc(px, py + 11, 11, PI / 2, PI * 1.5); x.lineTo(px + w * .25, py); x.arc(px + w * .25 + 14, py - 11, 14, PI * .75, PI * 1.6); x.lineTo(px + w * .7, py - 24); x.arc(px + w * .7, py - 11, 13, PI * 1.5, PI / 2); x.lineTo(px + w, py + 2); x.arc(px + w, py + 12, 10, PI * 1.5, PI / 2); x.closePath(); }; x.beginPath(); N(); x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; x.lineWidth = 4; x.stroke(); linha(x, [[px + 14, py + 11], [px + w * .8, py + 11]], 2.5, .7); };
      forma(x, [[606, 910], [606, 470], [636, 440], [690, 440], [690, 910]], 5); for (let v = 482; v < 700; v += 28) for (let u = 620; u < 680; u += 22) if (r() < .6) cheia(x, [[u, v], [u + 13, v], [u + 13, v + 15], [u, v + 15]]); linha(x, [[663, 440], [663, 396]], 4); nuvem(606, 372, 130); nuvem(172, 268, 84); nuvem(-30, 330, 60);
    };
    const lado = (s, ox, oy) => { x.save(); x.translate(ox, oy); x.beginPath(); const q = 900 * s; x.moveTo(A[0] - ux * 200, A[1] - uy * 200); x.lineTo(B[0] + ux * 200, B[1] + uy * 200); x.lineTo(B[0] + ux * 200 + nx * q, B[1] + uy * 200 + ny * q); x.lineTo(A[0] - ux * 200 + nx * q, A[1] - uy * 200 + ny * q); x.closePath(); x.clip(); cena(s > 0); x.restore(); };
    lado(-1, -nx * 8, -ny * 8); lado(1, nx * 14 - ux * 44, ny * 14 - uy * 44);
    // o risco de luz: lâmina cheia que engrossa no meio e afina nas pontas
    const fio = (o, w, a) => { const e = [], d = []; for (let i = 0; i <= 30; i++) { const k = i / 30, g = w * (.6 + .4 * sin(k * PI)), px = A[0] + dx * k + nx * o, py = A[1] + dy * k + ny * o; e.push([px + nx * g, py + ny * g]); d.unshift([px - nx * g, py - ny * g]); } cheia(x, [...e, ...d], a); };
    fio(3, 9, 1);
    // estilhaços que saltam do corte
    for (let i = 0; i < 26; i++) { const k = r(), s = r() < .5 ? -1 : 1, o = s * (20 + r() * 46), px = A[0] + dx * k + nx * o, py = A[1] + dy * k + ny * o, q = 5 + r() * 11; cheia(x, [[px + ux * q * 1.6, py + uy * q * 1.6], [px + nx * q * .4, py + ny * q * .4], [px - ux * q, py - uy * q], [px - nx * q * .4, py - ny * q * .4]]); }
  },

  // O ponteiro passou do fim e furou o velocímetro; o semáforo ainda está fechado e a largada já ficou para trás
  motorugido(x, r) {
    const cx = 372, cy = 420, a0 = -PI * 1.13, a1 = PI * .13, an = -.72;
    // pista em perspectiva com faixa quadriculada
    const fy = 400, pt = (u, z) => [cx + u / z, fy + 130 / z];
    for (let j = 0; j < 4; j++) for (let i = -12; i < 12; i++) if ((i + j) % 2 === 0) { const z = [.62, .5, .41, .34, .285], k = 46; cheia(x, [pt(i * k, z[j]), pt((i + 1) * k, z[j]), pt((i + 1) * k, z[j + 1]), pt(i * k, z[j + 1])], .7); }
    for (const s of [-1, 1]) { linha(x, [pt(s * 200, 1.2), pt(s * 200, .2)], 6); for (const g of [70, 84, 98]) linha(x, [pt(s * g, .27), pt(s * g, .15)], 6, .8); }
    // mostrador
    disco(x, cx, cy, 0); x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, 340, a0, a1); x.closePath(); x.fill(); x.fillStyle = '#fff';
    roda(x, cx, cy, 338, 9, 1, a0, a1); roda(x, cx, cy, 322, 3, .7, a0, a1); roda(x, cx, cy, 226, 3, .6, a0, a1);
    for (let i = 0; i <= 60; i++) { const a = a0 + (a1 - a0) * i / 60, g = i % 5 === 0; if (a > an - .02) continue; if (g) cheia(x, setor(cx, cy, 262, 312, a - .016, a + .016)); else linha(x, [polar(cx, cy, 290, a), polar(cx, cy, 312, a)], 4, .85); }
    // faixa do limite, em blocos cheios
    for (let i = 0; i < 13; i++) { const a = an + .1 + i * .1; if (a < a1 - .05) cheia(x, setor(cx, cy, 268, 312, a, a + .066)); }
    // rastro do ponteiro, leque de linhas cada vez mais juntas
    for (let i = 1; i < 26; i++) { const a = an - .035 * i - .0011 * i * i; linha(x, [polar(cx, cy, 100, a), polar(cx, cy, 252 - i * 1.2, a)], 4 - i * .1, .95 - i * .032); }
    // buraco no aro: rachaduras e cacos
    const h = polar(cx, cy, 332, an); disco(x, h[0], h[1], 34, '#000');
    for (let i = 0; i < 8; i++) { const a = an + PI / 2 * (i % 2 ? 1 : -1) + (i - 3.5) * .16, q = 46 + r() * 44, m = polar(h[0], h[1], q * .5, a + .18); linha(x, [polar(h[0], h[1], 24, a), m, polar(h[0], h[1], q, a - .05)], 4, .95); }
    for (let i = 0; i < 13; i++) { const a = an + (r() - .5) * 1.7, q = 52 + r() * 90, p = polar(h[0], h[1], q, a), s = 7 + r() * 11, g = r() * 6; const c = [0, 2.2, 4].map(v => polar(p[0], p[1], s * (v ? 1 : 1.5), g + v)); i % 3 ? cheia(x, c) : forma(x, c, 4); }
    // ponteiro
    const P = (q, w) => [cx + cos(an) * q - sin(an) * w, cy + sin(an) * q + cos(an) * w];
    forma(x, [P(60, -34), P(410, -3), P(410, 3), P(60, 34)], 26, 1, '#000'); x.strokeStyle = '#000'; forma(x, [P(60, -34), P(410, -3), P(410, 3), P(60, 34)], 5, 1, '#fff'); x.strokeStyle = '#fff';
    // semáforo ainda no vermelho
    linha(x, [[107, -5], [107, 118]], 9); forma(x, [[66, 118], [148, 118], [160, 130], [160, 340], [148, 352], [66, 352], [54, 340], [54, 130]], 7);
    for (let i = 0; i < 3; i++) { const y = 168 + i * 68; roda(x, 107, y, 27, 5); x.lineWidth = 6; x.beginPath(); x.arc(107, y - 1, 35, PI * 1.08, PI * 1.92); x.stroke(); if (!i) disco(x, 107, y, 18); else for (let k = -2; k < 3; k++) linha(x, [[107 - 15 + Math.abs(k) * 3, y + k * 8], [107 + 15 - Math.abs(k) * 3, y + k * 8]], 2, .5); }
    for (let i = 0; i < 12; i++) { const a = PI * .62 + i / 11 * PI * .76; linha(x, [polar(107, 168, 62, a), polar(107, 168, i % 2 ? 78 : 92, a)], 4); }
    // fumaça de pneu em caracóis
    const rolo = (px, py, q, s) => { disco(x, px, py, q, '#000'); x.lineWidth = 5; x.globalAlpha = 1; x.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * PI * 4.4, g = q * (1 - k / 72); x.lineTo(px + s * cos(a + 2) * g, py + sin(a + 2) * g); } x.stroke(); };
    rolo(18, 440, 40, 1); rolo(84, 660, 34, -1); rolo(30, 650, 46, 1); rolo(118, 610, 30, 1); rolo(22, 515, 34, -1);
  },
};
