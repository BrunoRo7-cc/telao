// Tudo pintado por código, em canvas. Nada é baixado.
import * as THREE from 'three';
import {sorteio,lim,suave} from './util.js';
const tela=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:false})]};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const cinza=(k,a=1)=>{k=Math.round(lim(k)*255);return`rgba(${k},${k},${k},${a})`};
function tex(c,{srgb=true,rep=false,espelha=false,aniso=4,mip=true}={}){const t=new THREE.CanvasTexture(c);t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(espelha)t.wrapS=THREE.MirroredRepeatWrapping;t.anisotropy=aniso;t.generateMipmaps=mip;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;return t}
const folha=(g,x,y,c,l,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(c*.45,-l,c,0);g.quadraticCurveTo(c*.45,l,0,0);g.fill();g.restore()};

// R: pincelada larga | G: pincelada fina | B: teia (borda de células, para a água) | A: 1. Repete sem emenda.
export function texPincel(){const T=256,canal=(n,wm,wM,hm,hM,semente,ang)=>{const[c,g]=tela(T),r=sorteio(semente);g.fillStyle=cinza(.5);g.fillRect(0,0,T,T);for(let i=0;i<n;i++){const x=r()*T,y=r()*T,w=r.e(wm,wM),h=r.e(hm,hM),a=ang+r.e(-.5,.5);g.fillStyle=cinza(r(),.35);for(const dx of[-T,0,T])for(const dy of[-T,0,T]){g.save();g.translate(x+dx,y+dy);g.rotate(a);g.beginPath();g.ellipse(0,0,w,h,0,0,7);g.fill();g.restore()}}return g.getImageData(0,0,T,T)};
 const A=canal(420,14,46,5,14,3,.25),B=canal(1500,4,16,1.2,3.5,9,.1),r=sorteio(5),G=6,pt=[];for(let i=0;i<G*G;i++)pt.push([(i%G+r.e(.1,.9))/G,((i/G|0)+r.e(.1,.9))/G]);
 for(let y=0;y<T;y++)for(let x=0;x<T;x++){const u=x/T,v=y/T,cx=u*G|0,cy=v*G|0;let a=9,b=9;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=cx+i,Y=cy+j,p=pt[(X+G)%G+(Y+G)%G*G],d=Math.hypot(p[0]+Math.floor(X/G)-u,p[1]+Math.floor(Y/G)-v);if(d<a){b=a;a=d}else if(d<b)b=d}const o=(y*T+x)*4;A.data[o+1]=B.data[o];A.data[o+2]=255*lim((b-a)*G*1.6);A.data[o+3]=255}
 const[c,g]=tela(T);g.putImageData(A,0,0);return tex(c,{srgb:false,rep:true})}

// Folhagem, 4 quadros: moita | samambaia | folha larga | cortina de cipó. Quase cinza: a cor vem do vértice.
// Formas grandes: cada folha tem tinta em volta, meia lâmina clara e meia escura, e mais nada.
function lamina(g,x,y,L,w,a,k,t=5,ink=0){t*=.35;ink=k*.62;g.save();g.translate(x,y);g.rotate(a);const f=(s,q)=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.22,s*w*.95,L*.68,s*w*.80,L,0);g.closePath();g.fillStyle=cinza(q);g.fill()};
 g.beginPath();g.moveTo(-t*.4,0);g.bezierCurveTo(L*.22,w*.95+t,L*.68,w*.80+t,L+t*1.6,0);g.bezierCurveTo(L*.68,-w*.80-t,L*.22,-w*.95-t,-t*.4,0);g.fillStyle=cinza(ink);g.fill();const up=Math.cos(a)>=0?-1:1;f(up,k);f(-up,k*.83);g.strokeStyle=cinza(k*.68);g.lineWidth=Math.max(1.5,t*.45);g.beginPath();g.moveTo(0,0);g.lineTo(L*.86,0);g.stroke();g.restore()}
export function texFolhas(){const S=512,[c,g]=tela(S*3,S*2),r=sorteio(21);g.clearRect(0,0,S*3,S*2);
 const quadro=(i,f)=>{g.save();g.beginPath();g.rect((i&1)*S,(i>>1)*S,S,S);g.clip();g.translate((i&1)*S,(i>>1)*S);f();g.restore()};
 quadro(0,()=>{for(const[n,R,k,L0,off]of[[15,92,.40,150,0],[12,66,.68,140,.2],[9,34,1,132,.45]])for(let i=0;i<n;i++){const a=(i+off+r.e(-.22,.22))/n*6.283,L=L0*r.e(.82,1.14);lamina(g,256+Math.cos(a)*R,262+Math.sin(a)*R*.9-(k>.6?14:0),L,L*.30,a+r.e(-.22,.22),k*r.e(.9,1.05),6)}});
 quadro(1,()=>{const bez=t=>[256+Math.sin(t*1.7)*16,504-t*486];for(let i=0;i<13;i++){const t=.06+i/13*.90,[x,y]=bez(t),L=232*Math.min(1,(t+.34)*1.6)*Math.pow(1-t,.72)+12;for(const s of[-1,1]){const a=s>0?-.34-t*.62:Math.PI+.34+t*.62;lamina(g,x,y,L,15+L*.085,a,s>0?1:.74,5)}}g.lineCap='round';for(const[w,k]of[[15,.10],[7,.62]]){g.strokeStyle=cinza(k);g.lineWidth=w;g.beginPath();for(let t=0;t<=1;t+=.05)g.lineTo(...bez(t));g.stroke()}});
 quadro(2,()=>{const lado=(s,ex)=>{const P=[[256,506]];for(let i=0;i<=30;i++){const t=i/30,w=Math.sin(Math.pow(t,.60)*3.06)*(196+ex);P.push([256+s*w,502-t*(486+ex*.6)])}return P};const cam=(P,k)=>{g.beginPath();P.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=cinza(k);g.fill()};cam([...lado(-1,9),...lado(1,9).reverse()],.52);cam(lado(-1,0),.80);cam(lado(1,0),.98);
  g.globalCompositeOperation='destination-out';for(const s of[-1,1])for(const t of[.34,.52,.69]){const w=Math.sin(Math.pow(t,.60)*3.06)*196,y=502-t*486;g.beginPath();g.moveTo(256+s*(w+30),y-34);g.quadraticCurveTo(256+s*w*.66,y-6,256+s*w*.44,y+14);g.quadraticCurveTo(256+s*w*.72,y+16,256+s*(w+30),y+2);g.fill()}g.globalCompositeOperation='source-over';
  g.lineCap='round';for(let i=1;i<7;i++){const y=486-i*62;for(const s of[-1,1]){g.strokeStyle=cinza(s>0?.76:.46);g.lineWidth=5;g.beginPath();g.moveTo(256,y+20);g.quadraticCurveTo(256+s*70,y,256+s*132,y-34);g.stroke()}}g.strokeStyle=cinza(.34);g.lineWidth=8;g.beginPath();g.moveTo(256,508);g.lineTo(256,30);g.stroke()});
 quadro(3,()=>{for(let k=0;k<8;k++){const x0=34+k*63+r.e(-12,12),L=r.e(210,500),q=[.55,.95,.72][k%3],X=y=>x0+Math.sin(y*.018+k)*9;g.strokeStyle=cinza(.12);g.lineWidth=7;g.beginPath();g.moveTo(x0,-4);for(let y=0;y<L;y+=20)g.lineTo(X(y),y);g.stroke();for(let y=10,i=0;y<L;y+=27,i++)lamina(g,X(y),y,(40+r()*14)*(1-y/L*.35),13,i&1?.75:Math.PI-.75,q,4)}});
 g.save();g.translate(1280,256);g.scale(2,2);pintaRegia(g);g.restore();
 return tex(c)}

// Símbolos das casas (12 quadros, 4 x 3. Traço claro + borda escura = lê sem cor.
export const QUADRO={ganha:0,perde:1,sorte:2,item:3,premio:4,greca:5,azar:6,desafio:7,evento:8,mosca:9,flor:10,floc:11};
const ESMALTE={0:['#2CCBB0','#0B8C86'],1:['#FF7A52','#C8351F'],2:['#F56BB0','#B52A78'],3:['#FFC23D','#E07F12'],4:['#58D88E','#1C8A56'],6:['#A93A5C','#5E1433'],7:['#C98A4B','#7E4A22'],8:['#5B9CF5','#2355B8'],9:['#A578EE','#5B32A8']};
export const CORCASA={ganha:'#7FE9FF',perde:'#FF6A55',sorte:'#FF86CF',item:'#FFC84E',premio:'#8DFFB4',azar:'#FF4F6E',desafio:'#FFE9C2',evento:'#6FF2D0',mosca:'#C79BFF'};
export function texSimbolos(){const S=512,[c,g]=tela(S*3,S*2.25),C=256,TAU=Math.PI*2;g.lineCap=g.lineJoin='round';
 const P=(a,d)=>[C+Math.cos(a)*d,C+Math.sin(a)*d];
 // cada desenho é uma lista de traçados; passa 3 vezes: borda escura, cor, miolo quase branco
 const pinta=(q,cor,des,larg=20)=>{g.save();g.scale(.75,.75);g.beginPath();g.rect(q%4*S,(q/4|0)*S,S,S);g.clip();g.translate(q%4*S,(q/4|0)*S);if(q!==5&&q<10){const E=ESMALTE[q],G=g.createRadialGradient(C-60,C-80,20,C,C,250);G.addColorStop(0,E[0]);G.addColorStop(1,E[1]);g.fillStyle=G;g.beginPath();g.arc(C,C,246,0,TAU);g.fill();g.strokeStyle='#FFF3D2';g.lineWidth=11;g.beginPath();g.arc(C,C,247,0,TAU);g.stroke();larg*=1.12}else if(q===5){g.fillStyle='rgba(16,48,58,.66)';g.fillRect(0,48,S,416)}for(const[w,k]of(q!==5&&q<10?[[larg+15,ESMALTE[q][1]],[larg,'#FFF8E4']]:[[larg+16,'#0A2229'],[larg,cor],[larg*.24,'#FFFFFF']])){g.strokeStyle=g.fillStyle=k;g.globalAlpha=k==='#0A2229'?.82:q!==5&&q<10&&k===ESMALTE[q][1]?.75:1;des((f,fecha,e=1)=>{g.lineWidth=w*e;g.beginPath();f();if(fecha)g.closePath();g.stroke()},(x,y,R)=>{g.beginPath();g.arc(x,y,Math.max(1,R+(w-larg)/2),0,TAU);g.fill()})}g.restore()};
 // ganha: anel contínuo + mais, com brotos
 pinta(0,CORCASA.ganha,(t,b)=>{t(()=>g.arc(C,C,222,0,TAU),0,.9);t(()=>{g.moveTo(C,C-98);g.lineTo(C,C+98)},0,2);t(()=>{g.moveTo(C-98,C);g.lineTo(C+98,C)},0,2);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;t(()=>{g.moveTo(...P(a-.16,186));g.lineTo(...P(a,150));g.lineTo(...P(a+.16,186))},0,.7)}});
 // perde: anel de espinhos para dentro + menos
 pinta(1,CORCASA.perde,(t)=>{t(()=>{for(let i=0;i<32;i++)g.lineTo(...P(i/32*TAU,i&1?184:228))},1,.8);t(()=>{g.moveTo(C-98,C);g.lineTo(C+98,C)},0,2.4)});
 // sorte: anel de pontos + espiral com ponto, que lembra uma interrogação
 pinta(2,CORCASA.sorte,(t,b)=>{for(let i=0;i<16;i++)b(...P(i/16*TAU,216),i&1?9:17);t(()=>{for(let k=0;k<=60;k++){const u=k/60,a=-1.2-(1-u)*7.4+Math.PI*.5*0+u*0,d=(14+u*78);const b=a+2.75;g.lineTo(C+Math.cos(b)*d,C-34+Math.sin(b)*d)}g.quadraticCurveTo(C+2,C+44,C-2,C+78)},0,1.5);b(C-2,C+134,20)});
 // item: anel de tracinhos + cabaça amarrada
 pinta(3,CORCASA.item,(t,b)=>{for(let i=0;i<12;i++)t(()=>g.arc(C,C,218,i/12*TAU+.09,(i+1)/12*TAU-.09));t(()=>{g.moveTo(C-26,C-112);g.bezierCurveTo(C-86,C-88,C-70,C-34,C-38,C-16);g.bezierCurveTo(C-142,C+20,C-122,C+138,C,C+138);g.bezierCurveTo(C+122,C+138,C+142,C+20,C+38,C-16);g.bezierCurveTo(C+70,C-34,C+86,C-88,C+26,C-112)},1,1.25);t(()=>{g.moveTo(C-46,C-15);g.lineTo(C+46,C-15)},0,1.1);t(()=>{g.moveTo(C,C-112);g.quadraticCurveTo(C+4,C-150,C+34,C-154)},0,1.1)});
 // prêmio: raios + sapo de frente
 pinta(4,CORCASA.premio,(t,b)=>{t(()=>g.arc(C,C,186,0,TAU),0,.8);for(let i=0;i<16;i++)t(()=>{g.moveTo(...P(i/16*TAU,206));g.lineTo(...P(i/16*TAU,i&1?218:236))},0,.8);t(()=>g.ellipse(C,C+28,58,66,0,0,TAU),0,1);t(()=>{g.moveTo(C-62,C-46);g.quadraticCurveTo(C,C+4,C+62,C-46);g.quadraticCurveTo(C+74,C-86,C+38,C-86);g.quadraticCurveTo(C,C-66,C-38,C-86);g.quadraticCurveTo(C-74,C-86,C-62,C-46)},1);for(const s of[-1,1]){b(C+s*38,C-66,7);t(()=>{g.moveTo(C+s*58,C+54);g.quadraticCurveTo(C+s*126,C+24,C+s*98,C+92);g.lineTo(C+s*50,C+106)},0,.9);t(()=>{g.moveTo(C+s*56,C);g.lineTo(C+s*108,C-8);g.lineTo(C+s*112,C-42)},0,.9)}},18);
 // greca nossa: degraus que sobem e descem com losangos e pontos; repete na horizontal
 pinta(5,'#9FE8CF',(t,b)=>{for(const x of[0,256]){t(()=>{g.moveTo(x-8,384);for(const[a,d]of[[32,384],[32,320],[80,320],[80,256],[128,256],[128,192],[176,192],[176,256],[224,256],[224,320],[264,320],[264,384]])g.lineTo(x+a,d)},0,.75);t(()=>{g.moveTo(x+128,300);g.lineTo(x+160,340);g.lineTo(x+128,380);g.lineTo(x+96,340)},1,.6);b(x+128,340,5);t(()=>{g.moveTo(x-26,150);g.lineTo(x,118);g.lineTo(x+26,150);g.lineTo(x,182)},1,.6);b(x+128,140,8)}t(()=>{g.moveTo(-9,440);g.lineTo(521,440)},0,.8);t(()=>{g.moveTo(-9,72);g.lineTo(521,72)},0,.8)},18);
 // azar: raio partido num anel quebrado
 pinta(6,CORCASA.azar,(t,b)=>{for(let i=0;i<5;i++)t(()=>g.arc(C,C,220,i/5*TAU+.16,(i+1)/5*TAU-.16),0,.95);for(let i=0;i<5;i++)t(()=>{g.moveTo(...P(i/5*TAU-.05,236));g.lineTo(...P(i/5*TAU+.05,196))},0,.7);t(()=>{for(const[x,y]of[[34,-140],[-52,14],[2,10],[-30,140],[62,-30],[6,-24]])g.lineTo(C+x,C+y)},1,1.1)});
 // desafio: dois bastões cruzados em anel de losangos
 pinta(7,CORCASA.desafio,(t,b)=>{for(let i=0;i<12;i++){const a=i/12*TAU;t(()=>{g.lineTo(...P(a,236));g.lineTo(...P(a+.1,216));g.lineTo(...P(a,196));g.lineTo(...P(a-.1,216))},1,.5)}for(const s of[-1,1]){t(()=>{g.moveTo(C-s*96,C+104);g.lineTo(C+s*78,C-86)},0,1.5);t(()=>{g.moveTo(C+s*60,C-108);g.lineTo(C+s*110,C-122);g.lineTo(C+s*100,C-66)},1,.9)}});
 // evento: onda que enrola, anel de ondinhas
 pinta(8,CORCASA.evento,(t,b)=>{t(()=>{for(let i=0;i<=96;i++){const a=i/96*TAU;g.lineTo(...P(a,214+13*Math.sin(a*12)))}},1,.9);t(()=>{for(let k=0;k<=50;k++){const u=k/50,a=3.4-u*7.6,d=96*(1-u*.78);g.lineTo(C+18+Math.cos(a)*d,C-14+Math.sin(a)*d*-1)}},0,1.6);t(()=>{g.moveTo(C-128,C+104);g.quadraticCurveTo(C-64,C+70,C,C+104);g.quadraticCurveTo(C+64,C+138,C+128,C+104)},0,1.3)});
 // mariposa: a visita da noite
 pinta(9,CORCASA.mosca,(t,b)=>{for(let i=0;i<20;i++)b(...P(i/20*TAU,218),i%5?6:16);for(const s of[-1,1]){t(()=>{g.moveTo(C+s*14,C-34);g.bezierCurveTo(C+s*60,C-130,C+s*160,C-108,C+s*146,C-40);g.bezierCurveTo(C+s*140,C+6,C+s*60,C+10,C+s*14,C)},1,1);t(()=>{g.moveTo(C+s*14,C+8);g.bezierCurveTo(C+s*100,C+16,C+s*108,C+112,C+s*58,C+116);g.bezierCurveTo(C+s*30,C+112,C+s*18,C+60,C+s*14,C+30)},1,1);b(C+s*92,C-54,13);t(()=>{g.moveTo(C+s*6,C-66);g.quadraticCurveTo(C+s*18,C-128,C+s*50,C-136)},0,.7)}t(()=>{g.moveTo(C,C-52);g.lineTo(C,C+74)},0,1.6)});
 // flores da correnteza: pontuda e redonda, cada uma com sua seta
 pinta(10,'#FF5A4E',(t,b)=>{t(()=>{for(let i=0;i<12;i++)g.lineTo(...P(i/12*TAU-Math.PI/2,i&1?62:140))},1,1.5);b(C,C,26);t(()=>{g.moveTo(C-160,C);g.lineTo(C-232,C);g.moveTo(C-196,C-42);g.lineTo(C-236,C);g.lineTo(C-196,C+42)},0,1.4)});
 pinta(11,'#D8FFE4',(t,b)=>{for(let i=0;i<5;i++)t(()=>{const[x,y]=P(i/5*TAU-Math.PI/2,84);g.arc(x,y,46,0,TAU)},1,1.3);b(C,C,24);t(()=>{g.moveTo(C+160,C);g.lineTo(C+232,C);g.moveTo(C+196,C-42);g.lineTo(C+236,C);g.lineTo(C+196,C+42)},0,1.4)});
 return tex(c,{aniso:8})}

// Topo de pedra das casas: laje pintada com trincas, musgo na beira e anel entalhado
export function texTopo(){const S=512,[c,g]=tela(S),r=sorteio(77);g.fillStyle='#B4C2AE';g.fillRect(0,0,S,S);
 for(let i=0;i<260;i++){g.fillStyle=['#C6D2BA','#98AC9F','#D6DEC6','#A3B5A6'][r.i(4)];g.globalAlpha=.28;g.save();g.translate(r()*S,r()*S);g.rotate(r.e(-.5,.5));g.beginPath();g.ellipse(0,0,r.e(18,70),r.e(6,18),0,0,7);g.fill();g.restore()}g.globalAlpha=1;
 g.lineCap='round';for(let k=0;k<7;k++){let x=256,y=256,a=k/7*6.283+r()*.5;x+=Math.cos(a)*r.e(90,170);y+=Math.sin(a)*r.e(90,170);for(const[o,l,cor]of[[2,5,'#BFD0BC'],[0,5,'#4C655F']]){g.strokeStyle=cor;g.lineWidth=l;g.beginPath();g.moveTo(x+o,y+o);const q=sorteio(k+9);let X=x,Y=y,b=a;for(let i=0;i<6;i++){b+=q.e(-.7,.7);X+=Math.cos(b)*26;Y+=Math.sin(b)*26;g.lineTo(X+o,Y+o)}g.stroke()}}
 for(const[n,cor,d0]of[[260,'#2F5B3F',232],[200,'#4B8248',240],[110,'#7DB45A',248]])for(let i=0;i<n;i++){const a=r()*6.283,m=Math.sin(a*3+1)*16+Math.sin(a*7)*9,d=d0+m*1.2+r.e(-12,40);g.fillStyle=cor;g.save();g.translate(256+Math.cos(a)*d,256+Math.sin(a)*d);g.rotate(r()*6.28);g.beginPath();g.ellipse(0,0,r.e(8,17),r.e(5,9),0,0,7);g.fill();g.restore()}
 return tex(c)}

// copa pintada: massa chapada em três tons, com a borda feita de poucas folhas grandes
function copa(g,r,x,y,w,h,cores,lx,n=1){const F=r()*6;cores.forEach((cor,k)=>{g.fillStyle=cor;const e=1-k*.24,X=x+lx*k*w*.18,Y=y-k*h*.26;g.beginPath();for(let i=0;i<6;i++){const a=F+i*1.05+r.e(-.2,.2),d=r.e(.35,.62)*e,q=r.e(.36,.52)*e;g.moveTo(X+Math.cos(a)*w*d+w*q,Y+Math.sin(a)*h*d*.8);g.ellipse(X+Math.cos(a)*w*d,Y+Math.sin(a)*h*d*.8,w*q,h*q*1.05,0,0,7)}g.fill();const q=(k===2?6:9)*(w<40?.6:1);for(let i=0;i<q;i++){const a=r.e(-3.3,.2),d=r.e(.6,.86)*e,L=w*r.e(.26,.44)*(k===2?.8:1),dir=(Math.cos(a)<0?Math.PI+.5:-.5)+r.e(-.6,.6);folha(g,X+Math.cos(a)*w*d,Y+Math.sin(a)*h*d*.8,L,L*.26,dir)}})}
// tronco pintado: silhueta limpa que abre na água, com um único fio de luz do lado da lua
function tronco(g,r,x,chao,l,topo,cor,luz,lx){const cu=r.e(-.5,.5)*l,X=y=>{const t=(chao-y)/(chao-topo);return x+cu*Math.sin(t*3.1)*1.4},L=y=>{const t=(chao-y)/(chao-topo);return l*(.36-.10*t)+l*2.1*Math.exp(-(chao-y)/(l*1.15))},s=lx>0?1:-1,N=26,yy=i=>chao+6-(chao+6-topo)*Math.pow(i/N,1.7);
 g.fillStyle=cor;g.beginPath();for(let i=0;i<=N;i++)g.lineTo(X(yy(i))-L(yy(i)),yy(i));for(let i=N;i>=0;i--)g.lineTo(X(yy(i))+L(yy(i)),yy(i));g.closePath();g.fill();
 const f=l*.17;g.fillStyle=luz;g.globalAlpha=.75;g.beginPath();for(let i=3;i<=N;i++){const y=yy(i);g.lineTo(X(y)+s*L(y),y)}for(let i=N;i>=3;i--){const y=yy(i);g.lineTo(X(y)+s*(L(y)-f*(.35+.65*Math.abs(Math.sin(y*.013+x)))),y)}g.closePath();g.fill();g.globalAlpha=1;
 if(l>16){const y=topo+(chao-topo)*r.e(.12,.34),d=r()<.5?-1:1,B=l*r.e(3,5);g.fillStyle=cor;g.beginPath();g.moveTo(X(y)-l*.1,y+l*.5);g.quadraticCurveTo(X(y)+d*B*.55,y,X(y)+d*B,y-B*.75);g.quadraticCurveTo(X(y)+d*B*.4,y-l*.35,X(y),y-l*.45);g.fill()}}
const HZ=.86; // altura do horizonte no quadro
const mixH=(a,b,t)=>{const p=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]},A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
// Céu e mata longe, nas cores do clima. aberto: linha de mata baixa e morros, para as lagoas
export function texFundo(K,aberto=false,astro=null,W=3072,H=768){const[c,g]=tela(W,H),r=sorteio(404),lx=.5*W,ly=H*(K.astro?.86-K.astro.y*.027:.5),hz=H*HZ,ce=K.ceu;
 let G=g.createLinearGradient(0,0,0,H);[0,.3,.6,.82,.9,1].forEach((a,i)=>G.addColorStop(a,ce[i]));g.fillStyle=G;g.fillRect(0,0,W,H);
 g.save();g.translate(lx,ly);g.scale(1.6,1);G=g.createRadialGradient(0,0,20,0,0,640);[[0,.6],[.16,.5],[.45,.28],[1,0]].forEach(([a,o],i)=>G.addColorStop(a,rgba(K.halo[i],o)));g.fillStyle=G;g.fillRect(-W,-H,W*2,H*2);g.restore();
 if(astro){const R=astro.tam*21*.23;for(const[q,h,o]of[[2.1,2,.10],[1.66,1,.13],[1.30,0,.20]]){g.fillStyle=rgba(astro.halo[h],o);g.beginPath();g.arc(lx,ly,R*q,0,7);g.fill()}const L=g.createLinearGradient(0,ly-R,0,ly+R);L.addColorStop(0,astro.cor);L.addColorStop(1,mixH(astro.cor,astro.mancha,.55));g.fillStyle=L;g.beginPath();g.arc(lx,ly,R,0,7);g.fill();g.fillStyle=rgba(astro.mancha,.42);for(const[x,y,q]of[[-.32,-.25,.25],[.30,-.42,.13],[-.51,.30,.16],[.24,.41,.20],[-.05,.05,.08]]){g.beginPath();g.arc(lx+x*R,ly+y*R,q*R,0,7);g.fill()}}
 // nuvens: fusos deitados, cor chapada, a barriga clara virada para o astro
 for(let k=0;k<(aberto?17:9);k++){const x=r()*W,y=r.e(.10,aberto?.68:.44)*H,w=r.e(170,430),h=w*.075,dl=lim(1-Math.abs(x-lx)/1000);for(const[cor,o,dy,e]of[[K.nuvem[0],.55,h*.5,1],[K.nuvem[1],.50,0,.86],[dl>.35?K.nuvem[2]:mixH(K.nuvem[1],K.nuvem[2],.4),.25+dl*.45,-h*.35,.55]]){g.fillStyle=rgba(cor,o);for(const[u,v,q]of[[0,0,1],[-.42,.55,.62],[.46,-.5,.55]])folha(g,x+u*w-w*q*e,y+dy+v*h*1.6,w*2*q*e,h*q*e*1.5,0)}}
 for(let i=0;i<K.estrelas;i++){const x=r()*W,y=Math.pow(r(),1.6)*H*(aberto?.7:.5);if(Math.abs(x-lx)<330)continue;g.fillStyle=rgba('#F4FFF8',r.e(.3,.9));const s=r()<.12?2.4:1.1;g.beginPath();g.arc(x,y,s,0,7);g.fill()}
 const cam=k=>{const a=mixH(ce[3],K.escuro,[.42,.72,.95][k]),b=mixH(a,K.claro,.18),l=mixH(a,K.claro,[.6,.55,.42][k]);return[a,b,l]};
 if(aberto){// morros recortados e mata baixa
  for(let k=0;k<3;k++){const[a,b,l]=cam(k),f=[.0021,.0034,.006][k],am=[88,56,26][k],y0=hz-[34,18,4][k];const yy=x=>y0-am*(.55+.45*Math.sin(x*f*2.0+k*2.3)*Math.cos(x*f+k))-6*Math.sin(x*.03+k);g.fillStyle=a;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=12)g.lineTo(x,yy(x));g.lineTo(W,H);g.fill();
   for(let i=0;i<[60,90,150][k];i++){const x=r()*W;copa(g,r,x,yy(x)+r.e(0,10),W*[.012,.014,.017][k]*r.e(.6,1.4),H*[.022,.03,.045][k]*r.e(.6,1.4),[a,b,l],x<lx?1:-1,.5)}
   G=g.createLinearGradient(0,hz-120,0,hz+20);G.addColorStop(0,rgba(ce[4],0));G.addColorStop(1,rgba(ce[4],.45-k*.12));g.fillStyle=G;g.fillRect(0,hz-120,W,H)}
  return tex(c,{espelha:true,aniso:2})}
 [[.34,15,46,.5],[.2,24,30,.75],[.06,36,18,1]].forEach(([topo,larg,n,q],k)=>{const[a,b,l]=cam(k);
  for(let i=0;i<n;i++){const x=(i+r.e(.1,.9))*W/n,dl=Math.abs(x-lx)/W;if(k===2&&dl<.09)continue;if(k===1&&dl<.05)continue;tronco(g,r,x,hz+k*5,larg*r.e(.6,1.3),H*(topo*r.e(-.6,1)),a,l,x<lx?1:-1)}
  for(let i=0;i<n*1.7;i++){const x=r()*W,dl=Math.abs(x-lx)/W,vao=suave(.03,.17,dl);const y=H*(topo*.4+r.e(-.04,.2)*(1-k*.1))-(1-vao)*H*.36;if(y<-60)continue;copa(g,r,x,y,W*.034*r.e(.7,1.4),H*.085*r.e(.7,1.2),[a,b,l],x<lx?1:-1,.8)}
  for(let i=0;i<n*3;i++){const x=r()*W,mt=.7+.9*Math.abs(Math.sin(x*.011+k*2));copa(g,r,x,hz-r.e(-8,30)*mt,W*.022*r.e(.6,1.4),H*.05*mt*r.e(.6,1.4),[a,b,l],x<lx?1:-1,.5)}
  G=g.createLinearGradient(0,hz-150,0,hz+20);G.addColorStop(0,rgba(K.vapor,0));G.addColorStop(1,rgba(K.vapor,.5-k*.12));g.fillStyle=G;g.fillRect(0,hz-150,W,H)});
 return tex(c,{espelha:true,aniso:2})}
// Segunda camada, com transparência: mata média, abre um vão em torno do astro
export function texMata(K,W=3072,H=768){const[c,g]=tela(W,H),r=sorteio(88),lx=.5*W,hz=H*HZ,A=K.escuro,B=mixH(A,K.claro,.12),L=mixH(A,K.claro,.42);
 for(let i=0;i<17;i++){const x=(i+r.e(.2,.8))*W/17,d=(x-lx)/W;if(Math.abs(d)<.1)continue;tronco(g,r,x,hz+14,r.e(30,62),-20,A,mixH(A,K.claro,.6),d<0?1:-1)}
 for(let i=0;i<74;i++){const x=r()*W,d=Math.abs(x-lx)/W,v=suave(.06,.2,d);copa(g,r,x,H*r.e(-.02,.17)-(1-v)*H*.3,W*.04*r.e(.7,1.3),H*.1*r.e(.7,1.2),[A,B,L],x<lx?1:-1,1)}
 for(let i=0;i<30;i++){const x=r()*W,d=Math.abs(x-lx)/W;if(d<.1)continue;const y0=H*r.e(.08,.2),L2=r.e(60,260);g.strokeStyle=A;g.lineWidth=r.e(2,4);g.beginPath();g.moveTo(x,y0);g.quadraticCurveTo(x+r.e(-30,30),y0+L2*.6,x+r.e(-20,20),y0+L2);g.stroke()}
 for(let i=0;i<100;i++){const x=r()*W,d=Math.abs(x-lx)/W,v=suave(.02,.2,d);copa(g,r,x,hz+18-r.e(0,34)*v,W*.022*r.e(.7,1.4),H*.045*r.e(.6,1.3)*(.5+v*.5),[A,B,L],x<lx?1:-1,.6)}
 return tex(c,{espelha:true,aniso:2})}
export function texLua(A){const S=512,[c,g]=tela(S);// disco limpo e três halos em degrau, como os anéis da água
 for(const[R,h,o]of[[250,2,.10],[205,1,.15],[160,0,.24]]){g.fillStyle=rgba(A.halo[h],o);g.beginPath();g.arc(256,256,R,0,7);g.fill()}
 const G=g.createLinearGradient(0,138,0,374);G.addColorStop(0,A.cor);G.addColorStop(1,mixH(A.cor,A.mancha,.55));g.fillStyle=G;g.beginPath();g.arc(256,256,118,0,7);g.fill();g.fillStyle=rgba(A.mancha,.42);for(const[x,y,q]of[[218,226,30],[292,206,15],[196,292,19],[284,304,24],[250,262,9]]){g.beginPath();g.arc(x,y,q,0,7);g.fill()}return tex(c)}
// 2 metades: névoa em pinceladas | raio de luar
export function texNevoa(){const[c,g]=tela(512,256),r=sorteio(6);for(let i=0;i<190;i++){const u=r.e(-1,1),e=1-u*u,x=128+u*92,y=128+r.e(-1,1)*56*e;const w=r.e(16,42)*e+5,h=w*.4,G=g.createRadialGradient(0,0,0,0,0,1);G.addColorStop(0,'rgba(255,255,255,.17)');G.addColorStop(.6,'rgba(255,255,255,.1)');G.addColorStop(1,'rgba(255,255,255,0)');g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=G;g.fillRect(-1,-1,2,2);g.restore()}
 for(let i=0;i<7;i++){const x=290+i*30+r.e(-8,8),w=r.e(10,34);const G=g.createLinearGradient(0,0,0,256);G.addColorStop(0,'rgba(255,255,255,0)');G.addColorStop(.18,'rgba(255,255,255,.4)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.beginPath();g.moveTo(x-w*.4,0);g.lineTo(x+w*.4,0);g.lineTo(x+w*.7,256);g.lineTo(x-w*.7,256);g.fill()}return tex(c,{srgb:false})}
// Vitória-régia: folha com nervuras e talho
function pintaRegia(g){const f=(R,cor)=>{g.fillStyle=cor;g.beginPath();for(let k=0;k<=60;k++){const a=.12+k/60*6.04,q=R*(1+Math.sin(a*9)*.012);g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.lineTo(R*.25,0);g.closePath();g.fill()};f(125,'#16382F');f(121,'#D3D56C');f(113,'#3B8653');f(74,'#4FA05C');g.lineCap='round';g.strokeStyle='#A9D884';for(let i=0;i<11;i++){const a=.36+i/10*5.56;g.lineWidth=4.5;g.beginPath();g.moveTo(Math.cos(a)*14,Math.sin(a)*14);g.lineTo(Math.cos(a)*82,Math.sin(a)*82);g.stroke();g.lineWidth=2.6;for(const s of[-1,1]){g.beginPath();g.moveTo(Math.cos(a)*82,Math.sin(a)*82);g.lineTo(Math.cos(a+s*.14)*108,Math.sin(a+s*.14)*108);g.stroke()}}g.fillStyle='#D3D56C';g.beginPath();g.arc(0,0,9,0,7);g.fill()}
export function texRegia(){const S=256,[c,g]=tela(S);g.translate(128,128);pintaRegia(g);return tex(c)}
// Mapa da água visto de cima: R = perto de objeto (anéis), G = luz do caminho, B = sombra de copa. meia = metade do lado do mundo
export function texAgua(obj,caminho,meia,cx=0,cz=0){const S=1024,[c,g]=tela(S),px=S/(meia*2),X=v=>(v-cx+meia)*px,Z=v=>(v-cz+meia)*px;g.fillStyle='#000';g.fillRect(0,0,S,S);g.globalCompositeOperation='lighten';
 g.lineCap=g.lineJoin='round';if(caminho?.length){for(let k=0;k<22;k++){const u=k/21;g.strokeStyle=`rgb(0,${Math.round(255*u*u)},0)`;g.lineWidth=px*(4.6-3.7*u);for(const L of[caminho,...(caminho.q||[])]){g.beginPath();L.forEach(([x,z])=>g.lineTo(X(x),Z(z)));g.stroke()}}}
 for(const[x,z,R,rz,rot]of obj){const D=1.3;for(let k=0;k<=26;k++){const u=k/26,e=(1-u)*D;g.fillStyle=`rgb(${Math.round(u*255)},0,0)`;g.save();g.translate(X(x),Z(z));g.rotate(-(rot||0));g.beginPath();if(rz<0){const a=R+e,b=-rz+e;g.roundRect(-a*px,-b*px,a*2*px,b*2*px,e*px+4)}else g.ellipse(0,0,(R+e)*px,((rz||R)+e)*px,0,0,7);g.fill();g.restore()}}
 return tex(c,{srgb:false})}
// madeira do tronco aplainado (arena): veio ao longo de x
export function texTabua(){const W=1024,H=512,[c,g]=tela(W,H),r=sorteio(31);g.fillStyle='#978872';g.fillRect(0,0,W,H);for(let i=0;i<340;i++){const y=r()*H,x=r()*W,L=r.e(80,420);g.strokeStyle=['#A59A88','#776A62','#B5AA94','#665A56','#877A6C'][r.i(5)];g.globalAlpha=.42;g.lineWidth=r.e(1.5,8);g.beginPath();g.moveTo(x-L,y);g.bezierCurveTo(x-L*.3,y+r.e(-8,8),x+L*.3,y+r.e(-8,8),x+L,y);g.stroke()}g.globalAlpha=1;
 for(let k=0;k<6;k++){const x=r()*W,y=r.e(.1,.9)*H;for(let j=5;j>=0;j--){g.strokeStyle=j&1?'#5F524C':'#A3957F';g.lineWidth=4;g.beginPath();g.ellipse(x,y,8+j*9,4+j*4.4,0,0,7);g.stroke()}g.fillStyle='#5E3E2C';g.beginPath();g.ellipse(x,y,8,4,0,0,7);g.fill()}
 g.lineCap='round';for(let k=0;k<11;k++){let x=r()*W,y=r()*H;g.strokeStyle='#6A4632';g.lineWidth=r.e(2,4);g.beginPath();g.moveTo(x,y);for(let i=0;i<4;i++)g.lineTo(x+=r.e(20,60),y+=r.e(-4,4));g.stroke()}
 return tex(c,{aniso:8})}

// Escudo do casco: anéis de crescimento em degraus, com a beira clara. u,v = 0..1 dentro da placa
export function texCasco(){const S=256,[c,g]=tela(S);const an=[['#12323E',0],['#E4E6B6',7],['#3E8C80',17],['#1E5560',44],['#4FA48E',52],['#246470',84],['#7CC4A0',92],['#2F7A74',104]];for(const[cor,m]of an){g.fillStyle=cor;g.beginPath();const w=S-m*2,q=6+m*.10;g.roundRect(m,m*(m>20?1.02:1),w,w,q);g.fill()}
 g.strokeStyle='#12323E';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(128,112);g.lineTo(144,128);g.lineTo(128,144);g.lineTo(112,128);g.closePath();g.stroke();for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){g.beginPath();g.moveTo(128+x*52,128+y*52);g.lineTo(128+x*76,128+y*76);g.stroke()}return tex(c,{aniso:8})}
// Pedra redonda do canhão vista de cima: lajes em anel, sulcos com tinta, greca de degraus e o alvo no meio
export function texMo(){const S=1024,[c,g]=tela(S),r=sorteio(12),C=512,TAU=6.28318,R=q=>q/7.6*C;const an=(r0,r1,n,f,cores)=>{for(let i=0;i<n;i++){const a0=(i+f)/n*TAU,a1=(i+1+f)/n*TAU;g.fillStyle=cores[r.i(cores.length)];g.beginPath();g.arc(C,C,R(r1),a0,a1);g.arc(C,C,R(r0),a1,a0,true);g.closePath();g.fill();g.strokeStyle='#3A3448';g.lineWidth=5;g.stroke();g.strokeStyle='rgba(255,240,214,.55)';g.lineWidth=5;g.beginPath();g.arc(C,C,R(r1)-7,a0+.02,a1-.02);g.stroke();if(r()<.5){const a=a0+(a1-a0)*r.e(.25,.75),q=r.e(r0+.3,r1-.3);g.strokeStyle='#5A5368';g.lineWidth=4;g.beginPath();g.moveTo(C+Math.cos(a)*R(q),C+Math.sin(a)*R(q));let x=C+Math.cos(a)*R(q),y=C+Math.sin(a)*R(q);for(let k=0;k<3;k++)g.lineTo(x+=r.e(-26,26),y+=r.e(-26,26));g.stroke()}}};
 g.fillStyle='#8C8894';g.fillRect(0,0,S,S);const T=['#A39CA2','#979099','#ACA5A6','#8E8894'];an(5.5,7.6,20,.2,T);an(3.1,5.5,14,.0,['#B4AAA6','#A89F9F','#BDB3AB']);an(1.2,3.1,8,.5,T);an(0,1.2,1,0,['#BDB3AB']);
 // greca de degraus no anel do meio
 g.strokeStyle='#5E5470';g.lineWidth=9;g.lineJoin='miter';const N=28;g.beginPath();for(let i=0;i<N;i++){for(const[u,q]of[[0,4.05],[.25,4.05],[.25,4.32],[.5,4.32],[.5,4.6],[.75,4.6],[.75,4.32],[1,4.32]]){const a=(i+u)/N*TAU;g.lineTo(C+Math.cos(a)*R(q),C+Math.sin(a)*R(q))}}g.closePath();g.stroke();
 for(let i=0;i<8;i++){const a=(i+.0)/8*TAU,x=C+Math.cos(a)*R(2.15),y=C+Math.sin(a)*R(2.15);g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#5E5470';g.beginPath();g.moveTo(24,0);g.lineTo(0,17);g.lineTo(-24,0);g.lineTo(0,-17);g.fill();g.fillStyle='#E0B98A';g.beginPath();g.arc(0,0,6,0,7);g.fill();g.restore()}
 g.strokeStyle='#5E5470';for(const[q,w]of[[.85,10],[.45,7]]){g.lineWidth=w;g.beginPath();g.arc(C,C,R(q),0,7);g.stroke()}
 // beira clara: é o limite da área
 g.strokeStyle='#F0DDAE';g.lineWidth=R(.30);g.beginPath();g.arc(C,C,R(6.72),0,7);g.stroke();g.strokeStyle='#3A3448';g.lineWidth=6;for(const q of[6.55,6.9]){g.beginPath();g.arc(C,C,R(q),0,7);g.stroke()}
 return tex(c,{aniso:8})}
// Raiz cortada: casca, anel de seiva, raios e anéis limpos
export function texRaiz(){const S=512,[c,g]=tela(S),r=sorteio(9),C=256,TAU=6.28318;const f=(R,cor,k,am=5)=>{g.fillStyle=cor;g.beginPath();for(let a=0;a<=90;a++){const q=a/90*TAU,d=R+am*Math.sin(q*5+k)+am*.6*Math.sin(q*9+k*2);g.lineTo(C+Math.cos(q)*d,C+Math.sin(q)*d)}g.fill()};g.fillStyle='#F4D9A0';g.fillRect(0,0,S,S);
 for(const[R,cor]of[[214,'#E3B06A'],[204,'#F6E0AC'],[168,'#EBC384'],[158,'#FBEBC0'],[120,'#EBC384'],[112,'#FBEBC0'],[76,'#E3B06A'],[66,'#F6DDA2'],[34,'#C97B45'],[22,'#8E4A3A']])f(R,cor,R);
 g.lineCap='round';for(let i=0;i<22;i++){const a=i/22*TAU+r()*.08,d0=48+r()*14,d1=d0+r.e(40,130);g.strokeStyle='#D79C5C';g.lineWidth=r.e(3,6);g.beginPath();g.moveTo(C+Math.cos(a)*d0,C+Math.sin(a)*d0);g.lineTo(C+Math.cos(a)*d1,C+Math.sin(a)*d1);g.stroke()}return tex(c,{aniso:8})}
