// Kit: monta uma cena inteira sobre o Palco. Estático vai junto em poucas malhas; o que mexe usa movel(), varios() ou sinal().
import * as THREE from 'three';
import {Monte,hex,v3,M4,mix,lim} from './util.js';
import * as TX from './texturas.js';
import * as MT from './materiais.js';
import * as PC from './pecas.js';
import {Palco} from './palco.js';
import {bichos,reacoes} from './vida.js';
const C=PC.COR,_m=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3();
export const JOGADOR=['#FFC51F','#2F9BFF','#FF5FA8','#35C46B'];
export class Kit{
 constructor(rend,{cam:[p,l,fov=42],...op}){PC.detalhe(op.detalhe??1);this.P=new Palco(rend,{sol:[.45,.78,.42],lua:[.12,.12,-1],foco:new THREE.Vector3(),alcance:11,semente:7,...op});const P=this.P;/* reflexo de personagem só onde ele fica rente à água (reflexoGente) */P.semGente=!op.reflexoGente;this.U=P.U;this.r=P.r;this.cena=P.cena;this.nv=P.nv;this.K=P.K;
  for(const k of['S','T','D','simb','simbW','F','FE','V','J'])this[k]=new Monte();this.obj=[];this.passos=[];this.tocas=[];
  const c=this.camera=new THREE.PerspectiveCamera(fov,16/9,.3,170);c.position.set(...p);c.lookAt(...l);c.layers.enable(1);c.updateMatrixWorld()}
 get mat(){return this._mat||=this.P.guarda(MT.matCenario(this.U))}
 get duplo(){return this._dup||=this.P.guarda(MT.matCenario(this.U,{dupla:true}))}
 get limpo(){return this._lim||=this.P.guarda(MT.matCenario(this.U,{limpo:true}))}
 get simbolos(){return this._ts||=this.P.guarda(TX.texSimbolos())}
 get mSimb(){return this._ms||=this.P.guarda(MT.matSimbolo(this.U,this.simbolos))}
 ilha(x,z,a,b,h=.42,n=0){PC.ilha(this.T,this.r,x,z,a,b,h);this.obj.push([x,z,a*.98,b*.98]);for(let k=0;k<n;k++){const g=k/n*6.28+this.r()*.6;PC.samambaia(this.F,this.r,x+Math.cos(g)*a*.82,.12,z+Math.sin(g)*b*.8,this.r.e(.6,1.1),{tom:this.r()*.4,n:8})}}
 arvore(x,z,raio,o={}){const r=this.r;PC.tronco(this.T,r,{x,z,raio,raizes:r()<.5?6:5,abre:2.6,alt:17,seg:30,nv:10,inc:[r.e(-.02,.02),0],...o});this.obj.push([x,z,raio*1.9]);this.tocas.push([x,z,raio]);if(o.copa)PC.moita(this.F,r,x,15.5,z,4.4,2.6,4.4,{n:10,tam:5.6,tom:.3});if(o.nu)return;for(let k=0;k<3;k++){const a=r()*6.28;PC.samambaia(this.F,r,x+Math.cos(a)*raio*2.1,.1,z+Math.sin(a)*raio*2.1,r.e(.8,1.3),{n:8})}{const a=r.e(.5,2.6),y=r.e(1.4,3.6),q=r.e(.28,.46);for(let k=0;k<3;k++){const b=a+k*.42-.4,e=q*(1.15-k*.25);PC.orelha(this.D,x+Math.cos(b)*raio*.92,y+k*.52,z+Math.sin(b)*raio*.92,e)}}}
 moitas(l,o={}){for(const[x,z,w,h,y]of l)PC.moita(this.F,this.r,x,(y??0)+h*.5,z,w,h,1.4,{n:Math.round(5+w*2.4),tam:2,tom:.35,...o})}
 copas(l){for(const[x,y,z,w,h]of l)PC.moita(this.F,this.r,x,y,z,w,h,1.5,{n:13,tam:2.7,tom:.3})}
 regias(l){for(const[x,z,q,f]of l){PC.regia(this.V,this.D,this.r,x,z,q,!!f);this.obj.push([x,z,q*.96])}}
 // moldura escura de primeiro plano, presa a cantos do quadro da câmera inicial: canto em -1..1, dist em metros
 moldura(l){const c=this.camera,t=Math.tan(c.fov*Math.PI/360),v=new THREE.Vector3();for(const[u,w,d,tipo,e]of l){v.set(u*t*c.aspect*d,w*t*d,-d).applyMatrix4(c.matrixWorld);const y=v.y-this.nv;
   if(tipo==='folha')PC.folhaLarga(this.FE,this.r,v.x,y,v.z,e,{n:8,escuro:.72});else if(tipo==='fronde')PC.samambaia(this.FE,this.r,v.x,y,v.z,e,{escuro:.68,n:9});else if(tipo==='copa')PC.moita(this.FE,this.r,v.x,y,v.z,e*1.6,e*.5,e*.5,{n:18,tam:e*.62,escuro:.86});else if(tipo==='cortina')PC.cortina(this.FE,this.r,v.x,y,v.z,e,e*1.3,0,{escuro:.8});else if(tipo==='flor'){PC.folhaLarga(this.FE,this.r,v.x,y,v.z,e*.9,{n:5,escuro:.6});PC.bromelia(this.J,this.r,v.x,y+e*.35,v.z,e,[.3,0],{escuro:.25})}}}
 // anel de mata em volta: não planta no setor da câmera nem perto do centro
 mata({cx=0,cz=0,rx=13,rz=11,n=11,raio=[.85,1.25],abre=.85,moitas=12,esp=6}){const r=this.r,cp=this.camera.position,ac=Math.atan2(cp.z-cz,cp.x-cx);for(let i=0;i<n;i++){const a=i/n*6.2832+r.e(-.16,.16);const da=Math.abs(Math.atan2(Math.sin(a-ac),Math.cos(a-ac)));if(da<abre)continue;const k=1+r()*(i&1?.45:.12);this.arvore(cx+Math.cos(a)*rx*k,cz+Math.sin(a)*rz*k,r.e(...raio))}
  for(let i=0;i<moitas;i++){const a=i/moitas*6.2832+r.e(-.2,.2),da=Math.abs(Math.atan2(Math.sin(a-ac),Math.cos(a-ac)));if(da<abre+.1)continue;const k=1.22+r()*.5;this.moitas([[cx+Math.cos(a)*(rx+esp*.4)*k,cz+Math.sin(a)*(rz+esp*.4)*k,r.e(2.4,3.6),r.e(1.2,2.2)]])}}
 // peça única que se mexe
 movel(monte,{mat,traco=.02,sombra=true,camada=0,nome='',pai}={}){const g=this.P.guarda(monte.geo(!!traco)),m=new THREE.Mesh(g,mat||this.duplo);m.castShadow=sombra;m.receiveShadow=true;m.layers.set(camada);m.name=nome;if(traco){const t=new THREE.Mesh(g,this.mTr(traco));t.layers.set(1);m.add(t)}(pai||this.cena).add(m);return m}
 mTr(e){const k='_tr'+Math.round(e*1000);return this[k]||=this.P.guarda(MT.matTraco(this.U,e))}
 // muitas cópias; poe() escreve a matriz, cor() tinge
 varios(monte,n,{mat,traco=.02,sombra=true,camada=0,nome='',cor=false}={}){const g=this.P.guarda(monte.geo(!!traco)),m=new THREE.InstancedMesh(g,mat||this.duplo,n);m.frustumCulled=false;m.castShadow=sombra;m.receiveShadow=true;m.layers.set(camada);m.name=nome;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.cena.add(m);const esconde=_m.makeScale(0,0,0).clone();for(let i=0;i<n;i++)m.setMatrixAt(i,esconde);/* a cor existe sempre: no r149 o mesmo material não troca de programa entre instâncias com e sem cor */{const w=new THREE.Color(1,1,1);for(let i=0;i<n;i++)m.setColorAt(i,w)}
  if(traco){const t=new THREE.InstancedMesh(g,this.mTr(traco),n);t.instanceMatrix=m.instanceMatrix;t.frustumCulled=false;t.layers.set(1);this.cena.add(t);m.userData.t=t}
  m.poe=(i,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),_s.set(sx,sy,sz));m.setMatrixAt(i,_m);m.instanceMatrix.needsUpdate=true};m.some=i=>{m.setMatrixAt(i,esconde);m.instanceMatrix.needsUpdate=true};
  const co=new THREE.Color();m.tinge=(i,a,b,c)=>{co.r=a;co.g=b;co.b=c;m.setColorAt(i,co);m.instanceColor.needsUpdate=true};m.quantos=k=>{m.count=k;if(m.userData.t)m.userData.t.count=k};return m}
 // quadros com desenho por código. modo 'chao' (deitado) ou 'frente' (vira para a câmera). f: vec2 p em -1..1, vec4 a, float t -> escreve vec4 cor
 sinal(n,f,{modo='chao',ordem=3,soma=false,nome='sinal',fundo=false}={}){const g=this.P.guarda(new THREE.InstancedBufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=[['lugar',4],['medida',3],['a',4]].map(([k,s])=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b});g.instanceCount=0;
  const m=this.P.guarda(new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!fundo,side:THREE.DoubleSide,blending:soma?THREE.AdditiveBlending:THREE.NormalBlending,polygonOffset:modo==='chao',polygonOffsetFactor:-3,polygonOffsetUnits:-3,extensions:{derivatives:true},uniforms:{t:this.U.t,pincel:this.U.pincel},
   vertexShader:`attribute vec4 lugar,a;attribute vec3 medida;varying vec2 vQ;varying vec4 vA;varying vec3 vW;varying vec2 vM;void main(){vQ=position.xy;vA=a;vM=medida.xy;float s=sin(lugar.w),c=cos(lugar.w);vec2 q=mat2(c,s,-s,c)*(position.xy*medida.xy);${modo==='chao'?'vec4 w=vec4(lugar.x+q.x,lugar.y,lugar.z-q.y,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;':'vec4 v=viewMatrix*vec4(lugar.xyz,1.);vW=lugar.xyz;v.xy+=q;v.z+=medida.z;gl_Position=projectionMatrix*v;'}}`,
   fragmentShader:`varying vec2 vQ;varying vec4 vA;varying vec3 vW;varying vec2 vM;uniform float t;uniform sampler2D pincel;float fx(float x,float m){float w=fwidth(x)*1.1+1e-5;return smoothstep(m-w,m+w,x);}float ent(float x,float a,float b){return fx(x,a)*(1.-fx(x,b));}void main(){vec2 p=vQ;vec4 a=vA,cor=vec4(0.);${f}
 if(cor.a<.004)discard;gl_FragColor=cor;
 #include <encodings_fragment>
 }`}));const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.layers.set(1);o.renderOrder=ordem;o.name=nome;this.cena.add(o);
  let k=0;return{malha:o,ini(){k=0},poe(x,y,z,w,h,a=0,b=0,c=0,d=0,rot=0,perto=0){if(k>=n)return;A[0].setXYZW(k,x,y,z,rot);A[1].setXYZ(k,w,h,perto);A[2].setXYZW(k,a,b,c,d);k++},fim(){g.instanceCount=k;o.visible=k>0;A.forEach(b=>b.needsUpdate=true)}}}
 // espirros de água: joga(x,z,força). Anima sozinho.
 espirros(n=6){const s=this.sinal(n,`float d=length(p),i=a.x,f=1.-i;float q=ent(d,i*.86,i*.86+.13*f)+ent(d,i*.55,i*.55+.07*f)*.7;cor=vec4(a.yzw,q*f);`,{nome:'espirro'}),
   g=this.sinal(n*12,`float d=length(p*vec2(1.25-p.y*.35,1.));cor=vec4(a.yzw,(1.-fx(d,.9))*(1.-smoothstep(.7,1.,a.x)));`,{modo:'frente',ordem:4,nome:'gotas'}),L=[],c=hex(this.K.agua[3],.85),y=this.nv+.04;
  this.passos.push(dt=>{s.ini();g.ini();for(let k=L.length-1;k>=0;k--){const e=L[k];e.i+=dt/.7;if(e.i>=1){L.splice(k,1);continue}s.poe(e.x,y,e.z,e.f*1.5,e.f*1.5,e.i,...c);for(let j=0;j<12;j++){const a=j/12*6.283+e.x,v=.55+(j*37%10)/14,i=e.i;g.poe(e.x+Math.cos(a)*e.f*i*v*1.3,y+e.f*(3.2*v*i-3.6*i*i),e.z+Math.sin(a)*e.f*i*v*1.3,.06*e.f*(1-i*.5),.13*e.f*(1-i*.5),i,...c)}}s.fim();g.fim()});return{joga(x,z,f=1){if(L.length<n)L.push({x,z,f,i:0})}}}
 solidos(L,cel){const B=new Map();L.forEach((M,q)=>{if(!M.i.length)return;for(const m of cel?M.parte(cel,true):[Object.assign(M,{ch:'0'})]){let b=B.get(m.ch);if(!b)B.set(m.ch,b=[]);b[q]=m}});for(const b of B.values()){const A=new Monte();let nS=0;b.forEach((m,q)=>{if(!m)return;const o=A.q;for(const k of['p','n','c','u','a'])for(const v of m[k])A[k].push(v);for(const i of m.i)A.i.push(i+o);if(q===0)nS=A.i.length});const M=this.P.malha(A,this.duplo,{liso:nS>0,sombra:true,nome:'solidos'});if(nS){const g=this.P.guarda(new THREE.BufferGeometry());for(const k of['position','color','nLiso'])g.setAttribute(k,M.geometry.attributes[k]);const ix=M.geometry.index.array;g.setIndex(new THREE.BufferAttribute(ix.slice(0,nS),1));g.boundingSphere=M.geometry.boundingSphere;const t=new THREE.Mesh(g,this.P.mT||=this.P.guarda(MT.matTraco(this.U)));t.layers.set(1);t.name='solidos_traco';t.position.copy(M.position);t.matrixAutoUpdate=false;t.updateMatrix();this.cena.add(t);if(cel){const s=g.boundingSphere;(this.longe||=[]).push([t,s.center.x,s.center.z,s.radius])}}}}
 malhasPor(monte,cel,mat,o,traco){for(const m of cel?monte.parte(cel):[monte])if(m.i.length){const q=this.P.malha(m,mat,o);if(traco){const t=this.P.traco(q);if(cel&&t){const s=q.geometry.boundingSphere;(this.longe||=[]).push([t,s.center.x,s.center.z,s.radius])}}}}
 fecha({centro=[0,0,-1],caminho=null,agua=[0,0],veus=[],raios=[],vaga=40,area=[0,-1,12,9],folhas=26,cel=0,semAgua=false,vida={}}={}){const P=this.P,U=this.U,mF=this.F.i.length||this.FE.i.length||this.V.i.length?P.guarda(MT.matCenario(U,{mapa:P.folhas,recorte:true,vento:.12,dupla:true,aro:.5})):null;
  /* pedra, tronco e miudeza numa malha só por bloco; o traço usa os mesmos vértices e só os triângulos da pedra */this.solidos([this.S,this.T,this.D,this.J],cel);
 /* vitória-régia usa o quinto quadro da mesma folha de texturas */{const F=this.F,E=this.V,o=F.q;for(const k of['p','n','c','a'])for(const v of E[k])F[k].push(v);for(let i=0;i<E.u.length;i+=2)F.u.push(2/3+E.u[i]/3,.5+E.u[i+1]*.5);for(const i of E.i)F.i.push(i+o)}
  /* a moldura mora com a folhagem quando a cena é uma peça só */if(this.FE.i.length){const F=this.F,E=this.FE,o=F.q;for(const k of['p','n','c','u','a'])for(const v of E[k])F[k].push(v);for(const i of E.i)F.i.push(i+o)}
  if(this.F.i.length)this.malhasPor(this.F,0,mF,{camada:1,nome:'folhagem'});
  {const A=this.simbW,E=this.simb,o=A.q;for(let i=0;i<E.p.length;i++)A.p.push(E.p[i]-(i%3===1?P.nv:0));for(const k of['n','c','u','a'])A[k].push(...E[k]);for(const i of E.i)A.i.push(i+o);if(A.i.length)P.malha(A,this.mSimb,{camada:1,ordem:2,nome:'simbolos'})}
  P.fundo(new THREE.Vector3(...centro));if(!semAgua)P.agua(this.obj,caminho,...agua);P.veus(veus.map(v=>[v[0],v[1]+this.nv,...v.slice(2)]),raios);if(vaga)P.ar(vaga,...area,folhas);
  this.vida=reacoes(P);if(vida&&!semAgua)bichos(P,this.obj,{cx:area[0],cz:area[1],rx:area[2],rz:area[3],tocas:this.tocas,...vida});
  PC.detalhe(1);this.S=this.T=this.D=this.F=this.FE=this.V=this.simb=this.simbW=this.J=null}
 api(extra,passo){const K=this,P=this.P,a=Object.assign(Object.defineProperties({},Object.getOwnPropertyDescriptors(extra)),{cena:P.cena,camera:this.camera,luzes:{lua:P.sol,ceu:P.ceu},atualiza(dt,t,estado){K.U.t.value=t;/* em cena grande, o traço das pedras e troncos só existe perto da câmera; longe a névoa o apaga */if(K.longe){const c=K.camera.position,lim=K.camera.position.y>18?-99:9.5;for(const[m,x,z,q]of K.longe)m.visible=Math.hypot(x-c.x,z-c.z)-q*.7<lim}K.vida?.passo(dt,t,estado);passo?.(dt,t,estado||{});for(const f of K.passos)f(dt,t)},larga(){P.larga()}});a.atualiza(0,0);P.assa();return a}
 // a sombra acompanha a câmera, em passos, para não tremer
 segueSol(p){const l=this.P.sol,x=Math.round(p.x*2)/2,z=Math.round(p.z*2)/2;l.target.position.set(x,0,z);l.position.copy(this.U.solDir.value).multiplyScalar(26).add(l.target.position)}
 // espirra onde um jogador atravessa a água (estado.ps: x, y, z)
 quedas(esp){const d=new Map();return ps=>{for(const p of ps||[]){const a=d.get(p.id)??0;if(a>this.nv-.2&&p.y<=this.nv-.2)esp.joga(p.x,p.z,1.5);d.set(p.id,p.y)}}}
 // brasas acesas: até 3 luzes quentes na conta do cenário
 fogos(l,raio=4.4,forca=1.5,cor='#FF7A2A'){const v=l.map(([x,y,z],i)=>this.P.luz(i,[x,y,z],raio,cor,forca)),b=v.map(q=>q.clone());this.passos.push((dt,t)=>v.forEach((q,i)=>q.copy(b[i]).multiplyScalar(.9+.07*Math.sin(t*9+i*2)+.05*Math.sin(t*14.3+i))))}
}
