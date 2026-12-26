// Traçado da mata completa: 41 casas do grafo de fd/core.js (28 na volta, 7 + 6 nos atalhos), em posições nossas.
export const TIPO={azul:'ganha',verm:'perde',item:'item',sorte:'sorte',azar:'azar',desafio:'desafio',evento:'evento',mosca:'mosca'};
const VOLTA='azul azul item azul verm sorte azul azul evento azul verm azul desafio azul azul item azul verm azul mosca azul azul evento azul sorte verm azul azar'.split(' ');
const cr=(P,fecha)=>{const n=P.length,o=[];const g=i=>fecha?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];for(let i=0;i<(fecha?n:n-1);i++)for(let k=0;k<40;k++){const t=k/40,[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}o.push(fecha?o[0]:P[n-1]);return o};
const reparte=(L,n)=>{const s=[0];for(let i=1;i<L.length;i++)s.push(s[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const T=s.at(-1),o=[];for(let k=0;k<n;k++){const d=T*k/n;let i=1;while(s[i]<d)i++;const f=(d-s[i-1])/(s[i]-s[i-1]||1);o.push([L[i-1][0]+(L[i][0]-L[i-1][0])*f,L[i-1][1]+(L[i][1]-L[i-1][1])*f])}return o};
const CONTORNO=[[1,14.5],[-6,16],[-12.5,13],[-19.5,14.5],[-24.5,9.5],[-19.5,4],[-23.5,-2.5],[-22,-10],[-15,-11.5],[-9.5,-16],[-1.5,-12.6],[6,-16.2],[13,-13],[20.5,-14.5],[24.5,-8],[19.5,-2],[24,4.5],[19.5,11.5],[12,11.2],[7,15.6]];
export function grafo(){const v=reparte(cr(CONTORNO,true),28),c=v.map(([x,z],i)=>({t:VOLTA[i],x,z,y:.5,px:[(i+1)%28]}));
 for(let i=11;i<=15;i++)c[i].y=.5+[.6,1.2,1.5,1.2,.6][i-11];
 const ponte=(de,ate,ts,meio,alt)=>{const P=reparte(cr([[c[de].x,c[de].z],...meio,[c[ate].x,c[ate].z]],false),ts.length+1);let ant=de;ts.forEach((t,k)=>{const id=c.length,u=(k+1)/(ts.length+1);c.push({t,x:P[k+1][0],z:P[k+1][1],y:.5+(c[de].y-.5)*(1-u)+(c[ate].y-.5)*u+alt(u),px:[]});c[ant].px.push(id);ant=id});c[ant].px=[ate]};
 ponte(4,17,'azul item sorte mosca azul desafio azul'.split(' '),[[-13,5],[-6,-1.5],[2,-3.4],[8,-7.6]],u=>Math.sin(u*Math.PI)*2.1);
 ponte(19,27,'azul verm evento azul azar item'.split(' '),[[18.2,-8.4],[13.6,-2.4],[9.4,2.8],[4.6,5.2],[2.4,9.4]],()=>0);
 for(const q of c){q.x=+(q.x*.9).toFixed(2);q.z=+(q.z*.9).toFixed(2)}
 return{c,velas:[6,13,21,25,29,33,37],conv:[8,14,23,34,39],lojas:[2,16,36],cestos:[9,24]}}
