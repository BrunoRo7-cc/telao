// Fundos exclusivos do bloco duna-a: Solarque, Glifarca, Corcovulto e Tatanque.
const T = Math.PI * 2;
// caminho: lista de pontos [x,y] (reta), [c,d,x,y] (quadrática) ou [a,b,c,d,x,y] (cúbica)
function traca(x, l, fecha) { x.beginPath(); l.forEach((p, i) => !i ? x.moveTo(p[0], p[1]) : p.length === 2 ? x.lineTo(...p) : p.length === 4 ? x.quadraticCurveTo(...p) : x.bezierCurveTo(...p)); if (fecha) x.closePath(); }
// forma opaca: preenche (preto por padrão), para cobrir o que está atrás, e contorna
function forma(x, l, w = 4, cor = '#000') { traca(x, l, true); pinta(x, w, cor); }
function pinta(x, w = 4, cor = '#000') { const a = x.globalAlpha; x.globalAlpha = 1; x.fillStyle = cor; if (cor === '#000') x.fill(); x.globalAlpha = a; if (cor !== '#000') x.fill(); x.fillStyle = '#fff'; if (w) { x.lineWidth = w; x.stroke(); } }
function linha(x, l, w = 3) { traca(x, l); x.lineWidth = w; x.stroke(); }
function disco(x, a, b, r, w = 4, cor = '#000') { x.beginPath(); x.arc(a, b, r, 0, T); pinta(x, w, cor); }
function dentro(x, l, f) { x.save(); traca(x, l, true); x.clip(); f(); x.restore(); }
function em(x, a, b, g, e, f) { x.save(); x.translate(a, b); x.rotate(g); if (Array.isArray(e)) x.scale(...e); else x.scale(e, e); f(); x.restore(); }
function estrela(x, a, b, r) { forma(x, [[a, b - r], [a, b, a + r, b], [a, b, a, b + r], [a, b, a - r, b], [a, b, a, b - r]], 0, '#fff'); }

// ---------- Solarque: o sol cresceu uma juba e expulsa a noite
function mecha(x, base, comp, larg, giro) { // labareda grossa apontando para cima, com a base em y = -base; metade acesa, metade em traço
  const y = -base, t = y - comp, g = giro;
  const l = k => [[-larg * g + k, y + 14], [(-larg * 1.5) * g + k, y - comp * .42, (-larg * .1) * g + k, y - comp * .55, (larg * .1) * g + k, t], [(larg * .5) * g + k, y - comp * .82, (larg * 1.5) * g + k, y - comp * .62, (larg * 1.15) * g + k, y - comp * .3], [(larg * .95) * g + k, y - comp * .12, larg * g + k, y + 14]];
  forma(x, l(0), 6);
  dentro(x, l(0), () => { forma(x, l(larg * 1.05 * g), 0, '#fff'); for (const q of [.3, .62]) linha(x, l(larg * q * g).slice(0, 2), 3); });
}
function solarque(x, r) {
  const cx = 366, cy = 352;
  // noite: riscos e estrelas no canto da lua
  x.globalAlpha = .38; for (let i = 0; i < 24; i++) linha(x, [[-10, 20 + i * 15], [230 - i * 9.5, 20 + i * 15]], 2); x.globalAlpha = 1;
  // coroa: lanças de luz cheias e, na frente, labaredas grossas como mechas de juba
  const N = 18, noite = a => a > 3.3 && a < 4.05; // canto da lua
  for (let i = 0; i < N; i++) { const a = (i + .5) / N * T, c = noite(a) ? 70 : 175; em(x, cx, cy, a + Math.PI / 2, 1, () => forma(x, [[-9, -225], [0, -232 - c], [9, -225]], 0, '#fff')); }
  for (let i = 0; i < N; i++) { const a = i / N * T, perto = noite(a); em(x, cx, cy, a + Math.PI / 2, 1, () => mecha(x, 236, perto ? 74 : i % 2 ? 128 : 178, i % 2 ? 27 : 33, Math.cos(a) > 0 ? 1 : -1)); }
  // aro lavrado
  disco(x, cx, cy, 250, 7); disco(x, cx, cy, 236, 2.5);
  for (let i = 0; i < 60; i++) em(x, cx, cy, i / 60 * T, 1, () => i % 5 ? linha(x, [[0, -229], [0, -214]], 3) : forma(x, [[0, -232], [9, -218], [0, -202], [-9, -218]], 0, '#fff'));
  disco(x, cx, cy, 196, 5);
  for (let i = 0; i < 36; i++) em(x, cx, cy, i / 36 * T, 1, () => linha(x, [[0, -190], [0, i % 3 ? -165 : -120]], 2.5));
  // lua que foge, com estrelas
  const lx = 66, ly = 172; disco(x, lx, ly, 55, 0); x.beginPath(); x.arc(lx, ly, 46, .5, 4.75); x.quadraticCurveTo(lx - 34, ly - 6, lx + Math.cos(.5) * 46, ly + Math.sin(.5) * 46); pinta(x, 0, '#fff');
  for (const [a, b, q] of [[118, 128, 13], [22, 250, 12], [150, 176, 8], [96, 236, 7], [16, 118, 8], [58, 278, 6]]) { disco(x, a, b, q + 4, 0); estrela(x, a, b, q); }
  // horizonte: dunas que se curvam diante dele
  const dunas = [[[-10, 548], [70, 500, 190, 560], [360, 620, 540, 560], [650, 510, 730, 540], [730, 910], [-10, 910]], [[-10, 640], [120, 575, 300, 650], [480, 715, 730, 610], [730, 910], [-10, 910]], [[-10, 748], [200, 680, 400, 752], [560, 800, 730, 716], [730, 910], [-10, 910]]];
  dunas.forEach((d, i) => { forma(x, d, 5); dentro(x, d, () => { x.globalAlpha = .75; for (let k = 1; k < 7; k++) linha(x, d.slice(0, 4).map(p => p.map((v, j) => j % 2 ? v + k * (9 + k * 1.6) : v)), 2.4); x.globalAlpha = 1; }); });
}

// ---------- Glifarca: reis colossais que se desfazem em símbolos
const SINAIS = [
  x => { linha(x, [[-13, -7], [-6, 3], [0, -7], [6, 3], [13, -7]], 4); linha(x, [[-13, 6], [-6, 14], [0, 6], [6, 14], [13, 6]], 4); },
  x => { disco(x, 0, 0, 11, 4); disco(x, 0, 0, 3.5, 0, '#fff'); },
  x => { linha(x, [[-10, 13], [-10, -11], [10, -11], [10, 13]], 4); linha(x, [[0, -3], [0, 13]], 4); },
  x => { forma(x, [[0, -13], [12, 11], [-12, 11]], 4); },
  x => { linha(x, [[0, 14], [0, -4]], 4); linha(x, [[-11, -12], [-10, 2, 0, 1], [10, 2, 11, -12]], 4); },
  x => { linha(x, [[-13, 0], [0, -13, 13, 0], [0, 13, -13, 0]], 4); disco(x, 0, 0, 4, 0, '#fff'); },
  x => { linha(x, [[5, 14], [5, -6], [5, -15, -4, -13], [-11, -11, -7, -3]], 4); },
  x => { for (const k of [-9, 0, 9]) linha(x, [[k, -11], [k, 11]], 4); },
];
function lasca(x, a, b, g, e, n, cheia) { em(x, a, b, g, e, () => { forma(x, [[-22, -24], [20, -22], [23, 21], [-19, 24]], 4, cheia ? '#fff' : '#000'); if (cheia) { x.strokeStyle = '#000'; } SINAIS[n % SINAIS.length](x); x.strokeStyle = '#fff'; }); }
// busto de perfil olhando para a esquerda; ponta do nariz perto de x = 0
function rei(x, tipo) {
  // coroa
  if (tipo) {
    const c = [[10, 140], [-14, 60, -20, -22], [30, 12, 62, -44], [96, 8, 134, -40], [160, 10, 214, -30], [206, 60, 190, 150]];
    forma(x, c, 6); dentro(x, c, () => { for (let i = 0; i < 9; i++) linha(x, [[6 + i * 23, 130], [2 + i * 24, 40, -14 + i * 26, -40]], 2.6); });
    for (const [a, b] of [[-20, -26], [62, -48], [134, -44]]) disco(x, a, b, 9, 0, '#fff');
    disco(x, 62, 58, 27, 5); disco(x, 62, 58, 13, 0, '#fff');
  } else {
    const c = [[8, 140], [14, 70, -16, 8], [50, -22, 122, -12], [112, 60, 200, 128], [200, 160]];
    forma(x, c, 6); dentro(x, c, () => { for (let i = 0; i < 9; i++) linha(x, [[-20, 24 + i * 13], [70, 2 + i * 13, 210, 24 + i * 13]], 2.6); });
    forma(x, [[4, 112], [-26, 92, -20, 62], [-6, 40, 8, 58], [-4, 66, 2, 78], [18, 92, 20, 112]], 4, '#fff');
  }
  // toucado que cai pelas costas
  const t = [[10, 132], [100, 104, 200, 140], [240, 260, 232, 420], [64, 420], [92, 330, 78, 236], [70, 180, 14, 160]];
  // rosto e pescoço
  const f = [[16, 156], [6, 170, 12, 184], [2, 204, -16, 222], [-14, 234, 6, 235], [-4, 242, -3, 250], [6, 254, 12, 254], [-2, 260, 2, 272], [14, 278, 8, 288], [0, 304, 16, 318], [44, 326, 60, 312], [70, 350, 58, 420], [180, 420], [180, 150]];
  forma(x, f, 6);
  dentro(x, f, () => { for (let i = 0; i < 7; i++) linha(x, [[96, 222 + i * 14], [72, 236 + i * 14, 48 - i * 1.6, 252 + i * 14]], 4); });
  // barba de cerimônia
  const b = [[12, 312], [36, 322], [40, 380, 22, 424], [2, 436, -10, 420], [8, 380, 12, 312]]; forma(x, b, 5); dentro(x, b, () => { for (let i = 0; i < 9; i++) linha(x, [[-14, 326 + i * 13], [14, 340 + i * 13], [44, 326 + i * 13]], 3); });
  // olho, sobrancelha, orelha
  linha(x, [[20, 172], [40, 158, 74, 172]], 6);
  forma(x, [[20, 194], [38, 176, 62, 194], [38, 206, 20, 194]], 4); disco(x, 37, 192, 7, 0, '#fff'); linha(x, [[60, 194], [76, 196]], 5); linha(x, [[32, 206], [34, 222, 50, 224], [58, 220, 54, 213]], 3.5);
  linha(x, [[-4, 226], [4, 218, 10, 224]], 3.5); linha(x, [[12, 254], [26, 252, 32, 246]], 4);
  forma(x, t, 6);
  dentro(x, t, () => { for (let i = 0; i < 17; i++) { x.beginPath(); x.moveTo(8, 146 + i * 19); x.quadraticCurveTo(120, 118 + i * 19, 250, 160 + i * 19); x.lineWidth = i % 2 ? 9 : 2.6; x.stroke(); } });
  forma(x, [[8, 134], [100, 104, 204, 142], [206, 162], [100, 126, 10, 158]], 5, '#fff');
  forma(x, [[84, 196], [110, 176, 114, 206], [112, 234, 92, 240], [88, 220, 84, 196]], 5); linha(x, [[94, 202], [106, 200, 98, 224]], 3.5);
}
function glifarca(x, r) {
  // parede ao longe: colunas de nomes
  x.globalAlpha = .3;
  for (let c = 0; c < 9; c++) { const a = 40 + c * 80; linha(x, [[a - 40, 0], [a - 40, 900]], 3); for (let l = 0; l < 14; l++) em(x, a, 46 + l * 62, 0, 1, () => SINAIS[(c * 5 + l * 3 + (c * l) % 4) % 8](x)); }
  x.globalAlpha = 1;
  // raios do altar, no centro
  const feixe = [[360, 420], [120, -10], [600, -10]]; forma(x, feixe, 0); for (let i = 0; i < 13; i++) { x.globalAlpha = i % 2 ? .35 : .8; linha(x, [[360, 420], [120 + i * 40, -10]], i % 2 ? 2 : 4); } x.globalAlpha = 1;
  // reis sobre pedestais
  em(x, 602, 178, 0, .82, () => rei(x, 1));
  em(x, 80, 172, 0, [-.82, .82], () => rei(x, 0));
  for (const [a, b] of [[-20, 138], [566, 740]]) { forma(x, [[a, 516], [b, 516], [b, 542], [a, 542]], 5, '#fff'); forma(x, [[a + 12, 542], [b - 12, 542], [b, 910], [a, 910]], 5); for (let l = 0; l < 5; l++) for (let c = 0; c < 3; c++) em(x, a + 36 + c * 48, 580 + l * 54, 0, 1, () => SINAIS[(l * 3 + c * 5 + (a > 0 ? 2 : 0)) % 8](x)); }
  // rachaduras: a pedra virando símbolo
  linha(x, [[720, 236], [690, 262], [700, 292], [668, 318], [676, 348], [650, 372]], 5); linha(x, [[668, 318], [640, 306]], 4);
  // rio de símbolos saindo das coroas e correndo para o escriba
  const rio = [[150, 122, -.3, .82], [196, 104, .15, .9], [246, 122, -.1, .8], [296, 106, .2, .72], [430, 106, -.2, .72], [478, 122, .14, .82], [528, 106, -.12, .92], [574, 126, .3, .8], [152, 176, .3, .5], [500, 172, -.3, .55], [548, 188, .2, .62], [532, 236, -.2, .46], [572, 230, .5, .4]];
  rio.forEach(([a, b, g, e], i) => lasca(x, a, b, g, e, i * 3 + 1, i % 3 === 1));
  for (let i = 0; i < 26; i++) { const k = r(), a = i % 2 ? 505 + k * 90 : 100 + k * 80, b = 140 + r() * 130; em(x, a, b, r() * 3, 1, () => { const q = 2.5 + r() * 3.5; x.fillRect(-q, -q, q * 2, q * 2); }); }
}

// ---------- Corcovulto: cerco à cidadela; o hálito já derreteu uma torre
function torre(x, a, y0, y1, l, bl = 20) { // corpo de pedra com luz da esquerda
  forma(x, [[a - l, y0], [a + l, y0], [a + l * 1.06, y1], [a - l * 1.06, y1]], 5);
  for (let y = y0 + bl, k = 0; y < y1; y += bl, k++) { linha(x, [[a - l, y], [a, y + 7, a + l, y]], 2.6); for (let i = 0; i < 5; i++) { const u = (i + (k % 2) * .5) / 4.5 * 2 - 1; if (Math.abs(u) < .97) { const X = a + Math.sin(u * 1.5) * l; linha(x, [[X, y - bl + 4], [X, y + 4]], 2.6); } } }
  dentro(x, [[a + l * .45, y0], [a + l, y0], [a + l, y1], [a + l * .45, y1]], () => { for (let y = y0 - 30; y < y1; y += 7) linha(x, [[a + l * .4, y + 24], [a + l, y]], 2.2); });
}
function ameias(x, a, y, l, h, n) { const p = [[a - l, y + h]], s = 2 * l / (2 * n - 1); for (let i = 0; i < n; i++) { const u = a - l + i * 2 * s; p.push([u, y], [u + s, y]); if (i < n - 1) p.push([u + s, y + h * .45], [u + 2 * s, y + h * .45]); } p.push([a + l, y + h]); forma(x, p, 5); forma(x, [[a - l, y + h * .78], [a + l, y + h * .78], [a + l, y + h], [a - l, y + h]], 0, '#fff'); }
function cupula(x, l, h) { // cebola com gomos, base em y = 0
  const c = [[-l * .8, 0], [-l * 1.5, -h * .42, -l * .5, -h * .66, 0, -h], [l * .5, -h * .66, l * 1.5, -h * .42, l * .8, 0]]; forma(x, c, 5);
  dentro(x, c, () => { for (const k of [-.62, -.2, .25]) linha(x, [[k * l * .9, 0], [k * l * 1.7, -h * .42, k * l * .6, -h * .66, 0, -h]], 3); forma(x, [[l * .28, 0], [l * .9, -h * .42, l * .2, -h * .66, 0, -h], [l * 1.6, -h], [l * 1.6, 0]], 0, '#fff'); });
  linha(x, [[0, -h], [0, -h - 14]], 5); disco(x, 0, -h - 15, 6, 0, '#fff');
}
function seteira(x, a, y) { forma(x, [[a - 8, y + 34], [a - 8, y + 6], [a - 6, y - 8, a, y - 12], [a + 6, y - 8, a + 8, y + 6], [a + 8, y + 34]], 4, '#fff'); }
function flecha(x, a, b, g, e, quebrada) { em(x, a, b, g, e, () => { linha(x, quebrada ? [[0, 0], [-34, 0], [-52, 20], [-78, 14]] : [[0, 0], [-84, 0]], 4); forma(x, [[14, 0], [-8, -9], [-3, 0], [-8, 9]], 0, '#fff'); const q = quebrada ? [-78, 14] : [-84, 0]; for (let i = 0; i < 3; i++) { linha(x, [[q[0] + i * 7, q[1]], [q[0] - 10 + i * 7, q[1] - 9]], 3); linha(x, [[q[0] + i * 7, q[1]], [q[0] - 10 + i * 7, q[1] + 9]], 3); } }); }
function voluta(x, a, b, r, s, w) { x.beginPath(); for (let i = 0; i <= 44; i++) { const t = i / 44, q = r * (1 - t * .86), g = s * (t * 9.2) - Math.PI / 2; x.lineTo(a + Math.cos(g) * q, b + Math.sin(g) * q); } x.lineWidth = w; x.stroke(); }
function corcovulto(x, r) {
  // céu do cerco: sol baixo em riscos horizontais, com as duas corcovas da colina
  x.save(); x.beginPath(); x.arc(372, 300, 262, 0, T); x.clip(); x.globalAlpha = .5; for (let y = 40; y < 560; y += 11) linha(x, [[90, y], [650, y]], 2 + (y - 40) / 110); x.restore();
  x.globalAlpha = .6; x.beginPath(); x.arc(372, 300, 270, 0, T); x.lineWidth = 4; x.stroke(); x.globalAlpha = 1;
  // muralhas distantes
  x.globalAlpha = .55; for (const [a, y, l] of [[176, 330, 26], [560, 268, 24], [506, 330, 22], [118, 372, 24]]) { torre(x, a, y, 720, l, 16); ameias(x, a, y - 18, l + 5, 24, 4); em(x, a, y - 18, 0, 1, () => cupula(x, l * .8, 52)); } x.globalAlpha = 1;
  // torre da direita, de pé e orgulhosa
  torre(x, 662, 250, 910, 50, 24); ameias(x, 662, 212, 64, 46, 5); em(x, 662, 212, 0, 1, () => cupula(x, 44, 98)); ameias(x, 662, 212, 64, 46, 5);
  seteira(x, 640, 300); seteira(x, 676, 376); seteira(x, 640, 470);
  // muro baixo que liga as torres
  forma(x, [[-10, 560], [730, 560], [730, 910], [-10, 910]], 5); for (let y = 584, k = 0; y < 900; y += 24, k++) { linha(x, [[-10, y], [730, y]], 2.6); for (let a = (k % 2) * 28 - 10; a < 730; a += 56) linha(x, [[a, y - 24], [a, y]], 2.6); }
  for (let i = 0; i < 14; i++) forma(x, [[i * 56 - 22, 562], [i * 56 - 22, 532], [i * 56 + 8, 532], [i * 56 + 8, 562]], 5);
  ameias(x, 662, 612, 62, 40, 5);
  // torre da esquerda, murcha como flor: eixo curvo com fiadas de pedra
  const eixo = t => { const u = 1 - t; return [u * u * u * 40 + 3 * u * u * t * 46 + 3 * u * t * t * 26 + t * t * t * 114, u * u * u * 760 + 3 * u * u * t * 420 + 3 * u * t * t * 18 + t * t * t * 172]; };
  const lado = (t, s) => { const [a, b] = eixo(t), [c, d] = eixo(t + .01), h = Math.hypot(c - a, d - b), l = 40 - t * 10; return [a - (d - b) / h * l * s, b + (c - a) / h * l * s]; };
  const corpo = []; for (let i = 0; i <= 30; i++) corpo.push(lado(i / 30, -1)); for (let i = 30; i >= 0; i--) corpo.push(lado(i / 30, 1)); forma(x, corpo, 5);
  dentro(x, corpo, () => { for (let i = 0; i < 34; i++) { const t = i / 34, A = lado(t, -1), B = lado(t, 1), M = eixo(Math.min(1, t + .012)); linha(x, [A, [...M, ...B]], 2.6); for (const s of i % 2 ? [-.5, .4] : [-.05, .8]) linha(x, [lado(t, s), lado(t + 1 / 34, s)], 2.6); if (i % 1 === 0) { linha(x, [lado(t, .45), lado(t + .03, 1)], 2.2); linha(x, [lado(t + .015, .45), lado(t + .045, 1)], 2.2); } } });
  const [ea, eb] = eixo(1); em(x, ea, eb, 2.6, 1, () => { em(x, 0, -16, 0, 1, () => cupula(x, 33, 62)); ameias(x, 0, -24, 42, 34, 4); });
  // gotas de pedra derretida
  for (const [a, b, q] of [[186, 262, 6], [92, 236, 5], [122, 276, 5]]) forma(x, [[a, b - q * 2.4], [a + q * 1.6, b + q, a, b + q], [a - q * 1.6, b + q, a, b - q * 2.4]], 0, '#fff');
  // hálito: volutas que sobem pela esquerda
  for (const [a, b, q, s, w] of [[34, 408, 38, 1, 7], [20, 330, 26, -1, 6], [58, 474, 30, -1, 6]]) { disco(x, a, b, q + 5, 0); voluta(x, a, b, q, s, w); }
  // flechas que desistem no caminho
  for (const [a, b, g, e, q] of [[246, 138, .35, 1, 0], [330, 118, .2, .9, 0], [420, 138, .5, .95, 1], [500, 116, .3, .9, 0], [566, 178, .9, .8, 1]]) { flecha(x, a, b, g, e, q); }
}

// ---------- Tatanque: a bola blindada passa, e as ruínas erguem bandeira branca
function coluna(x, c, l, frisos = 5) { // deitada em pé, base em y = 0, quebrada em cima
  const p = [[-l, 0], [-l, -c], [-l * .5, -c - 13], [-l * .2, -c + 5], [l * .25, -c - 18], [l * .6, -c - 4], [l, -c - 11], [l, 0]]; forma(x, p, 5);
  dentro(x, p, () => { for (let i = 1; i < frisos; i++) { const u = Math.sin((i / frisos * 2 - 1) * 1.35) * l; linha(x, [[u, 0], [u, -c - 20]], 2.8); } forma(x, [[l * .5, 0], [l * .5, -c - 20], [l, -c - 20], [l, 0]], 0, '#fff'); });
  forma(x, [[-l - 11, 0], [l + 11, 0], [l + 11, 15], [-l - 11, 15]], 5); forma(x, [[-l - 18, 15], [l + 18, 15], [l + 18, 32], [-l - 18, 32]], 5, '#fff');
}
function pedra(x, a, b, q, g) { em(x, a, b, g, q, () => { forma(x, [[-1, -.3], [-.3, -1], [.7, -.8], [1, .1], [.4, .9], [-.6, .8]], 4 / q); linha(x, [[-1, -.3], [-.1, -.1], [.7, -.8]], 3 / q); linha(x, [[-.1, -.1], [.4, .9]], 3 / q); forma(x, [[-.1, -.1], [.7, -.8], [1, .1], [.4, .9]], 0, '#fff'); }); }
function bandeira(x, a, b, g, e) { em(x, a, b, g, e, () => { linha(x, [[0, 0], [0, -128]], 7); disco(x, 0, -132, 7, 0, '#fff'); const p = [[4, -122], [30, -140, 52, -120], [76, -102, 100, -120], [94, -90, 100, -58], [76, -42, 52, -60], [30, -78, 4, -62]]; x.save(); x.strokeStyle = '#000'; forma(x, p, 8); x.restore(); forma(x, p, 0, '#fff'); x.strokeStyle = '#000'; linha(x, [[30, -122], [36, -100, 30, -80]], 3); linha(x, [[70, -104], [76, -84, 70, -62]], 3); x.strokeStyle = '#fff'; }); }
function tatanque(x, r) {
  const cx = 402, cy = 392, R = 292;
  // rastro do giro
  for (let i = 0; i < 15; i++) { const q = R + 62 + i * 15, a = 2.5 + i * .31 + r() * .5, d = .5 + r() * .75; x.globalAlpha = .75 - i * .035; x.beginPath(); x.arc(cx, cy, q, a, a + d); x.lineWidth = i % 3 ? 2.6 : 5.5; x.stroke(); } x.globalAlpha = 1;
  // casco: espinhos, faixas de placas e triângulos da armadura
  for (let i = 0; i < 22; i++) em(x, cx, cy, i / 22 * T + .06, 1, () => { const p = [[-19, -R + 6], [-6, -R - 22, 14, -R - 60], [16, -R - 22, 19, -R + 6]]; forma(x, p, 5); forma(x, [[4, -R + 4], [10, -R - 24, 14, -R - 60], [16, -R - 22, 19, -R + 4]], 0, '#fff'); });
  disco(x, cx, cy, R, 7); disco(x, cx, cy, R - 13, 3);
  const n = 30; for (let i = 0; i < n; i++) em(x, cx, cy, i / n * T, 1, () => { const h = Math.PI / n * (R - 18); forma(x, [[-h, -R + 18], [h, -R + 18], [0, -R + 62]], 0, '#fff'); linha(x, [[h * .9, -R + 62], [h * .36, -R + 42]], 3); });
  disco(x, cx, cy, R - 68, 6); for (let i = 0; i < n * 2; i++) em(x, cx, cy, i / n / 2 * T, 1, () => linha(x, [[0, -R + 74], [9, -R + 108]], i % 2 ? 2.6 : 6)); disco(x, cx, cy, R - 114, 6);
  // chão que se abre em lajes
  const chao = [[-10, 590], [90, 566], [160, 604], [300, 590], [470, 612], [600, 574], [730, 600], [730, 910], [-10, 910]]; forma(x, chao, 6);
  for (const l of [[[90, 566], [70, 640], [120, 700], [80, 800], [110, 910]], [[160, 604], [210, 690], [190, 780], [260, 910]], [[600, 574], [630, 650], [590, 720], [640, 800], [610, 910]], [[470, 612], [450, 700], [500, 790], [470, 910]], [[70, 640], [-10, 670]], [[630, 650], [730, 690]], [[120, 700], [210, 690]], [[590, 720], [450, 700]]]) linha(x, l, 6);
  x.globalAlpha = .7; for (let i = 0; i < 40; i++) { const a = r() * 720, b = 640 + r() * 250; linha(x, [[a, b], [a + 26 + r() * 30, b - 5]], 2.4); } x.globalAlpha = 1;
  // colunas arrancadas, abrindo em leque
  em(x, 34, 566, -.17, 1, () => coluna(x, 205, 27)); em(x, 694, 590, .1, 1, () => coluna(x, 150, 25));
  em(x, 664, 206, .7, .78, () => coluna(x, 70, 27));
  // trégua
  bandeira(x, 30, 372, -.06, 1.25); bandeira(x, 698, 446, .05, [-.95, .95]);
  // pedras no ar
  for (const [a, b, q, g] of [[30, 140, 21, .3], [92, 122, 12, 1], [120, 306, 13, 2], [268, 122, 13, .5], [560, 120, 15, 1.4], [612, 150, 9, .2], [700, 338, 17, 2.2], [648, 372, 10, .8], [92, 398, 11, 1.8], [700, 126, 12, 2.6]]) pedra(x, a, b, q, g);
}

export default { solarque, glifarca, corcovulto, tatanque };
