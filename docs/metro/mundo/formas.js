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
// proporção de filhote: a peça é esculpida em pé e depois a cabeça cresce e o corpo encurta, junto com os enfeites. [pescoço, altura do corpo, largura do corpo, cabeça]
const FILHOTE = { capivara: [.49, .74, 1.10, 1.24], onca: [.50, .74, 1.08, 1.24], tucano: [.50, .78, 1.08, 1.20], jacare: [.49, .76, 1.08, 1.20], tatu: [.49, .74, 1.08, 1.24], mico: [.47, .76, 1.08, 1.16], preguica: [.49, .76, 1.06, 1.16], quati: [.49, .74, 1.08, 1.24], dragao: [.49, .76, 1.06, 1.20], unicornio: [.50, .76, 1.08, 1.20], fenix: [.50, .78, 1.08, 1.16], boitata: [.50, .84, 1.04, 1.18], boto: [.50, .80, 1.06, 1.18] };
const REGUA = {}; for (const id in FILHOTE) { const [n, vb, lb, c] = FILHOTE[id], T = [0], passo = 1 / 256; const S = y => sv(n - .035, n + .13, y); for (let k = 1; k <= 400; k++) T.push(T[k - 1] + (vb + (c - vb) * S((k - .5) * passo)) * passo); REGUA[id] = { S, lb, c, vb, h: y => { if (y <= 0) return y * vb; const u = min(399, y / passo), i = u | 0; return T[i] + (T[i + 1] - T[i]) * (u - i) } } }
// ponto (e normal, se vier) da escultura para a peça pronta
export const cresce = (id, p, n) => { const g = REGUA[id]; if (!g) return p; const [x, y, z] = p, t = g.S(y), s = g.lb + (g.c - g.lb) * t, r = [x * s, g.h(y), z * s]; if (n) { const e = .004, ds = (g.c - g.lb) * (g.S(y + e) - g.S(y - e)) / (2 * e), dh = g.vb + (g.c - g.vb) * t, a = n[0] / s, c = n[2] / s, b = (n[1] - ds * (x * a + z * c)) / dh, l = hypot(a, b, c) || 1; r.push(a / l, b / l, c / l) } return r };
export const PESCOCO = Object.fromEntries(Object.entries(B).map(([k, b]) => [k, REGUA[k] ? b.pesc.map(REGUA[k].h) : b.pesc]));
export const PARTES = Object.fromEntries(Object.entries(B).map(([k, b]) => [k, (b.partes || []).map(q => ({ ...q, p: cresce(k, q.p) }))]));
// ponto da superfície vindo de (x,y,z) na direção d, para assentar enfeites; o quarto valor é o que faltou para encostar
export const sonda = (id, x, y, z, dx, dy, dz) => { const l = hypot(dx, dy, dz), f = B[id].f; dx /= l; dy /= l; dz /= l; let d = 0; for (let k = 0; k < 90; k++) { d = f(x, y, z); if (d < .0004) break; x += dx * d * .8; y += dy * d * .8; z += dz * d * .8 } return [x, y, z, d] };
export const entalha = (id, passo) => malha(B[id].f, B[id].tinta, B[id].caixa.map((v, k) => v + (k < 3 ? -.05 : .05)), passo * (B[id].passo || 1)) /* folga: sem ela o rabo fica com furo */;
// como trabalhador: recebe {id,passo}, devolve a malha
if (typeof window === 'undefined' && typeof self !== 'undefined') self.onmessage = e => { const { id, passo } = e.data, o = entalha(id, passo), r = { id, passo, p: new Float32Array(o.p), n: o.n, c: o.c, m: o.m, i: new Uint32Array(o.i) }; self.postMessage(r, [r.p.buffer, r.n.buffer, r.c.buffer, r.m.buffer, r.i.buffer]) };
