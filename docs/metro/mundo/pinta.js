// Texturas pintadas com letras (placas, faixas e marcas de dono).
// Em alguns computadores a placa de vídeo entregava estas texturas vazias, e as placas ficavam pretas. Por isso: a pintura é feita na
// memória comum, os tamanhos menores vêm prontos, a cor é convertida no desenho, e o jogo confere se a textura chegou de verdade.
import * as THREE from 'three';
export function folha(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d', { willReadFrequently: true })] }
const menores = cv => { const l = [cv]; let c = cv; while (c.width > 1 || c.height > 1) { const [n, g] = folha(Math.max(1, c.width >> 1), Math.max(1, c.height >> 1)); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n.width, n.height); l.push(c = n) } return l };
const dados = cv => ({ data: new Uint8Array(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.buffer), width: cv.width, height: cv.height });
export const LINEAR = 'vec4 daTela(vec4 c){return vec4(mix(pow(c.rgb*.9478672986+.0521327014,vec3(2.4)),c.rgb*.0773993808,vec3(lessThanEqual(c.rgb,vec3(.04045)))),c.a);}\n';
// material comum do three lendo a textura pintada
export function lePintada(mat) { mat.onBeforeCompile = s => { s.fragmentShader = LINEAR + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor*=daTela(texture2D(map,vUv));').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=daTela(texture2D(emissiveMap,vUv)).rgb;') }; mat.customProgramCacheKey = () => 'pintada'; return mat }
export class Pintada {
  constructor(rend, pinta, aniso = 8) { this.rend = rend; this.pinta = pinta; this.modo = 0; const t = this.tex = new THREE.Texture(); t.encoding = THREE.LinearEncoding; t.anisotropy = aniso; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; this.refaz() }
  refaz() {
    let cv = this.pinta(); const t = this.tex, max = this.rend.capabilities.maxTextureSize; t.dispose();
    for (let k = this.modo; k > 0 || cv.width > max; k--) { const [n, g] = folha(cv.width >> 1, cv.height >> 1); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, n.width, n.height); cv = n }
    const l = menores(cv); if (this.modo) { const d = l.map(dados); t.isDataTexture = true; t.image = d[0]; t.mipmaps = d; for (const m of d) for (let y = 0, L = m.width * 4, a = m.data, b = new Uint8Array(L); y < m.height >> 1; y++) { const o = (m.height - 1 - y) * L, i = y * L; b.set(a.subarray(i, i + L)); a.copyWithin(i, o, o + L); a.set(b, o) } t.flipY = false } else { t.image = cv; t.mipmaps = l }
    t.needsUpdate = true
  }
  // desenha a folha inteira e um pedaço de perto num quadrinho à parte e olha se saiu tinta; se não, tenta do outro jeito
  confere() {
    const r = this.rend; if (r.getContext().isContextLost()) return true;
    if (!this.pv) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.ShaderMaterial({ uniforms: { m: { value: this.tex }, z: { value: 1 } }, vertexShader: 'varying vec2 v;uniform float z;void main(){v=(position.xy*.5+.5)*z+vec2(.04,.9)*(1.-z);gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 v;void main(){vec4 c=texture2D(m,v);gl_FragColor=vec4(c.rgb,1.);}', depthTest: false, depthWrite: false, toneMapped: false }), o = new THREE.Mesh(g, m); o.frustumCulled = false; const c = new THREE.Scene(); c.add(o); this.pv = { c, m, g, cam: new THREE.Camera(), a: new THREE.WebGLRenderTarget(48, 32, { depthBuffer: false }), b: new Uint8Array(48 * 32 * 4) } }
    const p = this.pv, antes = r.getRenderTarget(), am = r.shadowMap.autoUpdate, an = r.shadowMap.needsUpdate; let ok = true; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false;
    for (const z of [1, .02]) { p.m.uniforms.z.value = z; r.setRenderTarget(p.a); r.render(p.c, p.cam); r.readRenderTargetPixels(p.a, 0, 0, 48, 32, p.b); let n = 0; for (let i = 0; i < p.b.length; i += 4) if (p.b[i] + p.b[i + 1] + p.b[i + 2] > 24) n++; if (n < 48 * 32 * .3) ok = false }
    r.setRenderTarget(antes); r.shadowMap.autoUpdate = am; r.shadowMap.needsUpdate = an;
    if (!ok && this.modo < 2) { this.modo++; console.warn('mundo: a textura das placas chegou vazia, refazendo do jeito ' + this.modo); this.refaz(); return this.confere() } return ok
  }
  larga() { this.tex.dispose(); if (this.pv) { this.pv.g.dispose(); this.pv.m.dispose(); this.pv.a.dispose() } }
}
