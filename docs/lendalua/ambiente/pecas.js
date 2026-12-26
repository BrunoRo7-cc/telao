// Peças do cenário. Cada função escreve num Monte (malha junta); nenhuma cria objeto solto.
import * as THREE from 'three';
import {hex,mix,esc,lim,suave,ruido,M4,esculpe} from './util.js';
import {CORCASA,QUADRO} from './texturas.js';
const H=(h,k)=>hex(h,k),TAU=Math.PI*2;
export const COR={casca:H('#63485A'),cascaE:H('#33293F'),cascaL:H('#A37F74'),musgo:H('#3C7F49'),musgoL:H('#8CBB52'),molhado:H('#1E3244'),pedra:H('#7D8A9E'),pedraE:H('#4A5673'),pedraL:H('#C6D0CC'),terra:H('#27424A'),clara:H('#BFCBBE'),
 folha:H('#3C9A5A'),folhaE:H('#1C5A4C'),folhaL:H('#9BD06A'),azul:H('#2C8C86'),flor:H('#D9417E'),florL:H('#FF9CC4'),creme:H('#FFE9D0'),ouro:H('#FFC24A'),brasa:H('#FF6A1A'),jade:H('#38C98C'),jadeL:H('#A6FFD0'),noite:H('#0A2A33'),noiteL:H('#17505A')};
const C=COR;
// nível de detalhe das peças miúdas: 1 na amostra, .6 nas cenas com quatro personagens
let DET=1;export const detalhe=v=>{DET=v};const N_=(n,m=3)=>Math.max(m,Math.round(n*DET));
const uvQ=(i,e=.004)=>{const u=(i&1)/3,v=.5-(i>>1)*.5;return[u+e,v+e,u+1/3-e,v+.5-e]};

// Tronco com raízes tabulares: seção em lóbulos finos que se abrem perto da água
export function tronco(m,r,{x,z,raio=.8,alt=14,raizes=6,abre=3,sobe=2.6,seg=60,nv=20,y0=-.35,escuro=0,inc=[0,0],luz=[.6,.2]}={}){const L=[];for(let i=0;i<raizes;i++)L.push({a:(i+r.e(-.28,.28))/raizes*TAU,l:r.e(.7,1.25),f:r.e(13,22),v:r.e(-.35,.35),s:r.e(.75,1.25)});
 const s0=r()*50;m.grade(seg,nv,(i,j)=>{const a=-i/seg*TAU,q=j/nv,y=y0+(alt-y0)*Math.pow(q,1.9),h=Math.max(0,y-y0);let R=raio*(1-.30*y/alt)*(1+.10*(ruido(Math.cos(a)*2+s0,h*.35,Math.sin(a)*2)-.5)*2),crista=0;
   for(const o of L){let d=a-o.a-o.v*Math.exp(-h*.8);d=Math.atan2(Math.sin(d),Math.cos(d));const k=Math.exp(-h/(sobe*.42*o.s)),e=Math.exp(-d*d*o.f*(.5+k*2.3));R+=raio*abre*o.l*k*e*.8+raio*.13*e*Math.exp(-h*.12);crista=Math.max(crista,e*(k*.8+.25))}
   const X=x+Math.cos(a)*R+inc[0]*h+Math.sin(h*.35+s0)*raio*.16,Z=z+Math.sin(a)*R+inc[1]*h+Math.cos(h*.3+s0)*raio*.14;
   let c=mix(C.cascaE,C.casca,suave(.02,.35,crista));c=mix(c,C.cascaL,suave(.45,.95,crista)*.55);
   if(escuro)c=mix(c,mix(C.noite,C.noiteL,crista),escuro);return{p:[X,y,Z],c,u:[i/seg*Math.round(raio*7+3)*.5,h*.045],casca:1}},{fecha:true})}

// Ilhota de terra e musgo
export function ilha(m,r,x,z,rx,rz,h=.5,{escuro=0}={}){const s=r()*90,A=N_(rx>1.3?23:16,9),B=N_(rx>1.3?6:5,3);m.grade(A,B,(i,j)=>{const a=-i/A*TAU,q=1-j/B,k=(.86+.28*ruido(Math.cos(a)*1.6+s,1,Math.sin(a)*1.6+s)),y=-.25+(h+.25)*Math.pow(Math.max(0,Math.cos(q*1.5708)),.6)*(.85+.3*ruido(Math.cos(a)*q*3+s,2,Math.sin(a)*q*3)),n=ruido(Math.cos(a)*q*5+s,q*2,Math.sin(a)*q*5);let c=mix(C.pedraE,C.terra,.5);if(escuro)c=mix(c,C.noite,escuro);return{p:[x+Math.cos(a)*q*rx*k,y,z+Math.sin(a)*q*rz*k],c,casca:-1}},{fecha:true})}

export function pedra(m,r,x,y,z,sx,sy,sz,{musgo=.6,escuro=0,ry=r()*6}={}){const s=r()*90,ca=Math.cos(ry),sa=Math.sin(ry);const A=N_(16,8),B=N_(9,5);m.grade(A,B,(i,j)=>{const a=-i/A*TAU,b=(j/B-.5)*Math.PI;let d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];const pl=Math.max(Math.abs(d[0])*.9+Math.abs(d[2])*.42,Math.abs(d[2])*.95+Math.abs(d[1])*.3,Math.abs(d[1])*1.02);let k=mix([1,0,0],[.86/pl,0,0],.6)[0]*(.88+.26*ruido(d[0]*1.8+s,d[1]*1.8,d[2]*1.8));const X=d[0]*k*sx,Y=d[1]*k*sy,Z=d[2]*k*sz,n=ruido(X*2+s,Y*2,Z*2);let c=mix(C.pedraE,C.pedra,suave(-.6,.3,d[1]+n*.3));if(escuro)c=mix(c,C.noite,escuro);return{p:[x+X*ca-Z*sa,y+Y,z+X*sa+Z*ca],c,casca:musgo>.2?-1:0}},{fecha:true})}

// contorno irregular de uma casa: octógono amolecido
const raioCasa=(a,s)=>{const k=TAU/8,b=((a+s)%k+k)%k-k/2;return lim(.955/Math.cos(b),0,1.02)*(1+.02*Math.sin(a*3+s*7))};
export const ALTCASA=.5,RCASA=1.32;
export function casa(m,topo,simb,x,z,tipo,i,R=RCASA,y=ALTCASA,seg=40){const s=i*.77,perfil=[[1.05,-.5],[1.1,0],[1.13,.14],[1.02,.2],[1,.24],[1,y-.09],[.985,y-.03],[.93,y]],cor=[C.molhado,C.molhado,C.pedraE,C.pedraL,C.pedraE,C.pedra,C.pedraL,C.pedraL];
 const lv=DET<1,JJ=lv?[0,1,2,4,5,7]:[0,1,2,3,4,5,6,7];m.grade(seg,JJ.length-1,(k,j0)=>{const j=JJ[j0],a=-k/seg*TAU,q=raioCasa(a,s)*R*perfil[j][0],n=ruido(Math.cos(a)*3+i*9,j*.7,Math.sin(a)*3);let c=mix(cor[j],C.pedraE,n*.35);return{p:[x+Math.cos(a)*q,perfil[j][1]+(j>5?0:(n-.5)*.03),z+Math.sin(a)*q],c,casca:-1}},{fecha:true});
 // talhos na lateral
 if(!lv)for(let k=0;k<8;k++){const a=k/8*TAU-s;const q=R*1.0*.985;m.bloco(M4(x+Math.cos(a)*q*.985,y-.17,z+Math.sin(a)*q*.985,0,-a+Math.PI/2,0),.34,.12,.12,C.pedra,C.pedraL,{ch:.03})}
 const b=topo.q;topo.v([x,y,z],[0,1,0],[1,1,1],.5,.5);const ro=i*1.3;for(let k=0;k<=seg;k++){const a=-k/seg*TAU,q=raioCasa(a,s)*R*.935;topo.v([x+Math.cos(a)*q,y,z+Math.sin(a)*q],[0,1,0],[1,1,1],.5+Math.cos(a+ro)*.49,.5+Math.sin(a+ro)*.49);if(k)topo.tri(b,b+k,b+k+1)}
 decalque(simb,QUADRO[tipo],[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+u*R*.86,y+.012,z+v*R*.86]),[1,1,1],i,2)}
export function decalque(simb,q,P,c,id=99,em=1.2){const u=(q%4)/4,v=1-((q/4|0)+1)/3,e=.003;simb.cartao(P,[0,1,0],c,[u+e,v+e,u+.25-e,v+1/3-e],id,em)}

// Laje do caminho entre as casas
export function laje(m,r,x,z,R,ry,y=.26){const s=r()*6,A=N_(14,8),pl=DET<1?1:0;m.grade(A,4-pl,(k,j0)=>{const j=j0+(pl&&j0?1:0),a=-k/A*TAU,p=[[1.02,-.4],[1.06,.1],[1,y-.06],[.88,y-.01],[0,y]][j],q=R*p[0]*(1+.09*Math.sin(a*3+s)+.05*Math.sin(a*5+s*2));const X=Math.cos(a)*q*1.18,Z=Math.sin(a)*q*.86;return{p:[x+X*Math.cos(ry)-Z*Math.sin(ry),p[1],z+X*Math.sin(ry)+Z*Math.cos(ry)],c:[C.molhado,C.pedraE,C.pedraL,C.clara,C.clara][j]}},{fecha:true})}

// Marcos de pedra. A frente de cada bloco recebe um pedaço da greca nossa.
export function frisa(simb,M,sx,sy,sz,cor,vert=0,em=1){const V=new THREE.Vector3(),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{V.set(a*sx*.42,b*sy*.40,sz/2+.012).applyMatrix4(M);return[V.x,V.y,V.z]});if(vert)q.unshift(q.pop());decalque(simb,5,q,cor,99,em)}
export function menir(m,simb,r,x,z,h,w,ry,{inc=0,brilho=.75,y=.1,cor=[1,1,1]}={}){const n=Math.max(2,Math.round(h/1.1)),b=new THREE.Matrix4().multiplyMatrices(M4(x,y,z),M4(0,0,0,0,ry,inc));let yy=-.3;for(let i=0;i<n;i++){const hh=(h+.3)/n,k=1-.16*i/n,M=b.clone().multiply(M4(r.e(-.05,.05),yy+hh/2,r.e(-.03,.03),0,r.e(-.07,.07),r.e(-.02,.02)));yy+=hh;const c=mix(C.pedra,C.pedraE,r()*.6),ult=i===n-1;m.bloco(M,w*k,hh*.985,w*.62*k,i?c:mix(c,C.musgo,.5),C.pedraL,{ch:.07,treme:.07,rnd:r,afina:ult?.8:1});if(i%2===(n>2?1:0))frisa(simb,M,w*k,hh,w*.62*k,cor,0,brilho);
  }}
export function pilha(m,r,x,z,e=1,y=.1){let Y=y;for(const[w,h]of[[1.15,.5],[.8,.62],[.98,.36],[.5,.5],[.62,.24],[.26,.34]]){pedra(m,r,x+r.e(-.07,.07)*e,Y+h*e*.48,z+r.e(-.05,.05)*e,w*e*.62,h*e*.6,w*e*.55,{musgo:.55});Y+=h*e*.93}}
// roda de pedra partida, em pé
export function roda(m,simb,r,x,z,R,ry,{brilho=.8}={}){const n=11;for(let i=0;i<n;i++){if(i===2||i===3)continue;const a=-1.35+i/n*TAU,B=M4(x,R*.86,z,0,ry,0).multiply(M4(Math.cos(a)*R,Math.sin(a)*R,0,0,0,a+Math.PI/2)),q=mix(C.pedra,C.pedraE,r()*.6),L=TAU*R/n*.95;m.bloco(B,L,R*.34,.5,Math.sin(a)<-.4?mix(q,C.musgo,.6):q,C.pedraL,{ch:.06,treme:.05,rnd:r});if(i%2===0)frisa(simb,B,L,R*.34,.5,[1,1,1],0,brilho)}}
// Portal: duas lajes que se apoiam uma na outra; o prêmio flutua no vão
export function portal(m,simb,r,x,z,{alt=5,vao=2.5}={}){for(const s of[-1,1]){const h=alt,ax=s*vao,tx=s*.40,dx=tx-ax,L=Math.hypot(dx,h),ang=Math.atan2(-dx,h),n=5,B=M4(x+ax,-.3,z,0,0,ang);for(let i=0;i<n;i++){const hh=(L+.3)/n,k=1.25-.42*i/n,M=B.clone().multiply(M4(r.e(-.04,.04),hh*(i+.5),0,0,r.e(-.03,.03),r.e(-.012,.012)));const q=mix(C.pedra,C.pedraE,r()*.55);m.bloco(M,k,hh*.985,.74,i?q:mix(q,C.musgo,.45),C.pedraL,{ch:.08,treme:.06,rnd:r,afina:i===n-1?.82:1});if(i&&i<n)frisa(simb,M,k,hh,.74,[1,1,1],0,1.25)}
  m.bloco(M4(x+ax*1.06,.12,z,0,.1*s,0),2,.7,1.7,mix(C.pedra,C.musgo,.4),C.pedraL,{ch:.1,treme:.1,rnd:r})}
 // fecho: lápide em losango com o sinal do prêmio
 const T=M4(x,alt+.28,z,0,0,Math.PI/4),K=M4(x,alt+.28,z);m.bloco(T,1.35,1.35,.92,C.pedra,C.pedraL,{ch:.1,treme:.04,rnd:r});const V=new THREE.Vector3();decalque(simb,QUADRO.premio,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{V.set(a*.6,b*.6,.475).applyMatrix4(K);return[V.x,V.y,V.z]}),[1,1,1],99,1.5)}
export function pedestal(m,x,z,y=.5){for(const[w,h,Y]of[[1.7,.6,.1],[1.25,.42,.6],[.86,.34,.97],[1.06,.16,1.2]])m.bloco(M4(x,Y,z,0,Math.PI/4*0,0),w,h,w*.8,C.pedra,C.pedraL,{ch:.05})}
// cuia de barro com brasa: ponto quente no meio do azul
export function cuia(m,r,x,y,z,e=1){m.grade(14,6,(i,j)=>{const a=-i/14*TAU,p=[[.10,0],[.26,.05],[.36,.17],[.37,.29],[.31,.29],[0,.2]][Math.min(5,j)];return{p:[x+Math.cos(a)*p[0]*e,y+p[1]*e,z+Math.sin(a)*p[0]*e],c:j===3||j===4?H('#C8764A'):H('#7A3F30'),em:j>4?1.6:0}},{fecha:true});
 for(let k=0;k<7;k++){const a=k/7*TAU,d=k?.15:0,h=(k?r.e(.24,.42):.66)*e,X=x+Math.cos(a)*d*e,Z=z+Math.sin(a)*d*e;m.grade(6,3,(i,j)=>{const b=-i/6*TAU,q=[.09,.115,.06,0][j]*e*(k?1:1.35);return{p:[X+Math.cos(b)*q+Math.sin(j*1.3+k)*.03*e,y+.2*e+h*[0,.28,.66,1][j],Z+Math.sin(b)*q],c:mix(C.ouro,C.brasa,[0,.15,.7,1][j]),em:[3.2,2.9,2.3,1.7][j]}},{fecha:true})}}

export function cipo(m,a,b,queda,raio,c=C.casca,n=16){const P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([a[0]+(b[0]-a[0])*t+Math.sin(t*9+a[0])*.08,a[1]+(b[1]-a[1])*t-queda*4*t*(1-t),a[2]+(b[2]-a[2])*t+Math.cos(t*8+a[2])*.08])}m.tubo(P,raio,c,5);return P}
export function bromelia(m,r,x,y,z,e=1,ang=[0,0],{escuro=0}={}){const n=N_(15,9),J=DET<1?3:4,B=M4(x,y,z,ang[0],r()*6,ang[1],e),V=new THREE.Vector3();for(let k=0;k<n;k++){const a=k*2.4,q=k/n,L=.62-.34*q,ab=1.15-.85*q,cor=mix(mix(C.folhaE,C.folha,q),C.flor,suave(.55,.85,q)),ponta=mix(mix(C.folha,C.folhaL,.4),C.florL,suave(.5,.85,q));
  m.grade(DET<1?1:2,J,(i,j)=>{if(DET<1)i*=2;const t=j/J,w=(1-t*t)*.085*(i-1),d=.05+Math.sin(t*ab*1.25)*L*.9,h=Math.sin(t*2.2)*L*(.95-ab*.45)+(i===1?-.025:0);V.set(Math.cos(a)*d-Math.sin(a)*w,h,Math.sin(a)*d+Math.cos(a)*w).applyMatrix4(B);let c=mix(cor,ponta,suave(.35,1,t));if(escuro)c=mix(c,C.noite,escuro);return{p:[V.x,V.y,V.z],c}});}}
// folhagem em cartões --------------------------------------------------------
export function samambaia(f,r,x,y,z,e=1,{n=10,escuro=0,tom=0}={}){const a0=r()*6;for(let k=0;k<n;k++){const a=a0+k/n*TAU+r.e(-.2,.2),L=e*r.e(.8,1.25),ab=r.e(.5,1.05),w=L*.36,ca=Math.cos(a),sa=Math.sin(a),[u0,v0,u1,v1]=uvQ(1),S=DET<1?3:4;let cb=mix(C.folhaE,C.folha,r()),ct=mix(cb,C.folhaL,.4+r()*.4);if(tom)cb=mix(cb,C.azul,tom),ct=mix(ct,C.azul,tom*.6);if(escuro){cb=mix(cb,C.noite,escuro);ct=mix(ct,C.noiteL,escuro)}
  const b=f.q;for(let j=0;j<=S;j++){const t=j/S,d=Math.sin(t*(ab+.5))*L*.85,h=Math.sin(t*2.3)*L*(.95-ab*.5),nr=[-ca*.35*t,1-.35*t,-sa*.35*t];for(const s of[-1,1])f.v([x+ca*d-sa*w*s,y+h-.05*Math.abs(s)*L,z+sa*d+ca*w*s],nr,mix(cb,ct,t),s<0?u0:u1,v0+(v1-v0)*t,t*t*.6);if(j){const o=b+j*2;f.tri(o-2,o-1,o+1);f.tri(o-2,o+1,o)}}}}
export function moita(f,r,x,y,z,sx,sy,sz,{n=16,tam=1.1,escuro=0,tom=0,luz=[.55,.75,.3]}={}){for(let k=0;k<n;k++){const a=r()*TAU,cb=r.e(-.75,1),sb=Math.sqrt(1-cb*cb),d=[Math.cos(a)*sb,cb,Math.sin(a)*sb],p=[x+d[0]*sx*.8,y+d[1]*sy*.8,z+d[2]*sz*.8],s=tam*r.e(.75,1.25),yaw=r.e(-.75,.75)+(d[0]*.4),pit=r.e(-.35,.35),rot=r.e(-.6,.6),k2=lim(.5+.5*(d[0]*luz[0]+d[1]*luz[1]+d[2]*luz[2])+r.e(-.12,.12));
  let c=k2<.5?mix(C.folhaE,C.folha,k2*2):mix(C.folha,C.folhaL,(k2-.5)*1.5);if(tom)c=mix(c,C.azul,tom);if(escuro)c=mix(c,mix(C.noite,C.noiteL,k2),escuro);
  const cy=Math.cos(yaw),sy2=Math.sin(yaw),cr=Math.cos(rot),sr=Math.sin(rot),P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const U=(u*cr-v*sr)*s*.5,W=(u*sr+v*cr)*s*.5;return[p[0]+U*cy+W*pit*sy2,p[1]+W,p[2]-U*sy2+W*pit*cy]});f.cartao(P,d,esc(c,.8),uvQ(0),.12+.1*r(),0,c)}}
export function folhaLarga(f,r,x,y,z,e,{n=6,escuro=0,abre=.8,dir=null}={}){for(let k=0;k<n;k++){const a=dir===null?k/n*TAU+r.e(-.3,.3):dir+r.e(-.7,.7),L=e*r.e(.75,1.2),ab=r.e(.35,1)*abre,w=L*.24,ca=Math.cos(a),sa=Math.sin(a),[u0,v0,u1,v1]=uvQ(2);let cb=C.folhaE,ct=mix(C.folha,C.folhaL,r()*.7);if(escuro){cb=mix(cb,C.noite,escuro);ct=mix(ct,C.noiteL,escuro)}const S=5,b=f.q;for(let j=0;j<=S;j++){const t=j/S,d=Math.sin(t*ab*1.4)*L*.8+.03,h=t*L*(1.02-ab*.3)-t*t*t*L*ab*.55;for(const s of[-1,1])f.v([x+ca*d-sa*w*s,y+h,z+sa*d+ca*w*s],[-ca*.6+(-sa*s*.35),.7,-sa*.6+ca*s*.35],mix(cb,ct,t*.8+(s>0?.2:0)),s<0?u0:u1,v0+(v1-v0)*t,t*t*.5);if(j){const o=b+j*2;f.tri(o-2,o-1,o+1);f.tri(o-2,o+1,o)}}}}
export function cortina(f,r,x,y,z,w,h,ry=0,{escuro=0}={}){const [u0,v0,u1,v1]=uvQ(3),c=Math.cos(ry),s=Math.sin(ry),q=a=>escuro?mix(a,C.noite,escuro):a,b=f.q;for(let j=0;j<=3;j++){const t=j/3;for(const k of[-1,1])f.v([x+k*w*.5*c,y-h*t,z-k*w*.5*s],[s*.6,.5,c*.6],q(mix(C.folha,C.folhaE,t)),k<0?u0:u1,v1+(v0-v1)*t,t*t*.9);if(j){const o=b+j*2;f.tri(o-2,o,o+1);f.tri(o-2,o+1,o-1)}}}
// vitória-régia (disco com aba) e flor
export function regia(g,m,r,x,z,R,flor=false){const a0=r()*TAU,b=g.q,n=N_(20,14);const A=N_(22,14);const cor=mix([1,1,1],[.7,1.05,1.1],r());g.v([x,.035,z],[0,1,0],cor,.5,.5);for(let k=0;k<=n;k++){const a=-k/n*TAU,u=.5+Math.cos(a+a0)*.49,v=.5+Math.sin(a+a0)*.49;g.v([x+Math.cos(a)*R*.95,.035,z+Math.sin(a)*R*.95],[0,1,0],cor,.5+(u-.5)*.96,.5+(v-.5)*.96);if(k)g.tri(b,b+k,b+k+1)}
 if(R>.42)m.grade(A,1,(i,j)=>{const a=-i/A*TAU;return{p:[x+Math.cos(a)*R*(j?1.02:.95),j?.035+R*.13:.02,z+Math.sin(a)*R*(j?1.02:.95)],c:j?H('#B8C86A'):H('#8E3F55')}},{fecha:true});if(R>.42&&DET===1)m.grade(A,1,(i,j)=>{const a=i/A*TAU;return{p:[x+Math.cos(a)*R*(j?1.02:.95),j?.035+R*.13:.02,z+Math.sin(a)*R*(j?1.02:.95)],c:j?H('#B8C86A'):H('#3E8A56')}},{fecha:true});
 if(flor)nenufar(m,r,x+R*.3,.06,z+R*.2,.26+R*.12)}
export function nenufar(m,r,x,y,z,e){for(const[n,ab,L,c0,c1]of(DET<1?[[8,1.1,1,C.flor,C.florL],[6,.55,.8,C.florL,C.creme]]:[[9,1.1,1,C.flor,C.florL],[8,.75,.85,C.florL,C.creme],[6,.4,.65,C.florL,C.creme]]))for(let k=0;k<n;k++){const a=k/n*TAU+ab*3;const J=DET<1?2:3;m.grade(DET<1?1:2,J,(i,j)=>{if(DET<1)i*=2;const t=j/J,w=Math.sin(.35+t*2.79)*(DET<1?.21:.17)*(i-1),d=Math.sin(ab)*t*L+.04,h=Math.cos(ab)*t*L*1.05+t*t*.16-Math.abs(i-1)*-.05;return{p:[x+(Math.cos(a)*d-Math.sin(a)*w)*e,y+h*e,z+(Math.sin(a)*d+Math.cos(a)*w)*e],c:mix(c0,c1,t*.8),em:.35}})}
 m.grade(8,2,(i,j)=>{const a=-i/8*TAU;return{p:[x+Math.cos(a)*.13*e*(j<2?1:0),y+(.08+j*.12)*e,z+Math.sin(a)*.13*e*(j<2?1:0)],c:C.ouro,em:1.3}},{fecha:true})}
// orelha-de-pau: disco grosso preso na casca, borda clara
export function orelha(m,x,y,z,e){const pf=[[.2,-.20],[1,.02],[.86,.14],[0,.22]],cor=['#F2D9A8','#FFF0CC','#D97F4A','#B2543A'].map(c=>H(c));m.grade(9,3,(i,j)=>{const a=-i/9*TAU,[R,Y]=pf[j];return{p:[x+Math.cos(a)*R*e,y+Y*e,z+Math.sin(a)*R*e],c:cor[j]}},{fecha:true})}
export function cogumelos(m,r,x,y,z,n=4,e=1){for(let k=0;k<n;k++){const X=x+r.e(-.3,.3)*e,Z=z+r.e(-.3,.3)*e,h=r.e(.12,.34)*e,R=h*r.e(.45,.7);m.tubo([[X,y-.05,Z],[X+.02,y+h*.5,Z],[X,y+h,Z]],R*.17,mix(C.creme,C.azul,.4),DET<1?3:5,{em:.5});const K=DET<1?8:10;m.grade(K,3,(i,j)=>{const a=-i/K*TAU,b=[[.8,-.12],[1,0],[.7,.42],[0,.62]][j];return{p:[X+Math.cos(a)*b[0]*R,y+h+b[1]*R,Z+Math.sin(a)*b[0]*R],c:mix(H('#46E0C0'),H('#C8FFE8'),j===1?1:.2),em:j<2?1.25:.7}},{fecha:true})}}

// Amuleto: sapo de jade em formas geométricas, com aro dourado de degraus
const sm=(a,b,k)=>{const h=lim(.5+.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)},eli=(x,y,z,a,b,c)=>{const q=Math.hypot(x/a,y/b,z/c);return(q-1)*Math.min(a,b,c)*(q<1?1:.9)},cap=(x,y,z,a,b,r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],p=[x-a[0],y-a[1],z-a[2]],t=lim((p[0]*d[0]+p[1]*d[1]+p[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2));return Math.hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)-r};
export function sapo(m,n=46){const f=(x,y,z)=>{const X=Math.abs(x);let d=eli(x,y+.12,z,.40,.44,.27);d=sm(d,eli(x,y-.34,z-.05,.43,.22,.27),.09);d=sm(d,Math.hypot(X-.25,y-.56,z-.10)-.135,.045);
  d=sm(d,cap(X,y,z,[.36,-.36,.05],[.62,-.02,.08],.13),.05);d=sm(d,cap(X,y,z,[.62,-.02,.08],[.60,-.52,.10],.095),.03);d=sm(d,cap(X,y,z,[.60,-.55,.10],[.34,-.60,.22],.075),.03);
  d=sm(d,cap(X,y,z,[.34,.12,.12],[.52,.22,.24],.08),.04);d=sm(d,cap(X,y,z,[.52,.22,.24],[.30,-.10,.32],.07),.03);
  const s=Math.abs(Math.hypot(x,y+.16)-.17);d=Math.max(d,-Math.max(s-.022,.18-z));d=Math.max(d,-Math.max(Math.abs(Math.hypot(x,(y+.16))-.055)-.018,.18-z));
  d=Math.max(d,-Math.max(Math.abs(y-.25-.55*x*x)-.02,X-.34,.1-z));d=Math.max(d,-(Math.hypot(X-.25,y-.57,z-.235)-.045));return d};
 esculpe(m,f,([x,y,z])=>[...mix(C.jade,C.jadeL,suave(-.6,.7,y)*.5+suave(.1,.35,z)*.2),.12],.82,n)}
export function aro(m){const R=1.02,w=.05;m.grade(72,4,(i,j)=>{const a=i/72*TAU,b=j/4*TAU+.785;return{p:[Math.cos(a)*(R+Math.cos(b)*w),Math.sin(a)*(R+Math.cos(b)*w),Math.sin(b)*w*1.3-.02],c:C.ouro,em:.25}});for(let k=0;k<12;k++){const a=k/12*TAU,B=M4(0,0,-.02,0,0,a);const M=B.clone().multiply(M4(R+.12,0,0));m.bloco(M,.14,k&1?.12:.24,.09,C.ouro,C.creme,{ch:.02,em:.25});if(!(k&1))m.bloco(B.clone().multiply(M4(R+.24,0,0)),.1,.11,.07,C.ouro,C.creme,{ch:.02,em:.25})}}

// ------------------------------------------------------------------ arena do rolo
// Tronco gigante caído, aplainado em cima. Topo em y=0; a água fica em y=nivel.
export function pista(m,topo,r,nivel){const X0=-7.6,X1=9.2,pf=[[4.0,-3.2],[4.55,-1.7],[4.6,-1.0],[4.4,-.48],[4.02,-.14],[3.76,-.02],[3.62,0]];
 for(const s of[1,-1])m.grade(56,pf.length-1,(i,j)=>{const x=X0+(X1-X0)*i/56,[z0,y0]=pf[j],k=ruido(x*.9,j*.9+s*7,3),n=ruido(x*.5+9,j*1.4,s*4),fr=j<5?1:0;let c=[C.molhado,C.cascaE,C.casca,C.casca,C.cascaL,H('#A98F70'),H('#A98F70')][j];if(j<4)c=mix(C.cascaE,C.casca,suave(.3,.7,ruido(x*.7,j*2.4,s*3)));if(j===4)c=mix(C.musgo,C.musgoL,.25+.5*n);return{p:[x,y0+fr*(k-.5)*.12,s*(z0+fr*(k-.5)*.34)],c,u:[j*.16+s,x*.05],casca:j<5?1:0}},{inv:s<0});
 // topo cortado: anéis de crescimento na ponta esquerda, virados para a câmera
 const cont=a=>{const P=[];for(let k=pf.length-1;k>=0;k--)P.push([pf[k][0],pf[k][1]]);const L=[...P.map(([z,y])=>[z,y]).reverse().map(p=>p),...P.map(([z,y])=>[-z,y])];const t=a*(L.length-1),i=Math.min(L.length-2,t|0),f=t-i;return[L[i][0]+(L[i+1][0]-L[i][0])*f,L[i][1]+(L[i+1][1]-L[i][1])*f]};
 const cz=.3,cy=-1.75,A=[H('#B98A5E'),H('#E0BA88')];for(let q=0;q<16;q++){const a0=q/16,a1=(q+1)/16,cor=q>14?C.cascaE:q===0?H('#6E4A34'):A[q&1];m.grade(40,1,(i,j)=>{const[z,y]=cont(i/40),b=j?a1:a0,a=b*(1+.05*Math.sin(i*.7+b*8)*Math.min(1,(1-b)*6));return{p:[X0,cy+(y-cy)*a,cz+(z-cz)*a],c:mix(cor,C.molhado,suave(-1.2,-1.7,cy+(y-cy)*a)*.7)}},{inv:true})}
 topo.grade(30,14,(i,j)=>{const x=X0+(X1-X0)*i/30,z=3.62-7.24*j/14,b=suave(3.0,3.6,Math.abs(z)),n=ruido(x*.8,1,z*.8);return{p:[x,0,z],c:mix(mix([.92,.90,.84],[.70,.74,.72],n),[.62,.80,.52],b*suave(.35,.6,n)*.8),u:[(x-X0)/15.2,(z+3.62)/7.24]}});
 // boca de raízes de onde os troncos saem
 const L=[];for(let k=0;k<9;k++)L.push([k/8*Math.PI+r.e(-.12,.12),r.e(.7,1.3),r.e(20,36)]);
 // uma árvore viva com a base oca: o vão é a boca, e o tronco sobe para fora do quadro
 const pj=[[12.5,.86],[8.9,.93],[8.3,1],[8.12,1.1],...[0,.04,.1,.18,.28,.4,.55,.75,1].map(t=>[8.2,0,t])];m.grade(72,pj.length-1,(i,j)=>{const a=i/72*Math.PI*1.12-.06*Math.PI,[x0,q,t]=pj[j];let e=0;for(const o of L)e=Math.max(e,Math.min(1.1,o[1])*Math.exp(-((a+(t||0)*.2*Math.sin(o[0]*5)-o[0])**2)*o[2]));
  if(j>3){const z=Math.cos(a)*(4.65+t*3.4*Math.exp(-t*2.2)*(1.6-Math.sin(a))),y=Math.sin(a)*(3.15+Math.pow(t,1.35)*17)-.05-t*1.6*(1-Math.sin(a)),n=ruido(z*.8,y*.6,4);const x=x0+t*2.2+Math.pow(Math.abs(z)/5.2,2)*1.7+4.5*Math.pow(1-lim(Math.sin(a)*2.6),2)*suave(0,.12,t)-e*(.95-t*.5)*suave(-.02,.06,t)+(n-.5)*.35;const est=.5+.5*Math.sin(a*46+Math.sin(y*.5)*1.4+n*3);let c=mix(C.cascaE,C.casca,suave(.05,.5,e));c=mix(c,C.cascaL,suave(.55,1,e)*.6);return{p:[x,y,z],c,u:[i/72*11,y*.05],casca:1}}
  const x=x0,k=q,n=ruido(Math.cos(a)*3,x*.8,Math.sin(a)*3),cr=j<2?0:e;let c=j<2?mix(H('#0B1A20'),C.cascaE,j*.5):mix(C.cascaL,H('#C79A6C'),j-2);return{p:[x+(n-.5)*.15,-.05+Math.sin(a)*2.8*k,Math.cos(a)*4.15*k],c,u:[i/72*9,j*.12+n*.05],casca:1}},{inv:true});
 const b=m.q;for(const[y,z]of[[-.4,-4],[-.4,4],[3,4],[3,-4]])m.v([12.3,y,z],[-1,0,0],H('#050D12'));m.tri(b,b+1,b+2);m.tri(b,b+2,b+3)}
// tronco que rola: raio 1, comprimento 1 ao longo de z. alto = o que não dá para pular
export function rolo(m,r,alto){const A=alto?[H('#6B2F2C'),H('#A65A42'),H('#FF6A4A')]:[H('#8A6A4C'),H('#CDA878'),H('#FFC24A')],N=28,zs=[-.5,-.485,-.36,-.355,-.30,-.295,-.1,.1,.295,.30,.355,.36,.485,.5];
 m.grade(N,zs.length-1,(i,j)=>{const a=-i/N*TAU,f=j===3||j===4||j===9||j===10,ponta=j===0||j===zs.length-1,k=ruido(Math.cos(a)*2.4+(alto?9:0),zs[j]*7,Math.sin(a)*2.4),R=(f?1.0:.965+.05*(k-.5))*(ponta?.93:1);let c=mix(A[0],A[1],suave(.35,.7,k));if(!f)c=mix(c,mix(C.musgo,C.musgoL,k),suave(.66,.72,ruido(Math.cos(a)*2+3,zs[j]*5,Math.sin(a)*2+7))*.85);if(f)c=(i>>1)%4===0?C.creme:A[2];return{p:[Math.cos(a)*R,Math.sin(a)*R,zs[j]],c,u:[i/N*4,zs[j]*.5],casca:f?0:1,em:f?.55:0}},{fecha:true,inv:true});
 for(const s of[-1,1])for(let q=0;q<5;q++)m.grade(N,1,(i,j)=>{const a=s*i/N*TAU,R=.93*(j?q+1:q)/5*(1+.03*Math.sin(a*3+q));return{p:[Math.cos(a)*R,Math.sin(a)*R,s*.5],c:q===0?A[0]:q===4?mix(A[0],A[1],.4):q&1?H('#F0CF9C'):H('#CFA06C')}},{fecha:true});
 // rachadura em V na ponta: mostra que está girando
 for(const s of[-1,1])m.cartao([[0,-.07,s*.506],[.86,-.02,s*.506],[.86,.03,s*.506],[0,.07,s*.506]],[0,0,s],H('#4A2F2A'),[0,0,1,1]),s<0&&m.i.splice(-6,6,...m.i.slice(-6).reverse())}

export function bola(m,x,y,z,sx,sy,sz,cor,{n=16,v=10,rx=0,ry=0,rz=0,em=0,deforma=null}={}){const B=M4(x,y,z,rx,ry,rz),V=new THREE.Vector3(),F=typeof cor==='function'?cor:()=>cor;m.grade(n,v,(i,j)=>{const a=-i/n*TAU,b=(j/v-.5)*Math.PI;let d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];const k=deforma?deforma(d):1;V.set(d[0]*sx*k,d[1]*sy*k,d[2]*sz*k).applyMatrix4(B);return{p:[V.x,V.y,V.z],c:F(d),em}},{fecha:true})}
// placa de casco ou de piso em setor de anel, com beira clara e miolo pintado
export function placa(m,r0,r1,a0,a1,y,cor,{nu=8,nv=6,folga=.05,h=.1,desce=0,curva=0}={}){const f=folga/2;m.grade(nu+2,nv+2,(i,j)=>{let u=lim((i-1)/nu),v=lim((j-1)/nv);const bo=i===0||i===nu+2||j===0||j===nv+2;const R=r0+f+(r1-r0-folga)*v,ca=f/Math.max(R,.25),a=a0+ca+(a1-a0-2*ca)*u,d=Math.min(u,1-u,v,1-v);const X=Math.cos(a)*R,Z=Math.sin(a)*R;return{p:[X,y-(bo?h:d<.02?h*.28:0)-desce*v*v,Z],c:bo?esc(cor(u,v,0),.4):cor(u,v,d),u:[u,v]}})}
