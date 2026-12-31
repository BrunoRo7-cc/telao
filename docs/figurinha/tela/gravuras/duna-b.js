// Fundos exclusivos do bloco duna-b: Dunamar, Miragrifo, Chacaronte e Esfingrande
const T = Math.PI * 2;
const B = '#000', W = '#fff';
// forma: apaga o que está atrás e desenha por cima. f = brilho do preenchimento, s = brilho do traço, w = espessura
function F(x, d, { f = 0, s = 1, w = 4, vaza = 0 } = {}) {
  const p = typeof d === 'string' ? new Path2D(d) : d, a = x.globalAlpha;
  if (!vaza) { x.globalAlpha = 1; x.fillStyle = B; x.fill(p); }
  if (f) { x.globalAlpha = f; x.fillStyle = W; x.fill(p); }
  if (s) { x.globalAlpha = s; x.lineWidth = w; x.stroke(p); }
  x.globalAlpha = a; x.fillStyle = W;
  return p;
}
function L(x, d, w = 3, s = 1) { const a = x.globalAlpha; x.globalAlpha = s; x.lineWidth = w; x.stroke(typeof d === 'string' ? new Path2D(d) : d); x.globalAlpha = a; }
function O(cx, cy, r, r2 = r, g = 0) { const p = new Path2D(); p.ellipse(cx, cy, r, r2, g, 0, T); return p; }
function em(x, tx, ty, s, g, fn, sy = s) { x.save(); x.translate(tx, ty); x.rotate(g); x.scale(s, sy); fn(); x.restore(); }
function dentro(x, p, fn) { x.save(); x.clip(typeof p === 'string' ? new Path2D(p) : p); fn(); x.restore(); }
function ini(x) { x.lineCap = 'round'; x.lineJoin = 'round'; }
function brilho(x, cx, cy, r, s = 1) { F(x, `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r * .7} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r * .7} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`, { f: s, s: 0, vaza: 1 }); }
// ponto numa sequência de curvas cúbicas [p0,c,c,p,c,c,p...]
function curva(P, t) {
  const n = (P.length - 1) / 3, k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, v = 1 - u, q = P.slice(k * 3, k * 3 + 4);
  const m = i => v * v * v * q[0][i] + 3 * v * v * u * q[1][i] + 3 * v * u * u * q[2][i] + u * u * u * q[3][i];
  return [m(0), m(1)];
}

/* ---------- Dunamar ---------- */
function peixeOsso(x, cx, cy, s, g, a = 1) {
  em(x, cx, cy, s, g, () => {
    F(x, 'M34 -15Q62 -12 74 4Q60 17 36 16Q26 0 34 -15Z', { f: a, s: 0, vaza: 1 });
    x.fillStyle = B; x.fill(O(54, -1, 4.5)); x.fillStyle = W;
    L(x, 'M62 9L73 5', 2.5, 0);
    L(x, 'M34 0Q-10 -5 -50 0', 4, a);
    for (let i = 0; i < 7; i++) { const px = 24 - i * 11, h = 19 - Math.abs(i - 1.5) * 2.4; L(x, `M${px} -1Q${px - 5} ${-h * .6} ${px - 9} ${-h}M${px} -1Q${px - 5} ${h * .6} ${px - 9} ${h}`, 3, a); }
    F(x, 'M-48 0L-76 -20Q-66 0 -76 20Z', { f: a, s: 0, vaza: 1 });
  });
}
function amonite(x, cx, cy, r, g) {
  em(x, cx, cy, 1, g, () => {
    F(x, O(0, 0, r), { w: 4 });
    const e = new Path2D(), R = a => r * Math.pow(.86, a * 1.35);
    for (let i = 0; i <= 150; i++) { const a = i * .11, q = R(a); e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    L(x, e, 3.5);
    for (let i = 0; i < 44; i++) { const a = i * .3, q = R(a), q2 = R(a + T); L(x, `M${Math.cos(a) * q * .97} ${Math.sin(a) * q * .97}L${Math.cos(a + .1) * (q2 + (q - q2) * .35)} ${Math.sin(a + .1) * (q2 + (q - q2) * .35)}`, 2, .75); }
  });
}
function navio(x) { // caravela encalhada, 200 de largura, linha d'água em y=0
  L(x, 'M-52 -30L-52 -150M8 -26L8 -178M62 -34L62 -132M92 -34L138 -66', 5);
  const vela = (a, y, w, h, b) => { const p = F(x, `M${a - w} ${y}Q${a} ${y + 8} ${a + w} ${y}Q${a + w + b} ${y + h / 2} ${a + w - 2} ${y + h}Q${a} ${y + h - 12} ${a - w + 2} ${y + h}Q${a - w + b} ${y + h / 2} ${a - w} ${y}Z`, { f: .92, s: 1, w: 3 });
    dentro(x, p, () => { x.strokeStyle = B; for (let i = -2; i < 3; i++) L(x, `M${a + i * w * .42} ${y}q${b} ${h / 2} 0 ${h}`, 2); x.strokeStyle = W; }); };
  vela(-52, -140, 22, 38, 8); vela(-52, -96, 28, 46, 10);
  vela(8, -168, 24, 40, 9); vela(8, -122, 32, 66, 12);
  vela(62, -122, 19, 34, 7); vela(62, -82, 23, 34, 8);
  // rasgos
  x.fillStyle = B; x.fill(new Path2D('M-4 -56L8 -92L16 -56ZM-66 -50L-58 -76L-50 -50Z')); x.fillStyle = W;
  F(x, 'M8 -178L34 -186L28 -178L34 -171L8 -170ZM-52 -150L-30 -157L-35 -150L-30 -144L-52 -143Z', { f: 1, s: 0 });
  const c = F(x, 'M-104 -58L-70 -52L-68 -32Q0 -18 74 -34L104 -46Q100 8 70 34L-76 34Q-100 -4 -104 -58Z', { w: 5 });
  dentro(x, c, () => { for (let i = 0; i < 5; i++) L(x, `M-110 ${-34 + i * 13}Q0 ${-8 + i * 13} 110 ${-34 + i * 13}`, 2.5, .8);
    F(x, 'M-110 -62L-66 -54L-66 -38L-110 -44Z', { f: 1, s: 0 }); });
  for (let i = 0; i < 5; i++) F(x, O(-50 + i * 24, -3 + (i % 4 ? 2 : 0), 5), { w: 2.5 });
}

function dunamar(x, r) {
  ini(x);
  // sol baixo e rasante, cortado em faixas
  const sol = O(520, 170, 128);
  dentro(x, sol, () => { x.globalAlpha = .3; for (let i = 0; i < 16; i++) x.fillRect(380, 42 + i * 17, 280, 11 - i * .5); x.globalAlpha = 1; });
  for (let i = 0; i < 40; i++) { const a = Math.PI + i / 39 * Math.PI, q = i % 2 ? 148 : 160; L(x, `M${520 + Math.cos(a) * 140} ${170 + Math.sin(a) * 140}L${520 + Math.cos(a) * q} ${170 + Math.sin(a) * q}`, 2.5, .4); }
  // dunas-onda do fundo
  F(x, 'M330 290Q430 262 470 232Q540 206 600 224Q660 236 720 168L720 700L330 700Z', { s: .6, w: 3 });
  // a duna que virou vaga, com o navio na crista
  em(x, 452, 224, .68, -.13, () => navio(x));
  const d = F(x, 'M300 330Q380 262 440 240Q520 236 590 262Q650 270 676 226Q692 196 720 190L720 700L300 700Z', { w: 5 });
  dentro(x, d, () => {
    for (let i = 1; i < 5; i++) L(x, `M300 ${330 + i * 13}Q380 ${262 + i * 14} 440 ${240 + i * 13}Q520 ${236 + i * 13} 590 ${262 + i * 13}Q650 ${270 + i * 13} 676 ${226 + i * 14}Q692 ${196 + i * 15} 720 ${190 + i * 15}`, i % 2 ? 2.5 : 3.5, 1 - i * .16);
    // camadas do subsolo com fósseis
    for (let i = 0; i < 8; i++) { x.setLineDash(i % 2 ? [26, 9, 6, 9] : []); L(x, `M300 ${452 + i * 32}Q420 ${432 + i * 32} 520 ${456 + i * 32}T720 ${440 + i * 32}`, 2.5, .38); } x.setLineDash([]);
    F(x, 'M330 500L420 520L500 600L460 650L330 610Z', { s: 0 }); peixeOsso(x, 402, 572, 1, .48);
    F(x, O(524, 652, 34), { s: 0 }); amonite(x, 524, 652, 27, .6);
    amonite(x, 662, 372, 24, 2);
  });
  for (let i = 0; i < 26; i++) { const px = 640 + r() * 80, py = 480 + r() * 210; F(x, O(px, py, 1.5 + r() * 2.5), { f: .7, s: 0 }); }
  // a grande vaga de areia
  const E = [[-190, 720], [-170, 420], [-90, 150], [60, 118], [150, 92], [262, 84], [322, 128], [366, 160], [372, 206], [350, 252]];
  const I = [[150, 720], [60, 600], [30, 470], [66, 372], [92, 296], [150, 206], [246, 190], [292, 184], [330, 206], [350, 252]];
  const v = new Path2D(), N = 60;
  for (let i = 0; i <= N; i++) v[i ? 'lineTo' : 'moveTo'](...curva(E, i / N));
  for (let i = N; i >= 0; i--) v.lineTo(...curva(I, i / N));
  v.closePath(); F(x, v, { w: 6 });
  dentro(x, v, () => {
    for (let k = 1; k < 9; k++) {
      const p = new Path2D(), m = k / 9, fim = k % 2 ? 1 : .86;
      for (let i = 0; i <= N; i++) { const t = i / N * fim, a = curva(E, t), b = curva(I, t); p[i ? 'lineTo' : 'moveTo'](a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m); }
      L(x, p, k % 3 === 0 ? 7 : 3, k % 3 === 0 ? 1 : .75);
    }
    for (const [m, n] of [[.24, .31], [.56, .645]]) { const p = new Path2D(), M = (t, k) => { const a = curva(E, t), b = curva(I, t); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
      for (let i = 0; i <= N; i++) p[i ? 'lineTo' : 'moveTo'](...M(i / N, m)); for (let i = N; i >= 0; i--) p.lineTo(...M(i / N, n)); p.closePath(); F(x, p, { f: 1, s: 0 }); }
    // sombra em hachura na barriga da onda
    for (let i = 8; i < 52; i++) { const a = curva(E, i / N), b = curva(I, i / N); L(x, `M${b[0]} ${b[1]}L${b[0] + (a[0] - b[0]) * .1} ${b[1] + (a[1] - b[1]) * .1}`, 2.5, .9); }
  });
  // garras de espuma de areia
  for (let i = 0; i < 13; i++) {
    const t = .5 + i * .04, b = curva(I, Math.min(1, t)), c = curva(I, Math.min(1, t + .02)), g = Math.atan2(c[1] - b[1], c[0] - b[0] || .01), s = .62 + (i % 3) * .2 + i * .02;
    em(x, b[0], b[1], s, i > 11 ? 1.9 : g, () => { F(x, 'M-14 -5Q-8 20 12 28Q24 32 28 20Q18 24 12 14Q8 4 14 -5Z', { f: 1, s: 0 }); F(x, O(33, 33, 4), { f: 1, s: 0 }); });
  }
  for (let i = 0; i < 9; i++) { const t = .42 + i * .055, a = curva(E, t); F(x, O(a[0] + 4 + r() * 14, a[1] - 10 - r() * 12, 2 + r() * 4), { f: 1, s: 0 }); }
  for (const [a, b, c] of [[668, 128, 13], [404, 208, 8], [702, 150, 7]]) brilho(x, a, b, c);
}

/* ---------- Miragrifo ---------- */
function palma(x, h, inc, s = 1) { // base em 0,0, cresce para cima
  const tx = inc * h;
  F(x, `M-5 0Q${tx * .2 - 3} ${-h * .6} ${tx - 2} ${-h}L${tx + 3} ${-h}Q${tx * .2 + 6} ${-h * .6} 6 0Z`, { f: 1, s: 0 });
  for (let i = 0; i < 8; i++) { const a = -Math.PI * 1.13 + i * Math.PI * 1.26 / 7, q = 34 * s, ex = tx + Math.cos(a) * q, ey = -h + Math.sin(a) * q * .6 + 13 * s, mx = tx + Math.cos(a) * q * .6, my = -h + Math.sin(a) * q - 5;
    F(x, `M${tx} ${-h}Q${mx} ${my} ${ex} ${ey}Q${mx * .96 + tx * .04} ${my + 11 * s} ${tx} ${-h}Z`, { f: 1, s: 0 }); }
}
function cupula(x, cx, w, h, corpo, tipo = 0) { // torre com cúpula bulbosa
  const y = -corpo, t = F(x, `M${cx - w} 0V${y}H${cx + w}V0Z`, { w: 3.5 });
  dentro(x, t, () => {
    for (let i = 1; i < 5; i++) L(x, `M${cx + w - i * w * .13} 0V${y}`, 2, .75);
    const n = Math.max(1, Math.round(w / 13));
    for (let k = 12; k < corpo - 14; k += 34) for (let i = 0; i < n; i++) { const px = cx - w + (i + .5) * 1.6 * w / n + 1; F(x, `M${px - 4} ${-k}V${-k - 13}Q${px} ${-k - 21} ${px + 4} ${-k - 13}V${-k}Z`, { f: 1, s: 0 }); }
  });
  F(x, `M${cx - w - 5} ${y + 7}H${cx + w + 5}V${y - 2}H${cx - w - 5}Z`, { f: 1, s: 0 });
  const c = F(x, `M${cx - w * .8} ${y - 2}C${cx - w * 1.7} ${y - h * .45} ${cx - w * .5} ${y - h * .72} ${cx} ${y - h}C${cx + w * .5} ${y - h * .72} ${cx + w * 1.7} ${y - h * .45} ${cx + w * .8} ${y - 2}Z`, { f: tipo ? 1 : 0, w: 3.5 });
  dentro(x, c, () => { x.strokeStyle = tipo ? B : W;
    L(x, `M${cx - w * 2} ${y - h * .13}Q${cx} ${y - h * .05} ${cx + w * 2} ${y - h * .13}M${cx - w * 2} ${y - h * .22}Q${cx} ${y - h * .14} ${cx + w * 2} ${y - h * .22}`, 2.5);
    for (let i = -2; i < 3; i++) L(x, `M${cx + i * w * .5} ${y - h * .17 + 1}v1`, 3);
    x.strokeStyle = W; x.fillStyle = tipo ? B : W; x.fill(new Path2D(`M${cx + w * .45} ${y - h * .3}Q${cx + w * .95} ${y - h * .5} ${cx + w * .12} ${y - h * .82}Q${cx + w * .5} ${y - h * .52} ${cx + w * .45} ${y - h * .3}Z`)); x.fillStyle = W; });
  L(x, `M${cx} ${y - h}V${y - h - 16}`, 3); F(x, O(cx, y - h - 8, 4), { f: 1, s: 0 });
}
function cidade(x) { // cidade da miragem, chão em y=0, para cima
  for (const [a, w, h] of [[20, 44, 46], [178, 40, 40], [236, 52, 54], [318, 40, 38], [418, 44, 44], [470, 34, 58], [612, 50, 48], [676, 40, 60]]) F(x, `M${a} 0V${-h}Q${a + w * .1} ${-h - w * .55} ${a + w / 2} ${-h - w * .7}Q${a + w * .9} ${-h - w * .55} ${a + w} ${-h}V0Z`, { f: .34, s: 0 });
  cupula(x, 84, 13, 40, 62, 1); cupula(x, 144, 25, 62, 58, 1);
  cupula(x, 380, 17, 66, 100, 1); cupula(x, 336, 10, 24, 26, 1); cupula(x, 426, 10, 24, 26, 1);
  cupula(x, 508, 11, 34, 58, 1); cupula(x, 566, 31, 70, 46, 1); cupula(x, 638, 12, 36, 50, 1);
}
function camelo(x, dupla) { // viajante montado, chão em y=0, olha para a direita, ~120 de largura
  F(x, 'M-46 -52Q-40 -72 -22 -70Q-10 -92 4 -70Q22 -72 30 -56Q42 -50 48 -68L52 -92Q54 -104 66 -102L82 -96Q84 -90 76 -88L64 -88Q64 -52 44 -38L34 -34L36 0H28L24 -32L16 -32L17 0H9L7 -32H-22L-24 0H-32L-32 -32L-38 0H-46L-43 -36Z', { f: 1, s: 0 });
  if (dupla) F(x, 'M34 -50Q38 -72 32 -96Q28 -112 40 -114L56 -112Q58 -106 48 -103L42 -100Q50 -72 46 -46Z', { f: 1, s: 0 });
  L(x, 'M-46 -52Q-56 -40 -50 -26', 3);
  F(x, 'M-22 -72Q-20 -104 -6 -112Q12 -106 16 -70Q-4 -60 -22 -72Z', { f: 1, w: 3 });
  x.strokeStyle = B; L(x, 'M-22 -70Q-3 -58 17 -69M-4 -108L-8 -72M4 -104L8 -72M-40 -46H28', 2.5); x.strokeStyle = W;
  F(x, O(-4, -120, 10), { f: 1, s: 0 }); L(x, 'M-13 -118Q-26 -112 -34 -118', 4);
  L(x, 'M10 -96L24 -122', 4);
}
function fatias(x, y0, y1, h, desl, fn) { // corta o desenho em faixas que escorregam, como o corpo dele
  for (let i = 0, y = y0; y < y1; y += h, i++) { x.save(); x.beginPath(); x.rect(0, y, 720, h - 2.5); x.clip(); x.translate(desl(i), 0); fn(); x.restore(); }
}

function miragrifo(x, r) {
  ini(x);
  // sol dobrado: um inteiro, outro fatiado
  for (let i = 0; i < 48; i++) { const a = i / 48 * T, q = i % 2 ? 300 : 322; L(x, `M${360 + Math.cos(a) * 278} ${360 + Math.sin(a) * 278}L${360 + Math.cos(a) * q} ${360 + Math.sin(a) * q}`, 3, .4); }
  F(x, O(360, 360, 266), { s: .55, w: 5 });
  dentro(x, O(360, 360, 254), () => { x.globalAlpha = .2; for (let y = 100; y < 640; y += 15) x.fillRect(90 + (y / 15 % 2 ? 8 : -8), y, 540, 7); x.globalAlpha = 1; });
  // cidade de ponta-cabeça no céu
  const ds = [0, 0, 5, -5, 6, -7, 8, -6, 7];
  fatias(x, 76, 320, 27, i => ds[i % 9], () => em(x, 0, 90, 1, 0, () => cidade(x), -1));
  // espelho-d'água que não existe
  const h = 664;
  F(x, `M0 ${h}H720V900H0Z`, { s: 0 });
  F(x, `M0 ${h}V604Q60 612 110 636Q160 654 220 ${h}Z`, { s: .7, w: 3 });
  F(x, `M720 ${h}V600Q680 606 650 634Q620 654 570 ${h}Z`, { s: .7, w: 3 });
  L(x, `M0 ${h}H720`, 5);
  F(x, 'M40 564H150V661H40Z', { s: 0 }); em(x, 103, h - 2, .8, 0, () => camelo(x));
  em(x, 652, h - 2, 1, 0, () => palma(x, 78, -.1, .9));
  // o reflexo volta com duas cabeças
  fatias(x, h + 6, 740, 15, i => [0, 4, -5, 6, -6][i % 5], () => { em(x, 103, h + 3, .8, 0, () => camelo(x, 1), -.6); em(x, 652, h + 3, 1, 0, () => palma(x, 78, -.1, .9), -.75); });
  for (let i = 0; i < 30; i++) { const y = h + 14 + i * 7.5, w = 30 + r() * 70, cx = i % 2 ? 220 + r() * 160 : 420 + r() * 170; L(x, `M${cx - w / 2} ${y}H${cx + w / 2}`, 3, .3 + r() * .4); }
  // ar que treme
  for (const cx of [56, 664]) for (let k = 0; k < 2; k++) L(x, `M${cx + (k * 14 - 7)} 330q10 18 0 36t0 36t0 36t0 36`, 3, .6);
  for (const [a, b, c] of [[448, 160, 10], [664, 500, 11], [208, 142, 9], [60, 566, 9]]) brilho(x, a, b, c);
}

/* ---------- Chacaronte ---------- */
function elos(x, cx, y0, y1) { for (let y = y0, i = 0; y < y1; y += 13, i++) i % 2 ? L(x, `M${cx} ${y}v11`, 5) : F(x, O(cx, y + 5, 6, 10), { w: 3.5 }); }
function chave(x, cx, cy, s, g, tipo, dentes, comp = 120) { // pendurada pelo topo da cabeça
  em(x, cx, cy, s, g, () => {
    const o = { f: 1, s: 0 };
    F(x, `M-6 56H6V${56 + comp}Q0 ${64 + comp} -6 ${56 + comp}Z`, o);
    F(x, 'M-12 60H12V68H-12ZM-9 74H9V80H-9Z', o);
    dentes.forEach(([y, w, h]) => F(x, `M4 ${56 + comp - y}h${w}v${h}h${-w}Z`, o));
    if (tipo === 0) { F(x, O(0, 32, 29), o); F(x, O(0, 32, 18), { w: 2.5 }); F(x, 'M0 18L10 32L0 46L-10 32Z', o); }
    if (tipo === 1) { for (const [a, b] of [[0, 16], [-18, 40], [18, 40]]) { F(x, O(a, b, 17), o); } for (const [a, b] of [[0, 16], [-18, 40], [18, 40]]) F(x, O(a, b, 8), { s: 0 }); }
    if (tipo === 2) { F(x, 'M0 0L32 32L0 64L-32 32Z', o); F(x, 'M0 14L18 32L0 50L-18 32Z', { s: 0 }); F(x, O(0, 32, 7), o); }
    if (tipo === 3) { for (let i = 0; i < 12; i++) { const a = i / 12 * T; F(x, `M${Math.cos(a - .2) * 18} ${32 + Math.sin(a - .2) * 18}L${Math.cos(a) * 34} ${32 + Math.sin(a) * 34}L${Math.cos(a + .2) * 18} ${32 + Math.sin(a + .2) * 18}Z`, o); } F(x, O(0, 32, 21), o); F(x, O(0, 32, 11), { s: 0 }); }
    if (tipo === 4) { F(x, 'M-36 32Q0 -6 36 32Q0 70 -36 32Z', o); F(x, 'M-24 32Q0 8 24 32Q0 56 -24 32Z', { s: 0 }); F(x, O(0, 32, 9), o); }
    if (tipo === 5) { F(x, 'M-26 4Q-34 58 0 60Q34 58 26 4Q24 38 0 38Q-24 38 -26 4Z', o); F(x, O(0, 18, 11), o); }
    x.strokeStyle = B; L(x, `M1.5 86V${44 + comp}`, 2); x.strokeStyle = W;
  });
}

function chacaronte(x, r) {
  ini(x);
  const cx = 360, cy = 348;
  // parede de blocos
  for (let j = 0; j < 17; j++) { const y = 20 + j * 42; L(x, `M0 ${y}H720`, 2.5, .3); for (let i = 0; i < 8; i++) { const px = i * 100 + (j % 2 ? 50 : 0); L(x, `M${px} ${y}V${y + 42}`, 2.5, .3); if (r() < .3) for (let k = 0; k < 4; k++) L(x, `M${px + 10 + k * 8} ${y + 34}l10 -14`, 2, .3); } }
  // ferrolhos gigantes que travam o portão
  for (const g of [-2.36, -.78]) em(x, cx, cy, 1, g, () => {
    F(x, 'M216 -27H470V27H216Z', { w: 5 });
    L(x, 'M224 10H470M224 18H470', 2.5, .7); L(x, 'M224 -15H470', 5, 1);
    F(x, 'M262 -38H288V38H262Z', { f: 1, s: 0 }); F(x, 'M330 -38H346V38H330Z', { f: 1, s: 0 });
  });
  // anel da fechadura
  F(x, O(cx, cy, 238), { w: 6 });
  for (let i = 0; i < 60; i++) { const a = i / 60 * T, c = Math.cos(a), s = Math.sin(a), q = i % 5 ? 226 : 218; L(x, `M${cx + c * 234} ${cy + s * 234}L${cx + c * q} ${cy + s * q}`, i % 5 ? 2.5 : 6, .9); }
  F(x, O(cx, cy, 213), { f: 1, s: 0 });
  x.fillStyle = B; for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * T; em(x, cx + Math.cos(a) * 200, cy + Math.sin(a) * 200, 1, a + Math.PI / 2, () => { x.fillStyle = B; x.fill(O(0, -3, 4.5)); x.fill(new Path2D('M-2.5 -2L-5 9H5L2.5 -2Z')); }); } x.fillStyle = W;
  // buraco da fechadura: portas dentro de portas
  for (let i = 0; i < 6; i++) { const q = 187 - i * 25, b = q * .62;
    const p = new Path2D(); p.arc(cx, cy, q, Math.PI * .72, Math.PI * 2.28); p.lineTo(cx + b * 1.25, 720 - i * 14); p.lineTo(cx - b * 1.25, 720 - i * 14); p.closePath(); F(x, p, { s: 1 - i * .12, w: i ? 3 : 5 });
    if (i < 3) for (let k = 0; k < 26; k++) { const a = Math.PI * .75 + k / 25 * Math.PI * 1.5; L(x, `M${cx + Math.cos(a) * (q - 5)} ${cy + Math.sin(a) * (q - 5)}L${cx + Math.cos(a) * (q - 11)} ${cy + Math.sin(a) * (q - 11)}`, 2.5, .6); } }
  // chaves erradas de quem tentou
  const ch = [
    [60, 446, .8, .04, 1, [[8, 22, 8], [24, 28, 8], [40, 16, 8]]],
    [574, 150, .72, -.07, 4, [[8, 28, 9], [26, 18, 9], [44, 28, 9]]], [634, 166, 1.12, .05, 0, [[8, 30, 12], [32, 22, 12]]],
    [658, 590, .7, -.05, 3, [[8, 24, 12]]],
  ];
  const ant = { 60: 420, 658: 440 };
  for (const c of ch) { elos(x, c[0], ant[c[0]] || 0, c[1] - 1); chave(x, ...c); }
  for (const [a, b, c] of [[112, 128, 13], [492, 128, 9], [590, 390, 10], [94, 330, 8]]) brilho(x, a, b, c);
}

/* ---------- Esfingrande ---------- */
function ampulheta(x, cx, cy, s, cheia) { // 100 x 170, centro em 0,0. cheia = areia em cima
  em(x, cx, cy, s * .62, 0, () => {
    L(x, 'M-42 -72V72M42 -72V72', 6);
    const v = F(x, 'M-32 -72Q-34 -28 -5 0Q-34 28 -32 72H32Q34 28 5 0Q34 -28 32 -72Z', { w: 4 });
    dentro(x, v, () => {
      if (cheia) { F(x, 'M-40 -44Q0 -34 40 -44V0H-40Z', { f: 1, s: 0 }); F(x, 'M-34 74Q0 40 34 74Z', { f: 1, s: 0 }); L(x, 'M0 0V56', 4); }
      else { F(x, 'M-40 74V40Q0 -2 40 40V74Z', { f: 1, s: 0 }); x.strokeStyle = B; L(x, 'M-24 58Q0 34 24 58M-14 68Q0 54 14 68', 2.5); x.strokeStyle = W; }
    });
    L(x, 'M-22 -60Q-22 -38 -12 -24M-22 60Q-22 38 -12 24', 3, .9);
    for (const k of [-1, 1]) { F(x, `M-54 ${k * 72}H54V${k * 84}H-54Z`, { f: 1, s: 0 }); F(x, `M-46 ${k * 88}H46V${k * 94}H-46Z`, { f: 1, s: 0 }); }
  }, s);
}
function lua(x, cx, cy, q, fase) { // fase 0 nova, 1 cheia
  F(x, O(cx, cy, q), { w: 3 });
  if (fase === 1) { F(x, O(cx, cy, q), { f: 1, s: 0 }); x.fillStyle = B; for (const [a, b, c] of [[-.3, -.3, .2], [.35, .1, .15], [-.1, .45, .12]]) x.fill(O(cx + a * q, cy + b * q, c * q)); x.fillStyle = W; return; }
  if (!fase) return;
  const lado = fase > 0 ? 1 : -1, k = Math.abs(fase) * 2 - 1, p = new Path2D();
  p.arc(cx, cy, q, -Math.PI / 2, Math.PI / 2, lado < 0); p.ellipse(cx, cy, Math.abs(k) * q, q, 0, Math.PI / 2, -Math.PI / 2, (k > 0) !== (lado > 0)); F(x, p, { f: 1, s: 0 });
}

function esfingrande(x, r) {
  ini(x);
  const cx = 360, cy = 340, passo = 60, r0 = 110, n = 4;
  const P = (q, a) => [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  // labirinto redondo
  const R = r0 + passo * (n - 1);
  F(x, O(cx, cy, R + 14), { w: 4 });
  const vao = [[-2.9, -.9], [-2.2, 2.6], [-.98, -1.6, .4], [-1.6]];
  for (let i = 0; i < n; i++) {
    const q = r0 + i * passo, ab = 21 / q, g = vao[i].map(a => (a + T) % T).sort((a, b) => a - b);
    for (let k = 0; k < g.length; k++) { const a = g[k] + ab, b = (k + 1 < g.length ? g[k + 1] : g[0] + T) - ab, p = new Path2D(); p.arc(cx, cy, q, a, b); x.lineCap = 'butt'; L(x, p, i === n - 1 ? 13 : 11); x.lineCap = 'round'; }
  }
  const muro = [[2, -2.68], [2, -2.08], [2, -1.1], [2, -.56], [2, .15], [2, 2.9], [1, -2.42], [1, -1.3], [1, -.7], [1, -2.9], [0, -2.5], [0, -1.2]];
  for (const [k, a] of muro) L(x, `M${P(r0 + k * passo, a)}L${P(r0 + (k + 1) * passo, a)}`, 9);
  // quem ainda procura a resposta, com lanterna, e quem desistiu
  const meio = r0 + 2.5 * passo;
  for (let i = 0; i < 3; i++) { const u = P(meio - 14 + (i % 2 ? 5 : -5), -.7 + i * .045); F(x, O(u[0], u[1], 4, 2.4, .9), { f: 1, s: 0, vaza: 1 }); }
  { const u = P(meio - 3, -.83); em(x, u[0], u[1], 1.7, -.83 + Math.PI / 2, () => { F(x, 'M-9 13L-4 -5Q0 -9 4 -5L9 13Z', { f: 1, s: 0 }); F(x, O(0, -10, 5), { f: 1, s: 0 }); L(x, 'M4 -2L13 -5', 2.5); F(x, O(14, 0, 3.6), { f: 1, s: 0 }); }); }
  { const u = P(meio, -2.36); em(x, u[0], u[1], 1.75, -2.36 + Math.PI / 2, () => { F(x, O(0, -7, 7), { f: 1, s: 0 }); F(x, 'M-4 -3H4V3H-4Z', { f: 1, s: 0 }); x.fillStyle = B; x.fill(O(-2.6, -7, 2)); x.fill(O(2.6, -7, 2)); x.fillStyle = W; L(x, 'M-11 8L11 13M-11 13L11 8', 3); }); }
  // luas
  F(x, O(cx, cy, 338), { s: .7, w: 3, vaza: 1 }); x.setLineDash([2, 12]); L(x, O(cx, cy, 325), 4, .7); x.setLineDash([]);
  for (const [a, b, q, f] of [[74, 152, 27, 1], [57, 222, 17, .25], [130, 86, 22, .75], [646, 152, 27, -.75], [664, 214, 15, -.25], [590, 86, 22, 1]]) { F(x, O(a, b, q + 8), { s: 0 }); lua(x, a, b, q, f); }
  // deserto: cheia de um lado, vazia do outro
  F(x, 'M0 520Q60 496 130 540Q240 600 360 590Q500 600 590 544Q660 500 720 524V900H0Z', { w: 5 });
  for (let i = 1; i < 5; i++) L(x, `M0 ${520 + i * 11}Q60 ${496 + i * 12} 130 ${540 + i * 12}M590 ${544 + i * 12}Q660 ${500 + i * 12} 720 ${524 + i * 11}`, 2.5, .8 - i * .13);
  for (let i = 0; i < 7; i++) L(x, `M0 ${716 + i * 25}Q180 ${690 + i * 25} 360 ${716 + i * 25}T720 ${712 + i * 25}`, 3, .45);
  F(x, 'M38 560H104V736H38ZM622 560H690V736H622Z', { s: 0 }); ampulheta(x, 74, 646, .88, true); ampulheta(x, 654, 646, .88, false);
  F(x, 'M0 730Q60 722 120 736V750H0ZM600 736Q670 722 720 730V750H600Z', { w: 4 });
  for (const [a, b, c] of [[112, 214, 8], [612, 200, 8]]) brilho(x, a, b, c);
}

export default { dunamar, miragrifo, chacaronte, esfingrande };
