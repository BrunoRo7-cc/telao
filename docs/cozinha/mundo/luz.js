// Luz por tema: sol com sombra nítida, céu e chão coloridos, enchimento do lado da câmera, reflexos, clarão de fogo e grau de cor.
import * as THREE from 'three';
import { lin, U } from './materiais.js';
const R = Math.PI / 180, dir = (az, el) => [Math.sin(az * R) * Math.cos(el * R), Math.sin(el * R), -Math.cos(az * R) * Math.cos(el * R)];
// valores de fábrica; o cenário pode trocar qualquer um pelo seu `luz`. az 0 = sol atrás da cozinha (norte), positivo = à direita
export const TEMA_LUZ = {
  feira: { sol: { cor: '#FFE9C2', forca: 3.5, dir: dir(-48, 50) }, ceu: '#BBD8F6', chao: '#A8707C', neblina: null, exposicao: 1, noite: 0, grau: { sombras: [.012, 0, .026], luzes: [.014, .006, -.012] } },
  rio: { sol: { cor: '#FFF0CF', forca: 3.4, dir: dir(42, 52) }, ceu: '#B4E0EE', chao: '#6E8A78', neblina: null, exposicao: 1, noite: 0, grau: { sombras: [-.004, .008, .024], luzes: [.012, .008, -.010] } },
  arraial: { sol: { cor: '#A9BCFF', forca: 1.5, dir: dir(-38, 54) }, ceu: '#6C78C8', chao: '#A8602F', neblina: null, exposicao: 1.22, noite: 1, grau: { sombras: [.006, .002, .024], luzes: [.022, .006, -.012] } },
  trem: { sol: { cor: '#FFD6A2', forca: 3.4, dir: dir(56, 40) }, ceu: '#C2CDEB', chao: '#8C6F6A', neblina: null, exposicao: 1.03, noite: .1, grau: { sombras: [.008, .002, .024], luzes: [.016, .004, -.010] } },
  carnaval: { sol: { cor: '#D6B4FF', forca: 1.9, dir: dir(34, 56) }, ceu: '#8A74DC', chao: '#C25A8C', neblina: null, exposicao: 1.15, noite: .9, grau: { sat: 1.05, sombras: [.012, -.002, .028], luzes: [.014, .002, .004] } },
  mata: { sol: { cor: '#BFE6FF', forca: 1.55, dir: dir(-34, 62) }, ceu: '#3F8FB4', chao: '#3C5A5A', neblina: null, exposicao: 1.12, noite: 1, grau: { sombras: [-.006, .010, .026], luzes: [.020, .010, -.012] } },
  circo: { sol: { cor: '#FFE7C4', forca: 2.3, dir: dir(24, 64) }, ceu: '#C08AB4', chao: '#8C4A5C', neblina: null, exposicao: .86, noite: .55, grau: { sat: 1.04, sombras: [.014, -.002, .020], luzes: [.014, .008, -.010] } },
  serra: { sol: { cor: '#A6C4FF', forca: 1.55, dir: dir(-42, 56) }, ceu: '#4F7BEA', chao: '#5F5F9C', neblina: null, exposicao: .96, noite: .92, grau: { sombras: [-.002, .004, .032], luzes: [.026, .010, -.018] } },
};
const LAMPIAO = lin('#ffb468'), cor = (v, d) => v == null ? lin(d) : v.isColor ? v.clone() : lin(v);
export function criaLuz(rend, cena) {
  const sol = new THREE.DirectionalLight(0xffffff, 3), hemi = new THREE.HemisphereLight(0xffffff, 0x886644, .6), cheia = new THREE.DirectionalLight(0xffffff, 1), fogo = new THREE.PointLight(0xff7a22, 0, 6.5, 1.6);
  cheia.position.set(3, 12, 20); sol.castShadow = true; sol.shadow.bias = -.0005; sol.shadow.normalBias = .022; sol.shadow.radius = 2.4; cena.add(sol, sol.target, hemi, cheia, cheia.target, fogo);
  const u = { topo: { value: new THREE.Color() }, meio: { value: new THREE.Color() }, base: { value: new THREE.Color() }, jan: { value: new THREE.Color() }, fj: { value: 1 }, ang: { value: 0 } };
  // reflexos: um estúdio com janelas largas, para esmalte, cobre e olhos terem um brilho bonito e sempre no mesmo lugar
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, toneMapped: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 vD;uniform vec3 topo,meio,base,jan;uniform float fj,ang;
float cx(vec2 p,vec2 c,vec2 t,float s){vec2 d=abs(p-c)-t;return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y));}
void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),e=asin(clamp(d.y,-1.,1.));float r=mod(a-ang+3.14159,6.28318)-3.14159;
vec3 c=mix(meio,topo,smoothstep(.0,1.1,e));c=mix(c,base,smoothstep(.12,-.35,e));
float j=cx(vec2(r,e),vec2(-.34,.80),vec2(.27,.34),.04)+cx(vec2(r,e),vec2(.34,.80),vec2(.27,.34),.04);c+=jan*j*fj;
j=cx(vec2(mod(a+6.28318,6.28318)-3.14159,e),vec2(0.,.62),vec2(1.0,.16),.09);c+=jan*j*fj*.30;c+=topo*smoothstep(.6,.95,d.y)*.8;gl_FragColor=vec4(c,1.);}` });
  const geo = new THREE.SphereGeometry(40, 40, 24), ce = new THREE.Scene(); ce.add(new THREE.Mesh(geo, mat)); let pm = new THREE.PMREMGenerator(rend), rt = null, E = null, W = 15, H = 9;
  const api = {
    sol, hemi, cheia, fogo, get E() { return E },
    env() { if (!E) return; const n = pm.fromScene(ce, .02, 1, 100); rt?.dispose(); rt = n; cena.environment = rt.texture; },
    // depois da queda da placa de vídeo tudo que estava só nela precisa nascer de novo
    renasce() { rt = null; pm = new THREE.PMREMGenerator(rend); api.env(); sol.shadow.map?.dispose(); sol.shadow.map = null; },
    // caixa da sombra justa na cozinha: nitidez vem daqui
    area(w, h) {
      W = w; H = h; const c = sol.shadow.camera, r = Math.hypot(W, H) / 2 + 1.6; c.near = 4; c.far = 60; const el = E ? Math.max(.35, Math.asin(E.dir[1])) : .8; c.left = -r; c.right = r; c.top = r * Math.sin(el) + 2.4; c.bottom = -r * Math.sin(el) - 1.4; c.updateProjectionMatrix();
    },
    sombra(n) { if (sol.shadow.mapSize.x !== n) { sol.shadow.mapSize.set(n, n); sol.shadow.map?.dispose(); sol.shadow.map = null; } },
    poe(tema, luz) {
      const d = TEMA_LUZ[tema] || TEMA_LUZ.feira, l = luz || {}, s = { ...d.sol, ...(l.sol || {}) }, g = { ...d.grau, ...(typeof l.grau === 'object' && l.grau || {}) }; let v = s.dir?.isVector3 ? s.dir.toArray() : s.dir.slice(); if (v[1] < 0) v = v.map(x => -x); const n = Math.hypot(...v); v = v.map(x => x / n); if (v[1] < .3) { v[1] = .3; const q = Math.hypot(...v); v = v.map(x => x / q); }
      E = { dir: v, sol: cor(s.cor, d.sol.cor), fs: s.forca ?? d.sol.forca, ceu: cor(l.ceu, d.ceu), chao: cor(l.chao, d.chao), ex: l.exposicao ?? d.exposicao, noite: l.noite ?? d.noite, grau: g };
      sol.position.set(...v).multiplyScalar(30); sol.color.copy(E.sol); hemi.color.copy(E.ceu); hemi.groundColor.copy(E.chao); cheia.color.copy(E.sol).lerp(E.ceu, .5).lerp(LAMPIAO, E.noite * .85); U.uNoite.value = E.noite; api.forca(1);
      u.topo.value.copy(E.ceu).multiplyScalar(.75 - .3 * E.noite); u.meio.value.copy(E.ceu).lerp(E.chao, .45).multiplyScalar(.62 - .25 * E.noite); u.base.value.copy(E.chao).multiplyScalar(.26); u.jan.value.copy(E.sol); u.fj.value = 4.6 - 3.5 * E.noite; u.ang.value = Math.atan2(v[0], -v[2]) * .55; api.area(W, H); api.env();
      const nb = l.neblina ?? d.neblina; cena.fog = nb ? new THREE.Fog(cor(nb.cor ?? nb, d.ceu), nb.perto ?? 24, nb.longe ?? 90) : null; if (cena.fog) cena.background = cena.fog.color.clone(); else cena.background = E.ceu.clone().multiplyScalar(.8);
    },
    // k: 1 normal, 0 túnel fechado
    forca(k) { if (!E) return; sol.intensity = E.fs * k; hemi.intensity = .50 * (.35 + .65 * k); cheia.intensity = (E.fs * .17 + .95 * E.noite) * (.3 + .7 * k); },
    grau(F, extra = 1) { const g = E.grau; F.ex.value = .60 * E.ex * extra; F.gs.value.set(...(g.sombras || [0, 0, 0])); F.gl.value.set(...(g.luzes || [0, 0, 0])); F.k.value = (.075 + .06 * E.noite) * (g.brilho ?? 1); F.sat.value = g.sat ?? 1; F.con.value = g.contraste ?? 1; F.vin.value = .26 * (g.vinheta ?? 1); },
    larga() { rt?.dispose(); pm.dispose(); geo.dispose(); mat.dispose(); sol.shadow.map?.dispose(); },
  }; return api;
}
