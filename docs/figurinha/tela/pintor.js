// Pinta cartas fora da linha principal, para o álbum cheio não travar o jogo. Recebe {n, id, v, w, base, css} e devolve {n, b} (imagem pronta) ou {n, erro}.
import { frente, LARG, ALT } from './carta.js';
import { CARTA, partes } from '../regras/dados.js';
self.document = { createElement: () => new OffscreenCanvas(1, 1), fonts: self.fonts };
let fontes = null;
const carregaFontes = css => fontes ??= (async () => {
  const t = await (await fetch(css)).text(), fs = [];
  for (const [, b] of t.matchAll(/@font-face\s*{([^}]*)}/g)) { const p = k => b.match(new RegExp('(?:^|[;\\s])' + k + '\\s*:\\s*([^;]+)'))?.[1].trim(), f = new FontFace(p('font-family').replace(/['"]/g, ''), p('src'), { style: p('font-style') || 'normal', weight: p('font-weight') || '400', unicodeRange: p('unicode-range') || 'U+0-10FFFF' }); self.fonts.add(f); fs.push(f); }
  await Promise.all(['400 40px "Lilita One"', '400 40px Caprasimo', '700 40px "UnifrakturCook"', '500 22px "Alegreya Sans"', '800 22px "Alegreya Sans"', 'italic 500 22px "Alegreya Sans"'].map(f => self.fonts.load(f, 'Ãção')));
})();
const le = async u => { const r = await fetch(u); if (!r.ok) throw new Error('imagem ' + u); return createImageBitmap(await r.blob()); };
let fila = Promise.resolve();
onmessage = ({ data: d }) => { fila = fila.then(async () => {
  try {
    await carregaFontes(d.css); const mut = !!(d.v & 1), p = partes(d.v), u = d.base + d.id + (mut ? '-m' : ''), [im, prof, traco] = await Promise.all([le(u + '.webp'), ...(p.foil ? [le(u + '-z.webp').catch(() => null), le(u + '-t.webp').catch(() => null)] : [])]);
    let c = frente(new OffscreenCanvas(1, 1), CARTA[d.id], im, { mut, ...p, prof, traco }); for (const i of [im, prof, traco]) i?.close();
    if (d.w < LARG) { const m = new OffscreenCanvas(d.w, Math.round(d.w * ALT / LARG)), x = m.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, m.width, m.height); c = m; }
    postMessage({ n: d.n, b: await c.convertToBlob({ type: 'image/webp', quality: .9 }) });
  } catch (e) { postMessage({ n: d.n, erro: String(e?.message || e) }); }
}); };
