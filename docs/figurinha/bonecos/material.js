// Vinil: um programa só para toda a trupe. Cor lisa por peça e cortes nítidos lidos de uma tabela (textura pequena por boneco).
import * as THREE from 'three';
export const COMUM = { uT: { value: 0 }, uDet: { value: 1 }, uBorda: { value: 1 } };
export const lin = c => new THREE.Color(c).convertSRGBToLinear(); // three 0.149 não converte sozinho
function base(rosto, cor) {
  const v3 = a => ({ value: new THREE.Vector3(...(a || [0, 0, 1])) }), c = a => ({ value: lin(a) }), r = rosto;
  return { ...COMUM, uSem: { value: Math.random() * 40 }, uCor: c(cor), uCorEsc: c(cor), uAcende: { value: r.acende || 0 },
    uOP: v3(r.o.P), uOU: v3(r.o.U), uOV: v3(r.o.V), uON: v3(r.o.N), uOR: { value: new THREE.Vector2(...r.o.r) }, uIrisA: c(r.irisA || '#3A1C0C'), uIrisB: c(r.irisB || '#A8642A'), uPalp: c(r.palp), uTraco: c(r.traco || '#2A1410'),
    uOl: { value: new THREE.Vector4(1, 0, 0, 1) }, uOf: { value: new THREE.Vector4(r.risco ?? .0125, r.cilio || 0, r.vesgo ?? .16, 1) }, uOlha: { value: new THREE.Vector2() },
    uBP: v3(r.b.P), uBU: v3(r.b.U), uBV: v3(r.b.V), uBN: v3(r.b.N), uBoca: { value: new THREE.Vector4(r.b.w, .6, 0, 0) }, uCorB: c('#7A1F28'), uRo: v3(r.ro.P), uCorR: c(r.corR || '#FF7D6E'), uRr: { value: new THREE.Vector4(r.ro.r, r.ro.k ?? .55, r.b.traco || .0062, r.dente ?? 1) }, uSob: { value: new THREE.Vector4(1.5, 0, r.sob?.g ?? .15, r.sob?.l ?? .46) }, uCorS: c(r.sob?.cor || '#3A1C10') };
}
const CHAMA = `float ch=aX.w;if(ch>0.){float k=ch*ch;vec3 q=position;float t=uT*2.6+uSem;transformed.x+=k*(sin(t*1.7+q.y*9.+q.z*5.)*.034+sin(t*3.1+q.y*17.)*.012);transformed.z+=k*cos(t*1.3+q.y*8.+q.x*6.)*.028;transformed.y+=k*sin(t*2.3+q.x*12.+q.z*7.)*.034;}`;
const FRAG = `
varying vec3 vP,vF,vNo;varying vec4 vM,vX;varying vec3 vI;uniform highp sampler2D uTab;uniform float uT;uniform vec3 uCor;
uniform vec3 uOP,uOU,uOV,uON,uIrisA,uIrisB,uPalp,uTraco,uBP,uBU,uBV,uBN,uCorB,uCorS;uniform vec4 uOl,uOf,uBoca,uSob,uRr;uniform vec2 uOR,uOlha;
float gRug,gMet,gOlho;vec3 gEm;
float cob(float d){float w=max(fwidth(d),.0004);return 1.-smoothstep(-w*.75,w*.75,d);}
float elip(vec2 q,vec2 r){float k=length(q/r);return k*(k-1.)/max(length(q/(r*r)),1e-4);}
vec3 roda(vec4 q,vec3 v){return v+2.*cross(cross(v,q.xyz)+q.w*v,q.xyz);}
vec4 lin4(int i){return texelFetch(uTab,ivec2(i&63,i>>6),0);}
void recortes(inout vec3 c,float px){
 for(int i=int(vI.x+.5),f=int(vI.y+.5);i<f;i++){int b=16+i*4;vec4 A=lin4(b);int t=int(A.w);float al=fract(A.w)*10.+px;vec3 p=vP;if(t>=16){t-=16;p.x=abs(p.x);}
  p-=A.xyz;if(dot(p,p)>al*al)continue;vec4 B=lin4(b+1),Q=lin4(b+2),K=lin4(b+3);vec3 q=roda(Q,p);float d=9.;
  if(t==0)d=max(elip(q.xy,B.xy),abs(q.z)-B.z);
  else if(t==1){vec3 r=B.xyz;float k=length(q/r);d=k*(k-1.)/max(length(q/(r*r)),1e-4);}
  else if(t==2)d=max(-q.z,length(p)-B.x);
  else if(t==3||t==7)d=max(abs(q.z)-B.y,length(p)-B.x);
  else if(t==4)d=max((abs(fract(q.z/B.y)-.5)-B.z/B.y)*B.y,abs(p.x)-B.x);
  else if(t==5){float u=clamp(q.x/B.x,-1.,1.),y=B.y*u*u;d=max(length(q.xy-vec2(u*B.x,y))/1.-B.z*(1.-.5*u*u),abs(q.z)-.09);}
  else if(t==6){vec2 s=q.xy/B.x;float e=max(length(s)-1.2,(abs(q.z)-B.z)*9.);float m=1.-smoothstep(-px/B.x,px/B.x,max(length(s)-.52,e));c=mix(c,c*vec3(.88,.70,.50),m);d=max(min(elip(s-vec2(-.52,.42),vec2(.42,.36)),min(elip(s-vec2(.50,.50),vec2(.44,.34)),elip(s-vec2(.02,-.66),vec2(.50,.32)))),e)*B.x;}
  else if(t==8)d=max(abs(q.z-B.x)-B.y,length(q.xy)-B.z);
  else if(t==9)d=max(abs(q.z)-B.y,B.x-vP.z);
  else if(t==10){vec2 e=vec2(abs(abs(q.x)-B.y*.5)-B.y*.5,q.y);d=max(length(vec2(min(min(abs(q.x),abs(q.x-B.y)),abs(q.x+B.y)),q.y)/vec2(1.,1.1))-.024,-q.z-.012);}
  float a=1.-smoothstep(-px*.75,px*.75,d);c=mix(c,K.rgb*(K.a>.5?uCor:vec3(1.)),a);if(B.w>=0.)gRug=mix(gRug,B.w,a);}
}
void rosto(inout vec3 c){
 {vec3 m=vF-uBP;float x=dot(m,uBU),y=dot(m,uBV),z=dot(m,uBN);if(uBoca.x>.001&&z>-.10&&vNo.z>-.2){
  float w=uBoca.x,u=x/w,cu=uBoca.y*w*.62,ab=max(0.,uBoca.z-.11)*1.1,yu=cu*(u*u-.55)+uBoca.w*u,H=ab*w*1.10,yl=yu-H*sqrt(max(0.,1.-u*u)),es=1./sqrt(1.+pow(2.*cu*u/w,2.)),s=max(max(abs(x)-w,(y-yu)*es),(yl-y)*es);
  s=min(s,length(vec2(abs(x)-w,y-cu*.45-uBoca.w*sign(x))));if(ab<.02)s=length(vec2(max(abs(x)-w,0.),(y-yu)*es));float li=uRr.z*(1.-.30*min(u*u,1.)),tr=cob(s-li),de=cob(s+li*.2);
  float lg=length(vec2(x/(w*.60),(y-yl-H*.06)/(H*.50+.0001)))-1.;vec3 f=mix(uCorB*.75,vec3(.92,.24,.27),cob(lg*w*.3)*step(.12,ab));f=mix(f,vec3(1.,.97,.90),cob(-(y-yu+min(H*.26,.018)))*step(.30,ab)*uRr.w*cob(abs(x)-w*.84));
  c=mix(c,uTraco,tr);gEm*=1.-tr;if(ab>.03)c=mix(c,f,de);gRug=mix(gRug,.3,tr);}}
 float L=vF.x>=0.?1.:-1.;vec3 q=vec3(abs(vF.x),vF.yz)-uOP;float x=dot(q,uOU)/uOR.x,y=dot(q,uOV)/uOR.y,z=dot(q,uON);
 {float r2=length(vec2(x,y)),zz=max(0.,abs(z)-.014)/uOR.x*1.1,k3=sqrt(r2*r2+zz*zz)/max(r2,.001);x*=k3;y*=k3;}
 if(z>-.14&&length(vec2(x,y))<3.){
  float R=uOR.x,r=length(vec2(x,y)),sE=(r-1.)*R,ab=uOl.x,fe=uOl.y,cc=clamp(1.-x*x,0.,1.),fch=clamp(1.-ab,0.,1.);
  float yL=mix(-1.25,-.22,fe)+.70*cc*fe,yT=mix(-.42,1.22,ab)-.34*cc*fch*(1.-fe)+uOl.z*x*(.55+.45*fch);yT=max(yT,yL);
  float s=max(sE,max((y-yT)*uOR.y,(yL-y)*uOR.y)),palp=cob(sE-.006)*smoothstep(1.,.90,min(ab,1.-fe));
  c=mix(c,uPalp,palp*smoothstep(-.05,.05,y-yT));
  float o=cob(s-.0085);
  if(uOf.y>0.){vec2 e=vec2(x,y-min(0.,yT-1.)*.7);for(int k=0;k<2;k++){float a=k==0?.78:.38;vec2 d0=vec2(cos(a),sin(a));float al=dot(e,d0),pe=abs(dot(e,vec2(-d0.y,d0.x))-(al-1.)*(al-1.)*.30);o=max(o,cob(max(pe-.15*(1.62-al)/.62,max(al-1.60,.8-al))*R));}}
  c=mix(c,uTraco,o);gEm*=1.-o;float d=cob(s+.002);vec2 g=vec2(x,y)-vec2(uOlha.x*L,uOlha.y)*vec2(.20,.16);
  float me=max(length(g*vec2(1.,.98))-.84,.80-length(g-vec2(0.,.34)));vec3 ir=mix(uIrisB,uIrisA,smoothstep(-.8,-.1,g.y));c=mix(c,ir,cob(me)*d);
  vec2 h=vec2(g.x*L,g.y);float lz=max(cob(length((h-vec2(-.30,.40))*vec2(1.,.90))-.30),.92*cob(length(h-vec2(.34,-.26))-.13))*d;c=mix(c,vec3(1.),lz);gEm+=lz*.55+ir*cob(me)*d*(1.-lz)*.12;gRug=mix(gRug,.35,o);gOlho=o;
  {vec2 b=vec2(x,y-uSob.x);float cs=cos(uSob.y),sn=sin(uSob.y);b=mat2(cs,-sn,sn,cs)*b;b.y+=b.x*b.x*.42;float hx=clamp(b.x,-uSob.w,uSob.w),sb=(length(b-vec2(hx,0.))-uSob.z*(1.-.40*smoothstep(-uSob.w,uSob.w,b.x)))*R;c=mix(c,uCorS,cob(sb));gEm*=1.-cob(sb);}
 }}
`;
const CORPO = `
gRug=vM.x;gMet=max(0.,-vX.z);gEm=vec3(0.);gOlho=0.;vec3 cc=vColor.rgb*(vM.w>.5?uCor:vec3(1.));vec3 lx=dFdx(vP),ly=dFdy(vP);float px=clamp(max(length(lx),length(ly))*.8,.0004,.02);
if(vM.z>.01){vec3 h=vec3(vP.x/1.13,(vP.y-.64)/1.13+.735,vP.z/1.13);float k=vI.z<1.5?(h.y-1.09+abs(h.x)*.42-min(h.z+.1,0.)*.65)/.50+.035*sin(h.x*38.):vI.z<2.5?(vP.y-.31)/.26:vI.z<3.5?(h.y-1.085+abs(h.x)*.30-min(h.z+.06,0.)*.75)/.46+.035*sin(h.x*34.):(-vP.z-.20)/.33;cc=mix(mix(vec3(1.,.60,.03),vec3(1.,.27,.012),1.-cob(k-.33)),vec3(.86,.055,.012),1.-cob(k-.70));gEm+=cc*vM.z*(1.+.2*sin(uT*7.+vP.y*9.));}
recortes(cc,px);if(vX.z>.5)rosto(cc);
{float B=vX.y,mm=max(max(cc.r,cc.g),max(cc.b,.02));cc*=pow(vec3(B),1.25-.65*cc/mm);}
diffuseColor.rgb=cc;
`;
const vert = s => s.replace('#include <common>', '#include <common>\nattribute vec3 aP;attribute vec4 aM,aX;varying vec3 vP,vF,vNo;varying vec4 vM,vX;varying vec3 vI;uniform float uT,uSem;uniform highp sampler2D uTab;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=aP;vF=position;vNo=normal;vM=aM;vX=aX;vI=texelFetch(uTab,ivec2(int(floor(aM.y)),0),0).xyz;' + CHAMA);
const tabelas = new Map();
export function tabela(fi) { if (tabelas.has(fi.id)) return tabelas.get(fi.id); const n = 16 + fi.tab.length / 4, H = Math.ceil(n / 64), D = new Float32Array(64 * H * 4); D.set(fi.cab, 0); D.set(fi.tab, 64); const t = new THREE.DataTexture(D, 64, H, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; tabelas.set(fi.id, t); return t }
export const uniformes = (fi, cor) => { const r = fi.rosto, u = base(r, cor); u.uTab = { value: tabela(fi) }; return u };
export function materialCorpo(u, coat = true) {
  const m = coat ? new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .4, metalness: 0, clearcoat: .5, clearcoatRoughness: .20 }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = vert(s.vertexShader); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG).replace('#include <color_fragment>', CORPO).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRug;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gMet;')
    .replace('#include <lights_fragment_begin>', '{float bo=1.-saturate(dot(normalize(vViewPosition),normal));bo*=1.-gOlho;\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-.85*gOlho;\n#endif\nmaterial.specularColor*=1.-.8*gOlho;\ntotalEmissiveRadiance+=gEm+diffuseColor.rgb*(.045+.26*pow(bo,3.2));}\n#include <lights_fragment_begin>') };
  m.customProgramCacheKey = () => 'vinil' + (coat ? 1 : 0); return m }
export function materialSombra(u) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aX;uniform float uT,uSem;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + CHAMA) }; m.customProgramCacheKey = () => 'vinil-sombra'; return m }