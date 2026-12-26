// Único lugar que decide o acabamento do cenário. Tudo que é sólido passa por matCenario(); o traço, por matTraco().
import * as THREE from 'three';
import {hex,v3} from './util.js';
export const PAL={fundo:'#0B2B33',agua:'#0F4A52',lua:'#CFEFE6',brasa:'#FF6A1A',ouro:'#FFC24A',flor:'#D9417E',casca:'#4A2F2A'};

// uniforms divididos por todos os materiais de uma cena
export function uniCena({sol=[.62,.74,.26],lua=[.2,.12,-1],nevoa,pincel,K}){const n=a=>new THREE.Vector3(...a).normalize();return{
 t:{value:0},nivel:{value:0},pincel:{value:pincel},solDir:{value:n(sol)},luaDir:{value:n(lua)},nevoaCor:{value:v3(K.nevoa)},nevoaLua:{value:v3(K.nevoaLua)},nevoaD:{value:new THREE.Vector2(...(nevoa||[14,64]))},cSombra:{value:new THREE.Vector3(...K.sombra)},cMeio:{value:new THREE.Vector3(...K.meio)},cLuz:{value:new THREE.Vector3(...K.luz).multiplyScalar(.86)},cAro:{value:new THREE.Vector3(...K.aro)},
 cMusgo:{value:v3(K.musgo?.[0]||'#3F7F3E')},cMusgoL:{value:v3(K.musgo?.[1]||'#8CBE4C')},foco:{value:new THREE.Vector4(0,0,1e4,1)},temLuz:{value:0},susto:{value:new THREE.Vector4(0,0,9,0)},festa:{value:0},voo:{value:-99},sFixa:{value:null},tFixa:{value:new THREE.Vector2(1,1)},mFixa:{value:new THREE.Matrix4()},
 luzP:{value:[0,1,2].map(()=>new THREE.Vector4(0,-99,0,1))},luzC:{value:[0,1,2].map(()=>new THREE.Vector3())}}}

export const GLSL=/* glsl */`
uniform float t;uniform sampler2D pincel;uniform vec3 cSombra,cMeio,cLuz,cAro,solDir,luaDir,nevoaCor,nevoaLua,cMusgo,cMusgoL;uniform vec2 nevoaD;uniform float nivel,temLuz;uniform vec4 luzP[3],foco;uniform vec3 luzC[3];
vec3 nevoa(vec3 c,vec3 P){vec3 d=P-cameraPosition;float l=length(d);d/=l;float f=clamp((l-nevoaD.x)/(nevoaD.y-nevoaD.x),0.,1.);f=1.-exp(-f*f*3.2);
 float lu=pow(max(dot(normalize(d.xz+1e-4),normalize(luaDir.xz)),0.),7.);f=max(f,smoothstep(1.4,0.,P.y-nivel)*clamp((l-20.)/30.,0.,.5));return mix(c,mix(nevoaCor,nevoaLua,lu*.6),f*.9);}
// luz contínua: sombra colorida, luz do céu por cima, claro macio, brilho leve e reflexo na beirada. Sem degraus.
// casca: 1 = tronco (veio), -1 = pedra ou terra solta (musgo por cima), 0 = peça trabalhada
vec3 pinta(vec3 alb,vec3 N,vec3 P,float sh,vec2 uv,float casca,float emi,float aro){
 vec3 V=normalize(cameraPosition-P),an=abs(N);vec2 q=an.y>.62?P.xz:(an.x>an.z?P.zy:P.xy);float tr=step(.5,casca),so=step(.5,-casca);
 vec4 a=texture2D(pincel,mix(q*.15,uv,tr));float br=a.r,alt=P.y-nivel;
 alb*=mix(.92,1.08,smoothstep(.30,.70,br));alb*=1.-tr*.26*smoothstep(.48,.76,a.g);
 float dl=dot(N,solDir),nv=max(dot(N,V),0.),raso=1.-nv;
 float mu=(tr+so)*smoothstep(-.10,.16,N.y-mix(.55,.70,tr)+(br-.5)*.8)*smoothstep(.06,.24,alt);
 alb=mix(alb,mix(cMusgo,cMusgoL,smoothstep(.15,.75,a.g*.55+dl*.35)),mu);
#ifdef LIMPO
 float copa=1.;
#else
 float copa=mix(.55,1.,smoothstep(.34,.52,texture2D(pincel,P.xz*.045+P.y*.03+.3).r));
#endif
 float claro=smoothstep(0.,1.,(dl+.22)/1.12)*sh*copa,ceu=N.y*.5+.5;
 vec3 amb=mix(cSombra,cMeio,.18+.62*ceu);
 vec3 c=alb*mix(amb,cLuz*1.16,claro);
 // rebatida quente do claro vizinho e escurecimento junto da água e do chão
 c+=alb*cMeio*.10*(1.-ceu);
 c*=mix(vec3(.46,.58,.68),vec3(1.),smoothstep(-.02,.34,alt+(br-.5)*.08));
 // brilho: pedra polida e molhada perto da água, fosco no musgo e na casca
 float molh=1.-smoothstep(.05,.50,alt),liso=mix(mix(.30,.10,tr),.05,mu)+molh*.40;vec3 H=normalize(solDir+V);
 c+=cLuz*(pow(max(dot(N,H),0.),mix(16.,70.,liso))*liso*.62)*claro;
 vec3 R=reflect(-V,N);c=mix(c,mix(nevoaCor,nevoaLua,smoothstep(-.1,.7,R.y))*1.05,(.03+.52*pow(raso,4.))*liso);
 float fo=smoothstep(foco.z,foco.z*1.55,length((P.xz-foco.xy)*vec2(1.,foco.w)));c*=mix(vec3(1.),vec3(.66,.72,.80),fo);
 float lado=clamp(dot(N,normalize(luaDir+vec3(0.,.55,0.)))*.7+.35,0.,1.);c+=cAro*pow(raso,3.)*lado*aro*(.10+alb*.9);
 if(temLuz>.5)for(int i=0;i<3;i++){vec3 d=luzP[i].xyz-P;float D=length(d),x=max(1.-D/luzP[i].w,0.),w=dot(N,d/D)*.5+.5;c+=(alb+.015)*luzC[i]*x*x*w*w*2.3;}
 return mix(c,alb,min(emi,1.))+alb*max(emi-1.,0.);}
`;
const VS=/* glsl */`
#include <common>
#include <shadowmap_pars_vertex>
attribute vec2 aux;varying vec3 vN,vP,vC,vF;varying vec2 vU,vA;uniform float t;uniform mat4 mFixa;
#ifdef VENTO
uniform float vento;uniform vec4 susto;
#endif
void main(){vec3 transformed=position,objectNormal=normal;vU=uv;vA=aux;
#ifdef USE_COLOR
 vC=color;
#else
 vC=vec3(1.);
#endif
 vec4 worldPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 worldPosition=instanceMatrix*worldPosition;objectNormal=mat3(instanceMatrix)*objectNormal;
 #ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
 #endif
#endif
 worldPosition=modelMatrix*worldPosition;vN=normalize(mat3(modelMatrix)*objectNormal);
#ifdef VENTO
 float w=aux.x;worldPosition.xz+=vec2(sin(t*1.3+worldPosition.x*.7+worldPosition.z*.4),cos(t*1.1+worldPosition.z*.8))*w*vento;worldPosition.y+=sin(t*1.7+worldPosition.x*1.3)*w*vento*.5;
 if(susto.w>0.){vec2 d=worldPosition.xz-susto.xy;float R=length(d)+.1,q=(R-susto.z*12.)*.45;worldPosition.xz+=d/R*w*2.2*susto.w*exp(-q*q)*exp(-susto.z*1.4);}
#endif
 vP=worldPosition.xyz;vF=(mFixa*vec4(vP+vN*.07,1.)).xyz;vec3 transformedNormal=mat3(viewMatrix)*vN;
#include <shadowmap_vertex>
 gl_Position=projectionMatrix*viewMatrix*worldPosition;}`;
const FS=/* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
varying vec3 vN,vP,vC,vF;varying vec2 vU,vA;uniform float aro;uniform sampler2D sFixa;uniform vec2 tFixa;
#ifdef MAPA
uniform sampler2D mapa;
#endif
${GLSL}
// quatro leituras com borda interpolada: a sombra fica limpa e custa um quarto do filtro padrão
float quatro(sampler2D m,vec3 c,vec2 T){vec2 p=c.xy*T-.5,f=fract(p),i=(floor(p)+.5)/T,d=1./T;vec4 s=step(c.zzzz,vec4(unpackRGBAToDepth(texture2D(m,i)),unpackRGBAToDepth(texture2D(m,i+vec2(d.x,0.))),unpackRGBAToDepth(texture2D(m,i+vec2(0.,d.y))),unpackRGBAToDepth(texture2D(m,i+d))));return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);}
// penumbra: quatro amostras já interpoladas, giradas, dão uma borda larga e lisa
float macia(sampler2D m,vec3 c,vec2 T,float r){vec2 d=r/T;return(quatro(m,c+vec3(d.x*.4,d.y,0.),T)+quatro(m,c+vec3(-d.x,d.y*.4,0.),T)+quatro(m,c+vec3(-d.x*.4,-d.y,0.),T)+quatro(m,c+vec3(d.x,-d.y*.4,0.),T))*.25;}
float sombra(){float s=1.;
 if(tFixa.x>1.&&vF.x>0.&&vF.x<1.&&vF.y>0.&&vF.y<1.&&vF.z<1.)s=macia(sFixa,vF,tFixa,2.4);
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vec3 c=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
 if(receiveShadow&&c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)s=min(s,macia(directionalShadowMap[0],c+vec3(0.,0.,directionalLightShadows[0].shadowBias),directionalLightShadows[0].shadowMapSize,1.7));
#endif
 return s;}
void main(){vec3 alb=vC;
#ifdef MAPA
 vec4 T=texture2D(mapa,vU);
 #ifdef RECORTE
 float al=(T.a-.42)/max(fwidth(T.a),.0001)+.5;if(al<.05)discard;
 #endif
 alb*=T.rgb;
#endif
 vec3 N=normalize(vN);
#ifdef DUPLA
 if(!gl_FrontFacing)N=normalize(mix(-N,N,.55));
#endif
#ifdef VENTO
 float ca=0.;
#else
 float ca=vA.x;
#endif
 gl_FragColor=vec4(nevoa(pinta(alb,N,vP,sombra(),vU,ca,vA.y,aro),vP),1.);
#ifdef RECORTE
 gl_FragColor.a=clamp(al,0.,1.);
#endif
#include <encodings_fragment>
}`;
export function matCenario(U,{mapa,recorte=false,vento=0,dupla=false,aro=1,limpo=false}={}){const d={};if(limpo)d.LIMPO='';if(mapa)d.MAPA='';if(recorte)d.RECORTE='';if(vento)d.VENTO='';if(dupla)d.DUPLA='';
 const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,defines:d,vertexColors:true,lights:true,side:dupla?THREE.DoubleSide:THREE.FrontSide,extensions:{derivatives:true},uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...U,aro:{value:aro},mapa:{value:mapa||null},vento:{value:vento}}});m.alphaToCoverage=recorte;return m}
// contorno do cenário: casca invertida já juntada, espessura que cresce pouco com a distância
export function matTraco(U,esp=.018,cor='#0A1E2A'){return new THREE.ShaderMaterial({visible:false,side:THREE.BackSide,uniforms:{...U,esp:{value:esp},cor:{value:v3(cor)}},vertexShader:`attribute vec3 nLiso;uniform float esp;varying vec3 vP;varying vec3 vC;
 #ifdef USE_COLOR
 #endif
 void main(){vec4 w=vec4(position,1.);vec3 nl=nLiso;
 #ifdef USE_INSTANCING
 w=instanceMatrix*w;nl=mat3(instanceMatrix)*nl;
 #endif
 w=modelMatrix*w;float d=distance(w.xyz,cameraPosition);vec3 n=normalize(mat3(modelMatrix)*nl);w.xyz+=n*esp*clamp(d*.075,.5,2.2)*(.6+.8*fract(sin(dot(floor(position.xz*1.7),vec2(12.9,78.2)))*43.7));vP=w.xyz;vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,vertexColors:true,
 fragmentShader:`varying vec3 vP;varying vec3 vC;uniform vec3 cor;${GLSL}void main(){gl_FragColor=vec4(nevoa(mix(cor,vC*vC*.5,.35),vP),1.);
 #include <encodings_fragment>
 }`})}
// pintura plana (fundo), sem luz
export function matPlano(mapa,o={}){return new THREE.MeshBasicMaterial({map:mapa,toneMapped:false,fog:false,...o})}
// símbolos das casas: tinta clara com pulso leve; a casa ativa pulsa forte
export function matSimbolo(U,mapa){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexColors:true,uniforms:{...U,mapa:{value:mapa},ativa:{value:-1},ganho:{value:1}},vertexShader:`attribute vec2 aux;varying vec2 vU,vA;varying vec3 vP,vC;void main(){vU=uv;vA=aux;vC=color;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fragmentShader:`uniform sampler2D mapa;uniform float ativa,ganho;varying vec2 vU,vA;varying vec3 vP,vC;${GLSL}void main(){vec4 T=texture2D(mapa,vU);float on=step(abs(vA.x-ativa),.5),p=1.+.1*sin(t*1.6+vA.x*1.7)+on*(.5+.5*sin(t*7.));float lum=smoothstep(.02,.3,max(T.r,max(T.g,T.b)));gl_FragColor=vec4(nevoa(T.rgb*vC*mix(1.,min(vA.y*p*ganho*.63,1.3),lum),vP),T.a);
 #include <encodings_fragment>
 }`})}
// névoa e raios de luar: cartões macios
export function matVeu(U,mapa,cor,forca,cor2,forca2){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexColors:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...U,mapa:{value:mapa},cor:{value:v3(cor)},nevo:{value:forca},cor2:{value:v3(cor2)},forca:{value:forca2}},vertexShader:`attribute vec2 aux;varying vec2 vU,vA;varying float vK;uniform float t;void main(){vU=uv;vA=aux;vK=color.r;vec3 p=position;p.x+=sin(t*.06+aux.x*3.)*aux.y;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D mapa;uniform vec3 cor,cor2;uniform float nevo,forca,t;varying vec2 vU,vA;varying float vK;void main(){float a=texture2D(mapa,vU).a*(.72+.28*sin(t*.5+vA.x*2.4));a*=mix(forca,nevo,vK);if(a<.004)discard;gl_FragColor=vec4(mix(cor2,cor,vK)*a,a*vK);
 #include <encodings_fragment>
 }`})}

// Água pintada: poucas manchas grandes, reflexo em faixas, anéis finos em volta de tudo que toca a água e caminho de luar. Cinco leituras de textura (eram oito).
export function matAgua(U,mapa,meia,tRefl,matRefl,K,cx=0,cz=0){return new THREE.ShaderMaterial({extensions:{derivatives:true},uniforms:{...U,mapa:{value:mapa},meia:{value:meia},refl:{value:tRefl},mRefl:{value:matRefl},temR:{value:1},luar:{value:1},centro:{value:new THREE.Vector2(cx,cz)},funda:{value:v3(K.agua[0])},media:{value:v3(K.agua[1])},rasa:{value:v3(K.agua[2])},clara:{value:v3(K.agua[3])}},
 vertexShader:`varying vec3 vP;varying vec4 vR;uniform mat4 mRefl;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vR=mRefl*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vP;varying vec4 vR;uniform sampler2D mapa,refl;uniform float meia,temR,luar;uniform vec2 centro;uniform vec3 funda,media,rasa,clara;uniform vec4 susto;${GLSL}
 float risco(float x,float c,float w){return 1.-smoothstep(w*.6,w*1.4,abs(x-c));}
 void main(){vec2 p=vP.xz,pm=p-centro;vec3 M=texture2D(mapa,vec2(pm.x+meia,meia-pm.y)/(2.*meia)).rgb;float fw=fwidth(M.r);if(max(abs(pm.x),abs(pm.y))>meia-.1)M=vec3(0.);
 vec3 d=vP-cameraPosition;float D=length(d);d/=D;
 float n=texture2D(pincel,p*vec2(.030,.055)+t*vec2(.005,.003)).r,o=texture2D(pincel,p*vec2(.035,.26)-t*vec2(.006,.010)).g;
 // manchas grandes de tom e luz rasa seguindo o caminho
 vec3 c=mix(funda,media,.30+.38*smoothstep(.36,.64,n));
 float G=M.g+(n-.5)*.30*step(.02,M.g);c=mix(c,rasa,smoothstep(.02,.95,G)*.62);
 // reflexo quebrado em faixas deitadas
 float fz=pow(1.-max(-d.y,0.),3.),fx=(o-.5);
 vec2 ru=vR.xy/vR.w+vec2(fx*.030+(n-.5)*.02,fx*.022);vec3 R=mix(mix(nevoaCor,nevoaLua,.35),texture2D(refl,clamp(ru,.002,.998)).rgb,temR);
 c=mix(c,R*mix(vec3(1.),media*2.2,.18),clamp(.26+fz*.70,0.,.88)*(1.-.35*M.g));
 // riscos de luz soltos, poucos e finos
 float ri=smoothstep(.735,.75,o)*smoothstep(.50,.56,n);c+=rasa*ri*.22*smoothstep(46.,14.,D);
 // sombra de contato e três anéis finos em volta de cada coisa
 float x=1.-M.r;if(M.r>.01){float w=max(fw*1.1,.012),on=(o-.5)*.05,s=t*.10;c*=mix(vec3(.45,.55,.66),vec3(1.),smoothstep(.02,.16,x+on));
  float l=risco(x+on,.045,w*1.5)*.95+risco(x+on,.22+.05*sin(s*6.),w)*.60*smoothstep(.36,.42,n)+risco(x+on,.52+.07*sin(s*6.+1.4),w)*.30*smoothstep(.46,.50,o);
  c=mix(c,mix(rasa,clara,.45),clamp(l,0.,1.)*smoothstep(55.,18.,D));}
 // onda larga quando algo cai ou bate
 if(susto.w>0.){float q=length(p-susto.xy)-.6-susto.z*6.5,k=susto.w*exp(-susto.z*1.3);c=mix(c,mix(rasa,clara,.6),clamp(risco(q+(o-.5)*.3,0.,.09)+risco(q+(o-.5)*.3,-.9,.05)*.6,0.,1.)*k);}
 // caminho do luar: losangos deitados que se juntam no fundo
 vec2 ld=normalize(luaDir.xz),pc=p-cameraPosition.xz;float fr=max(dot(pc,ld),1.),lado=abs(dot(pc,vec2(-ld.y,ld.x)))/fr,col=smoothstep(.30,.0,lado)*smoothstep(5.,20.,fr)*smoothstep(-.60,-.20,d.y);
 float s=texture2D(pincel,vec2(dot(p,vec2(-ld.y,ld.x))*.045,dot(p,ld)*.34)+t*vec2(.004,.010)).g*.75+n*.25;c+=clara*smoothstep(0.,.015,s-.66+col*.16*min(luar,1.3))*col*.75*min(luar,1.);
 gl_FragColor=vec4(nevoa(c,vP),1.);
 #include <encodings_fragment>
 }`})}

// avisos da pista: o desenho muda com o tipo (barras = pular, listras inclinadas = desviar) e a cor só reforça
export function matAviso(U){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{...U},vertexShader:`attribute vec4 pista;attribute vec2 modo;varying vec3 vP;varying vec4 vF;varying vec2 vM;void main(){vF=pista;vM=modo;vec3 p=vec3(mix(pista.w,pista.x,position.x),.012,pista.y+position.z*pista.z);vP=p;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 vP;varying vec4 vF;varying vec2 vM;uniform float t;float fx(float a,float m){float w=fwidth(a)*1.2;return smoothstep(m-w,m+w,a);}void main(){float d=vF.x-vP.x,z=vP.z-vF.y,b=vF.z*.5-abs(z);if(d<0.)discard;float cai=exp(-d*.085)*smoothstep(7.55,7.0,-vP.x),a;vec3 c;
 float bo=1.-fx(b,.10);
 if(vM.x<.5){c=vec3(1.,.62,.12);float s=fract((d-abs(abs(z)-1.75)*.0)/1.5-t*1.1);float bar=(1.-fx(abs(s-.5),.13));a=max(bar*.95,bo);a=max(a,.20);}
 else{c=vec3(1.,.17,.12);float s=fract((d+z*.9)/1.0-t*1.1);a=max((1.-fx(abs(s-.5),.22))*.92,bo);a=max(a,.26);}
 float beira=1.-fx(d,.16);a=max(a*cai,beira*.9);float so=smoothstep(.9,.1,d);c=mix(c,c*.25,so*.5);gl_FragColor=vec4(c*(1.+.6*bo),a*vM.y);
 #include <encodings_fragment>
 }`,extensions:{derivatives:true}})}
export function matEspirro(U){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...U},vertexShader:`attribute vec4 onde;attribute vec3 gota;varying vec2 vU;varying float vI,vG;void main(){vU=uv;float i=onde.w;vI=i;vG=gota.z;vec3 p;if(gota.z<.5){p=position*vec3(.4+i*1.5,1.,onde.y+i*1.3)+vec3(onde.x,0.,onde.z);}else{float k=gota.y,a=gota.x;vec3 c=vec3(onde.x+cos(a)*i*(1.+k),0.,onde.z+sin(a)*(i*(1.+k)+onde.y*.9));c.y=(2.6+k*2.4)*i-5.2*i*i;vec4 v=viewMatrix*modelMatrix*vec4(c,1.);v.xy+=position.xy*(1.-i*.6)*vec2(.055,.13)*(1.+k);gl_Position=projectionMatrix*v;return;}gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 vU;varying float vI,vG;void main(){if(vI>=1.||vI<=0.)discard;float d=length(vU-.5)*2.,a;if(vG<.5)a=step(d,1.)*step(.86-.1*(1.-vI),d)*(1.-vI)+step(d,.66)*step(.60,d)*(1.-vI)*.7;else a=step(d,1.)*(1.-smoothstep(.6,1.,vI));if(a<.02)discard;gl_FragColor=vec4(.42,.80,.76,a*.9);
 #include <encodings_fragment>
 }`})}

// vagalumes e folhas que caem: tudo animado na placa de vídeo
export function matVagalume(U,cores){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U,px:{value:600},ganho:{value:1},c1:{value:v3(cores[0])},c2:{value:v3(cores[1])}},vertexShader:`attribute vec4 fase;uniform float t,px,ganho,festa;uniform vec4 susto;varying float vB;varying float vK;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz+vec3(sin(t*.31*fase.x+fase.y*6.),sin(t*.47*fase.y+fase.x*9.)*.45,cos(t*.27*fase.z+fase.x*5.))*vec3(1.1,1.,1.1);vec3 ds=p-vec3(susto.x,p.y,susto.y);float R=length(ds)+.1,su=susto.w*exp(-susto.z*1.2);p+=ds/R*su*1.8*exp(-R*.12)*smoothstep(0.,.25,susto.z);p.y+=festa*(.6+fase.x*1.6);vec4 m=viewMatrix*vec4(p,1.);vB=max(smoothstep(-.35,.6,sin(t*(.7+fase.z)+fase.w*6.3)),max(festa,su*.8));vK=fase.w;gl_Position=projectionMatrix*m;gl_PointSize=min(px*(.13+.1*fase.y)*(.75+.25*ganho)/-m.z,56.);vB*=ganho;}`,
 fragmentShader:`varying float vB,vK;uniform vec3 c1,c2;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(smoothstep(.27,.2,d)*2.4+pow(max(1.-d,0.),2.5)*.42)*vB;gl_FragColor=vec4(mix(c1,c2,step(.72,vK))*a,1.);
 #include <encodings_fragment>
 }`})}
export function matFolhaCai(U,area,cores){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,area:{value:new THREE.Vector3(...area)},f1:{value:v3(cores[0])},f2:{value:v3(cores[1])},f3:{value:v3(cores[2])}},vertexShader:`attribute vec4 fase;uniform float t,festa;uniform vec3 area;uniform vec4 susto;varying vec3 vN,vP;varying float vK;void main(){vec3 p=position;float a=t*(1.1+fase.w)+fase.x*40.,b=t*.8+fase.y*30.,q=.7+fase.z*.6;p*=q;float s=sin(a),c=cos(a);p.yz=mat2(c,s,-s,c)*p.yz;vec3 n=vec3(0,c,s);s=sin(b);c=cos(b);p.xz=mat2(c,s,-s,c)*p.xz;n.xz=mat2(c,s,-s,c)*n.xz;
 float y=mod(fase.y*area.y-t*(.45+fase.w*.35),area.y);p+=vec3((fase.x-.5)*area.x+sin(t*.9+fase.w*20.)*.8-y*.12,y,(fase.z-.5)*area.z+cos(t*.6+fase.x*20.)*.5);vN=n;vP=p=(modelMatrix*vec4(p,1.)).xyz;{vec2 d=p.xz-susto.xy;float R=length(d)+.1,q=(R-susto.z*9.)*.35,k=susto.w*exp(-q*q)*exp(-susto.z*1.2);p.xz+=d/R*k*2.2;p.y+=k*1.2;vP=p;}vK=fase.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 vN,vP;varying float vK;uniform vec3 f1,f2,f3;${GLSL}void main(){vec3 a=vK>.7?f1:(vK>.35?f2:f3);float l=abs(dot(normalize(vN),solDir));gl_FragColor=vec4(nevoa(a*mix(cMeio*.8,cLuz*1.1,step(.45,l)),vP),1.);
 #include <encodings_fragment>
 }`})}
// jade do amuleto
export function matJade(U){return new THREE.ShaderMaterial({vertexColors:true,uniforms:{...U},vertexShader:`attribute vec2 aux;varying vec3 vN,vP,vC;varying float vE;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vC=color;vE=aux.y;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vN,vP,vC;varying float vE;${GLSL}void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float k=dot(N,normalize(solDir+V*.5)),f=max(dot(N,V),0.);vec3 c=vC*mix(vec3(.10,.26,.34),vec3(.55,.74,.70),smoothstep(-.25,.45,k));c=mix(c,vC*1.05+.02,smoothstep(.25,.95,k));c+=vC*smoothstep(.45,.0,f)*.45;float e=pow(max(dot(reflect(-V,N),normalize(solDir+V*.3)),0.),26.);c+=vec3(1.,1.,.9)*smoothstep(.05,.9,e)*1.3;gl_FragColor=vec4(c+vC*vE,1.);
 #include <encodings_fragment>
 }`})}
