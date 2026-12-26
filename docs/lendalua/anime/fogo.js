// Fogo vivo: labaredas que nascem na superfície do personagem, sobem, se desfazem e ficam para trás quando ele anda.
// As partículas vivem no espaço do mundo; cada uma é uma língua de fogo desenhada por ruído, sem textura.
import * as THREE from 'three';
import { cor } from './material.js';

export const PALETAS = {
  brasa: ['#FFF0A8', '#FFB02E', '#FF5A12', '#A81408'],
  mula: ['#FFE48A', '#FF9A1E', '#F2440C', '#8C0E0A'],
  fatuo: ['#EFFFF4', '#7DF7D0', '#18BFAE', '#07586E'],
};
const VS = /* glsl */`
attribute vec4 lugar, forma; varying vec2 vQ; varying vec4 vF;
void main(){ vQ = position.xy; vF = forma;
  vec4 v = viewMatrix*vec4(lugar.xyz,1.); float i = forma.x, s = lugar.w;
  float c = cos(forma.z), e = sin(forma.z); vec2 q = position.xy*s*vec2(.62,1.); q.y += s*.35; q = mat2(c,e,-e,c)*q;
  if(forma.w > .5) q = position.xy*s;
  v.xy += q; v.z += forma.w > .5 ? 0. : s*.25; gl_Position = projectionMatrix*v; }`;
const FS = /* glsl */`
varying vec2 vQ; varying vec4 vF; uniform vec3 c[4]; uniform float t;
float h(vec2 p){ p = fract(p*vec2(.1031,.1130)); p += dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*1.7+p.y); }
float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float i = vF.x, sem = vF.y*41.;
  if(vF.w > .5){ float d = 1.-length(vQ); if(d <= 0.) discard; gl_FragColor = vec4(c[2]*d*d*vF.z,0.);
    #include <encodings_fragment>
    return; }
  vec2 p = vQ; float y = p.y*.5+.5;
  vec2 u = vec2(p.x*1.5+sem,p.y*1.15-t*2.3-i*1.6+sem*.7); float n = r(u*1.35)*.62+r(u*3.1+4.)*.38;
  p.x += (n-.5)*.9*y;                                     // a língua serpenteia mais na ponta
  float larg = mix(.80,.10,pow(y,.85))*smoothstep(0.,.22,y); // base cheia, ponta fina
  float d = 1.-abs(p.x)/max(larg,.03); float dens = d*1.15-(1.-n)*1.05*(.35+y)-i*i*.9+.30;
  float a = smoothstep(.0,.42,dens)*smoothstep(1.,.72,y)*smoothstep(0.,.10,i); if(a < .01) discard;
  float q = clamp(dens*1.05+.12-y*.42-i*.42,0.,1.);
  vec3 k = mix(c[3],c[2],smoothstep(.02,.26,q)); k = mix(k,c[1],smoothstep(.24,.55,q)); k = mix(k,c[0],smoothstep(.60,.98,q));
  gl_FragColor = vec4(k*a*.92,a*mix(.90,.62,q)); // miolo soma luz, beirada cobre: lê em fundo claro e em fundo escuro
  #include <encodings_fragment>
}`;

/** fontes: [{ malha, peso(v3 em repouso) -> 0..1 }]. n partículas, tam em metros, sobe em m/s, vida em s */
export function criaFogo({ malha, cores = 'brasa', n = 64, tam = .2, sobe = 1.1, vida = .62, filtro = null, halo = 0 }) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const T = n + (halo ? 1 : 0), L = new THREE.InstancedBufferAttribute(new Float32Array(T * 4), 4), F = new THREE.InstancedBufferAttribute(new Float32Array(T * 4), 4); L.setUsage(THREE.DynamicDrawUsage); F.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('lugar', L); g.setAttribute('forma', F); g.instanceCount = T;
  const u = { c: { value: (PALETAS[cores] || PALETAS.brasa).map(cor) }, t: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const obj = new THREE.Mesh(g, mat); obj.frustumCulled = false; obj.renderOrder = 2; obj.name = 'fogo'; obj.raycast = () => {};
  // pontos de nascimento: vértices espalhados da malha, preferindo os que o filtro aprova
  const p = malha.geometry.attributes.position, v = new THREE.Vector3(), bons = []; for (let i = 0; i < p.count; i++) if (!filtro || filtro(v.fromBufferAttribute(p, i))) bons.push(i);
  const P = Array.from({ length: n }, (_, k) => ({ x: 0, y: 0, z: 0, vx: 0, vz: 0, i: k / n, d: vida, e: 1, s: Math.random(), novo: true }));
  const cen = new THREE.Vector3(), ant = new THREE.Vector3(); let pronto = false, forca = 1;
  function nasce(q, escala) { const k = bons[Math.random() * bons.length | 0] || 0; malha.boneTransform(k, v.fromBufferAttribute(p, k)); v.applyMatrix4(malha.matrixWorld); q.x = v.x; q.y = v.y; q.z = v.z; q.vx = (Math.random() - .5) * .22 * escala; q.vz = (Math.random() - .5) * .22 * escala; q.d = vida * (.65 + Math.random() * .7); q.e = (.6 + Math.random() * .75) * escala; q.s = Math.random(); q.novo = false; }
  return {
    obj, centro: cen, set forca(f) { forca = f; },
    move(dt, tempo, escala, alvo) {
      u.t.value = tempo; let jy = 0, jx = 0, jz = 0; if (alvo) { if (pronto) { jx = alvo.x - ant.x; jy = alvo.y - ant.y; jz = alvo.z - ant.z; } cen.copy(alvo); if (!pronto || ant.distanceToSquared(cen) > 1.4 * escala * escala) { for (const q of P) { nasce(q, escala); q.y += q.i * q.d * sobe * escala * .7; } pronto = true; jx = jy = jz = 0; } ant.copy(cen); }
      const a = L.array, b = F.array;
      for (let k = 0; k < n; k++) { const q = P[k]; q.i += dt / q.d; if (q.i >= 1) { q.i -= Math.floor(q.i); nasce(q, escala); }
        const w = Math.sin(tempo * 7 + q.s * 40) * .16 * escala; q.x += (q.vx + w) * dt; q.z += q.vz * dt; q.y += sobe * escala * (.55 + q.i * .9) * dt; { const g = 1 - q.i * .45; q.y += jy * (jy > 0 ? 1 : .9) * g; q.x += jx * .72 * g; q.z += jz * .72 * g; }
        const o = k * 4, tm = tam * q.e * forca * (.55 + .75 * Math.sin(Math.min(1, q.i * 1.25) * 2.6)); a[o] = q.x; a[o + 1] = q.y; a[o + 2] = q.z; a[o + 3] = tm; b[o] = q.i; b[o + 1] = q.s; b[o + 2] = Math.sin(tempo * 5 + q.s * 30) * .20; b[o + 3] = 0; }
      if (halo) { const o = n * 4; a[o] = cen.x; a[o + 1] = cen.y; a[o + 2] = cen.z; a[o + 3] = tam * 5.2 * escala; b[o] = 0; b[o + 1] = 0; b[o + 2] = halo * forca * (.88 + .08 * Math.sin(tempo * 11) + .05 * Math.sin(tempo * 17.3)); b[o + 3] = 1; }
      L.needsUpdate = F.needsUpdate = true;
    },
    larga() { obj.removeFromParent(); g.dispose(); mat.dispose(); },
  };
}
