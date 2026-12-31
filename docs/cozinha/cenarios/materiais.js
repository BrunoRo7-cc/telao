// Materiais dos cenários. Um material só pinta quase tudo: cor, aspereza, padrão, brilho e movimento vêm por vértice.
import * as THREE from 'three';
const RUIDO = `
uniform sampler2D tR;
float h12(vec2 p){return textureLod(tR,(floor(p+.001)+.5)/256.,0.).r;}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(tR,(i+f+.5)/256.,0.).r;}
float f2(vec2 p){return n2(p)*.55+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.15;}
`;
// sorteio numa textura só: compila e desenha muito mais depressa que ruído calculado
let tR = null; const sorteio = () => { if (tR) return tR; const a = new Uint8Array(65536 * 4); let s = 12345; for (let k = 0; k < a.length; k++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9E3779B9 | 0; a[k] = (s ^ s >>> 13) >>> 8 & 255; } tR = new THREE.DataTexture(a, 256, 256); tR.wrapS = tR.wrapT = THREE.RepeatWrapping; tR.magFilter = tR.minFilter = THREE.LinearFilter; tR.needsUpdate = true; return tR; };
export const uniformes = () => ({ tR: { value: sorteio() }, uT: { value: 0 }, uNoite: { value: 0 }, uVento: { value: new THREE.Vector2() }, uBal: { value: new THREE.Vector2() }, uFesta: { value: .4 }, uAnda: { value: 0 }, uEsc: { value: 0 }, uMare: { value: 0 }, uAlerta: { value: 0 }, uGeada: { value: 0 }, uMeio: { value: new THREE.Vector2() } });

const VERT = `
attribute vec4 aC;attribute vec4 aM;attribute vec4 aV;varying vec4 vC,vM;varying vec3 vP,vNo;varying float vPi;flat varying float vId;
uniform float uT,uFesta,uAnda;uniform vec2 uVento,uBal;
#ifdef ROLA
attribute vec2 aR; // velocidade relativa e comprimento da volta
#ifdef USE_INSTANCING
#define ROLX instanceMatrix[3][0]
#define ROLM instanceMatrix*
#else
attribute float aX; // malha junta: o x de cada peça vem por vértice
#define ROLX aX
#define ROLM
#endif
float rola(){float x=ROLX;return mod(x-uAnda*aR.x+aR.y*.5,aR.y)-aR.y*.5-x;}
#endif
`;
const MOVE = `
{float md=aV.x,pe=aV.y/255.,fa=aV.z/255.*6.2832;vec2 anc=transformed.xz;vec3 sc=vec3(1.);
#ifdef USE_INSTANCING
anc=instanceMatrix[3].xz;fa+=anc.x*1.7+anc.y*2.3;
#endif
float fv=length(uVento);
if(md>.5){
 if(md<1.5){float a=sin(uT*(2.2+fv*7.)+fa+transformed.x*2.1+transformed.z*1.3),b=sin(uT*(3.7+fv*11.)+fa*2.+transformed.y*5.+transformed.x*4.);transformed+=normalize(objectNormal+vec3(1e-4))*0.;transformed.xz+=vec2(.35,1.)*(a*.06+b*.025)*pe*(1.+fv*2.2)+uVento*pe*.42;transformed.y+=(b*.02+fv*.16+a*fv*.08)*pe;}
 else if(md<2.5){transformed.xz+=(vec2(sin(uT*1.1+fa+anc.x*.4),cos(uT*.9+fa+anc.y*.4))*.05+vec2(sin(uT*3.3+fa+transformed.y*2.),0.)*.02)*pe*(1.+fv*2.)+uVento*pe*(.45+.2*sin(uT*8.+fa));}
 else if(md<3.5){float k=uFesta,s=uT*(4.+fract(fa*3.1)*2.5)+fa;float q=abs(sin(s));transformed.y+=q*q*pe*(.03+k*.42)*step(fract(fa*5.7),.25+k);transformed.x+=sin(s*.5)*.05*pe;}
 else if(md<4.5){vPi=.35+.65*smoothstep(-.1,.5,sin(uT*5.-fa));}
 else if(md<5.5){float s=sin(uT*1.6+fa);transformed.x+=pe*(s*.07-uBal.x*1.1+uVento.x*.5);transformed.z+=pe*(cos(uT*1.3+fa)*.03-uBal.y*.8+uVento.y*.5);}
 else if(md<6.5){transformed.y+=sin(uT*1.3+fa)*.07*pe;transformed.x+=sin(uT*.8+fa)*.03*pe;}
 else if(md<7.5){float h=pe;transformed.x+=(sin(uT*7.+fa+position.y*4.)+sin(uT*11.3+fa*2.+position.y*7.)*.6)*.13*h+uVento.x*h*1.1;transformed.z+=cos(uT*8.3+fa+position.y*5.)*.09*h+uVento.y*h*1.1;transformed.y*=1.+sin(uT*9.+fa)*.07*h;}
 else if(md<8.5){vPi=smoothstep(.55,1.,sin(uT*7.-fa));}
}}
`;
const PADROES = `
varying vec4 vC,vM;varying vec3 vP,vNo;varying float vPi;flat varying float vId;uniform float uNoite,uT,uEsc,uAlerta,uGeada;uniform vec2 uMeio;uniform vec3 uTom;
${RUIDO}
float gPx;
float ladr(vec2 u,vec2 t,float am,float ju,out vec2 id){u/=t;float l=floor(u.y);u.x+=am*mod(l,2.);id=floor(u);vec2 f=(.5-abs(fract(u)-.5))*t;return smoothstep(ju*.35,ju*1.7,min(f.x,f.y));}
float padrao(int id,vec2 u,inout vec3 c,inout float r){
 float h=0.;vec2 q;float px=gPx;
 if(id==1){vec2 w=u+(vec2(n2(u*2.3),n2(u*2.3+9.))-.5)*.16;float k=ladr(w,vec2(.44,.32),.5,.05,q);float f=1.-smoothstep(.05,.2,px);k=mix(.9,k,f);c*=mix(.66,.92+.17*h12(q)+.06*n2(u*9.),k);h=k*.03*f+n2(u*14.)*.004*f;}
 else if(id==2){float a=f2(u*.9),b=n2(u*7.),d=n2(u*24.);c*=.80+.30*a+.16*(b-.5)+.10*(d-.5);h=(b*.6+d*.4)*.03*(1.-smoothstep(.03,.12,px));r=.95;}
 else if(id==3||id==21){if(id==21)u=u.yx;float t=.24,l=floor(u.y/t),f=abs(fract(u.y/t)-.5);float g=n2(vec2(u.x*1.1+l*7.3,u.y*26.)),e=floor(u.x/1.9+h12(vec2(l,1.)));c*=(.90+.13*g)*(.92+.15*h12(vec2(l,e)));float ju=max(.04,px*3.);float s=1.-smoothstep(.5-ju,.5,f)*min(1.,.05/ju);float cut=abs(fract(u.x/1.9+h12(vec2(l,1.)))-.5);s*=1.-smoothstep(.5-max(.008,px*.6),.5,cut)*min(1.,.02/max(px,.001));c*=mix(.58,1.,s);h=s*.012*(1.-smoothstep(.01,.05,px))+g*.002;}
 else if(id==4){float k=ladr(u,vec2(.34,.16),.5,.022,q);float f=1.-smoothstep(.03,.1,px);c*=mix(vec3(1.),mix(vec3(1.22,1.18,1.14),vec3(.88+.22*h12(q)),k),f);h=k*.01*f;}
 else if(id==5){float s=abs(fract(u.x/.26)-.5)*2.,v=fract(u.y/.36);float f=1.-smoothstep(.03,.1,px);c*=mix(1.,(.66+.42*sqrt(max(0.,1.-s*s*.96)))*(.84+.22*v),f*.95+.05)*(.86+.28*h12(floor(u/vec2(.26,.36))));h=(sqrt(max(0.,1.-s*s*.95))*.06+v*.02)*f;}
 else if(id==6){float w=sin(u.x*3.6)*.2,k=fract((u.y+w)/.72);float e=max(.03,px);float m=smoothstep(.0,e,k)*smoothstep(.5+e,.5,k);c=mix(c,vec3(.10,.105,.13),m*.52);float g=ladr(u+n2(u*8.)*.02,vec2(.085),.0,.018,q);c*=mix(1.,mix(.82,.95+.1*h12(q),g),1.-smoothstep(.012,.05,px));h=g*.004*(1.-smoothstep(.01,.03,px));}
 else if(id==7){float a=f2(u*.7),b=n2(u*19.),d=n2(u*vec2(3.,5.));c*=.84+.22*a+.10*(b-.5)+.06*d;h=(b*.4+d)*.012*(1.-smoothstep(.02,.09,px));r=.96;}
 else if(id==8){float b=n2(u*34.),a=f2(u*.5);c*=.88+.20*a+.10*(b-.5);h=b*.003;r=mix(.70,.95,a);}
 else if(id==9){float a=f2(u*vec2(.9,.5)),b=n2(u*vec2(7.,1.3));c*=.88+.17*a+.06*b;h=n2(u*11.)*.004;}
 else if(id==10){float g=n2(vec2(u.x*1.6,u.y*21.)),k=n2(vec2(u.x*5.,u.y*60.));c*=.86+.18*g+.06*k;h=g*.002;}
 else if(id==11){float a=n2(u*vec2(.8,.6)),b=n2(u*vec2(2.7,1.7)+a*3.),d=n2(u*9.);c*=.60+.38*a+.34*b+.14*(d-.5);h=(a*.12+b*.08+d*.02);r=.88;}
 else if(id==12){float k=ladr(u,vec2(.5),.0,.03,q);float f=1.-smoothstep(.05,.2,px);float t=mod(q.x+q.y,2.);c*=mix(1.,mix(.80,mix(.955,1.02,t)*(.97+.06*h12(q)),k),f);h=k*.01*f;r=mix(r,.42,.5);}
 else if(id==13||id==24){float z=id==24?.45:1.;float b=n2(u*5.*z),d=n2(u*13.*z),a=n2(u*1.4*z);c*=.62+.42*a+.30*b+.20*(d-.5);h=(b*.6+d*.4)*.07*(1.-smoothstep(.04,.2,px));r=.9;}
 else if(id==14){float g=n2(vec2(u.x*34.,u.y*2.6)),k=n2(vec2(u.x*80.,u.y*5.)),l=fract(u.y/.42+n2(vec2(u.x*6.,floor(u.y/.42)))*.35);float f=1.-smoothstep(.02,.08,px);c*=mix(.95,(.70+.36*g+.16*k)*(.78+.30*l),f*.9+.1);h=(g*.03+l*.02)*f;r=.95;}
 else if(id==15){vec2 g=u*1.9,i=floor(g),f=fract(g)-.5;f+=(vec2(h12(i),h12(i+5.))-.5)*.3;float an=atan(f.y,f.x),l=length(f),p=.26+.07*cos(an*5.);float s=max(.02,px*2.);float m=smoothstep(p+s,p-s,l);vec3 fl=h12(i+2.)<.5?vec3(.95,.60,.05):vec3(.95,.80,.75);float ve=smoothstep(.42+s,.42-s,l)*(1.-m)*step(.2,sin(an*3.+h12(i)*6.));c=mix(c,vec3(.03,.25,.10),ve*.85);c=mix(c,fl,m);c=mix(c,vec3(.55,.05,.03),smoothstep(.10+s,.10-s,l));}
 else if(id==19){float s=n2(u*vec2(3.,70.));c*=.88+.2*s;r=clamp(r+(s-.5)*.12,.05,1.);}
 else if(id==20){float s=fract(u.y/.11);float f=1.-smoothstep(.015,.06,px);c*=mix(.85,.62+.48*s,f);h=s*.02*f;}
 else if(id==22){vec2 i=floor(u*16.);float a=h12(i),t=sin(uT*2.2+a*40.)*.5+.5;float f=1.-smoothstep(.03,.12,px);vec2 o=fract(u*16.)-.5;c*=mix(1.,(.62+.75*a*t+1.1*step(.965,a*t+.02))*smoothstep(.56,.36,length(o)),f*.85);r=.22;}
 else if(id==23){float g=n2(u*vec2(50.,50.));c*=.94+.08*g+.06*f2(u*1.3);}
 else if(id==25||id==27){vec2 g=u+uMeio,w=g+(vec2(n2(u*2.6),n2(u*2.6+9.))-.5)*.055;float k=ladr(w,vec2(1.),.0,.030,q),a=f2(u*1.3),b=n2(u*11.);float f=1.-smoothstep(.06,.25,px);vec3 s=c*(.82+.20*h12(q)+.13*a+.05*(b-.5));s*=mix(vec3(1.),vec3(1.05,1.,.93),h12(q+7.));vec3 j=id==25?c*vec3(.50,.66,.46):c*.66;float mu=id==25?smoothstep(.62,.80,f2(u*.8+3.))*.35:0.;c=mix(mix(j,s,k),j*1.7,mu);h=(k*.02+b*.003)*f;}
 else if(id==26){vec2 g=u+uMeio;float k=ladr(g,vec2(1.),.0,.035,q),a=f2(u*2.3),cr=abs(n2(u*1.9+4.)-.5)+abs(n2(u*5.3)-.5)*.25;vec2 e=fract(g)-.5;float l=length(e),an=atan(e.y,e.x),ra=abs(fract(an/1.0472+.5)-.5)*1.0472*l;float fl=smoothstep(.030,.014,ra)*smoothstep(.27,.25,l);ra=abs(l-.15)+abs(fract(an/1.0472+.5)-.5)*.12;fl=max(fl,smoothstep(.045,.02,ra));float m=smoothstep(1.02-uGeada*1.15,1.16-uGeada*1.15,a*.75+.18+.12*smoothstep(.3,.5,max(abs(e.x),abs(e.y))));vec3 s=c*(.88+.16*a)*mix(.70,1.,k);s=mix(s,s*1.35+.03,fl*.55);vec3 ge=mix(vec3(.34,.62,.84),vec3(.52,.78,.93),smoothstep(.2,.8,a));ge=mix(ge,vec3(.92,.98,1.),clamp(smoothstep(.04,.012,cr)*.55+fl*.75+.35*smoothstep(.40,.5,max(abs(e.x),abs(e.y))),0.,1.));c=mix(s,ge*.86,m*.92);r=mix(r,.10,m);h=(k*.01+fl*.004*(1.-m))*(1.-smoothstep(.04,.2,px));}
 else if(id==28){float a=f2(u*.8),b=n2(u*6.),d=h12(u*38.);c*=mix(vec3(.80,.87,1.),vec3(1.05),a*.8+b*.2);c+=step(.985,d)*.35*(1.-smoothstep(.01,.04,px));h=(a*.10+b*.02)*(1.-smoothstep(.05,.25,px));r=.8;}
 return h;}
vec3 corJan(float s){return s<.7?vec3(1.,.60,.24):s<.9?vec3(1.,.80,.50):vec3(.62,.85,1.);}
`;
const COR = `vec3 tinta=vC.rgb*vC.rgb;
#ifdef USE_COLOR
tinta=vId>199.5?tinta*vColor.rgb*2.:tinta;
#endif
float asp=vM.x/255.,rel=0.,relX=0.,relY=0.;vec3 aN=abs(vNo);vec2 uvP=aN.y>.7?vP.xz:(aN.x>aN.z?vP.zy:vP.xy);
int pid=int(vId+.5);
if(pid>0&&pid<100){vec3 pX=dFdx(vP),pY=dFdy(vP);vec2 uX=aN.y>.7?pX.xz:(aN.x>aN.z?pX.zy:pX.xy),uY=aN.y>.7?pY.xz:(aN.x>aN.z?pY.zy:pY.xy);gPx=max(length(uX),length(uY));
 rel=padrao(pid,uvP,tinta,asp);
#ifdef DET
 relX=rel+dFdx(rel);relY=rel+dFdy(rel);
#endif
}else if(pid==0||pid==200){float m=n2(uvP*5.+vP.y*3.);tinta*=.965+.07*m;asp=clamp(asp+(m-.5)*.07,.04,1.);}
/*COR*/
diffuseColor.rgb*=tinta;`;
const RELEVO = `#include <normal_fragment_maps>
#ifdef DET
if(rel!=0.){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float l1=length(dx)*.8,l2=length(dy)*.8;float hx=clamp(relX-rel,-l1,l1),hy=clamp(relY-rel,-l2,l2);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float det=dot(dx,R1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(hx*R1+hy*R2));}
#endif
/*NOR*/`;
const EMI = `
float ln=max(uNoite,uEsc);
if(pid==17){float s=vC.a,ac=step(s,.72);totalEmissiveRadiance+=corJan(fract(s*7.7))*ac*ln*(1.1+.8*fract(s*13.))*vM.w/255.*8.;}
else if(vM.w>.5)totalEmissiveRadiance+=tinta*vM.w/255.*8.*mix(.30,1.,ln)*vPi;
/*EMI*/`;
// só entram no programa os padrões que as malhas do material usam: compila em uma fração do tempo
const enxuga = (src, pads) => { let um = true; return src.split('\n').filter(l => { const m = l.match(/^ (?:else )?if\(id==/); return !m || [...l.split('{')[0].matchAll(/id==(\d+)/g)].some(k => pads.has(+k[1])); }).map(l => { if (/^ (?:else )?if\(id==/.test(l)) { l = l.replace(/^ (?:else )?if/, um ? ' if' : ' else if'); um = false; } return l; }).join('\n'); };
export const usa = (mat, geo) => { const P = mat.userData.pads; if (!P || !geo.userData.pads) return; for (const k of geo.userData.pads) if (!P.has(k)) { P.add(k); mat.needsUpdate = true; } };
export function veste(mat, U, o = {}) {
  mat.userData.pads = new Set();
  if (o.det) (mat.defines ||= {}).DET = 1; if (o.rola) (mat.defines ||= {}).ROLA = 1;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT + (o.vDecl || '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNo=normal;vP=position;vC=aC;vM=aM;vId=aM.z;vPi=1.;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MOVE + (o.vPos || ''));
    if (o.rola) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition=ROLM vec4(transformed,1.);mvPosition.x+=rola();mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>', '#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)\nvec4 worldPosition=ROLM vec4(transformed,1.);worldPosition.x+=rola();worldPosition=modelMatrix*worldPosition;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + enxuga(PADROES, mat.userData.pads) + (o.fDecl || '')).replace('#include <color_fragment>', COR.replace('/*COR*/', o.fCor || ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=asp;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.y/255.;').replace('#include <normal_fragment_maps>', RELEVO.replace('/*NOR*/', o.fNor || '')).replace('#include <emissivemap_fragment>', EMI.replace('/*EMI*/', o.fEmi || ''));
  };
  mat.customProgramCacheKey = () => 'cen' + (o.chave || '') + (o.det ? 'd' : '') + (o.rola ? 'r' : '') + [...mat.userData.pads].sort((a, b) => a - b).join(); return mat;
}
export function criaMats(U, q) {
  const det = q !== 'baixa', novo = (o = {}, p = {}) => veste(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, envMapIntensity: .8, ...p }), U, { det, ...o });
  return { geral: novo(), rola: novo({ rola: 1 }), liso: novo({ det: false }), novo };
}

// piso da cozinha: lê uma textura pequena da planta (R = estação ou parede, G = baixo) para o sombreado de contato e a umidade
export function matPiso(U, q, planta, tex) {
  return veste(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, envMapIntensity: .7 }), U, {
    det: q !== 'baixa', chave: 'piso', u: { tPl: { value: tex }, uPl: { value: new THREE.Vector2(planta.W, planta.H) } }, vDecl: 'varying vec2 vPl;uniform vec2 uPl;', vPos: 'vPl=position.xz/uPl+.5;',
    fDecl: 'varying vec2 vPl;uniform sampler2D tPl;uniform vec2 uPl;uniform float uMare;',
    fCor: `vec4 pl=texture2D(tPl,vPl);float so=smoothstep(.10,.95,pl.r);tinta*=1.-.42*so;float bx=smoothstep(.35,.65,pl.g);float mo=bx*(.30+.70*uAlerta)*smoothstep(.30,.62,f2(vP.xz*1.3)+uAlerta*.5);tinta*=1.-.34*mo;asp=mix(asp,.12,mo*.8);`,
  });
}

// água: luz, sombra e neblina do three, com ondas, espuma e profundidade próprias. aV.x=9 marca borda? não: espuma vem de fEsp(p)
export function matAgua(U, o = {}) {
  const u = { uFundo: { value: o.fundo || new THREE.Color(.01, .05, .05) }, uRaso: { value: o.raso || new THREE.Color(.05, .2, .18) }, uEspu: { value: o.espuma || new THREE.Color(.8, .85, .8) }, uCorr: { value: new THREE.Vector2(...(o.corrente || [.3, 0])) }, uOnda: { value: o.onda ?? 1 }, uCx: { value: new THREE.Vector4(...(o.caixa || [0, 0, 0, 0])) }, uAlf: { value: 1 }, uBr: { value: o.brilho ?? .3 } };
  const m = new THREE.MeshStandardMaterial({ roughness: .1, metalness: 0, envMapIntensity: o.env ?? 1.3, transparent: !!o.transparente });
  m.userData.u = u; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT,uOnda;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uT,uOnda,uAlf,uBr,uAnda,uAlerta;uniform vec3 uFundo,uRaso,uEspu;uniform vec2 uCorr;uniform vec4 uCx;float gE;${RUIDO}
float ond(vec2 p){vec2 q=p-uCorr*(uT+uAnda);return (n2(q*vec2(.55,1.1)+uT*.13)*.55+n2(q*vec2(1.3,2.9)-uT*.21)*.3+n2(q*vec2(3.7,7.)+uT*.5)*.12)*uOnda;}
float caixa(vec2 p,vec4 c){vec2 d=abs(p-c.xy)-c.zw;return length(max(d,0.))+min(max(d.x,d.y),0.);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 pw=vW.xz;float o0=ond(pw);float lon=length(cameraPosition-vW);diffuseColor.rgb=mix(uFundo,uRaso,smoothstep(.2,.9,o0/max(uOnda,.01)));
gE=0.;if(uCx.z>0.){float d=caixa(pw,uCx);float a=sin(d*5.-uT*2.2+n2(pw*1.7)*3.);gE=smoothstep(1.1+uAlerta,.1,d)*smoothstep(.62,.80,a*.4+.5*n2(pw*3.-uCorr*uT*1.5)+.2)*.55+smoothstep(.17,.09,d+n2(pw*4.+uT*.4)*.07)*.8;gE*=smoothstep(-.45,-.12,d);}
vec2 gp=pw-uCorr*(uT+uAnda)*1.1;float cr=smoothstep(.80,.88,n2(gp*vec2(1.1,6.5)+vec2(uT*.25,0.))*.72+n2(gp*vec2(.5,.8)-uT*.1)*.34)*uBr;gE=clamp(gE+cr*${o.crista ?? '1.'},0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,uEspu,gE*.85);diffuseColor.a=max(uAlf,gE*uAlf*1.15);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.09,.7,gE);')
      .replace('#include <normal_fragment_maps>', `{float e=.05+lon*.004;float hx=(ond(pw+vec2(e,0.))-o0)/e,hz=(ond(pw+vec2(0.,e))-o0)/e;float fo=.34/(1.+lon*.018);vec3 nw=normalize(vec3(-hx*fo,1.,-hz*fo));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`);
  }; m.customProgramCacheKey = () => 'agua' + (o.crista ?? ''); return m;
}

// céu: redoma com degradê, sol/lua, nuvens cartum e estrelas
export function criaCeu(U, o) {
  const c = h => h instanceof THREE.Color ? h : new THREE.Color(), u = { ...U, cT: { value: c(o.topo) }, cM: { value: c(o.meio) }, cB: { value: c(o.base) }, cS: { value: c(o.sol) }, cN: { value: c(o.nuvem) }, dS: { value: new THREE.Vector3(...o.dir).normalize() }, k: { value: new THREE.Vector4(o.estrelas || 0, o.nuvens ?? .5, o.disco ?? .03, o.halo ?? .3) } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 vD;uniform vec3 cT,cM,cB,cS,cN,dS;uniform vec4 k;uniform float uT,uEsc;${RUIDO}
void main(){vec3 d=normalize(vD);float e=d.y;vec3 c=mix(cM,cT,smoothstep(.02,.62,e));c=mix(cB,c,smoothstep(-.06,.16,e));float s=dot(d,dS);
c+=cS*k.w*pow(max(s,0.),7.)*.55;c+=cS*smoothstep(1.-k.z*k.z,1.-k.z*k.z*.72,s)*2.6;c+=cS*pow(max(s,0.),90.)*k.w;
if(k.x>0.){vec2 q=vec2(atan(d.x,d.z)*36.,e*44.);vec2 i=floor(q);float h=h12(i);vec2 f=fract(q)-vec2(.5)-(vec2(h12(i+3.),h12(i+8.))-.5)*.7;float tw=.55+.45*sin(uT*(1.+h*3.)+h*50.);c+=vec3(.85,.9,1.)*smoothstep(.13*h,.0,length(f))*step(.62,h)*tw*k.x*smoothstep(.02,.3,e);}
if(k.y>0.&&e>-.02){vec2 q=d.xz/(e+.22)*1.5+vec2(uT*.008,0.);float a=f2(q),b=f2(q+vec2(.10,.13));float w=smoothstep(1.-k.y,1.-k.y+.10,a+.18);vec3 nc=mix(cN*.74+cM*.18,cN,smoothstep(-.05,.10,a-b+.04));c=mix(c,nc,w*smoothstep(.0,.14,e)*.92);}
gl_FragColor=vec4(c*(1.-uEsc*.9),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}` });
  const g = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), m); g.frustumCulled = false; g.renderOrder = -10; g.name = 'ceu'; return g;
}

// partículas em um desenho só. tipo: 'fumaca' | 'faisca' | 'confete' | 'vagalume' | 'folha' | 'bruma'. Posição toda em função do tempo.
export function criaPart(U, n, o) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new Float32Array(n * 4), b = new Float32Array(n * 4); for (let k = 0; k < n * 4; k++) { a[k] = Math.random(); b[k] = Math.random(); }
  if (o.origens) for (let k = 0; k < n; k++) { const p = o.origens[k % o.origens.length]; b[k * 4] = p[0]; b[k * 4 + 1] = p[1]; b[k * 4 + 2] = p[2]; b[k * 4 + 3] = p[3] ?? 1; }
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
  const T = { fumaca: 0, faisca: 1, confete: 2, vagalume: 3, folha: 4, bruma: 5, rajada: 6 }[o.tipo], u = { ...U, cor: { value: o.cor || new THREE.Color(1, 1, 1) }, cor2: { value: o.cor2 || o.cor || new THREE.Color(1, 1, 1) }, cx: { value: new THREE.Vector3(...(o.caixa || [10, 4, 10])) }, ct: { value: new THREE.Vector3(...(o.centro || [0, 0, 0])) }, tam: { value: o.tam ?? .1 }, sobe: { value: o.sobe ?? 1 }, vida: { value: o.vida ?? 3 }, alfa: { value: o.alfa ?? 1 }, deriva: { value: new THREE.Vector3(...(o.deriva || [0, 0, 0])) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: T === 1 || T === 3 ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide, uniforms: u, defines: { TP: T },
    vertexShader: `attribute vec4 aA,aB;varying vec2 vU;varying vec4 vK;uniform float uT,tam,sobe,vida;uniform vec2 uVento;uniform vec3 cx,ct,deriva;
void main(){vU=position.xy;float k=fract(uT/vida*(.75+aA.w*.5)+aA.x);vec3 p;float s=tam;float gi=0.;vK=vec4(k,aA);
#if TP==0
p=aB.xyz;p.y+=k*sobe*(.8+aA.y*.4);p.xz+=(aA.yz-.5)*(.2+k*1.1)*tam*2.+k*k*(deriva.xz+uVento*3.)*vida*.5;s*=(.35+k*1.7)*(.7+aA.z*.6)*aB.w;gi=aA.y*6.+k*1.5;
#elif TP==1
p=aB.xyz;p.y+=k*sobe*(.4+aA.y);p.xz+=(aA.yz-.5)*(.5+k*1.6)+vec2(sin(uT*3.+aA.x*40.),cos(uT*2.3+aA.y*40.))*.14*k+uVento*k*4.;s*=(1.-k)*(.5+aA.z);
#elif TP==2
p=ct+(aB.xyz-.5)*cx;p.y=ct.y+cx.y*(.5-fract(uT/vida*(.7+aA.w*.6)+aA.x));p.x+=sin(uT*1.7+aA.y*30.)*.4+uVento.x*2.;p.z+=cos(uT*1.3+aA.z*30.)*.4;s*=.6+aA.z*.8;gi=uT*(1.+aA.x*3.)+aA.y*9.;
#elif TP==3
p=ct+(aB.xyz-.5)*cx+vec3(sin(uT*.5+aA.x*40.),sin(uT*.7+aA.y*40.)*.5,cos(uT*.43+aA.z*40.))*.7;s*=.5+aA.z;
#elif TP==4
p=ct+vec3((fract(aB.x+uT*(.05+length(uVento)*.4)*(.6+aA.x)*sign(uVento.x+.001))-.5),aB.y-.5,fract(aB.z+uT*.03*uVento.y)-.5)*cx;p.y+=sin(uT*2.+aA.y*20.)*.3;gi=uT*(2.+aA.x*5.);
#elif TP==6
float an=uT*(.22+length(uVento)*.35)*(.8+aA.x*.4);if(abs(uVento.y)>abs(uVento.x)){p=ct+vec3(aB.x-.5,aB.y-.5,fract(aB.z+an*sign(uVento.y))-.5)*cx;p.x+=sin(p.z*.9+aA.y*20.)*.12;}else{p=ct+vec3(fract(aB.x+an*sign(uVento.x+.001))-.5,aB.y-.5,aB.z-.5)*cx;p.z+=sin(p.x*.9+aA.y*20.)*.12;}
#else
p=ct+(aB.xyz-.5)*cx;p.x=ct.x+(fract(aB.x+uT*deriva.x/cx.x)-.5)*cx.x;s*=.6+aA.z;
#endif
vec4 v=viewMatrix*modelMatrix*vec4(p,1.);vec2 q=position.xy;
#if TP==2||TP==4
q.y*=.6*cos(gi*1.7);
#elif TP==6
q*=vec2(1.,.06);if(abs(uVento.y)>abs(uVento.x))q=q.yx;
#endif
float cg=cos(gi),sg=sin(gi);v.xy+=mat2(cg,sg,-sg,cg)*q*s;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 vU;varying vec4 vK;uniform vec3 cor,cor2;uniform float alfa,uT,uEsc;uniform vec2 uVento;${RUIDO}
void main(){float r=length(vU),a=1.;vec3 c=mix(cor,cor2,vK.y);
#if TP==0
float b=n2(vU*2.2+vK.yz*20.)*.35;a=smoothstep(1.,.55,r+b)*smoothstep(0.,.12,vK.x)*smoothstep(1.,.45,vK.x);c=mix(c*.72,c*1.05,smoothstep(-.7,.7,vU.y+vU.x*.3));
#elif TP==1
a=smoothstep(1.,.1,r);c*=2.2;
#elif TP==2
vec3 q=fract(vec3(vK.y*7.,vK.y*7.+.33,vK.y*7.+.67));c=vK.z<.33?cor:vK.z<.66?cor2:mix(vec3(1.,.72,.06),vec3(.08,.75,.45),step(.83,vK.z));if(abs(vU.x)>.7||abs(vU.y)>.95)discard;
#elif TP==3
float p=pow(.5+.5*sin(uT*(1.+vK.z*1.5)+vK.y*40.),3.);a=(smoothstep(.35,.0,r)+exp(-r*r*5.)*.35*smoothstep(1.,.6,r))*p;c*=2.;
#elif TP==4
if(r>.9||abs(vU.y)>.5)discard;a=smoothstep(.05,.3,length(uVento));
#elif TP==6
a=pow(max(0.,1.-abs(abs(uVento.y)>abs(uVento.x)?vU.y:vU.x)),1.4)*smoothstep(1.,.2,abs(abs(uVento.y)>abs(uVento.x)?vU.x:vU.y))*smoothstep(.06,.26,length(uVento));
#else
a=smoothstep(1.,.0,r)*.5;
#endif
gl_FragColor=vec4(c,a*alfa);
#include <tonemapping_fragment>
#include <encodings_fragment>
}` });
  const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = 5; x.userData.u = u; return x;
}

// clarões no chão: luz de cogumelo, janela ou refletor caindo em volta. lista {x,y,z,r,rz?,cor}; um desenho só
export function criaHalos(U, lista, forca = .5) {
  const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, k: { value: forca } }, vertexShader: 'varying vec2 vU;varying vec3 vK;void main(){vU=position.xz;vK=instanceColor;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;varying vec3 vK;uniform float k,uEsc;void main(){float r=max(0.,1.-length(vU));gl_FragColor=vec4(vK*r*r*k*(1.-uEsc*.3),1.);}' });
  const x = new THREE.InstancedMesh(g, m, lista.length), d = new THREE.Object3D(); lista.forEach((p, i) => { d.position.set(p.x, p.y, p.z); d.scale.set(p.r, 1, p.rz ?? p.r); d.updateMatrix(); x.setMatrixAt(i, d.matrix); x.setColorAt(i, p.cor); }); x.frustumCulled = false; x.renderOrder = 1; x.name = 'halos'; x.userData.k = m.uniforms.k; return x;
}