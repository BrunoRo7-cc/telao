/* O formato das cartas especiais (Full Art, Ghost White e Ghost Black), igual em todas as coleções: a arte toma a carta, com um fio fino de borda e só o nome embaixo.
   A arte entra inteira pela largura, para nada sair cortado, e o que falta embaixo é a base dela espelhada. Os Ghost saem só do traço da forja (<id>-t.webp), aceso em degradê pela altura.
   Os borrões são feitos reduzindo e ampliando, porque o filter do canvas não existe no Safari. */
import { ehFofa } from '../regras/dados.js';
import { brilho, prataHolo } from './brilho.js';
const folha = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
const borra = (cv, k) => { let a = cv; const p = []; for (let e = 2; e <= k; e *= 2) { const [c, x] = folha(Math.ceil(cv.width / e), Math.ceil(cv.height / e)); x.drawImage(a, 0, 0, c.width, c.height); p.push(a = c); } for (const b of [...p.slice(0, -1).reverse(), cv]) { const [c, x] = folha(b.width, b.height); x.drawImage(a, 0, 0, c.width, c.height); a = c; } return a; };
const tinge = (mask, cores, W, H) => { const [c, x] = folha(W, H); x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'source-in'; const g = x.createLinearGradient(W * .42, H * .1, W * .58, H * .74); cores.forEach((q, i) => g.addColorStop(i / (cores.length - 1), q)); x.fillStyle = g; x.fillRect(0, 0, W, H); return c; };
const roda = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
export const TOPO = 1.25; // altura da arte em relação à largura da carta
const PRETO = ['#1fe6ff', '#7f8bff', '#b35cff', '#ff74d8', '#ffc53d'], BRANCO = ['#14607a', '#46499a', '#6d3f93', '#854f6c', '#8a5a1c'];

const passo = (v, a, b) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }, le = (i, W, h) => { const [, x] = folha(W, h); x.drawImage(i, 0, 0, W, h); return x.getImageData(0, 0, W, h).data; };
/* A máscara transparente do traço, na largura da carta. O traço da forja não traz olho nem boca: eles vêm dos contrastes fortes da arte, só dentro da criatura e longe do traço, para não dobrar as linhas */
function traco(t, img, prof, W, h) {
  const T = le(t, W, h), [pb, px] = folha(W, h); px.drawImage(t, 0, 0, W, h); const perto = le(borra(pb, 8), W, h), A = le(img, W, h), Z = prof && le(prof, W, h), n = W * h, L = new Float32Array(n); for (let i = 0; i < n; i++) L[i] = (A[i * 4] * .3 + A[i * 4 + 1] * .59 + A[i * 4 + 2] * .11) / 255;
  const [c, x] = folha(W, h), d = x.createImageData(W, h), p = d.data; for (let y = 0; y < h; y++) { const some = Math.min(1, (h - y) / (h * .07)); for (let k = 0; k < W; k++) { const i = y * W + k, a = i * 4; let v = Math.min(1, T[a] / 170);
    if (Z && v < .9 && y > 1 && k > 1 && y < h - 2 && k < W - 2 && Z[a] > 90) { const g = Math.hypot(L[i + 1] + L[i + 2] - L[i - 1] - L[i - 2], L[i + W] + L[i + 2 * W] - L[i - W] - L[i - 2 * W]); v = Math.max(v, passo(g, .55, 1.15) * .85 * (1 - passo(perto[a] / 255, .05, .16))); }
    p[a] = p[a + 1] = p[a + 2] = 255; p[a + 3] = 255 * v * some; } } x.putImageData(d, 0, 0); return c;
}
function aneis(x, W, H, cor, forte) { // ondas fracas saindo do meio, levemente tortas
  x.save(); x.lineJoin = 'round'; for (let i = 1; i < 7; i++) { const r = i * 92 - 40; for (const [l, a] of [[16, .25], [7, .5]]) { x.globalAlpha = forte * a * Math.exp(-r / 420); x.lineWidth = l; x.strokeStyle = cor; x.beginPath(); for (let k = 0; k <= 72; k++) { const t = k * Math.PI / 36, q = r + 15 * Math.sin(t * 3 + i) + 9 * Math.sin(t * 5 - i * 2); x.lineTo(W / 2 + Math.cos(t) * q, H * .45 + Math.sin(t) * q * 1.12); } x.stroke(); } } x.restore();
}
function fantasma(x, t, img, prof, preto, W, H) {
  const h = Math.round(W * TOPO), cores = preto ? PRETO : BRANCO; let g;
  if (preto) { x.fillStyle = '#030308'; x.fillRect(0, 0, W, H); } else {
    x.fillStyle = '#f3f1ee'; x.fillRect(0, 0, W, H); for (const [a, b, r, q] of [[.12, .1, .6, '#ffdfe8'], [.85, .2, .6, '#d8f3ea'], [.3, .45, .55, '#e4dcff'], [.9, .6, .55, '#fff3d0'], [.1, .8, .6, '#d9f1fb'], [.65, .95, .55, '#ffe0ef']]) { g = x.createRadialGradient(a * W, b * H, 0, a * W, b * H, r * W); g.addColorStop(0, q); g.addColorStop(1, q + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  }
  g = x.createLinearGradient(0, 0, 0, H); cores.forEach((q, i) => g.addColorStop(i / 4, q)); { const [o, y] = folha(W, H); aneis(y, W, H, g, preto ? .5 : .24); if (prof) { const [k, z] = folha(W, h), d = z.createImageData(W, h), Z = le(prof, W, h); for (let i = 0; i < Z.length; i += 4) d.data[i + 3] = 255 * passo(Z[i] / 255, .1, .3); z.putImageData(d, 0, 0); y.globalCompositeOperation = 'destination-out'; y.drawImage(k, 0, 0); } x.drawImage(o, 0, 0); } if (!t) return; // as ondas passam por trás da criatura
  const m = folha(W, H); m[1].drawImage(traco(t, img, prof, W, h), 0, 0); const cor = tinge(m[0], cores, W, H);
  x.save(); if (preto) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7; x.drawImage(borra(cor, 8), 0, 0); x.globalAlpha = .75; x.drawImage(borra(cor, 32), 0, 0); x.globalAlpha = 1; x.drawImage(cor, 0, 0); x.globalAlpha = .1; x.drawImage(m[0], 0, 0); } else { x.globalCompositeOperation = 'multiply'; x.globalAlpha = .5; x.drawImage(borra(cor, 8), 0, 0); x.globalAlpha = .35; x.drawImage(borra(cor, 32), 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(cor, 0, 0); } x.restore();
}
// o selo redondo da 1ª edição, o mesmo em todos os formatos
export function carimbo(x, a, b, k = 1) { x.save(); let g; x.translate(a, b); x.scale(k, k); x.lineWidth = 1; x.textBaseline = 'middle'; x.rotate(-.16); x.beginPath(); for (let i = 0; i < 40; i++) { const an = i * Math.PI / 20, r = i % 2 ? 42 : 47; x.lineTo(Math.cos(an) * r, Math.sin(an) * r); } x.closePath(); x.fillStyle = '#0c0812'; x.fill(); x.beginPath(); x.arc(0, 0, 38, 0, 7); g = x.createLinearGradient(-30, -30, 30, 30); g.addColorStop(0, '#fff6bd'); g.addColorStop(.5, '#e2a21a'); g.addColorStop(1, '#fff0a0'); x.fillStyle = g; x.fill(); x.fillStyle = '#3a1c02'; x.textAlign = 'center'; x.font = '400 38px "Lilita One"'; x.fillText('1ª', 1, -6); x.font = '800 13px "Alegreya Sans"'; x.fillText('EDIÇÃO', 0, 19); x.restore(); }
/* vivo = na abertura de pacote, o brilho do foil é feito por quem mostra a carta */
export function especial(cv, c, img, { mut, nivel, ex = nivel === 3, ed, foil, prof, traco: t, vivo }, W, H) {
  cv.width = W; cv.height = H; const x = cv.getContext('2d'), gh = foil === 2 || foil === 3, claro = foil === 2, ter = mut && !ehFofa(c.col), h = Math.round(W * TOPO); x.imageSmoothingQuality = 'high'; x.save(); roda(x, 0, 0, W, H, 34); x.clip();
  if (gh) fantasma(x, t, img, prof, !claro, W, H); else {
    if (foil && !vivo) img = brilho(img, prof, foil, true); x.drawImage(img, 0, 0, W, h);
    const [b, y] = folha(W, H - h + 24); y.translate(0, b.height); y.scale(1, -1); y.drawImage(img, 0, img.height * (1 - b.height / h), img.width, img.height * b.height / h, 0, 0, W, b.height); const [k, z] = folha(W, b.height); z.drawImage(borra(b, 8), 0, 0); z.globalCompositeOperation = 'destination-in'; let g = z.createLinearGradient(0, 0, 0, 24); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); z.fillStyle = g; z.fillRect(0, 0, W, b.height); x.drawImage(k, 0, h - 24);
    g = x.createLinearGradient(0, H * .72, 0, H); g.addColorStop(0, '#08060f00'); g.addColorStop(1, '#08060f8c'); x.fillStyle = g; x.fillRect(0, H * .72, W, H);
  }
  if (claro && vivo) { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#d6d0e6'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; } // na abertura a luz clareia tudo
  const B = 16, fio = nivel === 1 ? '#dfe8f5' : nivel === 2 ? '#ffd65c' : ex ? '#ff7ac8' : gh ? (ter ? '#e0604f' : claro ? '#a58fd0' : '#9a86f0') : ter ? '#ff7a62' : '#e6c068';
  if (foil && !gh && !vivo) { x.save(); x.beginPath(); x.rect(0, 0, W, H); x.roundRect(B, B, W - B * 2, H - B * 2, 21); x.globalAlpha = .62; x.fillStyle = prataHolo(x, W, H, ter); x.fill('evenodd'); x.restore(); }
  x.lineWidth = gh ? 2.4 : 3; x.strokeStyle = fio; roda(x, B, B, W - B * 2, H - B * 2, 21); x.stroke();
  if (ex) { const g = x.createLinearGradient(0, 0, W, H); ['#7af7ff', '#ffffff', '#ff5ab0', '#ffd84a', '#7af7ff'].forEach((q, i) => g.addColorStop(i / 4, q)); x.strokeStyle = g; x.lineWidth = 7; roda(x, B, B, W - B * 2, H - B * 2, 21); x.stroke(); } // EX: o fio vira uma moldura de arco-íris
  // a faixa do nome
  const fb = 58, fy = H - 126, nome = (mut ? c.mNome : c.nome) + (ex ? ' EX' : ''), F = ter ? '700 {}px "UnifrakturCook"' : '400 {}px Caprasimo'; roda(x, 50, fy, W - 100, fb, 14); x.fillStyle = claro ? '#ffffffb0' : gh ? '#0d0b1cb8' : ter ? '#1a0508b8' : '#080e14a8'; x.fill(); x.lineWidth = 1.6; x.stroke();
  let s = ter ? 46 : 36; do x.font = F.replace('{}', s--); while (x.measureText(nome).width > W - 140); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = claro ? (ter ? '#7a1f1a' : '#463c6e') : ter ? '#ffc2b4' : gh ? '#e6dcff' : '#fbe7b2'; x.fillText(nome, W / 2, fy + fb / 2 + 2); if (ed) carimbo(x, 78, 80, 1.05); x.restore(); return cv;
}
