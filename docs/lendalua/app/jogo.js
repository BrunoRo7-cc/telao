import * as THREE from 'three';
import{criaMata,criaArena,criaArenaRolo,posProcesso,iconeLua}from'../ambiente/ambiente.js';
import{criaPersonagem,efeitos}from'../anime/anime.js';
import FD from'./nucleo.js';import{RETRATO}from'./retratos.js';import{MINIS,cria as criaRegra,passa,gancho}from'./minijogos.js';import{S,som,acorda}from'./som.js';import*as RD from'./rede.js';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rosto=id=>RETRATO[id]?`<img alt="" src="${RETRATO[id]}">`:'';
const CORES=['#ffc24a','#5fd8ff','#ff86cf','#9be86a'],IDS=Object.keys(FD.TIPOS);
const cv=$('#tela'),rend=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'}),pos=posProcesso(rend);
const cfg={eu:'curupira',turnos:5,nivel:1,vel:1,cego:false,qual:'alta',fixo:false,auto:false};
let J=null,mata=null,arena=null,G=null,cena=null,fxM=null,fxA=null,t=0,rod=0,W=1,H=1,foco=V(),zoom=1,mapa=false,tok=[],ali=null,treino=false,EU=0; // EU: a minha cadeira; -1 só assiste
const quemE=p=>p.ia?'computador':p.id===EU?'você':esc(FD.TIPOS[p.tipo].n);
const ouro=()=>cena===mata?fxM:fxA;
// ---------- modelos: cada um entra em memória quando aparece pela primeira vez
// Com window.MODELOS (página única) vem embutido; sem ele, baixa de modelos/. Em qualidade alta usa a malha cheia.
const bin=async n=>{const m=window.MODELOS;if(window.MODELOS_JS){const t=atob((await import(`../modelos/${n}.js`)).default),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return b.buffer}if(!m){const r=await fetch(new URL(`../modelos/${n}.glb`,import.meta.url));if(!r.ok)throw new Error('modelo '+n+' não abriu ('+r.status+')');return r.arrayBuffer()}const s=atob(m[n]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer},gente={},vindo={};
const qualModelo=id=>window.MODELOS?(window.MODELOS[id+'_leve']?id+'_leve':id):cfg.qual==='alta'?id:id+'_leve';
async function pessoa(id){return gente[id]||(gente[id]=await(vindo[id]||(vindo[id]=(async()=>{const n=qualModelo(id);return criaPersonagem(n,await bin(n))})())))}
// ---------- tela e qualidade
function tamanho(){W=Math.max(2,innerWidth);H=Math.max(2,innerHeight);rend.setPixelRatio(Math.min(devicePixelRatio||1,{alta:1.5,media:1,baixa:.75}[cfg.qual]));rend.setSize(W,H,false);pos.tamanho(W,H);for(const c of[mata,arena])if(c){c.camera.aspect=W/H;c.camera.updateProjectionMatrix()}}
addEventListener('resize',tamanho);
function qualidade(q){cfg.qual=q;pos.qualidade(q);tamanho()}
// ---------- entrada
const IN={k:new Set(),a:false,clic:false,m:false,dx:0,dy:0,px:0,py:0},fila=[];let vAnt=null;
const TX={KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1]};
addEventListener('keydown',e=>{if(e.target.matches?.('select'))return;const bt=e.target.closest?.('button');if(TX[e.code]||e.code==='Space'){if(!(bt&&e.code==='Space'))e.preventDefault()}if(e.repeat)return;acorda();
 if(e.code==='Escape'){if(mapa)return verMapa(false);if(!$('#lista').hidden)return $('#lista').hidden=true;if($('#menu').hidden)return perguntaSair()}
 if(caixaAtiva){const bs=[...$('#caixa').querySelectorAll('button:not([disabled])')],i=bs.indexOf(document.activeElement);if(TX[e.code]){const d=TX[e.code][0]+TX[e.code][1];bs[(i+d+bs.length)%bs.length]?.focus();return}if(/^Digit[1-9]$/.test(e.code)&&!e.ctrlKey){const n=+e.code[5]-1;$('#caixa').querySelectorAll('button')[n]?.click();return}if((e.code==='Space'||e.code==='Enter')&&i<0){bs[0]?.focus();return}}
 if(bt)return;IN.k.add(e.code);if(e.code==='Space'){IN.a=true;fila.push('Space');pulaAviso?.()}else if(TX[e.code])fila.push(e.code);if(e.code==='Enter')pulaAviso?.()});
addEventListener('keyup',e=>IN.k.delete(e.code));addEventListener('blur',()=>{IN.k.clear();IN.m=false});
{ // controles de toque: o direcional aperta as setas e o botão aperta o Espaço
const pad=$('#pad'),bola=pad.firstChild,SETA=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
const poe=q=>{for(const c of SETA)if(q.includes(c)){if(!IN.k.has(c)){IN.k.add(c);fila.push(c)}}else IN.k.delete(c)};
const move=e=>{const r=pad.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left)/R-1,y=(e.clientY-r.top)/R-1;const m=Math.hypot(x,y),q=[];if(m>1){x/=m;y/=m}bola.style.transform=`translate(${x*R*.6}px,${y*R*.6}px)`;
 if(m>.25){const f=.42*Math.min(1,m);if(x<-f)q.push(SETA[0]);if(x>f)q.push(SETA[1]);if(y<-f)q.push(SETA[2]);if(y>f)q.push(SETA[3])}poe(q)};
let ativo=null;pad.addEventListener('pointerdown',e=>{e.preventDefault();acorda();ativo=e.pointerId;try{pad.setPointerCapture(ativo)}catch{}move(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===ativo)move(e)});
for(const n of['pointerup','pointercancel'])pad.addEventListener(n,()=>{ativo=null;bola.style.transform='';poe([])});
const b=$('#acao');b.addEventListener('pointerdown',e=>{e.preventDefault();acorda();IN.k.add('Space');IN.a=true;fila.push('Space');pulaAviso?.()});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>IN.k.delete('Space'))}
cv.addEventListener('pointerdown',e=>{acorda();IN.m=true;IN.clic=true;IN.px=e.clientX;IN.py=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch{}pulaAviso?.()});
cv.addEventListener('pointermove',e=>{IN.dx+=e.movementX||0;IN.dy+=e.movementY||0;IN.px=e.clientX;IN.py=e.clientY});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>IN.m=false);cv.addEventListener('contextmenu',e=>e.preventDefault());
const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),chao=new THREE.Plane(V(0,1,0),0),v3=V();
function entrada(g){const e={x:0,z:0,a:IN.a,h:IN.k.has('Space')||IN.m,clic:IN.clic,dx:IN.dx,dy:IN.dy,tecla:lado(),giro:0};for(const k of IN.k)if(TX[k]){e.x+=TX[k][0];e.z+=TX[k][1]}
 v2.set(IN.px/W*2-1,1-IN.py/H*2);ray.setFromCamera(v2,arena.camera);ray.layers.enableAll();chao.constant=g.id==='corte'?-1:0;if(ray.ray.intersectPlane(chao,v3)){e.mx=v3.x;e.mz=v3.z}
 if(Math.hypot(IN.dx,IN.dy)>2){const a=Math.atan2(IN.dy,IN.dx);if(vAnt!=null){let d=a-vAnt;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(Math.abs(d)<1.9)e.giro=Math.min(.9,Math.abs(d)*1.5)}vAnt=a}
 IN.a=IN.clic=false;IN.dx=IN.dy=0;return e}
const lado=()=>{while(fila.length){const k=fila.shift();if(k==='KeyA'||k==='ArrowLeft')return 0;if(k==='KeyD'||k==='ArrowRight')return 1}return null};
const zera=()=>{IN.a=IN.clic=IN.m=false;IN.dx=IN.dy=0;fila.length=0;vAnt=null};
// ---------- relógio do jogo
const PAROU=Symbol();let tarefas=[];
const dura=(s,f)=>{const r=rod;return new Promise((ok,no)=>tarefas.push({t:0,s,f,ok,no,r}))},espera=s=>dura(s),suave=u=>u*u*(3-2*u);
const vale=()=>{const r=rod;return x=>{if(r!==rod)throw PAROU;return x}};
function andaTarefas(dt){for(const q of[...tarefas]){if(q.r!==rod){tarefas=tarefas.filter(x=>x!==q);q.no(PAROU);continue}q.t+=dt;const u=Math.min(1,q.t/q.s);q.f?.(u);if(u>=1){tarefas=tarefas.filter(x=>x!==q);q.ok()}}}
const roda=f=>f().catch(e=>{if(e!==PAROU){console.error(e);erro(e)}});
function erro(e){$('#erro').textContent='Algo falhou: '+(e.message||e)+'. Recarregue a página.';$('#erro').hidden=false}
// ---------- textos na tela
let pulaAviso=null,caixaAtiva=null;
function sinal(txt,s=1.1,cls=''){const d=document.createElement('div');d.className='sinal '+cls;d.textContent=txt;$('#sinais').replaceChildren(d);dura(s).then(()=>d.remove(),()=>d.remove())}
async function aviso(txt,cor,s){const d=$('#recado');d.textContent=txt;d.style.setProperty('--k',cor||'#cfefe6');d.hidden=false;await new Promise((ok,no)=>{const r=rod;pulaAviso=()=>{if(r===rod)ok()};dura(s??Math.min(4.2,1.3+txt.length*.032)).then(ok,no)});pulaAviso=null;d.hidden=true}
const luas={},lua64=f=>luas[f]||(luas[f]=iconeLua(f,96).toDataURL());
function placar(){if(!J)return;const rk=J.rank();$('#placar').innerHTML=J.ps.map((p,i)=>`<div class="j${J.atual===p?' vez':''}" style="--k:${CORES[i]}"><strong class="pos">${rk.find(r=>r.p===p).pos}º</strong>${rosto(p.tipo)}<div><b>${esc(p.nome)}</b><span>${quemE(p)}</span><i><em title="muiraquitãs">◆ ${p.velas}</em> <u title="brasas">● ${p.moedas}</u></i>${p.conv?`<small>com ${esc(FD.TIPOS[p.conv.tipo].n)}, ${p.conv.t} ${p.conv.t===1?'vez':'vezes'}</small>`:''}<small>${p.itens.map(k=>FD.ITENS[k].n).join(', ')}</small></div></div>`).join('');$('#placar').hidden=false;
 if(J.rodada)$('#lua').innerHTML=`<i style="background-image:url(${lua64(J.lua.id)})"></i><b>${J.lua.n}</b><span>${J.lua.d}</span><small>Rodada ${Math.min(J.rodada,J.turnos)} de ${J.turnos}</small>`,$('#lua').hidden=false}
function caixa(op){return new Promise((ok,no)=>{const r=rod,c=$('#caixa');c.className=op.modo||'';c.innerHTML=`<h2>${esc(op.tit)}</h2>${R.on?`<em class="prazo" style="animation-duration:${+op.prazo||PRAZO}s"></em>`:''}<div>${op.ops.map((o,i)=>`<button type="button" data-i="${i}"${o.off?' disabled':''}><b>${esc(o.t)}</b>${o.c?`<i>${+o.c||0} brasas</i>`:''}${o.s?`<span>${esc(o.s)}</span>`:''}</button>`).join('')}</div>`;c.hidden=false;const fecha=()=>{c.hidden=true;caixaAtiva=null;zera()};caixaAtiva={fecha};
 c.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;S.clique();fecha();r===rod?ok(+b.dataset.i):no(PAROU)};caixaAtiva.no=()=>{fecha();no(PAROU)};c.querySelector('button:not([disabled])')?.focus({preventScroll:true})})}
// ---------- tabuleiro
const DES=[[0,.48],[-.70,-.04],[.70,-.04],[0,-.62]];
function lugar(p,i=p.pos){const q=J.ps.filter(o=>o.pos===i&&o!==p).length,k=q?DES[J.ps.filter(o=>o.pos===i&&o.id<p.id).length+(J.ps.some(o=>o.pos===i&&o.id<p.id)?0:0)]||DES[p.id]:[0,0];const c=mata.casas[i].pos;return V(c.x+k[0],c.y,c.z+k[1])}
const giraPara=(o,a,k)=>{let d=(a-o.rotation.y)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;o.rotation.y+=d*k};
function ajeita(){for(const p of J.ps){if(J.atual===p)continue;tok[p.id].obj.position.copy(lugar(p))}}
async function pulaAte(p,b,alto=1.05,s=.42){const e=tok[p.id],a=e.obj.position.clone(),rot=Math.atan2(b.x-a.x,b.z-a.z);e.toca('pula',{volta:false,mistura:.05,dur:s,antecipa:false,reinicia:true});S.pulo();fxM.poeira(a);
 await dura(s,u=>{const k=Math.max(0,Math.min(1,(u-.1)/.8));e.obj.position.lerpVectors(a,b,k);e.obj.position.y+=Math.sin(k*Math.PI)*alto;giraPara(e.obj,rot,.35);foco.copy(e.obj.position).setY(b.y)});fxM.poeira(b)}
async function parada(p){const e=tok[p.id];e.toca('parado',{volta:true,mistura:.12});await dura(.22,()=>giraPara(e.obj,0,.25))}
const cabeca=p=>tok[p.id].obj.position.clone().add(V(0,2.1,0));
async function poeAli(c){const ok=vale(),e=ok(await pessoa(c.tipo));if(ali)ali.obj.removeFromParent();ali=e;mata.cena.add(e.obj);e.obj.visible=true;e.obj.scale.setScalar(.86);const q=mata.casas[c.pos].pos;e.obj.position.set(q.x+.2,q.y,q.z-.6);e.toca('provoca',{volta:true});return q}
const ui={minis:tipo=>Object.keys(MINIS).filter(k=>MINIS[k].tipos.includes(tipo)),
 async abertura(){placar();mata.geral?.();mapa=true;sinal('Lendalua',1.8);await espera(2);mapa=false},
 async mira(p){J.atual=p;placar();foco.copy(tok[p.id].obj.position);await espera(.25)},
 async ordem(o,t){J.atual=null;placar();foco.copy(tok[o[0].id].obj.position);S.ganha();await aviso('Ordem da noite: '+o.map((p,i)=>`${i+1}º ${p.nome} (${t[i].join(' e ')})`).join(', ')+'.',null,4.5)},
 async velaEm(i,pri){mata.premioEm(i);foco.copy(mata.casas[i].pos);S.vence();await aviso(pri?'O muiraquitã apareceu aqui. Junte brasas e venha buscar.':'O muiraquitã mudou de lugar.');placar()},
 async rodada(n,tot,lua){mata.lua(lua.id);J.atual=null;placar();sinal(lua.n,1.8);S.vento?.();await espera(1.2);await aviso(lua.d,'#cfefe6')},
 async reta(){await aviso('Faltam só três rodadas.','#ffc24a')},
 async convidadoEm(c){foco.copy(await poeAli(c));await aviso(`${FD.TIPOS[c.tipo].n} procura companhia. ${FD.TIPOS[c.tipo].p}: ${FD.TIPOS[c.tipo].d}`)},
 async vez(p){J.atual=p;placar();const e=tok[p.id];foco.copy(e.obj.position);sinal(p.ia||p.id!==EU?`Vez de ${p.nome}`:'Sua vez',1);await espera(.8)},
 async aviso(p,txt,modo){await aviso(txt,CORES[p.id])},
 async escolha(p,op){if(op.rumos){const c=mata.casas;op.rumos.forEach(i=>mata.destaca(i))}const i=await caixa(op);mata.destaca?.(-1);return i},
 async usa(p,id,alvo){tok[p.id].toca('bate',{volta:false,mistura:.06});fxM.brilho(cabeca(p));S.ganha();placar();await aviso(`${p.nome} usou ${FD.ITENS[id].n}${alvo?' em '+alvo.nome:''}.`,CORES[p.id])},
 async voa(p,i){const e=tok[p.id];S.vento?.();await dura(.35,u=>{e.obj.position.y+=.12});fxM.rastro?.(e.obj);await pulaAte(p,lugar(p,i),6,1.15);await parada(p)},
 async dado(p,vals,extra,tot){const b=$('#dado');b.hidden=false;for(let k=0;k<9;k++){b.textContent=1+Math.floor(Math.random()*10);S.dado();await espera(.05+k*.008)}tok[p.id].toca('bate',{volta:false,mistura:.05});b.textContent=tot;b.classList.add('ok');fxM.brilho(cabeca(p));if(vals.length>1||extra)$('#conta').textContent=vals.join(' + ')+(extra?` + ${extra}`:'');await espera(.85);b.hidden=true;b.classList.remove('ok');$('#conta').textContent=''},
 async passo(p,de,to,resta){$('#resta').textContent=resta||'';$('#resta').hidden=!resta;await pulaAte(p,lugar(p,to));S.passo(to);if(!resta)await parada(p)},
 async roubaConv(p,q){placar();S.pulo();await aviso(`${FD.TIPOS[p.conv.tipo].n} trocou ${q.nome} por ${p.nome}.`,CORES[p.id])},
 async convSai(p,c){placar();await aviso(`${FD.TIPOS[c.tipo].n} se despede de ${p.nome}.`,CORES[p.id])},
 async convFica(p,c){if(ali){ali.obj.removeFromParent();ali=null}placar();S.vence();await aviso(`${FD.TIPOS[c.tipo].n} vai com ${p.nome} por 3 vezes. ${FD.TIPOS[c.tipo].d}`,CORES[p.id])},
 async ganhaVela(p,n){const e=tok[p.id];e.toca('vitoria',{volta:true,mistura:.08});e.expressao('feliz');S.vence();zoom=.62;sinal(n>1?'Dois muiraquitãs!':'Muiraquitã!',1.6);for(let i=0;i<4;i++){fxM.faisca(cabeca(p),'#8dffb4');fxM.brilho(cabeca(p));await espera(.38)}zoom=1;e.expressao(null);placar();await parada(p)},
 async roubaVela(p,q){S.perde();placar();await aviso(`O Vulto trouxe um muiraquitã de ${q.nome} para ${p.nome}.`,CORES[p.id])},
 async perdeVela(p){S.perde();placar();tok[p.id].toca('derrota',{volta:false,reinicia:true});await aviso('A neblina levou um muiraquitã.','#ff9a7c')},
 async moedas(p,v,por){placar();const e=tok[p.id];if(v>0)S.ganha();else S.perde();if(cena===mata&&J.atual===p)fxM.faisca(cabeca(p),v>0?'#FFC24A':'#FF6A55');sinal(`${J.atual===p?'':p.nome+' '}${v>0?'+':'−'}${Math.abs(v)}${por?'  '+por:''}`,.9,v>0?'':'ruim');await espera(J.atual===p?.75:.3)},
 async item(p,id){placar();S.ganha();await aviso(`${p.nome} guardou: ${FD.ITENS[id].n}. ${FD.ITENS[id].d}`,CORES[p.id],p.ia?1.3:2.3)},
 async cai(p,tp){$('#resta').hidden=true;mata.destaca?.(p.pos);const e=tok[p.id];if(tp==='verm'||tp==='azar'||tp==='mosca'){e.toca('cai',{volta:false,reinicia:true});e.expressao('susto')}else{e.expressao('feliz')}sinal(FD.CASAS[tp],.8,tp==='verm'||tp==='azar'||tp==='mosca'?'ruim':'');await espera(.65);mata.destaca?.(-1);e.expressao(null);e.toca('parado',{volta:true,mistura:.2})},
 async gelo(i,p){if(p)await aviso(`A poça do Kappa ficou nesta casa.`,CORES[p.id],1.3)},
 async mosca(p){S.perde();await aviso('A neblina fechou em volta de '+p.nome+'.','#c9b8ff')},
 async placar(){placar()},
 async pagaMini(r,g){const a=J.ps.map((p,i)=>({p,v:g[i]})).filter(x=>x.v).sort((a,b)=>b.v-a.v);await aviso(a.map(x=>`${x.p.nome} +${x.v}`).join(', ')+' brasas.','#ffc24a')},
 async antesPremios(){J.atual=null;mata.geral?.();mapa=true;await aviso('A noite acabou. Faltam os dois prêmios de lembrança, que valem um muiraquitã cada.')},
 async premio(n,d,g){S.vence();placar();await aviso(g.length?`${n}: ${g.map(p=>p.nome).join(' e ')} ${d}.`:`${n}: ninguém.`,'#8dffb4',2.8)},
 async fim(rk){mapa=false;const g=rk.filter(r=>r.pos===1).map(r=>r.p),c=mata.casas[J.ps[g[0].id].pos].pos;J.ps.forEach(p=>{const e=tok[p.id],k=rk.find(r=>r.p===p).pos-1;e.obj.position.set(c.x+[0,-1.1,1.1,0][k]*(k===0?0:1),c.y,c.z+(k===3?-1:0));e.obj.rotation.y=0;e.toca(g.includes(p)?'vitoria':'derrota',{volta:g.includes(p)})});foco.copy(c);zoom=.6;S.vence();
  telaFim(`${g.map(p=>p.nome).join(' e ')} ${g.length>1?'dividem':'vence'} a noite`,`<ol>${[...rk].sort((a,b)=>a.pos-b.pos).map(r=>`<li style="--k:${CORES[r.p.id]}"><b>${r.pos}º ${esc(r.p.nome)}</b><span>◆ ${r.p.velas}</span><span>● ${r.p.moedas}</span></li>`).join('')}</ol>`,partida)},
 minijogo};
function telaFim(a,b,f){$('#fim').innerHTML=`<h2>${esc(a)}</h2>${b}<div class="bts"><button type="button" id="denovo">Jogar de novo</button><button type="button" id="volta">Voltar ao início</button></div>`;$('#fim').hidden=false;$('#denovo').onclick=()=>{S.clique();R.on?pede({k:'denovo'}):f()};$('#volta').onclick=()=>{S.clique();R.on?pede({k:'volta'}):menu()};$('#denovo').focus()}
// ---------- minijogos
const TIPO={todos:'Cada um por si',duelo:'Duelo','2x2':'Dois contra dois','1x3':'Um contra três',disputa:'Disputa pelo aliado'};
const SONS={pulo:'pulo',bate:'bate',cai:'agua',certo:'ganha',erro:'perde',moeda:'passo',passo:'passo',vence:'vence'};let mudoAte=0;
gancho.som=k=>{if(R.on&&R.lider&&(k==='bate'||k==='cai')){R.sons[0]++;R.sons[1]=(R.sons[1]+k[0]).slice(-6)}toca1(k)};
const toca1=k=>{if(!G||t<mudoAte)return;const f=S[SONS[k]];if(f){f(0);mudoAte=t+.035}};
async function minijogo(op,veio){const ok=vale();const longe=R.on&&!R.lider,M=MINIS[op.id],ids=op.times?op.times.flat():[0,1,2,3];$('#placar').hidden=$('#lua').hidden=$('#resta').hidden=true;$('#cort').hidden=false;await espera(.3);
 const jogs=J.ps.map((p,i)=>({tipo:p.tipo,nome:p.nome,ia:p.ia,nivel:p.nivel??1,cor:CORES[i]}));
 const g0=criaRegra({...op,jogadores:jogs});M.cria(g0);if(veio)RD.encaixa(g0,veio.base,g0,new Set(['id','tipo','times']));g0.anda=false;for(const p of g0.ps)p.eu=p.id===EU&&!p.ia;
 if(R.on){R.sn=R.ts=0;R.sons=[0,''];R.prontos.clear();R.longe={};if(longe)R.mini=veio;else{R.mini={k:++R.mk,op,base:RD.limpo(g0,g0),ja:false};envia('mini',[R.mini])}R.per=new RD.Perto(R.mini.k)}
 arena=op.id==='rolo'?criaArenaRolo(rend):criaArena(op.id,rend,g0);arena.camera.layers.enable(1);fxA=efeitos(arena.cena);G=g0;if(op.id==='pesca'){let v=null;arena.cena.traverse(o=>{if(o.name==='varas')v=o.geometry});arena.cena.traverse(o=>{if(v&&o.geometry===v)o.visible=false})}
 for(const p of G.ps){const e=tok[p.id];arena.cena.add(e.obj);e.obj.visible=!M.semBonecos;e.obj.scale.setScalar(op.id==='rolo'?1.38:1.28);e.arma?.(false);e.toca('parado',{volta:true});p.anim='parado';e.obj.position.set(p.x,p.y,p.z);e.obj.rotation.y=p.rot||0}cena=arena;tamanho();$('#cort').hidden=true;
 const eu=G.ps.find(p=>p.eu),lado=op.times&&eu?(eu.time===0?'Você está no primeiro lado.':'Você está no segundo lado.'):'';
 $('#mini').hidden=false;$('#bMapa').hidden=true;$('#mnome').textContent=M.n;hud();
 if(!cfg.auto){const c=$('#regra');c.innerHTML=`<small>${TIPO[op.tipo]}</small><h2>${esc(M.n)}</h2><p>${esc(M.como)}</p><dl>${M.tec.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>${op.aposta?`<p>Valendo ${op.aposta} brasas.</p>`:''}<button type="button">Começar</button>`;c.hidden=false;const r=rod;if(R.on)await combina(c.querySelector('button'));else await new Promise((a,b)=>{const bt=c.querySelector('button');bt.onclick=()=>{S.clique();r===rod?a():b(PAROU)};bt.focus({preventScroll:true});caixaAtiva={no:()=>{caixaAtiva=null;b(PAROU)}}});caixaAtiva=null;c.hidden=true}
 if(!veio?.meio){for(const k of[3,2,1]){sinal(k,.62);S.conta();await espera(.62)}sinal('Já!',.5);S.vai()}zera();G.anda=true;if(longe)g0.res=resul((await chega('res'))[0]);while(!g0.res)await espera(.05);G.anda=false;const r=G.res;if(R.on&&!longe){envia('res',[r]);R.mini=null}
 for(const p of G.ps){const e=tok[p.id],v=r.venc.includes(p.id);if(M.semBonecos){e.obj.visible=true;e.obj.position.set((G.ps.indexOf(p)-(G.ps.length-1)/2)*1.6,0,4.2)}if(p.vivo||M.semBonecos){e.toca(v?'vitoria':'derrota',{volta:v});e.expressao(v?'feliz':null);p.fest=true}}
 S.vence();sinal(r.venc.length>2&&!op.times?'Empate':r.venc.map(i=>J.ps[i].nome).join(' e ')+(r.venc.length>1?' venceram':' venceu'),2.3);await espera(2.5);$('#cort').hidden=false;await espera(.25);ok();fechaArena();$('#cort').hidden=true;placar();return r}
function fechaArena(){if(!arena)return;for(const e of tok){e.obj.scale.setScalar(1);e.obj.visible=true;e.expressao(null);e.arma?.(null);e.toca('parado',{volta:true});if(mata)mata.cena.add(e.obj)}fxA?.larga?.();arena.larga();arena=fxA=G=null;cv.style.cursor='';cena=mata;$('#bMapa').hidden=false;$('#mini').hidden=$('#regra').hidden=true;if(J)J.ps.forEach(p=>{tok[p.id].obj.position.copy(lugar(p));tok[p.id].obj.rotation.y=0})}
let hudH='';
// o título das cuias muda conforme quem olha, então cada tela escreve o seu
const titulo=g=>g.id!=='copos'||g.fase==='bate'?g.titulo:g.fase==='esconde'?(g.solo.eu?'Clique na cuia para se esconder':`${g.solo.nome} está escolhendo a cuia`):g.solo.eu?'Segura firme! Eles estão procurando':'Escolha uma cuia para bater';
function hud(){const h=G.ps.map(p=>`<div style="--k:${CORES[p.id]}" class="${p.vivo?'':'fora'}">${rosto(p.tipo||J.ps[p.id].tipo)}<div><b>${esc(p.nome)}${p.eu?' (você)':''}</b><span>${esc(p.hud||(p.vivo?'no jogo':'fora'))}</span></div></div>`).join('');if(h!==hudH)$('#mhud').innerHTML=hudH=h;const ti=G.anda&&!G.res&&titulo(G)||'';if($('#mtit').textContent!==ti)$('#mtit').textContent=ti;$('#mtempo').textContent=G.anda?Math.max(0,Math.ceil(G.dur-G.t)):''}
function naCuia(g,p,e){const i=p.pal,c=arena.cuias?.[i];if(i==null||!c||p===g.solo)return;if(!p.vivo||g.fase!=='procura'&&g.fase!=='bate')return;e.obj.position.set(c.x,g.fase==='bate'?.5:2,c.z)}
function mira(){if(!arena.pega||!arena.foca)return;v2.set(IN.px/W*2-1,1-IN.py/H*2);ray.setFromCamera(v2,arena.camera);ray.layers.enableAll();const i=arena.pega(ray);arena.foca(i);cv.style.cursor=i>=0?'pointer':''}
function poses(g,dt){for(const p of g.ps){const e=tok[p.id];if(g.M.semBonecos){if(!p.fest)continue}else{e.obj.position.set(p.x,p.y,p.z);if(g.id==='copos')naCuia(g,p,e);if(!p.fest)giraPara(e.obj,p.rot||0,Math.min(1,dt*15));if(!p.vivo&&p.y<-3)e.obj.visible=false}
 if(p.fest||g.res)continue;const v=Math.hypot(p.vx,p.vz);let a='parado';
 if(p.tonto>0)a='tonto';else if(!p.chao&&p.y<-.4)a='cai';else if(!p.chao&&['rolo','sumo','biscoito','cobertura','corrida','canhao'].includes(g.id))a='pula';else if(g.id==='cabo')a='puxa';else if(g.id==='pesca')a='pesca';else if(g.id==='martelo')a=p.bat>.55?'martela':'parado';else if(g.id==='sumo'&&p.tran>0)a='empurra';else if(g.id==='copos'&&p.time===0&&J.ps[p.id].tipo!=='curupira')a='esconde';else if(v>.8)a='corre';
 if(a!==p.anim){const q=p.anim;p.anim=a;if(a==='pula')e.toca('pula',{volta:false,mistura:.04,dur:.7,antecipa:false,reinicia:true});else e.toca(a,{volta:a!=='martela',mistura:.09,reinicia:a==='martela'});if(a==='tonto'){fxA.impacto(V(p.x,p.y+1,p.z));treme=.3}if(q==='pula'&&p.chao)fxA.poeira(V(p.x,p.y,p.z))}
 if(a==='corre')e.ritmo?.(v/1.3)}}
// ---------- laço
let treme=0,ult=0;
function quadroMini(dt){const g=G,m=g.ps.find(p=>p.eu);if(g.anda&&!g.res){
  if(R.on&&!R.lider){g.t+=dt;if(m){const e=entrada(g);if(e.clic&&arena.pega){const i=arena.pega(ray,g);if(i>=0)e.esc=i}const q=R.per.passo(g,m,e,dt,performance.now());if(q)RD.manda({k:'rt',m:q})}RD.adianta(g,dt,m)}
  else{g.ac=(g.ac||0)+dt;if(m&&g.ac>=1/60){m.i=entrada(g);if(m.i.clic&&arena.pega){const i=arena.pega(ray,g);if(i>=0)m.esc=i}}let n=0;while(g.ac>=1/60&&!g.res&&n++<6){g.ac-=1/60;if(R.on)for(const p of g.ps)if(!p.ia&&!p.eu)(R.longe[p.id]??=new RD.Longe()).injeta(p,g);passa(g,1/60)}if(n>6)g.ac=0;if(R.on)retrata(g,dt)}
  hud()}mira();poses(g,dt);if(arena.segue)arena.segue(m||[...g.ps].sort((a,b)=>b.pts-a.pts)[0],dt)}
function quadro(dt){if(cfg.pausa)return;t+=dt;andaTarefas(dt);if(!cena)return;const c=cena.camera;if(G)quadroMini(dt);else if(cena===mata&&!noMenu){if(mapa)mata.geral?.();else mata.segue(foco,dt,zoom*.8)}
 let ox=0,oy=0;if(treme>0){treme-=dt;ox=Math.sin(t*90)*.1*treme;oy=Math.cos(t*77)*.1*treme;c.position.x+=ox;c.position.y+=oy}
 for(const id in gente)if(gente[id].obj?.parent===cena.cena)gente[id].atualiza(dt);ouro()?.atualiza(dt);cena.atualiza(dt,t,G||undefined);if(!cfg.cego)pos.render(cena.cena,c);c.position.x-=ox;c.position.y-=oy}
// Mantém 60 quadros por segundo: primeiro baixa a resolução interna aos poucos, só depois a qualidade. Sobe de volta com calma e, se a subida pesar, espera mais antes de tentar de novo.
const RIT={trava:0,base:99,esc:1,lento:0,bom:0,paz:6,subiu:-99,quadros:0,seg:0,fps:0};
function escala(v){RIT.esc=Math.round(Math.max(.6,Math.min(1,v))*100)/100;pos.escala?.(RIT.esc)}
function ritmo(real){RIT.quadros++;RIT.seg+=real;if(RIT.seg<.5)return;const ms=RIT.seg/RIT.quadros*1000;RIT.fps=Math.round(1000/ms);RIT.quadros=RIT.seg=0;const agora=performance.now()/1000;
 if(RIT.trava>agora)return;
 if(ms>17.6){RIT.bom=0;if(RIT.esc===1)RIT.base=ms;else if(RIT.esc<=.8&&ms>RIT.base*.92){escala(1);RIT.lento=0;RIT.trava=agora+90;return} // baixar a resolução não ajudou: o limite é do navegador, então volta à nitidez total
  if(++RIT.lento<2)return;RIT.lento=0;if(agora-RIT.subiu<4)RIT.paz=Math.min(90,RIT.paz*2);
  if(RIT.esc>.6&&pos.escala)escala(RIT.esc-(ms>25?.15:.08));else if(cfg.qual!=='baixa'){escala(1);qualidade(cfg.qual==='alta'?'media':'baixa')}}
 else{RIT.lento=0;RIT.bom+=.5;if(RIT.esc<1&&RIT.bom>=RIT.paz){RIT.bom=0;RIT.subiu=agora;escala(RIT.esc+.05)}}}
let ultA=0;
function laco(a){requestAnimationFrame(laco);ultA=performance.now();const real=(a-ult)/1000;ult=a;if(real<=0)return;if(!cfg.fixo&&cena&&!document.hidden&&real<.5&&!cfg.cego)ritmo(real);
 try{quadro(Math.min(.05,real)*cfg.vel*pressa())}catch(e){if(!cfg.pausa){cfg.pausa=true;console.error(e);erro(e)}}}
// ---------- telas
let noMenu=true;
function limpa(){rod++;const c=caixaAtiva;caixaAtiva=null;c?.no?.();pulaAviso=null;if(arena)fechaArena();G=null;mapa=false;zoom=1;for(const s of['#menu','#lista','#fim','#placar','#lua','#caixa','#recado','#dado','#resta','#mini','#regra','#sairq','#cort'])$(s).hidden=true;$('#sinais').replaceChildren();$('#conta').textContent='';for(const id in gente)gente[id].obj.removeFromParent();ali=null;noMenu=false;$('#ops').classList.remove('menu');mata.premioEm(null)}
async function prepara(tipos,treinoSo,antes){J=new FD.Jogo({turnos:cfg.turnos,jogadores:tipos.map((tipo,i)=>({tipo,nome:R.on?R.cad[i]?.nome:undefined,ia:R.on?!R.cad[i]||R.cad[i].fora:i>0||cfg.auto,nivel:cfg.nivel}))},uiL);treino=treinoSo;antes?.();tok=[];{const ok=vale(),q=await Promise.all(tipos.map(pessoa));ok();tok=q}J.ps.forEach(p=>{const e=tok[p.id];mata.cena.add(e.obj);e.obj.visible=true;e.obj.scale.setScalar(1);e.obj.rotation.y=0;e.obj.position.copy(lugar(p));e.toca('parado',{volta:true})});cena=mata}
const rivais=()=>[cfg.eu,...IDS.filter(i=>i!==cfg.eu).sort(()=>Math.random()-.5).slice(0,3)];
function partida(){limpa();roda(async()=>{const ok=vale();$('#cort').hidden=false;await prepara(rivais(),false);ok();$('#cort').hidden=true;await J.joga()})}
function treina(id,tipo,papel){limpa();roda(async()=>{const ok=vale();$('#cort').hidden=false;await prepara(rivais(),true);ok();J.rodada=1;const times={duelo:[[0],[1]],'2x2':[[0,1],[2,3]],'1x3':papel==='trio'?[[1],[0,2,3]]:[[0],[1,2,3]]}[tipo]||null;const r=await minijogo({id,tipo,times,convidado:'kitsune',vantagem:0});fimTreino(r.venc,id,()=>treina(id,tipo,papel))})}
function fimTreino(venc,id,f){$('#placar').hidden=true;foco.copy(tok[Math.max(0,EU)].obj.position);telaFim(venc.includes(EU)?'Você venceu':EU<0?venc.map(i=>J.ps[i].nome).join(' e ')+(venc.length>1?' venceram':' venceu'):'Não foi dessa vez',`<p>${esc(MINIS[id].n)}</p>`,f)}
async function menu(){limpa();J=null;noMenu=true;$('#ops').classList.add('menu');$('#menu').hidden=false;cena=mata;mata.lua?.('cheia',true);mostraEu(true)}
async function mostraEu(pri){const id=cfg.eu;document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===id));const k=FD.TIPOS[id];$('#quem').innerHTML=`<b>${esc(k.n)}</b> Como aliado, ${esc(k.p.toLowerCase())}: ${esc(k.d.charAt(0).toLowerCase()+k.d.slice(1))}`;const r=rod,e=await pessoa(id);if(r!==rod||cfg.eu!==id||!noMenu)return;for(const x in gente)if(x!==id)gente[x].obj?.removeFromParent();const c=mata.casas[0].pos;mata.cena.add(e.obj);e.obj.visible=true;e.obj.scale.setScalar(1);e.obj.position.copy(c);e.obj.rotation.y=.2;e.toca(pri?'parado':'provoca',{volta:pri,mistura:.08,reinicia:true});if(!pri)dura(1.6).then(()=>cfg.eu===id&&noMenu&&e.toca('parado',{volta:true,mistura:.2}),()=>{});mata.segue(c,1,1);const m=mata.camera,L=W>820?1.25:0;m.position.set(c.x-L,c.y+1.5,c.z+5);m.lookAt(c.x-L,c.y+1.05,c.z)}
function verMapa(v){mapa=v;$('#bMapa').textContent=v?'Voltar ao jogo':'Ver a mata'}
function perguntaSair(){$('#sairq h2').textContent=R.on?'Sair do jogo? O computador assume o seu lugar.':'Sair da partida?';$('#sairq').hidden=false;$('#sairq button').focus()}
// ---------- partida em grupo (o Telão leva os recados; ver rede.js)
// Uma pessoa conduz: roda as regras e manda cada comando de tela, numerado. Os outros repetem os comandos na mesma ordem.
// Quem chega no meio, ou perde um recado, pede o estado inteiro e segue dali. Se quem conduz sai, outra pessoa continua do começo da rodada.
const PRAZO=40,R={on:false,abriu:false,lider:false,eu:'',quem:null,gente:[],papel:null,ep:0,seq:0,fila:[],cad:[null,null,null,null],sala:null,marco:null,fase:'lobby',tipos:null,mini:null,mk:0,sn:0,ts:0,sons:[0,''],prontos:new Set(),resp:null,longe:{},per:null,pediu:-1e4,falta:false,tarde:null,falhas:0};
const num=v=>Number.isFinite(+v)?+v:0,tem=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),tp=k=>tem(FD.TIPOS,k)?k:IDS[0],nome1=v=>String(v||'Alguém').slice(0,24),cads=v=>[0,1,2,3].map(i=>v?.[i]?{id:String(v[i].id),k:String(v[i].k||''),nome:nome1(v[i].nome),fora:!!v[i].fora}:null);
const semP=v=>v==null||typeof v!=='object'?v:J.ps.includes(v)?{$p:v.id}:Array.isArray(v)?v.map(semP):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,semP(x)]));
const comP=v=>v==null||typeof v!=='object'?v:'$p'in v?J.ps[v.$p&3]:Array.isArray(v)?v.map(comP):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,comP(x)]));
const resul=r=>{const l=v=>(Array.isArray(v)?v:[]).map(i=>i&3);return{ordem:l(r?.ordem),venc:l(r?.venc)}};
const guardaJ=()=>J&&{ps:J.ps.map(({tipo,nome,ia,nivel,moedas,velas,itens,pos,conv,lento,est,cor})=>({tipo,nome,ia,nivel,moedas,velas,itens,pos,conv,lento,est,cor})),rodada:J.rodada,turnos:J.turnos,vela:J.vela,conv:J.conv,gelo:J.gelo,usados:J.usados,ordem:J.ordem?.map(p=>p.id),atual:J.atual?.id??null};
function poeJ(s){if(!J||!s)return;const casa=v=>Math.max(0,Math.min(J.m.c.length-1,num(v)|0));(s.ps||[]).slice(0,4).forEach((q,i)=>Object.assign(J.ps[i],{nome:nome1(q.nome),ia:!!q.ia,nivel:num(q.nivel),moedas:num(q.moedas),velas:num(q.velas),itens:(q.itens||[]).filter(k=>tem(FD.ITENS,k)).slice(0,3),pos:casa(q.pos),conv:q.conv?{tipo:tp(q.conv.tipo),t:num(q.conv.t)}:null,lento:num(q.lento),est:Object.fromEntries(['mini','azar','itens','passos','gasto'].map(k=>[k,num(q.est?.[k])])),cor:q.cor==='azul'||q.cor==='verm'?q.cor:undefined}));
 J.rodada=num(s.rodada);J.turnos=num(s.turnos)||5;J.vela=s.vela==null?-1:num(s.vela);J.conv=s.conv?{tipo:tp(s.conv.tipo),pos:casa(s.conv.pos)}:null;J.gelo=Object.fromEntries(Object.entries(s.gelo||{}).map(([k,v])=>[num(k),v&3]));J.usados=(s.usados||[]).filter(k=>tem(MINIS,k));J.ordem=(s.ordem||[0,1,2,3]).map(i=>J.ps[i&3]);J.atual=s.atual==null?null:J.ps[s.atual&3]}
// recados
const paraTodos=m=>RD.manda({k:'para',p:'*',m}),paraLider=m=>RD.manda({k:'para',p:'lider',m});
function envia(k,a){paraTodos({k,e:R.ep,n:++R.seq,a:J?semP(a):a,j:guardaJ()})}
const pede=m=>R.lider?atende(R.eu,m):paraLider(m);
const estado=()=>({k:'estado',e:R.ep,n:R.seq,fase:R.fase,sala:R.sala,cad:R.cad,tipos:R.tipos,treino,j:guardaJ(),marco:R.marco,mini:R.mini});
const pressa=()=>R.on&&!R.lider&&!G&&R.fila.length>2?1+Math.min(3,R.fila.length*.35):1;
// o que o núcleo chama: manda para os outros e mostra aqui
const uiL=Object.fromEntries(Object.keys(ui).map(k=>[k,k==='minis'||k==='minijogo'?ui[k]:k==='escolha'?escolhe:async(...a)=>{if(R.on){envia(k,a);if(k==='rodada')R.marco=guardaJ();if(k==='fim'){R.fase='fim';R.marco=null;RD.manda({k:'fim',r:a[0].map(({p,pos})=>({id:R.cad[p.id]&&!p.ia?R.cad[p.id].id:null,name:p.nome,pos,velas:p.velas,brasas:p.moedas,bot:p.ia}))})}}return ui[k](...a)}]));
const decide=(p,op)=>{const n=op.ops.length;if(op.modo==='vez'||op.modo==='comeco')return 0;if(op.rumos)return J.iaCaminho(p,op.rumos,op.resta);if(op.modo==='numeros')return n===2?+(op.ops[1].t>op.ops[0].t):5+Math.floor(Math.random()*5);if(op.modo==='loja')return n-1;if(op.tit==='O muiraquitã está aqui')return n-2;const s=op.ops[n-1]?.t;return s==='Hoje não'?n-1:0};
const espia=p=>{const d=$('#recado');d.textContent=`${p.nome} está escolhendo…`;d.style.setProperty('--k',CORES[p.id]);d.hidden=false};
async function escolhe(p,op){if(!R.on)return ui.escolha(p,op);envia('escolha',[p,op]);const q=R.seq,ok=vale();let i=null;R.resp=null;if(p.id===EU)ui.escolha(p,op).then(x=>i=x,()=>{});else espia(p);
 for(let s=0;s<(op.prazo||PRAZO)&&i==null&&!p.ia;s+=.1){await espera(.1);if(R.resp?.q===q&&R.resp.c===p.id)i=R.resp.i}
 ok();$('#recado').hidden=true;if(i==null){caixaAtiva?.no();mata.destaca?.(-1)}return op.ops[i]&&!op.ops[i].off?i:decide(p,op)}
// antes do minijogo: todo mundo lê a regra e avisa que está pronto
async function combina(bt){const k=R.mini.k,dou=()=>{if(bt.disabled)return;bt.disabled=true;bt.textContent='Esperando os outros…';R.lider?R.prontos.add(EU):paraLider({k:'pronto',q:k})};bt.textContent='Estou pronto';bt.onclick=()=>{S.clique();dou()};if(!G.ps.some(p=>p.eu))dou();else bt.focus({preventScroll:true});
 if(!R.lider)await chega('ja');else{for(let s=0;s<30&&G.ps.some(p=>!p.ia&&!R.prontos.has(p.id));s+=.1)await espera(.1);R.mini.ja=true;envia('ja',[])}}
async function chega(k){while(R.fila[0]?.k!==k)await espera(.03);return R.fila.shift().a||[]}
function retrata(g,dt){R.ts+=dt;if(R.ts<.05||R.gente.length<2)return;R.ts=0;R.sn++;RD.manda({k:'rt',m:{q:R.mini.k,n:R.sn,d:RD.difere(R.mini.base,RD.limpo(g,g)),s:R.sons,...(g.gr&&R.sn%4===1?{g:RD.aperta(g.gr)}:{})}})}
function retrato(m){if(!G||!R.mini||m.q!==R.mini.k||!(m.n>R.sn)||!G.anda||G.res)return;R.sn=m.n;const eu=G.ps.find(p=>p.eu),a=eu&&[eu.pts,eu.errou,eu.trava>1];RD.recebe(G,R.mini.base,m.d,typeof m.g==='string'?m.g:null,eu,R.per);
 if(Array.isArray(m.s)){const f=Math.min(3,num(m.s[0])-R.sons[0]);if(f>0)for(const c of String(m.s[1]).slice(-f))toca1(c==='c'?'cai':'bate');R.sons=[num(m.s[0]),'']}
 if(eu&&(G.id==='esteira'||G.id==='penetra')){if(eu.pts>a[0])toca1(G.id==='esteira'?'moeda':'certo');if(eu.errou!==a[1]||eu.trava>1&&!a[2])toca1('erro')}}
// ---- quem conduz
const cadeira=id=>R.cad.findIndex(c=>c&&!c.fora&&c.id===id);
function senta(i,c){R.cad[i]=c;const f=!c||c.fora;if(J){J.ps[i].ia=f;if(c)J.ps[i].nome=c.nome}const p=G?.ps.find(p=>p.id===i);if(p&&f){p.ia=true;p.eu=false;p.i={x:0,z:0}}}
function presenca(){const esta=id=>R.gente.some(g=>g.id===id);
 if(R.fase==='lobby'){const s=R.sala;s.j=s.j.filter(x=>esta(x.id));for(const g of R.gente)if(!s.j.some(x=>x.id===g.id)&&s.j.length<4)s.j.push({id:g.id,k:g.k,nome:g.name,tipo:IDS.find(i=>i===cfg.eu&&!s.j.some(x=>x.tipo===i))||IDS.find(i=>!s.j.some(x=>x.tipo===i))});return lobby()}
 let mudou=false;R.cad.forEach((c,i)=>{if(c&&!c.fora&&!esta(c.id)){senta(i,{...c,fora:true});mudou=true}});
 for(const g of R.gente)if(cadeira(g.id)<0){let i=R.cad.findIndex(c=>c?.fora&&c.k&&c.k===g.k);if(i<0&&R.fase==='jogo'&&!treino)i=R.cad.findIndex(c=>!c||c.fora);if(i>=0){senta(i,{id:g.id,k:g.k,nome:g.name,fora:false});mudou=true}}
 if(mudou){EU=cadeira(R.eu);envia('cad',[R.cad]);if(!G)placar()}}
function lobby(){R.fase='lobby';R.marco=R.mini=null;envia('lobby',[R.sala]);mostraSala()}
function assume(){const m=R.marco,s=R.sala;R.ep+=1+Math.floor(Math.random()*1e6);R.seq=0;R.mini=null;R.fila=[];R.mk=Math.floor(Math.random()*1e6);
 if(R.tipos&&R.fase==='jogo'&&(m||!treino)){R.cad=R.cad.map(c=>c&&{...c,fora:!R.gente.some(g=>g.id===c.id)});EU=cadeira(R.eu);return conduz(R.tipos,m)}
 R.fase='lobby';R.sala=s||{j:[],turnos:cfg.turnos,nivel:cfg.nivel}}
function conduz(tipos,marco,tr){limpa();R.fase='jogo';R.tipos=tipos;R.mini=null;R.marco=marco||null;R.prontos.clear();cfg.turnos=R.sala.turnos;cfg.nivel=R.sala.nivel;roda(async()=>{const ok=vale();$('#cort').hidden=false;$('#cort').textContent='Esperando todo mundo entrar na mata…';
 await prepara(tipos,!!tr,()=>{if(marco){poeJ(marco);R.cad.forEach((c,i)=>{J.ps[i].ia=!c||c.fora;if(c)J.ps[i].nome=c.nome})}paraTodos(estado())});ok();for(let s=0;s<60&&J.ps.some(p=>!p.ia&&p.id!==EU&&!R.prontos.has(p.id));s+=.1)await espera(.1);ok();$('#cort').hidden=true;$('#cort').textContent='';
 if(tr){J.rodada=1;const a=Math.max(0,EU),o=[0,1,2,3].filter(i=>i!==a),times={duelo:[[a],[o[0]]],'2x2':[[a,o[0]],[o[1],o[2]]],'1x3':tr.papel==='trio'?[[o[0]],[a,o[1],o[2]]]:[[a],o]}[tr.tipo]||null;const r=await minijogo({id:tr.id,tipo:tr.tipo,times,convidado:'kitsune',vantagem:0});R.fase='fim';R.ultTreino=tr;envia('fimTreino',[r.venc,tr.id]);return fimTreino(r.venc,tr.id)}
 R.ultTreino=null;if(marco){await arruma();await aviso('Quem conduzia a partida saiu. Ela continua do começo da rodada.','#ffc24a')}await J.joga(marco?marco.rodada:0)})}
function novaPartida(tr){R.ep++;R.seq=0;const j=R.sala.j;R.cad=[0,1,2,3].map(i=>j[i]?{id:j[i].id,k:j[i].k,nome:j[i].nome,fora:false}:null);EU=cadeira(R.eu);const us=j.map(x=>x.tipo);conduz([...us,...IDS.filter(i=>!us.includes(i)).sort(()=>Math.random()-.5)].slice(0,4),null,tr)}
function atende(id,m){const c=cadeira(id),s=R.sala;if(!R.lider||!m)return;
 if(m.k==='oi'){presenca();return RD.manda({k:'para',p:id,m:estado()})}
 if(m.k==='pronto'){if(c>=0&&m.q===(R.mini?.k||0))R.prontos.add(c);return}
 if(m.k==='resp'){R.resp={q:m.q,c,i:m.i|0};return}
 if(R.fase==='lobby'){const eu=s.j.find(x=>x.id===id);if(m.k==='quero'&&eu&&tem(FD.TIPOS,m.tipo)&&!s.j.some(x=>x.tipo===m.tipo)){eu.tipo=m.tipo;return lobby()}
  if(m.k==='opc'){if([5,8,12].includes(m.turnos))s.turnos=m.turnos;if([0,1,2].includes(m.nivel))s.nivel=m.nivel;return lobby()}}
 const livre=R.fase!=='jogo',tr=m.k==='treino'&&tem(MINIS,m.id)&&MINIS[m.id].tipos.includes(m.tipo)?{id:m.id,tipo:m.tipo,papel:m.papel==='trio'?'trio':'solo'}:null;
 if(!livre)return;if(m.k==='comeca')novaPartida();else if(tr)novaPartida(tr);else if(m.k==='denovo'&&R.fase==='fim')refaz(R.ultTreino);else if(m.k==='volta'&&R.fase==='fim'){R.fase='lobby';presenca()}}
function refaz(tr){const v=R.sala.j;R.fase='lobby';v.splice(0,v.length,...v.filter(x=>R.gente.some(g=>g.id===x.id)));for(const g of R.gente)if(!v.some(x=>x.id===g.id)&&v.length<4)v.push({id:g.id,k:g.k,nome:g.name,tipo:IDS.find(i=>!v.some(x=>x.tipo===i))});novaPartida(tr)}
// ---- quem acompanha
function pedeEstado(){const a=performance.now();R.falta=true;R.tarde??=setTimeout(()=>{R.tarde=null;if(R.falta&&!R.lider)pedeEstado()},4000);if(a-R.pediu<1200)return;R.pediu=a;paraLider({k:'oi'})}
function poeCad(v){R.cad=cads(v);EU=cadeira(R.eu);if(J)R.cad.forEach((c,i)=>{J.ps[i].ia=!c||c.fora;if(c)J.ps[i].nome=c.nome});if(G)for(const p of G.ps){p.ia=J.ps[p.id].ia;p.eu=p.id===EU&&!p.ia}}
const salaDe=v=>({turnos:[5,8,12].includes(v?.turnos)?v.turnos:5,nivel:[0,1,2].includes(v?.nivel)?v.nivel:1,j:(v?.j||[]).slice(0,4).map(x=>({id:String(x.id),k:String(x.k||''),nome:nome1(x.nome),tipo:tp(x.tipo)}))});
function doLider(m){if(m.k==='estado'){R.falta=false;R.ep=num(m.e);R.seq=num(m.n);R.fila=[];return aplica(m)}
 if(m.e!==R.ep||m.n!==R.seq+1){if(m.e===R.ep&&m.n<=R.seq)return;return pedeEstado()}R.seq=m.n;
 if(m.k==='cad'){poeCad(m.a?.[0]);if(J&&!G)placar();return}if(m.k==='lobby'){R.sala=salaDe(m.a?.[0]);R.marco=R.mini=null;R.fila=[];return mostraSala()}
 if(m.k==='rodada')R.marco=m.j;if(m.k==='fim'||m.k==='fimTreino'){R.marco=null;R.fase='fim'}R.fila.push(m)}
const miniDe=(v,meio)=>v&&tem(MINIS,v.op?.id)?{k:v.k,base:v.base,meio,op:{id:v.op.id,tipo:tem(TIPO,v.op.tipo)?v.op.tipo:'todos',times:Array.isArray(v.op.times)?v.op.times.map(l=>l.map(i=>i&3)):null,aposta:num(v.op.aposta)||undefined}}:null;
function aplica(m){R.fase=m.fase==='jogo'||m.fase==='fim'?m.fase:'lobby';R.sala=salaDe(m.sala);R.marco=m.marco||null;R.mini=null;if(R.fase==='lobby'){R.cad=cads();return mostraSala()}
 limpa();R.tipos=[0,1,2,3].map(i=>tp(m.tipos?.[i]));if(new Set(R.tipos).size<4)return;cfg.turnos=R.sala.turnos;cfg.nivel=R.sala.nivel;poeCad(m.cad);
 roda(async()=>{const ok=vale();$('#cort').hidden=false;$('#cort').textContent='Entrando na mata…';await prepara(R.tipos,!!m.treino);ok();poeJ(m.j);poeCad(R.cad);await arruma();ok();$('#cort').hidden=true;$('#cort').textContent='';paraLider({k:'pronto',q:0});
  if(m.mini)R.fila.unshift({k:'mini',a:[m.mini],meio:!!m.mini.ja},...(m.mini.ja?[{k:'ja'}]:[]));
  for(;;){while(!R.fila.length)await espera(.03);await repete(R.fila.shift());ok()}})}
async function arruma(){J.ps.forEach(p=>tok[p.id].obj.position.copy(lugar(p)));mata.premioEm(J.vela>=0?J.vela:null);if(J.rodada){mata.lua(J.lua.id);if(!treino)placar()}if(J.conv)await poeAli(J.conv);foco.copy(tok[J.atual?.id??Math.max(0,EU)].obj.position)}
async function repete(m){const k=m.k,ok=vale();poeJ(m.j);
 if(k==='mini'){const v=miniDe(m.a?.[0],m.meio);if(v)await minijogo(v.op,v);return}if(k==='fimTreino'){const id=m.a?.[1];if(tem(MINIS,id))fimTreino(resul({venc:m.a[0]}).venc,id);return}
 if(!tem(ui,k)||k==='minis'||k==='minijogo')return;const a=comP(m.a||[]);
 if(k!=='escolha')return ui[k](...a);const[p,op]=a;if(p.id!==EU||p.ia){espia(p);while(!R.fila.length)await espera(.05);$('#recado').hidden=true;return}
 let i=null;ui.escolha(p,op).then(x=>i=x,()=>{});while(i==null&&!R.fila.length)await espera(.03);ok();if(i==null){caixaAtiva?.no();mata.destaca?.(-1)}else{paraLider({k:'resp',q:m.n,i});while(!R.fila.length)await espera(.03)}}
// ---- sala de espera: a mesma tela de início, com o nome de quem escolheu cada lenda
function mostraSala(){R.fase='lobby';const s=R.sala,eu=s.j.find(x=>x.id===R.eu),novo=!noMenu||$('#menu').hidden,outro=eu&&eu.tipo!==cfg.eu;if(eu)cfg.eu=eu.tipo;cfg.turnos=s.turnos;cfg.nivel=s.nivel;
 for(const[q,v]of[['t',s.turnos],['n',s.nivel]])document.querySelectorAll(`[data-${q}]`).forEach(x=>x.setAttribute('aria-pressed',+x.dataset[q]===v));
 document.querySelectorAll('[data-p]').forEach(b=>{const d=s.j.find(x=>x.tipo===b.dataset.p);b.classList.toggle('dono',!!d&&d!==eu);b.dataset.dono=d?d===eu?'você':d.nome:''});
 $('#sala').hidden=false;$('#sala').textContent=(eu?s.j.length>1?`Vão jogar: ${s.j.map(x=>x===eu?'você':x.nome).join(', ')}.`:'Por enquanto só você. Quem abrir o Lendalua na sala entra aqui.':'As quatro lendas já têm gente. Você assiste a esta partida.')+(s.j.length<4?' O computador joga nos lugares que faltam.':'');
 if(novo)menu();else if(outro)roda(()=>mostraEu(false))}
function papel(m){R.papel=m;R.on=true;R.eu=String(m.eu);R.gente=(m.gente||[]).map(g=>({id:String(g.id),name:nome1(g.name),k:String(g.k||'')}));for(const c of[...R.cad,...(R.sala?.j||[])])if(c){const g=R.gente.find(g=>g.id===c.id&&g.k===c.k)||c.k&&R.gente.find(g=>g.k===c.k);c.id=g?g.id:'-'} // o código da conexão muda quando a sala troca de comando; a pessoa é a mesma
 if(!R.abriu)return;const era=R.lider,ant=R.quem,vez=R.vez;R.quem=String(m.lider);R.vez=m.v;R.lider=R.quem===R.eu;
 if(R.lider){if(!era)assume();presenca()}else if(ant!==R.quem||vez!==m.v){R.pediu=-1e4;pedeEstado()}}
addEventListener('message',e=>{if(window.parent===window||e.source!==window.parent||!e.data?.lendalua)return;const d=e.data,m=d.m;try{
 if(d.k==='papel')papel(d);else if(d.k==='vista'){if(!d.on){R.som??=som.ligado;som.ligado=false}else if(R.som!=null){som.ligado=R.som;R.som=null}}else if(!R.on||!R.abriu||!m)return;else if(d.k==='de'){if(R.lider)atende(String(d.id),m);else if(String(d.id)===R.quem)doLider(m)}
 else if(d.k==='rt'){if(!R.lider)return retrato(m);const c=cadeira(String(d.id));if(c<0||!G||!R.mini||m.k!==R.mini.k)return;const p=G.ps.find(p=>p.id===c);if(!p)return;if(p.ia&&!J.ps[c].ia){p.ia=false;p.i={x:0,z:0};R.longe[c]=new RD.Longe()}(R.longe[c]??=new RD.Longe()).recebe(m)}}catch(x){console.error(x);if(!R.lider&&R.falhas++<5)pedeEstado()}});
// atalhos do Telão (microfone, conversa) continuam valendo com o jogo em foco
for(const n of['keydown','keyup'])addEventListener(n,e=>{if(R.on&&!e.repeat&&(e.ctrlKey||e.altKey||!(TX[e.code]||/^(Space|Enter|Escape|Tab|Digit\d|Shift.*)$/.test(e.code))))RD.manda({k:'tecla',n,code:e.code,key:e.key,ctrlKey:e.ctrlKey,shiftKey:e.shiftKey,altKey:e.altKey})});
addEventListener('blur',()=>{if(R.on)RD.manda({k:'solta'})}); // ninguém fica com o microfone aberto por ter soltado a tecla fora do jogo
// janela escondida: o navegador para de desenhar, mas a partida dos outros não pode parar
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));w.onmessage=()=>{const a=performance.now();if(!R.on||a-ultA<200||cfg.pausa)return;let d=Math.min(1,(a-(R.ultT||a))/1000);R.ultT=a;const c=cfg.cego;cfg.cego=true;try{while(d>.004){const q=Math.min(.05,d);quadro(q*pressa());d-=q}}catch(x){console.error(x)}cfg.cego=c}}catch(e){console.warn('sem relógio de fundo',e)}
$('#gente').innerHTML=IDS.map(i=>`<button type="button" data-p="${i}">${rosto(i)}<span>${esc(FD.TIPOS[i].n)}</span></button>`).join('');document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{acorda();S.clique();if(R.on)return pede({k:'quero',tipo:b.dataset.p});cfg.eu=b.dataset.p;roda(()=>mostraEu(false))});
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.clique();if(R.on)return pede({k:'opc',turnos:+b.dataset.t});cfg.turnos=+b.dataset.t;document.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b))});document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{S.clique();if(R.on)return pede({k:'opc',nivel:+b.dataset.n});cfg.nivel=+b.dataset.n;document.querySelectorAll('[data-n]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('#listam').innerHTML=Object.entries(MINIS).map(([id,m])=>`<div><b>${esc(m.n)}</b>${m.tipos.flatMap(k=>k==='1x3'?[[k,'solo','Sozinho contra três'],[k,'trio','No trio']]:[[k,'',TIPO[k]]]).map(([k,p,n])=>`<button type="button" data-m="${id}" data-k="${k}" data-q="${p}">${n}</button>`).join('')}</div>`).join('');$('#listam').onclick=e=>{const b=e.target.closest('button');if(b){S.clique();R.on?pede({k:'treino',id:b.dataset.m,tipo:b.dataset.k,papel:b.dataset.q}):treina(b.dataset.m,b.dataset.k,b.dataset.q)}};
$('#bJogar').onclick=()=>{acorda();S.clique();R.on?pede({k:'comeca'}):partida()};$('#bMinis').onclick=()=>{acorda();S.clique();$('#lista').hidden=false;$('#fechaL').focus()};$('#fechaL').onclick=()=>$('#lista').hidden=true;$('#lista').onclick=e=>{if(e.target.id==='lista')$('#lista').hidden=true};
$('#bSair').onclick=perguntaSair;$('#sSim').onclick=()=>{$('#sairq').hidden=true;R.on?RD.manda({k:'sai'}):menu()};$('#sNao').onclick=()=>$('#sairq').hidden=true;$('#bMapa').onclick=e=>{verMapa(!mapa);e.target.blur()};
$('#bSom').onclick=e=>{som.ligado=!som.ligado;e.target.textContent=som.ligado?'Som ligado':'Som desligado';e.target.blur()};$('#qual').onchange=e=>{const q=e.target.value;cfg.fixo=q!=='auto';escala(1);RIT.lento=RIT.bom=0;qualidade(q==='auto'?'alta':q);e.target.blur()};
(async()=>{try{await pessoa(cfg.eu);mata=criaMata(rend);mata.camera.layers.enable(1);fxM=efeitos(mata.cena);qualidade('alta');await menu();$('#carga').hidden=true;R.abriu=true;if(R.papel)papel(R.papel);RD.manda({k:'pronto'});window.__lua={R,RIT,get EU(){return EU},ritmo,cfg,quadro,partida,treina,menu,rend,MINIS,tok,gente,get J(){return J},get G(){return G},get mata(){return mata},get arena(){return arena},get cena(){return cena}};requestAnimationFrame(a=>{ult=a;requestAnimationFrame(laco)})}catch(e){console.error(e);$('#carga').hidden=true;erro(e)}})();
