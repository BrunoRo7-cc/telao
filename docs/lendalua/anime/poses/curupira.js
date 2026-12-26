// Curupira: elétrico, travesso. Pesos curtos, trocas secas, joelhos sempre armados, lança como extensão do gesto.
import { junta as J, espelha as X } from '../mecanismo.js';
import { jogos } from './comum.js';
const base = {
  quadril: [.04, -.13, 0], quadrilR: [6, 16, -4], coluna: [8, -4, 2], peito: [2, -8, 3], pescoco: [4, 0, 0], cabeca: [-12, -6, 6],
  braco_d: [.62, -.70, .22], ante_d: [.35, .30, .85], arma: [.08, 1, .05, 1], braco_e: [.80, -.58, -.15], ante_e: [-.72, -.50, .42], mao_e: [0, 0, 20],
  pe_e: [.20, 0, .14, 0, 12, 0], pe_d: [.24, 0, -.16, 0, 16, 0], joelho_e: [.45], joelho_d: [.5],
};
const respira = (p, d) => J(p, d);
// ciclo da corrida, meia passada (perna esquerda à frente); a outra metade é o espelho, menos a lança
const lanca = { braco_d: [.62, -.55, -.35], ante_d: [.30, .10, .95], arma: [.10, .28, 1, 1] };
const cont = { quadril: [0, -.17, 0], quadrilR: [16, -16, 3], coluna: [12, 8, 0], peito: [4, 14, 0], cabeca: [-24, -6, 0], braco_e: [.55, -.55, -.75], ante_e: [.25, -.30, -.6], pe_e: [-.02, .10, .72, -18, 0, 0], pe_d: [0, .50, -.62, 78, 0, 1], ombro_e: [6, 0], esc: [1], cabelo: [24, 0] };
const baixo = { quadril: [0, -.30, .02], quadrilR: [18, -6, 5], coluna: [16, 4, 0], peito: [6, 6, 0], cabeca: [-26, -2, 3], braco_e: [.65, -.65, -.45], ante_e: [.2, -.4, .3], pe_e: [-.04, 0, .16, 0, 0, 0], pe_d: [0, .62, -.40, 95, 0, 1], esc: [.95], cabelo: [14, 0] };
const passa = { quadril: [0, -.13, 0], quadrilR: [16, 6, 2], coluna: [12, -4, 0], peito: [4, -6, 0], cabeca: [-22, 2, 0], braco_e: [.55, -.75, .30], ante_e: [-.1, .25, .95], pe_e: [-.03, 0, -.36, 18, 0, 0], pe_d: [.02, .52, .22, 34, 0, 1], esc: [1.03], cabelo: [20, 0] };
const voa = { quadril: [0, .04, 0], quadrilR: [14, 15, 0], coluna: [10, -8, 0], peito: [2, -14, 0], cabeca: [-20, 6, 0], braco_e: [.45, -.35, .80], ante_e: [-.2, .75, .60], pe_e: [0, .24, -.80, 58, 0, 1], pe_d: [.02, .42, .62, -6, 0, 1], esc: [1.05], cabelo: [26, 0] };
const m = p => J(X(p), lanca, { braco_e: undefined }, bracoLivre(p));
// no espelho o braço esquerdo faz o arco contrário
function bracoLivre(p) { const [a, b] = { [cont.braco_e]: [voa.braco_e, voa.ante_e], [baixo.braco_e]: [passa.braco_e, passa.ante_e], [passa.braco_e]: [baixo.braco_e, baixo.ante_e], [voa.braco_e]: [cont.braco_e, cont.ante_e] }[p.braco_e]; return { braco_e: a, ante_e: b, ombro_e: [0, 0] }; }

const agacha = J(base, { quadril: [0, -.44, -.06], quadrilR: [30, 0, 0], coluna: [22, 0, 0], peito: [8, 0, 0], pescoco: [-14, 0, 0], cabeca: [-44, 0, 0], braco_e: [.55, -.55, -.85], ante_e: [.2, -.35, -.9], braco_d: [.55, -.5, -.6], ante_d: [.35, -.1, .5], arma: [.1, .35, 1, 1], pe_e: [.16, 0, .06, 0, 10, 0], pe_d: [.16, 0, -.06, 0, 10, 0], joelho_e: [.7], joelho_d: [.7], esc: [.86] });
const deitado = { gira: [0, -86, -.86, 0], quadril: [0, 0, 0], quadrilR: [-4, 0, 0], coluna: [6, 0, 0], peito: [4, 0, 0], cabeca: [14, 10, 10], braco_e: [.95, .25, .10], ante_e: [.75, .60, .1], braco_d: [.95, -.05, .15], ante_d: [.9, .25, .1], arma: [1, .15, .05, 1], pe_e: [.34, .06, .42, -34, 20, 1], pe_d: [.40, .02, .05, -8, 26, 1], joelho_e: [.6], joelho_d: [.9], cabelo: [0, 0] };

// derrotado: senta no chão abraçado à lança, uma perna esticada com o pé virado à mostra, e olha para cima com cara de quem caiu na própria armadilha
const caido = J(base, { quadril: [0, -.80, -.10], quadrilR: [-8, 0, 0], coluna: [20, 0, 0], peito: [10, 0, 0], pescoco: [0, 0, 0], cabeca: [-22, 14, 14], ombro_e: [6, 6], ombro_d: [6, 6], alvo_d: [.10, -.12, .40, 1], alvo_e: [-.06, -.34, .44, 1], arma: [-.10, 1, -.12, 1], pe_e: [.18, 0, .46, 0, 14, 0], pe_d: [.36, .03, .62, -10, 30, 1], joelho_e: [.4], joelho_d: [1.1], esc: [.97] });
const mostra = J(base, { quadril: [-.16, -.12, 0], quadrilR: [4, -34, 10], coluna: [8, 6, -6], peito: [6, 6, -4], cabeca: [-4, 34, -10], pe_e: [.34, .74, .52, 58, 14, 1], pe_d: [-.06, 0, .02, 0, 10, 0], joelho_e: [1.6], braco_e: [.72, -.62, .30], ante_e: [.25, -.35, .90], braco_d: [.80, -.5, .1], ante_d: [.45, .3, .8] });
const mostra2 = J(mostra, { pe_e: [.40, .80, .54, 78, 34, 1], cabeca: [-10, 40, 4], ante_e: [.22, -.18, .96], quadril: [-.16, -.16, 0] });

export default {
  base,
  chama: 'brasa', fogo: true, passada: 9.66, olhoEscala: 1.3,
  movs: {
    parado: { dur: 1.5, volta: true, expr: 'normal', chaves: [
      [0, base], [.16, respira(base, { quadril: [.05, -.19, 0], coluna: [11, -4, 2], cabeca: [-14, -4, 9], esc: [.975], ombro_e: [-3, 0] }), 'suave'],
      [.38, respira(base, { quadril: [.04, -.10, 0], coluna: [5, -4, 2], cabeca: [-9, -8, 4], esc: [1.015], ombro_e: [5, 0] }), 'chega'],
      [.56, respira(base, { quadril: [-.05, -.19, 0], quadrilR: [6, 14, 4], coluna: [10, -6, -3], cabeca: [-13, 18, -10], braco_d: [.66, -.66, .28], esc: [.975] }), 'suave'],
      [.62, respira(base, { quadril: [-.06, -.18, 0], quadrilR: [6, 14, 4], coluna: [10, -6, -3], cabeca: [-11, 26, -14], braco_d: [.66, -.66, .28] }), 'chega'],
      [.84, respira(base, { quadril: [-.03, -.10, 0], quadrilR: [6, 15, 2], coluna: [5, -4, -1], cabeca: [-9, 22, -10], esc: [1.015] }), 'suave'],
    ] },
    corre: { dur: .50, volta: true, expr: 'normal', pisada: { a: .27, z0: .66, z1: -.54, h: .42, p0: -8, p1: 38, pm: 54, x: -.03 }, eventos: [[0, 'passo', 'pe_e'], [.5, 'passo', 'pe_d']], chaves: [
      [0, J(cont, lanca), 'reto'], [.125, J(baixo, lanca), 'reto'], [.25, J(passa, lanca), 'reto'], [.375, J(voa, lanca), 'reto'],
      [.5, m(cont), 'reto'], [.625, m(baixo), 'reto'], [.75, m(passa), 'reto'], [.875, m(voa), 'reto'],
    ] },
    pula: { dur: .78, passo: 16, expr: 'feliz', semAntecipa: .16, eventos: [[.18, 'salto'], [.83, 'pouso']], depois: 'parado', chaves: [
      [0, J(agacha, { quadril: [0, -.3, -.03], esc: [.94] })], [.08, agacha, 'chega'], [.15, agacha],
      [.21, J(base, { quadril: [0, .05, .05], quadrilR: [6, 0, 0], coluna: [-8, 0, 0], peito: [-8, 0, 0], cabeca: [-6, 0, 0], braco_e: [.35, .92, .1], ante_e: [.15, .98, .2], braco_d: [.45, .85, .1], ante_d: [.2, .95, .1], arma: [-.35, .9, .35, 1], pe_e: [0, .10, -.16, 46, 0, 1], pe_d: [0, .02, -.34, 56, 0, 1], joelho_e: [.1], joelho_d: [.1], esc: [1.16] }), 'chega'],
      [.45, J(base, { quadril: [0, 0, 0], quadrilR: [18, -14, 0], coluna: [16, 6, 0], peito: [6, 8, 0], cabeca: [-30, 6, 8], braco_e: [.95, .30, -.1], ante_e: [.55, .80, .2], braco_d: [.62, .78, -.05], ante_d: [.35, .93, .05], arma: [-1, .30, -.12, 1], pe_e: [.10, .62, .34, 20, 6, 1], pe_d: [.06, .48, -.42, 72, 0, 1], joelho_e: [.6], joelho_d: [.3], esc: [1] }), 'chega'],
      [.60, J(base, { quadril: [0, 0, 0], quadrilR: [16, -10, 0], coluna: [14, 6, 0], peito: [4, 8, 0], cabeca: [-28, 6, 6], braco_e: [.98, .40, -.1], ante_e: [.60, .78, .2], braco_d: [.66, .74, -.05], ante_d: [.35, .93, .05], arma: [-1, .24, -.12, 1], pe_e: [.12, .50, .30, 14, 6, 1], pe_d: [.08, .40, -.30, 60, 0, 1], joelho_e: [.6], joelho_d: [.3] })],
      [.76, J(base, { quadril: [0, .02, 0], quadrilR: [8, 0, 0], coluna: [4, 0, 0], cabeca: [-4, 0, 0], braco_e: [.92, .5, -.1], ante_e: [.7, .7, .1], braco_d: [.85, .45, .2], ante_d: [.6, .6, .5], arma: [-.6, .8, .2, 1], pe_e: [.14, .03, .10, 12, 6, 1], pe_d: [.14, .03, -.10, 16, 6, 1], esc: [1.09] })],
      [.84, J(agacha, { braco_e: [.95, -.2, .1], ante_e: [.8, -.4, .5], braco_d: [.8, -.4, .3], arma: [-.2, .9, .4, 1], esc: [.80] }), 'chega'], [.90, J(agacha, { braco_e: [.95, -.2, .1], ante_e: [.8, -.4, .5], braco_d: [.8, -.4, .3], arma: [-.2, .9, .4, 1], esc: [.86] })], [1, base, 'suave'],
    ] },
    cai: { umaVez: true, dur: 1.25, eventos: [[.39, 'baque', 'quadril'], [.60, 'baque', 'quadril']], passo: 16, expr: 'susto', chaves: [
      [0, J(base, { quadril: [0, -.05, -.12], quadrilR: [-20, 10, 0], coluna: [-24, 0, 0], peito: [-14, 0, 0], cabeca: [-26, 0, -8], braco_e: [.8, .5, .5], ante_e: [.6, .5, .8], braco_d: [.8, .45, .6], ante_d: [.6, .4, .8], arma: [-.9, .4, .5, 1], pe_e: [.14, .22, .50, -28, 10, 1], pe_d: [.16, 0, 0, 0, 10, 0], esc: [.93] })],
      [.06, J(base, { quadril: [0, -.05, -.14], quadrilR: [-22, 10, 0], coluna: [-26, 0, 0], peito: [-16, 0, 0], cabeca: [-30, 0, -10], braco_e: [.8, .55, .5], ante_e: [.6, .5, .8], braco_d: [.8, .5, .6], ante_d: [.6, .4, .8], arma: [-.9, .4, .5, 1], pe_e: [.14, .24, .52, -30, 10, 1], pe_d: [.16, 0, 0, 0, 10, 0], esc: [.93] })],
      [.22, J(base, { gira: [0, -42, .20, 0], quadrilR: [14, 0, 0], coluna: [22, 0, 0], peito: [10, 0, 0], cabeca: [16, 0, 0], braco_e: [.5, .2, .95], ante_e: [.35, .3, .95], braco_d: [.6, .2, .9], ante_d: [.4, .3, .9], arma: [-.9, .5, .4, 1], pe_e: [.12, .42, .72, -40, 6, 1], pe_d: [.18, .30, .66, -30, 6, 1], esc: [1.06] }), 'chega'],
      [.38, J(deitado, { gira: [0, -94, -.86, 0], cabeca: [-10, 0, 0], pe_e: [.30, .42, .74, -60, 20, 1], pe_d: [.34, .36, .66, -50, 26, 1], braco_e: [.95, .3, .3], braco_d: [.95, 0, .3], esc: [1] }), 'parte'],
      [.48, J(deitado, { gira: [0, -80, -.70, 0], cabeca: [26, 0, 0], pe_e: [.30, .30, .70, -50, 20, 1], pe_d: [.36, .22, .52, -30, 26, 1], braco_e: [.9, .1, .5], braco_d: [.9, -.1, .4] }), 'chega'],
      [.60, deitado, 'parte', { expr: 'tonto' }], [1, J(deitado, { cabeca: [14, -12, -10] }), 'suave', { expr: 'tonto' }],
    ] },
    tonto: { dur: 1.7, volta: true, expr: 'tonto', chaves: [0, .25, .5, .75].map((t, i) => { const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); return [t, J(base, {
      quadril: [.12 * s, -.24, .08 * c], quadrilR: [4 + 6 * c, 0, -8 * s], coluna: [10 + 8 * c, 0, -8 * s], peito: [6 + 4 * c, 0, -6 * s], pescoco: [8, 0, -8 * s], cabeca: [8 * Math.cos(a - .9) - 14, 8 * c, -20 * Math.sin(a - .9)],
      braco_e: [.42 + .2 * s, -.9, .12 + .2 * c], ante_e: [.25 + .3 * s, -.9, .4], braco_d: [.62, -.70, .30], ante_d: [.35, .15, .9], arma: [.28 * -s, 1, .2 * c, 1], pe_e: [.18, 0, .06, 0, -16, 0], pe_d: [.18, 0, -.02, 0, -16, 0], joelho_e: [-.5], joelho_d: [-.5] })]; }) },
    vitoria: { dur: 1.3, eventos: [[.17, 'salto'], [.59, 'pouso']], volta: true, passo: 16, expr: 'feliz', chaves: [
      [0, J(agacha, { cabeca: [-36, 10, 0] })], [.10, J(agacha, { cabeca: [-36, 10, 0], esc: [.82] })],
      [.20, J(base, { gira: [0, 0, .30, 0], quadril: [0, .03, 0], quadrilR: [-4, 0, 0], coluna: [-10, 0, 0], peito: [-8, 0, 0], cabeca: [-6, 0, 0], braco_d: [.4, .92, .05], ante_d: [.1, 1, .05], arma: [-1, .12, .1, 1], braco_e: [.6, .7, 0], ante_e: [.1, .95, .3], pe_e: [.04, .05, -.1, 40, 0, 1], pe_d: [.04, .05, -.2, 46, 0, 1], esc: [1.14] }), 'chega'],
      [.36, J(base, { gira: [150, 0, .72, 0], quadrilR: [4, 0, 0], coluna: [-6, 0, 0], peito: [-6, 0, 0], cabeca: [-8, 0, 0], braco_d: [.35, .94, .05], ante_d: [.1, 1, .05], arma: [-1, .1, .1, 1], braco_e: [.8, .5, 0], ante_e: [.3, .95, .1], pe_e: [.30, .42, -.10, 40, 24, 1], pe_d: [.30, .42, -.10, 40, 24, 1], joelho_e: [1.6], joelho_d: [1.6] }), 'chega'],
      [.52, J(base, { gira: [330, 0, .30, 0], quadrilR: [6, 0, 0], coluna: [0, 0, 0], cabeca: [-8, 0, 0], braco_d: [.4, .92, .05], ante_d: [.1, 1, .05], arma: [-1, .2, .1, 1], braco_e: [.95, .3, 0], ante_e: [.6, .8, .1], pe_e: [.2, .12, .04, 14, 14, 1], pe_d: [.2, .12, -.04, 14, 14, 1], esc: [1.06] }), 'reto'],
      [.60, J(agacha, { gira: [360, 0, 0, 0], quadril: [0, -.40, 0], quadrilR: [14, 0, 0], coluna: [6, 0, 0], cabeca: [-16, 0, 8], braco_d: [.65, .6, .1], ante_d: [.35, .9, .1], arma: [-1, .25, .1, 1], braco_e: [.8, -.4, .3], ante_e: [-.3, .2, .9], esc: [.84], pe_e: [.34, 0, .06, 0, 14, 0], pe_d: [.34, 0, -.04, 0, 14, 0] }), 'chega'],
      [.70, J(base, { gira: [360, 0, 0, 0], quadril: [.06, -.20, 0], quadrilR: [4, 10, -6], coluna: [-6, 0, -4], peito: [-6, 0, -4], cabeca: [-10, -8, 14], braco_d: [.45, .88, .1], ante_d: [.12, .98, .1], arma: [-.95, .3, .1, 1], braco_e: [.8, -.55, -.1], ante_e: [-.75, -.45, .4], pe_e: [.34, 0, .06, 0, 14, 0], pe_d: [.34, 0, -.04, 0, 14, 0], joelho_e: [.6], joelho_d: [.6], esc: [1.04] }), 'passa'],
      [.92, J(base, { gira: [360, 0, 0, 0], quadril: [.06, -.23, 0], quadrilR: [4, 10, -6], coluna: [-6, 0, -4], peito: [-6, 0, -4], cabeca: [-12, -8, 16], braco_d: [.45, .88, .1], ante_d: [.12, .98, .1], arma: [-.95, .3, .1, 1], braco_e: [.8, -.55, -.1], ante_e: [-.75, -.45, .4], pe_e: [.34, 0, .06, 0, 14, 0], pe_d: [.34, 0, -.04, 0, 14, 0], joelho_e: [.6], joelho_d: [.6] })],
      [1, J(agacha, { gira: [360, 0, 0, 0], cabeca: [-36, 10, 0] }), 'suave'],
    ] },
    derrota: { umaVez: true, dur: 1.3, expr: 'susto', depois: 'derrota_fica', chaves: [
      [0, J(base, { quadrilR: [-6, 0, 0], coluna: [-10, 0, 0], cabeca: [-16, 0, 0], braco_e: [.8, -.2, .5], ante_e: [.6, .4, .7], esc: [1.05] })], [.16, J(base, { quadrilR: [-8, 0, 0], coluna: [-12, 0, 0], cabeca: [-18, 0, 0], braco_e: [.8, -.15, .5], ante_e: [.6, .45, .7], esc: [1.06] })],
      [.42, J(base, { quadril: [0, -.50, .04], quadrilR: [18, 0, 0], coluna: [24, 0, 0], peito: [14, 0, 0], cabeca: [16, 0, 0], braco_e: [.3, -.95, .2], ante_e: [.1, -.95, .3], arma: [-.1, 1, .35, 1], pe_e: [.18, 0, .0, 40, 10, 0], pe_d: [.18, 0, -.1, 40, 10, 0], esc: [.93] }), 'parte', { expr: 'fechado' }],
      [1, caido, 'chega', { expr: 'triste' }] ] },
    derrota_fica: { dur: 2.2, volta: true, expr: 'triste', chaves: [[0, caido], [.45, J(caido, { coluna: [23, 0, 0], cabeca: [-24, -10, 10], esc: [.95] }), 'suave'], [.58, J(caido, { coluna: [16, 0, 0], ombro_e: [12, 6], ombro_d: [12, 6], cabeca: [-22, -10, 10], esc: [1.0] }), 'chega']] },
    provoca: { dur: 2.0, expr: 'feliz', depois: 'parado', chaves: [ // mostra o pé virado, a pegada que engana o caçador, e ri
      [0, base], [.10, J(base, { quadril: [-.06, -.28, 0], quadrilR: [14, -20, 4], coluna: [14, 0, 0], cabeca: [-20, 10, 0], esc: [.93] }), 'chega'],
      [.22, mostra, 'passa'], [.34, mostra2, 'suave'], [.44, mostra, 'suave'], [.54, mostra2, 'suave'], [.62, mostra, 'suave'],
      [.72, J(base, { quadril: [0, -.22, -.03], quadrilR: [-6, 6, 0], coluna: [-14, 0, 0], peito: [-10, 0, 0], cabeca: [-22, 0, 8], braco_e: [.55, -.65, .3], ante_e: [-.8, -.2, .5], esc: [1.03] }), 'chega'],
      [.79, J(base, { quadril: [0, -.28, -.02], quadrilR: [2, 6, 0], coluna: [4, 0, 0], peito: [2, 0, 0], cabeca: [-4, 0, 4], braco_e: [.55, -.65, .3], ante_e: [-.8, -.2, .5], esc: [.95] }), 'chega'],
      [.86, J(base, { quadril: [0, -.22, -.03], quadrilR: [-6, 6, 0], coluna: [-14, 0, 0], peito: [-10, 0, 0], cabeca: [-22, 0, -8], braco_e: [.55, -.65, .3], ante_e: [-.8, -.2, .5], esc: [1.03] }), 'chega'], [1, base, 'suave'],
    ] },
    bate: { dur: .62, eventos: [[.35, 'golpe', 'mao_d']], passo: 24, expr: 'bravo', depois: 'parado', chaves: [ // estocada com o corpo todo
      [0, J(base, { quadril: [0, -.22, -.12], quadrilR: [6, -30, 0] })],
      [.18, J(base, { quadril: [0, -.32, -.26], quadrilR: [8, -46, 0], coluna: [8, -14, 0], peito: [0, -18, 0], cabeca: [-10, 62, 0], braco_d: [.5, -.35, -.8], ante_d: [.3, .25, .3], braco_e: [.3, .0, .95], ante_e: [-.2, .1, .95], arma: [.0, .10, 1, 1], pe_e: [.10, 0, .34, 0, 0, 0], pe_d: [.22, 0, -.40, 0, 30, 0], joelho_d: [.8], esc: [.93] }), 'chega'],
      [.28, J(base, { quadril: [0, -.33, -.28], quadrilR: [8, -48, 0], coluna: [8, -14, 0], peito: [0, -20, 0], cabeca: [-10, 64, 0], braco_d: [.5, -.35, -.85], ante_d: [.3, .25, .3], braco_e: [.3, .0, .95], ante_e: [-.2, .1, .95], arma: [.0, .10, 1, 1], pe_e: [.10, 0, .34, 0, 0, 0], pe_d: [.22, 0, -.40, 0, 30, 0], joelho_d: [.8], esc: [.92] })],
      [.36, J(base, { quadril: [0, -.40, .40], quadrilR: [24, 34, 0], coluna: [14, 14, 0], peito: [6, 18, 0], cabeca: [-34, -62, 0], braco_d: [-.10, .62, 1], ante_d: [-.1, .85, 1], braco_e: [.7, .1, -.75], ante_e: [.5, .35, -.8], arma: [0, .06, 1, 1], pe_e: [.10, 0, .86, 0, 0, 0], pe_d: [.16, .06, -.74, 34, 10, 0], esc: [1.05] }), 'chega'],
      [.62, J(base, { quadril: [0, -.42, .43], quadrilR: [26, 35, 0], coluna: [14, 14, 0], peito: [6, 18, 0], cabeca: [-36, -62, 0], braco_d: [-.10, .60, 1], ante_d: [-.1, .82, 1], braco_e: [.7, .1, -.75], ante_e: [.5, .35, -.8], arma: [0, .04, 1, 1], pe_e: [.10, 0, .86, 0, 0, 0], pe_d: [.16, .06, -.74, 34, 10, 0], esc: [1.0] })],
      [1, base, 'suave'],
    ] },
    ...jogos(base, { t: .85, forca: 1.1, boca: [.34, .42], estilo: (m, i) => ({ puxa: { cabelo: [i < 2 ? 0 : -14, 0] }, empurra: { cabelo: [18, 0] }, aponta: i === 2 || i === 3 ? { cabelo: [10, 0] } : null })[m] }),
  },
};
