// Receitas dos efeitos, dos sons contínuos e das vozes dos bichos. Cada receita desenha numa Folha; `lufs` é o volume que se ouve (a hierarquia mora aqui).
// pri: 0 fundo (passos, corte), 1 ação, 2 importante, 3 alarme. tom: acompanha a tonalidade da música. var: variação de altura em semitons. abaixa: quanto a música cede, em dB.
import { Folha, HZ, SR, SRA, madeira, sinoM, pele, linha, le, onda, nivela, acaso, comSala } from './sintese.js';
const sino = (h, t, m, v, dur = .8) => { const f = HZ(m); h.tom(t, dur, f, v, { atq: .002 }); h.tom(t, dur * .5, f * 2, v * .3, { atq: .002 }); h.tom(t, dur * .28, f * 3.98, v * .2, { atq: .001 }); h.tom(t, dur * .1, f * 9.1, v * .08, { atq: .001 }); };
const toc = (h, t, f, v) => { h.modos(t, f, v, madeira); h.chiado(t, .014, v * .8, { f: f * 4, q: .8, atq: .0005 }); };
const louca = (h, t, f, v) => h.modos(t, f, v, [[1, 1, .22], [2.32, .6, .15], [4.25, .4, .09], [6.6, .2, .05]]);
const ferro = (h, t, f, v, d = 1) => h.modos(t, f, v, [[1, 1, .3 * d], [1.58, .7, .22 * d], [2.9, .5, .15 * d], [4.6, .3, .08 * d]]);
const baque = (h, t, f, v, dur = .14) => { h.tom(t, dur, f, v, { ate: f * .55 }); h.chiado(t, .025, v * .7, { tipo: 'lp', f: f * 9 }); };
const respingo = (h, t, v, n = 5) => { h.chiado(t, .22, v, { f: 1400, ate: 600, q: .7, atq: .006 }); for (let i = 0; i < n; i++) { const f = 420 + h.r() * 900; h.tom(t + .03 + h.r() * .22, .06 + h.r() * .05, f, v * .5, { ate: f * 1.9 }); } };
const moeda = (h, t, f, v) => { h.modos(t, f, v, [[1, 1, .16], [1.34, .7, .2], [2.61, .3, .08]]); h.modos(t + .06, f * 1.335, v, [[1, 1, .3], [1.34, .5, .2], [2.61, .3, .1]]); };
const sopra = (h, t, dur, a, b, v, q = .8) => h.chiado(t, dur, v, { f: a, ate: b, q, atq: dur * .35, solta: dur * .5 });
const F = (dur, lufs, pri, faz, o = {}) => ({ dur, lufs, pri, faz, n: 3, var: .7, ...o });

export const FX = {
  // --- mãos ---
  pega: F(.12, -28, 1, (h, k) => { h.tom(0, .08, 330 + k * 30, .7, { ate: 620 + k * 40 }); h.chiado(0, .03, .3, { f: 2200, q: .8 }); }, { var: 1.2 }),
  pega_prato: F(.26, -28, 1, (h, k) => { louca(h, 0, 1480 + k * 90, .5); h.tom(0, .07, 380, .4, { ate: 640 }); }),
  pega_vasilha: F(.3, -28, 1, (h, k) => { ferro(h, 0, 610 + k * 40, .45, .7); h.tom(0, .08, 260, .5, { ate: 440 }); }),
  larga: F(.14, -28, 1, (h, k) => { baque(h, 0, 230 + k * 18, .8, .11); toc(h, 0, 420 + k * 30, .35); }, { var: 1.2 }),
  larga_prato: F(.26, -28, 1, (h, k) => { louca(h, 0, 1230 + k * 70, .55); toc(h, 0, 390, .5); }),
  larga_vasilha: F(.34, -27, 1, (h, k) => { ferro(h, 0, 480 + k * 30, .6, .8); baque(h, 0, 170, .7); }),
  troca: F(.2, -28, 1, (h, k) => { h.tom(0, .07, 360 + k * 20, .6, { ate: 600 }); toc(h, .075, 460, .6); }),
  poe: F(.22, -27, 1, (h, k) => { h.tom(.01, .1, 300 + k * 40, .8, { ate: 720 + k * 60, curva: .7 }); h.chiado(0, .05, .4, { f: 1100, q: .8 }); h.tom(.1, .06, 640, .25, { ate: 900 }); }),
  junta: F(.42, -26, 1, (h, k) => { louca(h, 0, 1350 + k * 60, .35); sino(h, .03, 79 + [0, 2, 4][k], .4, .3); }, { tom: 1, var: 0 }),
  // --- preparo ---
  corta: F(.09, -31, 0, (h, k) => { h.chiado(0, .022, .7, { f: 4200 + k * 500, q: .9, atq: .0005 }); toc(h, .012, 640 + k * 45, .8); }, { n: 4, var: 1.5 }),
  corta_folha: F(.1, -31, 0, (h, k) => { h.estalos(0, .045, .9, 7, { f: 5000, espalha: .7, len: .01 }); toc(h, .018, 700 + k * 50, .5); }, { n: 4, var: 1.5 }),
  corta_duro: F(.12, -30, 0, (h, k) => { h.chiado(0, .02, .6, { f: 2800, q: .8, atq: .0005 }); toc(h, .01, 400 + k * 30, .9); h.tom(.01, .07, 170, .6, { ate: 110 }); }, { n: 4, var: 1.5 }),
  cortou: F(.4, -25, 1, (h, k) => { toc(h, 0, 560, .6); h.chiado(.03, .1, .25, { f: 3200, ate: 6000, q: .8, atq: .02 }); sino(h, .07, 84 + [0, 3, 7][k % 3], .4, .3); }, { tom: 1, var: 0 }),
  soca: F(.18, -29, 0, (h, k) => { baque(h, 0, 150 + k * 12, 1, .13); h.modos(0, 300 + k * 24, .5, madeira); h.estalos(.005, .05, .35, 5, { f: 2400 }); }, { n: 4, var: 1.2 }),
  socou: F(.42, -25, 1, (h, k) => { baque(h, 0, 140, .9, .16); toc(h, .09, 340, .5); sino(h, .1, 79 + [0, 5, 9][k % 3], .4, .3); }, { tom: 1, var: 0 }),
  bateu: F(.5, -25, 1, (h, k) => { h.tom(0, .2, 420, .3, { ate: 130, tipo: 'serra' }); ferro(h, .17, 900 + k * 40, .3, .5); sino(h, .2, 81 + [0, 3, 6][k % 3] % 7, .35, .28); }, { tom: 1, var: 0 }),
  esfrega: F(.17, -31, 0, (h, k) => { h.chiado(0, .13, .8, { f: k % 2 ? 1500 : 2300, ate: k % 2 ? 2500 : 1400, q: 1.1, atq: .03, solta: .05 }); if (k > 1) h.tom(.03, .08, 1250, .1, { ate: 1700, atq: .02, solta: .03 }); }, { n: 4, var: 1.5 }),
  lavou: F(.6, -24, 1, (h, k) => { h.tom(0, .13, 1300 + k * 90, .3, { ate: 2300, atq: .03, solta: .04 }); louca(h, .14, 1760, .35); sino(h, .15, 88, .32, .42); }, { var: .3 }),
  prato_volta: F(.34, -29, 1, (h, k) => { louca(h, 0, 1050 + k * 60, .5); louca(h, .075, 1160 + k * 60, .4); toc(h, 0, 330, .4); }),
  // --- cozimento e perigo ---
  pronto: F(1, -21, 2, h => { sino(h, 0, 88, .5, .8); sino(h, .12, 91, .5, .85); }, { n: 1, tom: 1, var: 0, abaixa: 1.5 }),
  alerta: F(.42, -17, 3, h => { for (const t of [0, .13, .26]) { h.tom(t, .1, 1568, .55, { tipo: 'quadrada', atq: .003, solta: .02 }); h.tom(t, .1, 2349, .4, { atq: .003, solta: .02 }); } }, { n: 1, var: 0, abaixa: 4 }),
  queimou: F(1.1, -15, 3, (h, k) => { h.chiado(0, .8, .8, { f: 5200, ate: 1300, q: .7, atq: .01 }); h.tom(0, .5, 300, .6, { ate: 82, tipo: 'serra' }); h.estalos(0, .6, .8, 16, { f: 1900 }); h.tom(.1, .55, 392, .28, { ate: 262, tipo: 'cana', atq: .02, solta: .15, vib: .02, vibHz: 7 }); }, { n: 2, abaixa: 5 }),
  fogo: F(1.2, -16, 3, (h, k) => { h.chiado(0, 1, 1, { f: 260, ate: 1300, q: .6, atq: .09, queda: 4.5 }); h.tom(0, .5, 74, .8, { ate: 128, atq: .06, tipo: 'triangulo' }); h.estalos(.08, .9, .9, 24, { f: 2300 }); for (const t of [.05, .25]) h.tom(t, .16, 988, .22, { ate: 1319, tipo: 'quadrada', atq: .01, solta: .04 }); }, { n: 2, abaixa: 6 }),
  apagou: F(1.1, -21, 2, h => { h.chiado(0, .9, .9, { f: 6500, ate: 1600, q: .6, atq: .015 }); h.tom(.05, .22, 420, .3, { ate: 150 }); sino(h, .4, 84, .22, .5); sino(h, .5, 88, .22, .55); }, { n: 1, tom: 1, var: 0, abaixa: 2 }),
  // --- pedidos ---
  entrega: F(1.3, -19, 2, h => { [72, 76, 79, 84].forEach((m, i) => { sino(h, i * .07, m, .4, .7); h.tom(i * .07, .35, HZ(m), .16, { tipo: 'triangulo' }); }); sino(h, .28, 88, .22, .9); louca(h, 0, 1500, .2); }, { n: 1, tom: 1, var: 0, abaixa: 3 }),
  moeda: F(.5, -23, 2, (h, k) => { moeda(h, 0, 1760 + k * 110, .5); if (k) moeda(h, .11, 1980 + k * 90, .4); }, { var: .5 }),
  combo: F(.6, -21, 2, h => { [84, 88, 91, 96].forEach((m, i) => sino(h, i * .045, m, .35, .4)); h.chiado(.1, .35, .06, { f: 8000, q: 2, atq: .1 }); }, { n: 1, tom: 1, var: 0 }),
  errou: F(.65, -20, 2, h => { for (const [t, m] of [[0, 57], [.17, 53]]) { h.tom(t, .22, HZ(m), .5, { tipo: 'cana', atq: .008, solta: .05 }); h.tom(t, .22, HZ(m) * 1.01, .3, { tipo: 'cana', atq: .008, solta: .05 }); } baque(h, 0, 150, .4); }, { n: 1, tom: 1, var: 0, abaixa: 3 }),
  pedido: F(.7, -22, 2, h => { h.chiado(0, .09, .25, { f: 2800, ate: 5200, q: .7, atq: .02 }); sino(h, .07, 79, .42, .45); sino(h, .19, 86, .42, .5); }, { n: 1, tom: 1, var: 0, abaixa: 1 }),
  pedido_perdido: F(1, -18, 3, h => { [[0, 67], [.16, 63], [.32, 60]].forEach(([t, m]) => { h.tom(t, .34, HZ(m), .4, { tipo: 'cana', atq: .012, solta: .1, vib: .01 }); h.tom(t, .34, HZ(m - 12), .4, { atq: .012, solta: .1 }); }); h.chiado(.5, .16, .4, { f: 2600, ate: 900, q: .7, atq: .01 }); }, { n: 1, tom: 1, var: 0, abaixa: 5 }),
  pedido_vence: F(.24, -19, 3, h => { for (const t of [0, .11]) { toc(h, t, 980, .7); h.tom(t, .07, 1960, .35, { atq: .002 }); } }, { n: 1, var: 0, abaixa: 2 }),
  // --- corpo ---
  corre: F(.3, -28, 1, (h, k) => { sopra(h, 0, .26, 500 + k * 60, 2300, .7); h.tom(0, .12, 170, .4, { ate: 320 }); }),
  esbarra: F(.3, -25, 1, (h, k) => { baque(h, 0, 170 + k * 15, .9, .16); h.tom(.02, .22, 300 + k * 25, .3, { ate: 200, vib: .12, vibHz: 22 }); }),
  arremessa: F(.3, -26, 1, (h, k) => { sopra(h, 0, .25, 700 + k * 80, 3400, .8, 1.2); h.tom(0, .18, 320, .4, { ate: 860 }); }),
  pega_no_ar: F(.45, -22, 2, (h, k) => { h.chiado(0, .035, .8, { f: 1700, q: .8, atq: .0006 }); h.tom(0, .07, 260, .5, { ate: 180 }); sino(h, .05, 84, .35, .3); sino(h, .1, 91, .35, .35); }, { n: 1, tom: 1, var: 0 }),
  cai_item: F(.3, -27, 1, (h, k) => { baque(h, 0, 200 + k * 20, .8, .12); baque(h, .12, 230, .35, .08); baque(h, .19, 250, .18, .06); }),
  boia: F(.42, -25, 1, (h, k) => { h.tom(0, .1, 260 + k * 30, .7, { ate: 760 }); respingo(h, .04, .5, 5); }),
  caiu: F(.85, -21, 2, (h, k) => { h.tom(0, .55, 980 + k * 60, .5, { ate: 230, atq: .02, solta: .05, vib: .02, vibHz: 9 }); baque(h, .56, 130, .9, .2); }, { n: 2, abaixa: 1 }),
  caiu_agua: F(1, -21, 2, (h, k) => { h.tom(0, .36, 900 + k * 60, .45, { ate: 300, atq: .02, solta: .04 }); h.tom(.36, .2, 120, .8, { ate: 60 }); respingo(h, .36, 1, 12); }, { n: 2, abaixa: 1 }),
  voltou: F(.6, -23, 1, h => { h.tom(0, .3, 300, .4, { ate: 900, atq: .02, solta: .06, vib: .03, vibHz: 14 }); sino(h, .24, 84, .35, .32); }, { n: 1, tom: 1, var: 0 }),
  atropela: F(.8, -19, 2, h => { ferro(h, 0, 230, .5, 1.2); baque(h, 0, 120, 1, .26); h.chiado(0, .15, .5, { f: 1300, q: .6 }); h.tom(.12, .5, 420, .25, { ate: 760, vib: .1, vibHz: 12, atq: .02, solta: .15 }); }, { n: 1, abaixa: 3 }),
  tonto: F(.95, -25, 1, h => { for (let i = 0; i < 6; i++) h.tom(i * .14, .13, 1180 + (i % 2) * 260 - i * 30, .4 - i * .04, { atq: .02, solta: .06, vib: .02, vibHz: 18 }); }, { n: 1, var: 1 }),
  sinal: F(.4, -21, 2, h => { h.tom(0, .1, 880, .4, { ate: 1175, tipo: 'triangulo', atq: .006, solta: .03 }); h.tom(.12, .2, 1175, .45, { ate: 1319, tipo: 'triangulo', atq: .006, solta: .08 }); }, { n: 1, var: 0 }),
  // --- jeitinhos: cada poder com a sua cara ---
  jeito_cheio: F(1.1, -21, 2, h => { [76, 79, 83, 86, 88].forEach((m, i) => sino(h, i * .06, m, .32, .7)); h.chiado(0, .5, .06, { f: 5000, ate: 9500, q: 1.5, atq: .2 }); }, { n: 1, tom: 1, var: 0, abaixa: 1.5 }),
  jeito_folego: F(1, -18, 2, h => { sopra(h, 0, .7, 350, 4200, .8, .7); [67, 72, 76, 79, 84].forEach((m, i) => h.tom(i * .055, .2, HZ(m), .3, { tipo: 'cana', atq: .006, solta: .06 })); }, { n: 1, tom: 1, var: 0, abaixa: 4 }),
  jeito_maos: F(1.1, -18, 2, h => { for (let i = 0; i < 10; i++) { toc(h, i * .04, 620 + i * 60, .4); sino(h, i * .04, [84, 86, 88, 91, 93, 96, 98, 100, 103, 108][i], .2, .4); } }, { n: 1, tom: 1, var: 0, abaixa: 4 }),
  jeito_brasa: F(1.2, -18, 2, h => { h.chiado(0, 1, .8, { f: 300, ate: 1900, q: .6, atq: .14 }); h.estalos(.05, .9, .7, 22, { f: 2600 }); [60, 67, 72, 76].forEach(m => h.tom(.08, .8, HZ(m), .2, { tipo: 'cana', atq: .08, solta: .4 })); }, { n: 1, tom: 1, var: 0, abaixa: 4 }),
  jeito_calma: F(1.8, -18, 2, h => { [60, 67, 72, 76, 79, 86].forEach((m, i) => { h.tom(i * .09, 1.2, HZ(m), .25, { atq: .05, solta: .7, vib: .003 }); sino(h, i * .09, m + 12, .1, 1); }); sopra(h, 0, 1.3, 1800, 600, .2); }, { n: 1, tom: 1, var: 0, abaixa: 5 }),
  jeito_carisma: F(1.2, -18, 2, h => { [[0, 79], [.1, 84], [.2, 88], [.36, 84], [.46, 91]].forEach(([t, m]) => { h.tom(t, .24, HZ(m), .3, { tipo: 'triangulo', atq: .01, solta: .08, vib: .012 }); sino(h, t, m, .2, .4); }); moeda(h, .62, 2093, .3); }, { n: 1, tom: 1, var: 0, abaixa: 4 }),
  // --- avisos do lugar: som do que vem ---
  aviso: F(.8, -19, 3, h => { [0, .2, .4].forEach(t => ferro(h, t, 780, .5, .8)); }, { n: 1, var: 0, abaixa: 3 }),
  aviso_mare: F(1.4, -19, 3, h => { for (const t of [0, .5]) { h.tom(t, .42, 185, .5, { tipo: 'cana', atq: .05, solta: .12 }); h.tom(t, .42, 233, .4, { tipo: 'cana', atq: .05, solta: .12 }); } h.chiado(.2, 1.1, .3, { f: 500, ate: 1500, q: .8, atq: .5, solta: .4 }); }, { n: 1, var: 0, abaixa: 4 }),
  aviso_vento: F(1.4, -20, 3, h => { h.chiado(0, 1.35, .8, { f: 500, ate: 1700, q: 3.5, atq: .6, solta: .5, trem: .4, tremHz: 5 }); [84, 81, 86].forEach((m, i) => sino(h, .1 + i * .17, m, .2, .6)); }, { n: 1, var: 0, abaixa: 3 }),
  aviso_escuro: F(1.5, -19, 3, h => { [554, 659, 831].forEach((f, i) => { h.tom(0, .5, f, .25, { tipo: 'triangulo', atq: .05, solta: .12, vib: .004 }); h.tom(.6, .8, f, .25, { tipo: 'triangulo', atq: .05, solta: .3, vib: .004 }); }); h.chiado(0, 1.4, .08, { f: 1600, q: 1, atq: .08, solta: .3 }); }, { n: 1, var: 0, abaixa: 4 }),
  aviso_balanco: F(1.2, -20, 3, h => { h.tom(0, .55, 210, .35, { ate: 330, tipo: 'serra', atq: .08, solta: .15, vib: .06, vibHz: 19 }); h.tom(.55, .55, 320, .35, { ate: 190, tipo: 'serra', atq: .08, solta: .15, vib: .06, vibHz: 17 }); }, { n: 1, var: 0, abaixa: 3 }),
  aviso_bonde: F(.95, -19, 3, h => { [0, .17, .34, .51].forEach(t => h.modos(t, 1046, .5, sinoM)); }, { n: 1, var: 0, abaixa: 3 }),
  aviso_redemoinho: F(1.5, -19, 3, h => { h.chiado(0, 1.45, .7, { f: 380, ate: 1500, q: 2.6, atq: .5, solta: .4, trem: .7, tremHz: 4 }); for (const [t, a, b] of [[.05, 1568, 2093], [.45, 1760, 2637]]) h.tom(t, .32, a, .4, { ate: b, atq: .04, solta: .1, vib: .012, vibHz: 7 }); }, { n: 1, var: 0, abaixa: 3 }),
  aviso_geada: F(1.5, -19, 3, h => { [100, 96, 93, 88].forEach((m, i) => { sino(h, i * .15, m, .3, .9); h.modos(i * .15 + .03, HZ(m) * 1.51, .12, [[1, 1, .2], [2.4, .5, .1]]); }); h.chiado(.1, 1.35, .22, { f: 5200, ate: 2600, q: 1.4, atq: .5, solta: .5 }); }, { n: 1, var: 0, abaixa: 3 }),
  // --- mata, circo e serra ---
  redemoinho_pega: F(.5, -24, 1, (h, k) => { h.chiado(0, .42, .8, { f: 420 + k * 50, ate: 2900, q: 1.8, atq: .1, solta: .1, trem: .6, tremHz: 15 }); h.tom(0, .4, 340 + k * 30, .45, { ate: 1250, atq: .03, solta: .08, vib: .07, vibHz: 15 }); }),
  redemoinho_solta: F(.5, -24, 1, (h, k) => { h.tom(0, .26, 1100 + k * 60, .4, { ate: 300, atq: .02, solta: .05, vib: .07, vibHz: 14 }); h.chiado(0, .25, .5, { f: 2400, ate: 600, q: 1.4, atq: .02, solta: .1 }); baque(h, .25, 210, .8, .12); toc(h, .255, 420, .4); }),
  geada: F(1.5, -24, 2, h => { h.estalos(0, 1.1, .8, 46, { f: 5200, espalha: .8, len: .012 }); for (let i = 0; i < 11; i++) h.modos(.05 + i * .1, 2100 + h.r() * 2600, .22, [[1, 1, .12], [2.3, .4, .06]]); h.chiado(0, 1.4, .25, { f: 3200, ate: 6000, q: 1, atq: .4, solta: .5 }); }, { n: 1, var: .5 }),
  pula: F(.5, -23, 1, (h, k) => { h.tom(0, .4, 150 + k * 10, .7, { ate: 620 + k * 40, tipo: 'triangulo', atq: .004, solta: .12, vib: .09, vibHz: 24 }); h.tom(0, .1, 95, .7, { ate: 150 }); h.chiado(.02, .35, .25, { f: 600, ate: 2600, q: .9, atq: .12, solta: .12 }); }, { var: 1 }),
  pousa: F(.32, -25, 1, (h, k) => { baque(h, 0, 165 + k * 14, .9, .15); h.chiado(0, .09, .4, { f: 1300, q: .7, atq: .003 }); h.tom(.05, .16, 260, .25, { ate: 360, vib: .06, vibHz: 22, atq: .02, solta: .06 }); }, { var: 1 }),
  sem_lenha: F(.95, -19, 3, (h, k) => { for (const [t, f] of [[0, 392], [.24, 311]]) { toc(h, t, f * 1.5, .6); h.tom(t, .2, f, .4, { tipo: 'cana', atq: .008, solta: .06 }); } h.chiado(.42, .5, .35, { f: 2600, ate: 700, q: .7, atq: .03 }); h.estalos(.4, .3, .4, 7, { f: 1800 }); }, { n: 1, var: 0, abaixa: 2 }),
  poe_lenha: F(.75, -23, 1, (h, k) => { toc(h, 0, 270 + k * 20, .9); baque(h, 0, 130, .7, .12); toc(h, .09, 350 + k * 25, .5); h.chiado(.12, .5, .5, { f: 380, ate: 1300, q: .6, atq: .1 }); h.estalos(.12, .5, .7, 13, { f: 2300 }); }),
  pega_lenha: F(.2, -28, 1, (h, k) => { toc(h, 0, 330 + k * 30, .7); toc(h, .05, 450 + k * 30, .45); h.chiado(0, .08, .3, { f: 1500, q: .8, atq: .01 }); }),
  larga_lenha: F(.25, -27, 1, (h, k) => { toc(h, 0, 250 + k * 20, .9); toc(h, .07, 310 + k * 20, .5); baque(h, 0, 150, .5, .08); }),
  // --- relógio e partida ---
  tempo: F(1, -19, 3, h => { [0, .16, .32].forEach((t, i) => { ferro(h, t, 1046, .4, .9); h.tom(t, .12, 2093, .2); }); }, { n: 1, var: 0, abaixa: 3 }),
  tempo_final: F(1.1, -18, 3, h => { for (let i = 0; i < 7; i++) ferro(h, i * .09, i % 2 ? 1175 : 988, .4, .6); }, { n: 1, var: 0, abaixa: 4 }),
  tique: F(.12, -20, 3, h => { toc(h, 0, 1250, .8); h.tom(0, .06, 2500, .3); }, { n: 1, var: 0 }),
  contagem: F(.35, -20, 2, h => { ferro(h, 0, 520, .4, .7); h.tom(0, .28, 523.25, .5, { tipo: 'triangulo' }); baque(h, 0, 140, .5); }, { n: 1, tom: 1, var: 0 }),
  comeca: F(1.1, -17, 2, h => { [72, 79, 84, 88].forEach(m => h.tom(0, .8, HZ(m), .25, { tipo: 'cana', atq: .01, solta: .35 })); ferro(h, 0, 660, .5, 1.6); baque(h, 0, 110, .8, .3); h.chiado(0, .5, .2, { tipo: 'hp', f: 5000 }); }, { n: 1, tom: 1, var: 0 }),
  fim0: F(2, -19, 2, h => { [[0, 67], [.22, 65], [.44, 62], [.7, 60]].forEach(([t, m], i) => { h.tom(t, i > 2 ? 1 : .24, HZ(m), .35, { tipo: 'cana', atq: .015, solta: i > 2 ? .6 : .06, vib: .008 }); h.tom(t, i > 2 ? 1 : .24, HZ(m - 12), .3, { atq: .015, solta: .1 }); }); }, { n: 1, tom: 1, var: 0 }),
  fim1: F(2.6, -18, 2, h => fanfarra(h, [[0, [67, 72]], [.18, [67, 72]], [.36, [72, 76, 79]]], 1.2), { n: 1, tom: 1, var: 0 }),
  fim2: F(3, -17, 2, h => fanfarra(h, [[0, [67, 72]], [.18, [67, 72]], [.36, [69, 72, 77]], [.72, [72, 76, 79, 84]]], 1.5), { n: 1, tom: 1, var: 0 }),
  fim3: F(3.8, -16, 2, h => { fanfarra(h, [[0, [67, 72]], [.16, [67, 72]], [.32, [69, 72, 77]], [.62, [71, 74, 79]], [.98, [72, 76, 79, 84, 88]]], 2); for (let i = 0; i < 14; i++) sino(h, 1.1 + i * .09, [84, 88, 91, 96, 100][i % 5], .14, .5); h.estalos(1, 1.8, .3, 40, { f: 3500 }); }, { n: 1, tom: 1, var: 0 }),
  // --- passos ---
  passo_pedra: F(.07, -38, 0, (h, k) => { baque(h, 0, 190 + k * 14, .6, .05); h.chiado(0, .025, .5, { f: 2300 + k * 200, q: .8 }); }, { n: 4, var: 2 }),
  passo_madeira: F(.1, -37, 0, (h, k) => { toc(h, 0, 230 + k * 18, .7); baque(h, 0, 140, .4, .06); }, { n: 4, var: 2 }),
  passo_terra: F(.09, -38, 0, (h, k) => { baque(h, 0, 150 + k * 10, .6, .06); h.chiado(0, .06, .5, { f: 1100 + k * 150, q: .7, atq: .008 }); }, { n: 4, var: 2 }),
  passo_metal: F(.13, -38, 0, (h, k) => { h.modos(0, 420 + k * 25, .5, [[1, 1, .09], [2.3, .5, .06], [4.1, .25, .03]]); baque(h, 0, 160, .5, .06); }, { n: 4, var: 2 }),
  passo_agua: F(.16, -34, 0, (h, k) => { h.chiado(0, .12, .7, { f: 900 + k * 120, ate: 1900, q: .9, atq: .02 }); h.tom(.02, .07, 380 + k * 40, .3, { ate: 700 }); }, { n: 4, var: 2 }),
  passo_gelo: F(.15, -36, 0, (h, k) => { h.estalos(0, .06, 1.6, 8, { f: 4200, espalha: .5, len: .016 }); h.chiado(.005, .12, .9, { f: 3000 + k * 250, ate: 4600, q: 1.4, atq: .02, solta: .05 }); baque(h, 0, 190, .07, .05); }, { n: 4, var: 2 }),
  // --- interface (para a tela chamar por nome) ---
  ui_toca: F(.1, -26, 1, h => toc(h, 0, 820, .8), { n: 1, var: .4 }),
  ui_escolhe: F(.35, -23, 1, h => { toc(h, 0, 700, .5); sino(h, .03, 84, .35, .28); }, { n: 1, tom: 1, var: 0 }),
  ui_volta: F(.12, -27, 1, h => { toc(h, 0, 480, .8); }, { n: 1, var: .4 }),
  ui_erro: F(.22, -24, 1, h => { h.tom(0, .08, 220, .5, { tipo: 'triangulo', solta: .02 }); h.tom(.1, .1, 185, .5, { tipo: 'triangulo', solta: .03 }); }, { n: 1, var: 0 }),
  estrela: F(1, -19, 2, h => { sino(h, 0, 84, .5, .8); sino(h, .05, 91, .4, .8); h.chiado(0, .3, .1, { f: 7000, q: 1.5 }); }, { n: 1, tom: 1, var: 0 }),
};
function fanfarra(h, acordes, longo) { acordes.forEach(([t, v], i) => { const u = i === acordes.length - 1, d = u ? longo : .16; v.forEach((m, k) => { h.tom(t + k * .006, d, HZ(m), .26, { tipo: 'cana', atq: .015, solta: u ? longo * .5 : .04, vib: u ? .004 : 0 }); }); h.tom(t, d, HZ(v[0] - 12), .3, { tipo: 'triangulo', atq: .01, solta: .05 }); h.chiado(t, u ? .7 : .1, .12, { tipo: 'hp', f: 5200 }); h.tom(t, .16, 120, .5, { ate: 70 }); }); }

// ---------- contínuos: laço sem emenda, um por tipo; o volume segue quantas fontes há ----------
const L = (dur, lufs, faz, o = {}) => ({ dur, lufs, faz, ...o });
export const LACOS = {
  fritura: L(2.6, -33, h => { h.chiado(0, 2.6, .5, { tipo: 'hp', f: 4200, q: .7, atq: .001, solta: .001 }); h.chiado(0, 2.6, .35, { f: 2100, q: .8, atq: .001, solta: .001 }); h.estalos(0, 2.55, 1.2, 120, { f: 4300, espalha: .9, len: .007 }); }),
  fervura: L(2.8, -34, h => { for (let i = 0; i < 75; i++) { const f = 190 + h.r() * 420, t = h.r() * 2.6; h.tom(t, .05 + h.r() * .07, f, .25 + h.r() * .4, { ate: f * (1.5 + h.r()) }); } h.chiado(0, 2.8, .12, { f: 900, q: .7, atq: .001, solta: .001 }); }),
  fogo: L(3, -24, h => { h.chiado(0, 3, 1, { f: 420, q: .5, atq: .001, solta: .001, trem: .35, tremHz: 9 }); h.chiado(0, 3, .35, { f: 1500, q: .6, atq: .001, solta: .001, trem: .6, tremHz: 5.33 }); h.estalos(0, 2.9, 1.6, 60, { f: 2100, espalha: 1.2, len: .014 }); }),
  agua: L(2.4, -33, h => { h.chiado(0, 2.4, .6, { f: 2600, q: .6, atq: .001, solta: .001 }); for (let i = 0; i < 50; i++) { const f = 600 + h.r() * 1300; h.tom(h.r() * 2.3, .04, f, .22, { ate: f * 1.6 }); } }),
  liquidificador: L(2, -31, h => { h.tom(0, 2, 196, .5, { tipo: 'serra', atq: .001, solta: .001, vib: .008, vibHz: 4 }); h.tom(0, 2, 591, .25, { tipo: 'serra', atq: .001, solta: .001, vib: .006, vibHz: 5 }); h.chiado(0, 2, .3, { f: 2800, q: .7, atq: .001, solta: .001, trem: .3, tremHz: 24 }); }),
  extintor: L(1.6, -26, h => { h.chiado(0, 1.6, 1, { f: 4300, q: .5, atq: .001, solta: .001 }); h.chiado(0, 1.6, .4, { f: 1100, q: .6, atq: .001, solta: .001, trem: .3, tremHz: 17 }); }),
  bonde: L(2.4, -30, h => { h.tom(0, 2.4, 96, .4, { tipo: 'serra', atq: .001, solta: .001 }); h.chiado(0, 2.4, .5, { tipo: 'lp', f: 420, atq: .001, solta: .001 }); for (const t of [.1, .22, 1.3, 1.42]) { h.modos(t, 480, .35, madeira); h.tom(t, .09, 130, .5, { ate: 90 }); } }),
  mare: L(3.2, -31, h => { h.chiado(0, 3.2, .8, { f: 700, q: .6, atq: .001, solta: .001, trem: .5, tremHz: .714 }); for (let i = 0; i < 26; i++) { const f = 280 + h.r() * 500; h.tom(h.r() * 3, .08, f, .2, { ate: f * 1.7 }); } }),
  vento: L(3.6, -30, h => { h.chiado(0, 3.6, 1, { f: 620, q: 2.2, atq: .001, solta: .001, trem: .5, tremHz: .6 }); h.chiado(0, 3.6, .5, { f: 1250, q: 4, atq: .001, solta: .001, trem: .7, tremHz: 1 }); }),
  // o giro se ouve: duas faixas de vento pulsando em voltas diferentes e folhas batendo
  redemoinho: L(3.25, -26, h => { h.chiado(0, 3.25, 1, { f: 540, q: 2.4, atq: .001, solta: .001, trem: .75, tremHz: 3 }); h.chiado(0, 3.25, .6, { f: 1350, q: 3, atq: .001, solta: .001, trem: .85, tremHz: 3.3333 }); h.chiado(0, 3.25, .4, { tipo: 'lp', f: 190, atq: .001, solta: .001 }); h.estalos(0, 3.2, .7, 70, { f: 3300, len: .014 }); }),
  lenha: L(4.25, -28, h => { h.estalos(0, 4.2, 1.6, 34, { f: 1500, espalha: 1.1, len: .018 }); h.estalos(0, 4.2, .6, 60, { f: 3800, len: .006 }); h.chiado(0, 4.25, .13, { f: 330, q: .6, atq: .001, solta: .001, trem: .4, tremHz: 7 }); }),
  geada: L(4.25, -34, h => { h.chiado(0, 4.25, .5, { f: 2900, q: 3, atq: .001, solta: .001, trem: .6, tremHz: .75 }); h.chiado(0, 4.25, .35, { f: 780, q: 2.4, atq: .001, solta: .001, trem: .6, tremHz: .5 }); for (let i = 0; i < 16; i++) h.modos(h.r() * 3.9, 2400 + h.r() * 2600, .12, [[1, 1, .16], [2.3, .4, .08]]); }),
  // ambiente de cada lugar, bem ao fundo
  amb_mata: L(8.25, -34, h => { h.chiado(0, 8.25, .16, { f: 900, q: .6, atq: .001, solta: .001, trem: .5, tremHz: .25 }); for (let i = 0; i < 9; i++) { const t = .1 + i * .87 + h.r() * .3; for (let k = 0; k < 4; k++) h.tom(t + k * .05, .034, 4150, .16, { atq: .006 }); } for (let i = 0; i < 6; i++) { const t = h.r() * 7.6, f = 520 + h.r() * 260; for (let k = 0; k < 3; k++) h.tom(t + k * .11, .07, f, .22, { ate: f * 1.25, atq: .01 }); } h.tom(3.1, .3, 420, .2, { ate: 390, atq: .08, solta: .1 }); h.tom(3.55, .5, 420, .2, { ate: 360, atq: .1, solta: .2 }); }),
  amb_circo: L(8.25, -40, h => { for (const [f, z, v] of [[420, 3.1, .5], [650, 4.3, .4], [980, 5.2, .25], [1500, 3.7, .12]]) h.chiado(0, 8.25, v, { f, q: 1.6, atq: .001, solta: .001, trem: .5, tremHz: Math.round(z * 8) / 8 }); for (let i = 0; i < 26; i++) { const f = 170 + h.r() * 260; h.tom(h.r() * 7.7, .16 + h.r() * .22, f, .1, { ate: f * (.8 + h.r() * .5), tipo: 'cana', atq: .04, solta: .08 }); } for (let i = 0; i < 40; i++) h.chiado(5.2 + h.r() * 1.7, .02, .16, { f: 1300 + h.r() * 900, q: 1 }); }),
  amb_serra: L(8.25, -38, h => { h.chiado(0, 8.25, .5, { f: 520, q: 2, atq: .001, solta: .001, trem: .65, tremHz: .25 }); h.chiado(0, 8.25, .22, { f: 1100, q: 3.5, atq: .001, solta: .001, trem: .8, tremHz: .375 }); for (const t of [1.2, 1.75, 5.6]) h.modos(t, 1318, .09, [[1, 1, 1], [2.71, .3, .4]], .01); h.estalos(0, 8, .25, 18, { f: 1700, len: .014 }); }),
};

// ---------- vozes ----------
// Garganta de brinquedo: onda com harmônicos, duas ressonâncias de boca que mudam de vogal, tremor, rouquidão e ar.
const VOGAL = { a: [800, 1250], e: [520, 1850], i: [310, 2350], o: [470, 860], u: [330, 720], n: [270, 1100] };
function fala(h, B, frase, k) {
  const { d, sr } = h, giro = Math.pow(2, (acaso(k * 9 + B.f) - .5) * .16);
  for (const [t, dur, a, b, c, vog, v = 1] of frase) {
    const f0 = B.f * giro, cont = [[0, a], [.45, b], [1, c]], [v0, v1 = v0] = vog, A = VOGAL[v0], Z = VOGAL[v1], n = Math.floor(dur * sr), i0 = Math.floor(t * sr), T = onda('serra', f0 * Math.pow(2, Math.max(a, b, c) / 12), sr, 30); let fase = 0, r1 = [0, 0], r2 = [0, 0], g1, g2; const q1 = 1 / 5, q2 = 1 / 7;
    for (let i = 0; i < n && i0 + i < h.n; i++) {
      const x = i / n, s = i / sr;
      if (!(i & 31)) { const m = Math.min(1, x * 1.5), F1 = (A[0] + (Z[0] - A[0]) * m) * B.boca, F2 = (A[1] + (Z[1] - A[1]) * m) * B.boca; g1 = Math.tan(Math.PI * Math.min(.4, F1 / sr)); g2 = Math.tan(Math.PI * Math.min(.4, F2 / sr)); }
      const f = f0 * Math.pow(2, (linha(cont, x) + (B.trina ? B.trina[1] * Math.sin(6.283 * B.trina[0] * s) : 0)) / 12); fase += f / sr;
      let g = B.puro ? Math.sin(6.2832 * fase) : le(T, fase); if (B.rouco) g *= 1 - B.rouco * (.5 + .5 * Math.sin(3.1416 * fase + .4)); g = g * (1 - B.ar) + (h.r() * 2 - 1) * B.ar * 1.4;
      let y = g; if (!B.puro) { const p = (r, G, q) => { const a1 = 1 / (1 + G * (G + q)), v3 = g - r[1], w1 = a1 * r[0] + G * a1 * v3, w2 = r[1] + G * w1; r[0] = 2 * w1 - r[0]; r[1] = 2 * w2 - r[1]; return w1 * q; }; y = p(r1, g1, q1) * 1.1 + p(r2, g2, q2) * .9 + g * .1; }
      const e = Math.min(1, s / .012) * Math.min(1, (dur - s) / (dur * .35)) * (B.trem ? 1 - B.trem[1] * (.5 + .5 * Math.sin(6.283 * B.trem[0] * s)) : 1);
      d[i0 + i] += y * e * v * .8;
    }
  }
}
// sílaba: [início, duração, altura no começo, no meio, no fim (semitons), vogais, força]
const bufo = (h, t, v = .4) => { h.chiado(t, .22, v, { f: 700, ate: 1900, q: .7, atq: .03 }); h.estalos(t, .2, v, 7, { f: 2400 }); };
export const BICHOS = {
  capivara: { f: 330, boca: 1.25, ar: .06, comemora: [[0, .13, 0, 4, 3, 'ui'], [.16, .13, 3, 7, 6, 'ui'], [.32, .24, 7, 12, 9, 'ui']], susto: [[0, .28, 5, 15, 6, 'ui']], sinal: [[0, .12, 5, 9, 9, 'ui'], [.17, .2, 5, 12, 11, 'ui']], jeito: [[0, .34, 0, 3, 2, 'ou', .8], [.36, .5, 7, 5, 0, 'au']], mais: (h, g) => { if (g !== 'susto') for (const t of [0, .16]) h.tom(t, .02, 1500, .25, { ate: 900 }); } },
  onca: { f: 175, boca: 1.2, ar: .12, rouco: .75, trem: [27, .45], comemora: [[0, .16, 0, 5, 4, 'ea'], [.19, .36, 4, 9, 2, 'au']], susto: [[0, .14, 12, 19, 14, 'ia'], [.15, .2, 14, 10, 3, 'au', .7]], sinal: [[0, .28, 2, 8, 6, 'ua']], jeito: [[0, .65, -3, 7, -5, 'oa', 1.2]] },
  tucano: { f: 370, boca: 1.5, ar: .08, rouco: .85, comemora: [[0, .08, 3, 5, 0, 'ea'], [.11, .08, 5, 7, 2, 'ea'], [.22, .08, 7, 9, 4, 'ea'], [.33, .18, 10, 12, 5, 'ea']], susto: [[0, .22, 8, 15, 2, 'ae']], sinal: [[0, .1, 5, 8, 3, 'ea'], [.14, .15, 5, 8, 3, 'ea']], jeito: [[0, .1, 0, 3, 0, 'oa'], [.12, .1, 4, 7, 4, 'oa'], [.24, .4, 7, 14, 9, 'ae']], mais: (h, g) => { if (g !== 'susto') for (let i = 0; i < 3; i++) toc(h, (g === 'sinal' ? .31 : .45) + i * .05, 1100, .25); } },
  tamandua: { f: 210, boca: 1.05, ar: .3, comemora: [[0, .16, 0, 3, 5, 'nu'], [.2, .16, 5, 7, 7, 'nu'], [.4, .24, 7, 12, 10, 'no']], susto: [[0, .1, 10, 14, 12, 'nu'], [.12, .22, 12, 7, 2, 'nu']], sinal: [[0, .15, 4, 7, 7, 'no'], [.19, .2, 7, 9, 5, 'no']], jeito: [[0, .22, -2, 0, 2, 'nu'], [.24, .5, 5, 9, 4, 'na']], mais: (h, g) => { if (g !== 'jeito') for (const t of [.02, .1]) h.chiado(t, .05, .22, { f: 1900, ate: 3000, q: 1.5, atq: .015 }); } },
  mico: { f: 880, boca: 1.7, ar: .03, trina: [17, .9], comemora: [[0, .09, 0, 4, 2, 'i'], [.11, .09, 2, 6, 4, 'i'], [.22, .09, 5, 9, 7, 'i'], [.33, .22, 9, 14, 7, 'i']], susto: [[0, .2, 12, 17, 9, 'i']], sinal: [[0, .08, 5, 9, 7, 'i'], [.11, .08, 5, 9, 7, 'i'], [.22, .1, 7, 12, 9, 'i']], jeito: [[0, .55, 0, 12, 7, 'ie']] },
  lobo: { f: 260, boca: 1.15, ar: .05, comemora: [[0, .12, 5, 7, 5, 'au'], [.15, .5, 5, 12, 10, 'ou']], susto: [[0, .1, 12, 14, 12, 'ai'], [.12, .22, 14, 12, 5, 'iu']], sinal: [[0, .13, 5, 9, 4, 'au'], [.18, .16, 7, 11, 5, 'au']], jeito: [[0, .95, -2, 12, 7, 'uo', 1.1]] },
  boto: { f: 1050, boca: 1, ar: .02, puro: 1, comemora: [[0, .14, 0, 7, 12, 'i'], [.17, .14, 2, 9, 14, 'i'], [.34, .26, 14, 7, 17, 'i']], susto: [[0, .2, 17, 5, 12, 'i']], sinal: [[0, .13, 5, 12, 12, 'i'], [.17, .16, 12, 7, 14, 'i']], jeito: [[0, .6, 0, 15, 5, 'i'], [.5, .3, 5, 12, 19, 'i', .6]], mais: (h, g) => { for (let i = 0; i < (g === 'jeito' ? 14 : 5); i++) h.modos(i * .022, 2600 + i * 40, .16, [[1, 1, .012], [1.7, .5, .008]]); } },
  boitata: { f: 290, boca: 1.35, ar: .3, trem: [31, .5], comemora: [[0, .2, 0, 7, 3, 'ie'], [.22, .34, 3, 12, 8, 'ia']], susto: [[0, .28, 14, 9, 2, 'ie']], sinal: [[0, .26, 3, 10, 7, 'ia']], jeito: [[0, .75, -4, 9, 14, 'ai']], mais: (h, g) => { h.chiado(0, .25, .25, { f: 5600, q: 1, atq: .04 }); if (g === 'jeito') bufo(h, .3, .5); } },
  mula: { f: 340, boca: 1.1, ar: .12, trem: [13, .6], trina: [13, 1.2], comemora: [[0, .55, 7, 14, 2, 'ie']], susto: [[0, .3, 14, 18, 7, 'ie']], sinal: [[0, .14, 5, 9, 7, 'eu'], [.18, .24, 9, 12, 5, 'ie']], jeito: [[0, .8, 5, 17, 0, 'ie', 1.1]], mais: (h, g) => { if (g === 'comemora' || g === 'jeito') bufo(h, .5, .4); } },
  dragao: { f: 300, boca: 1.45, ar: .12, rouco: .6, comemora: [[0, .12, 2, 5, 4, 'a'], [.15, .3, 4, 11, 7, 'ea']], susto: [[0, .24, 10, 17, 9, 'ia']], sinal: [[0, .22, 3, 9, 5, 'oa']], jeito: [[0, .6, -5, 7, -3, 'oa', 1.1]], mais: (h, g) => { if (g !== 'susto') bufo(h, g === 'jeito' ? .35 : .3, g === 'jeito' ? .6 : .25); } },
};
export const GESTOS = { comemora: { lufs: -23, pri: 1 }, susto: { lufs: -22, pri: 2 }, sinal: { lufs: -21, pri: 2 }, jeito: { lufs: -19, pri: 2 } };
export function fazVoz(bicho, gesto, k) { const B = BICHOS[bicho], h = new Folha(1.05, 300 + k * 7 + B.f, SR); fala(h, B, B[gesto], k); B.mais?.(h, gesto); return nivela(comSala(h.fim(), SR), SR); }
export const fazFx = (nome, k) => { const x = FX[nome], h = new Folha(x.dur, 90 + k * 31 + nome.length * 3 + nome.charCodeAt(0)); x.faz(h, k); return nivela(/^(passo|ui)_/.test(nome) ? h.fim() : comSala(h.fim(), SRA, x.pri ? .1 : .05), SRA); };
export const fazLaco = nome => { const x = LACOS[nome], h = new Folha(x.dur, 500 + nome.length * 11); x.faz(h); return nivela(h.laco(), SRA, -20); };
// tonalidade em que os efeitos afinados soam sobre cada música (escala maior correspondente), em semitons a partir de dó
export const TONS = { feira: -5, rio: 0, arraial: 2, trem: 4, carnaval: 5, menu: 0, fim: 5, mata: -5, circo: -2, serra: -3 };
