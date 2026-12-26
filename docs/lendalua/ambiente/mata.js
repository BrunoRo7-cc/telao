// Tabuleiro completo: 41 casas na ordem do grafo, dois atalhos, câmera que segue.
import * as THREE from 'three';
import {Monte,sorteio,hex,mix,M4} from './util.js';
import * as PC from './pecas.js';
import * as MT from './materiais.js';
import * as TX from './texturas.js';
import {Kit} from './kit.js';
import {grafo,TIPO} from './grafo.js';
import {ligaLua} from './lua.js';
export function amuleto(k){const J=new Monte(),A=new Monte();PC.sapo(J,34);PC.aro(A);const g=new THREE.Group(),m=k.P.guarda(MT.matJade(k.U));g.name='muiraquita';g.add(new THREE.Mesh(k.P.guarda(J.geo()),m),new THREE.Mesh(k.P.guarda(A.geo()),m));k.cena.add(g);return g}
export function criaMata(rend){const G=grafo(),c=G.c,k=new Kit(rend,{cam:[[0,34,40],[0,0,1.5]],sol:[.52,.78,.34],lua:[.16,.12,-1],nevoa:[16,72],alcance:12.5,luaSolta:true,semente:4141,detalhe:.82,sombra:1536}),{r,S,T,D,F,simb,simbW,V,obj}=k,topo=new Monte(),_m=k.P.moveCam=true,R=PC.RCASA,C=PC.COR;
 const casas=c.map((q,i)=>{PC.casa(S,topo,simb,q.x,q.z,TIPO[q.t],i,R,q.y,24);obj.push([q.x,q.z,R*1.08]);if(q.y>1.05)for(const a of[-1,0,1]){const g=a*Math.PI/4;PC.frisa(simbW,M4(q.x+Math.sin(g)*R*.96,q.y*.56,q.z+Math.cos(g)*R*.96,0,g),R*.8,q.y*.52,.1,[1,1,1],0,.9)}return{pos:new THREE.Vector3(q.x,q.y,q.z),tipo:TIPO[q.t],t:q.t,px:q.px}});
 // lajes entre casas, na altura do trecho; nos atalhos altos viram pilares ligados por raiz
 const pts=[];c.forEach((q,i)=>q.px.forEach(j=>{const n=c[j],dx=n.x-q.x,dz=n.z-q.z,L=Math.hypot(dx,dz),vao=L-R*2,m=vao>1.75?3:2;for(let a=0;a<m;a++){const u=(R+vao*(a+.5)/m)/L,s=(a%2?1:-1)*.13,x=q.x+dx*u-dz/L*s,z=q.z+dz*u+dx/L*s,y=q.y+(n.y-q.y)*u-.2;PC.laje(T,r,x,z,m===3?.33:.36,Math.atan2(dz,dx),Math.max(.26,y));pts.push([x,z]);if(y<.9)obj.push([x,z,.36])}
   if(q.y>.95||n.y>.95){const N=8,P=[];for(let a=0;a<=N;a++){const u=a/N;P.push([q.x+dx*u+Math.sin(u*9+i)*.16+dz/L*.42,q.y+(n.y-q.y)*u-.5-Math.sin(u*3.14)*.28,q.z+dz*u-dx/L*.42])}T.tubo(P,u=>.2+.05*Math.sin(u*7+i),(u,g)=>mix(C.casca,mix(C.musgo,C.musgoL,u),Math.sin(g)>.2?.75:.1),7)}}));
 const longe=(x,z,d)=>c.every(q=>Math.hypot(q.x-x,q.z-z)>d)&&pts.every(q=>Math.hypot(q[0]-x,q[1]-z)>d-.8);
 // nada alto pode ficar entre a câmera e uma casa: a câmera olha de z+ para a casa
 const tapa=(x,z,h,l=2.6)=>c.some(q=>Math.abs(q.x-x)<l+Math.abs(q.z-z)*.12&&z>q.z-.4&&z<q.z+15&&h>q.y+.4+(z-q.z)*.55);
 // ---- lugares, para a pessoa saber onde está
 // nordeste: o portal grande com a lua atrás
 k.ilha(3.6,-19.5,4.6,2.1,.36,7);PC.portal(S,simbW,r,3.6,-19.6,{alt:5.6});for(const s of[-1,1])PC.cuia(D,r,3.6+s*2.9,.5,-18.5,1.3);
 // boca do atalho de baixo: dois portais menores
 for(const[x,z]of[[18.4,-13.6],[-.6,11.6]])k.ilha(x,z,1.1,.7,.24);
 // noroeste: roda partida; oeste: menires; leste: pilhas; centro: menires baixos
 k.ilha(-24.6,-13.4,3,2,.42,7);PC.roda(S,simbW,r,-24.4,-13.8,2.1,.55);
 k.ilha(-14.6,-2.2,2.2,1.4,.36,6);PC.menir(S,simbW,r,-15,-2.6,2.5,1.15,.35,{inc:-.06});PC.menir(S,simbW,r,-13.6,-2,1.5,.9,.5,{inc:.09});
 k.ilha(17.6,2.2,1.9,1.2,.34,5);PC.pilha(S,r,17.4,2,1.05,.1);
 k.ilha(-2.2,3.4,2.2,1.3,.34,6);PC.roda(S,simbW,r,-2.4,3.1,1.0,.2);k.ilha(-7.6,-7.2,1.9,1.2,.34,5);PC.menir(S,simbW,r,-7.6,-7.6,1.7,1.0,.1,{inc:.05});
 k.ilha(9.6,-3,1.7,1.1,.34,5);PC.pilha(S,r,9.4,-3.2,.85,.1);k.ilha(13.2,6.6,1.6,1,.3,5);PC.menir(S,simbW,r,13.2,6.4,1.4,.9,-.2,{inc:-.05});
 // sudoeste: bosque de cogumelos gigantes que acendem
 for(const[x,z,e]of[[-26,3.2,3.4],[-25,5.6,2.5],[-24.6,1,2.1],[-9.6,8,1.8],[-8.2,8.6,1.2],[24.8,-1.6,2.4],[25.6,1.2,3]]){k.ilha(x,z,e*.5,e*.42,.24,3);PC.cogumelos(D,r,x,.15,z,3,e)}
 // lojas: barraca de folha com lamparina; cestos: ninho trançado de quem carrega tudo
 for(const i of G.lojas){const q=c[i],s=i===36?1:q.z>0?1:-1,x=q.x+(i===36?2.5:.2),z=q.z+(i===36?-.4:s*-2.5);const X=i===2?q.x:x,Z=i===2?q.z-2.7:i===16?q.z-2.7:z;barraca(k,X,Z);obj.push([X,Z,1.2,.9])}
 for(const i of G.cestos){const q=c[i],x=q.x+(i===9?-2.6:2.7),z=q.z-.2;cesto(k,x,z);obj.push([x,z,1])}
 // árvores: só onde não tapam casa nenhuma
 const arv=[],q2=sorteio(909);for(let a=0;a<900&&arv.length<30;a++){const x=q2.e(-36,36),z=q2.e(-32,13),ra=q2.e(.85,1.35);if(!longe(x,z,ra*1.6+2)||tapa(x,z,20,3.4)||arv.some(o=>Math.hypot(o[0]-x,o[1]-z)<5.4)||Math.hypot((x-3.6)*.7,z+19.5)<4.6||Math.abs(x-3.6-(-19-z)*.16)<4.6&&z<-17)continue;arv.push([x,z,ra])}
 for(const[x,z,ra]of arv)k.arvore(x,z,ra,{seg:20,nv:7,copa:true});
 for(let a=0,n=0;a<500&&n<30;a++){const x=q2.e(-36,36),z=q2.e(-30,14),h=q2.e(1.1,2),w=q2.e(2,3.4);if(Math.abs(x)<25&&z>-16||!longe(x,z,w*.75+1.9)||tapa(x,z,h+.7,w)||obj.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+w*.6))continue;n++;k.moitas([[x,z,w,h]]);obj.push([x,z,w*.7,.9])}
 // ilhotas com planta e vitórias-régias preenchem a água sem encostar no caminho
 for(let a=0,n=0;a<900&&n<24;a++){const x=q2.e(-27,27),z=q2.e(-19,19),e=q2.e(.5,.95);if(!longe(x,z,e+1.75)||obj.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+e+.4))continue;n++;k.ilha(x,z,e,e*.7,.24);PC.samambaia(F,r,x,.12,z,e*.95,{n:8});if(n%2)PC.bromelia(D,r,x+e*.4,.16,z+.2,.85);if(n%3===0)PC.cogumelos(D,r,x-e*.4,.12,z+.15,4,.8)}
 for(let a=0,n=0;a<1600&&n<46;a++){const x=q2.e(-29,29),z=q2.e(-20,21),e=q2.e(.36,.88);if(!longe(x,z,e+1.6)||obj.some(o=>Math.hypot(o[0]-x,o[1]-z)<Math.max(o[2],o[3]||0)+e+.12))continue;n++;k.regias([[x,z,e,n%3===0]])}
 for(let a=0,n=0;a<400&&n<9;a++){const x=q2.e(-27,27),z=q2.e(-19,19);if(!longe(x,z,2.4)||obj.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+.7))continue;n++;const e=q2.e(.35,.6);PC.pedra(T,r,x,.05,z,e,e*.7,e*.85);obj.push([x,z,e*.95])}
 // cipós entre troncos vizinhos do fundo
 for(let i=0;i<arv.length;i++)for(let j=i+1;j<arv.length;j++){const A=arv[i],B=arv[j],d=Math.hypot(A[0]-B[0],A[1]-B[1]);if(d<9.5&&q2()<.45&&Math.min(A[1],B[1])<-8)PC.cipo(D,[A[0],q2.e(6.4,8.4),A[1]],[B[0],q2.e(6.4,8.4),B[1]],q2.e(1.3,2.3),.075,mix(C.casca,C.musgo,q2()*.6),12)}
 for(const[x,z,ra]of arv)if(z<-9&&q2()<.8){k.copas([[x+q2.e(-1,1),q2.e(9.5,11),z+1.2,3.4,1.6]]);if(q2()<.6)PC.cortina(F,r,x+1.8,9.4,z+1.6,2.4,q2.e(3,4.4),0)}
 const mTopo=k.P.guarda(MT.matCenario(k.U,{mapa:k.P.guarda(TX.texTopo()),aro:0,limpo:true}));k.P.malha(topo,mTopo,{camada:1,nome:'topo_casas'});
 const volta=[];for(let i=0;i<=28;i++)volta.push([c[i%28].x,c[i%28].z]);const at1=[4,28,29,30,31,32,33,34,17].map(i=>[c[i].x,c[i].z]),at2=[19,35,36,37,38,39,40,27].map(i=>[c[i].x,c[i].z]);volta.q=[at1,at2];k.U.nevoaD.value.set(44,110);
 const mS=k.mSimb;k.fecha({centro:[0,0,-3],caminho:volta,cel:22,vaga:110,area:[0,-1,27,19],folhas:60,veus:[[-20,1.1,-22,20,3.8],[6,1.2,-25,24,4],[25,1.1,-20,18,3.6]],raios:[[-16,12,-16,3,13,-4],[-4,12,-20,3.4,13,-4],[12,12,-18,3.2,13,-4.4],[24,12,-14,2.6,13,-4],[-26,12,-8,2.6,13,-4]]});
 k.fogos([[.7,1.4,-17.8],[6.5,1.4,-17.8]],5,1.7);
 // prêmio móvel com um facho para ser visto de longe
 const premio=amuleto(k);premio.visible=false;const jade=k.P.luz(2,[0,-99,0],4.4,'#5CFFB4',.6);const facho=k.sinal(1,`float x=abs(p.x);float b=smoothstep(1.,.1,x)*(.5+.5*smoothstep(.35,.3,x));cor=vec4(.42,1.,.72,b*smoothstep(-1.,-.86,p.y)*pow(max(0.,1.-(p.y*.5+.5)),1.4)*a.x*(.42+.06*sin(t*3.)));`,{modo:'frente',soma:true,ordem:8,nome:'facho'});
 const alvo=new THREE.Vector3(),de=new THREE.Vector3();let u=1,on=false,ini=true;const cp=new THREE.Vector3(),cl=new THREE.Vector3(),cq=new THREE.Vector3();
 k.passos.push((dt,t)=>{facho.ini();if(on){u=Math.min(1,u+dt/1.1);const e=u*u*(3-2*u);premio.position.lerpVectors(de,alvo,e);premio.position.y+=Math.sin(e*Math.PI)*3+Math.sin(t*1.3)*.08;premio.rotation.y=Math.sin(t*.7)*.5+(1-e)*9;k.U.luzP.value[2].set(premio.position.x,premio.position.y-.4,premio.position.z+.9,4.4);facho.poe(premio.position.x,premio.position.y+5.2,premio.position.z,.95,6,u)}facho.fim()});
 const lu=ligaLua(k);
 // lua(fase, ja): 'crescente', 'cheia', 'minguante' ou 'nova', em 1,5 s; ja=true troca na hora
 return k.api({casas,premio,grafo:G,lua:(f,ja)=>lu.troca(f,ja),get fase(){return lu.fase},destaca(i){mS.uniforms.ativa.value=i??-1},
  premioEm(i){if(i==null||i<0){on=premio.visible=false;k.U.luzP.value[2].y=-99;return}const q=c[i];alvo.set(q.x,q.y+3.05,q.z-.25);if(!on){de.copy(alvo).setY(alvo.y+5);on=premio.visible=true}else de.copy(premio.position);u=0;k.vida.susta(q.x,q.z,1);k.vida.festa();premio.scale.setScalar(.8)},
  // câmera de jogo: chame a cada quadro com o ponto a seguir. zoom 1 = normal, <1 perto, >1 longe
  segue(p,dt,zoom=1){if(ini)k.U.nevoaD.value.set(16,72);cq.set(p.x*.96,p.y*.6+8.1*zoom,p.z+11.6*zoom);cl.set(p.x*.985,p.y*.6+.95,p.z-1.7);const a=ini?1:1-Math.exp(-dt*4.2);ini=false;cp.lerp(cq,a);(k.olhar||=cl.clone()).lerp(cl,a);k.camera.position.copy(cp);k.camera.lookAt(k.olhar);k.segueSol(k.olhar)},
  geral(){k.U.nevoaD.value.set(44,110);k.camera.position.set(0,34,40);k.camera.lookAt(0,0,1.5);k.segueSol(new THREE.Vector3());ini=true}})}
// barraca de folhas: quatro esteios, telhado de folha larga, balcão com cuias, lamparina
export function barraca(k,x,z,e=1){const{S,D,F,r}=k,C=PC.COR;k.ilha(x,z,1.7*e,1.1*e,.4);for(const[a,b]of[[-1,-.55],[1,-.55],[-1,.55],[1,.55]])D.tubo([[x+a*e,.2,z+b*e],[x+a*1.03*e,1.2*e,z+b*e],[x+a*.95*e,2.15*e,z+b*e]],.075*e,C.cascaL,6);
 S.bloco(M4(x,.86*e,z+.5*e),2.05*e,.14*e,.62*e,hex('#8A6248'),hex('#C79A6C'),{ch:.03,treme:.03,rnd:r});S.bloco(M4(x,.55*e,z+.5*e),1.75*e,.5*e,.4*e,hex('#5A3F38'),hex('#8A6248'),{ch:.03});
 for(const s of[-1,1])for(let i=0;i<6;i++)for(let j=0;j<2;j++){const X=x+(-1.25+i*.5)*e;const P=[[X-.34*e,(2.55-j*.22)*e,z+s*(.05+j*.42)*e],[X+.34*e,(2.55-j*.22)*e,z+s*(.05+j*.42)*e],[X+.3*e,(2.0-j*.22)*e,z+s*(.72+j*.36)*e],[X-.3*e,(2.0-j*.22)*e,z+s*(.72+j*.36)*e]];const c=mix(C.folha,i%2?C.folhaL:C.azul,.3+.2*r());F.cartao(s>0?P:[P[1],P[0],P[3],P[2]],[0,.8,s*.6],c,[.003,.496,.330,.004],.0,0,mix(c,C.folhaE,.4))}
 for(const[a,q]of[[-.7,'#D9417E'],[-.2,'#FFC24A'],[.35,'#46C6C0']])D.grade(10,4,(i,j)=>{const t=-i/10*6.283,p=[[.05,0],[.15,.05],[.17,.16],[.1,.22],[0,.2]][j];return{p:[x+(a+Math.cos(t)*p[0])*e,(.93+p[1])*e,z+(.55+Math.sin(t)*p[0])*e],c:mix(hex(q),C.creme,j===2?.5:0),em:.2}},{fecha:true});
 lamparina(D,x+.86*e,1.72*e,z+.62*e,.8*e)}
export function lamparina(m,x,y,z,e=1){m.tubo([[x,y+.5*e,z],[x,y+.25*e,z]],.018*e,PC.COR.casca,4);m.grade(10,5,(i,j)=>{const a=-i/10*6.283,p=[[0,-.22],[.13,-.2],[.2,0],[.13,.2],[.05,.25],[0,.25]][j];return{p:[x+Math.cos(a)*p[0]*e,y+p[1]*e,z+Math.sin(a)*p[0]*e],c:mix(PC.COR.ouro,PC.COR.brasa,j===2?.1:.55),em:j>0&&j<4?2.1:.4}},{fecha:true})}
// cesto trançado gigante com alças
export function cesto(k,x,z){const{S,D,r}=k,C=PC.COR;k.ilha(x,z,1.3,.95,.3,3);D.grade(18,6,(i,j)=>{const a=-i/18*6.283,p=[[.42,.2],[.62,.42],[.72,.7],[.7,.95],[.76,1.02],[.66,1.0],[.5,.7]][j],q=j<4?1+.04*((i+j)&1?1:-1):1;return{p:[x+Math.cos(a)*p[0]*q,p[1],z+Math.sin(a)*p[0]*q],c:j>4?hex('#3A2620'):((i>>1)+j)&1?hex('#C79A5C'):hex('#8A5A38')}},{fecha:true});
 for(const s of[-1,1])D.tubo([0,1,2,3,4,5,6].map(i=>{const u=i/6*3.1416;return[x+s*(.7+Math.sin(u)*.28),.98+Math.sin(u)*.2,z+Math.cos(u)*.22]}),.04,hex('#C79A5C'),5);for(let i=0;i<7;i++){const a=i*2.4;PC.pedra(S,r,x+Math.cos(a)*.3,.98,z+Math.sin(a)*.3,.17,.15,.17,{musgo:0})}}
