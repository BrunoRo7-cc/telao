import * as THREE from 'three';
const QUAD=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));return g};
const VS='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
// Brilho, correção de cor e vinheta. A cena é desenhada num alvo de 8 bits sRGB com teto de pixels, e só a última passada roda no tamanho da tela.
// alta: MSAA 4x, até 2,3 Mpx, brilho em 3 níveis a partir de 1/4 | media: 2x, 1,5 Mpx, 2 níveis | baixa: sem MSAA nem brilho, 0,9 Mpx
export function posProcesso(rend){
 const NIV={alta:{msaa:4,niveis:3,teto:2.3e6},media:{msaa:2,niveis:2,teto:1.5e6},baixa:{msaa:0,niveis:0,teto:.9e6}};
 let q='alta',W=0,H=0,ES=1,alvo=null,desce=[],sobe=[];const cena=new THREE.Scene(),cam=new THREE.Camera(),tri=new THREE.Mesh(QUAD());tri.frustumCulled=false;cena.add(tri);
 const M=(fs,u,x={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...x});
 const limiar=M(`varying vec2 vU;uniform sampler2D a;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;vec3 c=min(texture2D(a,vU+o*p).rgb,vec3(3.));float m=max(c.r,max(c.g,c.b));s+=c*smoothstep(.80,1.,m)*(.12+.88*smoothstep(.0,.5,m-min(c.r,min(c.g,c.b))));}gl_FragColor=vec4(s*.25,1.);}`,{a:{value:null},p:{value:new THREE.Vector2()}});
 const baixo=M(`varying vec2 vU;uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,vU).rgb*4.;c+=texture2D(a,vU+p).rgb+texture2D(a,vU-p).rgb+texture2D(a,vU+vec2(p.x,-p.y)).rgb+texture2D(a,vU+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/8.,1.);}`,{a:{value:null},p:{value:new THREE.Vector2()}});
 const cima=M(`varying vec2 vU;uniform sampler2D a,b;uniform vec2 p;void main(){vec3 c=texture2D(a,vU+vec2(p.x,p.y*2.)).rgb+texture2D(a,vU+vec2(-p.x*2.,p.y)).rgb+texture2D(a,vU+vec2(-p.x,-p.y*2.)).rgb+texture2D(a,vU+vec2(p.x*2.,-p.y)).rgb;gl_FragColor=vec4(c*.25*1.1+texture2D(b,vU).rgb,1.);}`,{a:{value:null},b:{value:null},p:{value:new THREE.Vector2()}});
 const fim=M(`varying vec2 vU;uniform sampler2D a,b;uniform float k,vin,nit;uniform vec3 gs,gl;uniform vec2 asp,px;
 vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
 void main(){vec3 c=texture2D(a,vU).rgb;
 // quando a cena sai menor que a tela, devolve o corte do traço
 if(nit>0.){vec3 v=texture2D(a,vU+px).rgb+texture2D(a,vU-px).rgb+texture2D(a,vU+vec2(px.x,-px.y)).rgb+texture2D(a,vU+vec2(-px.x,px.y)).rgb;c=clamp(c+(c-v*.25)*nit,0.,1.);}
 c+=texture2D(b,vU).rgb*k;
 vec3 x=max(c-.62,0.);c=min(c,.62)+x/(1.+x/.42);
 c=srgb(c);float l=dot(c,vec3(.3,.59,.11));
 c=mix(vec3(l),c,1.17);c=mix(c,c*c*(3.-2.*c),.16);
 c+=mix(gs,gl,smoothstep(.05,.8,l));
 vec2 v=(vU-.5)*asp;float d=dot(v,v);c=mix(c,c*vec3(.42,.56,.68),smoothstep(.17,.62,d)*vin);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},k:{value:.30},vin:{value:.34},nit:{value:0},px:{value:new THREE.Vector2()},gs:{value:new THREE.Vector3(0,.014,.024)},gl:{value:new THREE.Vector3(.018,.010,-.012)},asp:{value:new THREE.Vector2(1,1)}});
 const preto=new THREE.DataTexture(new Uint8Array(4),1,1);preto.needsUpdate=true;
 const solta=()=>{alvo?.dispose();desce.forEach(r=>r.dispose());sobe.forEach(r=>r.dispose());alvo=null;desce=[];sobe=[]};
 const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:THREE.HalfFloatType,depthBuffer:false,...o});
 const medida=()=>{const n=NIV[q],k=Math.min(1,Math.sqrt(n.teto/(W*H)))*ES;return[Math.round(W*k),Math.round(H*k)]};
 function monta(){solta();if(!W)return;const n=NIV[q],[w,h]=medida();alvo=RT(w,h,q==='baixa'?{type:THREE.UnsignedByteType,encoding:THREE.sRGBEncoding,depthBuffer:true,samples:0}:{type:THREE.HalfFloatType,depthBuffer:true,samples:n.msaa});for(let i=0;i<n.niveis;i++){const e=.25/2**i;desce.push(RT(w*e,h*e));if(i<n.niveis-1)sobe.push(RT(w*e,h*e))}}
 // muda só o tamanho dos alvos: nenhum material é recriado
 function ajusta(){if(!alvo)return monta();const[w,h]=medida(),s=(r,e)=>r.setSize(Math.max(1,w*e|0),Math.max(1,h*e|0));s(alvo,1);desce.forEach((r,i)=>s(r,.25/2**i));sobe.forEach((r,i)=>s(r,.25/2**i))}
 const passa=(m,para)=>{tri.material=m;rend.setRenderTarget(para);rend.render(cena,cam)};
 const api={get estado(){return q},
  // resolução interna em uso, em pixels
  get interna(){return alvo?[alvo.width,alvo.height]:[0,0]},
  // escala(v): fração da resolução interna, de 0,6 a 1, em passos de 0,05. Sem argumento, devolve a atual. Pode ser chamada a cada quadro.
  escala(v){if(v===undefined)return ES;v=Math.round(Math.min(1,Math.max(.6,+v||1))*20)/20;if(v!==ES){ES=v;ajusta()}return ES},
  tamanho(w,h){const p=rend.getPixelRatio();w=Math.round(w*p);h=Math.round(h*p);if(w!==W||h!==H||!alvo){W=w;H=h;ajusta()}},
  qualidade(v){if(NIV[v]&&v!==q){q=v;monta()}},
  render(c,camera){if(!alvo){const s=rend.getSize(new THREE.Vector2());api.tamanho(s.x,s.y)}const ant=rend.getRenderTarget(),ar=rend.info.autoReset,ac=rend.autoClear;rend.info.autoReset=false;rend.info.reset();rend.autoClear=true;c.userData.qualidade=q;
   // no quadro em que o reflexo é refeito com a câmera andando, a sombra do quadro anterior serve
   const sm=rend.shadowMap,a0=sm.autoUpdate;if(c.userData.antes?.(rend,camera))sm.autoUpdate=false;rend.setRenderTarget(alvo);rend.render(c,camera);sm.autoUpdate=a0;const n=NIV[q].niveis;const sa=rend.shadowMap.autoUpdate;rend.shadowMap.autoUpdate=false;let b=preto;
   if(n){limiar.uniforms.a.value=alvo.texture;limiar.uniforms.p.value.set(1/alvo.width,1/alvo.height);passa(limiar,desce[0]);for(let i=1;i<n;i++){baixo.uniforms.a.value=desce[i-1].texture;baixo.uniforms.p.value.set(.5/desce[i].width,.5/desce[i].height);passa(baixo,desce[i])}
    let a=desce[n-1];for(let i=n-2;i>=0;i--){cima.uniforms.a.value=a.texture;cima.uniforms.b.value=desce[i].texture;cima.uniforms.p.value.set(.6/a.width,.6/a.height);passa(cima,sobe[i]);a=sobe[i]}b=a.texture}
   const f=fim.uniforms;f.a.value=alvo.texture;f.nit.value=alvo.width<W*.98?.45:0;f.px.value.set(.75/alvo.width,.75/alvo.height);const gr=c.userData.grau;if(gr){f.gs.value.set(...gr.s);f.gl.value.set(...gr.l)}f.b.value=b;f.asp.value.set(Math.min(1.25,W/H*.72),1);passa(fim,ant);rend.shadowMap.autoUpdate=sa;rend.autoClear=ac;rend.info.autoReset=ar},
  larga(){solta();tri.geometry.dispose();[limiar,baixo,cima,fim].forEach(m=>m.dispose());preto.dispose()}};
 return api}
