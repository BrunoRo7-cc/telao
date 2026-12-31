// Ferramentas do 3D: texturas pintadas que não dependem do caminho que falhou em alguns computadores, e a Massa, que junta peças numa malha só.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const lin = c => new THREE.Color(c).convertSRGBToLinear(); // cores escritas em hexadecimal, já para a conta de luz
THREE.ColorManagement.legacyMode = true;
export function folha(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }
// textura a partir de um canvas: os pontos vão direto da memória comum (ver pinta.js do Metro Quadrado: o canvas chegava vazio em algumas placas)
export function pintada(cv, { rep = false, aniso = 8, mips = true, srgb = true } = {}) {
  const t = new THREE.DataTexture(null, 1, 1, THREE.RGBAFormat); t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding; t.magFilter = THREE.LinearFilter; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = mips; t.anisotropy = aniso; t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.refaz = c => { const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, d = new Uint8Array(s.length), L = w * 4; for (let y = 0; y < h; y++) d.set(s.subarray(y * L, y * L + L), (h - 1 - y) * L); if (t.image.width !== w || t.image.height !== h) t.dispose(); t.image = { data: d, width: w, height: h }; t.needsUpdate = true; return t; }; return t.refaz(cv);
}
const cacheCaixa = new Map(), arred = (x, y, z, r) => { const k = [x, y, z, r].map(v => v.toFixed(3)).join(); if (!cacheCaixa.has(k)) { const g = r > 0 ? new RoundedBoxGeometry(x, y, z, 2, Math.min(r, x / 2.01, y / 2.01, z / 2.01)) : new THREE.BoxGeometry(x, y, z).toNonIndexed(); cacheCaixa.set(k, g); } return cacheCaixa.get(k); };
// Massa: tipo 0 liso, 1 madeira, 2 palha, 3 metal, 4 brilho próprio, 5 folha
export class Massa {
  constructor() { this.p = []; this.n = []; this.c = []; this.l = []; this.k = []; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); }
  geo(g, cor, tipo = 0, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1], rug = .6) {
    const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, N = q.attributes.normal, c = cor.isColor ? cor : lin(cor), v = new THREE.Vector3(), m = this.M.compose(new THREE.Vector3(...pos), this.Q.setFromEuler(this.E.set(...rot)), new THREE.Vector3(...esc)), nm = new THREE.Matrix3().getNormalMatrix(m), o = Math.random() * 50; g.computeBoundingBox(); const b = g.boundingBox.getSize(new THREE.Vector3()), ax = b.x >= b.y && b.x >= b.z ? 0 : b.y >= b.z ? 1 : 2;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const a = [v.x * esc[0], v.y * esc[1], v.z * esc[2]], t = a[ax]; a[ax] = a[0]; this.l.push(t + o, a[1] + o, a[2] + (ax === 2 ? a[0] : 0)); v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); this.k.push(tipo, rug); } return this;
  }
  cx(x, y, z, sx, sy, sz, cor, tipo = 0, o = {}) { return this.geo(arred(sx, sy, sz, o.r ?? .012), cor, tipo, [x, y, z], o.rot, undefined, o.rug ?? (tipo === 1 ? .55 : .6)); }
  cil(x, y, z, r1, r2, h, cor, tipo = 0, o = {}) { return this.geo(new THREE.CylinderGeometry(r1, r2, h, o.n || 24, 1, !!o.aberto), cor, tipo, [x, y, z], o.rot, undefined, o.rug ?? .5); }
  bola(x, y, z, r, cor, tipo = 0, o = {}) { return this.geo(new THREE.SphereGeometry(r, o.n || 20, 14), cor, tipo, [x, y, z], o.rot, o.esc, o.rug ?? .4); }
  fim() { const g = new THREE.BufferGeometry(), f = (n, a, q) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, q)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aL', this.l, 3); f('aK', this.k, 2); g.computeBoundingSphere(); return g; }
}
const RUIDO = `float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float rn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function materialMassa(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .8, ...o }); m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 aL;attribute vec2 aK;varying vec3 vL;varying vec2 vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=aL;vK=aK;');
    s.fragmentShader = 'varying vec3 vL;varying vec2 vK;\n' + RUIDO + '\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float kt=floor(vK.x+.5);if(kt==1.){float g=rn(vec3(vL.x*2.2,vL.yz*34.))*.6+rn(vec3(vL.x*5.,vL.yz*90.))*.4;float a=rn(vec3(vL.x*.9,vL.yz*7.));diffuseColor.rgb*=.62+.5*g+.28*a;}
else if(kt==2.){float w=sin(vL.x*190.)*sin(vL.y*150.);diffuseColor.rgb*=.8+.25*w+.2*rn(vL*30.);}else if(kt==5.){diffuseColor.rgb*=.7+.6*rn(vL*vec3(9.,30.,9.));}else diffuseColor.rgb*=.95+.1*rn(vL*13.);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vK.y*(vK.x>.5&&vK.x<1.5?.85+.4*rn(vec3(vL.x*4.,vL.yz*60.)):1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(vK.x>2.5&&vK.x<3.5)?1.:0.;').replace('#include <emissivemap_fragment>', 'if(vK.x>3.5&&vK.x<4.5)totalEmissiveRadiance+=vColor*3.;');
  }; m.customProgramCacheKey = () => 'massa' + (o.side || 0); return m;
}
