// Lendalua: ambientação da mata alagada. API no CONTRATO.md; extras: destaca(i), luzes, sombra.
import {Kit} from './kit.js';
import * as THREE from 'three';
import {Monte,sorteio,hex,v3,M4,mix} from './util.js';
import * as TX from './texturas.js';
import * as MT from './materiais.js';
import * as PC from './pecas.js';
import {Palco} from './palco.js';
import {bichos,reacoes} from './vida.js';
export {criaMata} from './mata.js';
export {criaArena,ARENAS} from './arenas.js';
export {FASES,iconeLua} from './lua.js';
export {posProcesso} from './pos.js';
const C=PC.COR;

// ---------------------------------------------------------------- tabuleiro
const CASAS=[[-5.7,5.0,'ganha'],[-2.0,5.5,'sorte'],[1.8,5.2,'perde'],[5.5,4.3,'item'],[7.6,1.2,'ganha'],[4.1,-.5,'perde'],[.4,.1,'sorte'],[-3.3,-.1,'ganha'],[-6.9,-1.5,'item'],[-5.4,-4.9,'perde'],[-1.8,-5.6,'ganha'],[1.9,-6.0,'premio']];
export function criaTabuleiro(rend){const P=new Palco(rend,{luaSolta:true,lua:[.17,.12,-1],sol:[.60,.76,.30],nevoa:[13,56],foco:new THREE.Vector3(0,0,-.5),alcance:11.5,semente:2024}),{cena,U,r}=P;
 const camera=new THREE.PerspectiveCamera(42,16/9,.3,160);camera.position.set(-.6,6.9,17.2);camera.lookAt(.35,1.95,-2.2);camera.layers.enable(1);
 const S=new Monte(),T=new Monte(),D=new Monte(),topo=new Monte(),simb=new Monte(),F=new Monte(),FE=new Monte(),V=new Monte(),obj=[]; // S pedra | T troncos | D detalhes | F folhagem | FE moldura
 const casas=CASAS.map(([x,z,tipo],i)=>{PC.casa(S,topo,simb,x,z,tipo,i);obj.push([x,z,PC.RCASA*1.08]);return{pos:new THREE.Vector3(x,PC.ALTCASA,z),tipo}});
 // caminho: lajes claras em cima de uma trilha de água rasa
 const trilha=[];for(let i=0;i<CASAS.length;i++){const[a,b]=CASAS[i];trilha.push([a,b]);const n=CASAS[i+1];if(!n)break;const dx=n[0]-a,dz=n[1]-b,L=Math.hypot(dx,dz),vao=L-PC.RCASA*2,k=vao>1.15?2:1;for(let j=0;j<k;j++){const t=(PC.RCASA+vao*(j+.5)/k)/L,q=(j%2?1:-1)*.12;const x=a+dx*t-dz/L*q,z=b+dz*t+dx/L*q;PC.laje(S,r,x,z,k>1?.30:.40,Math.atan2(dz,dx));obj.push([x,z,.36])}}
 // portal e prêmio
 const px=1.9,pz=-8.7;PC.ilha(S,r,px,pz-.4,4.3,2.1,.32);obj.push([px,pz-.4,4.1,2.0]);PC.portal(S,simb,r,px,pz-.5);PC.pedestal(S,px,pz+.35);
 for(const s of[-1,1])PC.cuia(D,r,px+s*2.75,.47,pz+.55,1.25);
 const J=new Monte(),A=new Monte();PC.sapo(J);PC.aro(A);const premio=new THREE.Group();premio.name='muiraquita';const jade=P.guarda(MT.matJade(U));const mj=new THREE.Mesh(P.guarda(J.geo()),jade),ma=new THREE.Mesh(P.guarda(A.geo()),jade);premio.add(mj,ma);premio.position.set(px,2.5,pz+.35);premio.scale.setScalar(.92);cena.add(premio);
 // marcos
 const ilha=(x,z,a,b,h=.42,m=S)=>{PC.ilha(m,r,x,z,a,b,h);obj.push([x,z,a*.98,b*.98])};
 ilha(-10.4,-7.2,2.7,1.8);PC.roda(S,simb,r,-10.2,-7.4,1.85,.5);PC.pilha(S,r,-8.1,-6.6,.8,.15);
 ilha(8.6,-6.6,2.5,1.7);PC.menir(S,simb,r,8.2,-6.9,3.5,1.25,-.35,{inc:-.06});PC.menir(S,simb,r,9.9,-6.2,2.2,1.05,-.6,{inc:.08});PC.pilha(S,r,7.0,-5.9,.62,.2);
 ilha(11.2,1.6,1.9,2.2);PC.menir(S,simb,r,11.2,1.0,2.9,1.2,-.85,{inc:.05});ilha(-10.9,1.6,1.9,2.3);PC.menir(S,simb,r,-10.9,1.0,2.6,1.15,.8,{inc:-.07});
 ilha(-1.6,-2.8,.8,.55,.3);ilha(4.6,-3.4,1.0,.6,.3);ilha(-.2,2.9,.75,.45,.26);ilha(3.4,2.4,.55,.38,.22);
 // troncos: laterais e fundo, deixando o vão da lua
 for(const[x,z,ra,n,ab,e]of[[-14.2,-3,1.25,7,2.7,0],[-7.6,-11.5,.95,6,2.8,0],[-14,-12.5,1.1,6,2.6,0],[9.0,-11.6,1.0,6,2.8,0],[14.6,-5.2,1.3,7,2.6,0],[15.6,-13.5,1.1,6,2.4,0],[-3.2,-16.5,.8,5,2.6,0],[14.8,5.2,1.1,6,2.4,.35],[-14.6,5.6,1.1,6,2.4,.35]]){PC.tronco(T,r,{x,z,raio:ra,raizes:n,abre:ab,alt:17,seg:32,nv:10,escuro:e,inc:[-Math.sign(x)*r.e(0,.05),0]});obj.push([x,z,ra*1.9]);
  if(z>-13)for(let k=0;k<4;k++){const a=r()*6.28;PC.samambaia(F,r,x+Math.cos(a)*ra*2.1,.1,z+Math.sin(a)*ra*2.1,r.e(.9,1.4))}
  for(let k=0;k<3;k++)PC.orelha(D,x+Math.cos(1.2+k*.4)*ra*.92,1.6+k*.55+ra,z+Math.sin(1.2+k*.4)*ra*.92,.42-k*.08);}
 // plantas nas ilhotas, longe do meio das casas
 for(const[x,z,a,b,n]of[[-10.4,-7.2,2.3,1.4,8],[8.6,-6.6,2.1,1.3,7],[11.2,1.6,1.5,1.8,6],[-10.9,1.6,1.5,1.9,6]])for(let k=0;k<n;k++){const g=k/n*6.28+r()*.5;PC.samambaia(F,r,x+Math.cos(g)*a,.12,z+Math.sin(g)*b,r.e(.65,1.15),{tom:r()*.4})}
 for(const s of[-1,1])for(let k=0;k<4;k++)PC.samambaia(F,r,px+s*(3.0+k*.32),.1,pz-1.1+k*.42,r.e(.7,1));
 PC.samambaia(F,r,-1.6,.15,-2.9,.72);PC.samambaia(F,r,4.6,.15,-3.5,.8);PC.bromelia(D,r,4.0,.22,-3.3,.9);PC.bromelia(D,r,-1.2,.2,-2.6,.85);PC.samambaia(F,r,-.3,.12,2.9,.55,{n:8});PC.bromelia(D,r,.15,.18,2.95,.8);PC.bromelia(D,r,3.4,.14,2.4,.8);PC.cogumelos(D,r,-1.9,.15,-2.5,4,.9);PC.cogumelos(D,r,5.1,.15,-3.1,5,.9);PC.cogumelos(D,r,-9.4,.2,2.9,5,1.2);PC.cogumelos(D,r,9.9,.2,3.1,5,1.2);PC.cogumelos(D,r,-9,.25,-5.8,5,1.1);
 for(const[x,z]of[[-8.1,-6],[7.4,-6],[-10.2,2.6],[10.6,2.8]])PC.bromelia(D,r,x,.35,z,1.15);
 // arbustos do plano médio e fundo
 for(const[x,z,w,h]of[[-13,-9.5,3,1.6],[-9.5,-13.5,3.4,1.5],[12,-10,3,1.5],[13.6,-9,2,2],[-5.6,-13,2.4,1.1],[-9,-19,4,1.8],[4.6,-20,3,1.0],[11,-19,4,1.9],[-1.5,-21,3,1.1],[17,-16,4,2.2],[-18,-15,4,2.2],[7,-14,2.6,1.1],[-15.5,-.5,2,1.8],[16,-.5,2,1.8]])PC.moita(F,r,x,h*.5,z,w,h,1.4,{n:11,tam:1.7,tom:.35});
 // copa: pende do alto dos dois lados, com vão para a lua
 for(const[x,y,z,w,h]of[[-13,9.2,-4,4,1.8],[-8.6,10.2,-9,4,1.6],[14,9.6,-6,4,1.8],[9.6,10.6,-11,3.6,1.5],[-15,8.4,2,3,2],[15.4,8.8,3,3,2]])PC.moita(F,r,x,y,z,w,h,1.6,{n:15,tam:2.6,tom:.3});
 for(const[x,y,z,w,h,ry]of[[-11.2,9,-5,3,4.4,.3],[-7.4,9.8,-9.6,2.4,4,.1],[11.4,9.4,-7,2.8,4.6,-.3],[8.1,10.2,-11.2,2.4,3.8,0]])PC.cortina(F,r,x,y,z,w,h,ry);
 for(const[a,b,q]of[[[-13.8,8,-3],[-7.6,9,-11.4],2.4],[[-14,6.6,-12],[-7.7,7.4,-11.4],1.6],[[9,8.6,-11.5],[14.5,7.6,-5.4],2.2],[[9,10.5,-11.5],[2,11.5,-13],1.3],[[-7.5,10.5,-11.4],[-3.2,10,-16.4],1.6],[[14.4,9,-5],[14.7,7.5,5],1.7],[[-14,9,-3],[-14.5,7.5,5.4],1.9]])PC.cipo(D,a,b,q,r.e(.05,.1),mix(C.casca,C.musgo,r()*.6));
 // vitórias-régias: fora do caminho, em grupos
 [[-8.9,3.9,.85,1],[-7.9,2.9,.5,0],[-8.4,6.9,.7,0],[-3.9,2.6,.62,1],[-4.9,2.2,.38,0],[1.9,2.9,.42,0],[6.0,1.7,.4,0],[8.6,5.6,.85,1],[7.6,6.6,.5,0],[9.6,4.2,.45,0],[-.4,-2.9,.5,0],[-3.7,-2.7,.7,1],[-2.9,-3.3,.36,0],[1.4,-2.8,.75,1],[2.4,-3.4,.4,0],[7.2,-2.4,.8,0],[8.2,-3,.45,1],[-8.7,-3.7,.6,0],[6.0,-8.6,.7,0],[-4.4,-8,.8,1],[-5.6,-8.6,.5,0],[-3.4,-8.9,.4,0],[-.1,7.4,.5,0],[.7,7.9,.8,1],[-4.0,7.7,.6,0],[4.2,7.3,.5,0]].forEach(([x,z,q,f])=>{PC.regia(V,D,r,x,z,q,!!f);obj.push([x,z,q*.96])});
 // pedras soltas
 for(const[x,z,q]of[[-8.6,.3,.42],[9.6,-.9,.5],[-3.0,-9.6,.5],[5.7,-6.3,.34],[-.5,-3.4,.2],[6.9,-9.8,.6],[-12.4,-1.2,.7],[12.6,-2.2,.7]]){PC.pedra(S,r,x,.05,z,q,q*.7,q*.85);obj.push([x,z,q*.95])}
 // primeiro plano escuro, emoldurando
 PC.tronco(T,r,{x:-8.3,z:9.6,raio:.8,raizes:6,abre:2.3,alt:15,escuro:.86,inc:[-.05,0]});PC.moita(FE,r,-5.6,8.6,10,2.6,.8,1,{n:24,tam:2,escuro:.9});PC.moita(FE,r,5.6,8.7,10,2.6,.7,1,{n:24,tam:2,escuro:.9});PC.cortina(FE,r,-5.2,8.5,10,1.7,1.5,0,{escuro:.85});PC.cortina(FE,r,5.9,8.6,10,1.6,1.7,0,{escuro:.85});
 PC.folhaLarga(FE,r,-6.9,.2,9.2,2.9,{n:9,escuro:.74});PC.folhaLarga(FE,r,7.0,.2,9.3,2.7,{n:9,escuro:.74});PC.samambaia(FE,r,-5.6,.3,9.9,1.7,{escuro:.7});PC.samambaia(FE,r,5.4,.3,10,1.6,{escuro:.7});PC.bromelia(D,r,-5.6,1.1,9.7,1.2,[0,0],{escuro:.3});PC.bromelia(D,r,5.9,1.0,9.9,1.2,[0,0],{escuro:.3});
 Kit.prototype.moldura.call({camera:(camera.updateMatrixWorld(),camera),nv:0,FE,r,J:D},[[-1.0,-1.0,6.5,'folha',1.9],[1.12,-1.04,6.5,'folha',1.8],[-.80,-1.08,6.5,'flor',.85],[.80,-1.08,6.5,'fronde',1.1],[-1.0,1.02,6.5,'copa',1.3],[1.0,1.02,6.5,'copa',1.3],[-1.02,.1,6.8,'folha',1.0],[1.02,.0,6.8,'folha',1.0]]);
 const solido=P.guarda(MT.matCenario(U)),mFol=P.guarda(MT.matCenario(U,{mapa:P.folhas,recorte:true,vento:.12,dupla:true,aro:.5}));
 const mS=P.malha(S,solido,{sombra:true,liso:true,nome:"pedras"});P.traco(mS,.02);P.malha(T,solido,{nome:"troncos"});const mD=P.malha(D,P.guarda(MT.matCenario(U,{dupla:true})),{camada:1,nome:'detalhes'});
 P.malha(topo,P.guarda(MT.matCenario(U,{mapa:P.guarda(TX.texTopo()),aro:0,limpo:true})),{camada:1,nome:'topo_casas'});const mSim=P.guarda(MT.matSimbolo(U,P.guarda(TX.texSimbolos())));P.malha(simb,mSim,{camada:1,ordem:2,nome:'simbolos'});
 for(let i=0;i<V.u.length;i+=2){V.u[i]=2/3+V.u[i]/3;V.u[i+1]=.5+V.u[i+1]*.5}for(const E of[FE,V]){const o=F.q;for(const k of['p','n','c','u','a'])for(const v of E[k])F[k].push(v);for(const i of E.i)F.i.push(i+o)}P.malha(F,mFol,{camada:1,nome:'folhagem'});
 P.fundo(new THREE.Vector3(0,0,-1));P.agua(obj,trilha);
 P.veus([[-8,1.1,-13,17,3.6],[9,1.2,-14,18,3.8],[0,.9,-17,20,3],[-12.5,.8,-8.6,10,2.2,.4],[12.5,.8,-8,10,2.2,-.4]],[[6.5,11,-9.6,3.2,12,-4.4],[9.6,11,-7.6,2.2,12,-4.2],[-3.4,11.5,-10,2.6,12,-4],[1.2,12,-3.4,1.6,12.5,-4.4],[-6,11,-6,2,12,-3.8]]);
 P.ar(64,0,-1,12.5,9.5,30);const vd=reacoes(P);bichos(P,obj,{cz:-1,rx:12,rz:9,tocas:[[-14,-12.5,1.1],[9,-11.6,1],[-7.6,-11.5,.95],[15.6,-13.5,1.1]]});
 const b1=P.luz(0,[px-2.75,1.35,pz+1.2],4.6,'#FF7A2A',1.7),b2=P.luz(1,[px+2.75,1.35,pz+1.2],4.6,'#FF7A2A',1.7);P.luz(2,[px,2.5,pz+1.1],4.2,'#5CFFB4',.5);const c1=b1.clone();
 const api={cena,camera,casas,premio,luzes:{lua:P.sol,ceu:P.ceu},destaca(i){mSim.uniforms.ativa.value=i??-1},atualiza(dt,t){U.t.value=t;vd.passo(dt,t);premio.position.y=2.5+Math.sin(t*1.3)*.1;premio.rotation.y=Math.sin(t*.7)*.5;const k=.88+.08*Math.sin(t*9)+.06*Math.sin(t*14.3+1);b1.copy(c1).multiplyScalar(k);b2.copy(c1).multiplyScalar(.88+.08*Math.sin(t*8+2)+.06*Math.sin(t*13+4))},larga(){P.larga()}};api.atualiza(0,0);P.assa();return api}

// ---------------------------------------------------------------- arena "Olha o rolo"
// Regra (minis.js): pista 15 x 7, topo em y=0; tronco nasce em x=8,5 e some em x=-10; {x,z,c,r,v}: c=7,r=.48 pula-se; c=3,5,r=.75 desvia-se.
export function criaArenaRolo(rend){const NV=-1.55,P=new Palco(rend,{lua:[.62,.12,-1],sol:[-.30,.80,.42],nevoa:[15,60],foco:new THREE.Vector3(0,0,0),alcance:10.5,semente:77,nivel:NV}),{cena,U,r}=P;
 const camera=new THREE.PerspectiveCamera(42,16/9,.3,160);camera.position.set(-10.2,8.3,13.9);camera.lookAt(.25,-.1,-.35);camera.layers.enable(1);camera.updateMatrixWorld();
 const S=new Monte(),T=new Monte(),D=new Monte(),simb=new Monte(),simbW=new Monte(),F=new Monte(),FE=new Monte(),V=new Monte(),pistaM=new Monte(),topo=new Monte(),obj=[];
 PC.pista(pistaM,topo,r,NV);obj.push([1.4,0,9.2,-4.62]);
 // limite da pista: greca gravada nas duas beiras
 for(let k=0;k<12;k++)for(const s of[-1,1]){const x0=-7.5+k*1.25,z=s*3.26,h=.31*s;PC.decalque(simb,5,(s>0?[[x0,.012,z+h],[x0+1.25,.012,z+h],[x0+1.25,.012,z-h],[x0,.012,z-h]]:[[x0+1.25,.012,z+h],[x0,.012,z+h],[x0,.012,z-h],[x0+1.25,.012,z-h]]),[.7,.7,.7],99,.8)}
 const ilha=(x,z,a,b,h=.42)=>{PC.ilha(S,r,x,z,a,b,h);obj.push([x,z,a*.98,b*.98])};
 ilha(-3.4,-9.2,2.6,1.5);PC.roda(S,simbW,r,-3.4,-9.4,1.9,-.55);PC.pilha(S,r,-1.3,-9,.8,.15);
 ilha(3.6,-8.8,2.3,1.5);PC.menir(S,simbW,r,3.2,-9.1,3.3,1.25,-.6,{inc:.05});PC.menir(S,simbW,r,4.9,-8.6,2.1,1.0,-.8,{inc:-.07});
 ilha(-8.9,-8,1.6,1.2);PC.menir(S,simbW,r,-8.9,-8.2,2.7,1.15,-.2,{inc:-.06});ilha(9.5,-7.6,2.2,1.6);PC.pilha(S,r,8.4,-7.4,.9,.15);ilha(6.2,7.8,1.6,1.1,.35);PC.pilha(S,r,6.6,7.7,.62,.15);
 for(const[x,z]of[[-6.2,-5.3],[5.4,-5.4]]){PC.pedra(S,r,x,.4,z,.75,1.15,.7,{ry:.4});PC.cuia(D,r,x,1.36,z,1.35);obj.push([x,z,.78])}
 for(const[x,z,ra,n,e]of[[-6.5,-13.5,1.0,6,0],[.6,-14.5,1.05,6,0],[6.6,-12.6,1.1,7,0],[12.6,-9.6,1.25,7,0],[-13,-9.5,1.1,6,0],[16.5,-3.4,1.3,6,0],[13.5,-17,1,6,0],[-2.6,-20,.9,5,0],[7.6,-20,.9,5,0],[15.5,6.5,1.1,6,.2],[-16.5,-2,1.2,6,.2],[21,-10,1.1,6,0]]){PC.tronco(T,r,{x,z,raio:ra,raizes:n,abre:2.6,alt:17,seg:30,nv:10,escuro:e,inc:[r.e(-.02,.02),0]});obj.push([x,z,ra*1.9]);if(z>-16){for(let k=0;k<4;k++){const a=r()*6.28;PC.samambaia(F,r,x+Math.cos(a)*ra*2.1,.1,z+Math.sin(a)*ra*2.1,r.e(.9,1.4))}for(let k=0;k<3;k++)PC.orelha(D,x+Math.cos(1.4+k*.4)*ra*.92,1.4+k*.55+ra,z+Math.sin(1.4+k*.4)*ra*.92,.42-k*.08);}}
 for(const[x,z,a,b,n]of[[-3.4,-9.2,2.2,1.1,8],[3.6,-8.8,2,1.1,8],[-8.9,-8,1.3,.9,5],[9.5,-7.6,1.8,1.2,7],[6.2,7.8,1.2,.7,5]])for(let k=0;k<n;k++){const g=k/n*6.28+r()*.5;PC.samambaia(F,r,x+Math.cos(g)*a,.12,z+Math.sin(g)*b,r.e(.65,1.1),{tom:r()*.4})}
 for(const[x,z,w,h]of[[-10,-13,3,1.6],[-3,-13.5,2.4,1.3],[3.6,-13.5,2.4,1.2],[10,-13,3,1.6],[4,-19,4,1.9],[-7,-19,4,1.9],[12,-14,3,2],[17,-8,3,2],[18,-14,4,2.2],[-14,-14,4,2.2],[1,-22,4,1.6]])PC.moita(F,r,x,h*.5,z,w,h,1.4,{n:11,tam:1.7,tom:.35});
 // musgo, plantas e cogumelos agarrados à boca de raízes e às beiras, sempre fora da pista
 for(const[x,y,z,e]of[[8.9,4.9,.4,1.2],[9.2,4.5,-2.2,1.1],[9.2,4.3,2.6,1.1],[9.6,2.6,4.9,1.1],[9.6,2.4,-4.9,1.1]])PC.samambaia(F,r,x-.6,y-1,z,e);PC.bromelia(D,r,7.6,3.5,-1.1,1.3,[0,.7]);PC.bromelia(D,r,7.7,3.3,1.7,1.2,[0,.7]);
 for(const[x,z]of[[-5.5,4.35],[-1.2,4.42],[3.6,4.4],[-3.9,-4.4],[1.2,-4.4],[7,4.3]]){PC.samambaia(F,r,x,1.0,z,.55,{n:8});PC.cogumelos(D,r,x+.6,1.05,z,3,.7)}
 [[-9.6,3.4,.8,1],[-10.6,1.7,.55,0],[-9.8,-1.5,.75,0],[-10.6,-3,.45,1],[-5.4,6.6,.75,1],[-4.1,7.4,.5,0],[-1.2,6.4,.6,0],[.2,7.2,.8,1],[1.6,6.5,.42,0],[4,6.3,.5,0],[-.6,-6.6,.7,1],[.8,-7.3,.5,0],[-5.9,-7.3,.6,0],[6.6,-7.0,.55,1],[-7.4,8.4,.7,0]].forEach(([x,z,q,f])=>{PC.regia(V,D,r,x,z,q,!!f);obj.push([x,z,q*.96])});
 for(const[a,b,q]of[[[-6.4,7.5,-13.4],[.6,8.2,-14.4],2.2],[[.6,7.4,-14.4],[6.6,8,-12.6],2.4],[[6.6,7.6,-12.6],[12.5,7,-9.6],2.0]])PC.cipo(D,a,b,q,.07,mix(C.casca,C.musgo,.3));
 for(const[x,y,z,w,h]of[[-6,8.4,-12.6,4,1.8],[1,9,-13.4,4,1.6],[7,8.6,-11.8,4,1.8],[13,8,-9,4,2]])PC.moita(F,r,x,y,z,w,h,1.6,{n:14,tam:2.5,tom:.3});for(const[x,y,z,ry]of[[-8,8,-12,.1],[3.7,8.4,-13,0],[10,8,-10.6,-.3]])PC.cortina(F,r,x,y,z,2.6,4,ry);
 // moldura escura nos cantos de baixo do quadro
 PC.folhaLarga(FE,r,-3.2,.6,9.9,2.3,{n:7,escuro:.74});PC.samambaia(FE,r,-2.4,.9,10.3,1.3,{escuro:.7});PC.folhaLarga(FE,r,-12.8,1.0,5.2,2.4,{n:7,escuro:.74});PC.samambaia(FE,r,-12,1.0,5.9,1.4,{escuro:.7});
 // a árvore oca: franja de cipós dos lados da boca, orelhas-de-pau e samambaias na testa
 for(const[x,y,z,w,h,ry]of[[7.5,6.0,4.6,1.5,3.2,-1.2],[7.6,6.4,-3.9,1.7,3.4,-1.5],[7.4,7.8,2.8,2.0,1.5,-1.4],[7.5,8.0,-1.6,2.2,1.3,-1.6]])PC.cortina(F,r,x,y,z,w,h,ry);for(const[y,z,e]of[[6.1,3.4,1.3],[6.5,1.2,1.5],[6.6,-.9,1.4],[6.2,-2.9,1.3]])PC.samambaia(F,r,7.6,y-1.0,z,e,{n:9});
 for(const[y,z,e]of[[5.3,2.2,.5],[5.7,2.7,.38]])PC.bola(D,7.9,y,z,e,e*.22,e,d=>d[1]>0?mix(hex('#C9703A'),hex('#FFD08A'),Math.abs(d[0])):hex('#FFF0CC'),{n:14,v:6});
 Kit.prototype.moldura.call({camera,nv:NV,FE,r,J:D},[[-.99,-1.0,7,'folha',1.5],[.99,-1.0,7,'folha',1.7],[.86,-1.06,7,'flor',.8],[-1.0,1.02,7,'copa',1.1]]);
 const solido=P.guarda(MT.matCenario(U)),duplo=P.guarda(MT.matCenario(U,{dupla:true})),mFol=P.guarda(MT.matCenario(U,{mapa:P.folhas,recorte:true,vento:.12,dupla:true,aro:.5})),mSim=P.guarda(MT.matSimbolo(U,P.guarda(TX.texSimbolos())));
 const mp=P.malha(pistaM,duplo,{y:0,liso:true,sombra:false,nome:'pista'});P.traco(mp);P.malha(topo,P.guarda(MT.matCenario(U,{mapa:P.guarda(TX.texTabua()),aro:0,limpo:true})),{y:0,camada:1,nome:'tabua'});P.malha(simb,mSim,{y:0,camada:1,ordem:2,nome:'greca'});
 const mS=P.malha(S,solido,{sombra:true,liso:true,nome:"pedras"});P.traco(mS);P.malha(T,solido,{nome:"troncos"});P.malha(D,duplo,{camada:1,nome:'detalhes'});P.malha(simbW,mSim,{camada:1,ordem:2,nome:'simbolos'});for(let i=0;i<V.u.length;i+=2){V.u[i]=2/3+V.u[i]/3;V.u[i+1]=.5+V.u[i+1]*.5}for(const E of[FE,V]){const o=F.q;for(const k of['p','n','c','u','a'])for(const v of E[k])F[k].push(v);for(const i of E.i)F.i.push(i+o)}P.malha(F,mFol,{camada:1,nome:'folhagem'});
 P.fundo(new THREE.Vector3(0,0,-1));P.agua(obj,null);
 P.veus([[-8,NV+1.1,-15,17,3.6],[6,NV+1.2,-15.5,18,3.8],[14,NV+1,-11,12,3,-.5],[1,NV+.9,-19,20,3]],[[3,10,-11,3,12.5,3.4],[-3,10,-9.4,2.2,12.5,3.2],[9,10,-9,2.4,12.5,3.4]]);P.ar(44,0,-3,12,8,26);const vd=reacoes(P);bichos(P,obj,{cz:-1,rx:13,rz:9,tocas:[[-6.5,-13.5,1],[.6,-14.5,1.05],[6.6,-12.6,1.1],[-13,-9.5,1.1]]});let caiu=0;
 P.luz(0,[-6.2,NV+2.4,-4.7],4.4,'#FF7A2A',1.5);P.luz(1,[5.4,NV+2.4,-4.8],4.4,'#FF7A2A',1.5);const L0=U.luzC.value[0].clone();
 // troncos que rolam (8 reservados) e avisos no chão
 const mr=P.guarda(MT.matCenario(U)),mTr=P.guarda(MT.matTraco(U,.026)),branco=new THREE.Color(1,1,1),tora=[false,true].map(a=>{const m=new Monte();PC.rolo(m,r,a);const g=P.guarda(m.geo(true)),I=new THREE.InstancedMesh(g,mr,8),t=new THREE.InstancedMesh(g,mTr,8);for(let i=0;i<8;i++)I.setColorAt(i,branco);t.instanceMatrix=I.instanceMatrix;I.name=a?'rolos_altos':'rolos_baixos';I.castShadow=I.receiveShadow=true;I.frustumCulled=t.frustumCulled=false;I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);t.layers.set(1);I.add(t);I.count=t.count=0;cena.add(I);return[I,t]}),rolos=Array.from({length:8},()=>new THREE.Object3D());
 const ga=P.guarda(new THREE.InstancedBufferGeometry());ga.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.5,1,0,.5,1,0,-.5,0,0,-.5],3));ga.setIndex([0,1,2,0,2,3]);const pi=new THREE.InstancedBufferAttribute(new Float32Array(32),4),mo=new THREE.InstancedBufferAttribute(new Float32Array(16),2);pi.setUsage(THREE.DynamicDrawUsage);mo.setUsage(THREE.DynamicDrawUsage);ga.setAttribute('pista',pi);ga.setAttribute('modo',mo);ga.instanceCount=0;const av=new THREE.Mesh(ga,P.guarda(MT.matAviso(U)));av.frustumCulled=false;av.layers.set(1);av.renderOrder=3;av.name='avisos';cena.add(av);
 // espirro quando o tronco cai na água, na ponta esquerda
 const ge=P.guarda(new THREE.InstancedBufferGeometry()),ep=[],eu=[],eg=[],ei=[];const q4=(P4,g)=>{const b=ep.length/3;for(const p of P4)ep.push(...p),eg.push(...g);eu.push(0,0,1,0,1,1,0,1);ei.push(b,b+1,b+2,b,b+2,b+3)};q4([[-1,.05,1],[1,.05,1],[1,.05,-1],[-1,.05,-1]],[0,0,0]);for(let k=0;k<14;k++)q4([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],[k/14*6.283,r(),1]);ge.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(eu,2));ge.setAttribute('gota',new THREE.Float32BufferAttribute(eg,3));ge.setIndex(ei);const on=new THREE.InstancedBufferAttribute(new Float32Array(16),4);on.setUsage(THREE.DynamicDrawUsage);ge.setAttribute('onde',on);ge.instanceCount=0;const es=new THREE.Mesh(ge,P.guarda(MT.matEspirro(U)));es.position.y=NV;es.frustumCulled=false;es.layers.set(1);es.renderOrder=4;es.name='espirro';cena.add(es);
 const X0=-7.6;
 const api={cena,camera,rolos,chao:{largura:15,fundo:7},luzes:{lua:P.sol,ceu:P.ceu},
  // estado = {rolos:[{x,z,c,r,v}]}, na ordem da regra. Tudo sai desses números: nada é guardado entre quadros.
  atualiza(dt,t,estado){U.t.value=t;vd.passo(dt,t,estado);const k=.9+.08*Math.sin(t*9)+.05*Math.sin(t*14.3);U.luzC.value[0].copy(L0).multiplyScalar(k);U.luzC.value[1].copy(L0).multiplyScalar(.9+.08*Math.sin(t*8+2)+.05*Math.sin(t*13+4));
   const R=estado?.rolos||[],nt=[0,0];let n=0,e=0;for(let i=0;i<8;i++){const o=rolos[i],q=R[i];o.visible=!!q;if(!q)continue;const s=Math.max(0,X0-q.x),alto=q.c<5;const cai=s*s*13/Math.max(16,(q.v||6)**2);o.position.set(q.x,q.r-cai,q.z);o.rotation.z=-q.x/q.r;o.scale.set(q.r,q.r,q.c-.04);o.updateMatrix();tora[+alto][0].setMatrixAt(nt[+alto]++,o.matrix);
     if(q.x>X0+.1){let fim=-7.55;/* o aviso para no tronco da frente: cada trecho da pista mostra só quem chega primeiro */for(const p of R)if(p!==q&&p.x<q.x&&Math.abs(p.z-q.z)<(p.c+q.c)/2-.2)fim=Math.max(fim,Math.min(p.x,q.x-q.r));pi.setXYZW(n,q.x-q.r*.3,q.z,q.c,fim);mo.setXY(n,+alto,Math.min(1,(8.6-q.x)*1.6+.25));n++}
     const v=q.v||6,sg=Math.sqrt(Math.max(0,(q.r*.3-NV)*Math.max(16,v*v)/13)),id=(s-sg)/v/.55;if(id>0&&id<.12&&t-caiu>.4){caiu=t;vd.susta(X0-sg,q.z,.8)}if(id>0&&id<1&&e<4){on.setXYZW(e,X0-sg,q.c*.5,q.z,id);e++}}
   tora.forEach(([I,t],j)=>{I.count=t.count=nt[j];I.visible=nt[j]>0;I.instanceMatrix.needsUpdate=true});ga.instanceCount=n;pi.needsUpdate=mo.needsUpdate=true;ge.instanceCount=e;on.needsUpdate=true;av.visible=n>0;es.visible=e>0},
  larga(){P.larga()}};api.atualiza(0,0);P.assa();return api}
