// Efeitos do jogo em 4 desenhos: partículas, chamas, marcas de chão e placas (balões e relógios de preparo).
// Partícula: a conta do voo é feita na placa de vídeo, em função do tempo. Custa só ao nascer, e é igual em qualquer taxa de quadros.
// Tudo em coordenadas do MAPA (o grupo pai já desloca).
import * as THREE from 'three';
import { RUIDO, lin } from './materiais.js';
import { folha } from './pinta.js';
export const P = { fumaca: 0, vapor: 1, chama: 2, faisca: 3, estrela: 4, confete: 5, gota: 6, lasca: 7, moeda: 8, sabao: 9, brilho: 10, folha: 11, vento: 12, risco: 13, po: 14, neve: 15 };
export const C = { anel: 0, alvo: 1, onda: 2, aura: 3, mira: 4, clarao: 5, sombra: 6, perigo: 7, seta: 8, vaga: 9, giro: 10 };
export const B = { relogio: 0, balao: 1, alerta: 2, erro: 3, ponto: 4, certo: 5, cheio: 6 };
const rnd = Math.random, TAU = Math.PI * 2, quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const premult = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false };

const PV = `attribute vec4 a0,a1,a2,a3,a4;uniform float t;uniform vec2 vento;uniform vec3 lz;varying vec2 vU;varying vec4 vC;varying vec4 vI;varying vec3 vL;
void main(){float id=t-a0.w,k=id/a1.w;if(id<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
float tp=floor(a4.x+.5),dr=max(a3.w,.001),f=(1.-exp(-dr*id))/dr;vec3 p=a0.xyz+a1.xyz*f+vec3(0.,-.5*a3.z*id*id,0.);vec3 ve=a1.xyz*exp(-dr*id)-vec3(0.,a3.z*id,0.);
float leve=(tp<1.5||tp==9.||tp==11.||tp>13.5)?1.:tp==2.?.5:tp==5.?.7:.0;p.xz+=vento*leve*id*(.6+.7*min(id,1.5));
if(tp==5.||tp==11.){p.x+=sin(id*4.+a4.y*9.)*.09;p.z+=cos(id*3.3+a4.y*7.)*.07;}if(tp==15.){p.x+=sin(id*1.3+a4.y*6.)*.16;p.z+=cos(id*1.1+a4.y*4.)*.10;}if(tp==9.)p.xy+=vec2(sin(id*5.+a4.y*9.),cos(id*4.+a4.y*5.))*.03;
bool chao=false;if(a4.w>-50.&&p.y<a4.w){p.y=a4.w+.012;chao=true;ve=vec3(0.);}
float s=mix(a3.x,a3.y,tp<1.5||tp==14.?1.-(1.-k)*(1.-k):k);s*=smoothstep(0.,.05,k+.001);if(tp>=5.&&tp<=8.)s*=1.-smoothstep(.85,1.,k);
vec4 m=modelViewMatrix*vec4(p,1.);vec2 q=position.xy;float r=a4.y+a4.z*(chao?min(id,.6):id);
if(tp==3.||tp==12.||(tp==6.&&!chao)){vec3 w=(modelViewMatrix*vec4(ve,0.)).xyz;float l=length(w.xy);vec2 d=l>.001?w.xy/l:vec2(0.,1.);float e=1.+min(tp==6.?1.2:7.,l*(tp==12.?1.6:tp==6.?.18:.7));q=vec2(q.x,q.y*e);q=vec2(q.x*d.y+q.y*d.x,-q.x*d.x+q.y*d.y);}
else{float c=cos(r),n=sin(r);if(tp==5.||tp==11.)q.y*=max(.18,abs(cos(id*7.+a4.y*3.)));if(tp==8.)q.x*=max(.12,abs(cos(id*9.+a4.y)));q=vec2(q.x*c-q.y*n,q.x*n+q.y*c);if(chao&&tp!=6.)q.y*=.6;if(chao&&tp==6.)q*=vec2(1.5,.55);}
m.xy+=q*s;m.z+=s*(tp<2.5?.7:.2);gl_Position=projectionMatrix*m;vU=position.xy;vC=a2;vI=vec4(tp,k,a4.y,s);vL=normalize((viewMatrix*vec4(lz,0.)).xyz);}`;
const PF = `varying vec2 vU;varying vec4 vC;varying vec4 vI;varying vec3 vL;uniform vec3 amb,sol;${RUIDO}
float estr(vec2 p,float n){float a=atan(p.x,p.y),s=6.28318/n;a=abs(mod(a+s*.5,s)-s*.5);float r=length(p);vec2 q=r*vec2(sin(a),cos(a));vec2 e=vec2(sin(s*.5),cos(s*.5))*.47;vec2 A=vec2(0.,.92);vec2 d=e-A;return (q.y-A.y)*d.x-(q.x-A.x)*d.y;}
void main(){int tp=int(vI.x+.5);float k=vI.y,r=length(vU);vec3 c=vC.rgb;float a=vC.a;vec3 luz=amb*1.25+sol*.95;
if(tp==0||tp==1||tp==14){if(r>1.)discard;float n=n2(vU*1.9+vI.z*17.+vec2(0.,-k*1.2))*.65+n2(vU*4.6+vI.z*31.)*.35;float d=smoothstep(1.,tp==1?.0:.35,r+(n-.5)*(tp==1?.5:.75));vec3 N=normalize(vec3(vU+(n-.5)*.9,sqrt(max(.05,1.-r*r))));float l=dot(N,vL)*.5+.5;c*=tp!=0?luz*(1.05+.35*l):amb*(1.0+.45*N.y)+sol*l*l*.95;a*=d*(1.-smoothstep(tp==1?.25:.45,1.,k))*smoothstep(0.,.10,k);gl_FragColor=vec4(c*a,a);return;}
if(tp==15){float w=(1.-smoothstep(.35,1.,r))*smoothstep(0.,.06,k)*(1.-smoothstep(vI.w>.045?.25:.9,1.,k));if(vI.w>.045)w*=.45+.9*n2(vU*2.2+vI.z*17.-vec2(0.,k*1.4));if(w<.01)discard;a*=min(w,1.);gl_FragColor=vec4(c*(amb*.4+sol*.3+.85)*a,a);return;}
if(tp==2){vec2 p=vU;p.y=p.y*.9+.12;float n=n2(p*vec2(2.6,1.7)+vec2(vI.z*13.,-k*5.));float d=length(vec2(p.x*(1.1+.7*max(p.y,0.)),p.y))+(n-.5)*.55;float h=1.-smoothstep(.15,.85,d);if(h<.01)discard;vec3 f=mix(vec3(1.2,.06,.01),vec3(2.6,.62,.04),smoothstep(.12,.55,h));f=mix(f,vec3(3.6,2.0,.35),smoothstep(.70,1.,h));float e=(1.-smoothstep(.45,1.,k));h*=e*vC.a;gl_FragColor=vec4(f*c*h,h*.55);return;}
if(tp==3){float w=max(0.,1.-abs(vU.x))*max(0.,1.-vU.y*vU.y);w=w*w*(1.-k*k);gl_FragColor=vec4(c*w*3.2*a,w*.25);return;}
if(tp==4){float e=estr(vU,5.),f=fwidth(e)+.001;float q=1.-smoothstep(-f,f,e-.0),b=1.-smoothstep(-f,f,e+.11);if(q<.01)discard;c=mix(c*.28,c*(1.+.35*vU.y+.5*smoothstep(.55,.0,length(vU-vec2(-.15,.2)))),b)*1.25;a*=q*(1.-smoothstep(.8,1.,k));gl_FragColor=vec4(c*a,a);return;}
if(tp==5){if(abs(vU.y)>.62||abs(vU.x)>.92)discard;c*=luz*(.75+.5*abs(sin(vI.z*9.+k*30.)));gl_FragColor=vec4(c,1.)*a;return;}
if(tp==6){float q=1.-smoothstep(.75,.95,r);if(q<.01)discard;float h=smoothstep(.42,.1,length(vU-vec2(-.3,.36)));c=c*luz*(.72+.45*vU.y)+h*.9;a*=q;gl_FragColor=vec4(c*a,a);return;}
if(tp==7){vec2 p=abs(vU);float e=max(p.x*.95+p.y*.32,p.y*1.15);if(e>.86)discard;c*=luz*(vU.y*.35+vU.x*.12+.95);c=mix(c*.55,c,1.-smoothstep(.66,.84,e));gl_FragColor=vec4(c,1.)*a;return;}
if(tp==8){if(r>.95)discard;float b=smoothstep(.70,.78,r);c=mix(vec3(1.,.62,.10),vec3(1.4,.92,.26),b);float s=step(abs(vU.x),.10)*step(abs(vU.y),.42);c=mix(c,vec3(.62,.30,.03),s*.8);c*=luz*(.9+.4*vU.y);c+=vec3(1.4,1.1,.6)*smoothstep(.16,.0,abs(vU.x+vU.y-1.1+fract(k*3.)*2.6))*.9;gl_FragColor=vec4(c,1.);return;}
if(tp==9){if(r>.98)discard;float b=smoothstep(.55,.95,r);float h=smoothstep(.26,.08,length(vU-vec2(-.36,.42)))+.5*smoothstep(.16,.05,length(vU-vec2(.36,-.40)));a*=(b*.62+.10+h)*(1.-step(.96,k));c=mix(c,vec3(.75,.9,1.)+.3*cos(vU.xyx*3.+vec3(0.,2.,4.)),.4);gl_FragColor=vec4(c*a*luz,a);return;}
if(tp==10){vec2 p=abs(vU);float s=max(0.,1.-r)*(.035/(p.x*p.y*6.+.03));s=min(s,1.6)*max(0.,1.-r)*sin(3.1416*min(1.,k*1.1+.1));gl_FragColor=vec4(c*s*2.6*a,s*.2);return;}
if(tp==11){vec2 p=vU;float e=abs(p.x)*1.9+p.y*p.y-.9;if(e>0.)discard;c*=luz*(.8+.3*vU.y)*(1.-.4*smoothstep(.06,.0,abs(p.x)));gl_FragColor=vec4(c,1.)*a;return;}
if(tp==12){float w=pow(max(0.,1.-abs(vU.x)),2.)*max(0.,1.-vU.y*vU.y)*sin(3.1416*k)*a;gl_FragColor=vec4(c*w,w);return;}
if(tp==13){float w=smoothstep(.16*(1.-abs(vU.y)),.0,abs(vU.x+vU.y*vU.y*.22-.1))*(1.-k);gl_FragColor=vec4(c*w*2.*a,w*a);return;}
discard;}`;

// chamas presas numa estação: língua de fogo com contorno escuro, para se ler como perigo sobre qualquer fundo
const FV = `attribute vec4 b0,b1;uniform float t;varying vec2 vU;varying vec2 vD;void main(){vD=b1.xy;vec4 m=modelViewMatrix*vec4(b0.xyz,1.);vec3 up=normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz);float s=b0.w;vec2 q=position.xy;q.y=q.y*.5+.5;m.xyz+=vec3(q.x*s*.62,0.,0.)+up*q.y*s*1.45;m.z+=b1.z;gl_Position=projectionMatrix*m;vU=vec2(position.x,q.y);}`;
const FF = `uniform float t;varying vec2 vU;varying vec2 vD;${RUIDO}void main(){float s=vD.x,T=t*1.25+s*7.;vec2 p=vU;float w=(n2(vec2(p.y*2.4-T*2.3,s*9.))-.5)*.75*p.y;p.x+=w;float n=n2(vec2(p.x*3.1+s*5.,p.y*2.5-T*2.8))*.62+n2(vec2(p.x*7.+s*3.,p.y*5.4-T*5.2))*.38;
float larg=(.88*pow(max(1.-p.y,0.),.62))*smoothstep(-.10,.20,p.y);float d=larg-abs(p.x)+(n-.52)*.74*(.32+p.y);float a=smoothstep(.0,.07,d);if(a<.01)discard;
vec3 c=vec3(.50,.025,.01);c=mix(c,vec3(2.3,.30,.02),smoothstep(.05,.13,d));c=mix(c,vec3(3.8,1.25,.07),smoothstep(.20,.30,d));c=mix(c,vec3(5.2,3.3,.8),smoothstep(.42,.60,d));a*=vD.y;gl_FragColor=vec4(c*a,a*.93);}`;

const MV = `attribute vec4 b0,b1,b2;varying vec2 vU;varying vec4 vC;varying vec4 vI;void main(){float c=cos(b2.y),s=sin(b2.y);vec2 q=vec2(position.x,-position.y);if(b2.x>8.5&&b2.x<9.5)q.y*=b2.z;q=vec2(q.x*c+q.y*s,-q.x*s+q.y*c)*b0.w;vec4 m=modelViewMatrix*vec4(b0.xyz+vec3(q.x,0.,q.y),1.);gl_Position=projectionMatrix*m;vU=position.xy;vC=b1;vI=b2;}`;
const MF = `uniform float t;varying vec2 vU;varying vec4 vC;varying vec4 vI;${RUIDO}
float an(float r,float m,float w){float f=fwidth(r);return 1.-smoothstep(w-f,w+f,abs(r-m));}
void main(){int tp=int(vI.x+.5);float r=length(vU),g=atan(vU.x,vU.y);vec3 c=vC.rgb;float a=0.,e=0.;
if(tp==0){float f=fwidth(r);a=an(r,.72,.105);float b=an(r,.72,.16)-a;float s=1.-smoothstep(-f,f,abs(vU.x)*.9+(-vU.y)-1.0+.0);float ponta=step(vU.y,-.70)*(1.-smoothstep(-f,f,abs(vU.x)*1.05+(-vU.y-.70)-.28));a=max(a,ponta);c=c*mix(.9,1.6,vI.z);c=mix(c,c*.18,clamp(b,0.,1.)*(1.-a));a=max(a,b*.55);a=max(a,(1.-smoothstep(.3,.7,r))*.20*(.4+vI.z));}
else if(tp==1){vec2 p=abs(vU);float f=fwidth(p.x);float q=length(max(p-.62,0.))+min(max(p.x-.62,p.y-.62),0.)-.22;float l=1.-smoothstep(.055-f,.055+f,abs(q));float cant=smoothstep(.30,.36,min(p.x,p.y));float s=1.-smoothstep(.12-f,.12+f,abs(q));l*=cant;s*=cant;a=max(l,s*.55);c=mix(c*.12,c*1.5+.25,l);e=.25*l;}
else if(tp==2){float w=vI.z;a=an(r,.90-.0*w,.085*(1.-w)+.012)*(1.-w);a+=smoothstep(.45,.9,r)*step(r,.9)*.22*(1.-w);e=.4;}
else if(tp==3){if(r>1.)discard;float b=an(r,.94,.022);float w=0.;int j=int(vI.w+.5);float G=g+t*.7;
 if(j==0){float z=fract(g*6./6.2832+r*1.3-t*1.6);w=smoothstep(.62,.95,z)*smoothstep(.2,.9,r);}
 else if(j==1){float z=abs(fract(G*10./6.2832)-.5);w=smoothstep(.13,.05,z)*smoothstep(.55,.62,r)*(1.-smoothstep(.80,.86,r));}
 else if(j==2){float n=n2(vec2(g*2.6,r*4.-t*2.2))*n2(vec2(g*5.+3.,r*3.-t*3.));w=smoothstep(.16,.42,n)*smoothstep(.1,.9,r);}
 else if(j==3){w=an(fract(r*2.6-t*.45),.5,.10)*(1.-r)*1.4;}
 else{float z=abs(fract(G*7./6.2832)-.5)*2.;w=1.-smoothstep(.0,.10,abs(r-(.52+.2*z)));}
 a=(b*.8+w*.42+.13*r*r)*vC.a;c*=1.35;e=.35;}
else if(tp==4){a=an(r,.70,.10)+an(r,.26+.08*sin(t*9.),.09);float z=abs(fract(g*4./6.2832+t*.35)-.5);a*=mix(1.,step(.14,z),step(.5,r));float s=an(r,.70,.16);c=mix(c*.15,c*1.5+.15,min(a,1.));a=max(a,s*.45);e=.2;}
else if(tp==5){a=pow(max(0.,1.-r),2.);gl_FragColor=vec4(c*a*vC.a,0.);return;}
else if(tp==6){a=pow(max(0.,1.-r),1.3)*.8;}
else if(tp==7){float z=fract((vU.x+vU.y)*2.2-t*.9);vec2 p=abs(vU);float m=max(p.x,p.y);float f=fwidth(m);a=(1.-smoothstep(.94-f,.94,m))*(step(.5,z)*.55+.12)+an(m,.90,.04)*.8;a*=.55+.45*sin(t*9.);e=.2;}
else if(tp==8){vec2 p=vU;float z=p.y+abs(p.x)*.8-.25,f=fwidth(z);a=(1.-smoothstep(.20-f,.20+f,abs(z)))*(1.-smoothstep(.66,.70,abs(p.x)));float s=(1.-smoothstep(.32-f,.32+f,abs(z)))*(1.-smoothstep(.78,.82,abs(p.x)));c=mix(c*.12,c*1.35,a);a=max(a,s*.6);e=.15;}
else if(tp==10){if(r>1.)discard;float z=fract(g*3./6.2832-r*1.15+t*1.9),fz=.05,x=smoothstep(0.,fz,z)*(1.-smoothstep(.42,.42+fz,z))*smoothstep(.16,.34,r)*(1.-smoothstep(.86,.90,r)),b=an(r,.945,.035);a=max(x*.80,b);float so=an(r,.93,.075);c=mix(c*.14,c*1.15,a);a=max(a,max(so*.5,.16*r));e=.15;}
else{vec2 h=vec2(1.,vI.z)*vI.w,p=vU*h,d=h-abs(p);float m=min(d.x,d.y),f=fwidth(m)+.001,l=d.x<d.y?p.y:p.x;float tr=step(.5,fract(l*1.6-t*1.5));float ca=step(max(d.x,d.y),.55);float bo=smoothstep(.03-f,.03+f,m)*(1.-smoothstep(.13-f,.13+f,m)),so=1.-smoothstep(.17-f,.17+f,m);float x=bo*max(tr,ca);float li=step(.5,fract((p.x+p.y)*.9-t*.5));c=mix(c*.12,c*1.4,max(x,step(.17,m)));a=max(max(x,so*.55),step(.17,m)*(.12+.13*li));e=.1;}
a=clamp(a,0.,1.)*vC.a;if(a<.004)discard;gl_FragColor=vec4(c*a,a*(1.-e));}`;

const BV = `attribute vec4 b0,b1,b2;uniform float alt;varying vec2 vU;varying vec4 vC;varying vec4 vI;varying float vP;void main(){vec4 m=modelViewMatrix*vec4(b0.xyz,1.);m.xy+=position.xy*b0.w;gl_Position=projectionMatrix*m;gl_Position.z=gl_Position.w*-.9;vU=position.xy;vC=b1;vI=b2;vP=b0.w*alt/-m.z;}`;
const BF = `uniform float t;uniform sampler2D atlas;varying vec2 vU;varying vec4 vC;varying vec4 vI;varying float vP;
float cx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float su(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
void main(){int tp=int(vI.x+.5);float r=length(vU),f=1.3/max(vP,4.);vec3 c=vC.rgb;float a=0.;
if(tp==0){a=1.-smoothstep(.94-f,.94+f,r);if(a<.01)discard;float g=atan(vU.x,vU.y)/6.28318;if(g<0.)g+=1.;float d=(1.-smoothstep(.80-f,.80+f,r));float pr=vI.y;float ch=step(g,pr);vec3 k=mix(vec3(.10,.045,.03),mix(c*.95,c*1.35,vU.y*.5+.5),ch*d);k=mix(k,vec3(.95,.90,.80),d*(1.-ch)*.90);k=mix(k,k*.25,(1.-smoothstep(.0,f*2.,abs(r*sin((g-pr)*6.28318))))*d*step(.02,pr)*step(cos((g-pr)*6.28318),1.)*step(0.,cos((g-pr)*6.28318)));c=k;}
else if(tp==1){vec2 p=vU;float q=cx(p-vec2(0.,.12),vec2(.80,.72),.34);vec2 w=p-vec2(0.,-.60);float z=max(abs(w.x)*.95+(-w.y)*.55-.17,-w.y-.33);z=max(z,w.y-.2);q=su(q,z,.10);a=1.-smoothstep(-f,f,q-.055);if(a<.01)discard;float d=1.-smoothstep(-f,f,q+.055);vec3 k=mix(c*.9,vec3(1.02,.98,.90),d);
 if(vI.y>=0.){vec2 u=(p-vec2(0.,.12))/.62;if(max(abs(u.x),abs(u.y))<1.){float i=vI.y;vec2 cel=vec2(mod(i,8.),floor(i/8.));vec2 uv=(cel+vec2(u.x*.5+.5,.5-u.y*.5))/8.;vec4 x=texture2D(atlas,vec2(uv.x,1.-uv.y));x.rgb=pow(max(x.rgb,vec3(0.)),vec3(2.2));k=mix(k,x.rgb*1.05,x.a);}}c=k;}
else if(tp==2){vec2 p=vU;p.y+=.12;float q=max(abs(p.x)*.88+p.y*.5-.42,-p.y-.62)-.12;a=1.-smoothstep(-f,f,q-.10);if(a<.01)discard;float d=1.-smoothstep(-f,f,q+.02);float x=min(cx(p-vec2(0.,-.05),vec2(.085,.27),.08),length(p-vec2(0.,-.50))-.10);vec3 k=mix(vec3(.10,.02,.015),c*1.25,d);c=mix(k,vec3(.10,.02,.015),1.-smoothstep(-f,f,x));}
else if(tp==3){vec2 p=abs(vU);float q=max(abs(p.x-p.y)*.7071-.15,max(p.x,p.y)-.72);a=1.-smoothstep(-f,f,q-.12);if(a<.01)discard;c=mix(vec3(.13,.02,.015),c*1.2,1.-smoothstep(-f,f,q));}
else if(tp==4){a=1.-smoothstep(.9-f,.9+f,r);c=mix(c*.2,c*1.35+.1,1.-smoothstep(.60-f,.60+f,r));}
else if(tp==5){vec2 p=vU;float q=min(cx(mat2(.7071,.7071,-.7071,.7071)*(p-vec2(-.36,-.18)),vec2(.36,.13),.06),cx(mat2(.7071,-.7071,.7071,.7071)*(p-vec2(.18,.05)),vec2(.72,.13),.06));a=1.-smoothstep(-f,f,q-.12);if(a<.01)discard;c=mix(vec3(.02,.10,.03),c*1.25,1.-smoothstep(-f,f,q));}
else{float g=atan(vU.x,vU.y);float q=r-(.62+.10*cos(g*8.+t*2.));a=1.-smoothstep(-f,f,q-.12);if(a<.01)discard;c=mix(c*.18,c*1.3+.15*vU.y,1.-smoothstep(-f,f,q));}
a*=vC.a;gl_FragColor=vec4(c*a,a);}`;

// lista refeita a cada quadro, sem criar objeto: cresce num vetor fixo
class Lista {
  constructor(pai, max, vs, fs, u, nAt, ordem, teste = true) {
    this.max = max; this.n = 0; this.g = quad(); this.at = []; for (let k = 0; k < nAt; k++) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('b' + k, a); this.at.push(a); }
    this.m = new THREE.ShaderMaterial({ ...premult, depthTest: teste, uniforms: u, vertexShader: vs, fragmentShader: fs, extensions: { derivatives: true }, side: THREE.DoubleSide }); this.o = new THREE.Mesh(this.g, this.m); this.o.frustumCulled = false; this.o.renderOrder = ordem; this.g.instanceCount = 0; pai.add(this.o);
  }
  fim() { this.g.instanceCount = this.n; for (let k = 0; k < this.at.length; k++) { const a = this.at[k]; a.updateRange.offset = 0; a.updateRange.count = this.n * 4; if (this.n) a.needsUpdate = true; } this.n = 0; }
}
export function criaEfeitos(pai) {
  const u = { t: { value: 0 }, vento: { value: new THREE.Vector2() }, lz: { value: new THREE.Vector3(0, 1, 0) }, amb: { value: new THREE.Color(.5, .5, .5) }, sol: { value: new THREE.Color(1, 1, 1) } }, N = 2600; let cur = 0, ini = -1, qtd = 0, k = 1;
  const g = quad(), dados = new Float32Array(N * 20), ib = new THREE.InstancedInterleavedBuffer(dados, 20, 1); ib.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < 5; i++) g.setAttribute('a' + i, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)); for (let i = 0; i < N; i++) { dados[i * 20 + 3] = -99; dados[i * 20 + 7] = .01; } g.instanceCount = N;
  const mp = new THREE.ShaderMaterial({ ...premult, uniforms: u, vertexShader: PV, fragmentShader: PF, extensions: { derivatives: true } }), op = new THREE.Mesh(g, mp); op.frustumCulled = false; op.renderOrder = 8; pai.add(op);
  const chao = new Lista(pai, 160, MV, MF, { t: u.t }, 3, 3); chao.m.polygonOffset = true; chao.m.polygonOffsetFactor = -4; chao.m.polygonOffsetUnits = -8; const fogo = new Lista(pai, 96, FV, FF, { t: u.t }, 2, 7), at = atlas(), placa = new Lista(pai, 96, BV, BF, { t: u.t, atlas: { value: at.tex }, alt: { value: 900 } }, 3, 20, false);
  const cores = new Map(), COR = c => { let v = cores.get(c); if (!v) { v = lin(c); cores.set(c, v); } return v; };
  // nasce uma partícula. cor: texto. piso: altura em que ela para (-99 = atravessa)
  function solta(tipo, x, y, z, vx, vy, vz, vida, s0, s1, cor, a = 1, grav = 0, arr = 0, piso = -99, atraso = 0, giro = 0) {
    const c = COR(cor), j = cur * 20, d = dados; d[j] = x; d[j + 1] = y; d[j + 2] = z; d[j + 3] = u.t.value + atraso; d[j + 4] = vx; d[j + 5] = vy; d[j + 6] = vz; d[j + 7] = vida; d[j + 8] = c.r; d[j + 9] = c.g; d[j + 10] = c.b; d[j + 11] = a; d[j + 12] = s0; d[j + 13] = s1; d[j + 14] = grav; d[j + 15] = arr; d[j + 16] = tipo; d[j + 17] = rnd() * TAU; d[j + 18] = giro; d[j + 19] = piso; if (ini < 0) ini = cur; qtd++; cur = (cur + 1) % N;
  }
  // anéis e clarões que nascem de um evento e somem sozinhos
  const PU = Array.from({ length: 48 }, () => ({ on: false, tp: 0, x: 0, y: 0, z: 0, t0: 0, dur: 1, a: 0, b: 1, cor: '#fff', f: 1, placa: false, extra: 0 })); let pc = 0;
  function pulso(tp, x, y, z, dur, a, b, cor, f = 1, extra = 0, atraso = 0) { const p = PU[pc = (pc + 1) % PU.length]; p.on = true; p.tp = tp; p.x = x; p.y = y; p.z = z; p.t0 = u.t.value + atraso; p.dur = dur; p.a = a; p.b = b; p.cor = cor; p.f = f; p.placa = false; p.extra = extra; }
  function pula(tp, x, y, z, dur, s, cor, extra = 0) { pulso(tp, x, y, z, dur, s, s, cor, 1, extra); PU[pc].placa = true; }
  const marca = (tp, x, y, z, s, cor, a = 1, giro = 0, e1 = 0, e2 = 0) => { if (chao.n >= chao.max) return; const j = chao.n++ * 4, [p, q, r] = chao.at, c = COR(cor); poe(p.array, j, x, y, z, s); poe(q.array, j, c.r, c.g, c.b, a); poe(r.array, j, tp, giro, e1, e2); };
  const placas = (tp, x, y, z, s, cor, a = 1, e1 = 0) => { if (placa.n >= placa.max) return; const j = placa.n++ * 4, [p, q, r] = placa.at, c = COR(cor); poe(p.array, j, x, y, z, s); poe(q.array, j, c.r, c.g, c.b, a); poe(r.array, j, tp, e1, 0, 0); };
  const poe = (v, j, a, b, c, d) => { v[j] = a; v[j + 1] = b; v[j + 2] = c; v[j + 3] = d; };
  const chama = (x, y, z, s, semente, a = 1, frente = 0) => { if (fogo.n >= fogo.max) return; const j = fogo.n++ * 4; poe(fogo.at[0].array, j, x, y, z, s); poe(fogo.at[1].array, j, semente, a, frente, 0); };
  return {
    u, solta, pulso, pula, marca, placas, chama, cor: COR, icone: at.icone, atlas: at, get nivel() { return k; }, set nivel(v) { k = v; },
    // n partículas espalhadas a partir de um ponto. forca lateral, sobe
    jorro(tipo, n, x, y, z, forca, sobe, vida, s0, s1, cor, o = VAZIO) { n = Math.max(1, Math.round(n * k)); for (let i = 0; i < n; i++) { const a = rnd() * TAU, f = forca * (.35 + rnd() * .75), c = typeof cor === 'string' ? cor : cor[i % cor.length]; solta(tipo, x + Math.cos(a) * (o.raio || .06), y + (o.alto || 0) * rnd(), z + Math.sin(a) * (o.raio || .06), Math.cos(a) * f + (o.vx || 0), sobe * (.55 + rnd() * .7), Math.sin(a) * f + (o.vz || 0), vida * (.7 + rnd() * .6), s0 * (.7 + rnd() * .6), s1, c, o.a ?? 1, o.grav || 0, o.arr || 0, o.piso ?? -99, (o.atraso || 0) * rnd(), (rnd() - .5) * (o.giro || 0)); } },
    passo(t, alt) {
      u.t.value = t; placa.m.uniforms.alt.value = alt;
      for (let i = 0; i < PU.length; i++) { const p = PU[i]; if (!p.on) continue; const q = (t - p.t0) / p.dur; if (q < 0) continue; if (q >= 1) { p.on = false; continue; } if (p.placa) { const e = q < .22 ? 1.25 * Math.sin(q / .22 * 1.8) : 1 + .04 * Math.sin(t * 11), s = p.a * Math.min(1.22, e) * (q > .85 ? (1 - q) / .15 : 1); placas(p.tp, p.x, p.y + .12 * Math.min(1, q * 5), p.z, s, p.cor, 1, p.extra); } else { const e = 1 - (1 - q) ** 3; marca(p.tp, p.x, p.y, p.z, p.a + (p.b - p.a) * e, p.cor, p.f * (p.tp === C.clarao ? (1 - q) ** 2 : p.tp === C.aura ? Math.sin(Math.PI * q) : 1), 0, q, p.extra); } }
    },
    fecha() { if (qtd) { if (qtd >= N || ini + qtd > N) { ib.updateRange.offset = 0; ib.updateRange.count = -1; } else { ib.updateRange.offset = ini * 20; ib.updateRange.count = qtd * 20; } ib.needsUpdate = true; ini = -1; qtd = 0; } chao.fim(); fogo.fim(); placa.fim(); },
    limpa() { for (let i = 0; i < N; i++) dados[i * 20 + 3] = -99; ib.updateRange.offset = 0; ib.updateRange.count = -1; ib.needsUpdate = true; ini = -1; qtd = 0; cur = 0; for (const p of PU) p.on = false; },
    renasce() { ib.updateRange.count = -1; ib.needsUpdate = true; at.tex.needsUpdate = true; for (const l of [chao, fogo, placa]) for (const a of l.at) { a.updateRange.count = -1; a.needsUpdate = true; } },
    larga() { g.dispose(); mp.dispose(); at.tex.dispose(); for (const l of [chao, fogo, placa]) { l.g.dispose(); l.m.dispose(); } },
  };
}
const VAZIO = {};
// Atlas de 8 x 8 figuras para o balão de sinal: usa objetos/icones.js quando existir; senão desenha um símbolo simples.
function atlas() {
  const [c, x] = folha(1024, 1024) /* memória comum: sobrevive à queda da placa */, tex = new THREE.CanvasTexture(c); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4; const onde = new Map(); let n = 0;
  const cel = i => [i % 8 * 128, (i >> 3) * 128], simbolo = (i, txt, cor) => { const [a, b] = cel(i); x.clearRect(a, b, 128, 128); x.fillStyle = cor; x.font = '900 104px "Baloo 2","Arial Black",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, a + 64, b + 70); tex.needsUpdate = true; };
  return {
    tex, icone(chave, url, cor = '#c0281c', txt = '!') { let i = onde.get(chave); if (i !== undefined) return i; if (n >= 64) return 0; i = n++; onde.set(chave, i); if (url) { const im = new Image(); im.onload = () => { const [a, b] = cel(i); x.clearRect(a, b, 128, 128); x.drawImage(im, a + 2, b + 2, 124, 124); tex.needsUpdate = true; }; im.src = url; } else simbolo(i, txt, cor); return i; },
    esquece() { onde.clear(); n = 0; },
  };
}
