import * as THREE from 'three';
// cor em linear, igual com ou sem ColorManagement
const lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
export const hex=(h,k=1)=>{const n=parseInt(h.slice(1),16);return[lin((n>>16&255)/255)*k,lin((n>>8&255)/255)*k,lin((n&255)/255)*k]};
export const v3=(h,k)=>new THREE.Vector3(...hex(h,k));
export const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export const esc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const suave=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)};
export function sorteio(s){const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.e=(a,b)=>a+f()*(b-a);f.i=n=>f()*n|0;return f}
// ruído de valor 3D pequeno, para deformar pedra e casca
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function ruido(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);const l=(a,b,t)=>a+(b-a)*t,
 f=k=>l(l(h3(X,Y,Z+k),h3(X+1,Y,Z+k),x),l(h3(X,Y+1,Z+k),h3(X+1,Y+1,Z+k),x),y);return l(f(0),f(1),z)}

// Monte: junta malhas numa só (posição, normal, cor, uv, aux = [casca, emissão])
export class Monte{
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.a=[];this.i=[]}
 get q(){return this.p.length/3}
 v(p,n,c,u=0,w=0,casca=0,em=0){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2]);this.u.push(u,w);this.a.push(casca,em);return this.q-1}
 tri(a,b,c){this.i.push(a,b,c)}
 // grade: f(i,j) devolve {p,c,u,casca,em}; fecha=true liga a última coluna na primeira sem costura visível
 grade(nx,ny,f,{fecha=false,inv=false}={}){const b=this.q,W=nx+1,P=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const o=f(i,j);P.push(o.p);this.v(o.p,[0,0,0],o.c,o.u?.[0]??i/nx,o.u?.[1]??j/ny,o.casca||0,o.em||0)}
  const N=P.map(()=>[0,0,0]);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*W+i,q=[a,a+1,a+W+1,a+W];for(const t of[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){const[x,y,z]=inv?[t[0],t[2],t[1]]:t,A=P[x],B=P[y],C=P[z];
   const e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],g=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];
   if(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]<1e-14)continue;this.tri(b+x,b+y,b+z);for(const k of[x,y,z]){N[k][0]+=n[0];N[k][1]+=n[1];N[k][2]+=n[2]}}}
  if(fecha)for(let j=0;j<=ny;j++){const a=N[j*W],c=N[j*W+nx];for(let k=0;k<3;k++)a[k]=c[k]=a[k]+c[k]}
  for(let k=0;k<N.length;k++){const n=N[k],l=Math.hypot(...n)||1,o=(b+k)*3;this.n[o]=n[0]/l;this.n[o+1]=n[1]/l;this.n[o+2]=n[2]/l}
  return b}
 // bloco chanfrado: faces na cor c, quinas na cor q (a quina clara é o "traço de pincel" da pedra)
 bloco(m,sx,sy,sz,c,q,{ch:ch0=.06,treme=0,rnd=()=>.5,em=0,afina=1}={}){const h=[sx/2,sy/2,sz/2],ch=Math.min(ch0*1.9,Math.min(...h)*.62),V=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m),
   can={};for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])can[x+','+y+','+z]=[(rnd()-.5)*treme,(rnd()-.5)*treme,(rnd()-.5)*treme];
  const pt=(s,ax)=>{const d=can[s.join()],o=[0,1,2].map(k=>s[k]*(h[k]-(k===ax?0:ch))+d[k]);const af=o[1]>0?afina:1;o[0]*=af;o[2]*=af;V.set(...o).applyMatrix4(m);return[V.x,V.y,V.z]};
  const nrm=N=>{V.set(...N).applyMatrix3(nm).normalize();return[V.x,V.y,V.z]};const face=(P,N,cor,NV)=>{const nn=NV&&NV.map(nrm);V.set(...N).applyMatrix3(nm).normalize();const n=[V.x,V.y,V.z],e=new THREE.Vector3(P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]),g=new THREE.Vector3(P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]);
   const vira=e.cross(g).dot(V)<0,b=P.map((p,i)=>this.v(p,nn?nn[i]:n,cor,0,0,0,em));for(let k=1;k<b.length-1;k++)vira?this.tri(b[0],b[k+1],b[k]):this.tri(b[0],b[k],b[k+1])};
  for(let a=0;a<3;a++)for(const s of[-1,1]){const u=(a+1)%3,w=(a+2)%3,P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{const t=[0,0,0];t[a]=s;t[u]=x;t[w]=y;return pt(t,a)}),N=[0,0,0];N[a]=s;face(P,N,c)}
  for(let a=0;a<3;a++){const u=(a+1)%3,w=(a+2)%3;for(const s of[-1,1])for(const t of[-1,1]){const A=[0,0,0],B=[0,0,0];A[a]=-1;B[a]=1;A[u]=B[u]=s;A[w]=B[w]=t;const N=[0,0,0];N[u]=s;N[w]=t;const Nu=[0,0,0],Nw=[0,0,0];Nu[u]=s;Nw[w]=t;face([pt(A,u),pt(B,u),pt(B,w),pt(A,w)],N,q,[Nu,Nu,Nw,Nw])}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])face([pt([x,y,z],0),pt([x,y,z],1),pt([x,y,z],2)],[x,y,z],q,[[x,0,0],[0,y,0],[0,0,z]])}
 // cartão com textura: 4 cantos, normal dada
 cartao(P,n,c,[u0,v0,u1,v1],casca=0,em=0,c2=c){const N=Array.isArray(n[0])?n:[n,n,n,n],a=this.v(P[0],N[0],c,u0,v0,casca,em),b=this.v(P[1],N[1],c,u1,v0,casca,em),d=this.v(P[2],N[2],c2,u1,v1,casca,em),e=this.v(P[3],N[3],c2,u0,v1,casca,em);this.tri(a,b,d);this.tri(a,d,e)}
 // tubo ao longo de uma lista de pontos
 tubo(pts,r,c,lados=6,o={}){const P=pts.map(p=>new THREE.Vector3(...p)),M=P.length-1,T=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),R=typeof r==='function'?r:()=>r,C=typeof c==='function'?c:()=>c;
  const ref=new THREE.Vector3(.31,.2,.93);return this.grade(lados,M,(i,j)=>{T.subVectors(P[Math.min(M,j+1)],P[Math.max(0,j-1)]).normalize();A.crossVectors(T,ref).normalize();B.crossVectors(T,A);const g=i/lados*6.28318,rr=R(j/M),x=Math.cos(g)*rr,y=Math.sin(g)*rr;return{p:[P[j].x+A.x*x+B.x*y,P[j].y+A.y*x+B.y*y,P[j].z+A.z*x+B.z*y],c:C(j/M,g),u:[i/lados*.6,j*.12],casca:1,em:o.em||0}},{fecha:true})}
 // separa em blocos de terreno (lado em metros), para a câmera só desenhar o que vê
 parte(lado){const B=new Map();for(let k=0;k<this.i.length;k+=3){const a=this.i[k]*3,b=this.i[k+1]*3,c=this.i[k+2]*3,x=Math.floor((this.p[a]+this.p[b]+this.p[c])/3/lado),z=Math.floor((this.p[a+2]+this.p[b+2]+this.p[c+2])/3/lado),q=x+'_'+z;let o=B.get(q);if(!o)B.set(q,o={m:new Monte(),v:new Map()});for(let j=0;j<3;j++){const i=this.i[k+j];let n=o.v.get(i);if(n===undefined){n=o.m.v(this.p.slice(i*3,i*3+3),this.n.slice(i*3,i*3+3),this.c.slice(i*3,i*3+3),this.u[i*2],this.u[i*2+1],this.a[i*2],this.a[i*2+1]);o.v.set(i,n)}o.m.i.push(n)}}return[...B].map(([k,o])=>(o.m.ch=k,o.m))}
 geo(liso=false){const g=new THREE.BufferGeometry(),F=(a,k)=>new THREE.Float32BufferAttribute(a,k);g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('color',F(this.c,3));g.setAttribute('uv',F(this.u,2));g.setAttribute('aux',F(this.a,2));
  if(liso){const H=new Map(),k=i=>Math.round(this.p[i*3]*400)+'_'+Math.round(this.p[i*3+1]*400)+'_'+Math.round(this.p[i*3+2]*400),q=this.q,K=new Array(q);for(let i=0;i<q;i++){const s=K[i]=k(i);let e=H.get(s);if(!e)H.set(s,e=[0,0,0]);for(let j=0;j<3;j++)e[j]+=this.n[i*3+j]}
   const S=new Float32Array(q*3);for(let i=0;i<q;i++){const e=H.get(K[i]),l=Math.hypot(...e)||1;for(let j=0;j<3;j++)S[i*3+j]=e[j]/l}g.setAttribute('nLiso',new THREE.BufferAttribute(S,3))}
  g.setIndex(this.q>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));g.computeBoundingSphere();return g}
}
export const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s));

// superfície de um campo de distância (surface nets), para o amuleto
export function esculpe(m,f,cor,R,n=44,at=M4()){const N=n+1,g=new Float32Array(N*N*N),P=k=>-R+2*R*k/n,id=(x,y,z)=>x+N*(y+N*z);for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++)g[id(x,y,z)]=f(P(x),P(y),P(z));
 const V=new Map(),e=.004,t=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(at),cel=(x,y,z)=>{const k=id(x,y,z);if(V.has(k))return V.get(k);let sx=0,sy=0,sz=0,c=0;const q=[];for(let i=0;i<8;i++)q.push(g[id(x+(i&1),y+(i>>1&1),z+(i>>2))]);
  for(const[a,b]of[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]])if(q[a]<0!==q[b]<0){const s=q[a]/(q[a]-q[b]),l=(k)=>(a>>k&1)+((b>>k&1)-(a>>k&1))*s;sx+=l(0);sy+=l(1);sz+=l(2);c++}
  const p=[P(x+sx/c),P(y+sy/c),P(z+sz/c)],N3=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)];
  const C=cor(p);t.set(...N3).applyMatrix3(nm).normalize();const nn=[t.x,t.y,t.z];t.set(...p).applyMatrix4(at);const o=m.v([t.x,t.y,t.z],nn,C,0,0,0,C[3]||0);V.set(k,o);return o};
 for(let z=1;z<n;z++)for(let y=1;y<n;y++)for(let x=1;x<n;x++){const a=g[id(x,y,z)]<0;for(let ax=0;ax<3;ax++){const d=[0,0,0];d[ax]=1;if(x+d[0]>=N||y+d[1]>=N||z+d[2]>=N)continue;const b=g[id(x+d[0],y+d[1],z+d[2])]<0;if(a===b)continue;const u=(ax+1)%3,w=(ax+2)%3,C=(i,j)=>{const k=[x,y,z];k[u]-=i;k[w]-=j;return cel(...k)},q=[C(1,1),C(0,1),C(0,0),C(1,0)];
  if(a){m.tri(q[0],q[1],q[2]);m.tri(q[0],q[2],q[3])}else{m.tri(q[0],q[2],q[1]);m.tri(q[0],q[3],q[2])}}}}
