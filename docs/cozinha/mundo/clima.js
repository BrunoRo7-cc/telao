// O clima dos lugares novos: redemoinho e o caminho dele no chão (mata), neve leve e brilho da geada (serra).
// Tudo em coordenadas do MAPA. O redemoinho é um desenho só, com o gorro junto; o caminho é outro, e só existe do aviso até o fim da volta.
import * as THREE from 'three';
import { lin, RUIDO } from './materiais.js';
import { P, C } from './efeitos.js';
const PT = 10, MAXR = 3, rnd = Math.random, premult = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false };
export const ALTO = .965; // tampo das bancadas

// ---------- redemoinho: funil de fitas e o gorro vermelho no alto ----------
function geoFunil() {
  const p = [], q = [], ix = [], U = 30, V = 12; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { p.push(0, 0, 0); q.push(i / U, j / V, 0); } for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
  const perfil = [[.0, .0, 1], [.235, .0, 1], [.255, .05, 1], [.235, .10, 1], [.205, .10, 0], [.185, .24, 0], [.13, .40, 0], [.06, .50, 0], [0, .53, 0]], N = 14; let b0 = p.length / 3; // barra clara e o pano, tombado para um lado
  perfil.forEach(([r, y, k]) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, t = Math.max(0, y - .12); p.push(Math.cos(a) * r + t * t * 1.5, y - t * t * .55, Math.sin(a) * r); q.push(k, y, 1); } }); for (let j = 0; j < perfil.length - 1; j++) for (let i = 0; i < N; i++) { const a = b0 + j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix); for (const n of ['i0', 'i1']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAXR * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); } g.instanceCount = 0; return g;
}
const FUV = `attribute vec3 q;attribute vec4 i0,i1;uniform float t;varying vec3 vQ;varying vec3 vN;varying float vF;varying vec3 vL;uniform vec3 lz;
void main(){vQ=q;vF=i0.w;float g=i0.w,v=q.z<.5?q.y:1.;vec2 ei=vec2(sin(v*4.2+t*5.1),cos(v*3.6+t*4.3))*.075*v+i1.xy*v*.16;vec3 p,n;
if(q.z<.5){float a=q.x*6.28318,r=i0.z*(.26+.66*pow(v,1.2))*(.92+.08*sin(v*9.-t*8.))*mix(.35,1.,g);p=vec3(cos(a)*r,.03+v*1.95*g,sin(a)*r);n=vec3(cos(a),-.35,sin(a));}
else{float a=t*6.5,c=cos(a),s=sin(a);vec3 o=position*1.15*g;n=normalize(vec3(position.x,.12+position.y*.4,position.z));o=vec3(o.x*c+o.z*s,o.y+(1.88+.05*sin(t*7.))*g,-o.x*s+o.z*c);n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);p=o;}
p.xz+=ei+i0.xy;vN=normalize(normalMatrix*n);vL=normalize((viewMatrix*vec4(lz,0.)).xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FUF = `uniform float t;uniform vec3 cor,cor2,amb,sol;varying vec3 vQ;varying vec3 vN;varying float vF;varying vec3 vL;
void main(){vec3 N=normalize(vN);
if(vQ.z>.5){if(!gl_FrontFacing)discard;vec3 c=vQ.x>.5?vec3(1.,.86,.62):vec3(.86,.035,.03);float l=dot(N,vL)*.5+.5;c*=(amb*.5+sol*l*l*.8+.78)*(.86+.4*N.y);c+=vec3(.5,.22,.16)*pow(1.-abs(N.z),3.)*.7;gl_FragColor=vec4(c,1.)*smoothstep(0.,.35,vF);return;}
float v=vQ.y,k=fract(vQ.x*3.+v*2.3-t*1.9),f=fwidth(k)+.002;if(f>.5)f=.02;float fita=smoothstep(0.,.02+f,k)*(1.-smoothstep(.50-f,.52,k)),beira=1.-smoothstep(.04,.07+f,min(k,.51-k));
float k2=fract(vQ.x*3.-v*.9+t*-2.6);float fina=(1.-smoothstep(.05,.12,abs(k2-.5)))*.5;float frente=gl_FrontFacing?1.:.0;
vec3 c=mix(cor,cor2,smoothstep(.25,.95,v));c=mix(c*mix(.75,1.25,k*2.),vec3(.04,.20,.20),beira*fita*.85);float a=fita*mix(1.,.86,smoothstep(.35,.7,v))+fina*.40*(1.-fita)+.06;a*=smoothstep(0.,.06,v)*(1.-smoothstep(.93,1.,v));a*=mix(.42,1.,frente);a*=vF;gl_FragColor=vec4(c*a,a*.86);}`;

// ---------- caminho: a rota inteira pintada no chão e por cima das bancadas ----------
const TV = 'varying vec2 vP;varying float vY;void main(){vP=position.xz;vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const TF = `uniform vec2 p[${PT}];uniform int n;uniform float t,L,w,rv,ja,pulso,modo;uniform vec3 cor,cor2;varying vec2 vP;varying float vY;
void main(){float d=99.,s=0.,ac=0.;for(int i=0;i<${PT - 1};i++){if(i>=n-1)break;vec2 a=p[i],b=p[i+1]-a,q=vP-a;float l=length(b),h=clamp(dot(q,b)/max(l*l,1e-4),0.,1.);float e=length(q-b*h);if(e<d){d=e;s=ac+h*l;}ac+=l;}
float f=fwidth(d)+.001;if(d>w+f)discard;float vis=(1.-smoothstep(rv-.05,rv+.35,s))*smoothstep(ja-.35,ja+.25,s);if(vis<.01)discard;
float bo=smoothstep(w-.085-f,w-.085+f,d)*(1.-smoothstep(w-f,w,d)),so=smoothstep(w-.15-f,w-.15+f,d)*(1.-smoothstep(w-f,w,d));
float z=fract((s+d*.62)/.72-t*(modo>.5?1.1:1.7)),fz=fwidth(s+d*.62)/.72+.001;fz=min(fz,.2);float se=smoothstep(0.,fz,z)*(1.-smoothstep(.36-fz,.36,z))*(1.-smoothstep(w-.30,w-.26,d));float sz=smoothstep(-.10,-.10+fz,z)*(1.-smoothstep(.46-fz,.46,z))*(1.-smoothstep(w-.24,w-.20,d));
float r=length(vP-p[n-1]);float an=(1.-smoothstep(.05,.05+f,abs(r-.40)))+(1.-smoothstep(.12,.12+f,r));float fimR=1.-smoothstep(.50,.50+f,r);se=mix(se,0.,fimR);sz=mix(sz,0.,fimR);se=max(se,clamp(an,0.,1.));
vec3 c=mix(cor*.10,mix(cor,cor2,.0),max(bo,se));float a=max(max(bo,se)*.95,max(so,sz)*.50);a=max(a,.17);if(max(max(bo,se),max(so,sz))<.05)c=cor*.55;
a*=vis*pulso*(modo>.5?.55:1.);if(vY>.5)a*=.85;gl_FragColor=vec4(c*a,a*.92);}`;
function criaTrilha(pai, u) {
  const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(240 * 12), 3), ix = []; pos.setUsage(THREE.DynamicDrawUsage); for (let k = 0; k < 240; k++) { const a = k * 4; ix.push(a, a + 1, a + 2, a, a + 2, a + 3); } g.setAttribute('position', pos); g.setIndex(ix); g.setDrawRange(0, 0);
  const uu = { t: u.t, p: { value: Array.from({ length: PT }, () => new THREE.Vector2()) }, n: { value: 2 }, L: { value: 1 }, w: { value: .8 }, rv: { value: 0 }, ja: { value: -1 }, pulso: { value: 1 }, modo: { value: 0 }, cor: { value: lin('#ffb81e').multiplyScalar(1.9) }, cor2: { value: lin('#fff0b0') } }, m = new THREE.ShaderMaterial({ ...premult, uniforms: uu, vertexShader: TV, fragmentShader: TF, extensions: { derivatives: true }, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; o.visible = false; o.name = 'trilha'; pai.add(o);
  let feita = null; return { o, u: uu, rota: null, limpa() { feita = null; o.visible = false; },
    // um ladrilho por célula perto do caminho, na altura do piso ou do tampo
    monta(rota, raio, pl) {
      if (feita === rota) return; feita = rota; const r = rota.slice(0, PT), v = pos.array; let L = 0, n = 0; r.forEach((q, i) => { uu.p.value[i].set(q[0], q[1]); if (i) L += Math.hypot(q[0] - r[i - 1][0], q[1] - r[i - 1][1]); }); uu.n.value = r.length; uu.L.value = L; uu.w.value = raio;
      for (let z = 0; z < pl.H; z++) for (let x = 0; x < pl.W && n < 240; x++) { const c = pl.cel[z][x]; if (!c || !(c.chao || c.est || c.agua)) continue; let d = 99; for (let i = 1; i < r.length; i++) { const [ax, az] = r[i - 1], bx = r[i][0] - ax, bz = r[i][1] - az, l = bx * bx + bz * bz || 1e-4, h = Math.max(0, Math.min(1, ((x + .5 - ax) * bx + (z + .5 - az) * bz) / l)); d = Math.min(d, Math.hypot(x + .5 - ax - bx * h, z + .5 - az - bz * h)); } if (d > raio + .72) continue; const y = c.est ? ALTO + .012 : c.baixo ? -.02 : .030; v.set([x, y, z, x, y, z + 1, x + 1, y, z + 1, x + 1, y, z], n * 12); n++; }
      g.setDrawRange(0, n * 6); pos.needsUpdate = true;
    } };
}

export function criaClima(pai, ef) {
  const u = { t: ef.u.t, lz: ef.u.lz, amb: ef.u.amb, sol: ef.u.sol, cor: { value: lin('#9ff2da').multiplyScalar(1.9) }, cor2: { value: lin('#f4ffd8').multiplyScalar(2.0) } }, g = geoFunil(), m = new THREE.ShaderMaterial({ ...premult, uniforms: u, vertexShader: FUV, fragmentShader: FUF, extensions: { derivatives: true }, side: THREE.DoubleSide }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; o.visible = false; o.name = 'redemoinho'; pai.add(o);
  const T = [criaTrilha(pai, ef.u), criaTrilha(pai, ef.u)], { solta, marca, jorro } = ef; let rotas = new Map(), gelo = [], pl = null, serra = false, pn = 0, pg = 0, pb = 0; const AR = { arr: 1.6, alto: .5 };
  const fita = (id, rota, raio) => { let t = T.find(q => q.rota === rota && q.o.visible) || T.find(q => !q.usada); if (!t) return null; t.usada = true; t.rota = rota; t.monta(rota, raio, pl); t.o.visible = true; return t; };
  return {
    funil: o, trilhas: T, chao(x, z) { const c = pl?.cel[z | 0]?.[x | 0]; return c && (c.est || c.parede) ? ALTO + .012 : .022; }, gelado(x, z) { return !!pl?.cel[z | 0]?.[x | 0]?.gelo; }, get serra() { return serra; },
    comeca(fase, planta) { pl = planta; serra = fase.tema === 'serra'; rotas = new Map(); let n = 0; for (const e of fase.eventos || []) if (e.t === 'redemoinho') rotas.set(String(e.id ?? 'r' + n++), e); gelo = []; planta.cel.forEach((l, z) => l.forEach((c, x) => { if (c.gelo) gelo.push([x, z]); })); for (const t of T) { t.limpa(); t.rota = null; } o.visible = false; },
    passo(A, dt, tempo, jogando) {
      // caminho: durante o aviso aparece correndo do começo ao fim; na passagem, some por onde o vento já foi
      for (const t of T) { t.usada = false; } const L = A.redemoinhos || [], av = A.avisos;
      if (jogando) for (let i = 0; i < av.length; i++) { const a = av[i]; if (a.t !== 'redemoinho' || !a.rota) continue; const e = rotas.get(a.id), t = fita(a.id, a.rota, e?.raio ?? .8); if (!t) continue; const total = e?.aviso ?? 3.5, foi = Math.max(0, total - a.falta), q = Math.min(1, foi / .7); t.u.rv.value = t.u.L.value * (1 - (1 - q) * (1 - q)) + .4 * q; t.u.ja.value = -9; t.u.modo.value = 0; t.u.pulso.value = .80 + .20 * Math.cos(tempo * (6 + 9 * foi / total));
        const [x, z] = a.rota[0]; marca(C.giro, x, .036, z, .8 * Math.min(1, foi * 2), '#c9fff0', .55 + .35 * foi / total); pg += dt * (5 + 16 * foi / total) * ef.nivel; while (pg >= 1) { pg--; const b = rnd() * 6.28, r = .45 + rnd() * .4; solta(rnd() < .6 ? P.folha : P.po, x + Math.cos(b) * r, .1 + rnd() * .3, z + Math.sin(b) * r, -Math.sin(b) * 1.9 - Math.cos(b) * .5, .7 + rnd() * .9, Math.cos(b) * 1.9 - Math.sin(b) * .5, .8, .07, .06, rnd() < .5 ? '#8fd44a' : '#f0a83a', .95, 0, 1.2, -99, 0, 9); } }
      let n = 0; const a0 = g.attributes.i0, a1 = g.attributes.i1; for (let i = 0; i < L.length && n < MAXR; i++) {
        const r = L[i], e = rotas.get(r.id), v = Math.hypot(r.vx, r.vz) || 1; a0.setXYZW(n, r.x, r.z, r.raio, r.f); a1.setXYZW(n, r.vx / v * Math.min(1, v), r.vz / v * Math.min(1, v), 0, 0); n++;
        marca(C.giro, r.x, .038, r.z, r.raio * 1.05, '#c9fff0', r.f); marca(C.clarao, r.x, .03, r.z, r.raio * 2.1, '#49c9a4', .34 * r.f);
        if (e) { const t = fita(r.id, e.rota, r.raio); if (t) { let s = 0, ac = 0, m = 99; for (let k = 1; k < e.rota.length; k++) { const [ax, az] = e.rota[k - 1], bx = e.rota[k][0] - ax, bz = e.rota[k][1] - az, l = Math.hypot(bx, bz) || 1e-4, h = Math.max(0, Math.min(1, ((r.x - ax) * bx + (r.z - az) * bz) / (l * l))), d = Math.hypot(r.x - ax - bx * h, r.z - az - bz * h); if (d < m - .02) { m = d; s = ac + h * l; } ac += l; } t.u.rv.value = 999; t.u.ja.value = s; t.u.modo.value = 1; t.u.pulso.value = r.f; } }
        pb += dt * 46 * r.f * ef.nivel; while (pb >= 1) { pb--; const b = rnd() * 6.28, q = r.raio * (.35 + rnd() * .6), w = 2.6 + rnd() * 1.6, k = rnd(); solta(k < .45 ? P.vento : k < .9 ? P.folha : P.brilho, r.x + Math.cos(b) * q, .06 + rnd() * .9, r.z + Math.sin(b) * q, -Math.sin(b) * w - Math.cos(b) * .9 + r.vx, .8 + rnd() * 1.5, Math.cos(b) * w - Math.sin(b) * .9 + r.vz, k < .45 ? .38 : .8, k < .45 ? .040 : .085, k < .45 ? .025 : .07, k < .45 ? '#e6fff6' : rnd() < .4 ? '#8fd44a' : rnd() < .6 ? '#f0a83a' : '#e0602a', .95, 0, 1.5, -99, 0, 11); }
      }
      if (n) { a0.needsUpdate = a1.needsUpdate = true; g.instanceCount = n; } o.visible = n > 0; for (const t of T) if (!t.usada) t.o.visible = false;
      if (!pl) return;
      if (serra) { // neve leve: miúda, espalhada, some ao tocar o chão
        const ge = A.geada || 0; pn += dt * (34 + 30 * ge) * ef.nivel; while (pn >= 1) { pn--; const k = rnd(); solta(P.neve, rnd() * (pl.W + 8) - 4 - 1.2, 3.6 + rnd() * 1.4, rnd() * (pl.H + 5) - 3, .28 + rnd() * .25, -.75 - k * .45, .05, 4.6, .026 + k * .026, .026 + k * .026, '#ffffff', .95, 0, 0, .02); }
      }
      if (gelo.length) { // geada: no aviso um piscar ou outro, cheia ela cintila inteira e solta uma névoa rente ao chão
        const avg = av.find(a => a.t === 'geada'), ge = Math.max(A.geada || 0, avg ? .30 : 0); if (ge > .02) { pg += dt * gelo.length * 1.15 * ge * ef.nivel; while (pg >= 1) { pg--; const [x, z] = gelo[rnd() * gelo.length | 0]; if (rnd() < .9) solta(P.brilho, x + rnd(), .05, z + rnd(), 0, .05, 0, .55 + rnd() * .5, .18 + rnd() * .17, .05, rnd() < .5 ? '#ffffff' : '#a8dcff', .95); else solta(P.neve, x + rnd(), .06, z + rnd(), .18, .06, 0, 2.2, .18, .50, '#e6f4ff', .16 * ge, 0, .3); } }
      }
    },
    // quem chega e quem parte
    comecou(x, z) { jorro(P.folha, 16, x, .3, z, 2.2, 2.4, .9, .08, .07, ['#8fd44a', '#f0a83a', '#e0602a'], { ...AR, giro: 10 }); jorro(P.po, 10, x, .1, z, 1.8, .6, .6, .12, .36, '#cfe8d8', { arr: 2.5, a: .55 }); },
    limpa() { for (const t of T) { t.limpa(); t.rota = null; } o.visible = false; }, larga() { g.dispose(); m.dispose(); for (const t of T) { t.o.geometry.dispose(); t.o.material.dispose(); } },
  };
}
void RUIDO;
