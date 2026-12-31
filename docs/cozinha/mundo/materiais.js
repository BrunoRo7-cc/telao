// Materiais comuns do jogo. Quem usa: bonecos/, objetos/, cenarios/ e mundo/.
//
// DUAS FORMAS DE USAR
// 1) Geometria com atributos por vértice (cor em `color`, e `aM` = aspereza, metal, padrão negativo ou brilho, sorte), como a que a classe Massa
//    de mundo/util.js produz: use UM material só para quase tudo: `comum()` (fosco com padrão) ou `esmaltado()` (com verniz). Junta tudo num desenho.
// 2) Geometria qualquer do three: `tinta(tipo, cor, {asp, metal, escala, forca})`, tipos: madeira, pintada, esmalte, agata, metal, cobre, barro,
//    tecido, chita, pele, pelo, comida, plastico, vidro, luz. O resultado fica guardado: mesma chamada, mesmo material.
//
// CORES: o three 0.149 NÃO converte sozinho. Sempre `lin('#e8452c')` (devolve THREE.Color linear), nunca `new THREE.Color('#e8452c')` direto.
// Textura de cor (canvas): `textura(canvas)` já marca sRGB. O renderizador trabalha em linear; a correção de cor é feita no fim, em mundo/pos.js.
//
// LUZ DE RECORTE: importar este arquivo já acrescenta, em TODO material iluminado do three, um recorte na silhueta com a cor do céu da fase.
import * as THREE from 'three';
export const lin = h => new THREE.Color(h).convertSRGBToLinear();
export const textura = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
// uniformes comuns a todos: o mundo escreve, todos leem
export const U = { uT: { value: 0 }, uDet: { value: 1 }, uNoite: { value: 0 }, uMol: { value: 0 }, uHeroi: { value: 0 }, uVento: { value: new THREE.Vector2() } };

// ---------- recorte e pele macia em todos os materiais iluminados ----------
if (!THREE.ShaderChunk.lights_fragment_end.includes('RECORTE')) THREE.ShaderChunk.lights_fragment_end += `
#if NUM_HEMI_LIGHTS > 0
{ // RECORTE
  float rNV=saturate(dot(geometry.normal,geometry.viewDir)),rF=1.-rNV;rF=rF*rF*rF;
  float rU=dot(geometry.normal,hemisphereLights[0].direction)*.5+.5;
  vec3 rL=hemisphereLights[0].skyColor;
  #if NUM_DIR_LIGHTS > 0
  float rS=dot(geometry.normal,directionalLights[0].direction);
  rL+=directionalLights[0].color*.16*smoothstep(-.5,.6,rS);
  #ifdef PELE
  // luz que entra e se espalha: a passagem para a sombra fica quente e macia
  float rW=saturate((rS+.45)/1.45)-saturate(rS);
  reflectedLight.directDiffuse+=directionalLights[0].color*material.diffuseColor*vec3(1.,.62,.50)*max(rW,0.)*.34;
  #endif
  #endif
  #ifdef PELE
  reflectedLight.indirectDiffuse+=rL*material.diffuseColor*pow(1.-rNV,1.7)*.55*rU;
  #endif
  reflectedLight.indirectDiffuse+=rL*rF*rU*rU*(material.diffuseColor*1.1+.035);
  #ifdef HEROI
  // só os cozinheiros: recorte e preenchimento a mais nos temas em que o fundo os engole
  reflectedLight.indirectDiffuse+=uHeroi*(rL*(material.diffuseColor*.34*(.55+.45*rU)+rF*rU*(material.diffuseColor*1.3+.06)));
  #endif
  // metal plano virado para a câmera não vira holofote: o brilho direto satura com suavidade
  reflectedLight.directSpecular/=1.+reflectedLight.directSpecular*1.1;
}
#endif
`;

// marca o corpo de um cozinheiro (THREE.MeshStandardMaterial) para receber o reforço U.uHeroi. Chame antes do primeiro desenho.
export function heroi(r) { const m = r?.pele?.material; if (!m?.defines || m.defines.HEROI !== undefined) return; m.defines.HEROI = ''; const a = m.onBeforeCompile; m.onBeforeCompile = (s, g) => { a.call(m, s, g); s.uniforms.uHeroi = U.uHeroi; s.fragmentShader = 'uniform float uHeroi;\n' + s.fragmentShader; }; }

export const RUIDO = `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// ---------- padrões de superfície ----------
// medidas em metros, no espaço da peça. Os números 1 a 13 são os mesmos do jogo anterior (quem copiou Massa/PAD de lá continua valendo).
export const PAD = { pedra: 1, grama: 2, madeira: 3, tijolo: 4, telha: 5, areia: 7, asfalto: 8, concreto: 9, zinco: 10, rocha: 11, ladrilho: 12, folha: 13, pintada: 15, agata: 16, chita: 17, tecido: 18, barro: 19, martelado: 20, azulejo: 21, tabua: 22, listra: 23 };
const PADROES = `
varying vec4 vM;varying vec3 vP,vNo;uniform float uNoite,uT,uDet,uMol;
${RUIDO}
float gPx;
float ladr(vec2 u,vec2 t,float amarra,float junta,out vec2 id){u/=t;float l=floor(u.y);u.x+=amarra*mod(l,2.);id=floor(u);vec2 f=abs(fract(u)-.5)*t;vec2 w=t*.5-f;return smoothstep(junta*.35,junta*1.6,min(w.x,w.y));}
float veio(vec2 u,float l){float g=n2(vec2(u.x*2.6+l*7.3,u.y*46.)),b=n2(vec2(u.x*11.+l*3.,u.y*150.));return g*.7+b*.3;}
float flor(vec2 u,out float miolo){vec2 i=floor(u),f=fract(u)-.5;float h=h12(i);f+=vec2(h-.5,fract(h*7.)-.5)*.24;float a=atan(f.y,f.x)+h*6.,r=length(f);miolo=1.-smoothstep(.055,.075,r);return 1.-smoothstep(-.02,.02,r-(.20+.075*cos(a*5.)));}
// devolve a altura do relevo; altera cor e aspereza
float padrao(int id,vec2 u,inout vec3 c,inout float r){
 float h=0.;vec2 q;float px=gPx;
 if(id==1){float k=ladr(u+n2(u*9.)*.008,vec2(.42,.30),.5,.018,q);float f=1.-smoothstep(.02,.07,px);k=mix(.92,k,f);c*=mix(.72,.94+.12*h12(q),k)*(.95+.1*n2(u*13.));h=k*.010*f;}
 else if(id==2){float a=n2(u*3.),b=n2(u*26.),d=n2(u*80.);c*=.88+.18*smoothstep(.42,.58,a)+.14*(b-.5);h=(b*.6+d*.4)*.010*(1.-smoothstep(.006,.03,px));r=.95;}
 else if(id==3||id==22){float t=id==3?.20:.13,l=floor(u.y/t),f=abs(fract(u.y/t)-.5);float g=veio(u,l);c*=(.80+.30*g)*(.90+.18*h12(vec2(l,3.)));float s=1.-smoothstep(.5-max(.035,px*5.),.5,f);c*=mix(.52,1.,s);h=s*.005*(1.-smoothstep(.003,.012,px))+g*.0006;}
 else if(id==15){float t=.24,l=floor(u.y/t),f=abs(fract(u.y/t)-.5);float g=veio(u,l);vec3 ma=vec3(.36,.20,.095)*(.65+.6*g);float s=1.-smoothstep(.5-max(.028,px*5.),.5,f);
   float gasto=n2(u*5.3+l*4.)*.62+n2(u*24.)*.26+n2(u*vec2(9.,70.))*.12;gasto=smoothstep(.70,.76,gasto+(1.-s)*.16);c*=.93+.12*g+.05*(h12(vec2(l,5.))-.5);c=mix(c,ma,gasto*.85);c*=mix(.60,1.,s);r=mix(r,.86,gasto);h=s*.005*(1.-smoothstep(.003,.012,px))-gasto*.0018+g*.0005;}
 else if(id==4){float k=ladr(u,vec2(.26,.09),.5,.014,q);float f=1.-smoothstep(.012,.04,px);c*=mix(vec3(1.),mix(vec3(1.28,1.24,1.2),vec3(.88+.22*h12(q)),k),f);h=k*.006*f;}
 else if(id==5){float s=abs(fract(u.x/.16)-.5)*2.,v=fract(u.y/.22);float f=1.-smoothstep(.012,.05,px);c*=mix(1.,(.74+.32*sqrt(1.-s*s*.96))*(.88+.16*v)*(.94+.12*h12(floor(u/vec2(.16,.22)))),f*.95+.05);h=(sqrt(1.-s*s*.95)*.03+v*.012)*f;}
 else if(id==7){float a=n2(u*2.),b=n2(u*60.);c*=.88+.16*a+.12*b;h=(b*.5+n2(u*vec2(6.,17.)))*.007*(1.-smoothstep(.008,.03,px));r=.96;}
 else if(id==8){float b=n2(u*90.),a=n2(u*1.7);c*=.92+.12*a+.08*(b-.5);h=b*.0015*(1.-smoothstep(.005,.02,px));r=mix(.78,.95,a);}
 else if(id==9){float a=n2(u*1.8),b=n2(u*vec2(31.,6.));c*=.92+.12*a+.04*b;h=b*.0006;}
 else if(id==10){float s=sin(u.x*70.);float f=1.-smoothstep(.01,.035,px);c*=(.86+.22*n2(u*vec2(5.,2.)))*mix(1.,.86+.16*s,f);h=s*.008*f;}
 else if(id==11){float a=n2(u*vec2(1.5,1.)),b=n2(u*vec2(6.,3.)+a*3.),d=n2(u*27.);c*=.64+.34*a+.34*b+.16*(d-.5);h=(a*.05+b*.03+d*.008);r=.88;}
 else if(id==12){float k=ladr(u,vec2(.5),.0,.012,q);float f=1.-smoothstep(.03,.1,px);float t=mod(q.x+q.y,2.);c*=mix(1.,mix(.80,mix(.93,1.04,t)*(.97+.06*h12(q)),k),f);h=k*.005*f;r=mix(r,.42,.5);}
 else if(id==13){float b=n2(u*22.),d=n2(u*70.);c*=.82+.26*b+.10*d;h=(b*.6+d*.4)*.012*(1.-smoothstep(.01,.05,px));r=.88;}
 else if(id==16){float b=n2(u*150.),d=n2(u*37.);float p=smoothstep(.80,.86,b)*(1.-smoothstep(.002,.007,px));c=mix(c,c*.28,p*.7);c*=.97+.05*d;}
 else if(id==17){float m;float a=flor(u*4.6,m);float m2;float b=flor(u*8.3+3.7,m2);vec2 fu=u*6.1+1.7;float fo=1.-smoothstep(.10,.13,length((fract(fu)-.5)*vec2(1.,2.1)));vec3 k0=c;c=mix(c,vec3(.10,.34,.10),fo*.85);c=mix(c,vec3(.93,.72,.10),b*.92);c=mix(c,vec3(.95,.90,.80),a);c=mix(c,vec3(.85,.20,.05),max(m,m2*b*.9));c=mix(c,mix(k0,vec3(.6,.4,.25),.28),smoothstep(.012,.05,px));r=.92;h=n2(u*180.)*.0005;}
 else if(id==18){float a=sin(u.x*620.)*sin(u.y*620.),f=1.-smoothstep(.0015,.006,px),d=n2(u*13.);c*=(.94+.10*d)*(1.+.10*a*f);h=a*.0007*f+d*.002;r=.95;}
 else if(id==19){float a=n2(vec2(u.x*2.,u.y*32.)),b=n2(u*45.),d=n2(u*4.);c*=.86+.14*a+.10*b+.10*d;h=a*.0022+b*.0005;r=mix(.78,.92,b);}
 else if(id==20){vec2 g=u*17.,i=floor(g);float md=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));vec2 p=o+vec2(h12(i+o),h12(i+o+7.))-fract(g);md=min(md,dot(p,p));}float f=1.-smoothstep(.006,.025,px);h=md*.0040*f;c*=.93+.10*min(md,1.);r=r+.05*md;}
 else if(id==21){float k=ladr(u,vec2(.24),.0,.007,q);vec2 f=(fract(u/.24)-.5)*2.;float m=min(length(f),length(abs(f)-1.));float d=1.-smoothstep(.02,.05,abs(m-.46)-.055);float e=1.-smoothstep(.12,.16,length(f));float g=1.-smoothstep(.0,.05,abs(abs(f.x)-abs(f.y))-.05);vec3 az=c;vec3 br=vec3(.84,.83,.76);float s=max(max(d,e),g*(1.-smoothstep(.62,.66,m))*step(.52,m));float fa=1.-smoothstep(.016,.06,px);c=mix(br,az,mix(.36,s,fa));c*=mix(mix(1.,.72,fa),1.,k);h=k*.003*fa;r=.24;}
 else if(id==23){float f=fract(u.x/.32),w=max(.02,px*3.);float s=smoothstep(.5-w,.5,f)*(1.-smoothstep(1.-w,1.,f));c=mix(c,vec3(.88,.84,.74),s);h=n2(u*160.)*.0004;r=.9;}
 return h;}
`;
const LISO = `varying vec4 vM;varying vec3 vP,vNo;uniform float uNoite,uT,uDet,uMol;\n${RUIDO}`;
// Veste um material padrão do three com cor, aspereza, metal e padrão por vértice (atributos color e aM).
// opc: {chave, liso, decl, pos, nor, cor, u} acrescentam código próprio; troque `chave` sempre que mudar o código.
export function veste(mat, opc = {}) {
  const prop = { ...(opc.u || {}) }; mat.userData.u = prop;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, prop);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aM;varying vec4 vM;varying vec3 vP,vNo;uniform float uT;uniform vec2 uVento;${opc.decl || ''}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vNo=normal;vP=position;vM=aM;${opc.nor || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
${opc.pos || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (opc.liso ? LISO : PADROES) + (opc.declf || '')).replace('#include <color_fragment>', opc.liso ? `#include <color_fragment>
float asp=vM.x;if(uDet>.5){float m=n3(vP*23.);diffuseColor.rgb*=.98+.04*m;asp=clamp(asp+(m-.5)*.05,.03,1.);}
${opc.cor || ''}` : `#include <color_fragment>
float asp=vM.x;float rel=0.;vec3 aN=abs(vNo);vec2 uvP=aN.y>.62?vP.xz:(aN.x>aN.z?vP.zy:vP.xy);
{int id=int(-vM.z+.5);vec3 pX=dFdx(vP),pY=dFdy(vP);vec2 uX=aN.y>.62?pX.xz:(aN.x>aN.z?pX.zy:pX.xy),uY=aN.y>.62?pY.xz:(aN.x>aN.z?pY.zy:pY.xy);gPx=max(length(uX),length(uY));
 if(id>0)rel=padrao(id,uvP,diffuseColor.rgb,asp);
 else if(uDet>.5){float m=n3(vP*17.),m2=n3(vP*71.);diffuseColor.rgb*=.965+.05*m+.02*m2;asp=clamp(asp+(m-.5)*.08,.03,1.);}}
${opc.cor || ''}`).replace('#include <roughnessmap_fragment>', 'float mol=uMol*smoothstep(.55,.95,vNo.y);diffuseColor.rgb*=1.-mol*.30;float roughnessFactor=asp*mix(1.,.34,mol);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.y;')
      .replace('#include <normal_fragment_maps>', opc.liso ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float lim1=length(dx)*.9,lim2=length(dy)*.9;float hx=clamp(dFdx(rel),-lim1,lim1)*uDet,hy=clamp(dFdy(rel),-lim2,lim2)*uDet;vec3 R1=cross(dy,normal),R2=cross(normal,dx);float det=dot(dx,R1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(hx*R1+hy*R2)*1.6);}`)
      // aM.z > 1: a própria cor da peça acende, com força aM.z - 1 (lâmpada, brasa, letreiro)
      .replace('#include <emissivemap_fragment>', `if(vM.z>1.)totalEmissiveRadiance+=vColor.rgb*(vM.z-1.);
${opc.luz || ''}`);
  };
  mat.customProgramCacheKey = () => 'cqq' + (opc.liso ? 'L' : '') + (opc.chave || '');
  return mat;
}
// fosco com padrões: madeira, pedra, tecido, barro... Um só material para quase toda a cena.
export const comum = (o = {}) => veste(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: 0, envMapIntensity: 1, side: o.lado ?? THREE.FrontSide }), o);
export const cidade = comum; // nome antigo, para quem copiou código do jogo anterior
// com verniz por cima: esmalte, louça, tinta brilhante, fruta molhada
export const esmaltado = (o = {}) => veste(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, metalness: 0, clearcoat: 1, clearcoatRoughness: .12 }), { chave: 'esm', liso: true, ...o });
// pelo, pele, pano macio: luz espalhada e borda aveludada
export const macio = (o = {}) => { const m = veste(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, envMapIntensity: .8 }), { chave: 'mac', ...o }); m.defines.PELE = ''; return m; };
// folhas, bandeirinhas e panos ao vento: passe em opc de comum(). Balança mais quanto mais alto na peça.
export const BALANCO = { chave: 'vento', pos: `{vec3 b=vec3(0.);
#ifdef USE_INSTANCING
b=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);
#endif
float a=max(0.,position.y);float f=1.+length(uVento)*2.;transformed.x+=(sin(uT*1.3*f+b.x*2.+b.z)*.03+uVento.x*.10)*a*a+sin(uT*3.1*f+position.z*9.+b.x)*a*.006;transformed.z+=(cos(uT*1.1*f+b.z*2.)*.022+uVento.y*.10)*a*a;}` };

// ---------- forma 2: qualquer geometria do three ----------
const T = { // aspereza, metal, padrão, verniz, macio
  madeira: [.72, 0, 3], pintada: [.58, 0, 15], esmalte: [.32, 0, 0, 1], agata: [.30, 0, 16, 1], metal: [.30, 1, 0], cobre: [.27, 1, 20], barro: [.86, 0, 19], tecido: [.95, 0, 18, 0, 1], chita: [.92, 0, 17, 0, 1],
  pele: [.62, 0, 0, 0, 1], pelo: [.88, 0, 13, 0, 1], comida: [.48, 0, 0, .5], plastico: [.42, 0, 0], vidro: [.06, 0, 0, 1], luz: [1, 0, 0],
};
const guarda = new Map();
export function tinta(tipo, cor = '#ffffff', o = {}) {
  const chave = [tipo, cor.isColor ? cor.getHexString() : cor, o.asp, o.metal, o.escala, o.forca, o.lado].join(); if (guarda.has(chave)) return guarda.get(chave);
  const [asp, metal, pad, verniz, mac] = T[tipo] || T.plastico, c = cor.isColor ? cor.clone() : lin(cor), P = { color: c, roughness: o.asp ?? asp, metalness: o.metal ?? metal, side: o.lado ?? THREE.FrontSide };
  const m = verniz ? new THREE.MeshPhysicalMaterial({ ...P, clearcoat: verniz, clearcoatRoughness: .12 }) : new THREE.MeshStandardMaterial(P); if (mac) m.defines.PELE = '';
  if (tipo === 'vidro') { m.transparent = true; m.opacity = o.opaco ?? .28; m.depthWrite = false; } if (tipo === 'luz') { m.emissive = c.clone(); m.emissiveIntensity = o.forca ?? 2; }
  if (pad) {
    const u = { uPd: { value: pad }, uEs: { value: 1 / (o.escala || 1) } }; m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vM;varying vec3 vP,vNo;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNo=normal;vP=position;vM=vec4(0.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPd,uEs;\n' + PADROES).replace('#include <color_fragment>', `#include <color_fragment>
float asp=roughness;float rel=0.;vec3 aN=abs(vNo);vec3 pP=vP*uEs;vec2 uvP=aN.y>.62?pP.xz:(aN.x>aN.z?pP.zy:pP.xy);{vec2 uX=dFdx(uvP),uY=dFdy(uvP);gPx=max(length(uX),length(uY));gPx=min(gPx,.2);int id=int(uPd+.5);rel=padrao(id,uvP,diffuseColor.rgb,asp);}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=asp;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float l1=length(dx)*.9,l2=length(dy)*.9;float hx=clamp(dFdx(rel)/uEs,-l1,l1)*uDet,hy=clamp(dFdy(rel)/uEs,-l2,l2)*uDet;vec3 R1=cross(dy,normal),R2=cross(normal,dx);float det=dot(dx,R1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(hx*R1+hy*R2)*1.6);}`);
    }; m.customProgramCacheKey = () => 'cqqT';
  }
  m.userData.comum = true; guarda.set(chave, m); return m; // userData.comum: não chame dispose() nele, é de todos
}

// ---------- água ----------
// Plano no chão (geometria com normais para cima). Ondas na normal, fundo e espuma na cor. u.uNivel, u.uCor, u.uFunda, u.uCorre (corrente x,z) podem mudar.
export function agua(o = {}) {
  const u = { uCor: { value: lin(o.cor || '#2fa7a0') }, uFunda: { value: lin(o.funda || '#0d4d5e') }, uCorre: { value: new THREE.Vector2(...(o.corre || [.25, .05])) }, uOnda: { value: o.onda ?? 1 } }, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .10, metalness: 0, transparent: !!o.opaca, opacity: o.opaca || 1 });
  m.userData.u = u; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMu=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMu;uniform vec3 uCor,uFunda;uniform vec2 uCorre;uniform float uT,uOnda;${RUIDO}
float ond(vec2 p){vec2 c=uCorre*uT;return n2(p*1.1-c*1.1)*.55+n2(p*vec2(2.6,2.1)-c*2.9+3.)*.28+n2(p*6.3-c*7.+uT*.25)*.12;}`).replace('#include <color_fragment>', `#include <color_fragment>
float o0=ond(vMu.xz);diffuseColor.rgb=mix(uFunda,uCor,smoothstep(.25,.75,o0));
{float cr=smoothstep(.040,.0,abs(o0-.55))*smoothstep(.45,.65,n2(vMu.xz*2.3+uT*.12));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.95,.93),cr*.55);}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float e=.05;float a=ond(vMu.xz+vec2(e,0.)),b=ond(vMu.xz+vec2(0.,e));vec3 nw=normalize(vec3((o0-a)*uOnda*3.,1.,(o0-b)*uOnda*3.));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`);
  }; m.customProgramCacheKey = () => 'cqqAgua'; return m;
}
