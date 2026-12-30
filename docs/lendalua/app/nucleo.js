/* Lendalua: regras do tabuleiro. Sem DOM. A partida é uma rotina assíncrona que pede tudo à interface (ui). */
const FD=(()=>{
const TIPOS={
 curupira:{n:'Curupira',p:'Rastro trocado',d:'Rival que alcança você se perde e paga 4 brasas.'},
 tanuki:{n:'Tanuki',p:'Folha trocada',d:'No começo da vez, troca uma folha por um item de um rival ou por um achado.'},
 mula:{n:'Mula sem cabeça',p:'Galope',d:'A pedra nunca tira menos de 4.'},
 kitsune:{n:'Kitsune',p:'Fogo-fátuo',d:'Casa de brasa rende 4 a mais.'},
 tengu:{n:'Tengu',p:'Leitura do vento',d:'Tira duas pedras e escolhe uma.'},
 boitata:{n:'Boitatá',p:'Guarda do campo',d:'Espinho e azar não tiram nada.'},
 caipora:{n:'Caipora',p:'Trato da mata',d:'Paga 6 brasas a menos no muiraquitã.'},
 kappa:{n:'Kappa',p:'Poça funda',d:'Deixa uma poça na casa. O próximo rival ali anda só até 3.'}};
const ITENS={
 cafe:{n:'Chá de raiz',c:3,d:'Soma 5 à pedra.'},
 duplo:{n:'Duas pedras',c:5,d:'Joga duas pedras e soma.'},
 meleca:{n:'Lama',c:4,d:'A próxima pedra de um rival vai só até 3.'},
 ima:{n:'Cipó',c:5,d:'Puxa um item de um rival.'},
 luva:{n:'Provocação',c:7,d:'Duelo valendo brasas com quem você escolher.'},
 triplo:{n:'Três pedras',c:10,d:'Joga três pedras e soma.'},
 certo:{n:'Pedra marcada',c:10,d:'Você escolhe o número, de 1 a 10.'},
 balao:{n:'Pena de vento',c:25,d:'Voa direto até o muiraquitã.'}};
/* a lua muda a cada rodada e muda a regra junto */
const LUAS=[{id:'crescente',n:'Lua crescente',d:'Toda brasa ganha em casa vem com 2 a mais.'},{id:'cheia',n:'Lua cheia',d:'Ganhos e perdas das casas dobram.'},{id:'minguante',n:'Lua minguante',d:'O muiraquitã custa 5 a menos.'},{id:'nova',n:'Lua nova',d:'No escuro, a pedra vai só até 7.'}];
const CASAS={azul:'Brasa',verm:'Espinho',item:'Cabaça',sorte:'Vento bom',azar:'Vento ruim',desafio:'Roda',evento:'Correnteza',mosca:'Neblina'};
/* tabuleiro: volta externa de 28 casas e dois atalhos */
function mapa(){
 const T='azul azul item azul verm sorte azul azul evento azul verm azul desafio azul azul item azul verm azul mosca azul azul evento azul sorte verm azul azar'.split(' ');
 const c=T.map((t,i)=>{const a=Math.PI*.5+i/28*Math.PI*2,w=1+.07*Math.sin(a*3+.6);return{t,x:+(Math.cos(a)*19*w).toFixed(2),z:+(Math.sin(a)*11.5*w).toFixed(2),y:0,px:[(i+1)%28]}});
 const ponte=(de,ate,ts,f)=>{let ant=de;const A=c[de],B=c[ate];ts.forEach((t,k)=>{const u=(k+1)/(ts.length+1),id=c.length;const o=f(u);c.push({t,x:+(A.x+(B.x-A.x)*u+o[0]).toFixed(2),z:+(A.z+(B.z-A.z)*u+o[1]).toFixed(2),y:o[2],px:[]});c[ant].px.push(id);ant=id});c[ant].px=[ate]};
 ponte(4,17,['azul','item','sorte','mosca','azul','desafio','azul'],u=>[0,-Math.sin(u*Math.PI)*.6,Math.sin(u*Math.PI)*2.6]);
 ponte(19,27,['azul','verm','evento','azul','azar','item'],u=>[Math.sin(u*Math.PI)*4.2,0,0]);
 for(let i=11;i<=15;i++)c[i].y=[.7,1.4,1.6,1.4,.7][i-11];
 c[2].loja=c[16].loja=c[36].loja=true;c[9].formiga=c[24].formiga=true;
 return{c,velas:[6,13,21,25,29,33,37],conv:[8,14,23,34,39]}}
const D={turnos:8,preco:20,dificuldade:1};
class Jogo{
 constructor(cfg,ui){Object.assign(this,D,cfg);this.ui=ui;this.m=mapa();this.r=cfg.rnd||Math.random;this.rodada=0;this.vela=-1;this.conv=null;this.gelo={};this.usados=[];this.fila=[];
  this.ps=cfg.jogadores.map((j,i)=>({id:i,tipo:j.tipo,nome:j.nome||TIPOS[j.tipo].n,ia:!!j.ia,nivel:j.nivel??1,moedas:10,velas:0,itens:[],pos:0,conv:null,lento:0,est:{mini:0,azar:0,itens:0,passos:0,gasto:0}}))}
 n(a,b){return a+Math.floor(this.r()*(b-a+1))}
 um(a){return a[Math.floor(this.r()*a.length)]}
 async din(p,v,por){v=Math.max(v,-p.moedas);if(!v)return 0;p.moedas+=v;await this.ui.moedas(p,v,por);return v}
 async item(p,id){if(p.itens.length>=3)return this.din(p,5,'Mochila cheia');p.itens.push(id);await this.ui.item(p,id)}
 itemQualquer(){return this.um(['cafe','cafe','duplo','duplo','meleca','ima','luva','triplo','certo'])}
 dist(a,b){if(a===b)return 0;const v={[a]:0},f=[a];while(f.length){const x=f.shift();for(const y of this.m.c[x].px)if(!(y in v)){v[y]=v[x]+1;if(y===b)return v[y];f.push(y)}}return 99}
 novaVela(){const op=this.m.velas.filter(i=>i!==this.vela&&!this.ps.some(p=>p.pos===i));const longe=op.filter(i=>this.vela<0||this.dist(this.vela,i)>6);this.vela=this.um(longe.length?longe:op)}
 rank(){return this.ps.map(p=>({p,pos:1+this.ps.filter(q=>q.velas>p.velas||q.velas===p.velas&&q.moedas>p.moedas).length}))}
 get lua(){return LUAS[(this.rodada-1)%4]}
 get dobro(){return this.lua.id==='cheia'?2:1}
 custo(p){return this.preco-(p.conv?.tipo==='caipora'?6:0)-(this.lua.id==='minguante'?5:0)}
 /* de: rodada em que a partida continua, quando outra pessoa assume a condução */
 async joga(de){const u=this.ui;if(!de){
  await u.abertura();await this.quemComeca();this.novaVela();await u.velaEm(this.vela,true)}
  for(this.rodada=de||1;this.rodada<=this.turnos;this.rodada++){
   await u.rodada(this.rodada,this.turnos,this.lua);
   if(this.rodada===this.turnos-2&&this.rodada>1)await u.reta(this.rank());
   if(!this.conv&&this.rodada%3===2)await this.chegaConvidado();
   for(const p of this.ordem)await this.vez(p);
   await this.fimRodada()}
  await this.premios();await u.fim(this.rank(),this.bonus)}
 /* cada um joga uma pedra e a maior joga primeiro. Quem empatou joga de novo, só entre si */
 async quemComeca(){const u=this.ui,T=this.ps.map(()=>[]),cmp=(a,b)=>{for(let i=0;i<Math.max(a.length,b.length);i++){const d=(b[i]||0)-(a[i]||0);if(d)return d}return 0};
  for(let falta=[...this.ps];falta.length;){
   for(const p of falta){await u.mira(p);if(!p.ia)await u.escolha(p,{modo:'comeco',prazo:15,tit:T[p.id].length?'Empatou! Jogue de novo':'Quem joga primeiro?',ops:[{t:'Jogar a pedra',s:'A pedra maior começa'}]});const v=this.n(1,10);T[p.id].push(v);await u.dado(p,[v],0,v)}
   falta=this.ps.filter(p=>this.ps.some(q=>q!==p&&!cmp(T[p.id],T[q.id])));
   if(falta.length)await u.aviso(falta[0],`Empate: ${falta.map(p=>p.nome).join(' e ')} jogam de novo.`)}
  this.ordem=[...this.ps].sort((a,b)=>cmp(T[a.id],T[b.id]));await u.ordem(this.ordem,this.ordem.map(p=>T[p.id]))}
 async chegaConvidado(){const livres=Object.keys(TIPOS).filter(t=>!this.ps.some(p=>p.tipo===t||p.conv?.tipo===t));const on=this.m.conv.filter(i=>i!==this.vela&&!this.ps.some(p=>p.pos===i));this.conv={tipo:this.um(livres),pos:this.um(on)};await this.ui.convidadoEm(this.conv)}
 async vez(p){const u=this.ui;await u.vez(p);
  if(p.conv?.tipo==='tanuki'){const v=this.ps.filter(q=>q!==p&&q.itens.length);if(v.length&&p.itens.length<3){const q=this.um(v),id=this.um(q.itens);q.itens.splice(q.itens.indexOf(id),1);await u.aviso(p,`O Tanuki trocou uma folha por um item de ${q.nome}.`);await this.item(p,id)}else await this.item(p,this.um(['cafe','duplo','meleca']))}
  let mod={dados:1,mais:0,fixo:0,balao:false};
  let usou=false;
  for(;;){const ops=[{t:'Jogar a pedra',v:'dado'}];if(!usou)p.itens.forEach((id,k)=>ops.push({t:ITENS[id].n,s:ITENS[id].d,v:id,k,item:id}));
   const v=p.ia?this.iaItem(p,usou):ops[await u.escolha(p,{modo:'vez',tit:'Sua vez',ops})];
   if(v.v==='dado')break;
   let alvo=null;
   if(['meleca','ima','luva'].includes(v.v)){const riv=this.ps.filter(q=>q!==p&&(v.v!=='ima'||q.itens.length));if(!riv.length){await u.aviso(p,'Ninguém tem item para puxar.');continue}
    alvo=p.ia?this.iaRival(p,riv):riv[await u.escolha(p,{tit:v.v==='luva'?'Quem você desafia?':v.v==='ima'?'De quem você puxa?':'Em quem vai a lama?',ops:riv.map(q=>({t:q.nome,s:`${q.velas} ${q.velas===1?'muiraquitã':'muiraquitãs'}, ${q.moedas} brasas`,rosto:q.id}))})]}
   let fixo=0;if(v.v==='certo')fixo=p.ia?this.iaNumero(p):1+await u.escolha(p,{modo:'numeros',tit:'Qual número?',ops:Array.from({length:10},(_,i)=>({t:i+1}))});
   p.itens.splice(p.itens.indexOf(v.v),1);p.est.itens++;usou=true;await u.usa(p,v.v,alvo);
   if(v.v==='cafe')mod.mais=5;if(v.v==='duplo')mod.dados=2;if(v.v==='triplo')mod.dados=3;if(v.v==='certo')mod.fixo=fixo;if(v.v==='meleca')alvo.lento=1;
   if(v.v==='ima'){const id=this.um(alvo.itens);alvo.itens.splice(alvo.itens.indexOf(id),1);await this.item(p,id)}
   if(v.v==='luva')await this.duelo(p,alvo);
   if(v.v==='balao'){p.pos=this.antes(this.vela);await u.voa(p,p.pos);mod.fixo=1}}
  let vals;const max=p.lento?3:this.lua.id==='nova'?7:10,min=p.conv?.tipo==='mula'&&!p.lento?4:1;
  if(mod.fixo)vals=[mod.fixo];else if(p.conv?.tipo==='tengu'&&mod.dados===1){const a=this.n(1,max),b=this.n(1,max);const d=this.dist(p.pos,this.vela);vals=[p.ia?(a>=d&&b>=d?Math.min(a,b):Math.max(a,b)):[a,b][await u.escolha(p,{modo:'numeros',tit:'O vento mostra duas pedras',ops:[{t:a},{t:b}]})]]}else vals=Array.from({length:mod.dados},()=>this.n(min,max));
  const extra=mod.mais;
  p.lento=0;const tot=vals.reduce((a,b)=>a+b,0)+extra;
  await u.dado(p,vals,extra,tot);
  if(mod.dados>1&&vals.every(v=>v===vals[0]))await this.din(p,mod.dados===3?30:10,'Pedras iguais!');
  await this.anda(p,tot);await this.cai(p);
  if(p.conv&&--p.conv.t<=0){const c=p.conv;p.conv=null;await u.convSai(p,c)}}
 antes(i){return this.m.c.findIndex(c=>c.px.includes(i))}
 async anda(p,n){const u=this.ui;
  while(n>0){const c=this.m.c[p.pos];let to=c.px[0];
   if(c.px.length>1){const i=p.ia?this.iaCaminho(p,c.px,n):await u.escolha(p,{modo:'rumo',tit:'Por onde?',resta:n,rumos:c.px,ops:c.px.map(d=>({t:this.rumo(p.pos,d),s:`Muiraquitã a ${1+this.dist(d,this.vela)} casas`}))});to=c.px[i]}
   const de=p.pos;p.pos=to;n--;p.est.passos++;await u.passo(p,de,to,n);
   for(const q of this.ps)if(q!==p&&q.pos===to&&n>0){if(q.conv&&!p.conv){p.conv=q.conv;q.conv=null;await u.roubaConv(p,q)}
     else if(q.conv?.tipo==='curupira'&&p.moedas){const v=Math.min(p.moedas,4);await this.din(p,-v,'Rastro trocado');await this.din(q,v)}}
   const k=this.m.c[to];
   if(to===this.vela)await this.compraVela(p);
   if(this.conv&&this.conv.pos===to)await this.disputa(p);
   if(k.loja)await this.loja(p);
   if(k.formiga)await this.formiga(p)}}
 rumo(a,b){const A=this.m.c[a],B=this.m.c[b];return b<28?'Seguir pela borda':'Pegar o atalho'}
 async compraVela(p){const preco=this.custo(p),max=p.conv?2:1;let n=0;
  if(p.moedas<preco){await this.ui.aviso(p,`Faltam ${preco-p.moedas} brasas para o muiraquitã.`);return}
  const ops=[{t:'Levar o muiraquitã',s:`${preco} brasas`}];if(max>1&&p.moedas>=preco*2)ops.push({t:'Levar dois',s:`${preco*2} brasas, por causa do aliado`});ops.push({t:'Deixar passar'});
  const i=p.ia?ops.length-2:await this.ui.escolha(p,{tit:'O muiraquitã está aqui',ops});n=i===ops.length-1?0:i+1;if(!n)return;
  await this.din(p,-preco*n);p.velas+=n;await this.ui.ganhaVela(p,n);this.novaVela();await this.ui.velaEm(this.vela)}
 async loja(p){const est=['cafe','duplo','meleca','luva','certo','triplo','balao'];const k=[...est].sort(()=>this.r()-.5).slice(0,4).sort((a,b)=>ITENS[a].c-ITENS[b].c);
  if(p.itens.length>=3||p.moedas<3)return;const pode=k.filter(i=>ITENS[i].c<=p.moedas);if(!pode.length)return;
  let id;if(p.ia){const f=p.moedas-this.preco;id=pode.filter(i=>ITENS[i].c<=Math.max(5,f)).pop();if(this.r()<.35)id=null}
  else{const ops=[...k.map(i=>({t:ITENS[i].n,s:ITENS[i].d,item:i,c:ITENS[i].c,off:ITENS[i].c>p.moedas})),{t:'Só olhando'}];id=k[await this.ui.escolha(p,{modo:'loja',tit:'Banca do brejo',ops})]}
  if(!id)return;await this.din(p,-ITENS[id].c);await this.item(p,id)}
 async formiga(p){const ric=this.ps.filter(q=>q!==p&&q.moedas>0),vel=this.ps.filter(q=>q!==p&&q.velas>0);const a=p.moedas>=5&&ric.length,b=p.moedas>=50&&vel.length;if(!a&&!b)return;
  let t;if(p.ia)t=b?1:a?0:2;else t=await this.ui.escolha(p,{tit:'O Vulto do brejo cobra por serviço',ops:[{t:'Roubar brasas',s:'Custa 5 brasas',off:!a},{t:'Roubar um muiraquitã',s:'Custa 50 brasas',off:!b},{t:'Hoje não'}]});
  if(t===2)return;const lista=t?vel:ric;const q=p.ia?this.iaRival(p,lista):lista[await this.ui.escolha(p,{tit:'De quem?',ops:lista.map(q=>({t:q.nome,s:`${q.velas} ${q.velas===1?'muiraquitã':'muiraquitãs'}, ${q.moedas} brasas`,rosto:q.id}))})];
  await this.din(p,t?-50:-5);if(t){q.velas--;p.velas++;await this.ui.roubaVela(p,q)}else{const v=Math.min(q.moedas,this.n(6,16));await this.din(q,-v,'O Vulto levou');await this.din(p,v,'Entrega do Vulto')}}
 async disputa(p){const c=this.conv;this.conv=null;await this.ui.aviso(p,`${TIPOS[c.tipo].n} quer companhia! Todo mundo disputa, e ${p.nome} sai na frente.`,'conv');
  const r=await this.mini('disputa',null,{vantagem:p.id,convidado:c.tipo});const v=this.ps[r.ordem[0]];if(v.conv)await this.ui.convSai(v,v.conv);v.conv={tipo:c.tipo,t:3};await this.ui.convFica(v,c)}
 async cai(p){const u=this.ui,c=this.m.c[p.pos],k=(p.conv?2:1)*this.dobro,ge=p.conv?.tipo==='boitata';p.cor=c.t==='azul'?'azul':c.t==='verm'||c.t==='azar'||c.t==='mosca'?'verm':this.um(['azul','verm']);
  const g=this.gelo[p.pos];if(g!=null&&g!==p.id){delete this.gelo[p.pos];await u.gelo(p.pos,null);p.lento=1;await u.aviso(p,`A poça do Kappa pesa: a próxima pedra de ${p.nome} vai só até 3.`)}
  await u.cai(p,c.t);
  if(c.t==='azul')await this.din(p,3*k+(this.lua.id==='crescente'?2:0)+(p.conv?.tipo==='kitsune'?4:0));
  if(c.t==='verm'){p.est.azar++;if(ge)await u.aviso(p,'O Boitatá queimou o espinho.');else await this.din(p,-3*k)}
  if(c.t==='item')await this.item(p,this.itemQualquer());
  if(c.t==='sorte'){const s=this.n(0,3);if(s===0)await this.din(p,10,'Brasas na trilha');if(s===1){await u.aviso(p,'Cabaça dupla! Dois itens.');await this.item(p,this.itemQualquer());await this.item(p,this.itemQualquer())}
   if(s===2){await u.aviso(p,'O vento sopra a seu favor: cada rival dá 4 brasas.');for(const q of this.ps)if(q!==p){const v=Math.min(4,q.moedas);await this.din(q,-v);await this.din(p,v)}}
   if(s===3){await u.aviso(p,'Uma lufada leva você até perto do muiraquitã.');let a=this.antes(this.vela);a=this.antes(a);p.pos=a;await u.voa(p,a)}}
  if(c.t==='azar'){p.est.azar++;if(ge)await u.aviso(p,'O Boitatá segurou o vento ruim.');else{const s=this.n(0,2);const ult=this.rank().sort((a,b)=>b.pos-a.pos)[0].p;
    if(s===0)await this.din(p,-10,'Escorregou no brejo');if(s===1&&ult!==p){const v=Math.min(8,p.moedas);await u.aviso(p,`O vento carrega ${v} brasas para ${ult.nome}.`);await this.din(p,-v);await this.din(ult,v)}else if(s===1)await this.din(p,-5,'Cabaça furada');
    if(s===2){await u.aviso(p,'A trilha deu a volta: você está no começo.');p.pos=0;await u.voa(p,0)}}}
  if(c.t==='evento'){const alvos=p.pos===8?22:p.pos===22?8:20;await u.aviso(p,'A correnteza pegou você!','evento');p.pos=alvos;await u.voa(p,alvos);await this.din(p,5,'Pescou no caminho')}
  if(c.t==='mosca'){p.est.azar++;const s=this.n(0,3);await u.mosca(p);if(s===0)await this.din(p,-Math.ceil(p.moedas/2),'A neblina levou metade');if(s===1&&p.velas){p.velas--;await u.perdeVela(p)}else if(s===1)await this.din(p,-10,'A neblina apagou suas brasas');
    if(s===2){await u.aviso(p,'A neblina mistura tudo: brasas iguais para todos.','mosca');const med=Math.floor(this.ps.reduce((a,q)=>a+q.moedas,0)/4);for(const q of this.ps)await this.din(q,med-q.moedas)}
    if(s===3){await u.aviso(p,'A neblina se abre e deixa 5 brasas.','mosca');await this.din(p,5)}}
  if(c.t==='desafio')await this.aposta(p);
  if(p.conv?.tipo==='kappa'){this.gelo[p.pos]=p.id;await u.gelo(p.pos,p)}}
 async aposta(p){const v=this.um([5,7,10,10,15]);await this.ui.aviso(p,`Desafio! Cada um põe até ${v} brasas na roda.`);let pote=0;for(const q of this.ps){const x=Math.min(v,q.moedas);pote+=x;if(x)await this.din(q,-x)}
  const r=await this.mini('todos',null,{aposta:pote});const a=Math.ceil(pote*.7);await this.din(this.ps[r.ordem[0]],a,'Levou a roda');await this.din(this.ps[r.ordem[1]],pote-a,'Segundo lugar')}
 async duelo(p,q){const v=Math.min(10,p.moedas,q.moedas);const r=await this.mini('duelo',[[p.id],[q.id]],{aposta:v*2});const g=this.ps[r.ordem[0]],o=g===p?q:p;if(v){await this.din(o,-v);await this.din(g,v,'Venceu o duelo')}else await this.din(g,5,'Venceu o duelo')}
 async mini(tipo,times,op={}){const lista=this.ui.minis(tipo);let f=lista.filter(i=>!this.usados.includes(i));if(!f.length){this.usados=this.usados.filter(i=>!lista.includes(i));f=lista}const id=this.um(f);this.usados.push(id);
  const r=await this.ui.minijogo({id,tipo,times,...op});r.venc.forEach(i=>this.ps[i].est.mini++);return r}
 async fimRodada(){const az=this.ps.filter(p=>p.cor==='azul').map(p=>p.id),vm=this.ps.filter(p=>p.cor==='verm').map(p=>p.id);
  let tipo='todos',times=null;if(az.length===2){tipo='2x2';times=[az,vm]}else if(az.length===1||vm.length===1){tipo='1x3';times=az.length===1?[az,vm]:[vm,az]}
  const r=await this.mini(tipo,times);const g=[0,0,0,0];
  if(tipo==='todos'){const pr=[10,5,3,0];r.ordem.forEach((i,k)=>g[i]=pr[r.pos?r.pos[i]:k])}else r.venc.forEach(i=>g[i]=10);
  await this.ui.pagaMini(r,g);for(const p of this.ps)p.moedas+=g[p.id];await this.ui.placar()}
 async premios(){const c=[['mini','Lenda da noite','venceu mais minijogos'],['azar','Couro grosso','caiu em mais casas ruins'],['itens','Mão na cabaça','usou mais itens'],['passos','Pé na trilha','andou mais casas']];c.sort(()=>this.r()-.5);this.bonus=[];
  await this.ui.antesPremios(this.rank());
  for(const[k,n,d]of c.slice(0,2)){const m=Math.max(...this.ps.map(p=>p.est[k]));const g=m?this.ps.filter(p=>p.est[k]===m):[];g.forEach(p=>p.velas++);this.bonus.push({n,d,m,g:g.map(p=>p.id)});await this.ui.premio(n,d,g)}}
 /* computador */
 iaRival(p,l){return[...l].map(q=>[q.velas*100+q.moedas+this.r()*6,q]).sort((a,b)=>b[0]-a[0])[0][1]}
 iaNumero(p){const d=this.dist(p.pos,this.vela);return d<=10&&p.moedas>=this.preco?Math.max(1,d):this.n(6,10)}
 iaItem(p,usou){const nao={v:'dado'};if(usou||!p.itens.length||this.r()<.2)return nao;const d=this.dist(p.pos,this.vela),tem=x=>p.itens.includes(x),rico=p.moedas>=this.preco;
  if(rico&&tem('balao'))return{v:'balao'};if(rico&&d<=10&&tem('certo'))return{v:'certo'};if(rico&&d>8&&tem('triplo'))return{v:'triplo'};if(rico&&d>4&&tem('duplo'))return{v:'duplo'};if(tem('ima')&&this.ps.some(q=>q!==p&&q.itens.length))return{v:'ima'};if(tem('luva')&&p.moedas>=5&&this.r()<.6)return{v:'luva'};if(tem('meleca'))return{v:'meleca'};if(tem('cafe')&&d>5)return{v:'cafe'};return p.itens.length===3&&!tem('balao')?{v:p.itens[0]}:nao}
 iaCaminho(p,px){const d=px.map(x=>this.dist(x,this.vela));return this.r()<.12?1:d[0]<=d[1]?0:1}
}
return{TIPOS,ITENS,CASAS,LUAS,mapa,Jogo}})();
export default FD;
if(typeof module!=='undefined')module.exports=FD;
