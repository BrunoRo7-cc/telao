// Fundos exclusivos do bloco medo-c: Pesadelor, Lençolorde, Espantirano e Titereiro.
const PI = Math.PI, TAU = PI * 2;

// ---- ferramentas de gravura
const poli = (x, p, fecha = true) => { x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]); if (fecha) x.closePath(); };
// forma que tapa o que está atrás: preto por baixo, luz "cheio" por cima, contorno com alfa a
function forma(x, a, lw, f, cheio = 0) {
  x.beginPath(); f(); x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff';
  if (cheio) { x.globalAlpha = cheio; x.fill(); }
  if (lw) { x.globalAlpha = a; x.lineWidth = lw; x.stroke(); }
}
const risco = (x, a, lw, f) => { x.beginPath(); f(); x.globalAlpha = a; x.lineWidth = lw; x.stroke(); };
const cheia = (x, a, f) => { x.beginPath(); f(); x.globalAlpha = a; x.fill(); };
const preta = (x, f, lw = 0) => { x.beginPath(); f(); x.globalAlpha = 1; if (lw) { x.strokeStyle = '#000'; x.lineWidth = lw; x.stroke(); x.strokeStyle = '#fff'; } else { x.fillStyle = '#000'; x.fill(); x.fillStyle = '#fff'; } };
const bola = (x, X, Y, r) => { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, TAU); };
const estrela = (x, X, Y, r, a = 1) => cheia(x, a, () => { x.moveTo(X, Y - r); for (let i = 0; i < 4; i++) { const t = -PI / 2 + (i + 1) * PI / 2, m = t - PI / 4; x.quadraticCurveTo(X + Math.cos(m) * r * .13, Y + Math.sin(m) * r * .13, X + Math.cos(t) * r, Y + Math.sin(t) * r); } });
const em = (x, X, Y, s, g, f) => { x.save(); x.translate(X, Y); x.rotate(g); x.scale(s, s); f(); x.restore(); };

// ---- Pesadelor: portas abertas ao longo da espiral do sonho
const arco = (x, l, h) => { x.moveTo(-l, h); x.lineTo(-l, -h + l); x.arc(0, -h + l, l, PI, TAU); x.lineTo(l, h); x.closePath(); };
function porta(x, X, Y, s, g, lado, dentro, a = 1) {
  em(x, X, Y, s, g, () => {
    x.scale(lado, 1);
    // luz que escapa pela soleira
    for (let i = 0; i < 7; i++) risco(x, a * .55, 2.4 / s, () => { const k = i / 6 * 2 - 1; x.moveTo(k * 36, 102); x.lineTo(k * 72 + 16, 128 + (i % 2) * 26); });
    forma(x, a, 5, () => arco(x, 54, 98)); forma(x, a, 2.5, () => arco(x, 46, 92));
    cheia(x, a * .95, () => arco(x, 38, 88));
    for (let i = 0; i <= 8; i++) risco(x, a, 2, () => { const t = PI + i * PI / 8; x.moveTo(Math.cos(t) * 46, -44 + Math.sin(t) * 46); x.lineTo(Math.cos(t) * 54, -44 + Math.sin(t) * 54); });
    dentro();
    forma(x, a, 4, () => poli(x, [[-62, 92], [62, 92], [68, 104], [-68, 104]]), .25);
    // folha escancarada
    x.save(); x.transform(.72, .2, 0, 1, 54, 6);
    const folha = d => { x.moveTo(d, 90 - d); x.lineTo(d, -78 + d); x.quadraticCurveTo(46, -80 + d, 74 - d, -44 + d * .5); x.lineTo(74 - d, 90 - d); x.closePath(); };
    forma(x, a, 5, () => folha(0), .14);
    risco(x, a, 2.5, () => { poli(x, [[14, -10], [14, -58], [40, -54], [60, -36], [60, -10]]); poli(x, [[14, 8], [60, 8], [60, 74], [14, 74]]); });
    for (let i = 0; i < 6; i++) risco(x, a * .7, 1.8, () => { x.moveTo(20, 18 + i * 9); x.lineTo(54, 18 + i * 9); });
    cheia(x, a, () => bola(x, 66, 0, 5)); x.restore();
  });
}
function ferradura(x, X, Y, s, g, a) {
  em(x, X, Y, s, g, () => { risco(x, a, 9, () => { x.moveTo(-11, 17); x.bezierCurveTo(-26, -8, -14, -22, 0, -22); x.bezierCurveTo(14, -22, 26, -8, 11, 17); });
    for (const [q, w] of [[-14, 6], [-15, -6], [-8, -17], [8, -17], [15, -6], [14, 6]]) preta(x, () => bola(x, q, w, 1.7)); });
}
const olhoPreto = x => { preta(x, () => { x.moveTo(-33, -10); x.quadraticCurveTo(0, -50, 33, -10); x.quadraticCurveTo(0, 26, -33, -10); }); cheia(x, 1, () => bola(x, 0, -12, 14)); preta(x, () => { x.moveTo(0, -25); x.quadraticCurveTo(8, -12, 0, 1); x.quadraticCurveTo(-8, -12, 0, -25); });
  for (let i = 0; i < 5; i++) preta(x, () => { const k = i / 4 * 2 - 1; x.moveTo(k * 22, -32 + Math.abs(k) * 9); x.lineTo(k * 30, -44 + Math.abs(k) * 10); }, 3.5);
  for (let i = 0; i < 3; i++) preta(x, () => { x.moveTo(-32, 40 + i * 16); x.quadraticCurveTo(-14, 30 + i * 16, 0, 40 + i * 16); x.quadraticCurveTo(16, 50 + i * 16, 32, 40 + i * 16); }, 3.5); };
const escadaPreta = x => { for (let i = 0; i < 7; i++) preta(x, () => x.rect(-37 + i * 6, 74 - i * 15, 74 - i * 12, 5)); preta(x, () => { bola(x, 0, -52, 17); }); cheia(x, 1, () => bola(x, 7, -57, 15)); };
const luaPreta = x => { preta(x, () => bola(x, -2, -28, 25)); cheia(x, 1, () => bola(x, 9, -34, 21)); for (const [q, w, r] of [[16, -36, 9], [-20, 22, 8], [18, 40, 11], [-14, 64, 7]]) { x.fillStyle = '#000'; x.beginPath(); for (let i = 0; i < 8; i++) { const t = i * PI / 4, k = i % 2 ? r * .3 : r; x.lineTo(q + Math.cos(t) * k, w + Math.sin(t) * k); } x.globalAlpha = 1; x.fill(); x.fillStyle = '#fff'; } };

// ---- Lençolorde: varal do castelo
function torre(x, X, Y, s, g, larg, alt, janelas) {
  em(x, X, Y, s, g, () => {
    const L = larg / 2;
    forma(x, 1, 5, () => x.rect(-L, 0, larg, alt));
    for (let f = 0; f * 24 < alt; f++) { risco(x, .5, 2, () => { x.moveTo(-L, f * 24 + 14); x.lineTo(L, f * 24 + 14); }); for (let k = 0; k < 4; k++) { const q = -L + (k + (f % 2 ? .5 : 1)) * larg / 4; if (q < L - 3) risco(x, .5, 2, () => { x.moveTo(q, f * 24 + 14); x.lineTo(q, f * 24 + 38); }); } }
    x.save(); x.beginPath(); x.rect(-L, 0, larg, alt); x.clip(); for (let i = 0; i < alt / 7; i++) risco(x, .8, 2.2, () => { x.moveTo(L, i * 7); x.lineTo(L - 20 - (i % 3) * 5, i * 7 + 9); }); x.restore();
    for (const [q, w, t] of janelas) em(x, q, w, t, 0, () => {
      forma(x, 1, 4, () => arco(x, 20, 31)); cheia(x, 1, () => arco(x, 15, 27));
      // assombração espiando
      preta(x, () => { x.moveTo(-10, 27); x.lineTo(-10, 0); x.quadraticCurveTo(0, -24, 10, 0); x.lineTo(10, 27); }); cheia(x, 1, () => { bola(x, -4, 0, 2.8); bola(x, 4, 0, 2.8); });
      risco(x, 1, 4, () => { x.moveTo(-23, 32); x.lineTo(23, 32); });
    });
    forma(x, 1, 5, () => poli(x, [[-L - 12, -14], [L + 12, -14], [L + 4, 6], [-L - 4, 6]]), .25);
    const H = 120, topo = [8, -14 - H];
    forma(x, 1, 5, () => { x.moveTo(-L - 20, -14); x.quadraticCurveTo(-L * .35, -50, topo[0], topo[1]); x.quadraticCurveTo(L * .55, -50, L + 20, -14); x.closePath(); });
    x.save(); x.clip(); for (let f = 0; f < 9; f++) for (let k = -8; k < 9; k++) risco(x, .85, 2.2, () => { const q = k * 13 + (f % 2) * 6.5, w = -18 - f * 13; x.moveTo(q - 6.5, w - 6); x.quadraticCurveTo(q, w + 8, q + 6.5, w - 6); }); x.restore();
    cheia(x, 1, () => bola(x, topo[0], topo[1], 6));
  });
}
function pregador(x, X, Y, g) { em(x, X, Y, 1, g, () => { forma(x, 1, 2.5, () => { poli(x, [[-6, -15], [-1, -15], [-2, 17], [-7, 17]]); poli(x, [[1, -15], [6, -15], [7, 17], [2, 17]]); }); cheia(x, 1, () => bola(x, 0, -1, 3.4)); }); }
// lençol preso no varal (ou solto, voando) já com cara de fantasma
function lencol(x, X, Y, s, g, vento, cara, a = 1, preso = true) {
  em(x, X, Y, s, g, () => {
    const v = vento, c = () => { x.moveTo(-42, 0); x.quadraticCurveTo(0, 15, 42, 0); x.bezierCurveTo(44, 36, 40 + v, 62, 52 + v, 100);
      x.quadraticCurveTo(42 + v, 118, 30 + v, 102); x.quadraticCurveTo(18 + v, 90, 8 + v, 108); x.quadraticCurveTo(-3 + v, 124, -14 + v, 106); x.quadraticCurveTo(-26 + v, 92, -36 + v, 110); x.quadraticCurveTo(-46 + v, 118, -52 + v, 100); x.bezierCurveTo(-42 + v, 62, -40, 36, -42, 0); x.closePath(); };
    forma(x, a, 3, c, a * .95);
    for (const [q, w] of [[-30, 58], [-12, 66], [10, 66], [30, 58]]) preta(x, () => { x.moveTo(q * 1.05 + v, w + 38); x.quadraticCurveTo(q + v * .5, w + 14, q * .95 + v * .3, w); }, 2.4);
    for (const l of [-1, 1]) preta(x, () => { x.moveTo(l * 39, 5); x.quadraticCurveTo(l * 27, 17, l * 24, 25); }, 2.2);
    preta(x, () => { for (const l of [-1, 1]) { x.moveTo(l * 5, 38); x.quadraticCurveTo(l * 14, 22, l * 24, 27); x.quadraticCurveTo(l * 23, 47, l * 12, 47); x.quadraticCurveTo(l * 5, 46, l * 5, 38); } });
    if (cara) preta(x, () => { x.moveTo(-10, 56); x.quadraticCurveTo(0, 48, 10, 56); x.quadraticCurveTo(8, 78, 0, 78); x.quadraticCurveTo(-8, 78, -10, 56); });
    else preta(x, () => { x.moveTo(-17, 55); x.quadraticCurveTo(0, 74, 17, 55); }, 4);
    if (preso) { pregador(x, -38, 0, -.08); pregador(x, 38, 0, .08); }
  });
}

// ---- Espantirano: três cidades num mundo redondo e a debandada dos corvos
function corvo(x, X, Y, s, lado, g) { // de perfil, asas erguidas, fugindo para o lado dado
  x.save(); x.translate(X, Y); x.scale(s * lado, s); x.rotate(g);
  const longe = () => { x.moveTo(6, -8); x.quadraticCurveTo(12, -48, 48, -82); x.lineTo(46, -64); x.lineTo(56, -66); x.lineTo(47, -50); x.lineTo(54, -48); x.lineTo(43, -36); x.lineTo(47, -31); x.quadraticCurveTo(36, -18, 28, -6); x.closePath(); };
  const corpo = () => { x.moveTo(74, 4); x.quadraticCurveTo(64, -8, 54, -9); x.quadraticCurveTo(42, -20, 28, -10); x.quadraticCurveTo(8, -12, -14, -4); x.lineTo(-62, 6); x.lineTo(-54, 13); x.lineTo(-66, 19); x.lineTo(-52, 22); x.lineTo(-58, 30); x.quadraticCurveTo(-26, 26, -8, 20); x.quadraticCurveTo(26, 24, 46, 8); x.lineTo(56, 5); x.closePath(); };
  const perto = () => { x.moveTo(22, 0); x.quadraticCurveTo(14, -34, -8, -56); x.quadraticCurveTo(-28, -76, -62, -84); x.lineTo(-52, -73); x.lineTo(-74, -70); x.lineTo(-54, -60); x.lineTo(-74, -52); x.lineTo(-52, -46); x.lineTo(-66, -34); x.lineTo(-44, -32); x.lineTo(-52, -18); x.lineTo(-32, -18); x.lineTo(-34, -5); x.quadraticCurveTo(-8, 10, 22, 0); x.closePath(); };
  for (const f of [longe, corpo, perto]) { x.beginPath(); f(); x.globalAlpha = 1; x.strokeStyle = '#000'; x.lineWidth = 8; x.stroke(); x.strokeStyle = '#fff'; x.fill(); }
  for (const [a, b, c, d] of [[-10, -46, -50, -66], [-4, -36, -50, -53], [2, -26, -44, -39], [6, -16, -34, -25]]) preta(x, () => { x.moveTo(a, b); x.lineTo(c, d); }, 2.8);
  preta(x, () => bola(x, 45, -5, 3)); preta(x, () => { x.moveTo(56, -2); x.lineTo(70, 3); }, 2); x.restore();
}
const janela = (x, X, Y, l = 6, h = 9) => cheia(x, 1, () => x.rect(X - l / 2, Y - h, l, h));
const sombra = (x, l, h) => { for (let i = 0; i < h / 5; i++) risco(x, .7, 1.8, () => { x.moveTo(l, -i * 5); x.lineTo(l * .45, -i * 5 - 4); }); };
const casa = (x, l, h, t) => { forma(x, 1, 3.5, () => x.rect(-l, -h, l * 2, h + 6)); sombra(x, l, h); janela(x, -l * .4, -h * .38); if (h > 34) janela(x, -l * .4, -h * .72); forma(x, 1, 3.5, () => poli(x, [[-l - 5, -h], [0, -h - t], [l + 5, -h]]), .8); };
const agulha = (x, l, h, t) => { forma(x, 1, 3.5, () => x.rect(-l, -h, l * 2, h + 6)); sombra(x, l, h); janela(x, -2, -h * .22, 6, 11); forma(x, 1, 3, () => bola(x, 0, -h + 15, l * .62), 1); preta(x, () => { x.moveTo(0, -h + 15); x.lineTo(0, -h + 9); x.moveTo(0, -h + 15); x.lineTo(4, -h + 17); }, 2); forma(x, 1, 3.5, () => poli(x, [[-l - 6, -h], [0, -h - t], [l + 6, -h]]), .8); };
const moinho = x => { forma(x, 1, 3.5, () => poli(x, [[-19, 6], [-12, -52], [12, -52], [19, 6]])); sombra(x, 15, 48); janela(x, -4, -14, 7, 12); forma(x, 1, 3.5, () => { x.moveTo(-15, -52); x.quadraticCurveTo(0, -80, 15, -52); x.closePath(); }, .8);
  for (let i = 0; i < 4; i++) em(x, 0, -58, 1, .4 + i * PI / 2, () => { forma(x, 1, 2.5, () => x.rect(3, 6, 13, 38), .2); risco(x, 1, 3.5, () => { x.moveTo(0, 0); x.lineTo(3, 46); }); for (let k = 0; k < 4; k++) risco(x, 1, 1.8, () => { x.moveTo(3, 13 + k * 8); x.lineTo(16, 13 + k * 8); }); }); cheia(x, 1, () => bola(x, 0, -58, 5)); };
const caixaDagua = x => { risco(x, 1, 3.5, () => { x.moveTo(-15, 4); x.lineTo(-10, -42); x.moveTo(15, 4); x.lineTo(10, -42); x.moveTo(-14, -6); x.lineTo(11, -36); x.moveTo(14, -6); x.lineTo(-11, -36); }); forma(x, 1, 3.5, () => x.rect(-19, -76, 38, 34)); for (let i = 1; i < 6; i++) risco(x, .8, 2, () => { x.moveTo(-19 + i * 6.4, -74); x.lineTo(-19 + i * 6.4, -44); }); forma(x, 1, 3.5, () => poli(x, [[-24, -76], [0, -98], [24, -76]]), .8); };
const chamine = x => { forma(x, 1, 3.5, () => poli(x, [[-9, 6], [-6, -74], [6, -74], [9, 6]])); sombra(x, 8, 66); cheia(x, 1, () => x.rect(-9, -80, 18, 7)); };

// ---- Titereiro
function ex_dono(x) { // o antigo dono, agora pendurado: 0,0 = pescoço
  const osso = (p, lw) => { preta(x, () => poli(x, p, false), lw + 8); risco(x, 1, lw, () => poli(x, p, false)); };
  osso([[-10, 92], [-22, 132], [-12, 172]], 11); osso([[12, 92], [16, 136], [30, 170]], 11);
  for (const [q, w, g] of [[-14, 176, .5], [33, 173, .7]]) em(x, q, w, 1, g, () => forma(x, 1, 3, () => { x.moveTo(-8, -5); x.lineTo(6, -5); x.quadraticCurveTo(22, 2, 20, 9); x.lineTo(-8, 9); x.closePath(); }, .85));
  osso([[-22, 14], [-46, 30], [-50, -16]], 11); osso([[22, 14], [46, 34], [50, -8]], 11);
  forma(x, 1, 4, () => { x.moveTo(-24, 4); x.quadraticCurveTo(0, -4, 24, 4); x.lineTo(20, 58); x.lineTo(34, 122); x.lineTo(18, 108); x.lineTo(4, 74); x.lineTo(-4, 74); x.lineTo(-18, 108); x.lineTo(-34, 122); x.lineTo(-20, 58); x.closePath(); }, .16);
  forma(x, 1, 3, () => poli(x, [[-11, 4], [11, 4], [3, 60], [-3, 60]]), .9); for (const w of [26, 40, 52]) preta(x, () => bola(x, 0, w, 2.4));
  forma(x, 1, 2.5, () => poli(x, [[0, 9], [-13, 2], [-13, 17], [0, 10], [13, 17], [13, 2]]), 1);
  for (let i = 0; i < 6; i++) for (const l of [-1, 1]) risco(x, .8, 2, () => { x.moveTo(l * (21 + Math.max(0, i - 2) * 1.6), 34 + i * 12); x.lineTo(l * 10, 42 + i * 12); });
  for (const [q, w] of [[-50, -22], [50, -14]]) { forma(x, 1, 3, () => bola(x, q, w, 8), .9); }
  em(x, 3, -4, 1, .24, () => { // cabeça tombada
    forma(x, 1, 4, () => x.ellipse(0, -22, 21, 25, 0, 0, TAU), .95);
    preta(x, () => { for (const q of [-9, 9]) { x.moveTo(q - 4, -30); x.lineTo(q + 4, -22); x.moveTo(q + 4, -30); x.lineTo(q - 4, -22); } }, 3.2);
    preta(x, () => { x.moveTo(-15, -9); x.quadraticCurveTo(-7, -18, 0, -13); x.quadraticCurveTo(7, -18, 15, -9); x.quadraticCurveTo(7, -9, 0, -10); x.quadraticCurveTo(-7, -9, -15, -9); }); preta(x, () => { x.moveTo(-6, -2); x.quadraticCurveTo(0, -6, 6, -2); }, 2.4);
    forma(x, 1, 4, () => x.ellipse(0, -41, 33, 7, 0, 0, TAU), .3); forma(x, 1, 4, () => { x.moveTo(-20, -42); x.lineTo(-23, -86); x.quadraticCurveTo(0, -93, 23, -86); x.lineTo(20, -42); x.quadraticCurveTo(0, -36, -20, -42); }); cheia(x, 1, () => { x.moveTo(-20, -43); x.lineTo(-21, -54); x.quadraticCurveTo(0, -48, 21, -54); x.lineTo(20, -43); x.quadraticCurveTo(0, -37, -20, -43); }); for (let i = 0; i < 5; i++) risco(x, .8, 2, () => { x.moveTo(20, -62 - i * 5); x.lineTo(8, -58 - i * 5); });
  });
}
function cruzeta(x, X, Y, s, g) { em(x, X, Y, s, g, () => { for (const [a, l] of [[.42, 44], [-.12, 62]]) em(x, 0, 0, 1, a, () => { forma(x, 1, 4, () => x.roundRect(-l, -8, l * 2, 16, 6), .16); for (const q of [-1, 1]) cheia(x, 1, () => x.roundRect(q * l - (q > 0 ? 12 : 0), -8, 12, 16, 5)); for (let i = 0; i < 4; i++) risco(x, .8, 1.8, () => { x.moveTo(-l + 18 + i * l * .38, -2); x.lineTo(-l + 18 + i * l * .38 + l * .26, 1 + i % 2 * 2); }); }); cheia(x, 1, () => bola(x, 0, 0, 6)); }); }
function tesoura(x, X, Y, s, g, abre) {
  em(x, X, Y, s, g, () => { for (const l of [1, -1]) { x.save(); x.scale(l, 1); x.rotate(-abre);
    risco(x, 1, 10, () => x.ellipse(28, -92, 21, 30, .3, 0, TAU)); preta(x, () => x.ellipse(28, -92, 21, 30, .3, 0, TAU), 3);
    forma(x, 1, 4, () => { x.moveTo(-9, 4); x.quadraticCurveTo(-2, -30, 14, -66); x.lineTo(24, -62); x.quadraticCurveTo(12, -28, 12, 4); x.closePath(); }, .3);
    forma(x, 1, 4, () => { x.moveTo(-11, 0); x.lineTo(12, 0); x.quadraticCurveTo(16, 80, -6, 178); x.quadraticCurveTo(-12, 90, -11, 0); x.closePath(); }, .12);
    cheia(x, 1, () => { x.moveTo(-9, 12); x.lineTo(0, 12); x.quadraticCurveTo(2, 90, -6, 174); x.quadraticCurveTo(-10, 90, -9, 12); });
    for (let i = 0; i < 9; i++) risco(x, .8, 1.8, () => { x.moveTo(11.5 - i * .5, 22 + i * 10); x.lineTo(4, 30 + i * 10); }); x.restore(); }
    forma(x, 1, 4, () => bola(x, 0, 0, 10), 1); preta(x, () => { x.moveTo(-5, -4); x.lineTo(5, 4); }, 3); });
}
const desfiado = (x, X, Y, l) => { for (let i = 0; i < 5; i++) risco(x, 1, 2, () => { const k = i - 2; x.moveTo(X, Y); x.quadraticCurveTo(X + k * 2, Y + l * 8, X + k * 6, Y + l * (15 - Math.abs(k) * 2)); }); };

export default {
  // Portas escancaradas em volta da espiral do sonho; de cada uma vaza luz, e as ferraduras marcam por onde ele passou.
  pesadelor(x, r) {
    const cx = 360, cy = 400, E = (t, d) => { const q = (70 + 46 * t) * d; return [cx + Math.cos(t) * q, cy + Math.sin(t) * q * 1.12]; };
    for (let k = 0; k < 7; k++) risco(x, k % 6 ? .5 : .95, k % 6 ? 2.4 : 5, () => { for (let t = 1; t < 13; t += .06) { const [q, w] = E(t, .94 + k * .035); t === 1 ? x.moveTo(q, w) : x.lineTo(q, w); } });
    for (let i = 0; i < 46; i++) { const X = r() * 720, Y = 105 + r() * 560; estrela(x, X, Y, 4 + r() * 7, .6); }
    for (const [X, Y, s] of [[204, 118, .8], [560, 128, .7], [592, 306, .7], [626, 598, 1], [318, 668, 1], [396, 640, .85]]) ferradura(x, X, Y, s, (X - cx) / 420, 1);
    porta(x, 338, 142, .46, -.08, 1, () => escadaPreta(x));
    porta(x, 100, 206, .88, -.07, 1, () => olhoPreto(x));
    porta(x, 637, 204, .62, .1, -1, () => escadaPreta(x));
    porta(x, 618, 448, .98, .05, -1, () => luaPreta(x));
    porta(x, 80, 516, .5, .08, 1, () => luaPreta(x));
    for (const [X, Y, q] of [[160, 118, 13], [600, 146, 10], [66, 330, 14], [652, 330, 13], [654, 660, 14], [450, 640, 11]]) estrela(x, X, Y, q);
  },

  // Varal estendido entre as torres tortas do castelo: os lençóis pendurados já viraram assombração.
  lencolorde(x, r) {
    x.save(); x.beginPath(); x.arc(360, 290, 262, 0, TAU); x.clip(); for (let i = 0; i < 48; i++) { const y = 30 + i * 11; risco(x, .34, 1.5 + 3 * Math.abs(Math.sin(i * .21)), () => { x.moveTo(90, y); for (let q = 90; q <= 630; q += 20) x.lineTo(q, y + Math.sin(q * .02 + i * .35) * 3); }); } x.restore();
    risco(x, .8, 4, () => x.arc(360, 290, 262, 0, TAU));
    const corda = (a, b, c, d, q) => risco(x, 1, 3.5, () => { x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2, (b + d) / 2 + q, c, d); });
    corda(60, 100, 660, 100, 40); corda(100, 262, 206, 300, 22); corda(620, 262, 514, 300, 22);
    torre(x, 98, 272, 1, -.04, 74, 470, [[-2, 52, 1], [4, 128, .8], [-2, 250, 1]]);
    torre(x, 622, 272, 1, .04, 74, 470, [[2, 52, 1], [-4, 128, .8], [2, 250, 1]]);
    lencol(x, 236, 113, .82, .06, 10, false); lencol(x, 362, 112, .5, 0, -8, true, .85); lencol(x, 484, 113, .82, -.06, -10, true);
    lencol(x, 176, 288, .5, .12, 14, true, 1, false); lencol(x, 544, 288, .5, -.12, -14, false, 1, false);
    for (let i = 0; i < 18; i++) estrela(x, r() * 720, 105 + r() * 120, 3 + r() * 4, .5);
  },

  // Mundo redondo com três cidades vazias de corvos: o bando inteiro foge dele em todas as direções.
  espantirano(x, r) {
    const cx = 360, cy = 458, R = 292;
    for (let i = 0; i < 96; i++) { const t = i / 96 * TAU, a = R + 18 + r() * 40, b = a + 60 + r() * 330; risco(x, i % 2 ? .22 : .42, i % 2 ? 2 : 3, () => { x.moveTo(cx + Math.cos(t) * a, cy + Math.sin(t) * a); x.lineTo(cx + Math.cos(t) * b, cy + Math.sin(t) * b); }); }
    forma(x, 1, 6, () => bola(x, cx, cy, R)); risco(x, .8, 2.5, () => bola(x, cx, cy, R - 12));
    for (let i = 0; i < 90; i++) { const t = i / 90 * TAU; risco(x, .55, 2.5, () => { x.moveTo(cx + Math.cos(t) * (R - 18), cy + Math.sin(t) * (R - 18)); x.lineTo(cx + Math.cos(t + .05) * (R - 48), cy + Math.sin(t + .05) * (R - 48)); }); }
    const no = (g, f) => { x.save(); x.translate(cx, cy); x.rotate(g * PI / 180); x.translate(0, -R); f(); x.restore(); };
    no(-70, () => casa(x, 15, 26, 18)); no(-62, () => moinho(x)); no(-53, () => casa(x, 17, 34, 22)); no(-45, () => agulha(x, 12, 58, 30)); no(-38, () => casa(x, 14, 24, 18));
    no(-17, () => casa(x, 14, 22, 16)); no(-10, () => casa(x, 14, 34, 18)); no(0, () => agulha(x, 14, 48, 32)); no(9, () => casa(x, 16, 28, 20)); no(16, () => casa(x, 13, 20, 14));
    no(37, () => casa(x, 14, 28, 18)); no(44, () => chamine(x)); no(50, () => casa(x, 17, 38, 20)); no(59, () => caixaDagua(x)); no(68, () => casa(x, 15, 26, 18));
    for (const [X, Y, s, l, g] of [[102, 172, .72, -1, -.2], [614, 170, .66, 1, -.2], [562, 640, .5, 1, .1], [66, 420, .5, -1, 0], [655, 410, .5, 1, 0], [192, 700, .5, -1, .2], [60, 580, .4, -1, .1], [30, 110, .5, -1, -.3], [696, 110, .5, 1, -.3]]) corvo(x, X, Y, s, l, g);
  },

  // O teatro depois da virada: o antigo dono pendurado nos fios à esquerda; à direita, a tesoura que cortou os fios do boneco.
  titereiro(x, r) {
    // fachos de palco
    for (const [a, b] of [[-40, 1], [760, -1]]) { for (let i = 0; i < 16; i++) risco(x, i % 15 ? .22 : .6, i % 15 ? 2 : 3, () => { x.moveTo(360 - b * 40 + i * 5 * b, 60); x.lineTo(a + i * 17 * b, 700); }); }
    // cortinas laterais
    for (const l of [0, 1]) { x.save(); if (l) { x.translate(720, 0); x.scale(-1, 1); } x.translate(48, 0); cheia(x, .1, () => x.rect(-60, 380, 60, 400));
      forma(x, 1, 5, () => { x.moveTo(-5, 380); x.quadraticCurveTo(30, 470, 40, 560); x.quadraticCurveTo(70, 640, 62, 760); x.lineTo(-5, 760); x.closePath(); }, .1);
      for (let i = 0; i < 6; i++) risco(x, .8, i % 2 ? 2 : 4, () => { x.moveTo(-4, 400 + i * 22); x.quadraticCurveTo(i * 5 + 4, 490, 34 - i * 6, 560); x.quadraticCurveTo(56 - i * 10, 640, 52 - i * 10, 760); });
      forma(x, 1, 4, () => poli(x, [[-5, 548], [44, 552], [46, 572], [-5, 568]]), .9); x.restore(); }
    // antigo dono
    em(x, 110, 122, .66, 0, () => { const Y = 166, fio = (a, b, c, d) => risco(x, 1, 3.6, () => { x.moveTo(a, b); x.lineTo(c, d); });
      fio(-6, -130, -6, 0); fio(-58, 6, -50, Y - 24); fio(58, -6, 50, Y - 16); fio(-36, -10, -22, Y + 12); fio(36, 12, 22, Y + 12); cruzeta(x, 0, 0, 1, 0); em(x, 0, Y, 1, 0, () => ex_dono(x)); });
    // fios cortados e tesoura
    const fio = (a, b, c) => risco(x, 1, 3, () => { x.moveTo(a, b); x.lineTo(a, c); });
    for (const [q, c] of [[552, 262], [570, 280], [588, 296]]) { fio(q, 90, c); desfiado(x, q, c, 1); }
    for (const [q, c, k] of [[552, 326, 1], [576, 340, -1], [600, 350, 1]]) { risco(x, 1, 3, () => { x.moveTo(q, c); x.bezierCurveTo(q + 26 * k, c + 40, q - 34 * k, c + 60, q, c + 90); x.bezierCurveTo(q + 24 * k, c + 116, q + 40 * k, c + 80, q + 14 * k, c + 74); x.bezierCurveTo(q - 20 * k, c + 70, q - 10 * k, c + 150, q + 8 * k, c + 230); }); desfiado(x, q, c, -1); }
    tesoura(x, 622, 240, .8, .2, .22);
    for (const [q, w, s] of [[540, 246, 11], [648, 356, 13], [158, 118, 9], [66, 250, 9]]) estrela(x, q, w, s);
    // sanefa com franja
    forma(x, 1, 5, () => { x.moveTo(-5, -5); x.lineTo(-5, 84); for (let i = 0; i < 6; i++) x.quadraticCurveTo(i * 122 + 56, 128, i * 122 + 117, 84); x.lineTo(725, -5); x.closePath(); }, .08);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) risco(x, .7, 2, () => { x.moveTo(i * 122 - 5 + k * 12, 60 - k * 12); x.quadraticCurveTo(i * 122 + 56, 100 - k * 14, i * 122 + 117 - k * 12, 60 - k * 12); });
  },
};
