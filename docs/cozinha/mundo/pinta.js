// Texturas pintadas (rótulos, placas, balões). Em alguns computadores a placa de vídeo entrega estas texturas vazias e tudo que as usa fica preto
// (aconteceu no Metro Quadrado). Por isso: pintura na memória comum, tamanhos menores prontos, e o jogo confere se a textura chegou de verdade.
import * as THREE from 'three';
export function folha(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d', { willReadFrequently: true })]; }
const seca = () => { }, linear = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, LIN = Float32Array.from({ length: 256 }, (_, i) => linear(i));
async function menores(cv, pausa) { const l = [cv]; let c = cv; while (c.width > 1 || c.height > 1) { const [n, g] = folha(Math.max(1, c.width >> 1), Math.max(1, c.height >> 1)); g.imageSmoothingQuality = 'medium'; g.drawImage(c, 0, 0, n.width, n.height); l.push(c = n); if (c.width > 200) await pausa(); } return l; }
// bytes na ordem que a placa espera (de baixo para cima); em `reto`, já em luz linear
function dados(cv, reto) { const w = cv.width, h = cv.height, a = cv.getContext('2d').getImageData(0, 0, w, h).data, d = new Uint8Array(a.length), L = w * 4; for (let y = 0; y < h; y++) d.set(a.subarray(y * L, y * L + L), (h - 1 - y) * L); if (reto) for (let i = 0; i < d.length; i++) if ((i & 3) !== 3) d[i] = LIN[d[i]] * 255 + .5; return { data: d, width: w, height: h }; }
const FEITAS = new WeakMap(); let PV = null;
async function sobe(t, f, pausa) {
  t.dispose(); t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (f.modo) { const l = []; for (const c of f.niveis) { l.push(dados(c, f.modo > 1 && f.srgb)); if (c.width > 200) await pausa(); } t.isDataTexture = true; t.flipY = false; if (f.modo > 1) t.encoding = THREE.LinearEncoding; t.image = l[0]; t.mipmaps = l; } else { t.image = f.niveis[0]; t.mipmaps = f.niveis; }
  t.needsUpdate = true;
}
// desenha a folha inteira e o pedaço mais claro de perto e compara a luz com a da pintura
function chegou(rend, t, f) {
  if (rend.getContext().isContextLost()) return true; const X = 64, Y = 48;
  if (!PV) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.ShaderMaterial({ uniforms: { m: { value: null }, r: { value: new THREE.Vector4() } }, vertexShader: 'varying vec2 v;uniform vec4 r;void main(){v=(position.xy*.5+.5)*r.zw+r.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 v;void main(){vec4 c=texture2D(m,v);gl_FragColor=vec4(c.rgb*c.a,1.);}', depthTest: false, depthWrite: false, toneMapped: false }), o = new THREE.Mesh(g, m), c = new THREE.Scene(); o.frustumCulled = false; c.add(o); PV = { c, m, cam: new THREE.Camera(), a: new THREE.WebGLRenderTarget(X, Y, { depthBuffer: false }), b: new Uint8Array(X * Y * 4) }; }
  const luz = (cv, x, y, w, h) => { const a = cv.getContext('2d').getImageData(x, y, w, h).data; let s = 0; for (let i = 0; i < a.length; i += 4) s += (LIN[a[i]] + LIN[a[i + 1]] + LIN[a[i + 2]]) * a[i + 3] / 255; return s / (a.length / 4); };
  const c0 = f.niveis[0], pq = f.niveis.find(c => c.width <= 64) || c0; let mx = -1, bx = 0, by = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const w = Math.max(1, pq.width >> 2), h = Math.max(1, pq.height >> 2), v = luz(pq, i * w, j * h, w, h); if (v > mx) { mx = v; bx = i; by = j; } }
  const W = c0.width, H = c0.height, w = Math.min(64, W >> 2) || 1, h = Math.min(48, H >> 2) || 1, x = (bx + .5) * W / 4 - w / 2 | 0, y = (by + .5) * H / 4 - h / 2 | 0, am = rend.shadowMap.autoUpdate, an = rend.shadowMap.needsUpdate, antes = rend.getRenderTarget(); rend.shadowMap.autoUpdate = rend.shadowMap.needsUpdate = false; let ok = true; PV.m.uniforms.m.value = t;
  for (const [r, espera] of [[[0, 0, 1, 1], luz(pq, 0, 0, pq.width, pq.height)], [[x / W, 1 - (y + h) / H, w / W, h / H], luz(c0, x, y, w, h)]]) { PV.m.uniforms.r.value.set(...r); rend.setRenderTarget(PV.a); rend.render(PV.c, PV.cam); rend.readRenderTargetPixels(PV.a, 0, 0, X, Y, PV.b); let s = 0; for (let i = 0; i < PV.b.length; i += 4) s += PV.b[i] + PV.b[i + 1] + PV.b[i + 2]; s /= 255 * X * Y; if (espera > .02 && s < espera * .35) ok = false; }
  rend.setRenderTarget(antes); rend.shadowMap.autoUpdate = am; rend.shadowMap.needsUpdate = an; return ok;
}
// Recebe uma CanvasTexture pronta e a refaz do jeito seguro, sem trocar o objeto. Chamar de novo (volta da placa) só confere.
export async function protege(rend, t, pausa = seca) {
  if (!t) return 0; let f = FEITAS.get(t);
  if (!f) { const o = t.image; if (!o?.getContext) return 0; const [cv, g] = folha(o.width, o.height); g.drawImage(o, 0, 0); await pausa(); f = { modo: 0, srgb: t.encoding === THREE.sRGBEncoding, niveis: await menores(cv, pausa) }; FEITAS.set(t, f); await sobe(t, f, pausa); await pausa(); }
  while (!chegou(rend, t, f) && f.modo < 2) { f.modo++; console.warn('mundo: uma textura pintada chegou vazia, refazendo do jeito ' + f.modo); await sobe(t, f, pausa); await pausa(); } return f.modo;
}
export const _prova = { chegou, FEITAS };
