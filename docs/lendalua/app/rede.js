// Partida em grupo. O Telão abre o jogo num quadro e serve só de carteiro: quem comanda a sala roda as regras,
// os outros recebem os mesmos comandos de tela, em ordem, e nos minijogos um retrato do que mudou desde o começo.
// Como cada retrato vale sozinho, um pacote perdido não estraga nada: o próximo corrige.
import{mov}from'./minijogos.js';
const pai=window.parent!==window?window.parent:null;
export const manda=m=>pai&&pai.postMessage({lendalua:1,...m},'*');

// ---------- o que viaja: só números, textos e listas
const FORA=new Set(['M','ev','s','raiz','pool','i','b','al','viu','alvo','tq','jogadores','ids','sticks','oo','bolo','tur','part','sep','lin','can','conv','gr','cv','cx','tx','novo','hist','fest','anim','ac','$']);
export function limpo(v,g,nivel=0,k=''){
 if(v==null)return v===null?null:undefined;const t=typeof v;
 if(t==='number')return isFinite(v)?Math.round(v*1000)/1000:0;if(t==='string'||t==='boolean')return v;if(t!=='object'||nivel>5)return undefined;
 if(nivel>0&&k!=='ps'&&g.ps.includes(v)&&nivel<2)return{$p:v.id};
 if(Array.isArray(v)){const o=v.map(x=>limpo(x,g,nivel+1));return o.length&&o.every(x=>x===undefined)?undefined:o.map(x=>x===undefined?null:x)}
 const o={};for(const q of Object.keys(v)){if(FORA.has(q)||q==='ult'&&nivel>0)continue;const x=limpo(v[q],g,nivel+1,q);if(x!==undefined)o[q]=x}return o}
const obj=v=>v&&typeof v==='object';
/* diferença entre o começo (a) e agora (b): escalar vai direto, _s troca inteiro, _a mexe em posições de uma lista */
export function difere(a,b){
 if(!obj(b))return a===b?undefined:b===undefined?{_s:null}:b;if(!obj(a)||Array.isArray(a)!==Array.isArray(b))return{_s:b};
 if(Array.isArray(b)){if(a.length!==b.length)return{_s:b};let o;b.forEach((x,i)=>{const d=difere(a[i],x);if(d!==undefined)(o??={})[i]=d});return o&&{_a:o}}
 let o;for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const d=difere(a[k],b[k]);if(d!==undefined)(o??={})[k]=d}return o}
export function remenda(a,d){
 if(d===undefined)return a;if(!obj(d))return d;if('_s'in d)return d._s;
 if('_a'in d){const o=Array.isArray(a)?a.slice():[];for(const i in d._a)o[i]=remenda(o[i],d._a[i]);return o}
 const o={...(obj(a)?a:{})};for(const k in d)if(k!=='__proto__')o[k]=remenda(o[k],d[k]);return o}
/* encaixa o retrato no objeto vivo sem trocar as referências que o desenho guarda */
const lista=a=>a.length&&obj(a[0])&&!Array.isArray(a[0]);
export function encaixa(viva,nova,g,pula){
 for(const k of Object.keys(nova)){if(pula?.has(k)||k==='__proto__')continue;const n=nova[k],v=viva[k];
  if(obj(n)&&'$p'in n){viva[k]=g.ps.find(p=>p.id===n.$p);continue}
  if(Array.isArray(n)){if(Array.isArray(v)&&(lista(n)||!n.length&&lista(v))){const porK=n[0]?.k!=null,o=n.map((x,i)=>{const e=(porK?v.find(q=>q.k===x.k):v[i])||{};encaixa(e,x,g);return e});v.splice(0,v.length,...o)}else if(JSON.stringify(v)!==JSON.stringify(n))viva[k]=n;continue}
  if(obj(n)){if(obj(v)&&!Array.isArray(v))encaixa(v,n,g);else viva[k]=n;continue}
  viva[k]=n}
 for(const k of['sai','corte','a','bb','esc'])if(k in viva&&!(k in nova)&&!pula?.has(k))viva[k]=null}
export const aperta=u=>{let s='',q=0;for(let i=1;i<=u.length;i++)if(i===u.length||u[i]!==u[q]||i-q===1295){s+=u[q]+(i-q).toString(36).padStart(2,'0');q=i}return s};
export function solta(s,u){let j=0;for(let i=0;i+2<s.length;i+=3){const n=parseInt(s.slice(i+1,i+3),36)||0;u.fill(+s[i]||0,j,Math.min(u.length,j+n));j+=n}}

// ---------- entrada de quem está longe: contadores, porque o mesmo pacote pode faltar ou chegar fora de ordem
export class Longe{
 constructor(){this.n=0;this.u={a:0,c:0,g:0,p:0,t:0,e:0};this.i={x:0,z:0,h:false};this.pa=this.pc=false;this.pg=this.pp=0;this.fila=[];this.esc=null;this.car=null}
 recebe(m){const N=v=>isFinite(+v)?+v:0;if(!(m.n>this.n))return;this.n=m.n;const L=(v,a,b)=>Math.max(a,Math.min(b,N(v))),u=this.u;
  this.i={x:L(m.x,-1,1),z:L(m.z,-1,1),h:!!m.h,...(m.mx!=null?{mx:L(m.mx,-30,30),mz:L(m.mz,-30,30)}:{})};
  if(m.a>u.a){this.pa=true;u.a=N(m.a)}if(m.c>u.c){this.pc=true;u.c=N(m.c)}if(m.g>u.g){this.pg=Math.min(6,this.pg+N(m.g)-u.g);u.g=N(m.g)}if(m.p>u.p){this.pp=Math.min(4,this.pp+N(m.p)-u.p);u.p=N(m.p)}
  if(Array.isArray(m.t)){const[q,s]=m.t,falta=Math.min(String(s).length,N(q)-u.t);if(falta>0){for(const k of String(s).slice(-falta))this.fila.push(k==='1'?1:0);u.t=N(q)}}
  if(Array.isArray(m.e)&&m.e[0]>u.e){u.e=N(m.e[0]);this.esc=L(m.e[1],0,17)|0}
  this.car=m.car==null?null:L(m.car,0,1.12)}
 injeta(p,g){const giro=Math.min(.9,this.pg);p.i={dx:0,dy:0,...this.i,a:this.pa,clic:this.pc,giro,pux:this.pp>=1?1:0,tecla:null};this.pa=this.pc=false;this.pg-=giro;if(this.pp>=1)this.pp--;
  if(g.id==='esteira'){if(p.errou!==this.er){this.er=p.errou;this.fila=[]}if(p.cd<=0&&this.fila.length)p.i.tecla=this.fila.shift();if(this.fila.length>6)this.fila.length=6}
  if(this.esc!=null){p.esc=this.esc;this.esc=null}
  if(g.id==='martelo'&&this.car!=null&&p.esp<=0){if(p.i.h){p.car=Math.max(0,this.car-1.15/60)}else if(p.carr)p.car=this.car}
  p.nn=this.n}}

// ---------- o mesmo lado, em quem joga longe: junta a entrada e adianta o próprio boneco
const anda={rolo:{v:5.2,pulo:9.2,chao:q=>Math.abs(q.x)<7.6&&Math.abs(q.z)<3.6?0:null},cobertura:{v:6,pulo:10,lim:[8.6,-5.6,5.6]},biscoito:{v:5.4,pulo:8.6,chao:(q,g)=>g.til.some(t=>t.e<2&&Math.hypot(t.x-q.x,t.z-q.z)<1.02)?0:null},canhao:{v:5.6,pulo:8.8},sumo:{v:5,ac:9,chao:(q,g)=>Math.hypot(q.x,q.z)<g.R+.2?0:null},corrida:{v:6.6,ac:12,pulo:9,lim:[5.4,-200,3.5]}};
export class Perto{
 constructor(k){this.k=k;this.n=0;this.c={a:0,c:0,g:0,p:0};this.t=[0,''];this.e=[0,0];this.q=null;this.hist=new Map();this.ult=0;this.car=0;this.carr=false;this.esp=0;this.lado=0;this.ac=0;this.kx=0;this.som=null}
 /* e: entrada do quadro; devolve o pacote quando é hora de mandar */
 passo(g,p,e,dt,agora){const c=this.c;if(e.a)c.a++;if(e.clic)c.c++;if(e.giro)c.g+=e.giro;if(e.tecla!=null)this.t=[this.t[0]+1,(this.t[1]+e.tecla).slice(-8)];if(e.esc!=null)this.e=[this.e[0]+1,e.esc];
  if(g.id==='cabo'){const d=e.dx||0;if(Math.abs(d)>1){const s=Math.sign(d);if(s===this.lado)this.ac+=Math.abs(d);else{this.lado=s;this.ac=Math.abs(d);this.cont=false}if(this.ac>45&&!this.cont){this.cont=true;c.p++}}const kx=Math.sign(e.x);if(kx&&kx!==this.kx){this.kx=kx;c.p++}}
  let h=e.h,car=null;
  if(g.id==='martelo'){this.esp-=dt;if(!h)this.trava=false;if(this.trava||this.esp>0)h=false;if(h){this.carr=true;this.car+=dt*1.15;this.pux=(this.pux||0)+(e.dy||0);if(this.car>1.12)this.car=0;if(this.pux>90){h=false;this.trava=true}}car=this.car;if(this.carr&&!h){this.carr=false;this.solto=this.car;this.car=0;this.pux=0;this.esp=.32;this.manda=1}if(this.solto!=null&&!h)car=this.solto;if(h)this.solto=null;p.car=this.car}
  if(g.id==='corte'&&!p.corte){if(e.h&&e.mx!=null){const q=[e.mx-p.cx,e.mz-p.cz];if(!p.a){if(Math.hypot(...q)<4.6)p.a=q}else p.bb=q}else if(this.eh){p.a=p.bb=null;this.manda=1}this.eh=e.h}
  if(g.id==='canhao'&&p===g.solo&&e.mx!=null){p.ax=Math.max(-8,Math.min(8,e.mx));p.az=Math.max(-5,Math.min(9,e.mz))}
  const A=anda[g.id];if(A&&p.vivo&&!p.fimc&&!(g.id==='canhao'&&p===g.solo)&&g.anda){const q=this.q??={x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,rot:p.rot,chao:true,tonto:0};q.i={x:e.x,z:e.z,a:e.a};const o={v:p.gig?4:A.v,pulo:A.pulo,ac:A.ac,chao:s=>A.chao?A.chao(s,g):0};
   if(g.id==='corrida'){if(p.turbo>0)o.v=10;else if(g.obs.some(b=>b.t==='c'&&q.y<.2&&Math.hypot(q.x-b.x,q.z-b.z)<b.r))o.v=2.9}
   mov(g,q,dt,o);if(g.id==='sumo'){q.x+=(p.ix||0)*dt;q.z+=(p.iz||0)*dt}if(A.lim){q.x=Math.max(-A.lim[0],Math.min(A.lim[0],q.x));q.z=Math.max(A.lim[1],Math.min(A.lim[2],q.z))}if(g.id==='canhao'){const d=Math.hypot(q.x,q.z-2);if(d>6.7){q.x*=6.7/d;q.z=2+(q.z-2)*6.7/d}}
   p.x=q.x;p.y=q.y;p.z=q.z;p.vx=q.vx;p.vz=q.vz;p.chao=q.chao;p.rot=q.rot}else this.q=null;
  const novo=e.a||e.clic||e.tecla!=null||e.esc!=null||this.manda;if(!novo&&agora-this.ult<33)return null;this.ult=agora;this.manda=0;this.n++;if(this.q){this.hist.set(this.n,[this.q.x,this.q.y,this.q.z]);if(this.hist.size>90)this.hist.delete(this.hist.keys().next().value)}
  const r=v=>Math.round(v*100)/100;return{k:this.k,n:this.n,x:e.x,z:e.z,h:h?1:0,...(e.mx!=null?{mx:r(e.mx),mz:r(e.mz)}:{}),a:c.a,c:c.c,g:r(c.g),p:c.p,t:this.t,e:this.e,...(car!=null?{car:Math.round(car*1000)/1000}:{})}}
 /* chegou um retrato: compara com onde eu estava naquele pacote e corrige aos poucos */
 confere(p,s){const q=this.q;if(!q)return;const h=this.hist.get(s.nn);if(!h)return;const d=[s.x-h[0],s.y-h[1],s.z-h[2]],m=Math.hypot(d[0],d[2]),k=m>2.4||!s.vivo?1:s.tonto>0?.5:.22;q.x+=d[0]*k;q.z+=d[2]*k;if(s.y<-.6||Math.abs(d[1])>1.6)q.y+=d[1]*k;if(s.tonto>0){q.tonto=s.tonto;q.vx+=(s.vx-q.vx)*.5;q.vz+=(s.vz-q.vz)*.5}for(const v of this.hist.values()){v[0]+=d[0]*k;v[2]+=d[2]*k}for(const n of this.hist.keys())if(n<s.nn)this.hist.delete(n)}}

/* entre dois retratos, tudo continua andando com a velocidade que tinha */
export function adianta(g,dt,eu){
 for(const p of g.ps){const a=p.$;if(!a||p===eu&&g.previsto)continue;const k=Math.min(1,dt*16);a.t+=dt;if(a.t<.25&&(p.chao||p.y>0)){a.x+=p.vx*dt;a.z+=p.vz*dt}if(Math.hypot(a.x-p.x,a.z-p.z)>4){p.x=a.x;p.z=a.z}p.x+=(a.x-p.x)*k;p.y+=(a.y-p.y)*Math.min(1,dt*24);p.z+=(a.z-p.z)*k}
 if(g.rolos)for(const r of g.rolos)r.x-=r.v*dt;
 if(g.bal)for(const b of g.bal){b.vy-=20*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
 if(g.id==='corrida')for(const o of g.obs)if(o.t==='p')o.x=Math.sin(g.t*1.9+o.f)*4.3;
 if(g.til)for(const t of g.til)if(t.e===1)t.t-=dt;
 if(g.id==='martelo')for(const p of g.ps){p.bat=Math.max(0,(p.bat||0)-dt*4);if(p!==eu&&p.carr)p.car=Math.min(1.12,(p.car||0)+dt*1.15)}
 if(g.id==='esteira')for(const p of g.ps){p.av=Math.max(0,(p.av||0)-dt*9);if(p.sai)p.sai.t+=dt*4}
 if(g.cop)for(const c of g.cop)c.tre-=dt}
const POS=new Set(['x','y','z','rot','vx','vz','chao','id','nome','tipo','cor','eu']);
export function recebe(g,base,d,gr,eu,per){
 const s=remenda(base,d);const t=g.t;encaixa(g,s,g,new Set(['ps','t','res','id','tipo','times','anda']));g.t=Math.abs(s.t-t)>.35?s.t:t+(s.t-t)*.1;
 g.previsto=!!per?.q;
 s.ps.forEach((n,i)=>{const p=g.ps[i];if(!p||p.id!==n.id)return;const pula=p===eu&&g.previsto?new Set([...POS,'vy']):p===eu&&g.id==='martelo'?new Set([...POS,'car','carr']):p===eu&&g.id==='corte'&&!n.corte?new Set([...POS,'a','bb']):p===eu&&g.solo===p&&g.id==='canhao'?new Set([...POS,'ax','az']):POS;encaixa(p,n,g,pula);
  p.$={x:n.x,y:n.y,z:n.z,t:0};if(p===eu&&g.previsto)per.confere(p,n);else{p.vx=n.vx;p.vz=n.vz;p.chao=n.chao;p.rot=n.rot}});
 if(gr&&g.gr)solta(gr,g.gr)}
