// Onde fica cada coisa. x leste, z sul (para quem joga), y para cima. Casa 0 no canto sudoeste, sentido horário visto de cima.
import { PI } from './util.js';
export const MEIO = 10.05, CC = 8.55, RC = 2.05, PASSO = 1.75, LOTE = .05, MAR = -.26;
const ate = (k) => 7 - PASSO * (k - .5);
export const CASAS_POS = Array.from({ length: 36 }, (_, i) => {
  const lado = Math.floor(i / 9), k = i % 9;
  if (k === 0) { const [x, z] = [[-CC, CC], [-CC, -CC], [CC, -CC], [CC, CC]][lado]; return { i, lado, canto: true, x, z, ob: { x, z, ry: 0 }, pe: { x, z: z + (z < 0 ? .14 : .32), w: 2.5, d: 1.0 }, pl: { x, z: z + (z < 0 ? 1.0 : 1.28) }, cx: [x - 1.95, z - 1.95, x + 1.95, z + 1.95] } }
  const t = ate(k), c = 8.52;
  if (lado === 0) return { i, lado, x: -c, z: t, pt: { x: -9.31, z: t + .1, s: 1.2, ry: .16 }, ob: { x: -7.85, z: t - .56, ry: 0, forma: 'faixa' }, pe: { x: -6.5, z: t, col: 1 }, pl: { x: -7.85, z: t + .17 }, cx: [-10, t - .85, -7.04, t + .85] };
  if (lado === 1) return { i, lado, x: -t, z: -c, pt: { x: -t - .22, z: -9.36, s: 1.1, ry: 0 }, ob: { x: -t + .585, z: -9.33, ry: 0, forma: 'lado' }, pe: { x: -t, z: -8.36 }, pl: { x: -t, z: -7.53 }, cx: [-t - .85, -10, -t + .85, -7.04] };
  if (lado === 2) return { i, lado, x: c, z: -t, pt: { x: 9.31, z: -t + .1, s: 1.2, ry: -.16 }, ob: { x: 7.85, z: -t - .56, ry: 0, forma: 'faixa' }, pe: { x: 6.5, z: -t, col: 1 }, pl: { x: 7.85, z: -t + .17 }, cx: [7.04, -t - .85, 10, -t + .85] };
  return { i, lado, x: t, z: c, pt: { x: t - .22, z: 7.68, s: 1.1, ry: 0 }, ob: { x: t + .585, z: 7.71, ry: 0, forma: 'lado' }, pe: { x: t, z: 8.68 }, pl: { x: t, z: 9.51 }, cx: [t - .85, 7.04, t + .85, 10] };
});
// lugares de n peões na mesma casa, sem se atravessar: [[x,z,escala]]
export function vagas(i, n) {
  const p = CASAS_POS[i].pe, c = CASAS_POS[i].canto; if (n <= 1) return [[p.x, p.z, c ? 1 : p.col ? .92 : .82]]; const o = [];
  if (c) { const lin = Math.ceil(n / 3); for (let k = 0; k < n; k++) { const l = Math.floor(k / 3), nl = Math.min(3, n - l * 3); o.push([p.x + (k % 3 - (nl - 1) / 2) * .98, p.z + (l - (lin - 1) / 2) * .92 - .25, 1]) } return o }
  // no passeio (oeste e leste) a fila acompanha a rua; nos outros lados fica entre a obra e a placa
  const e = n === 2 ? .78 : n === 3 ? .56 : p.col ? .5 : .44, cols = n < 4 ? n : 3, lin = Math.ceil(n / cols), dl = p.col ? .48 : .42, dc = n === 2 ? .80 : .54;
  for (let k = 0; k < n; k++) { const l = Math.floor(k / cols), nl = Math.min(cols, n - l * cols), a = (k % cols - (nl - 1) / 2) * dc, b = (l - (lin - 1) / 2) * dl; o.push(p.col ? [p.x + b, p.z + a, e] : [p.x + a, p.z + b, e]) } return o
}
// casa sob um ponto do chão
export const casaEm = (x, z) => { for (const c of CASAS_POS) { if (c.canto) { if (Math.hypot(x - c.x, z - c.z) < 2.05) return c.i } else if (x > c.cx[0] - .03 && x < c.cx[2] + .03 && z > c.cx[1] - .03 && z < c.cx[3] + .03) return c.i } return null };
// caminho em anel arredondado: meio lado h, raio r. s em 0..1, horário a partir do sudoeste
export function anel(h, r) { const L = 2 * (h - r), A = PI / 2 * r, T = 4 * (L + A); return { T, em(s, o = {}) { let d = ((s % 1) + 1) % 1 * T, k = Math.floor(d / (L + A)); d -= k * (L + A); let x, z, dx, dz; if (d < L) { x = -h; z = h - r - d; dx = 0; dz = -1 } else { const a = (d - L) / r; x = -h + r - Math.cos(a) * r; z = -h + r - Math.sin(a) * r; dx = Math.sin(a); dz = -Math.cos(a) } for (; k > 0; k--) { [x, z] = [-z, x];[dx, dz] = [-dz, dx] } o.x = x; o.z = z; o.dx = dx; o.dz = dz; return o } } }
