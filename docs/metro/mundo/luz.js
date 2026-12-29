// Luz do dia: sala do colecionador em volta da maquete (fundo e reflexos), sol, céu e grau de cor por hora.
import * as THREE from 'three';
import { lin, mix, lim, suave } from './util.js';
import { U } from './materiais.js';
// h: hora; az/el: posição do sol em graus; jan: cor da janela da sala; amb: teto e chão; lamp: luminárias
const H = [
  { h: 0, az: -52, el: 38, sol: '#FFE2B8', fs: 3.5, ceu: '#BFD9F2', chao: '#8A6C86', fc: .56, jan: '#E8F2FF', fj: 5.2, topo: '#8FA9BF', meio: '#C9B79C', base: '#3A2A1E', lamp: .25, ex: .70, noite: 0, gs: [.012, .004, .030], gl: [.012, .004, -.012], bl: .07, env: .62 },
  { h: .36, az: -28, el: 52, sol: '#FFF0D6', fs: 3.7, ceu: '#C4DDF5', chao: '#8A6C86', fc: .58, jan: '#F4F8FF', fj: 5.6, topo: '#93B0C8', meio: '#CDBDA3', base: '#3A2A1E', lamp: .2, ex: .65, noite: 0, gs: [.010, .004, .030], gl: [.010, .004, -.010], bl: .07, env: .62 },
  { h: .6, az: 58, el: 24, sol: '#FFC98C', fs: 3.9, ceu: '#C9BFD6', chao: '#8A5F7C', fc: .56, jan: '#FFDDB6', fj: 5.0, topo: '#93A0C0', meio: '#D6AE88', base: '#38241A', lamp: .7, ex: .73, noite: .08, gs: [.014, .002, .030], gl: [.014, .005, -.010], bl: .09, env: .6 },
  { h: .8, az: 72, el: 15, sol: '#FFB184', fs: 1.7, ceu: '#8C94CE', chao: '#4A3A44', fc: .62, jan: '#C9A0B4', fj: 2.6, topo: '#3E4680', meio: '#7C5E7C', base: '#1C1626', lamp: 1.6, ex: 1.02, noite: .62, gs: [.002, .002, .022], gl: [.010, .002, .0], bl: .15, env: .55 },
  { h: 1, az: -40, el: 50, sol: '#A9B8F2', fs: 1.0, ceu: '#565A92', chao: '#5C3B28', fc: .62, jan: '#7E90C8', fj: 2.6, topo: '#1E2140', meio: '#3A2C40', base: '#1C110C', lamp: 5.2, ex: 1.22, noite: 1, gs: [.006, .003, .012], gl: [.016, .005, -.008], bl: .18, env: .55 },
];
const cores = ['sol', 'ceu', 'chao', 'jan', 'topo', 'meio', 'base']; for (const k of H) for (const c of cores) k[c] = lin(k[c]);
export function criaLuz(rend, cena) {
  const sol = new THREE.DirectionalLight(0xffffff, 3), hemi = new THREE.HemisphereLight(0xffffff, 0x886644, .5); cena.add(sol, sol.target, hemi); sol.layers.enable(1); hemi.layers.enable(1); // o reflexo do mar usa a camada 1: mesma luz, mesmos programas
  /* preenchimento do lado de quem joga: clareia as frentes que o sol de trás deixa na sombra */ const cheia = new THREE.DirectionalLight(0xffffff, 1); cheia.position.set(4, 13, 24); cheia.layers.enable(1); cena.add(cheia, cheia.target);
  sol.castShadow = true; const sc = sol.shadow.camera; sc.left = -12.5; sc.right = 12.5; sc.top = 11.5; sc.bottom = -11.5; sc.near = 8; sc.far = 62; sol.shadow.bias = -.0004; sol.shadow.normalBias = .018; sol.shadow.radius = 2.2; sol.shadow.mapSize.set(4096, 4096);
  const u = { topo: { value: new THREE.Color() }, meio: { value: new THREE.Color() }, base: { value: new THREE.Color() }, jan: { value: new THREE.Color() }, fj: { value: 1 }, lamp: { value: 1 }, ang: { value: 0 }, fundo: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, toneMapped: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 vD;uniform vec3 topo,meio,base,jan;uniform float fj,lamp,ang,fundo;
float cx(vec2 p,vec2 c,vec2 t,float s){vec2 d=abs(p-c)-t;return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y));}
void main(){vec3 d=normalize(vD);float a=atan(d.x,d.z),e=asin(clamp(d.y,-1.,1.));float r=a-ang;r=mod(r+3.14159,6.28318)-3.14159;float s=mix(.03,.10,fundo);
vec3 c=mix(meio,topo,smoothstep(.0,1.1,e));c=mix(c,base,smoothstep(.12,-.35,e));
float j=0.;for(int i=-1;i<=1;i++){float q=float(i)*.62;j+=cx(vec2(r,e),vec2(q,.56),vec2(.24,.40),s);}c+=jan*j*fj*mix(1.,.16,fundo);
j=cx(vec2(r,e),vec2(-2.5,.5),vec2(.42,.22),s*1.5);c+=jan*j*fj*.22*mix(1.,.3,fundo);
float ld=smoothstep(.55,.95,d.y);c+=(topo*.9+jan*.12)*ld*mix(1.4,.2,fundo);
for(int i=0;i<5;i++){float q=1.3+float(i)*.74,h=.12+.1*sin(float(i)*2.3);float l=length(vec2((r-q+(r<0.?6.28318:0.))*cos(e),e-h));c+=vec3(1.,.62,.28)*lamp*(smoothstep(.10,.03,l)*mix(6.,1.1,fundo)+exp(-l*l*14.)*.16);}
// estante ao fundo, bem fora de foco
if(fundo>.5){float p=sin(a*9.)*.5+.5,z=sin(e*26.)*.5+.5;c*=mix(1.,.72+.28*p*z,smoothstep(.5,.1,abs(e-.1)));c*=.5;}
gl_FragColor=vec4(c,1.);}` });
  const geo = new THREE.SphereGeometry(80, 48, 32), fundo = new THREE.Mesh(geo, mat); fundo.renderOrder = -10; fundo.frustumCulled = false; cena.add(fundo); fundo.onBeforeRender = () => { u.fundo.value = 1 };
  const pm = new THREE.PMREMGenerator(rend), ce = new THREE.Scene(), eb = new THREE.Mesh(geo, mat); eb.onBeforeRender = () => { u.fundo.value = 0; mat.uniformsNeedUpdate = true }; ce.add(eb); let rt = null, hEnv = -9; const E = {};
  const api = {
    sol, hemi, estado: E, hora: 0, corSol: new THREE.Color(), dir: new THREE.Vector3(),
    env(forca) { if (!forca && Math.abs(hEnv - api.hora) < .025) return; hEnv = api.hora; const n = pm.fromScene(ce, .015, 1, 200); rt?.dispose(); rt = n; cena.environment = rt.texture },
    poe(h) {
      h = lim(h); api.hora = h; let i = 0; while (i < H.length - 2 && h > H[i + 1].h) i++; const a = H[i], b = H[i + 1], k = lim((h - a.h) / (b.h - a.h)); for (const n in a) E[n] = a[n].isColor ? (E[n] ||= new THREE.Color()).copy(a[n]).lerp(b[n], k) : Array.isArray(a[n]) ? a[n].map((v, j) => mix(v, b[n][j], k)) : mix(a[n], b[n], k);
      let fs = E.fs; if (i === 3) { fs *= Math.abs(k - .5) * 2; const q = k < .5 ? a : b; E.az = k < .5 ? mix(a.az, 84, k * 2) : mix(-20, b.az, k * 2 - 1); E.el = k < .5 ? mix(a.el, 9, k * 2) : mix(40, b.el, k * 2 - 1); E.sol.copy(q.sol) } // troca sol por lua no escuro
      const z = E.az * Math.PI / 180, e = E.el * Math.PI / 180; api.dir.set(Math.sin(z) * Math.cos(e), Math.sin(e), -Math.cos(z) * Math.cos(e) * .55 + .28).normalize(); sol.position.copy(api.dir).multiplyScalar(34); sol.color.copy(E.sol); sol.intensity = fs; hemi.color.copy(E.ceu); hemi.groundColor.copy(E.chao); hemi.intensity = E.fc; cheia.color.copy(E.sol).lerp(E.ceu, .45); cheia.intensity = E.fs * .27 * (1 - E.noite * .35);
      u.topo.value.copy(E.topo); u.meio.value.copy(E.meio); u.base.value.copy(E.base); u.jan.value.copy(E.jan); u.fj.value = E.fj; u.lamp.value = E.lamp; u.ang.value = Math.atan2(api.dir.x, api.dir.z); U.uNoite.value = E.noite; api.env();
    },
    grau(g) { g.ex.value = E.ex; g.gs.value.set(...E.gs); g.gl.value.set(...E.gl); g.k.value = E.bl },
    larga() { rt?.dispose(); pm.dispose(); geo.dispose(); mat.dispose(); sol.shadow.map?.dispose() },
  }; return api;
}
