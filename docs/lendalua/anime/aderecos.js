// Peças que o próprio movimento traz: a vara de pescar (pesca) e o ar desenhado (sopra). Criadas só quando o movimento é tocado.
import * as THREE from 'three';
import { mergeBufferGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { materialAnime, materialContorno, normaisSoldadas, coresTraco, cor } from './material.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function tubo(pts, raio, n, lados, tinta) { // tubo com raio e cor ao longo do comprimento
  const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, n, 1, lados, false), p = g.attributes.position, o = new Float32Array(p.count * 3), q = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { const u = Math.floor(i / (lados + 1)) / n; c.getPointAt(u, q); const r = raio(u); p.setXYZ(i, q.x + (p.getX(i) - q.x) * r, q.y + (p.getY(i) - q.y) * r, q.z + (p.getZ(i) - q.z) * r); cor(tinta(u)).toArray(o, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(o, 3)); return g;
}
const pinta = (g, c) => { const n = g.attributes.position.count, o = new Float32Array(n * 3), k = cor(c); for (let i = 0; i < n; i++) k.toArray(o, i * 3); g.setAttribute('color', new THREE.BufferAttribute(o, 3)); return g; };
function comTraco(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = true; const t = g.clone(); t.setAttribute('normalC', new THREE.BufferAttribute(normaisSoldadas(g), 3)); t.setAttribute('corT', new THREE.BufferAttribute(coresTraco(g, m, '#1A1030'), 4, true)); const q = new THREE.Mesh(t, materialContorno({ espessura: 3 })); q.userData.traco = true; o.add(q); return o; }

/** Vara de taquara com carretel. Punho na origem, ponta para +Y; o fio pende sempre na vertical. */
export function criaVara(alt) {
  const L = alt * .98, g = new THREE.Group(), m = materialAnime({ tipo: 'madeira', cor: '#ffffff', vertexColors: true }); g.name = 'vara';
  const no = u => (u * 6.2 % 1) < .13 ? '#6E4A2A' : u < .2 ? '#B5533C' : '#DDB75E';
  const cana = tubo([V(0, -.16 * L, 0), V(0, .2 * L, 0), V(0, .6 * L, .02 * L), V(0, .93 * L, .12 * L)], u => .026 * (1 - u * .72) + ((u * 6.2 % 1) < .13 ? .004 : 0), 38, 6, no);
  const carr = pinta(new THREE.CylinderGeometry(.085, .085, .07, 12), '#C9583C'); carr.rotateZ(Math.PI / 2); carr.translate(0, .02 * L, .10);
  const aba = pinta(new THREE.CylinderGeometry(.11, .11, .018, 12), '#F2D58A'); aba.rotateZ(Math.PI / 2); const aba2 = aba.clone(); aba.translate(-.045, .02 * L, .10); aba2.translate(.045, .02 * L, .10);
  const corpo = mergeBufferGeometries([cana, carr, aba, aba2].map(x => { x.deleteAttribute('uv'); return x; })); g.add(comTraco(corpo, m));
  const cabo = pinta(new THREE.CylinderGeometry(.016, .016, .13, 6), '#3B2A3E'); cabo.translate(0, .06, 0); const pega = pinta(new THREE.SphereGeometry(.032, 8, 6), '#F2D58A'); pega.translate(-.03, .13, 0);
  const mani = comTraco(mergeBufferGeometries([cabo, pega].map(x => { x.deleteAttribute('uv'); return x; })), m); mani.position.set(-.07, .02 * L, .10); g.add(mani);
  const ponta = new THREE.Object3D(); ponta.name = 'vara_ponta'; ponta.position.set(0, .93 * L, .12 * L); g.add(ponta);
  const fio = pinta(new THREE.CylinderGeometry(.007, .007, L * .62, 4), '#F4FFF2'); fio.translate(0, -L * .31, 0); const boia = pinta(new THREE.SphereGeometry(.05, 10, 8), '#E8432F'); boia.translate(0, -L * .62, 0); const topo = pinta(new THREE.SphereGeometry(.042, 10, 8), '#FFF4D8'); topo.translate(0, -L * .62 + .028, 0);
  const linha = new THREE.Mesh(mergeBufferGeometries([fio, boia, topo].map(x => { x.deleteAttribute('uv'); return x; })), m); ponta.add(linha);
  const eu = new THREE.Euler(), qe = new THREE.Quaternion();
  return { obj: g, ponta, move(fase, t) { mani.rotation.x = fase * 6.2832; linha.quaternion.copy(g.quaternion).invert().multiply(qe.setFromEuler(eu.set(Math.sin(t * 2.3) * .10, 0, Math.sin(t * 1.7) * .12))); }, larga() { g.removeFromParent(); g.traverse(o => o.geometry && o.geometry.dispose()); m.dispose(); } };
}

/** Sopro: línguas de ar que saem da boca em leque e se enrolam na ponta, em movimento contínuo. */
export function criaAr(alt) {
  const E = alt / 1.5, partes = [], N = 7;
  for (let k = 0; k < N; k++) {
    const a = k / N * 6.2832 + .5, ab = k === N - 1 ? 0 : .13 + (k % 3) * .06, l = .62 + (k * 37 % 5) * .10, dx = Math.cos(a), dy = Math.sin(a) * .8, pts = [];
    for (let i = 0; i <= 7; i++) { const u = i / 7; pts.push(V(dx * (.03 + ab * u * 1.5) + Math.sin(u * 7 + k) * .055 * u, dy * (.03 + ab * u * 1.5) + Math.cos(u * 6 + k) * .055 * u, .06 + u * l)); }
    const f = pts[7], R = .11 + (k % 2) * .04; for (let i = 1; i <= 9; i++) { const b = i / 9 * 5.4, r = R * (1 - i / 9 * .72); pts.push(V(f.x + dx * (R - Math.cos(b) * r), f.y + dy * (R - Math.cos(b) * r), f.z + Math.sin(b) * r)); } // caracol
    const g = tubo(pts, u => .021 * Math.pow(Math.sin(Math.PI * Math.min(1, u * .94 + .05)), .7), 44, 5, u => u > .62 ? '#BFF3EC' : '#F6FFFB'), n = g.attributes.position.count, at = new Float32Array(n * 2); for (let i = 0; i < n; i++) { at[i * 2] = Math.floor(i / 6) / 44; at[i * 2 + 1] = (k * 3 % N) / N; } g.setAttribute('aS', new THREE.BufferAttribute(at, 2)); g.deleteAttribute('uv'); partes.push(g);
  }
  const g = mergeBufferGeometries(partes); g.scale(E, E, E); partes.forEach(x => x.dispose()); const u = { f: { value: 0 }, dentro: { value: 0 } };
  const mat = (casca) => new THREE.ShaderMaterial({ uniforms: u, side: casca ? THREE.BackSide : THREE.FrontSide, vertexColors: true, defines: { RAIO: (.021 * E).toFixed(5), ...(casca ? { CASCA: '' } : {}) },
    vertexShader: 'uniform float f; attribute vec2 aS; varying vec2 vS; varying vec3 vC; void main(){ vS=aS; vC=color; float d=f*1.9-aS.y*.35-aS.x, w=smoothstep(-.02,.16,d)*(1.-smoothstep(.18,.85,d)), u=clamp(aS.x*.94+.05,0.,1.); vec3 p=position-normal*RAIO*pow(max(sin(3.14159*u),0.),.7)*(1.-w);\n#ifdef CASCA\np+=normal*.006*w;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: `uniform float f; varying vec2 vS; varying vec3 vC; void main(){ float c=f*1.9-vS.y*.35; if(vS.x>c||vS.x<c-.85) discard; vec3 k=vC;
      #ifdef CASCA
      k=vec3(.035,.13,.19);
      #endif
      gl_FragColor=vec4(k,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }` });
  const a = mat(false), b = mat(true), o = new THREE.Group(); o.name = 'ar'; for (const m of [a, b]) { const x = new THREE.Mesh(g, m); x.frustumCulled = false; if (m === b) x.userData.traco = true; o.add(x); } o.visible = false;
  return { obj: o, move(f) { o.visible = f > 0 && f < 1; u.f.value = f + .035; o.rotation.z = f * 1.4; }, larga() { o.removeFromParent(); g.dispose(); a.dispose(); b.dispose(); } };
}

/** Luzinhas vivas em volta de um ponto do personagem, num desenho só: 'vagalume' (seguem com atraso e deixam trilha), 'brasa' (sobem e apagam), 'gota' (giram em volta).
 *  Tudo é calculado na placa de vídeo; por quadro só mudam o tempo e quatro posições atrasadas da âncora. */
const TIPO = { vagalume: 0, brasa: 1, gota: 2 };
export function criaCentelhas({ tipo = 'vagalume', n = 14, cor: c = '#FFE27A', cor2 = '#B6F06A', tam = .05, raio = .3 } = {}) {
  const q = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(), S = new Float32Array(n * 4); let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.index = q.index; g.setAttribute('position', q.attributes.position); for (let i = 0; i < n * 4; i++) S[i] = R(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = n;
  const u = { t: { value: 0 }, A: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, c: { value: cor(c) }, d: { value: cor(cor2) }, f: { value: 1 }, k: { value: new THREE.Vector2(tam, raio) }, e: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, defines: { TIPO: TIPO[tipo] || 0 },
    vertexShader: `attribute vec4 aS; uniform float t,e; uniform vec3 A[4]; uniform vec2 k; varying vec2 p; varying float l,m;
      void main(){ p=position.xy; m=aS.w; float a=t*(.5+aS.x)*(aS.y>.5?1.:-1.)+aS.z*6.283; vec3 o; float z=1.;
      #if TIPO==0
        float i=aS.w*2.99; vec3 b=i<1.?mix(A[0],A[1],i):i<2.?mix(A[1],A[2],i-1.):mix(A[2],A[3],i-2.);
        o=b+k.y*e*(.55+aS.y*.9)*vec3(cos(a),.55*sin(a*1.3+aS.x*9.)+.15,sin(a*.9)); l=.25+.75*pow(.5+.5*sin(t*(1.6+aS.x*1.8)+aS.y*20.),2.); z=.75+.5*aS.x;
      #elif TIPO==1
        float v=fract(t*(.35+aS.x*.35)+aS.z); o=A[1]+k.y*e*vec3(cos(aS.y*6.283+v*2.),0.,sin(aS.y*6.283+v*2.))*(.5+.8*aS.x)+vec3(.05*sin(t*3.+aS.x*20.),v*(.6+.7*aS.w),0.)*e; l=(1.-v)*smoothstep(0.,.12,v); z=1.-v*.6;
      #else
        o=A[0]+k.y*e*vec3(cos(a*2.),.4*sin(a*1.6+aS.y*6.),sin(a*2.)); l=.95; z=.6+.7*aS.x;
      #endif
        vec4 q=viewMatrix*vec4(o,1.); q.xy+=p*k.x*e*z; gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform vec3 c,d; uniform float f; varying vec2 p; varying float l,m; void main(){ float r=length(p); if(r>1.) discard; vec3 h=mix(c,d,step(.6,m)*.8);
      #if TIPO==2
        float a=smoothstep(.62,.55,r); vec3 q=mix(h,vec3(1.),smoothstep(.22,.16,length(p-vec2(-.18,.2)))); q*=mix(.55,1.,smoothstep(.55,.40,r)); a*=f; gl_FragColor=vec4(q,1.);
      #else
        float n=smoothstep(.22,.14,r), g=pow(1.-r,2.4)*.55; float a=(n+g)*l*f; vec3 q=mix(h,vec3(1.),n*.8); gl_FragColor=vec4(q,1.);
      #endif
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      #if TIPO==2
        gl_FragColor=vec4(gl_FragColor.rgb*a,a);
      #else
        gl_FragColor=vec4(gl_FragColor.rgb*a,n*l*f*.6);
      #endif
      }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 8; o.name = 'centelhas'; o.raycast = () => {}; const T = [.03, .16, .38, .75]; let novo = true;
  return { obj: o, move(p, t, dt, escala, forca) { const L = u.A.value; for (let i = 0; i < 4; i++) { if (novo || L[i].distanceToSquared(p) > 9) L[i].copy(p); else L[i].lerp(p, 1 - Math.exp(-dt / T[i])); } novo = false; u.t.value = t; u.e.value = escala; u.f.value = forca; o.visible = forca > .01; }, larga() { o.removeFromParent(); g.dispose(); m.dispose(); } };
}
