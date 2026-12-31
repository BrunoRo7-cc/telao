// Um material para tudo (cor, aspereza, metal e efeito por vértice) e uma folha de pinturas (rótulos, placas, fachadas).
import * as THREE from 'three';
import { INGREDIENTES } from '../regras/dados.js';
export const U = { uT: { value: 0 }, uAtlas: { value: null } };
const RUIDO = `
float oh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float on(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(oh(i),oh(i+vec3(1,0,0)),f.x),mix(oh(i+vec3(0,1,0)),oh(i+vec3(1,1,0)),f.x),f.y),mix(mix(oh(i+vec3(0,0,1)),oh(i+vec3(1,0,1)),f.x),mix(oh(i+vec3(0,1,1)),oh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const FRAG = `
varying vec4 vM;varying vec3 vL;varying vec2 vU;uniform float uT;uniform sampler2D uAtlas;${RUIDO}
const mat3 oG=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
// cada efeito só escolhe ONDE ler o ruído; a leitura (a, b, d) é uma só para todos. Cópias de on() dentro dos ramos
// custavam mais de um segundo de compilação no Windows.
float oFx(int f,vec3 p,inout vec3 c,inout float r,inout float me){float h=0.;if(f>=8&&f!=11||f==0)p=oG*p;
 vec3 u=p*19.,v=p*31.,w=p*80.;
 if(f>=2&&f<=4){vec3 q=f==2?p:f==3?p.yxz:p.zyx;u=vec3(q.x*2.2,q.y*26.,q.z*26.);v=vec3(q.x*7.,q.y*90.,q.z*90.);w=q*vec3(1.2,7.,7.)+3.;}
 else if(f==1)u=p*9.+2.;
 else if(f==5){u=p*vec3(6.,2.5,6.);v=p*vec3(38.,7.,38.);w=vec3(p.y*2.2,p.x*26.,p.z*26.);}
 else if(f==8){u=p*9.+vec3(uT*.35,uT*.2,-uT*.25);v=p*21.-vec3(uT*.3,0.,uT*.4);}
 else if(f==13){u=p*11.+vec3(uT*.7,0.,uT*.4);v=p*17.-vec3(uT*.6,0.,-uT*.5);}
 else if(f==9){u=p*7.;v=p*60.;}
 else if(f==10){u=p*34.;v=p*95.;}
 else if(f==11)v=p*12.;
 else if(f==12){u=p*13.;v=p*30.;}
 else if(f==14){u=p*3.;v=p*46.;w=p*5.+7.;}
 float a=on(u),b=on(v),d=on(w);vec4 t=texture2D(uAtlas,vU);
 if(f==1){c=mix(c,t.rgb,t.a);c*=.93+.12*(a*.6+b*.4);}
 else if(f>=2&&f<=4){c*=.80+.22*a+.14*b+.12*d;h=(a*.6+b*.4)*.0022;}
 else if(f==5){float s=smoothstep(.70,.80,a*.62+b*.42);vec3 m=vec3(.40,.21,.095)*(.87+.24*d+.12*b);c*=.92+.13*b;c=mix(c,m,s*.8);r=mix(r,.85,s);h=(1.-s)*.0016+b*.0006;}
 else if(f==6){float l=vU.y-uT*vM.w,z=abs(vU.x)*1.1;float k=fract(l*2.+z);float seta=smoothstep(.0,.05,k)*smoothstep(.42,.37,k)*smoothstep(.36,.33,abs(vU.x));float g=smoothstep(.43,.5,abs(fract(l*10.)-.5));c=mix(c*(1.-.45*g),vec3(.93,.52,.045),seta);}
 else if(f==8){c*=.86+.26*a;h=a*.010+b*.004;}
 else if(f==13){float k=smoothstep(.50,.56,a*.5+b*.5)*smoothstep(.64,.58,a*.5+b*.5);c=mix(c,vec3(.80,.95,1.),k*.75);h=a*.006;}
 else if(f==9){c*=.84+.22*a+.12*b;h=b*.0015+a*.002;}
 else if(f==10){c*=.80+.22*a+.20*b;r=.95;h=a*.006+b*.004;}
 else if(f==11){float s=sin(p.x*330.)*sin((p.y+p.z)*330.);c*=.88+.10*s+.16*b;h=s*.0008;}
 else if(f==12){c*=mix(vec3(1.10,1.06,.94),vec3(.72,.50,.30),smoothstep(.45,.85,a*.6+b*.4));c*=.93+.14*d;h=a*.007+smoothstep(.40,.80,b)*.005;}
 else if(f==14){float l=smoothstep(.86,.93,d*.72+b*.3);c*=.95+.09*a;c=mix(c,vec3(.10,.075,.07),l*.85);r=mix(r,.8,l);}
 else{c*=.97+.06*a;r=clamp(r+(a-.5)*.06,.04,1.);}
 return h;}
`;
function veste(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aM;attribute vec3 aL;attribute vec4 aP;varying vec4 vM;varying vec3 vL;varying vec2 vU;uniform float uT;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vM=aM;vL=aL;vU=uv;
if(aP.w>=9.9){float k=floor(aP.w/10.+.001),f=aP.w-k*10.;
 if(k<1.5){float l=fract(uT*.55+f),s=sin(min(1.,l*1.15)*3.1416);transformed+=aP.xyz*s*(.55+l*.9)+vec3(sin(uT*1.7+f*19.)*.05*l,l*.42,cos(uT*1.3+f*23.)*.03*l);}
 else if(k<2.5){float l=fract(uT*1.35+f),s=smoothstep(0.,.72,l)*(1.-smoothstep(.90,.97,l));transformed+=aP.xyz*s+vec3(0.,s*.008,0.);}
 else{float h=max(0.,position.y-aP.y),n=sin(uT*17.+f*31.)*.5+sin(uT*29.+f*17.)*.3;transformed.y=aP.y+h*(1.+.24*n);transformed.x+=(sin(uT*13.+f*9.+h*20.))*h*.16;transformed.z+=(cos(uT*11.+f*13.+h*22.))*h*.16;}}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG).replace('#include <color_fragment>', `#include <color_fragment>
int oI=int(vM.z+.5);float oR=vM.x,oE=vM.y,oH;{oH=oFx(oI,vL,diffuseColor.rgb,oR,oE);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=oR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=oE;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float ox=dFdx(oH),oy=dFdy(oH);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float a=length(dx),b=length(dy),f=oH!=0.?1.-smoothstep(.004,.016,max(a,b)):0.,hx=clamp(ox,-a*.7,a*.7)*f,hy=clamp(oy,-b*.7,b*.7)*f;vec3 R1=cross(dy,normal),R2=cross(normal,dx);float d=dot(dx,R1)*faceDirection;if(f>0.&&abs(d)>1e-14)normal=normalize(abs(d)*normal-sign(d)*(hx*R1+hy*R2)*1.2);}`)
      .replace('#include <emissivemap_fragment>', `if(oI==7)totalEmissiveRadiance+=vColor.rgb*vM.w;
{float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*fr*.16*(1.-vM.y);}`);
  };
  m.customProgramCacheKey = () => 'cqq-objetos'; return m
}
export const MAT = veste(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: 0 }));
export const VIDRO = new THREE.MeshStandardMaterial({ color: '#dff4f6', roughness: .06, metalness: 0, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide });

// ---------- folha de pinturas ----------
const W = 2048, H = 1536, F = 8; export const REG = {}; let cv, g, px = 0, py = 0, lh = 0, tex = null;
const LETRA = '"Chango","Bowlby One","Arial Black",sans-serif';
function regiao(nome, w, h, pinta) {
  if (px + w + F * 2 > W) { px = 0; py += lh; lh = 0 } const x = px + F, y = py + F; px += w + F * 2; lh = Math.max(lh, h + F * 2); if (y + h + F > H) throw new Error('atlas cheio: ' + nome);
  g.save(); g.beginPath(); g.rect(x - F, y - F, w + F * 2, h + F * 2); g.clip(); g.translate(x, y); pinta(g, w, h); g.restore(); REG[nome] = { x: (x + 1) / W, y: 1 - (y + h - 1) / H, w: (w - 2) / W, h: (h - 2) / H }
}
const fundo = (c, w, h) => { g.fillStyle = c; g.fillRect(-F, -F, w + F * 2, h + F * 2) };
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r) };
// letreiro de feira: sombra dura, contorno e brilho na parte de cima da letra
function letra(t, x, y, w, h, c1, c2, sombra) {
  let s = h; g.font = `${s}px ${LETRA}`; const m = g.measureText(t).width; if (m > w) s *= w / m; g.font = `${s}px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; y += s * .05;
  g.fillStyle = sombra; for (let k = 1; k <= Math.max(2, s * .09); k++) g.fillText(t, x + k, y + k); g.strokeStyle = sombra; g.lineWidth = s * .16; g.strokeText(t, x, y); const G = g.createLinearGradient(0, y - s * .5, 0, y + s * .5); G.addColorStop(.1, c1); G.addColorStop(.52, c1); G.addColorStop(.56, c2); G.addColorStop(1, c2); g.fillStyle = G; g.fillText(t, x, y)
}
// filete de caminhão: arabesco simétrico
function filete(x, y, s, c, e = 1) { g.save(); g.translate(x, y); g.scale(s * e, s); g.strokeStyle = c; g.lineWidth = .13; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(.5, -.7, 1.3, -.5, 1.2, .05); g.bezierCurveTo(1.12, .42, .7, .35, .78, .05); g.stroke(); g.beginPath(); g.moveTo(.1, .12); g.bezierCurveTo(.6, .75, 1.5, .7, 1.95, .1); g.stroke(); g.fillStyle = c; for (const [a, b, r] of [[1.55, -.32, .13], [1.85, -.12, .1], [.78, .02, .12]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill() } g.restore() }
const flor = (x, y, r, c, m, n = 5) => { g.fillStyle = c; for (let k = 0; k < n; k++) { const a = k / n * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58, r * .5, r * .36, a, 0, 7); g.fill() } g.fillStyle = m; g.beginPath(); g.arc(x, y, r * .28, 0, 7); g.fill() };
export const ROTULO = { tomate: ['TOMATE', '#1f7a3d', '#ffe9b0'], couve: ['COUVE', '#f2b21c', '#fff6d8'], queijo: ['QUEIJO', '#1c6fb8', '#fff0b8'], goma: ['GOMA', '#d8402c', '#ffffff'], banana: ['BANANA', '#1b59a8', '#ffe14d'], acai: ['AÇAÍ', '#5b2a86', '#ffffff'], massa: ['MASSA', '#c9452e', '#ffe9b0'], carne: ['CARNE', '#a3231f', '#ffffff'], peixe: ['PEIXE', '#1577a8', '#ffffff'], mandioca: ['MANDIOCA', '#7a4a26', '#ffe9b0'], coco: ['COCO', '#1d8a6a', '#ffffff'], arroz: ['ARROZ', '#2166b0', '#ffffff'], feijao: ['FEIJÃO', '#d1382b', '#ffe9b0'], milho: ['MILHO', '#2a7d34', '#ffd83d'], amendoim: ['AMENDOIM', '#b5531c', '#ffe9b0'], polvilho: ['POLVILHO', '#1f5fae', '#ffffff'], chocolate: ['CHOCOLATE', '#5a2c17', '#ffd98a'], leite: ['LEITE', '#c9302c', '#ffffff'], abobora: ['ABÓBORA', '#2f6b34', '#ffe9b0'], castanha: ['CASTANHA', '#2a7a5a', '#ffe9b0'], cupuacu: ['CUPUAÇU', '#8a4a1c', '#fff0c0'], pipoca: ['PIPOCA', '#d22a26', '#ffffff'], maca: ['MAÇÃ', '#1f7a3d', '#ffffff'], acucar: ['AÇÚCAR', '#e0487e', '#ffffff'], churro: ['CHURROS', '#1f5fae', '#ffe9b0'], pinhao: ['PINHÃO', '#7a2c14', '#ffe3a8'], fuba: ['FUBÁ', '#c9561a', '#fff0a8'], farinha: ['FARINHA', '#3f7a2c', '#ffffff'] };
export const TEMA = { // cores de cada cozinha: corpo, segundo tom, filete, tampo, beira do tampo, metal, toldo
  feira: { a: '#1f9e96', b: '#f4b52a', c: '#fff1cf', topo: '#c4874a', beira: '#d9482f', toldo: ['#e23d2b', '#fff4dc'], placa: ['#1f5fae', '#ffd83d', '#ffffff'] },
  rio: { a: '#f3ead6', b: '#1e6bb5', c: '#d9402e', topo: '#a9683a', beira: '#1e6bb5', toldo: ['#1e6bb5', '#fff7e6'], placa: ['#c9372b', '#ffffff', '#ffe28a'] },
  arraial: { a: '#a9582a', b: '#d42f54', c: '#ffd34d', topo: '#b8783c', beira: '#7a3a1c', toldo: ['#d42f54', '#ffd34d'], placa: ['#7a2f86', '#ffd34d', '#ffffff'] },
  trem: { a: '#1f6b4c', b: '#c69a3c', c: '#f6e3b4', topo: '#9c6236', beira: '#8c2f22', toldo: ['#1f6b4c', '#f6e3b4'], placa: ['#7d2119', '#f6d27a', '#fff3d0'] },
  carnaval: { a: '#7a2fb0', b: '#ff4fa0', c: '#ffcf3a', topo: '#bd7c45', beira: '#ffb51f', toldo: ['#ff3f95', '#ffd83d'], placa: ['#0f8f8a', '#ffe14d', '#ffffff'] },
  mata: { a: '#5b3d2b', b: '#d9382c', c: '#ffe9b8', topo: '#a56d3e', beira: '#2f7d4a', toldo: ['#2f8a50', '#f6e7b0'], placa: ['#3a2a6e', '#a8f5c4', '#ffffff'] },
  circo: { a: '#d92f2a', b: '#ffc42a', c: '#fff4dc', topo: '#c58647', beira: '#1f4fa8', toldo: ['#1f4fa8', '#ffd23a'], placa: ['#1f4fa8', '#ffd83d', '#ffffff'] },
  serra: { a: '#efe3cb', b: '#2f6da3', c: '#c8372c', topo: '#96633c', beira: '#6b3a22', toldo: ['#2f6da3', '#f5f7fa'], placa: ['#7a2f22', '#ffe7b0', '#ffffff'] },
};
const ESCUROS = new Set(['feijao', 'acai', 'coco', 'chocolate', 'mandioca', 'carne', 'castanha', 'pinhao', 'maca']);
const FACH = {
  feira(w, h, T) { fundo(T.a, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,30,40,.07)'; g.fillRect(k * w / 4, -9, w / 4, h + 18); g.fillStyle = 'rgba(0,30,35,.5)'; g.fillRect(k * w / 4 - 1.5, -9, 3, h + 18) } g.fillStyle = T.b; g.fillRect(-9, h * .80, w + 18, 9); g.fillStyle = T.c; g.fillRect(-9, h * .87, w + 18, 4); filete(w / 2 + 6, h * .42, 40, T.c); filete(w / 2 - 6, h * .42, 40, T.c, -1); flor(w / 2, h * .42, 22, '#e2442f', T.b, 6) },
  rio(w, h, T) { fundo(T.a, w, h); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(60,50,40,.28)'; g.fillRect(-9, k * h / 6 - 1, w + 18, 2.5) } g.fillStyle = T.b; g.fillRect(-9, h * .60, w + 18, h * .20); g.fillStyle = T.c; g.fillRect(-9, h * .84, w + 18, h * .07); g.strokeStyle = '#fff7e6'; g.lineWidth = 5; g.beginPath(); for (let x = -9; x <= w + 9; x += 2) { const y = h * .70 + Math.sin(x / w * 6.283 * 3) * 7; x < -8 ? g.moveTo(x, y) : g.lineTo(x, y) } g.stroke(); g.fillStyle = T.c; g.strokeStyle = T.b; for (const x of [w / 2]) { g.lineWidth = 15; g.strokeStyle = T.c; g.beginPath(); g.arc(x, h * .30, 26, 0, 7); g.stroke(); g.strokeStyle = '#fffaf0'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, h * .30, 26, k * 1.571 + .5, k * 1.571 + 1.07); g.stroke() } } },
  arraial(w, h, T) { fundo('#c92a50', w, h); const r = [[.16, .2], [.5, .32], [.84, .2], [.3, .62], [.7, .62], [.02, .5], [.98, .5], [.5, .86], [.12, .9], [.88, .9]]; r.forEach(([x, y], k) => { g.fillStyle = '#1f7d4a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x * w + s * 24, y * h + 9, 16, 8, s * .6, 0, 7); g.fill() } flor(x * w, y * h, k % 3 ? 21 : 26, k % 2 ? '#ffd34d' : '#fff3dc', k % 2 ? '#c92a50' : '#f08a1e', 6) }); g.fillStyle = T.a; g.fillRect(-9, -9, w + 18, 20); },
  trem(w, h, T) { fundo(T.a, w, h); const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, 'rgba(255,255,255,.14)'); G.addColorStop(.4, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = G; g.fillRect(-9, -9, w + 18, h + 18); g.strokeStyle = T.b; g.lineWidth = 5; rr(w * .1, h * .14, w * .8, h * .66, 16); g.stroke(); g.lineWidth = 2; rr(w * .14, h * .2, w * .72, h * .54, 10); g.stroke(); for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(w * (k + .5) / 9 + 1, h * .925 + 1, 4.5, 0, 7); g.fill(); g.fillStyle = T.b; g.beginPath(); g.arc(w * (k + .5) / 9, h * .92, 4, 0, 7); g.fill() } filete(w / 2 + 4, h * .47, 26, T.c); filete(w / 2 - 4, h * .47, 26, T.c, -1) },
  carnaval(w, h, T) { fundo(T.a, w, h); const C = [T.b, T.c, '#19c2c0']; for (let j = 4; j >= 0; j--) for (let k = -1; k < 7; k++) { g.fillStyle = C[(j) % 3]; g.beginPath(); g.arc((k + (j % 2 ? .5 : 0)) * w / 6, j * h * .17 + 4, w / 11, 0, 3.1416); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc((k + (j % 2 ? .5 : 0)) * w / 6, j * h * .17 + 13, 4, 0, 7); g.fill() } for (let k = 0; k < 8; k++) { g.fillStyle = T.c; g.beginPath(); g.arc(w * (k + .5) / 8, h * .94, 6, 0, 7); g.fill() } },
};
Object.assign(FACH, {
  mata(w, h, T) { // casca de árvore, samambaia e cogumelos
    fundo(T.a, w, h); for (let k = 0; k < 12; k++) { g.strokeStyle = k % 2 ? 'rgba(20,10,5,.42)' : 'rgba(255,215,160,.10)'; g.lineWidth = k % 2 ? 4 : 7; g.beginPath(); const x = (k + .5) * w / 12; g.moveTo(x, -9); g.bezierCurveTo(x + 7, h * .3, x - 7, h * .6, x, h + 9); g.stroke() }
    for (const [x, s] of [[.10, 1], [.90, -1], [.5, 1]]) for (const e of [-1, 1]) { g.save(); g.translate(x * w, h * .93); g.rotate(e * .75); g.strokeStyle = '#5fbf62'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -58); g.stroke(); g.fillStyle = e > 0 ? '#4aa853' : '#3a9048'; for (let k = 0; k < 6; k++) for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * (12 - k), -12 - k * 8, 12 - k * 1.3, 4, -q * .5, 0, 7); g.fill() } g.restore() }
    for (const [x, y, s] of [[.27, .84, 1.2], [.40, .90, .72], [.74, .84, 1.1], [.62, .91, .66]]) { g.save(); g.translate(x * w, y * h); g.scale(s, s); g.fillStyle = '#fff0cf'; rr(-8, -34, 16, 40, 7); g.fill(); g.fillStyle = T.b; g.beginPath(); g.ellipse(0, -34, 31, 27, 0, Math.PI, 0); g.quadraticCurveTo(0, -24, -31, -34); g.fill(); g.fillStyle = '#fff6df'; for (const [a, b, r] of [[-14, -44, 5], [3, -52, 6], [17, -42, 4]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill() } g.restore() } for (const [x, y] of [[.12, .22], [.35, .14], [.55, .30], [.83, .18]]) { const G = g.createRadialGradient(x * w, y * h, 1, x * w, y * h, 13); G.addColorStop(0, '#fbffb0'); G.addColorStop(.3, 'rgba(214,255,110,.8)'); G.addColorStop(1, 'rgba(190,255,90,0)'); g.fillStyle = G; g.fillRect(x * w - 14, y * h - 14, 28, 28) } },
  circo(w, h, T) { // lona listrada e faixa de estrelas
    fundo(T.a, w, h); g.fillStyle = T.c; for (let k = 0; k < 4; k++) g.fillRect((k * 2 + .5) * w / 8, -9, w / 8, h + 18); g.fillStyle = '#1f4fa8'; g.fillRect(-9, h * .34, w + 18, h * .36); g.fillStyle = T.b; g.fillRect(-9, h * .30, w + 18, 8); g.fillRect(-9, h * .69, w + 18, 8); for (let k = 0; k < 4; k++) { const x = (k + .5) * w / 4, y = h * .52, R = k % 2 ? 15 : 22; g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? R * .45 : R; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = g.fillStyle = k % 2 ? T.c : T.b; g.fill(); g.stroke() } },
  serra(w, h, T) { // enxaimel: reboco claro, vigas e coração
    fundo(T.a, w, h); g.strokeStyle = '#6b3a22'; g.lineCap = 'butt'; g.lineWidth = 17; g.beginPath(); g.moveTo(-9, 6); g.lineTo(w + 9, 6); g.moveTo(-9, h - 8); g.lineTo(w + 9, h - 8); g.moveTo(0, -9); g.lineTo(0, h + 9); g.moveTo(w, -9); g.lineTo(w, h + 9); g.stroke(); g.lineWidth = 13; g.beginPath(); g.moveTo(6, h - 8); g.lineTo(w * .29, 6); g.moveTo(w - 6, h - 8); g.lineTo(w * .71, 6); g.stroke(); g.fillStyle = T.c; g.beginPath(); const x = w / 2, y = h * .44; g.moveTo(x, y + 32); g.bezierCurveTo(x - 50, y - 4, x - 30, y - 38, x, y - 14); g.bezierCurveTo(x + 30, y - 38, x + 50, y - 4, x, y + 32); g.fill(); flor(x, y - 1, 11, '#ffffff', T.b === '#2f6da3' ? '#ffd23a' : T.b, 6); filete(x + 7, h * .77, 15, T.b); filete(x - 7, h * .77, 15, T.b, -1) },
});
async function fonte() {
  try { if (!document.querySelector('link[data-objetos]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.objetos = 1; l.href = 'https://fonts.googleapis.com/css2?family=Chango&display=swap'; const ok = new Promise(r => { l.onload = l.onerror = r }); document.head.append(l); await Promise.race([ok, new Promise(r => setTimeout(r, 2000))]) } await Promise.race([document.fonts.load('64px Chango', 'AÇÃO'), new Promise(r => setTimeout(r, 2000))]) } catch { }
}
export async function preparaAtlas(vez) {
  if (tex) return tex; cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); await fonte(); await vez(true);
  for (const i in INGREDIENTES) { const [t, bg, lt] = ROTULO[i]; regiao('r_' + i, 240, 112, (g, w, h) => { fundo(bg, w, h); g.strokeStyle = lt; g.lineWidth = 4; rr(7, 7, w - 14, h - 14, 14); g.stroke(); g.globalAlpha = .9; filete(w / 2 + 3, h * .84, 13, INGREDIENTES[i].cor === bg ? lt : '#ffffff'); filete(w / 2 - 3, h * .84, 13, '#ffffff', -1); g.globalAlpha = 1; letra(t, w / 2, h * .43, w - 42, 54, lt, ESCUROS.has(i) ? '#f6c667' : INGREDIENTES[i].cor, 'rgba(25,10,8,.82)') }); await vez() }
  for (const t in TEMA) { const T = TEMA[t]; regiao('f_' + t, 240, 180, (g, w, h) => FACH[t](w, h, T)); regiao('e_' + t, 400, 100, (g, w, h) => { fundo(T.placa[0], w, h); g.strokeStyle = T.placa[1]; g.lineWidth = 5; rr(6, 6, w - 12, h - 12, 18); g.stroke(); letra('ENTREGA', w / 2, h / 2, w - 90, 62, T.placa[1], T.placa[2], 'rgba(20,8,10,.85)'); for (const s of [22, w - 22]) flor(s, h / 2, 11, T.placa[2], T.placa[1]) }); await vez() }
  regiao('azulejo', 240, 180, (g, w, h) => { fundo('#f7f4ea', w, h); const s = 60; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { g.save(); g.translate(x * s + 30, y * s + 30); g.strokeStyle = '#1d59a6'; g.fillStyle = '#1d59a6'; g.lineWidth = 3.5; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(30, 30, 19, Math.PI, Math.PI * 1.5); g.stroke(); g.beginPath(); g.ellipse(0, -12, 4.5, 10, 0, 0, 7); g.fill() } g.fillStyle = '#f0b32a'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.restore(); g.strokeStyle = 'rgba(120,130,140,.6)'; g.lineWidth = 2; g.strokeRect(x * s, y * s, s, s) } }); await vez();
  regiao('tijolo', 240, 180, (g, w, h) => { fundo('#e9cfa8', w, h); const C = ['#b5492c', '#c4573a', '#a63f27', '#cf6a45']; for (let y = 0; y < 6; y++) for (let x = -1; x < 5; x++) { g.fillStyle = C[(x * 7 + y * 5 + 20) % 4]; rr(x * 60 + (y % 2) * 30 + 3, y * 30 + 3, 54, 24, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; rr(x * 60 + (y % 2) * 30 + 6, y * 30 + 5, 46, 6, 3); g.fill() } });
  regiao('sujo', 220, 90, (g, w, h) => { fundo('#8c3b1f', w, h); g.strokeStyle = '#ffd98a'; g.lineWidth = 4; rr(6, 6, w - 12, h - 12, 14); g.stroke(); letra('LOUÇA', w / 2, h / 2, w - 50, 54, '#fff1cf', '#ffd98a', 'rgba(20,8,6,.85)') });
  regiao('lixo', 200, 100, (g, w, h) => { fundo('#2b8a4b', w, h); letra('LIXO', w / 2, h / 2, w - 40, 72, '#ffffff', '#d8f5d0', 'rgba(6,30,14,.85)') });
  regiao('polvilho', 200, 200, (g, w, h) => { fundo('#fbf6e8', w, h); g.fillStyle = '#1f5fae'; g.fillRect(-9, h * .30, w + 18, h * .42); g.fillStyle = '#e0402f'; g.fillRect(-9, h * .75, w + 18, 8); g.fillRect(-9, h * .23, w + 18, 8); letra('POLVILHO', w / 2, h * .51, w - 14, 46, '#ffffff', '#ffe28a', 'rgba(8,20,50,.8)') }); await vez();
  regiao('leite', 480, 130, (g, w, h) => { fundo('#fff6e2', w, h); g.fillStyle = '#d9302b'; g.fillRect(-9, -9, w + 18, 30); g.fillRect(-9, h - 21, w + 18, 30); for (const x of [w * .25, w * .75]) { letra('LEITE', x, h / 2, 170, 60, '#d9302b', '#b01f22', 'rgba(255,214,120,1)') } for (const x of [0, w / 2, w]) { g.fillStyle = '#ffffff'; g.strokeStyle = '#1f5fae'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, h * .24); g.bezierCurveTo(x + 32, h * .55, x + 24, h * .78, x, h * .78); g.bezierCurveTo(x - 24, h * .78, x - 32, h * .55, x, h * .24); g.fill(); g.stroke() } });
  regiao('extintor', 160, 130, (g, w, h) => { fundo('#fff4dc', w, h); letra('FOGO', w / 2, h * .36, w - 26, 46, '#d9302b', '#b01f22', 'rgba(60,10,8,.35)'); g.strokeStyle = '#d9302b'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .30, h * .9); g.lineTo(w * .70, h * .66); g.moveTo(w * .30, h * .66); g.lineTo(w * .70, h * .9); g.stroke() });
  regiao('farinha', 240, 110, (g, w, h) => { for (const s of [.25, .75]) { g.fillStyle = '#d9372c'; g.beginPath(); g.ellipse(w * s, h / 2, 56, 46, 0, 0, 7); g.fill(); g.strokeStyle = '#ffe9b0'; g.lineWidth = 4; g.beginPath(); g.ellipse(w * s, h / 2, 49, 39, 0, 0, 7); g.stroke(); letra('TRIGO', w * s, h / 2, 82, 34, '#fff', '#ffe28a', 'rgba(60,8,6,.6)') } });
  regiao('lenha', 200, 76, (g, w, h) => { fundo('#8a4f24', w, h); g.fillStyle = 'rgba(40,18,6,.35)'; for (let k = 1; k < 4; k++) g.fillRect(-9, k * h / 4, w + 18, 2); letra('LENHA', w / 2, h / 2, w - 30, 52, '#fff1cf', '#ffcf6a', 'rgba(30,12,4,.85)') });
  regiao('saco_a', 240, 110, (g, w, h) => { g.fillStyle = '#1f5fae'; g.fillRect(-9, h * .2, w + 18, h * .6); letra('ARROZ', w * .25, h / 2, 100, 42, '#fff', '#fff', 'rgba(0,0,0,.4)'); letra('ARROZ', w * .75, h / 2, 100, 42, '#fff', '#fff', 'rgba(0,0,0,.4)') });
  regiao('saco_f', 240, 110, (g, w, h) => { g.fillStyle = '#c9302c'; g.fillRect(-9, h * .2, w + 18, h * .6); letra('FEIJÃO', w * .25, h / 2, 104, 42, '#fff', '#ffe28a', 'rgba(0,0,0,.4)'); letra('FEIJÃO', w * .75, h / 2, 104, 42, '#fff', '#ffe28a', 'rgba(0,0,0,.4)') });
  await vez(); tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; U.uAtlas.value = tex; return tex
}
