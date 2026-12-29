// Material único da maquete: cor, aspereza, metal, padrão e luz noturna vêm por vértice. Um só programa para quase tudo.
import * as THREE from 'three';
export const U = { uMol: { value: 0 }, uNoite: { value: 0 }, uT: { value: 0 }, uDet: { value: 1 }, uPulso: { value: 0 } };
export const RUIDO = `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const JANELA = 'vec3 corJanela(float s){return s<.8?vec3(1.,.62,.27):s<.95?vec3(1.,.80,.52):s<.98?vec3(.62,.82,1.):vec3(1.,.42,.34);}\n';
const PADROES = `
varying vec4 vM;varying vec3 vP,vNo;uniform float uNoite,uT,uDet,uPen,uPulso,uMol;
${RUIDO}
float gPx;
float rocha(vec3 p,out float ve){float a=n3(p*vec3(2.6,1.1,2.6)),b=n3(p*vec3(9.,3.2,9.)+a*2.),d=n3(p*vec3(30.,16.,30.)),e=n3(p*70.);ve=abs(b-.5)*2.;return a*.034+b*.024+d*.0075+e*.0028;}
float ladr(vec2 u,vec2 t,float amarra,float junta,out vec2 id){u/=t;float l=floor(u.y);u.x+=amarra*mod(l,2.);id=floor(u);vec2 f=abs(fract(u)-.5)*t;vec2 w=t*.5-f;return smoothstep(junta*.35,junta*1.6,min(w.x,w.y));}
// devolve altura do relevo; altera cor e aspereza
float padrao(int id,vec2 u,inout vec3 c,inout float r){
 float h=0.;vec2 q;float px=gPx;
 if(id==1){float k=ladr(u+n2(u*9.)*.008,vec2(.19,.13),.5,.010,q);float f=1.-smoothstep(.02,.07,px);k=mix(.92,k,f);c*=mix(.74,.95+.09*h12(q),k);h=k*.006*f;}
 else if(id==2){float a=n2(u*7.),b=n2(u*46.),d=n2(u*120.);c*=.90+.16*smoothstep(.42,.58,a)+.10*(b-.5);h=(b*.6+d*.4)*.005*(1.-smoothstep(.006,.03,px));r=.95;}
 else if(id==3){float t=.17,l=floor(u.y/t),f=abs(fract(u.y/t)-.5);float g=n2(vec2(u.x*3.+l*7.3,u.y*70.)),g2=n2(vec2(u.x*14.+l*3.,u.y*210.));c*=(.84+.18*g+.08*g2)*(.90+.18*h12(vec2(l,3.)));float ju=max(.045,px*9.);float s=1.-smoothstep(.5-ju,.5,f)*min(1.,.06/ju);c*=mix(.62,1.,s);h=s*.004*(1.-smoothstep(.002,.006,px));}
 else if(id==4){float k=ladr(u,vec2(.13,.058),.5,.009,q);float f=1.-smoothstep(.012,.04,px);c*=mix(vec3(1.),mix(vec3(1.28,1.24,1.2),vec3(.90+.18*h12(q)),k),f);h=k*.003*f;}
 else if(id==5){float s=abs(fract(u.x/.075)-.5)*2.,v=fract(u.y/.1);float f=1.-smoothstep(.008,.026,px);c*=mix(1.,(.74+.32*sqrt(1.-s*s*.96))*(.88+.16*v)*(.94+.12*h12(floor(u/vec2(.075,.1)))),f*.95+.05);h=(sqrt(1.-s*s*.95)*.014+v*.006)*f;}
 else if(id==6){float w=sin(u.x*9.+sin(u.y*2.)*.0)*.055,k=fract((u.y+w)/.24);float m=smoothstep(.0,.03,k)*smoothstep(.5,.47,k);c=mix(c,vec3(.075,.085,.12),m*.86);h=0.0001;}
 else if(id==7){float a=n2(u*5.),b=n2(u*90.);c*=.86+.18*a+.14*b;h=(b*.5+n2(u*vec2(12.,34.)))*.004*(1.-smoothstep(.008,.03,px));r=.96;}
 else if(id==8){float b=n2(u*110.),a=n2(u*2.7);c*=.93+.10*a+.07*(b-.5);h=b*.0012*(1.-smoothstep(.005,.02,px));r=mix(.78,.95,a);}
 else if(id==9){float a=n2(u*4.),b=n2(u*vec2(31.,6.));c*=.94+.08*a+.03*b;float k=ladr(u,vec2(.42,.3),.0,.008,q);c*=mix(.86,1.,k);h=k*.003;}
 else if(id==10){float s=sin(u.x*105.);float f=1.-smoothstep(.006,.02,px);c*=(.86+.22*n2(u*vec2(5.,2.)))*mix(1.,.86+.16*s,f);h=s*.0045*f;}
 else if(id==11){float a=n2(u*vec2(3.,2.)),b=n2(u*vec2(11.,5.)+a*3.),d=n2(u*37.);c*=.6+.38*a+.36*b+.18*(d-.5);h=(a*.03+b*.022+d*.007);r=.86;}
 else if(id==12){float k=ladr(u,vec2(.24),.0,.009,q);float f=1.-smoothstep(.02,.06,px);float t=mod(q.x+q.y,2.);c*=mix(1.,mix(.78,mix(.93,1.05,t),k),f);h=k*.004*f;r=mix(r,.38,.6);}
 else if(id==13){float b=n2(u*38.),d=n2(u*95.);c*=.84+.22*b+.10*d;h=(b*.6+d*.4)*.008*(1.-smoothstep(.01,.05,px));r=.9;}
 return h;}
${JANELA}`;
const LISO = `varying vec4 vM;varying vec3 vP,vNo;uniform float uNoite,uT,uDet,uPen,uPulso,uMol;
${RUIDO}${JANELA}`;
// opc.balanca: folhagem ao vento. opc.mola: corpo de peão que amassa e vira a cabeça
export function veste(mat, opc = {}) {
  const prop = { uPen: { value: 0 }, ...(opc.u || {}) }; mat.userData.u = prop;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, prop);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aM;varying vec4 vM;varying vec3 vP,vNo;uniform float uT;${opc.decl || ''}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vNo=normal;vP=position;vM=aM;${opc.nor || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
${opc.pos || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (opc.liso ? LISO : PADROES)).replace('#include <color_fragment>', opc.liso ? `#include <color_fragment>
float asp=vM.x;if(uDet>.5){float m=n3(vP*17.),m2=n3(vP*71.);diffuseColor.rgb*=.975+.04*m+.01*m2;asp=clamp(asp+(m-.5)*.05,.03,1.);}
${opc.cor || ''}` : `#include <color_fragment>
float asp=vM.x;float rel=0.,relX=0.,relY=0.;vec3 aN=abs(vNo);vec2 uvP=aN.y>.62?vP.xz:(aN.x>aN.z?vP.zy:vP.xy);
{int id=int(-vM.z+.5);vec3 pX=dFdx(vP),pY=dFdy(vP);vec2 uX=aN.y>.62?pX.xz:(aN.x>aN.z?pX.zy:pX.xy),uY=aN.y>.62?pY.xz:(aN.x>aN.z?pY.zy:pY.xy);gPx=max(length(uX),length(uY));
 if(id>0)for(int k=0;k<3;k++){if(k>0&&uDet<.5)break;vec3 cz=diffuseColor.rgb;float rz=asp,h;if(id==11||id==14){float v;vec3 q=vP+(k==1?pX:k==2?pY:vec3(0.));h=rocha(q,v);cz*=.86+h*2.6;h*=.42;rz=.88;if(id==14){float a=n3(q*5.5),b=n3(q*23.),m=smoothstep(.27,.36,vNo.y+(a-.5)*.22+(b-.5)*.04)*smoothstep(-.20,-.08,q.y+(a-.5)*.1);cz=mix(cz,mix(vec3(.075,.250,.030),vec3(.190,.400,.055),smoothstep(.35,.65,a*.7+b*.3)),m);h=mix(h,.02+b*.012,m);}}else h=padrao(id,uvP+(k==1?uX:k==2?uY:vec2(0.)),cz,rz);if(k==0){rel=h;diffuseColor.rgb=cz;asp=rz;}else if(k==1)relX=h;else relY=h;}
 else if(uDet>.5){float m=n3(vP*17.),m2=n3(vP*71.);diffuseColor.rgb*=.975+.04*m+.01*m2;asp=clamp(asp+(m-.5)*.05,.03,1.);}}
if(uPen>.001){float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(.62,.6,.66)+.012,uPen*.88);}
${opc.cor || ''}`).replace('#include <roughnessmap_fragment>', 'float mol=uMol*smoothstep(.55,.95,vNo.y);diffuseColor.rgb*=1.-mol*.30;float roughnessFactor=asp*mix(1.,.34,mol);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.y;')
      .replace('#include <normal_fragment_maps>', opc.liso ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
if(rel!=0.&&uDet>.5){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float lim1=length(dx)*.9,lim2=length(dy)*.9;float hx=clamp(relX-rel,-lim1,lim1),hy=clamp(relY-rel,-lim2,lim2);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float det=dot(dx,R1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(hx*R1+hy*R2)*1.6);}`)
      .replace('#include <emissivemap_fragment>', `
if(vM.z>0.){float s=vM.w;if(vM.z<=1.){float acesa=smoothstep(s*.62+.12,s*.62+.24,uNoite)*step(fract(s*7.31),.9);totalEmissiveRadiance+=corJanela(fract(s*3.7))*acesa*vM.z*(1.15+.7*fract(s*13.))*(1.-uPen);}
 else totalEmissiveRadiance+=vColor.rgb*(vM.z-1.)*mix(.12,1.,uNoite)*(1.-uPen*.9);}
totalEmissiveRadiance+=vColor.rgb*vM.y*uNoite*.10*(1.+max(0.,normal.y)*1.6);`);
  };
  mat.customProgramCacheKey = () => 'mq' + (opc.chave || '');
  return mat;
}
export const cidade = (o = {}) => veste(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: 0, envMapIntensity: 1 }), o);
export const esmalte = (o = {}) => veste(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, metalness: 0, clearcoat: 1, clearcoatRoughness: .1 }), { chave: 'esm', liso: true, ...o });
export const BALANCO = { chave: 'vento', pos: `{vec3 b=vec3(0.);
#ifdef USE_INSTANCING
b=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);
#endif
float a=max(0.,position.y);transformed.x+=sin(uT*1.3+b.x*2.+b.z)*a*a*.03+sin(uT*3.1+position.z*9.+b.x)*a*.006;transformed.z+=cos(uT*1.1+b.z*2.)*a*a*.022;}` };
