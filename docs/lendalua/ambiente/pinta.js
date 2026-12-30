// Leva um desenho feito em canvas para a placa de vídeo como bytes prontos, já com os tamanhos menores.
// Em alguns computadores a textura mandada direto do canvas chegava vazia, e as placas do Metro Quadrado ficavam pretas.
// Aqui a placa não lê o canvas nem calcula tamanho nenhum: recebe só números, do mesmo jeito em qualquer computador.
import * as THREE from 'three';
const LIN=new Float32Array(256),SRG=new Uint8Array(4097);
for(let i=0;i<256;i++){const c=i/255;LIN[i]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
for(let i=0;i<4097;i++){const c=i/4096;SRG[i]=Math.round(255*(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055))}
/* canvas que mora na memória comum, para a leitura não passar pela placa */
export const folha=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
function menor(m,srgb){
  const W=m.width,H=m.height,w=Math.max(1,W>>1),h=Math.max(1,H>>1),a=m.data,o=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++){const y0=Math.min(H-1,y*2)*W,y1=Math.min(H-1,y*2+1)*W;for(let x=0;x<w;x++){const x0=Math.min(W-1,x*2),x1=Math.min(W-1,x*2+1),p=(y0+x0)*4,q=(y0+x1)*4,r=(y1+x0)*4,s=(y1+x1)*4,d=(y*w+x)*4;
    if(srgb)for(let k=0;k<3;k++)o[d+k]=SRG[(LIN[a[p+k]]+LIN[a[q+k]]+LIN[a[r+k]]+LIN[a[s+k]])*1024+.5|0];else for(let k=0;k<3;k++)o[d+k]=a[p+k]+a[q+k]+a[r+k]+a[s+k]+2>>2;
    o[d+3]=a[p+3]+a[q+3]+a[r+3]+a[s+3]+2>>2}}
  return{data:o,width:w,height:h}}
function niveis(c,{srgb,vira,premult,mip}){
  const W=c.width,H=c.height,a=new Uint8Array(c.getContext('2d').getImageData(0,0,W,H).data.buffer);
  if(premult)for(let i=0;i<a.length;i+=4){const k=a[i+3];if(k<255){a[i]=a[i]*k/255+.5|0;a[i+1]=a[i+1]*k/255+.5|0;a[i+2]=a[i+2]*k/255+.5|0}}
  if(vira){const L=W*4,b=new Uint8Array(L);for(let y=0;y<H>>1;y++){const i=y*L,o=(H-1-y)*L;b.set(a.subarray(i,i+L));a.copyWithin(i,o,o+L);a.set(b,o)}}
  const l=[{data:a,width:W,height:H}];if(mip)while(l[l.length-1].width>1||l[l.length-1].height>1)l.push(menor(l[l.length-1],srgb));return l}
/* mesma cara da CanvasTexture, com a virada e o alfa já aplicados nos bytes. refaz(): o canvas mudou */
export function pintada(c,{srgb=true,aniso=4,mip=true,vira=true,premult=false}={}){
  const t=new THREE.DataTexture(null,c.width,c.height),o={srgb,vira,premult,mip};
  t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;t.anisotropy=aniso;t.magFilter=THREE.LinearFilter;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.generateMipmaps=false;t.flipY=false;t.premultiplyAlpha=false;
  t.refaz=()=>{const l=niveis(c,o);t.image=l[0];t.mipmaps=mip?l:[];t.needsUpdate=true};t.refaz();return t}
