// Olhos e bocas pintados por nós em canvas. Um atlas por personagem; a malha `olho_*` compõe fundo + íris + brilho + pálpebra.
import * as THREE from 'three';
import { cor } from './material.js';
export const EXPR = ['normal', 'feliz', 'bravo', 'susto', 'tonto', 'fechado', 'meio', 'triste'];
export const PISCADELA = 'piscadela'; // um olho sorri fechado, o outro fica aberto
const C = 256, COL = 5, LIN = 4;

// Forma da abertura por expressão: alturas (0 topo, 1 base) do canto de dentro, do topo, do canto de fora e da base.
// O canto de dentro (nariz) fica à esquerda; o outro olho é espelhado no shader.
export const ESTILO = {
  curupira: {
    iris: ['#0E3B22', '#1E8C46', '#8CEB5A', '#F4FF9E'], pupila: 'redonda', branco: '#FFF6E8', sombra: 'rgba(120,70,130,.42)', cilio: '#2A0F1C', sobr: '#7A1512', raio: .255, grosso: .070,
    forma: { normal: [.58, .27, .42, .81], bravo: [.62, .36, .36, .79], susto: [.50, .17, .47, .84], tonto: [.52, .24, .50, .80], meio: [.60, .47, .54, .79] },
    sobrancelha: { normal: [.21, .07, .13], feliz: [.17, .05, .15], bravo: [.33, .15, .06], susto: [.11, .02, .08], tonto: [.09, .10, .20], fechado: [.22, .12, .17], meio: [.24, .12, .14] },
  },
  kitsune: {
    iris: ['#4A1D08', '#C9691A', '#FFC24A', '#FFF0B0'], pupila: 'fenda', branco: '#FFF3DC', sombra: 'rgba(90,50,110,.45)', cilio: '#1D0E1E', sobr: '#F2D9B0', raio: .215, grosso: .060,
    forma: { normal: [.66, .37, .36, .76], bravo: [.70, .46, .30, .75], susto: [.56, .20, .42, .82], tonto: [.60, .28, .46, .79], meio: [.68, .52, .44, .75] },
    sobrancelha: { normal: [.27, .15, .13], feliz: [.22, .12, .16], bravo: [.38, .22, .08], susto: [.15, .05, .10], tonto: [.14, .16, .24], fechado: [.28, .19, .18], meio: [.30, .18, .12] },
  },
};
const triste = { forma: [.44, .30, .58, .79], sobr: [.09, .13, .27] };
for (const k in ESTILO) { ESTILO[k].forma.triste = triste.forma; ESTILO[k].sobrancelha.triste = triste.sobr; }
const novo = (base, o) => { const b = ESTILO[base]; return { ...b, ...o, forma: { ...b.forma, ...o.forma }, sobrancelha: { ...b.sobrancelha, ...o.sobrancelha } }; };
ESTILO.tengu = novo('kitsune', { iris: ['#4A2004', '#D98A12', '#FFCB3A', '#FFF2A8'], pupila: 'redonda', pupilaR: .34, cilio: '#0B1A26', sobr: '#123648', raio: .24, grosso: .075, branco: '#FFE7B0', forma: { normal: [.58, .33, .30, .78], bravo: [.66, .44, .26, .76] }, sobrancelha: { normal: [.32, .15, .07], bravo: [.42, .22, .04] } });
ESTILO.mula = novo('kitsune', { fresta: true, branco: '#FFFDF0', cilio: '#FFFDF0', luz: 1.35, forma: { normal: [.66, .40, .30, .66], bravo: [.76, .50, .22, .62], susto: [.52, .16, .44, .84], tonto: null, triste: [.40, .40, .66, .74], meio: [.66, .54, .42, .64] } });
ESTILO.boitata = novo('kitsune', { arco: '#FFA52E', semCilio: true, iris: ['#5A1204', '#E06A0E', '#FFB52E', '#FFF3A6'], cilio: '#1A0A18', branco: '#FFF6DE', sombra: 'rgba(150,50,40,.40)', raio: .235, grosso: .070, semSobr: true, forma: { normal: [.70, .43, .28, .77], feliz: null, bravo: [.74, .46, .24, .75], susto: [.56, .18, .40, .83], meio: [.70, .54, .42, .76] } });
ESTILO.caipora = novo('curupira', { iris: ['#3E1C06', '#A8641A', '#E0A030', '#FFE08A'], cilio: '#140C18', sobr: '#17101E', raio: .262, grosso: .062, branco: '#FFF8EA', forma: { normal: [.61, .33, .38, .77], bravo: [.66, .42, .32, .75], susto: [.54, .20, .44, .82], meio: [.63, .50, .46, .76] }, sobrancelha: { normal: [.26, .10, .11], feliz: [.20, .06, .13], bravo: [.36, .18, .05] } });
ESTILO.kappa = novo('curupira', { semCilio: true, iris: ['#123F3A', '#2E8C7E', '#7FD8BC', '#E4FFE8'], cilio: '#26332E', raio: .215, grosso: .052, branco: '#F6F8E6', sombra: 'rgba(70,110,110,.42)', semSobr: true, forma: { normal: [.57, .50, .52, .79], bravo: [.64, .45, .44, .77], susto: [.50, .22, .48, .83], tonto: [.52, .30, .52, .80], meio: [.58, .53, .55, .78] } });
ESTILO.tanuki = novo('curupira', { arco: '#FFE3B0', semCilio: true, iris: ['#8A3B10', '#D07A18', '#F0A020', '#FFE27A'], cilio: '#23101A', sobr: '#2A1018', raio: .27, grosso: .058, branco: '#FFF7E6', forma: { normal: [.54, .22, .46, .84], bravo: [.60, .34, .38, .82], susto: [.50, .14, .48, .86], meio: [.58, .46, .54, .82] }, sobrancelha: { normal: [.16, .04, .12], feliz: [.13, .02, .13], bravo: [.30, .13, .05] } });
ESTILO.padrao = ESTILO.curupira;

function pinta(st, asp) {
  const cv = document.createElement('canvas'); cv.width = C * COL; cv.height = C * LIN; const x = cv.getContext('2d'), k = 1 / asp;
  const cel = (i, f) => { x.save(); x.beginPath(); x.rect(i % COL * C, (i / COL | 0) * C, C, C); x.clip(); x.translate(i % COL * C, (i / COL | 0) * C); x.scale(C, C); x.lineCap = x.lineJoin = 'round'; if (st.fresta) { x.shadowColor = '#5A0A14'; x.shadowBlur = C * .055; f(); f(); f(); f(); } f(); /* fresta: aro escuro, para a luz do olho aparecer sobre a chama clara */ x.restore(); };
  const E = .13, D = .87; // cantos
  const topo = (f, dy = 0) => { x.moveTo(E, f[0] + dy); x.bezierCurveTo(E + .10, f[1] - .05 + dy, D - .26, f[1] - .07 + dy, D, f[2] + dy); };
  const abre = f => { x.beginPath(); topo(f); x.bezierCurveTo(D - .03, f[3] - .02, D - .20, f[3] + .05, .50, f[3] + .03); x.bezierCurveTo(E + .14, f[3] + .01, E + .02, f[0] + .12, E, f[0]); x.closePath(); };
  // traço com começo fino, meio grosso e ponta: polígono entre duas curvas
  const pincel = (p, g, c) => { x.fillStyle = c; x.beginPath(); const n = 24, a = [], b = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, X = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], Y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]; const w = g(t); a.push([X, Y - w]); b.push([X, Y + w * .5]); } a.concat(b.reverse()).forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.fill(); };
  const N = EXPR.length;
  EXPR.forEach((nome, i) => {
    const f = st.forma[nome];
    if (st.fresta && f) { cel(i, () => { abre(f); x.fillStyle = '#FFC83A'; x.fill(); x.save(); x.clip(); x.shadowBlur = 0; const y0 = (Math.min(f[0], f[1]) + f[3]) / 2, G = x.createRadialGradient(.54, y0, .02, .54, y0, .40); G.addColorStop(0, '#FFF6B8'); G.addColorStop(.5, '#FFD23E'); G.addColorStop(1, '#FF7A14'); x.fillStyle = G; x.fillRect(0, 0, 1, 1); x.fillStyle = '#3A0508'; x.beginPath(); x.ellipse(.54, y0, .055 * k, .17, 0, 0, 7); x.fill(); x.restore(); }); return; } // olho de brasa: fresta dourada com pupila
    if (f) {
      cel(i, () => { abre(f); x.fillStyle = st.branco; x.fill(); });
      cel(i + N, () => {
        x.save(); abre(f); x.clip(); x.beginPath(); topo(f); topo(f, 0); x.lineTo(D, f[2] + .10); x.bezierCurveTo(D - .26, f[1] + .10, E + .10, f[1] + .13, E, f[0] + .10); x.closePath(); x.fillStyle = st.sombra; x.fill(); x.restore();
        const g = st.grosso; // cílio de cima, mais pesado para fora, com duas pontas viradas
        pincel([E - .02, f[0] + .01, E + .10, f[1] - .05, D - .26, f[1] - .07, D + .03, f[2] - .005], t => g * (.35 + .9 * Math.sin(Math.min(1, t * 1.15) * 1.9)), st.cilio);
        x.fillStyle = st.cilio;
        if (!st.semCilio) for (const [dx, dy, l] of [[0, 0, .105], [-.075, -.055, .085]]) { x.beginPath(); x.moveTo(D - .07 + dx, f[2] - .06 + dy); x.quadraticCurveTo(D + .03 + dx, f[2] - .02 + dy, D + l + dx, f[2] - .10 + dy); x.quadraticCurveTo(D + .05 + dx, f[2] + .03 + dy, D - .02 + dx, f[2] + .035 + dy); x.closePath(); x.fill(); }
        pincel([.36, f[3] + .035, .5, f[3] + .055, .66, f[3] + .045, D - .08, f[3] - .05], t => .012 * Math.sin(t * 3.14), st.cilio);
        if (nome !== 'susto') { x.globalAlpha = .55; pincel([E + .08, f[0] - .16, E + .2, f[1] - .13, D - .28, f[1] - .15, D - .02, f[2] - .13], t => .010 * Math.sin(t * 3.14), st.cilio); x.globalAlpha = 1; }
      });
    } else cel(i + N, () => {
      const g = st.grosso;
      if (nome === 'feliz') pincel([E, .68, E + .14, .34, D - .20, .30, D + .02, .60], t => g * (.4 + .75 * Math.sin(t * 3)), st.arco || st.cilio);
      else { pincel([E, .54, E + .16, .74, D - .22, .76, D + .02, .56], t => g * (.4 + .6 * Math.sin(t * 3)), st.arco || st.cilio); x.fillStyle = st.cilio; if (!st.semCilio) for (const [a, b] of [[.80, .70], [.70, .75]]) { x.beginPath(); x.moveTo(a - .05, b - .03); x.lineTo(a + .06, b + .07); x.lineTo(a + .04, b - .07); x.fill(); } }
    });
    if (st.lagrima || nome === 'triste') cel(i + N, () => { // choro empoçado na pálpebra de baixo e uma gota
      const y = f ? f[3] : .74; x.fillStyle = '#9FE8F4'; x.beginPath(); x.ellipse(.52, y + .035, .22, .032, 0, 0, 7); x.fill(); x.fillStyle = '#F2FFFF'; x.beginPath(); x.ellipse(.46, y + .028, .08, .012, 0, 0, 7); x.fill();
      x.fillStyle = '#9FE8F4'; x.beginPath(); x.moveTo(.70, y); x.quadraticCurveTo(.77, y + .09, .75, y + .12); x.arc(.71, y + .12, .042, 0, 3.14); x.quadraticCurveTo(.66, y + .07, .70, y); x.fill(); x.fillStyle = '#F2FFFF'; x.beginPath(); x.arc(.70, y + .12, .013, 0, 7); x.fill(); });
    if (st.fresta || st.semSobr) return;
    const s = st.sobrancelha[nome]; cel(i + N, () => pincel([E + .02, s[0], E + .2, s[1] + .02, D - .3, s[1] - .02, D + .02, s[2] + .05], t => .046 * (1.15 - t) + .010, st.sobr));
  });
  const [i0, i1, i2, i3] = st.iris, cx = .5, cy = .53;
  const el = (r, X = cx, Y = cy, e = 1) => { x.beginPath(); x.ellipse(X, Y, r * k * e, r, 0, 0, 7); };
  const iris = (i, r, pup) => cel(i, () => {
    el(r * 1.05); x.fillStyle = i0; x.fill(); x.save(); el(r * .93); x.clip(); x.fillStyle = i1; x.fillRect(0, 0, 1, 1);
    x.fillStyle = i2; el(r * .86, cx, cy + r * .42, 1.05); x.fill(); x.fillStyle = i3; el(r * .5, cx, cy + r * .72, 1.25); x.fill();
    x.strokeStyle = i0; x.globalAlpha = .35; x.lineWidth = .008; for (let a = 0; a < 18; a++) { const t = a / 18 * 6.283, c = Math.cos(t), s = Math.sin(t), q = .55 + .12 * (a % 3); x.beginPath(); x.moveTo(cx + c * r * k * q, cy + s * r * q); x.lineTo(cx + c * r * k, cy + s * r); x.stroke(); } x.globalAlpha = 1;
    x.fillStyle = i0; x.beginPath(); x.rect(0, cy - r, 1, r * .42); x.globalAlpha = .55; x.fill(); x.globalAlpha = 1; x.restore();
    x.fillStyle = '#12060F'; if (pup === 'fenda') { x.beginPath(); x.moveTo(cx, cy - r * .82); x.quadraticCurveTo(cx + r * k * .40, cy, cx, cy + r * .82); x.quadraticCurveTo(cx - r * k * .40, cy, cx, cy - r * .82); x.fill(); } else { el(r * (st.pupilaR || .44)); x.fill(); }
  });
  if (!st.fresta) { iris(2 * N, st.raio, st.pupila); iris(2 * N + 1, st.raio * .56, st.pupila); }
  cel(2 * N + 2, () => { x.strokeStyle = st.cilio; x.lineWidth = .052; x.beginPath(); for (let a = 0; a < 15.5; a += .2) { const r = .018 * a; x.lineTo(cx + Math.cos(a) * r * k, cy + Math.sin(a) * r); } x.stroke(); });
  // brilhos: sempre do mesmo lado nos dois olhos (a lua é uma só)
  if (!st.fresta) cel(2 * N + 3, () => { x.fillStyle = '#fff'; const r = st.raio; el(r * .36, cx - r * k * .42, cy - r * .42, .9); x.fill(); el(r * .16, cx + r * k * .42, cy + r * .46); x.fill(); x.globalAlpha = .8; el(r * .08, cx + r * k * .18, cy + r * .70); x.fill(); });
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.premultiplyAlpha = true; t.flipY = false; return t;
}

const V = /* glsl */`
#include <common>
#include <fog_pars_vertex>
#include <skinning_pars_vertex>
varying vec2 vU; varying vec3 vN;
void main(){ vU=uv;
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <defaultnormal_vertex>
 vN=normalize(transformedNormal);
 #include <begin_vertex>
 #include <skinning_vertex>
 #include <project_vertex>
 gl_Position.z -= .0004*gl_Position.w;
 #include <fog_vertex>
}`;
const FIM = `
 gl_FragColor=vec4(c.rgb/max(c.a,1e-3),c.a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 #include <fog_fragment>
}`;
/** Rosto num desenho só: os dois olhos e a boca na mesma malha. `qual` por vértice: 0 olho esquerdo, 1 olho direito, 2 boca. */
export function criaRosto(id, asp, temBoca) {
  const st = ESTILO[id] || ESTILO.padrao, tex = pinta(st, asp), boca = temBoca ? pintaBoca(id) : null;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, defines: temBoca ? { BOCA: '' } : {},
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: { value: tex }, tb: { value: boca }, uE: { value: new THREE.Vector2() }, uB: { value: 0 }, uI: { value: 2 * EXPR.length }, uO: { value: new THREE.Vector2() }, uLuz: { value: cor('#F4F1FF').multiplyScalar(st.luz || 1) } },
    vertexShader: V.replace('varying vec2 vU;', 'attribute float qual; varying float vQ; varying vec2 vU;').replace('vU=uv;', 'vU=uv; vQ=qual;'), fragmentShader: `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D t,tb; uniform float uI,uB; uniform vec2 uO,uE; uniform vec3 uLuz; varying vec2 vU; varying vec3 vN; varying float vQ;
vec2 dUx,dUy;
vec4 cel(float i,vec2 p){ vec2 g=vec2(mod(i,${COL}.),floor(i/${COL}.)); float d=step(0.,min(min(p.x,p.y),min(1.-p.x,1.-p.y)));
 vec2 s=vec2(1./${COL}.,1./${LIN}.); return textureGrad(t,(g+clamp(p,.012,.988))*s,dUx*s,dUy*s)*d; }
void main(){ vec2 p=vec2(vU.x,1.-vU.y); dUx=dFdx(p); dUy=dFdy(p); vec4 c;
#ifdef BOCA
 if(vQ>1.5){ vec2 r=clamp(p,.01,.99),s=vec2(.25,.5); c=textureGrad(tb,(vec2(mod(uB,4.),floor(uB/4.))+r)*s,dUx*s,dUy*s); } else {
#endif
 float e=vQ>.5?uE.y:uE.x; vec2 q=vec2(vQ>.5?1.-p.x:p.x,p.y); c=cel(e,q); float a=c.a; vec4 i=cel(uI,p-uO), b=uI>${2*8+1}.5?vec4(0.):cel(${2*8+3}.,p-uO*.7), f=cel(e+8.,q);
 c.rgb=c.rgb*(1.-i.a)+i.rgb*a; c.rgb=c.rgb*(1.-b.a)+b.rgb*a; c.rgb*=uLuz; c=c*(1.-f.a)+f;
#ifdef BOCA
 }
#endif
 if(c.a<.01) discard;` + FIM,
  });
  return { mat, tex: boca ? [tex, boca] : [tex] };
}
export function aspecto(mesh) { // largura/altura da placa medidas sobre a superfície: comprimento de dP/du sobre dP/dv, na média dos triângulos
  const g = mesh.geometry, p = g.attributes.position, uv = g.attributes.uv, ix = g.index, n = ix ? ix.count : p.count; let U = 0, W = 0; const P = [0, 1, 2].map(() => new THREE.Vector3());
  for (let t = 0; t < n; t += 3) {
    const k = [0, 1, 2].map(i => ix ? ix.getX(t + i) : t + i); k.forEach((v, i) => P[i].fromBufferAttribute(p, v)); const a = P[1].sub(P[0]), b = P[2].sub(P[0]);
    const u1 = uv.getX(k[1]) - uv.getX(k[0]), v1 = uv.getY(k[1]) - uv.getY(k[0]), u2 = uv.getX(k[2]) - uv.getX(k[0]), v2 = uv.getY(k[2]) - uv.getY(k[0]), d = u1 * v2 - u2 * v1; if (Math.abs(d) < 1e-9) continue;
    U += a.clone().multiplyScalar(v2).addScaledVector(b, -v1).length(); W += a.clone().multiplyScalar(-u2).addScaledVector(b, u1).length();
  }
  return U && W ? Math.min(3, Math.max(.4, U / W)) : 1;
}

// ---------- boca ----------
function pintaBoca(id) {
  const presas = id === 'curupira' || id === 'tanuki', pele = { caipora: '#4A1712', kappa: '#33443A', tanuki: '#23101A' }[id];
  const cv = document.createElement('canvas'); cv.width = C * 4; cv.height = C * 2; const x = cv.getContext('2d'), T = pele || '#3A0F18', L = '#E2546A', W = '#FFF8EA', I = '#7E1428';
  const cel = (i, f) => { x.save(); x.translate(i % 4 * C, (i / 4 | 0) * C); x.scale(C, C); x.lineCap = x.lineJoin = 'round'; x.lineWidth = .05; x.strokeStyle = T; f(); x.restore(); };
  const cur = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); x.bezierCurveTo(...p.slice(2)); };
  const aberta = (path, dente) => { path(); x.fillStyle = I; x.fill(); x.save(); path(); x.clip(); x.fillStyle = L; x.beginPath(); x.ellipse(.5, .92, .24, .24, 0, 0, 7); x.fill(); dente(); x.restore(); path(); x.stroke(); };
  cel(0, () => { cur(.16, .42, .36, .62, .62, .62, .86, .30); x.stroke(); x.lineWidth = .035; cur(.84, .24, .90, .27, .91, .32, .90, .37); x.stroke(); if (!presas) return; x.fillStyle = W; x.beginPath(); x.moveTo(.64, .55); x.lineTo(.70, .70); x.lineTo(.76, .47); x.fill(); x.lineWidth = .02; x.stroke(); }); // meio sorriso com um dente
  const riso = () => { x.beginPath(); x.moveTo(.10, .24); x.bezierCurveTo(.35, .34, .65, .34, .90, .24); x.bezierCurveTo(.88, .72, .68, .92, .5, .92); x.bezierCurveTo(.32, .92, .12, .72, .10, .24); x.closePath(); };
  cel(1, () => aberta(riso, () => { x.fillStyle = W; x.fillRect(0, 0, 1, .42); if (!presas) return; x.beginPath(); x.moveTo(.18, .4); x.lineTo(.26, .56); x.lineTo(.34, .4); x.moveTo(.66, .4); x.lineTo(.74, .56); x.lineTo(.82, .4); x.fill(); }));
  const rosna = () => { x.beginPath(); x.moveTo(.14, .62); x.bezierCurveTo(.2, .28, .8, .28, .86, .62); x.bezierCurveTo(.7, .74, .3, .74, .14, .62); x.closePath(); };
  cel(2, () => { rosna(); x.fillStyle = W; x.fill(); x.save(); rosna(); x.clip(); x.lineWidth = .025; x.beginPath(); x.moveTo(.1, .53); x.lineTo(.9, .53); for (let i = 1; i < 6; i++) { x.moveTo(.14 + i * .12, .2); x.lineTo(.14 + i * .12, .9); } x.stroke(); x.restore(); rosna(); x.stroke(); });
  const oh = () => { x.beginPath(); x.ellipse(.5, .54, .19, .33, 0, 0, 7); }; cel(3, () => aberta(oh, () => {}));
  cel(4, () => { x.beginPath(); x.moveTo(.14, .52); for (let i = 1; i <= 24; i++) x.lineTo(.14 + i * .03, .52 + Math.sin(i * .8) * .10); x.stroke(); });
  cel(5, () => { cur(.34, .52, .44, .58, .56, .58, .66, .50); x.stroke(); });
  cel(6, () => { x.beginPath(); x.moveTo(.24, .66); x.bezierCurveTo(.34, .42, .44, .52, .5, .47); x.bezierCurveTo(.58, .42, .68, .44, .76, .66); x.stroke(); x.lineWidth = .03; cur(.42, .76, .46, .80, .54, .80, .58, .76); x.stroke(); }); // beiço
  const bico = () => { x.beginPath(); x.ellipse(.5, .54, .10, .15, 0, 0, 7); }; cel(7, () => { aberta(bico, () => {}); x.lineWidth = .03; cur(.32, .40, .27, .5, .27, .6, .32, .70); x.stroke(); cur(.68, .40, .73, .5, .73, .6, .68, .70); x.stroke(); }); // sopro
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.flipY = false; t.premultiplyAlpha = true; t.anisotropy = 4;
  return t;
}
export const BOCA = { normal: 0, feliz: 1, bravo: 2, susto: 3, tonto: 4, fechado: 5, meio: 0, triste: 6, sopra: 7 };
