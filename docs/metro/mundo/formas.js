// Todas as formas esculpidas: bichos, lendas, veículos e o dado. Só matemática, sem three.js, para esculpir fora da página principal.
import { malha, cai, sx, hex, mx, sv } from './escultor.js';
import { BICHOS } from './formas-bichos.js';
import { LENDAS } from './formas-lendas.js';
import { VEICULOS } from './formas-veiculos.js';
const { abs, min, hypot } = Math;
const B = { ...BICHOS, ...LENDAS, ...VEICULOS };
// ───────── dado: cubo de cantos macios com pontos fundos. 1 em +y, 6 em -y, 2 em +z, 5 em -z, 3 em +x, 4 em -x
{
  const a = .235, PT = { 1: [[0, 0]], 2: [[-a, -a], [a, a]], 3: [[-a, -a], [0, 0], [a, a]], 4: [[-a, -a], [a, a], [-a, a], [a, -a]], 5: [[-a, -a], [a, a], [-a, a], [a, -a], [0, 0]], 6: [[-a, -a], [a, a], [-a, a], [a, -a], [-a, 0], [a, 0]] };
  const pontos = (x, y, z) => { const X = abs(x), Y = abs(y), Z = abs(z); let n, u, v, w; if (Y >= X && Y >= Z) { n = y > 0 ? 1 : 6; u = x; v = z; w = Y } else if (Z >= X) { n = z > 0 ? 2 : 5; u = x; v = y; w = Z } else { n = x > 0 ? 3 : 4; u = z; v = y; w = X } let d = 9; const r = n === 1 ? .125 : .088; for (const p of PT[n]) d = min(d, hypot(u - p[0], v - p[1], (w - .53) * .9) - r); return d };
  const f = (x, y, z) => sx(cai(x, y, z, 0, 0, 0, .5, .5, .5, .13), -pontos(x, y, z), .014), osso = hex('#F6ECD8'), tinta = hex('#1B4F63'), um = hex('#C23A2B');
  B.dado = { f, caixa: [-.56, -.56, -.56, .56, .56, .56], pesc: [9, 10], tinta: (x, y, z) => { const k = sv(.012, -.004, pontos(x, y, z)); return [mx(osso, y > .3 && hypot(x, z) < .2 ? um : tinta, k), .22] } };
}
export { B };
export const PESCOCO = Object.fromEntries(Object.entries(B).map(([k, b]) => [k, b.pesc]));
export const PARTES = Object.fromEntries(Object.entries(B).map(([k, b]) => [k, b.partes || []]));
// ponto da superfície vindo de (x,y,z) na direção d, para assentar enfeites; o quarto valor é o que faltou para encostar
export const sonda = (id, x, y, z, dx, dy, dz) => { const l = hypot(dx, dy, dz), f = B[id].f; dx /= l; dy /= l; dz /= l; let d = 0; for (let k = 0; k < 90; k++) { d = f(x, y, z); if (d < .0004) break; x += dx * d * .8; y += dy * d * .8; z += dz * d * .8 } return [x, y, z, d] };
export const entalha = (id, passo) => malha(B[id].f, B[id].tinta, B[id].caixa, passo * (B[id].passo || 1));
// como trabalhador: recebe {id,passo}, devolve a malha
if (typeof window === 'undefined' && typeof self !== 'undefined') self.onmessage = e => { const { id, passo } = e.data, o = entalha(id, passo), r = { id, passo, p: new Float32Array(o.p), n: o.n, c: o.c, m: o.m, i: new Uint32Array(o.i) }; self.postMessage(r, [r.p.buffer, r.n.buffer, r.c.buffer, r.m.buffer, r.i.buffer]) };
