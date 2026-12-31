// Pós-processamento: cena HDR com MSAA, oclusão por profundidade, brilho, foco leve só ao fundo, contorno, escuro do túnel, correção de cor.
import * as THREE from 'three';
const VS = 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const NIV = {
  alta: { msaa: 4, bloom: 5, ao: 12, foco: 1, teto: 3.7e6 },
  media: { msaa: 2, bloom: 4, ao: 7, foco: 0, teto: 2.1e6 },
  baixa: { msaa: 0, bloom: 2, ao: 0, foco: 0, teto: 1.1e6 },
};
const PROF = `uniform sampler2D z;uniform vec2 nf;float dist(vec2 u){float d=texture2D(z,u).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}`;
export function posProcesso(rend) {
  let q = 'alta', W = 0, H = 0, ES = 1, alvo = null, desce = [], sobe = [], ao1 = null, ao2 = null, f1 = null, f2 = null;
  const cena = new THREE.Scene(), cam = new THREE.Camera(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const tri = new THREE.Mesh(g); tri.frustumCulled = false; cena.add(tri);
  const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false }), V2 = (a = 0, b = 0) => new THREE.Vector2(a, b);
  const NF = V2(), TAN = V2();
  // oclusão: espiral de amostras no hemisfério, normal refeita da profundidade
  const mAO = n => M(`varying vec2 vU;${PROF}uniform vec2 tg,px;uniform float raio;
vec3 pos(vec2 u){float d=dist(u);return vec3((u*2.-1.)*tg*d,-d);}
void main(){vec2 vC=(floor(vU/px)+.5)*px;vec3 p=pos(vC);if(-p.z>70.){gl_FragColor=vec4(1.);return;}
vec3 r=pos(vC+vec2(px.x,0.))-p,l=p-pos(vC-vec2(px.x,0.)),t=pos(vC+vec2(0.,px.y))-p,b=p-pos(vC-vec2(0.,px.y));
vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b;vec3 n=normalize(cross(dx,dy));
float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
for(int i=0;i<${n};i++){float k=(float(i)+.5)/float(${n});float an=a+float(i)*2.39996;float R=raio*mix(.12,1.,k*k*.7+k*.3);vec2 o=vec2(cos(an),sin(an))*R/(tg*-p.z)*.5;vec3 v=pos((floor((vC+o)/px)+.5)*px)-p;float d2=dot(v,v);s+=max(0.,dot(v,n)-.012-.0006*-p.z)/(d2+.012)*max(0.,1.-d2/(raio*raio*2.2))*.42;}
float o=max(0.,1.-s*3.1/float(${n}));gl_FragColor=vec4(o,clamp(-p.z/90.,0.,1.),0.,1.);}`, { z: null, nf: NF, tg: TAN, px: V2(), raio: .42 });
  const mAOs = { alta: mAO(12), media: mAO(7) };
  const borra = M(`varying vec2 vU;uniform sampler2D a;uniform vec2 p;void main(){vec2 c=texture2D(a,vU).xy;float s=c.x,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 t=texture2D(a,vU+p*float(i)).xy;float k=exp(-float(i*i)*.12)*max(0.,1.-abs(t.y-c.y)*260.);s+=t.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`, { a: null, p: V2() });
  const limiar = M(`varying vec2 vU;uniform sampler2D a;uniform vec2 p;uniform float lm;void main(){vec3 s=vec3(0.);float t=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;vec3 c=min(texture2D(a,vU+o*p).rgb,vec3(14.));float m=max(c.r,max(c.g,c.b));float w=1./(1.+m*.35);s+=c*smoothstep(lm,lm*2.2,m)*w;t+=w;}gl_FragColor=vec4(s/t,1.);}`, { a: null, p: V2(), lm: 1.2 });
  const baixo = M(`varying vec2 vU;uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,vU).rgb*4.;c+=texture2D(a,vU+p).rgb+texture2D(a,vU-p).rgb+texture2D(a,vU+vec2(p.x,-p.y)).rgb+texture2D(a,vU+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/8.,1.);}`, { a: null, p: V2() });
  const cima = M(`varying vec2 vU;uniform sampler2D a,b;uniform vec2 p;void main(){vec3 c=texture2D(a,vU+vec2(p.x,p.y)).rgb+texture2D(a,vU+vec2(-p.x,p.y)).rgb+texture2D(a,vU-p).rgb+texture2D(a,vU+vec2(p.x,-p.y)).rgb;c=c*.17+(texture2D(a,vU+vec2(p.x*1.6,0.)).rgb+texture2D(a,vU-vec2(p.x*1.6,0.)).rgb+texture2D(a,vU+vec2(0.,p.y*1.6)).rgb+texture2D(a,vU-vec2(0.,p.y*1.6)).rgb)*.08;gl_FragColor=vec4(c*.92+texture2D(b,vU).rgb,1.);}`, { a: null, b: null, p: V2() });
  // foco: círculo de confusão pela distância, em meia resolução
  const pre = M(`varying vec2 vU;uniform sampler2D a;${PROF}uniform vec3 fo;void main(){float d=dist(vU);float c=clamp((d-fo.x-fo.y)/max(d,.1)*fo.z,0.,1.);gl_FragColor=vec4(min(texture2D(a,vU).rgb,vec3(7.)),c);}`, { a: null, z: null, nf: NF, fo: new THREE.Vector3(30, 5, 0) });
  const disco = M(`varying vec2 vU;uniform sampler2D a;uniform vec2 p;void main(){vec4 c=texture2D(a,vU);vec3 s=c.rgb;float w=1.,mx=c.a;float R=c.a;for(int i=0;i<4;i++){float t=float(i)*1.5708;R=max(R,texture2D(a,vU+vec2(cos(t),sin(t))*p*5.).a*.8);}if(R<.02){gl_FragColor=c;return;}
for(int i=0;i<22;i++){float k=sqrt((float(i)+.5)/22.),t=float(i)*2.39996;vec4 v=texture2D(a,vU+vec2(cos(t),sin(t))*k*p*9.*R);float e=smoothstep(k*R-.12,k*R+.12,v.a)+.02;s+=v.rgb*e;w+=e;mx=max(mx,v.a*step(k*R,v.a));}gl_FragColor=vec4(s/w,max(c.a,mx*.85));}`, { a: null, p: V2() });
  const fim = M(`varying vec2 vU;${PROF}uniform float tra;uniform sampler2D a,b,o,f;uniform float k,vin,nit,ex,kao,kf,clar,aa,sat,con,esc,susto;uniform vec3 gs,gl,corS;uniform vec2 asp,px;uniform mat4 ivp;uniform vec4 pe[6];
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
vec3 tom(vec3 v){v*=ex;const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=A*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(B*v,0.,1.);}
float lz(vec3 c){float l=dot(c,vec3(.3,.59,.11));return l/(1.+l);}
void main(){vec3 c=texture2D(a,vU).rgb;
if(aa>0.){vec2 q=px*1.25;float A=lz(texture2D(a,vU+vec2(-q.x,q.y)*.5).rgb),B=lz(texture2D(a,vU+q*.5).rgb),C=lz(texture2D(a,vU-q*.5).rgb),D=lz(texture2D(a,vU+vec2(q.x,-q.y)*.5).rgb),L=lz(c),mn=min(L,min(min(A,B),min(C,D))),mx=max(L,max(max(A,B),max(C,D)));vec2 r=vec2(C+D-A-B,A+C-B-D);r=clamp(r/(min(abs(r.x),abs(r.y))+max((A+B+C+D)*.03,.008)),-6.,6.)*q;vec3 u=.5*(texture2D(a,vU-r/6.).rgb+texture2D(a,vU+r/6.).rgb),v=u*.5+.25*(texture2D(a,vU-r*.5).rgb+texture2D(a,vU+r*.5).rgb);float l=lz(v);c=mix(c,l<mn||l>mx?u:v,smoothstep(.05,.22,mx-mn)*.75);}
if(nit>0.){vec3 v=texture2D(a,vU+px).rgb+texture2D(a,vU-px).rgb+texture2D(a,vU+vec2(px.x,-px.y)).rgb+texture2D(a,vU+vec2(-px.x,px.y)).rgb;vec3 e=c-v*.25;c=max(c+clamp(e*nit,-.25*c-.02,.25*c+.02),0.);}
if(kao>0.){float w=mix(1.,texture2D(o,vU).x,kao);c*=mix(vec3(w),pow(vec3(w),vec3(.86,1.10,.78)),.8);}
if(tra>0.){float d=dist(vU),l1=dist(vU-vec2(px.x*1.3,0.)),r1=dist(vU+vec2(px.x*1.3,0.)),t1=dist(vU+vec2(0.,px.y*1.3)),b1=dist(vU-vec2(0.,px.y*1.3));float e=max(l1+r1-2.*d,t1+b1-2.*d);float g=smoothstep(.09,.34,e)*tra*(1.-smoothstep(34.,48.,d));c*=mix(vec3(1.),vec3(.27,.15,.20),g);}
if(esc>0.){vec4 w=ivp*vec4(vU*2.-1.,texture2D(z,vU).x*2.-1.,1.);w.xyz/=w.w;float lu=0.;for(int i=0;i<6;i++){if(pe[i].w<=0.)continue;vec3 q=w.xyz-pe[i].xyz;q.y*=.55;lu+=pe[i].w*exp(-dot(q,q)*.30);}lu=min(lu,1.15);float m=max(c.r,max(c.g,c.b));float br=smoothstep(1.3,3.,m);c*=mix(vec3(1.),mix(vec3(.10,.12,.22),vec3(1.25,.98,.66),lu),esc*(1.-br*.7));}
if(kf>0.){vec4 d=texture2D(f,vU);c=mix(c,d.rgb,smoothstep(.04,.3,d.a));}
c+=texture2D(b,vU).rgb*k;
c=srgb(tom(c));float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,1.2*sat),0.);c=mix(c,c*c*(3.-2.*c),.12*con);c+=mix(gs,gl,smoothstep(.04,.8,l))*(1.-abs(l*2.-1.)*.4);
vec2 v=(vU-.5)*asp;c*=1.-smoothstep(.16,.95,dot(v,v)*1.6)*vin;c+=clar;c=mix(c,corS,susto*smoothstep(.10,.62,dot(v,v)));
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);}`,
    { z: null, nf: NF, tra: .6, a: null, b: null, o: null, f: null, k: .10, vin: .5, nit: 0, ex: 1, kao: 0, kf: 0, clar: 0, aa: 0, sat: 1, con: 1, esc: 0, susto: 0, corS: new THREE.Vector3(.75, .06, .02), ivp: new THREE.Matrix4(), pe: Array.from({ length: 6 }, () => new THREE.Vector4()), gs: new THREE.Vector3(), gl: new THREE.Vector3(), asp: V2(1, 1), px: V2() });
  const preto = new THREE.DataTexture(new Uint8Array(4), 1, 1); preto.needsUpdate = true;
  const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const solta = () => { alvo?.depthTexture?.dispose(); for (const r of [alvo, ao1, ao2, f1, f2, ...desce, ...sobe]) r?.dispose(); alvo = ao1 = ao2 = f1 = f2 = null; desce = []; sobe = [] };
  const medida = () => { const n = NIV[q], k = Math.min(1, Math.sqrt(n.teto / (W * H))) * ES; return [Math.max(2, Math.round(W * k)), Math.max(2, Math.round(H * k))] };
  function monta() {
    solta(); if (!W) return; const n = NIV[q], [w, h] = medida(), dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.format = THREE.DepthFormat; alvo = RT(w, h, { depthBuffer: true, samples: n.msaa, depthTexture: dt });
    if (n.ao) { ao1 = RT(w / 2, h / 2); ao2 = RT(w / 2, h / 2) } if (n.foco) { f1 = RT(w / 2, h / 2); f2 = RT(w / 2, h / 2) }
    for (let i = 0; i < n.bloom; i++) { const e = .25 / 2 ** i; desce.push(RT(w * e, h * e)); if (i < n.bloom - 1) sobe.push(RT(w * e, h * e)) }
  }
  function ajusta() { if (!alvo) return monta(); const [w, h] = medida(), s = (r, e) => r?.setSize(Math.max(1, w * e | 0), Math.max(1, h * e | 0)); s(alvo, 1); s(ao1, .5); s(ao2, .5); s(f1, .5); s(f2, .5); desce.forEach((r, i) => s(r, .25 / 2 ** i)); sobe.forEach((r, i) => s(r, .25 / 2 ** i)) }
  const passa = (m, para) => { tri.material = m; rend.setRenderTarget(para); rend.render(cena, cam) };
  const api = {
    grau: fim.uniforms, foco: pre.uniforms.fo.value, limiar: limiar.uniforms.lm, get q() { return q }, get interna() { return alvo ? [alvo.width, alvo.height] : [0, 0] }, get niveis() { return NIV[q] },
    escala(v) { if (v === undefined) return ES; v = Math.round(lim(v, .55, 1) * 20) / 20; if (v !== ES) { ES = v; ajusta() } return ES },
    tamanho(w, h) { w = Math.round(w); h = Math.round(h); if (w !== W || h !== H || !alvo) { W = w; H = h; ajusta() } },
    qualidade(v) { if (NIV[v] && v !== q) { q = v; monta() } },
    // todas as passadas numa cena, para o forno compilar antes
    lote() { const s = new THREE.Scene(); for (const m of [mAOs.alta, mAOs.media, borra, limiar, baixo, cima, pre, disco, fim]) s.add(new THREE.Mesh(g, m)); return [s, cam] },
    render(c, camera, saida = null) {
      const n = NIV[q]; rend.setRenderTarget(alvo); rend.clear(); rend.render(c, camera); const am = rend.shadowMap.autoUpdate, an = rend.shadowMap.needsUpdate; rend.shadowMap.autoUpdate = false; rend.shadowMap.needsUpdate = false;
      NF.set(camera.near, camera.far); const pi = camera.projectionMatrixInverse.elements; TAN.set(pi[0], pi[5]); const w = alvo.width, h = alvo.height, F = fim.uniforms;
      if (n.ao) { const m = mAOs[q].uniforms; m.z.value = alvo.depthTexture; m.px.value.set(1 / w, 1 / h); passa(mAOs[q], ao1); borra.uniforms.a.value = ao1.texture; borra.uniforms.p.value.set(2 / w, 0); passa(borra, ao2); borra.uniforms.a.value = ao2.texture; borra.uniforms.p.value.set(0, 2 / h); passa(borra, ao1); F.o.value = ao1.texture; F.kao.value = .92 } else { F.o.value = preto; F.kao.value = 0 }
      if (n.foco && api.foco.z > 0) { const u = pre.uniforms; u.a.value = alvo.texture; u.z.value = alvo.depthTexture; passa(pre, f1); disco.uniforms.a.value = f1.texture; disco.uniforms.p.value.set(1.6 / h * (h / w), 1.6 / h); passa(disco, f2); F.f.value = f2.texture; F.kf.value = 1 } else { F.f.value = preto; F.kf.value = 0 }
      limiar.uniforms.a.value = alvo.texture; limiar.uniforms.p.value.set(1 / w, 1 / h); passa(limiar, desce[0]); for (let i = 1; i < n.bloom; i++) { baixo.uniforms.a.value = desce[i - 1].texture; baixo.uniforms.p.value.set(.5 / desce[i].width, .5 / desce[i].height); passa(baixo, desce[i]) }
      let a = desce[n.bloom - 1]; for (let i = n.bloom - 2; i >= 0; i--) { cima.uniforms.a.value = a.texture; cima.uniforms.b.value = desce[i].texture; cima.uniforms.p.value.set(.9 / a.width, .9 / a.height); passa(cima, sobe[i]); a = sobe[i] }
      F.z.value = alvo.depthTexture; F.ivp.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); F.aa.value = n.msaa ? 0 : 1; F.a.value = alvo.texture; F.b.value = a.texture; F.nit.value = n.msaa ? w < W * .98 ? .55 : .22 : .4; F.px.value.set(.8 / w, .8 / h); F.asp.value.set(Math.min(1.3, W / H * .7), 1); passa(fim, saida); rend.setRenderTarget(null); rend.shadowMap.autoUpdate = am; rend.shadowMap.needsUpdate = an && false;
    },
    larga() { solta(); g.dispose(); preto.dispose();[mAOs.alta, mAOs.media, borra, limiar, baixo, cima, pre, disco, fim].forEach(m => m.dispose()) },
  };
  const lim = (x, a, b) => x < a ? a : x > b ? b : x;
  return api;
}
