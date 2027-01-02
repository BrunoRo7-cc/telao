/* Acabamento das coleções fofas.
   enfeita3() espalha os desenhos do reino no fundo dos foils comuns. */
const w = 720, h = 900, n = w * h;
const lim = (v, a, b) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
const folha = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
const le = i => { const [, x] = folha(); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
const sorte = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// três cores pastel de cada reino, para o contorno aceso
const TOM = {
  doce: [[255, 214, 236], [255, 140, 200], [190, 150, 255]], flor: [[255, 244, 170], [150, 240, 170], [255, 160, 200]], ceu: [[235, 250, 255], [150, 200, 255], [200, 165, 255]],
  brinq: [[255, 238, 150], [255, 165, 110], [130, 215, 255]], ninho: [[255, 236, 200], [255, 185, 130], [255, 150, 165]],
  praia: [[255, 240, 180], [120, 225, 235], [255, 175, 150]], roca: [[255, 240, 165], [190, 230, 120], [255, 190, 110]], camp: [[240, 250, 190], [140, 225, 160], [255, 190, 120]],
  parque: [[255, 225, 150], [255, 150, 160], [170, 150, 255]], cidade: [[255, 225, 235], [255, 160, 190], [150, 195, 255]],
};
const cor = (T, u, j) => { u = Math.max(0, Math.min(1.999, u * 2)); const k = u | 0; return T[k][j] + (T[k + 1][j] - T[k][j]) * (u - k); };
const coracao = (x, r) => { x.moveTo(0, r * .8); x.bezierCurveTo(-r * 1.35, -r * .1, -r * .6, -r, 0, -r * .35); x.bezierCurveTo(r * .6, -r, r * 1.35, -r * .1, 0, r * .8); };
const estrela = (x, r) => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .5 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
const flor = (x, r) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4, b = Math.cos(a) * r * .55, c = Math.sin(a) * r * .55; x.moveTo(b + r * .42, c); x.arc(b, c, r * .42, 0, 7); } };
const nuvem = (x, r) => { for (const [a, b, q] of [[-.5, .1, .38], [0, -.12, .5], [.5, .08, .4]]) { x.moveTo((a + q) * r, b * r); x.arc(a * r, b * r, q * r, 0, 7); } };
const casa = (x, r) => { for (const [a, b] of [[0, -.9], [.85, -.05], [.58, -.05], [.58, .7], [-.58, .7], [-.58, -.05], [-.85, -.05]]) x.lineTo(a * r, b * r); x.closePath(); };
const FORMAS = { doce: [coracao, estrela], flor: [flor, coracao], ceu: [nuvem, estrela], brinq: [estrela, coracao], ninho: [casa, coracao], praia: [estrela, nuvem], roca: [flor, casa], camp: [estrela, flor], parque: [coracao, estrela], cidade: [casa, nuvem] };
// fundo de adesivos: formas do reino espalhadas sem encostar, branco sobre preto
const memo = new Map();
function adesivos(lugar) {
  if (memo.has(lugar)) return memo.get(lugar); const [, x] = folha(), r = sorte(lugar.charCodeAt(0) * 577 + lugar.length), pos = []; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff';
  for (let k = 0; k < 1500 && pos.length < 130; k++) { const R = [44, 28, 15][Math.min(2, k / 90 | 0)] * (.8 + .4 * r()), a = r() * w, b = r() * h; if (pos.some(p => Math.hypot(p[0] - a, p[1] - b) < p[2] + R + 9)) continue; pos.push([a, b, R]); x.save(); x.translate(a, b); x.rotate((r() - .5) * .9); x.globalAlpha = .45 + .55 * r(); x.beginPath(); FORMAS[lugar][r() < .65 ? 0 : 1](x, R); x.fill(); x.restore(); }
  const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(n); for (let i = 0; i < n; i++) g[i] = d[i * 4] / 255; memo.set(lugar, g); return g;
}
const mascara = prof => { const M = new Float32Array(n).fill(1); if (prof) { const d = le(prof); for (let i = 0; i < n; i++) M[i] = lim(d[i * 4] / 255, .12, .34); } return M; };
// média em volta (quadrado de lado 2r+1), rápida para qualquer raio
const media = (A, r) => { let D = A; for (const [s, m, q, z] of [[1, w, h, w], [w, h, w, 1]]) { const o = new Float32Array(n), k = 2 * r + 1; for (let y = 0; y < q; y++) { const b = y * z; let v = 0; for (let d = -r; d <= r; d++) v += D[b + Math.max(0, Math.min(m - 1, d)) * s]; for (let i = 0; i < m; i++) { o[b + i * s] = v / k; v += D[b + Math.min(m - 1, i + r + 1) * s] - D[b + Math.max(0, i - r) * s]; } } D = o; } return D; };

export function enfeita3(img, prof, lugar) {
  const [cv, x] = folha(); x.drawImage(img, 0, 0, w, h); if (!prof) return cv; const im = x.getImageData(0, 0, w, h), p = im.data, M = mascara(prof), G = adesivos(lugar), T = TOM[lugar], H = media(M, 9);
  for (let i = 0; i < n; i++) { const fora = 1 - M[i]; if (fora < .01) continue; const u = ((i % w) / w * .4 + (i / w | 0) / h * .8), a = i * 4, s = fora * Math.min(1, G[i] * .6 * (1 - H[i]) + H[i] * 1.1); for (let j = 0; j < 3; j++) p[a + j] += (cor(T, u, j) * .5 + 127 - p[a + j]) * s; }
  x.putImageData(im, 0, 0); return cv;
}
