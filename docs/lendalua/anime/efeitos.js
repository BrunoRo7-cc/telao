// Efeitos desenhados por nós direto no shader: cada carimbo é uma forma que cresce, rasga e some sem trocar de quadro.
// Todos os carimbos saem num desenho instanciado e todas as fitas em outro. O voo das partículas é conta fechada na placa de vídeo:
// depois de nascer, uma partícula não custa nada ao processador e não depende do passo de tempo.
import * as THREE from 'three';
import { cor } from './material.js';
const MAX = 320, SEG = 384, POEIRA = 0, ESTOURO = 1, ANEL = 2, FAISCA = 3, BRILHO = 4, GOTA = 5, FOLHA = 6, COROA = 7, CLARAO = 8, PEDRINHA = 9;
const SAIDA = /* glsl */`
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>`;

export function efeitos(cena) {
  let sem = 991; const R = (a = 0, b = 1) => a + (b - a) * ((sem = (sem * 16807) % 2147483647) / 2147483647);
  const uT = { value: 0 }, quad = new THREE.PlaneGeometry(2, 2), cores = new Map(), k = h => typeof h === 'string' ? cores.get(h) || (cores.set(h, cor(h)), cores.get(h)) : h && h.isColor ? h : cor(h);
  const mistura = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation };

  // ---- carimbos ----
  const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.instanceCount = 0;
  const at = (geo, n, t, max) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * t), t); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); return a; };
  const aP = at(g, 'aP', 4, MAX), aV = at(g, 'aV', 4, MAX), aT = at(g, 'aT', 4, MAX), aG = at(g, 'aG', 4, MAX), aF = at(g, 'aF', 4, MAX), aC = at(g, 'aC', 3, MAX), aS = at(g, 'aS', 3, MAX), todos = [aP, aV, aT, aG, aF, aC, aS];
  const mat = new THREE.ShaderMaterial({
    ...mistura, uniforms: { uT },
    vertexShader: /* glsl */`
      // aP: posição, tamanho. aV: velocidade, freio do ar. aT: nasce, vida, gravidade, crescimento. aG: giro, giro/s, semente, luz. aF: forma, modo (0 de frente, 1 deitado, 2 esticado no voo, 3 em pé no chão), esticão, vento
      attribute vec4 aP,aV,aT,aG,aF; attribute vec3 aC,aS; uniform float uT; varying vec2 vQ; varying vec4 vI; varying vec3 vC,vS; varying float vL;
      void main(){ float t=uT-aT.x, f=t/aT.y; vQ=position.xy; vC=aC; vS=aS; vI=vec4(aF.x,f,aG.z,fract(aG.z*7.31)); vL=aG.w;
        if(f<0.||f>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
        float kd=max(aV.w,.02), e=(1.-exp(-kd*t))/kd; vec3 q=vec3(0.,-aT.z/kd,0.), p=aP.xyz+q*t+(aV.xyz-q)*e, v=q+(aV.xyz-q)*exp(-kd*t);
        p.x+=sin(t*3.+aG.z*40.)*aF.w*t; p.z+=cos(t*2.6+aG.z*31.)*aF.w*t;
        float a=1.-f, s=aP.w*(1.+aT.w*(1.-a*a*a)); int fo=int(aF.x+.5); if(fo==4) s*=pow(sin(min(1.,f*.92+.08)*3.14159),.6); else if(fo==3||fo==5||fo==9) s*=1.-f*f*f*.85; else if(fo==6) s*=min(1.,(1.-f)*4.);
        float gi=aG.x+aG.y*t, c=cos(gi), d=sin(gi); vec2 l=mat2(c,d,-d,c)*position.xy*s; vec4 m;
        if(aF.y>2.5){ m=viewMatrix*vec4(p,1.); m.xy+=vec2(position.x*s,0.); m.xyz+=(viewMatrix*vec4(0.,1.,0.,0.)).xyz*(position.y+1.)*s; }
        else if(aF.y>1.5){ m=viewMatrix*vec4(p,1.); vec3 w=(viewMatrix*vec4(v,0.)).xyz; float n=length(w.xy); vec2 u=n>1e-4?w.xy/n:vec2(1.,0.); m.xy+=u*position.x*s*(1.+n*aF.z)+vec2(-u.y,u.x)*position.y*s; }
        else if(aF.y>.5) m=viewMatrix*vec4(p+vec3(l.x,0.,l.y),1.);
        else { m=viewMatrix*vec4(p,1.); if(fo==6) l.y*=.35+.65*abs(sin(t*6.+aG.z*20.)); m.xy+=l; }
        gl_Position=projectionMatrix*m; }`,
    fragmentShader: /* glsl */`
      varying vec2 vQ; varying vec4 vI; varying vec3 vC,vS; varying float vL;
      float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      // dente em volta do círculo, com altura própria para cada ponta
      float pontas(float a,float n,float s){float u=a*n,i=floor(u),x=fract(u);float A=h1(mod(i,n)+s),B=h1(mod(i+1.,n)+s);float m=abs(x-.5)*2.;return mix(.30,mix(A,B,step(.5,x))*.55+.75,m*m);}
      void main(){ int fo=int(vI.x+.5); float f=vI.y,se=vI.z*50.,r=length(vQ),a=atan(vQ.y,vQ.x)*.159155+.5,w=fwidth(r)*1.2+.002,al=0.,tom=1.; vec3 c=vC;
        if(fo==0){ // poeira: novelo de bolas, claro em cima, que rasga por dentro até virar vírgulas
          vec2 q=vQ*1.12; float d=9.,lu=0.; for(int i=0;i<6;i++){ float n=float(i),b=n*1.0472+se; vec2 o=vec2(cos(b),sin(b)*.72)*(.30+.22*h1(n+se)); float ra=.30+.16*h1(n*3.+se); float e=length(q-o)-ra; if(e<d){d=e;} }
          d=min(d,length(q)-.36); d+=(ru(vQ*4.+se)-.5)*.10; float furo=smoothstep(.12,.98,f), n=ru(vQ*2.6+vec2(se,-f*1.4))*.65+ru(vQ*6.+se)*.35;
          al=smoothstep(w,-w,d)*smoothstep(furo-.04,furo+.04,n+.10+.45*smoothstep(0.,-.35,d)*(1.-f)); al*=1.-smoothstep(.75,1.,f);
          tom=smoothstep(-.10,.0,vQ.y*.55+vQ.x*-.22-d*.9-.16+.08*ru(vQ*5.+se)); c=mix(vS,vC,.25+.75*tom); }
        else if(fo==1){ // estouro: estrela de pontas desiguais que abre um vazio no meio
          float p=pontas(a,13.,se)*(.62+.38*(1.-pow(1.-f,4.))), b=pontas(fract(a+.03),11.,se+9.)*1.10*smoothstep(.16,.92,f); al=smoothstep(w,-w,r-p)*smoothstep(-w,w,r-b); al*=1.-smoothstep(.82,1.,f);
          float q=(r-b)/max(.02,p-b); c=mix(vec3(1.),mix(vC,vS,smoothstep(.62,.66,q)),smoothstep(.34,.38,q+f*.35)); }
        else if(fo==2){ // anel: pincelada em volta, que afina e falha
          float e=mix(.20,.012,sqrt(f)), x=ru(vec2(a*26.,se))*.6+ru(vec2(a*90.,se))*.4, y=abs(r-.86+.03*(x-.5)); float wr=fwidth(r)*1.2; al=smoothstep(wr,-wr,y-e*(.45+.55*x))*smoothstep(f-.12,f+.06,x+.22*(1.-f)); c=mix(vC,vec3(1.),.45*step(r,.86)); }
        else if(fo==3){ float y=abs(vQ.y)/max(.001,(1.-pow(abs(vQ.x*.92-.08),1.6))*.34); al=smoothstep(1.,.86,y)*step(abs(vQ.x),.99); c=mix(vC,vS,smoothstep(.45,.75,y+max(0.,-vQ.x)*.6)); }
        else if(fo==4){ // cintilo: quatro pontas côncavas, com um véu de luz
          vec2 q=abs(vQ); q.x*=1.35; float e=pow(pow(q.x+1e-4,.5)+pow(q.y+1e-4,.5),2.); float w4=fwidth(e)+.01; al=smoothstep(.96+w4,.96-w4,e); c=mix(vec3(1.),vS,smoothstep(.30,.80,e)); float v=pow(max(0.,1.-r*1.25),2.2)*.55; c=mix(vS,c,al); al=max(al,v); }
        else if(fo==5){ // gota com brilho
          float x=vQ.x, l=x>.35?sqrt(max(0.,.36-(x-.35)*(x-.35)))*1.0:.6*pow(clamp((x+.98)/1.33,0.,1.),1.7); float y=abs(vQ.y)/max(l,.001); al=smoothstep(1.,.88,y)*step(-.98,x)*step(x,.95); c=mix(vC,vS,smoothstep(.55,.72,y)*.7); c=mix(c,vec3(1.),smoothstep(.16,.11,length((vQ-vec2(.42,.16))*vec2(1.,1.5)))); }
        else if(fo==6){ float l=.42*(1.-vQ.x*vQ.x)*(1.+.25*vQ.x), y=abs(vQ.y); al=smoothstep(l+.03,l-.02,y)*step(abs(vQ.x),.99); c=mix(vS,vC,step(0.,vQ.y)*.6+.4); c=mix(c,vS*.75,smoothstep(.05,.02,y)*step(vQ.x,.7)); }
        else if(fo==7){ // coroa d'água: lâmina com dedos que sobem e caem
          float x=vQ.x*(1.25-.32*(vQ.y+1.)*.5), n=x*2.3+se, i=floor(n), z=fract(n)-.5; float alt=sin(3.14159*min(1.,f*1.05+.05))*(.55+.75*h1(i+se))*(1.-x*x*.45); float base=sin(3.14159*min(1.,f+.05))*.62*(1.-x*x*.6);
          float az=abs(z)*2., dedo=alt*(pow(1.-az,1.5)*.75+smoothstep(.34,.0,az)*.45)*1.5+base*.55, y=vQ.y+1., top=max(base,dedo); al=smoothstep(.03,-.03,y-top)*step(abs(x),.96)*(1.-smoothstep(.78,1.,f)); c=mix(vS,vC,smoothstep(.10,.75,y/max(top,.01))); c=mix(c,vec3(1.),smoothstep(.80,.88,y/max(top,.01))); }
        else if(fo==8){ al=pow(max(0.,1.-r),1.6)*(1.-f)*(1.-f); }
        else { float p=.55+.35*pontas(a,6.,se); al=smoothstep(w,-w,r-p); c=mix(vS,vC,step(0.,vQ.y+vQ.x*.4)); }
        if(al<.01) discard;
${SAIDA}
        gl_FragColor=vec4(gl_FragColor.rgb*al,al*(1.-vL)); }`,
  });
  const malha = new THREE.Mesh(g, mat); malha.frustumCulled = false; malha.renderOrder = 10; malha.visible = false; malha.name = 'efeitos'; cena.add(malha);
  const morre = new Float32Array(MAX); let vez = 0, cheio = 0, fim = -1, sujo = false;
  const O = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, arr: 0, atraso: 0, vida: .4, g: 0, cresce: 0, giro: 0, vg: 0, luz: 0, modo: 0, est: 0, vento: 0 }, P0 = { ...O };
  // `O` é um rascunho só, reaproveitado: preencha e chame nasce(forma, tamanho, cor, sombra)
  const zera = p => { Object.assign(O, P0); O.x = p.x; O.y = p.y; O.z = p.z; return O; };
  const nasce = (forma, tam, A, S) => {
    const i = vez; vez = (vez + 1) % MAX; cheio = Math.max(cheio, i + 1); const t0 = uT.value + O.atraso; morre[i] = t0 + O.vida; if (morre[i] > fim) fim = morre[i];
    aP.setXYZW(i, O.x, O.y, O.z, tam); aV.setXYZW(i, O.vx, O.vy, O.vz, O.arr); aT.setXYZW(i, t0, O.vida, O.g, O.cresce); aG.setXYZW(i, O.giro, O.vg, R(), O.luz); aF.setXYZW(i, forma, O.modo, O.est, O.vento); aC.setXYZ(i, A.r, A.g, A.b); aS.setXYZ(i, S.r, S.g, S.b); sujo = true;
  };
  const sombras = new Map(), ROXO = k('#8a6fb0'), sombraDe = x => { const h = x.getHex(); return sombras.get(h) || (sombras.set(h, x.clone().multiply(ROXO)), sombras.get(h)); };

  // ---- fitas: um anel de pedaços, cada pedaço com as duas pontas e a hora em que nasceram ----
  const gf = new THREE.InstancedBufferGeometry(); gf.index = quad.index; gf.setAttribute('position', quad.attributes.position); gf.instanceCount = 0;
  const fA0 = at(gf, 'a0', 4, SEG), fA1 = at(gf, 'a1', 4, SEG), fB0 = at(gf, 'b0', 4, SEG), fB1 = at(gf, 'b1', 4, SEG), fC = at(gf, 'fc', 4, SEG), daFita = [fA0, fA1, fB0, fB1, fC];
  const matFita = new THREE.ShaderMaterial({
    ...mistura, uniforms: { uT },
    vertexShader: /* glsl */`
      attribute vec4 a0,a1,b0,b1,fc; uniform float uT; varying vec2 vU; varying vec3 vC;
      void main(){ float x=position.x*.5+.5, y=position.y*.5+.5; vec4 a=mix(a0,a1,x), b=mix(b0,b1,x); float f=clamp((uT-a.w)/fc.w,0.,1.); vU=vec2(f,y); vC=fc.rgb; vec3 m=(a.xyz+b.xyz)*.5; float l=pow(1.-f,.55)*smoothstep(-.02,.10,f);
        vec3 p=mix(a.xyz,b.xyz,y); if(b0.w<.5) p=mix(m,p,l); else p=mix(b.xyz,p,mix(1.,l,.7)); gl_Position=f>=1.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: /* glsl */`
      varying vec2 vU; varying vec3 vC; float h1(float n){return fract(sin(n*91.7)*4375.5);}
      void main(){ float f=vU.x,y=vU.y,u=y*8.,i=floor(u),e=mix(h1(i),h1(i+1.),smoothstep(.2,.8,fract(u))); float al=smoothstep(f-.05,f+.05,(.30+.70*e)*(1.-f*.15))*smoothstep(0.,.10,y)*smoothstep(1.,.90,y); if(al<.01) discard;
        vec3 c=mix(vC,vec3(1.),smoothstep(.26*(1.-f),.10*(1.-f),abs(y-.60))*(1.-f)); c=mix(c,vC*vC,smoothstep(.45,1.,f)*.6);
${SAIDA}
        al*=.88*(1.-f*f); gl_FragColor=vec4(gl_FragColor.rgb*al,al*.6); }`,
  });
  const malhaF = new THREE.Mesh(gf, matFita); malhaF.frustumCulled = false; malhaF.renderOrder = 9; malhaF.visible = false; malhaF.name = 'rastros'; cena.add(malhaF);
  const fitas = [], livres = []; let vezF = 0, cheioF = 0, fimF = -1; const v = new THREE.Vector3(), w = new THREE.Vector3();
  const lado = (f, j, d) => { const h = f.h, i = j * 7; v.set(h[i] - h[d * 7], h[i + 1] - h[d * 7 + 1], h[i + 2] - h[d * 7 + 2]); w.set(-v.z * .3, Math.hypot(v.x, v.z), v.x * .3); if (w.lengthSq() < 1e-8) w.set(0, 1, 0); w.normalize().multiplyScalar(f.largura); };
  const poe = (at, i, x, y, z, t) => { const a = at.array, j = i * 4; a[j] = x; a[j + 1] = y; a[j + 2] = z; a[j + 3] = t; };
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function pedaco(f, x0, x1, vaga) { // desenha a curva entre os pontos do meio do histórico, de x0 a x1 (0..1)
    const h = f.h, i = vaga < 0 ? vezF : vaga; if (vaga < 0) { vezF = (vezF + 1) % SEG; cheioF = Math.max(cheioF, i + 1); }
    for (let e = 0; e < 2; e++) { const x = e ? x1 : x0, A = e ? fA1 : fA0, B = e ? fB1 : fB0, q = n => cr(h[21 + n], h[14 + n], h[7 + n], h[n], x), t = h[20] + (h[13] - h[20]) * x;
      if (f.ate) { poe(A, i, q(0), q(1), q(2), t); poe(B, i, q(3), q(4), q(5), 1); } else { const X = q(0), Y = q(1), Z = q(2); lado(f, 1, 2); poe(A, i, X + w.x, Y + w.y, Z + w.z, t); poe(B, i, X - w.x, Y - w.y, Z - w.z, 0); } }
    fC.setXYZW(i, f.cor.r, f.cor.g, f.cor.b, f.vida); fimF = Math.max(fimF, uT.value + f.vida); return i;
  }
  function grava(f) { // histórico: 4 pontos de [a xyz, b xyz, hora], o mais novo primeiro
    const h = f.h; f.obj.getWorldPosition(v); if (f.ate) f.ate.getWorldPosition(w); else w.copy(v);
    if (f.n && (v.x - h[0]) ** 2 + (v.y - h[1]) ** 2 + (v.z - h[2]) ** 2 < 1e-5 && (w.x - h[3]) ** 2 + (w.y - h[4]) ** 2 + (w.z - h[5]) ** 2 < 1e-5) { h[6] = uT.value; return false; }
    if (f.n && v.distanceToSquared(w.set(h[0], h[1], h[2])) > 4) f.n = 0; if (f.ate) f.ate.getWorldPosition(w); else w.copy(v); // sumiu e apareceu longe: a fita recomeça
    h.copyWithin(7, 0, 21); h[0] = v.x; h[1] = v.y; h[2] = v.z; h[3] = w.x; h[4] = w.y; h[5] = w.z; h[6] = uT.value; if (!f.n) for (let i = 7; i < 28; i++) h[i] = h[i - 7]; f.n++; return true;
  }

  // ---- linhas de velocidade: tela inteira, sem depender da câmera ----
  const uV = { v: { value: 0 }, q: { value: 0 }, cc: { value: k('#EAFBFF') }, asp: { value: 1.7 }, ce: { value: new THREE.Vector2(0, .05) } }, porta = new THREE.Vector4();
  const linhas = new THREE.Mesh(quad, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: uV, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 p; uniform float v,q,asp; uniform vec3 cc; uniform vec2 ce; float h(float n){return fract(sin(n*127.1)*43758.5);}
      void main(){ vec2 d=(p-ce)*vec2(asp,1.); float r=length(d)/1.9, a=atan(d.y,d.x)*.15915+.5, al=0.;
        for(int i=0;i<2;i++){ float n=i==0?74.:131.; float u=a*n, id=floor(u), s=h(id+float(i)*200.), cic=q*(1.6+s*1.4)+s*9., vi=fract(cic), s2=h(id+floor(cic)*7.3+float(i)*50.); // cada risco nasce, corre para fora e some
          float ini=.98-.60*v*s2-.25*(vi-.5), larg=.42*smoothstep(ini,1.25,r)*(.4+.6*s2)*sin(3.14159*vi); al=max(al,step(.55-.22*v,s2)*step(ini,r)*smoothstep(larg+.03,larg-.02,abs(fract(u)-.5))); }
        al*=v*.75; if(al<.01) discard; gl_FragColor=vec4(cc,al);
        #include <encodings_fragment>
      }`,
  })); linhas.frustumCulled = false; linhas.renderOrder = 999; linhas.visible = false; linhas.name = 'linhasVelocidade'; cena.add(linhas);
  linhas.onBeforeRender = rend => { rend.getCurrentViewport(porta); uV.asp.value = porta.z / porta.w; }; let vel = 0, alvoV = 0;
  const BRANCO = k('#FFFFFF');

  return {
    /** poeira de passo, derrapada ou pouso. opcoes: cor, forca (0.3 passo .. 2 pouso), dir (Vector3 para onde a poeira vai) */
    poeira(p, { cor: q = '#CFE3CF', forca = 1, dir } = {}) {
      const A = k(q), S = sombraDe(A), n = Math.round(3 + forca * 4), a0 = R(0, 6.28);
      for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + R(-.3, .3), s = R(.7, 1.5) * (.5 + forca * .7), o = zera(p); o.x += Math.cos(a) * .07; o.y += .05; o.z += Math.sin(a) * .07; o.vx = Math.cos(a) * s + (dir ? dir.x : 0); o.vy = R(.3, .9); o.vz = Math.sin(a) * s + (dir ? dir.z : 0); o.arr = 4.2; o.g = -.35; o.vida = R(.42, .72); o.cresce = 1.25; o.giro = R(-.4, .4); o.vg = R(-.7, .7); nasce(POEIRA, R(.075, .135) * (.7 + forca * .5), A, S); }
      if (forca > .9) for (let i = 0; i < 4; i++) { const a = R(0, 6.283), o = zera(p); o.y += .04; o.vx = Math.cos(a) * R(.8, 1.6) * forca; o.vz = Math.sin(a) * R(.8, 1.6) * forca; o.vy = R(1.4, 2.6); o.g = 9; o.vida = R(.35, .55); o.vg = R(-9, 9); nasce(PEDRINHA, R(.014, .026), A, S); }
    },
    /** pancada: clarão, estrela de pontas, anel deitado e estilhaços. opcoes: cor, forca, chao (altura do anel; null = sem anel) */
    impacto(p, { cor: q = '#FFF2C0', forca = 1, chao = 0 } = {}) {
      const A = k(q), S = k('#FF6A1A'), g0 = R(0, 6.28); let o = zera(p); o.vida = .16; o.luz = 1; o.cresce = .4; nasce(CLARAO, .95 * forca, A, S);
      o = zera(p); o.vida = .30; o.cresce = .45; o.giro = g0; o.vg = .6; o.luz = .3; nasce(ESTOURO, .52 * forca, A, S);
      if (chao !== null) { o = zera(p); o.y = chao + .02; o.vida = .40; o.cresce = 2.5; o.giro = g0; o.modo = 1; o.luz = .35; nasce(ANEL, .35 * forca, A, A); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + R(-.3, .3), s = R(2.6, 5) * forca; o = zera(p); o.vx = Math.cos(a) * s; o.vy = R(.8, 3.6); o.vz = Math.sin(a) * s; o.vida = R(.22, .42); o.arr = 3; o.g = 7; o.modo = 2; o.est = .55; o.luz = .5; nasce(FAISCA, R(.032, .05) * forca, A, S); }
    },
    faisca(p, q = '#FFC24A', { n = 10, forca = 1 } = {}) {
      const A = k('#FFFBE8'), S = k(q); let o; for (let i = 0; i < n; i++) { const a = R(0, 6.283), s = R(1, 3.2) * forca; o = zera(p); o.vx = Math.cos(a) * s; o.vy = 1.4 + R() * 2.2 * forca; o.vz = Math.sin(a) * s; o.vida = R(.3, .62); o.g = 9; o.arr = 1; o.modo = 2; o.est = .5; o.luz = .7; nasce(FAISCA, R(.034, .062), A, S); }
      o = zera(p); o.vida = .26; o.luz = .8; nasce(BRILHO, .28 * forca, A, S);
    },
    /** cintilar de quatro pontas (prêmio, ponta da lança). opcoes: cor, tam */
    brilho(p, { cor: q = '#CFEFE6', tam = .2 } = {}) {
      const S = k(q); let o = zera(p); o.vida = .46; o.luz = .8; o.vg = .5; nasce(BRILHO, tam * 1.15, BRANCO, S);
      for (let i = 0; i < 4; i++) { v.set(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(); o = zera(p); o.x += v.x * tam * 1.1; o.y += v.y * tam * 1.1; o.z += v.z * tam * 1.1; o.vx = v.x * .3; o.vy = v.y * .3 + .1; o.vz = v.z * .3; o.vida = R(.34, .5); o.atraso = .05 + i * .06; o.luz = .8; nasce(BRILHO, tam * R(.2, .42), BRANCO, S); }
    },
    /** água espirrada ao cair ou pisar no alagado. opcoes: cor, forca */
    respingo(p, { cor: q = '#CFEFE6', forca = 1 } = {}) {
      const A = k(q), S = k('#1C7C86'); let o = zera(p); o.vida = .46; o.modo = 3; o.cresce = .55; nasce(COROA, .24 * forca, A, S);
      for (let i = 0; i < 2; i++) { o = zera(p); o.y += .015; o.vida = .6; o.atraso = i * .10; o.cresce = 2.6; o.modo = 1; nasce(ANEL, (.22 - i * .06) * forca, A, A); }
      for (let i = 0; i < 12; i++) { const a = R(0, 6.283), s = R(.5, 1.7) * forca; o = zera(p); o.y += .05; o.vx = Math.cos(a) * s; o.vy = 2 + R() * 1.9 * forca; o.vz = Math.sin(a) * s; o.vida = R(.42, .66); o.g = 10; o.modo = 2; o.est = .16; nasce(GOTA, R(.026, .055), A, S); }
    },
    folhas(p, { cor: q = '#7FCB5A', n = 6 } = {}) { const A = k(q), S = k('#1F6A4A'); for (let i = 0; i < n; i++) { const o = zera(p); o.vx = R(-1.3, 1.3); o.vy = R(1, 2.6); o.vz = R(-1.3, 1.3); o.vida = R(.9, 1.5); o.giro = R(0, 6.28); o.vg = R(-5, 5); o.g = 2.6; o.arr = 1.8; o.vento = .22; nasce(FOLHA, R(.05, .085), A, S); } },
    /** fita atrás de um Object3D. opcoes: cor, largura (m), vida (s), ate (outro Object3D: a fita vai de um ao outro, para golpes). Devolve {para()} */
    rastro(obj, { cor: q = '#FFC24A', largura = .09, vida = .22, ate = null } = {}) {
      const f = livres.pop() || { h: new Float64Array(28) }; f.obj = obj; f.ate = ate; f.largura = largura; f.vida = vida; f.cor = k(q); f.n = 0; f.vivo = true; f.ponta = -1; fitas.push(f); return { para() { f.vivo = false; } };
    },
    /** 0 = nada, 1 = tudo. centro opcional em coordenadas de tela (-1..1) */
    linhasVelocidade(x, centro) { alvoV = Math.max(0, Math.min(1, x)); if (centro) uV.ce.value.copy(centro); },
    atualiza(dt) {
      if (uT.value > 600 && uT.value > fim && uT.value > fimF && !fitas.length) { uT.value = 0; morre.fill(-1); aT.array.fill(-9); fim = fimF = -1; sujo = true; } // relógio curto: não perde precisão em partida longa
      uT.value += dt; const T = uT.value; if (T > fim) { vez = cheio = 0; }
      if (sujo) { sujo = false; for (let i = 0; i < todos.length; i++) { todos[i].needsUpdate = true; todos[i].updateRange.count = Math.max(1, cheio) * todos[i].itemSize; } }
      g.instanceCount = cheio; malha.visible = cheio > 0;
      let mexeu = false; for (let i = fitas.length - 1; i >= 0; i--) { const f = fitas[i]; if (!f.vivo) { fitas.splice(i, 1); livres.push(f); continue; } if (grava(f) && f.n > 2) { for (let j = 0; j < 3; j++) pedaco(f, j / 3, (j + 1) / 3, -1); mexeu = true; } }
      if (T > fimF) { vezF = cheioF = 0; } if (mexeu) for (let i = 0; i < daFita.length; i++) { daFita[i].needsUpdate = true; daFita[i].updateRange.count = Math.max(1, cheioF) * 4; }
      gf.instanceCount = cheioF; malhaF.visible = cheioF > 0;
      vel += (alvoV - vel) * (1 - Math.exp(-dt * 10)); uV.v.value = vel; uV.q.value = (uV.q.value + dt) % 600; linhas.visible = vel > .02;
    },
    get vivos() { let n = 0; for (let i = 0; i < cheio; i++) if (morre[i] > uT.value) n++; return n; },
    larga() { cena.remove(malha, malhaF, linhas); g.dispose(); gf.dispose(); quad.dispose(); mat.dispose(); matFita.dispose(); linhas.material.dispose(); },
  };
}
