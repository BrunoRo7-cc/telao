// Vida miúda e reações do cenário. Um desenho só para todos os bichos; o movimento é todo feito na placa, a partir do relógio.
import * as THREE from 'three';
import {sorteio,v3} from './util.js';
// tipos: 0 peixe sob a água | 1 ave ao longe | 2 olhos no escuro | 3 mariposa
export function bichos(P,obj,{cx=0,cz=0,rx=12,rz=8,tocas=[],peixes=9,aves=6,olhos=5,mari=5,livre=null}={}){const r=sorteio(1717),L=[],y=P.nv,K=P.K;
 const vago=(x,z,d)=>obj.every(([ox,oz,R,rz])=>{if(rz<0)return Math.abs(x-ox)>R+d||Math.abs(z-oz)>-rz+d;return Math.hypot((x-ox)/(R+d),(z-oz)/((rz||R)+d))>1})&&(!livre||livre(x,z,d));
 for(let a=0,n=0;a<400&&n<peixes;a++){const x=cx+r.e(-rx,rx),z=cz+r.e(-rz,rz*1.1);if(!vago(x,z,.55))continue;n++;L.push([x,y+.012,z,0,r(),r(),r(),r(),r.e(.42,.62),.28])}
 for(let i=0;i<aves;i++)L.push([cx-30+i*1.7+r()*.8,y+r.e(8,10.5)+Math.abs(i-2)*.35,cz-rz-20+i*.5,1,r(),r(),r(),r(),.62,.40]);
 const t2=tocas.filter(q=>q[1]<cz-1).sort((a,b)=>Math.abs(a[0]-cx)-Math.abs(b[0]-cx));for(let i=0;i<olhos&&t2.length;i++){const q=t2[(i*2+(r()*2|0))%t2.length];L.push([q[0]+r.e(-1,1)*q[2],y+r.e(.7,1.5),q[1]+q[2]*1.25+.25,2,r(),r(),r(),r(),.36,.17])}
 for(let i=0;i<mari&&obj.length;i++){const q=obj[r.i(obj.length)];L.push([q[0],y+r.e(1.0,2.0),q[1],3,r(),r(),r(),r(),.13,.12])}
 const g=P.guarda(new THREE.InstancedBufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const[k,i,s]of[['lugar',0,4],['fase',4,4],['medida',8,2]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(b=>b.slice(i,i+s))),s));g.instanceCount=L.length;
 const m=new THREE.Mesh(g,P.guarda(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},uniforms:{...P.U,funda:{value:v3(K.agua[0])},clara:{value:v3(K.agua[3])},luz:{value:v3(K.vaga[0])},silh:{value:v3(K.escuro)}},
  vertexShader:`attribute vec4 lugar,fase;attribute vec2 medida;uniform float t,voo;uniform vec4 susto;varying vec2 vQ;varying vec4 vF;varying float vT;void main(){vQ=position.xy;vF=fase;vT=lugar.w;vec3 c=lugar.xyz;
   if(vT<.5){float s=fase.x>.5?1.:-1.,a=t*(.22+fase.y*.22)*s+fase.z*6.28,R=.9+fase.w*1.3;vec2 d=c.xz-susto.xy;float fo=susto.w*exp(-susto.z*1.1)*exp(-dot(d,d)*.03);c.xz+=normalize(d+.01)*fo*1.6;c+=vec3(cos(a)*R,0.,sin(a)*R*.62);vec2 f=normalize(vec2(-sin(a),cos(a)*.62)*s),q=position.xy*medida;gl_Position=projectionMatrix*viewMatrix*vec4(c.x+f.x*q.x-f.y*q.y,c.y,c.z+f.y*q.x+f.x*q.y,1.);return;}
   if(vT<1.5){float k=(t-voo)*3.4+fase.x*1.5;c.x+=k;c.y+=sin(t*.7+fase.y*6.)*.4+k*.05;}
   else if(vT>2.5){float b=t*(.5+fase.x*.4)+fase.y*20.;c+=vec3(sin(b*1.7)*1.1+sin(b*.6)*.9,sin(b*2.3)*.35,cos(b*1.3)*.8);}
   vec4 v=viewMatrix*vec4(c,1.);v.xy+=position.xy*medida;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 vQ;varying vec4 vF;varying float vT;uniform float t;uniform vec4 susto;uniform vec3 funda,clara,luz,silh,nevoaCor;float fx(float x,float m){float w=fwidth(x)*1.1+1e-4;return smoothstep(m-w,m+w,x);}
  void main(){vec2 p=vQ;vec3 c=silh;float a=0.;
   if(vT<.5){float on=sin(t*(5.+vF.y*3.)+vF.z*9.-p.x*2.6)*.20*(1.-p.x)*.5;p.y=p.y*1.5+on;float co=1.-fx(length(vec2((p.x-.18)/.78,p.y/(.46*(1.-.25*p.x)))),1.);float ra=(1.-fx(abs(p.y),(-p.x-.42)*1.25))*(1.-fx(-p.x,.98))*step(p.x,-.42);float ba=1.-fx(length((p-vec2(.28,.50*sign(p.y)))/vec2(.24,.34)),1.);a=max(max(co,ra),ba*.8);
    float cor=step(.52,vF.x);vec3 pele=mix(funda*.35,vec3(.95,.90,.80),cor);float man=step(.55,sin(p.x*5.+vF.w*20.)*.5+.5+p.y*.3)*cor;c=mix(pele,vec3(.90,.26,.10),man);c=mix(c,funda*1.5,.38);a*=mix(.55,.78,cor);}
   else if(vT<1.5){float w=sin(t*6.+vF.y*6.3)*.75,x=abs(p.x),yy=p.y-x*w+x*x*w*.55;a=(1.-fx(abs(yy),.17*(1.05-x)))*(1.-fx(x,.98));a=max(a,1.-fx(length(p/vec2(.12,.22)),1.));c=mix(silh,nevoaCor,.35);a*=.85;}
   else if(vT<2.5){float b=fract(t*(.09+vF.x*.07)+vF.y),ab=smoothstep(.0,.012,b)*(1.-smoothstep(.90,.92,b));ab*=1.-smoothstep(.93,.94,fract(t*.31+vF.z));float ex=abs(p.x)-.52,yy=(p.y-ex*.55)/max(ab,.05),me=.62*(1.-pow(abs(ex)/.40,1.7));float o=(1.-fx(abs(yy),max(me,.001)))*(1.-fx(abs(ex),.40));c=mix(luz,vec3(1.,.72,.30),smoothstep(.3,-.5,yy));c=mix(c,vec3(.05,.04,.06),1.-fx(length(vec2(ex*5.,yy*1.3)),.62));a=o*ab*step(.04,ab)*(1.-smoothstep(.05,.4,susto.w*exp(-susto.z)));}
   else{float w=.35+.65*abs(sin(t*9.+vF.x*9.)),x=abs(p.x)/w;float s=1.-fx(length(vec2((x-.46)/.50,(p.y-.22+x*.1)/.52)),1.);float i=1.-fx(length(vec2((x-.32)/.36,(p.y+.38)/.40)),1.);a=max(s,i);c=mix(luz,clara,.35);c=mix(c,c*.35,1.-fx(length(vec2(x-.55,(p.y-.25))),.16));a=max(a,1.-fx(length(p/vec2(.09,.62)),1.));}
   if(a<.01)discard;gl_FragColor=vec4(c,a);
   #include <encodings_fragment>
  }`})));m.frustumCulled=false;m.layers.set(1);m.renderOrder=2;m.name='bichos';P.cena.add(m);return m}
// Reações: olha o estado da regra e avisa o cenário. Nada aqui muda a regra.
export function reacoes(P){const U=P.U,ant=new Map();let fim=false,prox=9;U.voo.value=-4;
 const susta=(x,z,f=1)=>{const s=U.susto.value;if(s.w*Math.exp(-s.z*1.5)>f*1.1)return;s.set(x,z,0,f);if(f>=.9)U.voo.value=U.t.value};
 return{susta,festa(){U.festa.value=1},passo(dt,t,e){const s=U.susto.value;s.z+=dt;if(s.z>4)s.w=0;U.festa.value=Math.max(e?.res?.35:0,U.festa.value-dt*.45);prox-=dt;if(prox<0){prox=26;U.voo.value=t}
  if(!e)return;if(e.res&&!fim){fim=true;U.festa.value=1;susta(0,0,1)}if(!e.res)fim=false;
  for(const p of e.ps||[]){let a=ant.get(p.id);const n={t:(p.tonto||0)>0,v:p.vivo!==false,q:p.y<P.nv-.2,p:p.pts||0};if(a){if(n.q&&!a.q||!n.v&&a.v)susta(p.x,p.z,1);else if(n.t&&!a.t)susta(p.x,p.z,.7);else if(n.p>a.p&&n.p-a.p>=1&&(p.x||p.z)){U.festa.value=Math.max(U.festa.value,.45)}}ant.set(p.id,n)}}}}
