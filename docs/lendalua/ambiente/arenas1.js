// Arenas, parte 1: sumô, vitória-régia, musgo e corrida. Regras em /root/fd/minis.js; estado lido em ARENAS.md.
import * as THREE from 'three';
import {Monte,sorteio,hex,v3,M4,mix,esc,lim,suave,ruido} from './util.js';
import * as PC from './pecas.js';
import * as MT from './materiais.js';
import * as TX from './texturas.js';
import {Kit,JOGADOR} from './kit.js';
const C=PC.COR,H=hex,TAU=Math.PI*2;

// ---------------------------------------------------------------- Lombo de tartaruga (sumo)
export function sumo(rend){const NV=-.62,k=new Kit(rend,{cam:[[0,8.2,15.2],[0,1.35,-1.2],46],clima:'crepusculo',aberto:true,nivel:NV,sol:[-.5,.72,.42],lua:[-.22,.1,-1],nevoa:[18,70],alcance:10.5,semente:11}),{S,T,D,F,simbW,r,obj}=k;
 const V=['#1F4A55','#2F7A74','#7CC4A0','#D9E8B0','#C9803F'].map(c=>H(c)),casco=new Monte();
 const pinta=(q)=>(u,v,d)=>{const e=Math.min(u,1-u)*1.6,m=Math.min(e,v,1-v),an=Math.floor(m*9);let c=mix(V[1],V[0],an&1?.38:0);c=mix(c,V[2],suave(.30,.42,m)*.75);if(m>.43)c=mix(c,V[3],.35);if(d<.035)c=V[2];return mix(c,V[4],q)};
 PC.placa(casco,.02,1.75,0,TAU,0,()=>[1,1,1],{nu:30,nv:2,folga:0});
 for(let i=0;i<6;i++)PC.placa(casco,1.75,4.2,(i-.5)/6*TAU,(i+.5)/6*TAU,0,()=>i&1?[1.06,1,.86]:[1,1,1],{nu:10,nv:3,folga:.13});
 for(let i=0;i<12;i++)PC.placa(casco,4.2,6.95,(i)/12*TAU,(i+1)/12*TAU,0,()=>i&1?[.94,1,1]:[1.06,.98,.84],{nu:7,nv:3,folga:.13});
 for(let i=0;i<20;i++)PC.placa(casco,6.95,8.0,i/20*TAU,(i+1)/20*TAU,-.03,()=>[1.5,.86,.5],{nu:4,nv:3,folga:.08,desce:.85,h:.15});
 casco.grade(48,2,(i,j)=>{const a=i/48*TAU,R=[0,6.9,7.7][j];return{p:[Math.cos(a)*R,[-.09,-.1,-.7][j],Math.sin(a)*R],c:H('#142E3A')}});
 for(let q=0;q<casco.q;q++)if(Math.hypot(casco.p[q*3],casco.p[q*3+2])<1.76&&casco.p[q*3+1]>-.2){casco.u[q*2]=.5+casco.p[q*3]/1.75*.485;casco.u[q*2+1]=.5+casco.p[q*3+2]/1.75*.485}const mc=k.movel(casco,{mat:k.P.guarda(MT.matCenario(k.U,{mapa:k.P.guarda(TX.texCasco()),limpo:true})),traco:0,nome:'casco'});obj.push([0,0,7.75]);
 // cabeça, nadadeiras e rabo: mexem devagar
 const pele=d=>{const n=ruido(d[0]*3+4,d[1]*3,d[2]*3);let c=mix(H('#3F8F7C'),H('#8FCB94'),suave(-.3,.7,d[1]));if(n>.62)c=mix(c,H('#1F5A5C'),.55);return d[1]<-.35?H('#E8D9A0'):c};
 const cab=new Monte();PC.bola(cab,0,0,0,1.5,1.12,1.3,pele,{n:22,v:14,deforma:d=>1+.12*Math.max(0,d[0])});PC.bola(cab,1.25,-.18,0,.62,.55,.72,d=>d[1]<-.25?H('#D8C07E'):H('#C9A65C'),{n:14,v:8});const pes=new Monte();pes.tubo([[8.9,-.35,1.1],[7.9,-.75,.8],[6.8,-1.25,.6]],u=>.86+u*.1,(u,g)=>Math.sin(g)>.3?H('#E8D9A0'):mix(H('#3F8F7C'),H('#1F5A5C'),(u*8|0)&1?.5:.1),12);
 for(const s of[-1,1]){PC.bola(cab,.62,.32,s*.98,.40,.44,.30,H('#FFF6DC'),{n:14,v:9});PC.bola(cab,.76,.30,s*1.17,.21,.28,.14,H('#2A1838'),{n:12,v:8});PC.bola(cab,.86,.42,s*1.26,.08,.09,.06,[1.6,1.6,1.5],{n:8,v:5,em:1.2});cab.tubo([[.25,.62,s*1.02],[.62,.80,s*1.12],[1.0,.62,s*1.02]],.075,H('#1F5A5C'),6);for(let i=0;i<3;i++)PC.bola(cab,.1-i*.26,-.12+i*.08,s*(1.18-i*.05),.09,.07,.06,H('#F39A7C'),{n:8,v:5});PC.bola(cab,1.72,.05,s*.22,.06,.05,.05,H('#3A2433'),{n:6,v:4})}
 for(let i=0;i<5;i++)PC.bola(cab,-.9+i*.38,1.0-.18*Math.abs(i-2)*.5,0,.2,.16,.24,i&1?V[4]:V[3],{n:8,v:6});
 {const b=D.q;for(let i=0;i<pes.p.length;i+=3)pes.p[i+1]-=NV;for(const q of['p','n','c','u','a'])D[q].push(...pes[q]);for(const i of pes.i)D.i.push(i+b)}const cabeca=k.movel(cab,{nome:'cabeca'}),pal=new Monte();for(const s of[-1,1]){PC.bola(pal,.66,.5,s*1.0,.46,.30,.36,H('#4FA088'),{n:12,v:8})}const palp=k.movel(pal,{traco:0,sombra:false,pai:cabeca});
 const nad=new Monte();nad.grade(8,9,(i,j)=>{const t=j/9,a=-i/8*TAU,w=.35+Math.sin(Math.pow(t,.7)*2.9)*.95,q=[Math.cos(a)*w,Math.sin(a)*(.22-.12*t)];return{p:[t*3.6,q[1]-t*t*.35,q[0]-t*t*1.5],c:((i*3+j*2)%5<2)?H('#1F5A5C'):mix(H('#3F8F7C'),H('#8FCB94'),q[1]>0?.6:.1)}},{fecha:true});
 const nadE=new Monte();for(const q in nad)if(Array.isArray(nad[q]))nadE[q]=nad[q].slice();for(let i=2;i<nadE.p.length;i+=3){nadE.p[i]*=-1;nadE.n[i]*=-1}for(let i=0;i<nadE.i.length;i+=3)[nadE.i[i],nadE.i[i+1]]=[nadE.i[i+1],nadE.i[i]];
 const vN=[k.varios(nad,2,{sombra:false,nome:'nadadeiras'}),k.varios(nadE,2,{sombra:false,nome:'nadadeiras_e'})],nd=[[6.2,4.4,.72,1],[6.0,-4.6,-.62,-1],[-6.2,4.3,2.5,-1],[-6.2,-4.2,-2.6,1]].map(([x,z,a,s])=>{obj.push([x+Math.cos(a)*2.2,z+Math.sin(a)*2.2,1.5]);return[x,z,a,s]});
 obj.push([9.9,1.0,1.5]);
 // folha de água que cobre o casco de fora para dentro: o limite que vale é a espuma
 const g=k.P.guarda(new THREE.RingGeometry(.01,8.5,72,40));g.rotateX(-Math.PI/2);const K=k.K,mA=k.P.guarda(new THREE.ShaderMaterial({transparent:true,depthWrite:false,extensions:{derivatives:true},uniforms:{...k.U,R:{value:6.8},a0:{value:v3(K.agua[0])},a1:{value:v3(K.agua[1])},a2:{value:v3(K.agua[2])},a3:{value:v3(K.agua[3])}},vertexShader:`varying vec3 vP;void main(){vec3 p=position;float r=length(p.xz);p.y=r<6.9?.035:mix(.035,-.60,pow(min(1.,(r-6.9)/1.3),1.6));vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 vP;uniform float R;uniform vec3 a0,a1,a2,a3;${MT.GLSL}void main(){float r=length(vP.xz),n=texture2D(pincel,vP.xz*.16+t*.02).r;float d=r-R-.08-(n-.5)*.22;float w=fwidth(d)*1.2;float al=smoothstep(-.42,.0,d)*.42;vec3 c=a0*.6;if(d>-w){float in_=smoothstep(-w,w,d);vec3 q=mix(a0,a1,smoothstep(.47,.52,n));float es=1.-smoothstep(.15,.15+w*2.,d);es=max(es,(1.-smoothstep(.0,w*2.,abs(d-.42-.07*sin(t*2.))-.035))*.7);q=mix(q,a3,es*.95);c=mix(c,q,in_);al=mix(al,.93,in_);}al*=1.-smoothstep(7.7,8.4,r);if(al<.01)discard;gl_FragColor=vec4(c,al);
  #include <encodings_fragment>
  }`}));const fa=new THREE.Mesh(g,mA);fa.layers.set(1);fa.renderOrder=2;fa.name='agua_no_casco';k.cena.add(fa);
 // lagoa aberta: ilhotas longe, aves de pedra, bambuzal de juncos
 for(const[x,z,a,b]of[[-14,-12,3.2,2],[13,-14,3.6,2.2],[-19,-3,2.4,3],[19,-4,2.4,3],[2,-20,4,1.8]]){k.ilha(x,z,a,b,.5,7);k.moitas([[x+.6,z-.4,a*.9,1.5]])}
 k.arvore(-15,-12.6,1.05,{copa:false});k.copas([[-14.6,9.6,-12,5,2.2]]);k.arvore(14.6,-14.6,1.1);k.copas([[14,10.4,-14,5,2.2]]);k.arvore(-20,-3.6,1.0);k.arvore(20.5,-4.6,1.05);
 PC.roda(S,simbW,r,12.2,-13.4,1.7,-.4);PC.menir(S,simbW,r,-12.4,-11.2,2.7,1.1,.4,{inc:.06});PC.pilha(S,r,2.4,-19.4,1.4,.2);
 for(const[x,z]of[[-10.8,-8],[10.6,-9.2],[-12.4,3.4],[12.8,4.6],[-6,-13],[6.4,-14.6]])juncos(k,x,z,9);
 k.regias([[-11.4,.4,.9,1],[-10.2,-1.6,.6,0],[-12.6,-1,.5,0],[11.8,-4.8,.8,1],[10.6,-6,.5,0],[-9.4,7.4,.85,1],[-10.8,6.2,.5,0],[9.8,8,.8,0],[-3.4,-10.8,.8,1],[-4.8,-11.6,.5,0],[4.2,-11,.7,0],[3.2,-10.2,.4,0]]);
 k.moldura([[-.98,-1.02,7.5,'folha',1.6],[-.84,-1.08,7,'flor',.8],[.99,-1.03,7.5,'folha',1.6],[.88,-1.08,7,'fronde',1.1]]);
 k.fecha({vaga:50,area:[0,-2,12,8],veus:[[-10,1,-18,20,3.4],[9,1.1,-20,22,3.6]],raios:[]});const esp=k.espirros(6),q=k.quedas(esp);let piscar=0;
 return k.api({casco:mc,raio:6.8},(dt,t,e)=>{const R=e.R??6.8;mA.uniforms.R.value=R;q(e.ps);cabeca.position.set(9.15+Math.sin(t*.7)*.14,.05+Math.sin(t*1.1)*.09,1.1);cabeca.rotation.set(Math.sin(t*.9)*.05,-.95+Math.sin(t*.5)*.18,Math.sin(t*1.1)*.05,'YXZ');piscar=(t%4.3)<.16?1:0;palp.visible=true;palp.position.y=piscar?-.16:.1;palp.scale.set(1,piscar?1.4:1,1);nd.forEach(([x,z,a,s],i)=>vN[s<0?1:0].poe(i>>1,x,-.52,z,0,-a+Math.sin(t*1.3+i*1.7)*.16,Math.sin(t*1.3+i*1.7+1)*.1))})}
// touceira de juncos com espiga
export function juncos(k,x,z,n=8){const{D,r}=k;for(let i=0;i<n;i++){const a=r()*6.28,d=r()*.9,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,h=r.e(1.3,2.7),b=r.e(-.25,.25);D.tubo([[X,-.2,Z],[X+b*.3,h*.5,Z],[X+b,h,Z]],.035,mix(C.folhaE,C.folhaL,r()*.7),4);if(i%2)D.tubo([[X+b*.9,h*.88,Z],[X+b,h,Z],[X+b*1.1,h*1.13,Z]],.085,C.casca,5)}k.obj.push([x,z,.85])}

// ---------------------------------------------------------------- Vitória-régia (biscoito)
export function biscoito(rend){const NV=-.34,k=new Kit(rend,{cam:[[0,12.6,13.4],[0,-.4,-.15]],clima:'madrugada',nivel:NV,sol:[.42,.80,.40],lua:[.2,.12,-1],nevoa:[18,58],alcance:10.5,semente:23}),{S,D,r,obj,simbW}=k;
 const pos=[];for(let j=0;j<7;j++)for(let i=0;i<9;i++)pos.push([(i-4)*1.9+(j%2?.95:0)-.47,(j-3)*1.65]);/* sem anel de água: a folha some e o vão fica limpo */
 const mReg=k.P.guarda(MT.matCenario(k.U,{mapa:k.P.guarda(TX.texRegia()),recorte:true,aro:.3,dupla:true,limpo:true}));
 const folha=(partes,cor)=>{const m=new Monte(),n=24;for(let q=0;q<partes;q++){const a0=.12+q/partes*6.04,a1=.12+(q+1)/partes*6.04,g=partes>1?.055:0,am=(a0+a1)/2,ox=Math.cos(am)*g,oz=Math.sin(am)*g,t=partes>1?[.0,-.05,.03,-.03,.02,-.06][q]:0,s=Math.round(n/partes);const c0=m.v([ox,t,oz],[0,1,0],cor,.5,.5);for(let i=0;i<=s;i++){const a=a0+(a1-a0)*i/s,R=.95;m.v([ox+Math.cos(a)*R,t,oz+Math.sin(a)*R],[0,1,0],cor,.5+Math.cos(a)*.47,.5-Math.sin(a)*.47);if(i)m.tri(c0,m.q-1,m.q-2)}
   m.grade(s,2,(i,j)=>{const a=a0+(a1-a0)*i/s,R=[.95,1.0,.95][j];return{p:[ox+Math.cos(a)*R,t+[-.02,.15,.12][j],oz+Math.sin(a)*R],c:mix(cor,partes>1?H('#7A3A4A'):H('#D9417E'),j?.35:.6),u:[.5+Math.cos(a)*.455,.5-Math.sin(a)*.455]}})}return m};
 const N=63,ok=k.varios(folha(1,[1,1.02,.95]),N,{mat:mReg,traco:0,cor:true,nome:'folhas'}),ra=k.varios(folha(6,[1.25,.92,.50]),N,{mat:mReg,traco:0,cor:true,nome:'folhas_rachadas'});
 // talo e sombra sob a folha dão profundidade; o vão mostra a água funda
 const flor=new Monte();PC.nenufar(flor,r,0,0,0,1);const fl=k.varios(flor,10,{traco:0,sombra:false,nome:'flores'});
 for(const[x,z,e]of[[-11.6,-5.6,1],[-12.4,2.8,1],[11.8,-3.8,1],[12.2,3.8,1],[-6,-9,1],[5.6,-9.2,1],[0,-10.4,1.2]])k.ilha(x,z,1.3*e,.9*e,.3,5);
 // botões gigantes de lótus e a flor aberta ao fundo
 for(const[x,z,h,e]of[[-12,-6.2,3.6,1.1],[-10.9,-5.2,2.4,.8],[12.3,-4.4,3.9,1.15],[11.2,-3.2,2.5,.8],[-13,3,2.4,.9],[12.9,4.2,2.6,.9]]){D.tubo([[x,-.2,z],[x+.2,h*.5,z],[x,h,z]],.1,mix(C.folhaE,C.folhaL,.4),6);for(let q=0;q<7;q++){const a=q/7*TAU;D.grade(2,5,(i,j)=>{const u=j/5,w=Math.sin(.2+u*2.8)*.34*(i-1),d=Math.sin(u*2.9)*.40;return{p:[x+(Math.cos(a)*d-Math.sin(a)*w)*e,h-.05+u*1.25*e,z+(Math.sin(a)*d+Math.cos(a)*w)*e],c:mix(H('#C24E92'),H('#FFD6E6'),u*.9+(q&1)*.1),em:.12}})}}
 {const x=0,z=-10.6;for(const[n,ab,L,c0,c1]of[[11,1.12,3.1,'#B04A94','#FF9CC4'],[9,.78,2.8,'#D65C9E','#FFC6DA'],[7,.42,2.3,'#F08AB4','#FFF0E4']])for(let q=0;q<n;q++){const a=q/n*TAU+ab*3;D.grade(4,6,(i,j)=>{const t=j/6,w=Math.sin(.3+t*2.84)*.62*(i/2-1),d=Math.sin(ab)*t*L+.1,h=Math.cos(ab)*t*L*1.05+t*t*.5-Math.abs(i/2-1)*-.14;return{p:[x+Math.cos(a)*d-Math.sin(a)*w,.35+h,z+Math.sin(a)*d+Math.cos(a)*w],c:mix(H(c0),H(c1),t*.7),em:.05}})}PC.bola(D,x,1.0,z,.6,.5,.6,d=>d[1]>.4?H('#FFE08A'):H('#E8A24A'),{em:.7});k.obj.push([x,z,2.6,1.6])}
 k.mata({cx:0,cz:-2,rx:17,rz:13,n:10,moitas:12});for(const[x,z]of[[-10.6,-9],[10.8,-8.4],[-13.4,-1],[13.6,.4]])juncos(k,x,z,8);
 k.regias([[-10.9,.2,.5,0],[-11.4,6.6,.7,1],[-10.4,5.4,.42,0],[11,7,.7,0],[11.6,.6,.45,0],[-3.4,-8.2,.55,0],[3.2,-8,.6,1],[-8.4,-7.6,.5,0],[8.8,-7.2,.55,0]]);
 k.moldura([[-1,-1.0,8,'folha',1.6],[-.88,-1.06,7.4,'fronde',1.1],[1,-1.0,8,'folha',1.6],[.88,-1.06,7.4,'flor',.8]]);
 k.fecha({vaga:54,area:[0,-2,13,8],veus:[[-9,1,-13,18,3.2],[9,1.1,-14,18,3.4],[0,.8,-17,22,3]],raios:[[-6,11,-9,3,12,-3],[8,11,-10,3,12,-3.4]]});
 const esp=k.espirros(10),q=k.quedas(esp),m=pos.map(()=>({e:0,s:0}));let nf=0;
 return k.api({folhas:pos.map(([x,z])=>({x,z}))},(dt,t,e)=>{const L=e.til||pos.map(([x,z])=>({x,z,e:0,t:0}));nf=0;L.forEach((o,i)=>{const a=m[i];if(o.e===2&&a.e!==2)esp.joga(o.x,o.z,.9);if(o.e!==a.e){a.e=o.e;a.s=0}a.s+=dt;const y=Math.sin(t*1.2+i*1.9)*.012,gi=i*2.4;
   if(!o.e){ok.poe(i,o.x,y,o.z,0,gi,0,1);ra.some(i);const b=.94+.08*(i*7%5)/4;ok.tinge(i,b,b,b);if(i%8===3&&nf<10)fl.poe(nf++,o.x+Math.cos(gi)*.55,.03+y,o.z+Math.sin(gi)*.55,0,gi,0,.24)}
   else if(o.e===1){ok.some(i);const u=lim(1-(o.t??1)/1.8),tr=.03+u*.05;ra.poe(i,o.x+Math.sin(t*55+i)*tr*.6,-.03-u*.09,o.z+Math.cos(t*47+i)*tr*.4,Math.sin(t*40+i)*.03*u,gi,Math.cos(t*36)*.04*u,1);const b=u>.55&&Math.sin(t*26)>0?1:0;ra.tinge(i,1+b*.7,1-u*.35+b*.1,1-u*.4)}
   else{ok.some(i);const s=a.s;if(s<.7)ra.poe(i,o.x,-.12-s*s*3.4,o.z,s*.9,gi,s*.6,1-s*.3);else ra.some(i)}});for(let i=nf;i<10;i++)fl.some(i);q(e.ps)})}

// ---------------------------------------------------------------- Musgo rasteiro (cobertura)
export function cobertura(rend){const k=new Kit(rend,{cam:[[0,12.6,15],[0,-.7,-.1]],clima:'clareira',nivel:-.42,sol:[.40,.82,.34],lua:[-.18,.12,-1],nevoa:[19,60],alcance:12,semente:31}),{S,D,F,simbW,r,obj}=k,W=72,HH=48;
 // piso: lajes grandes escuras, 18 x 12, com sulco claro
 const piso=new Monte();for(let j=0;j<6;j++)for(let i=0;i<9;i++){const d=(j&1)*.0,x=(i-4)*2+d,z=(j-2.5)*2,q=r();piso.bloco(M4(x,-.2,z),1.95,.4,1.95,mix(H('#3E4E6E'),H('#54678A'),q),H('#7F97B8'),{ch:.05})}
 k.movel(piso,{mat:k.limpo,traco:0,sombra:false,nome:'piso'});S.bloco(M4(0,-.42,0),19.4,.7,13.4,H('#2E3A58'),H('#6F86AA'),{ch:.12});obj.push([0,0,9.7,-6.7]);
 // mureta gravada: limite da área
 for(let i=0;i<9;i++)for(const s of[-1,1]){const M=M4((i-4)*2.06,.12,s*6.42);S.bloco(M,2,.5,.56,mix(C.pedra,C.pedraE,r()*.6),C.pedraL,{ch:.07,treme:.05,rnd:r});if(s<0)PC.frisa(simbW,M,2,.62,.56,[1,1,1],0,1)}for(let i=0;i<6;i++)for(const s of[-1,1])S.bloco(M4(s*9.42,.12,(i-2.5)*2.05),.56,.5,2,mix(C.pedra,C.pedraE,r()*.6),C.pedraL,{ch:.07,treme:.05,rnd:r});
 for(const[x,z,h]of[[-9.5,-6.5,2.6],[9.5,-6.5,3.3],[-9.5,6.5,.9],[9.5,6.5,.7]])PC.menir(S,simbW,r,x,z,h,1.2,0,{y:.1});
 PC.cuia(D,r,-9.5,2.62,-6.5,1.3);PC.cuia(D,r,9.5,3.32,-6.5,1.3);
 // meia-lua de pedras atrás e escadaria
 for(let i=0;i<7;i++){const a=-Math.PI*(.18+i*.107),x=Math.cos(a)*14,z=Math.sin(a)*8.6-3.4;if(i===3)continue;k.ilha(x,z,1.4,1,.3,3);PC.menir(S,simbW,r,x,z,r.e(2.6,4.4),1.25,-(x)*.05,{inc:r.e(-.06,.06)})}PC.portal(S,simbW,r,0,-12.4,{alt:4.6,vao:2.2});k.ilha(0,-12.4,3.8,1.6,.3,5);
 for(let i=0;i<3;i++)S.bloco(M4(0,-.12-.1*i,-7.3-i*.8),4.6-i*.3,.5,.9,C.pedra,C.pedraL,{ch:.08});
 k.mata({cx:0,cz:-2,rx:18,rz:14.5,n:11,moitas:14});for(const[x,z,e]of[[-11.6,-2,1.5],[-11.4,3,1.1],[11.6,.6,1.6],[11.8,4.6,1],[-7,-9.4,1.2],[6.6,-9.2,1.3]]){k.ilha(x,z,1.1*e,.8*e,.26,3);PC.cogumelos(D,r,x,.15,z,4,1.5*e)}
 k.regias([[-12.8,.6,.7,1],[-13,5.6,.6,0],[12.9,-1.8,.7,0],[13.4,2.8,.6,1],[-3.6,-9.4,.6,0],[3.7,-9.3,.7,1]]);
 k.moldura([[-1.02,-1.0,8,'folha',1.5],[-.9,-1.08,7.4,'fronde',1],[1.02,-1.0,8,'folha',1.5],[.9,-1.08,7.4,'flor',.8]]);
 k.fecha({vaga:90,area:[0,-2,13,9],veus:[[-10,1,-14,18,3.2],[10,1.1,-15,18,3.4]],raios:[[-5,12,-8,2.8,12,3],[6,12,-9,3,12,3]]});k.fogos([[-9.5,3.6,-5.6],[9.5,4.3,-5.6]],4.6,1.4);
 // musgo: uma textura de 72 x 48 com um canal por jogador; o desenho arredonda a beira
 const dado=new Uint8Array(W*HH*4),tx=k.P.guarda(new THREE.DataTexture(dado,W,HH));tx.magFilter=tx.minFilter=THREE.LinearFilter;tx.needsUpdate=true;const cores=[0,1,2,3].map(i=>v3(JOGADOR[i])),U={...k.U,dado:{value:tx},cor:{value:cores}};
 const FN=`uniform sampler2D dado;uniform vec3 cor[4];vec3 dono(vec4 w){float m=max(max(w.x,w.y),max(w.z,w.w));return w.x>=m?cor[0]:w.y>=m?cor[1]:w.z>=m?cor[2]:cor[3];}`;
 const gp=k.P.guarda(new THREE.PlaneGeometry(18,12));gp.rotateX(-Math.PI/2);const mm=k.P.guarda(new THREE.ShaderMaterial({transparent:true,depthWrite:false,lights:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,extensions:{derivatives:true},uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...U},vertexShader:`#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vP;void main(){vec4 worldPosition=vec4(position+vec3(0.,.02,0.),1.);vP=worldPosition.xyz;vec3 transformed=position,transformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,fragmentShader:`#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vP;${MT.GLSL}${FN}
 void main(){vec2 uv=(vP.xz+vec2(9.,6.))/vec2(18.,12.);vec4 p=texture2D(pincel,vP.xz*.35),q=texture2D(pincel,vP.xz*.9);uv+=(p.rg-.5)*vec2(.020,.028)+(q.gr-.5)*vec2(.010,.014);vec4 w=texture2D(dado,uv);float m=max(max(w.x,w.y),max(w.z,w.w));float f=fwidth(m)+.02;float a=smoothstep(.46-f,.46+f,m);if(a<.01)discard;
 vec3 c=dono(w);float n=p.r*.5+q.g*.5;vec3 k=c*(.40+.34*smoothstep(.44,.5,n)+.24*smoothstep(.60,.64,n));vec2 g=fract(vP.xz*1.25)-.5;float d=1.;
 if(m==w.x)d=length(g)-.13;else if(m==w.y)d=abs(fract((vP.x+vP.z)*.9)-.5)-.09;else if(m==w.z)d=abs(length(g)-.24)-.05;else d=abs(fract(vP.z*1.1+abs(fract(vP.x*.9)-.5)*.9)-.5)-.08;
 k=mix(k,c*1.15+.08,(1.-smoothstep(0.,fwidth(d)*1.5,d))*.62);k=mix(c*.22,k,smoothstep(.50,.60,m));k*=mix(vec3(.42,.46,.62),vec3(1.),getShadowMask());gl_FragColor=vec4(k,a);
 #include <encodings_fragment>
 }`}));const pm=new THREE.Mesh(gp,mm);pm.receiveShadow=true;pm.layers.set(1);pm.renderOrder=1;pm.name='musgo';k.cena.add(pm);
 const gt=k.P.guarda(new THREE.InstancedBufferGeometry()),tp=[],ti=[];for(let i=0;i<4;i++){const a=i*1.57+.4,b=tp.length/3;tp.push(Math.cos(a)*.03-Math.sin(a)*.035,0,Math.sin(a)*.03+Math.cos(a)*.035,Math.cos(a)*.03+Math.sin(a)*.035,0,Math.sin(a)*.03-Math.cos(a)*.035,Math.cos(a)*.10,.2,Math.sin(a)*.10);ti.push(b,b+1,b+2)}gt.setAttribute('position',new THREE.Float32BufferAttribute(tp,3));gt.setIndex(ti);const cel=[];for(let j=0;j<24;j++)for(let i=0;i<36;i++)cel.push((i+r.e(.1,.9))/2-9,(j+r.e(.1,.9))/2-6,r()*6.28,r.e(.7,1.4));gt.setAttribute('cel',new THREE.InstancedBufferAttribute(new Float32Array(cel),4));gt.instanceCount=864;
 const mt=k.P.guarda(new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,vertexShader:`attribute vec4 cel;varying vec3 vC;uniform float t;${FN}void main(){vec4 w=texture2D(dado,(cel.xy+vec2(9.,6.))/vec2(18.,12.));float m=max(max(w.x,w.y),max(w.z,w.w)),e=smoothstep(.55,.85,m)*cel.w;float s=sin(cel.z),c=cos(cel.z);vec3 p=position*e;p.xz=mat2(c,s,-s,c)*p.xz;p.x+=sin(t*1.8+cel.x)*p.y*.25;vC=dono(w)*(.35+position.y*4.);gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(cel.x,0.,cel.y),1.);}`,fragmentShader:`varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);
 #include <encodings_fragment>
 }`}));const tu=new THREE.Mesh(gt,mt);tu.frustumCulled=false;tu.layers.set(1);tu.name='tufos';k.cena.add(tu);
 let ult=-1;return k.api({chao:{largura:18,fundo:12}},(dt,t,e)=>{if(e.cores)e.cores.forEach((c,i)=>cores[i]&&cores[i].set(...hex(c)));const g=e.gr;if(!g)return;let h=0;for(let i=0;i<g.length;i++){const v=g[i];h=(h*31+v)|0;for(let c=0;c<4;c++){const o=i*4+c,al=v===c+1?255:0;dado[o]=al}}if(h!==ult){ult=h;tx.needsUpdate=true}})}

// ---------------------------------------------------------------- Atrás da lenda (corrida)
export function corrida(rend){const L=106,NV=-.42,k=new Kit(rend,{cam:[[0,7.4,12.2],[0,.6,-3.4],46],clima:'aurora',nivel:NV,sol:[.62,.70,.30],lua:[.04,.1,-1],nevoa:[24,78],alcance:12,semente:57,meia:64}),{S,D,F,simbW,r,obj}=k,CZ=-52;
 // trilha: terra clara e úmida, com beira de pedra; o que é pista é sempre claro
 const pista=new Monte();pista.grade(14,150,(i,j)=>{const z=9-j/150*123,x=(i/14-.5)*12.5,b=Math.abs(x)/6.25,n=ruido(x*.55,z*.45,3),q=ruido(x*1.7+9,z*1.5,5);let c=mix(H('#5E4838'),H('#80684A'),suave(.35,.65,n));c=mix(c,H('#7C5A44'),suave(.66,.74,q)*.7);c=mix(c,H('#4E6E3A'),suave(.80,.97,b+n*.12)*.9);const bo=i===0||i===14;return{p:[x+(bo?(n-.5)*.4:0),bo?-.55:0,z],c}});
 for(const m of [pista])k.movel(m,{mat:k.limpo,traco:0,sombra:false,nome:'pista'});obj.push([0,CZ-.5,6.3,-61.6]);
 for(let i=0;i<48;i++)for(const s of[-1,1]){const z=3.6-i*2.42+r.e(-.3,.3);if(r()<.18)continue;PC.pedra(S,r,s*(6.15+r.e(0,.25)),.02,z,r.e(.4,.65),r.e(.28,.42),r.e(.4,.75),{musgo:.7})}
 // postes com lamparina a cada 16 m contam a distância
 for(let i=0;i<7;i++)for(const s of[-1,1]){const z=-4-i*16;D.tubo([[s*6.9,-.4,z],[s*6.95,1.3,z],[s*6.8,2.5,z],[s*6.3,2.75,z]],.085,C.casca,6);lamp(D,s*6.25,2.35,z,1.15)}
 // arcos de laje: a pessoa passa por baixo
 for(const z of[-36,-74]){for(const s of[-1,1]){k.ilha(s*8.1,z,1.8,1.5,.35,4);for(let i=0;i<5;i++){const M=M4(s*(8.1-.09*i*i),.4+i*1.15,z,0,0,s*i*.055);S.bloco(M,1.5-i*.08,1.18,1.2,mix(C.pedra,C.pedraE,r()*.5),C.pedraL,{ch:.09,treme:.06,rnd:r});if(i&1)PC.frisa(simbW,M,1.5-i*.08,1.15,1.2,[1,1,1],0,1.1)}}
  /* arco aberto no alto: a câmera passa pelo vão sem que nada tape a pista */for(const q of[-1,1])for(let i=0;i<2;i++){const M=M4(q*(6.75-i*.95),6.25+i*.75,z,0,0,q*(.42+i*.22));S.bloco(M,1.35,1.0,1.15,mix(C.pedra,C.musgo,r()*.4),C.pedraL,{ch:.09,treme:.05,rnd:r});if(!i){PC.frisa(simbW,M,1.35,1.0,1.15,[1,1,1],0,1.1);PC.cortina(F,r,q*7.3,5.9,z+.7,1.4,1.8,0)}}}
 // chegada: portal grande e altar da lenda
 k.ilha(0,-L-5,7.4,4.2,.5,8);PC.portal(S,simbW,r,0,-L-5.6,{alt:7,vao:3.4});for(const[w,h,y]of[[4.6,.5,.35],[3.8,.5,.75],[3.0,.4,1.0]])S.bloco(M4(0,y,-L-2.6),w,h,w*.62,C.pedra,C.pedraL,{ch:.07});
 for(const s of[-1,1]){PC.menir(S,simbW,r,s*5.2,-L-3.6,3.6,1.3,-s*.2,{y:.2});PC.cuia(D,r,s*3.6,.45,-L-2.6,1.6)}
 for(let i=0;i<13;i++)for(const s of[-1,1]){const z=1-i*9.4+r.e(-2,2),x=s*r.e(10.2,13);if(Math.abs(z+36)<3||Math.abs(z+74)<3)continue;k.arvore(x,z,r.e(.85,1.25),{seg:24,nv:8,nu:i%2===1,inc:[-s*r.e(0,.04),0]});if(i%2)k.copas([[x-s*2.4,r.e(9.2,10.6),z,3.6,1.5]]);if(i%3===0)PC.cortina(F,r,x-s*2.6,9,z+1,2.2,3.4,0)}
 for(let i=0;i<22;i++){const s=i&1?1:-1;k.moitas([[s*r.e(14.5,19),2-i*5.2,r.e(2.4,3.6),r.e(1.4,2.4)]])}for(let i=0;i<18;i++){const s=i&1?1:-1;k.regias([[s*r.e(7.9,10),-2-i*5.7,r.e(.4,.8),i%3===0]])}
 for(let i=0;i<12;i++){const s=i&1?1:-1;PC.samambaia(F,r,s*6.9,-.1,-1-i*8.7,r.e(.8,1.1),{n:8});if(i%2)PC.bromelia(D,r,s*6.8,.1,-5-i*8.7,1.1)}
 k.fecha({agua:[0,CZ],cel:0,vaga:70,area:[0,CZ,11,56],folhas:60,veus:[[0,1.2,-128,30,5]],raios:[[-6,12,-18,3,13,4],[5,12,-46,3.4,13,4],[-5,12,-84,3.2,13,4]]});k.fogos([[-3.6,2.2,-L-1.6],[3.6,2.2,-L-1.6]],6,1.5);
 // obstáculos: postos conforme estado.obs
 const raiz=new Monte();{const P=[],n=22;for(let i=0;i<=n;i++){const u=i/n;P.push([-6.1+u*12.2,.28+.10*Math.sin(u*17)+.05*Math.sin(u*41),Math.sin(u*11)*.13])}raiz.tubo(P,u=>.27+.05*Math.sin(u*23),(u,g)=>Math.sin(g+1.2)>.25?mix(H('#E8A050'),H('#FFDC98'),(u*24|0)&1?1:.45):H('#6A3428'),8);for(let i=0;i<7;i++){const x=-5.1+i*1.7;for(const s of[-1,1])raiz.tubo([[x+(s<0?.8:0),.3,0],[x+.4,.12,.36*s],[x+.4,-.1,.62*s]],u=>.13-.05*u,H('#8A4A30'),5)}}
 const rz=k.varios(raiz,12,{traco:0,nome:'raizes'});
 const bolota=new Monte();PC.bola(bolota,0,0,0,1,1,1,d=>Math.floor((d[1]+1)*4.99)&1?H('#7A3568'):H('#C4578E'),{n:22,v:16});for(let i=0;i<26;i++){const y=1-(i+.5)/13,a=i*2.4,q=Math.sqrt(1-y*y),d=[Math.cos(a)*q,y,Math.sin(a)*q];bolota.tubo([.94,1.12,1.2].map(s=>d.map(v=>v*s)),u=>.13*(1-u*.85),u=>mix(H('#FFD98A'),H('#FFF6D8'),u),5)}const bo=k.varios(bolota,6,{traco:.03,nome:'bolotas'});
 const fv=new Monte();for(let q=0;q<3;q++){const a=q/3*TAU;fv.grade(4,7,(i,j)=>{const t=j/7,w=Math.sin(.15+t*2.95)*.34*(i/2-1),d=.12+t*.86,b=a+t*1.15;return{p:[Math.cos(b)*d-Math.sin(b)*w,.10+Math.sin(t*3.1)*.22+Math.abs(i/2-1)*.07,Math.sin(b)*d+Math.cos(b)*w],c:i===2?H('#F2FFD8'):mix(H('#2FB9A0'),H('#B8FFB0'),t),em:.35}})}const fo=k.varios(fv,14,{traco:0,sombra:false,nome:'folhas_vento'});
 // lama 0, vento 1, setas 2, faixa da bolota 3, chegada 4: um desenho só
 const chao=k.sinal(60,`if(a.w<0.5){float n=texture2D(pincel,vW.xz*.32).r;float d=length(p)+(n-.5)*.16;vec3 c=mix(vec3(.075,.032,.03),vec3(.17,.075,.05),smoothstep(.45,.5,n));c=mix(c,vec3(.42,.24,.16),ent(d,.74+.03*sin(t*1.5),.80+.03*sin(t*1.5)));vec2 b=p*3.;vec2 g=fract(b)-.5;float bb=fract(t*.6+fract(sin(dot(floor(b),vec2(12.9,78.2)))*43.7));c=mix(c,vec3(.62,.40,.27),ent(length(g),bb*.32,bb*.32+.07)*(1.-bb)*(1.-fx(d,.72)));c=mix(c,vec3(.9,.62,.38),ent(d,.93,.985));cor=vec4(c,1.-fx(d,1.));}else if(a.w<1.5){float d=length(p),a1=atan(p.y,p.x);float s=ent(fract(a1/6.2832*3.+d*.8-t*1.1),.0,.30)*fx(d,.35);vec3 c=mix(vec3(.10,.72,.58),vec3(.82,1.,.72),s);float an=ent(d,.86,.98);float al=max(max(s*.75,an),.34)*(1.-fx(d,1.));cor=vec4(c*(1.+an*.5),al);}else if(a.w<2.5){float y=p.y*.5+.5;float v=fract(y*2.6-t*1.6+abs(p.x)*.55);cor=vec4(.55,1.,.74,ent(v,.30,.62)*(1.-fx(abs(p.x),.8))*(1.-y)*.85);}else if(a.w<3.5){float d=abs(p.y),s=fract(p.x*9.);float e=(1.-fx(d,.16))*ent(s,.2,.75);float f=max(e*.55,(1.-fx(d,1.))*.16);float so=1.-fx(length(vec2((p.x-a.x)*4.9,p.y*.95)),.95);vec3 c=mix(vec3(.72,.12,.34),vec3(.10,.03,.08),so);cor=vec4(c,max(f,so*.5));}else {vec2 g=vec2(p.x*12.,p.y);float d=abs(fract(g.x)-.5)*2.+abs(g.y)*.9;cor=vec4(mix(vec3(1.,.55,.12),vec3(1.,1.,.85),1.-fx(d,.45)),max(1.-fx(d,.9),fx(abs(p.y),.86)*.9));}`,{nome:'marcas'}),tipo=n=>({poe:(x,y,z,w,h,a=0)=>chao.poe(x,y,z,w,h,a,0,0,n)}),lama=tipo(0),vento=tipo(1),seta=tipo(2),trilho=tipo(3),linha=tipo(4);
 const ceu=k.P.ceu3.map(m=>[m,m.position.clone()]),cp=k.camera.position.clone(),cl=new THREE.Vector3(0,.6,-3.4),v=new THREE.Vector3();
 return k.api({comprimento:L,largura:11,altar:new THREE.Vector3(0,1.2,-L-2.5),
  // câmera: segue o jogador, sempre atrás; zoom >1 mostra mais pista
  segue(p,dt,zoom=1){const a=1-Math.exp(-dt*6);cp.lerp(v.set(p.x*.45,7.4*zoom,p.z+11.2*zoom),a);cl.lerp(v.set(p.x*.5,.6,p.z-4.6),a);k.camera.position.copy(cp);k.camera.lookAt(cl);k.segueSol(cl);for(const[m,b]of ceu){m.position.x=b.x+cp.x;m.position.z=b.z+cp.z-11}}},(dt,t,e)=>{const O=e.obs||[];let nr=0,nb=0,nf=0;chao.ini();linha.poe(0,.02,-L,6.1,.55);const zc=k.camera.position.z;/* só o trecho que a câmera alcança */for(const o of O){if(o.z>zc+2||o.z<zc-62)continue;if(o.t==='v'&&nr<12)rz.poe(nr++,0,0,o.z);else if(o.t==='c')lama.poe(o.x,.015,o.z,o.r*1.03,o.r*1.03);else if(o.t==='l'){vento.poe(o.x,.02,o.z,o.r,o.r);seta.poe(o.x,.018,o.z-o.r-1.1,o.r*.7,1.1);if(nf<14)fo.poe(nf++,o.x,.10+Math.sin(t*3+o.z)*.05,o.z,0,-t*2.6,0,o.r*.72)}else if(o.t==='p'&&nb<6){trilho.poe(0,.016,o.z,5.4,1.05,o.x/5.4);bo.poe(nb++,o.x,1.05,o.z,0,0,-o.x/1.05,.92)}}
   rz.quantos(nr);bo.quantos(nb);fo.quantos(nf);chao.fim()})}
function lamp(m,x,y,z,e){m.tubo([[x,y+.42*e,z],[x,y+.2*e,z]],.02*e,C.casca,4);PC.bola(m,x,y,z,.19*e,.25*e,.19*e,d=>mix(C.ouro,C.brasa,Math.abs(d[1])*.7),{n:9,v:6,em:1.9})}
