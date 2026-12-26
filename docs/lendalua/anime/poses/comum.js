// Movimentos que os minijogos pedem, montados sobre a pose de base de cada um. O jeito próprio entra por `estilo(mov, i)`,
// que devolve campos a mais para a chave i, e por `t` (ritmo), `forca` (exagero) e `boca` (altura e avanço da boca, em braços).
import { junta as J, espelha as X } from '../mecanismo.js';
/** Ciclo de corrida ou marcha: poses da primeira metade (perna esquerda à frente na fase 0) e o espelho na segunda. `dep(pose, espelhada)` acerta o que não espelha. */
export const ciclo = (ks, dep = p => p) => [...ks.map(([t, p]) => [t, dep(p, false), 'reto']), ...ks.map(([t, p]) => [t + .5, dep(X(p), true), 'reto'])];
/** Balanço circular (tonto): pose(seno, cosseno, fase) em quatro pontos, ligados por uma curva só. */
export const roda4 = f => [0, .25, .5, .75].map(t => { const a = t * Math.PI * 2; return [t, f(Math.sin(a), Math.cos(a), a, t), 'reto']; });
export function jogos(b, { t = 1, forca = 1, boca = [.40, .42], topo = .82, estilo = () => null, passo } = {}) {
  const f = forca, N = J(b, { gira: [0, 0, 0, 0], quadril: [0, -.12, 0], quadrilR: [2, 0, 0], coluna: [4, 0, 0], peito: [2, 0, 0], pescoco: [0, 0, 0], cabeca: [-6, 0, 0], ombro_e: [0, 0], ombro_d: [0, 0], pe_e: [.14, 0, .06, 0, 12, 0], pe_d: [.14, 0, -.06, 0, 12, 0], joelho_e: [.3], joelho_d: [.3], esc: [1] });
  const K = (mov, ks) => ks.map(([q, p, e, x], i) => [q, J(N, p, estilo(mov, i, p) || {}), e, x]), P = passo ? { passo } : {};
  const pe = { pe_e: [.16, 0, .46, 0, 8, 0], pe_d: [.20, 0, -.08, 0, 24, 0] }, linha = { arma: [0, .04, 1, 1], pega: [1, .36] };
  const estica = { quadril: [0, -.20, -.16], quadrilR: [8, 0, 0], coluna: [10, 0, 0], peito: [6, 0, 0], cabeca: [-22, 0, 0], alvo_d: [.04, -.30, .60, 1], ...pe, ...linha };
  const iça = { quadril: [0, -.36, -.50 * f], quadrilR: [-16 * f, 0, 0], coluna: [-8, 0, 0], peito: [-6, 0, 0], cabeca: [16, 0, 8], alvo_d: [.10, -.42, .26, 1], esc: [.95], ...pe, ...linha };
  // o peso sobe por cima do ombro direito e a outra mão mira na frente: o rosto fica livre entre as duas
  const alto = { quadril: [0, .02, -.08], quadrilR: [-6 * f, -14, -5], coluna: [-8 * f, -6, -5], peito: [-6, -6, -4], cabeca: [-2, 22, 8], braco_d: [.95, .15, -.10], alvo_d: [.72, .58, -.10, 1], arma: [.62, .80, -.30, 1], pega: [0, -.20], braco_e: [.95, -.05, .25], ante_e: [.90, .30, .30], esc: [1 + .08 * f], pe_e: [.22, 0, .30, 0, 6, 0], pe_d: [.26, 0, -.22, 0, 24, 0], joelho_d: [.7] };
  const baixo = { quadril: [0, -.42, .02], quadrilR: [30, 0, 0], coluna: [18, 0, 0], peito: [8, 0, 0], cabeca: [-44, 0, 0], alvo_d: [.04, -.48, .62, 1], arma: [0, -.22, 1, 1], pega: [1, -.20], esc: [1 - .14 * f], pe_e: [.20, 0, .16, 0, 8, 0], pe_d: [.20, 0, -.14, 0, 14, 0], joelho_e: [.6], joelho_d: [.6] };
  const vara = { quadril: [.06, -.24, -.16], quadrilR: [-6, 14, 4], coluna: [0, 6, 4], peito: [0, 8, 2], cabeca: [2, -16, 4], alvo_e: [.40, -.24, .50, 1], alvo_d: [-.18, -.30, .56, 1], braco_d: [.8, -.6, .1], arma: [-.52, .74, .42, 1], pe_e: [.24, 0, .30, 0, 12, 0], pe_d: [.24, 0, -.16, 0, 24, 0], joelho_e: [.6], joelho_d: [.6] };
  const mb = (x, y, z) => ({ alvo_e: [x, boca[0] + y, boca[1] + z, 1], alvo_d: [x, boca[0] + y, boca[1] + z, 1] });
  const enche = { quadril: [0, -.02, -.10], quadrilR: [-8, 0, 0], coluna: [-12 * f, 0, 0], peito: [-10 * f, 0, 0], pescoco: [-6, 0, 0], cabeca: [-4, 0, 0], esc: [1 + .07 * f], ...mb(.36, -.26, -.05), pe_e: [.14, 0, .18, 0, 8, 0], pe_d: [.16, 0, -.10, 0, 12, 0] };
  const sopro = { quadril: [0, -.22, .12], quadrilR: [20, 0, 0], coluna: [14, 0, 0], peito: [6, 0, 0], pescoco: [8, 0, 0], cabeca: [-34, 0, 0], esc: [.95], ...mb(.13, 0, .10), pe_e: [.14, 0, .34, 0, 8, 0], pe_d: [.16, 0, -.30, 14, 12, 0], cabelo: [16, 0] };
  // encolhido debaixo das próprias mãos: telhadinho de braços, joelhos abertos e o rosto à mostra
  const bola = { quadril: [0, -.72, -.04], quadrilR: [12, 0, 0], coluna: [20, 0, 0], peito: [10, 0, 0], pescoco: [6, 0, 0], cabeca: [-26, 0, 0], braco_e: [.95, .30, .15], ante_e: [-.6, .8, .1], braco_d: [.95, .30, .15], ante_d: [-.6, .8, .1], alvo_e: [.20, topo, -.02, 1], alvo_d: [.20, topo, -.02, 1], pe_e: [.20, 0, .10, 0, 26, 0], pe_d: [.20, 0, .02, 0, 26, 0], joelho_e: [1.2], joelho_d: [1.2], esc: [.93] };
  const encosta = { quadril: [0, -.34, .02], quadrilR: [30, 0, 0], coluna: [8, 0, 0], peito: [0, 0, 0], cabeca: [-36, 0, 0], alvo_e: [.16, -.06, .66, 1], alvo_d: [.16, -.06, .66, 1], mao_e: [-60, 0, 0], mao_d: [-60, 0, 0], pe_e: [.14, 0, .28, 0, 6, 0], pe_d: [.14, .02, -.56, 34, 8, 0], esc: [.96] };
  const forcaT = J(encosta, { quadril: [0, -.30, .30 * f], quadrilR: [36, 0, 0], alvo_e: [.14, -.02, .94, 1], alvo_d: [.14, -.02, .94, 1], esc: [1.04], pe_e: [.14, 0, .28, 0, 6, 0], pe_d: [.14, .04, -.62, 46, 8, 0] });
  const troca = J(encosta, { quadril: [0, -.30, .14], pe_e: [.14, .02, -.40, 26, 6, 0], pe_d: [.14, .16, .10, 20, 8, 1] });
  // passo largo e braço em diagonal, para a mão sair do corpo tanto de frente quanto de cima
  const dedo = { quadril: [.10, -.24, .08], quadrilR: [4, -22, 7], coluna: [2, -8, 5], peito: [0, -8, 4], cabeca: [-6, 20, -8], braco_d: [.80, .32, .50], ante_d: [.80, .34, .50], arma: [.80, .36, .48, 1], braco_e: [.85, -.52, -.20], ante_e: [-.62, -.55, .45], pe_e: [.30, 0, -.16, 0, 20, 0], pe_d: [.40, 0, .26, 0, 30, 0], joelho_e: [.4], joelho_d: [.9], esc: [1.03] };
  const M = {
    puxa: { dur: 1.0 * t, volta: true, expr: 'bravo', semArma: true, eventos: [[.40, 'puxao', 'mao_d']], chaves: K('puxa', [[0, estica], [.16, J(estica, { quadril: [0, -.28, -.06], esc: [.97] }), 'suave'], [.42, iça, 'chega'], [.72, J(iça, { quadril: [0, -.38, -.54 * f], cabeca: [20, 0, -6] }), 'suave']]) },
    martela: { dur: .86 * t, passo: 16, expr: 'bravo', semArma: true, semAntecipa: .30, eventos: [[.48, 'golpe', 'mao_d']], depois: 'parado', chaves: K('martela', [[0, { alvo_d: [.10, -.34, .46, 1], arma: [0, .8, .6, 1], pega: [1, -.20] }], [.26, alto, 'chega'], [.38, J(alto, { esc: [1 + .10 * f] })], [.50, baixo, 'parte'], [.58, J(baixo, { quadril: [0, -.36, .02], alvo_d: [.04, -.42, .62, 1], esc: [.95] }), 'chega'], [.76, J(baixo, { quadril: [0, -.38, .02], esc: [.95] })], [1, { alvo_d: [.10, -.34, .46, 1], arma: [0, .8, .6, 1], pega: [1, -.20] }, 'suave']]) },
    pesca: { dur: .9 * t, volta: true, expr: 'meio', semArma: true, maoArma: 'e', vara: true, viva: (d, q) => { const a = q * 6.2832 * 2; d('alvo_d', 1, .17 * Math.cos(a)); d('alvo_d', 2, .17 * Math.sin(a)); d('peito', 1, 5 * Math.sin(a)); }, chaves: K('pesca', [[0, J(vara, { quadril: [.02, -.20, -.02], quadrilR: [6, 14, 2], arma: [-.50, .55, .66, 1], esc: [1.01] })], [.30, J(vara, { quadril: [.12, -.34, -.34], quadrilR: [-16, 14, 8], coluna: [-6, 6, 6], cabeca: [10, -16, 8], arma: [-.62, .92, .10, 1], esc: [.95] }), 'chega', { expr: 'bravo' }], [.55, J(vara, { quadril: [.12, -.32, -.30], quadrilR: [-14, 14, 8], arma: [-.60, .90, .14, 1] }), 'suave', { expr: 'bravo' }]]) },
    sopra: { dur: 1.15 * t, ar: [.44, .86], expr: 'normal', semArma: true, semAntecipa: .36, eventos: [[.42, 'sopro', 'cabeca']], depois: 'parado', chaves: K('sopra', [[0, {}], [.26, enche, 'chega', { expr: 'susto/fechado' }], [.38, J(enche, { esc: [1 + .09 * f] }), 'suave', { expr: 'susto/fechado' }], [.46, sopro, 'chega', { expr: 'fechado/sopra' }], [.80, J(sopro, { quadril: [0, -.24, .16], esc: [.92] }), 'suave', { expr: 'fechado/sopra' }], [1, {}, 'suave']]) },
    esconde: { dur: .42 * t, expr: 'susto', semArma: true, umaVez: true, depois: 'esconde_fica', chaves: K('esconde', [[0, { quadril: [0, .02, 0], alvo_e: [.4, .2, .3, 1], alvo_d: [.4, .2, .3, 1], esc: [1.07] }], [.25, { quadril: [0, .03, 0], alvo_e: [.4, .3, .3, 1], alvo_d: [.4, .3, .3, 1], esc: [1.09] }], [.7, J(bola, { esc: [.82] }), 'parte', { expr: 'fechado' }], [1, bola, 'chega', { expr: 'fechado' }]]) },
    esconde_fica: { dur: 3.2, volta: true, expr: 'fechado', semArma: true, chaves: K('esconde', [[0, bola], [.40, bola], [.46, J(bola, { cabeca: [-24, 34, 6], quadril: [.04, -.62, -.02], alvo_e: [.40, topo - .10, .04, 1] }), 'chega', { expr: 'normal/fechado' }], [.62, J(bola, { cabeca: [-24, 34, 6], quadril: [.04, -.62, -.02], alvo_e: [.40, topo - .10, .04, 1] }), 'chega', { expr: 'normal/fechado' }], [.68, J(bola, { cabeca: [-24, -34, -6], quadril: [-.04, -.62, -.02], alvo_d: [.40, topo - .10, .04, 1] }), 'chega', { expr: 'normal/fechado' }], [.86, J(bola, { cabeca: [-24, -34, -6], quadril: [-.04, -.62, -.02], alvo_d: [.40, topo - .10, .04, 1] }), 'chega', { expr: 'susto/fechado' }], [.92, J(bola, { esc: [.86] }), 'parte']]) },
    empurra: { dur: .84 * t, volta: true, expr: 'bravo', semArma: true, eventos: [[.24, 'empurrao', 'mao_d']], chaves: K('empurra', [[0, encosta], [.24, forcaT, 'chega'], [.52, J(forcaT, { quadril: [0, -.32, .34 * f] }), 'suave'], [.76, troca, 'suave']]) },
    aponta: { dur: 1.5 * t, expr: 'normal', eventos: [[.26, 'aponta', 'mao_d']], depois: 'parado', chaves: K('aponta', [[0, {}], [.15, J(dedo, { quadril: [.02, -.28, -.06], quadrilR: [6, 18, -4], coluna: [6, 6, -4], peito: [4, 6, 0], cabeca: [-8, -20, 6], braco_d: [.35, -.65, .60], ante_d: [-.55, .30, .75], arma: [-.3, .8, .5, 1], esc: [.93] }), 'chega'], [.28, dedo, 'passa', { expr: 'feliz' }], [.82, J(dedo, { quadril: [.10, -.27, .08], esc: [1] }), 'suave', { expr: 'feliz' }], [1, {}, 'suave']]) },
  };
  for (const k in M) Object.assign(M[k], P); return M;
}

// Silhueta de longe: abre braços e pés, exagera o achatar e o balanço nos quatro movimentos que se veem no tabuleiro.
const ABRE = { corre: { b: .24, p: .02, e: 1.3, alto: 1.15 }, pula: { b: .26, p: .12, e: 1.25, alto: 1.1 }, tonto: { b: .30, p: .14, e: 1.2, bal: 1.35 }, vitoria: { b: .24, p: .12, e: 1.25 } };
export function abre(nome, m, def) {
  const o = ABRE[nome]; if (!o || m.pisada && nome !== 'corre' || def.semAbrir && def.semAbrir.includes(nome)) return m; const quad = def.corpo === 'quadrupede';
  return { ...m, chaves: m.chaves.map(([t, p, e, x]) => { const q = { ...p };
    for (const s of ['e', 'd']) {
      for (const k of ['braco_', 'braco2_']) if (q[k + s]) { const v = q[k + s], n = Math.hypot(v[0], v[1], v[2]) || 1; q[k + s] = [v[0] / n + o.b, v[1] / n, v[2] / n]; }
      for (const k of ['ante_', 'ante2_']) if (q[k + s] && q[k + s][0] > 0) { const v = q[k + s], n = Math.hypot(v[0], v[1], v[2]) || 1; q[k + s] = [v[0] / n + o.b * .6, v[1] / n, v[2] / n]; }
      for (const k of quad ? ['pe_', 'pm_'] : ['pe_']) if (q[k + s]) { const v = q[k + s].slice(); v[0] += o.p * (quad ? .7 : v[5] > .5 ? 1.2 : 1); if (o.alto && v[5] > .5) v[1] *= o.alto; q[k + s] = v; }
    }
    if (q.esc) q.esc = [1 + (q.esc[0] - 1) * o.e];
    if (o.bal) { if (q.quadril) q.quadril = [q.quadril[0] * o.bal, q.quadril[1], q.quadril[2] * o.bal]; for (const k of ['quadrilR', 'coluna', 'cabeca']) if (q[k]) q[k] = [q[k][0], q[k][1], q[k][2] * o.bal]; }
    if (q.labareda) q.labareda = [q.labareda[0], q.labareda[1], q.labareda[2] * 1.15];
    return [t, q, e, x]; }) };
}

// Postura: tira a tortura do corpo parado. Reduz giro e tombo de cada segmento, centra o quadril e deixa os pés simétricos.
// k = quanto do giro lateral sobra; f = quanto da inclinação para a frente sobra; pes = 1 iguala os dois pés.
const PRUMO = { parado: [.20, .75, 1], provoca: [.60, 1, 0], vitoria: [.55, 1, 0], aponta: [.60, 1, 0], puxa: [.6, 1, 0], pesca: [.6, 1, 0], martela: [.6, 1, 0], tonto: [.8, 1, 0] };
export function apruma(nome, m, def) {
  const c = PRUMO[nome]; if (!c || def.corpo === 'quadrupede') return m; const [k, f, pes] = c, b = def.base;
  return { ...m, chaves: m.chaves.map(([t, p, e, x]) => { const q = { ...p };
    for (const n of ['quadrilR', 'coluna', 'peito', 'pescoco', 'cabeca']) { const v = q[n] || b[n]; if (v) q[n] = [v[0] * (n === 'cabeca' ? 1 : f), (v[1] || 0) * (n === 'cabeca' ? Math.min(1, k * 2.2) : k), (v[2] || 0) * k]; }
    const h = q.quadril || b.quadril; if (h) q.quadril = [h[0] * k, pes ? h[1] * .55 : h[1], h[2]];
    const E = q.pe_e || b.pe_e, D = q.pe_d || b.pe_d;
    if (pes && E && D) { const fora = Math.min(.13, (E[0] + D[0]) / 2), abre = Math.min(15, ((E[4] || 0) + (D[4] || 0)) / 2), j = ((q.joelho_e || b.joelho_e || [.2])[0] + (q.joelho_d || b.joelho_d || [.2])[0]) / 2;
      q.pe_e = [fora, 0, .03, 0, abre, 0]; q.pe_d = [fora, 0, -.03, 0, abre, 0]; q.joelho_e = [j * .6]; q.joelho_d = [j * .6]; const a = q.arma || b.arma; if (a && a[1] > .97) q.arma = [0, 1, 0, a[3]]; /* haste a prumo */ }
    return [t, q, e, x]; }) };
}