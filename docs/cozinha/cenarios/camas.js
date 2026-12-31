// Cama elástica: tecido que afunda, seta para onde vai, alvo da mesma cor na chegada e o arco pontilhado entre os dois.
import * as THREE from 'three';
import { corL, PAD, PI, TAU, lim } from './util.js';
import { veste } from './materiais.js';
const CORES = ['#ff2f6e', '#1f7bf0', '#8a3df0', '#0fa86a', '#f07a12', '#0fa3b8'];
export function camas(C) {
  const { planta, W, H, ex, ez, U, mats } = C, L = []; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const p = planta.cel[z][x].pula; if (p) L.push({ x, z, dx: p[0], dz: p[1], d: 0, v: 0, luz: 0 }); }
  if (!L.length) return null;
  // vizinhas que jogam para o mesmo lado são da mesma cor
  let n = 0; for (const a of L) { const b = L.find(k => k.cor && k.dx === a.dx && k.dz === a.dz && Math.abs(k.x - a.x) + Math.abs(k.z - a.z) === 1); a.cor = b ? b.cor : CORES[n++ % CORES.length]; }
  let m = C.massa(3); for (const s of [-1, 1]) { m.cor('#fff3dc', .35).pad(PAD.vinil).caixa(.98, .10, .10, 0, -.03, s * .44, .04).caixa(.10, .10, .80, s * .44, -.03, 0, .04); } m.cor('#d8dde4', .3, .8); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const q = (k - 2) * .15; m.barra([q, .02, s * .40], [q, .015, s * .33], .012, 4).barra([s * .40, .02, q], [s * .33, .015, q], .012, 4); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.cor([.5, .5, .5], .3).pad(PAD.vinilTinta).caixa(.20, .13, .20, a * .40, -.04, b * .40, .05);
  const lugar = o => ({ x: o.x + .5 - ex, z: o.z + .5 - ez, ry: Math.atan2(o.dx, o.dz), cor: corL(o.cor) }); C.inst(m, L.map(lugar), mats.geral, 1);
  m = C.massa(4); m.cor([.5, .5, .5], .42).pad(PAD.vinilTinta).relevo(-.35, -.35, .35, .35, 12, 12, () => .02); const g = m.pronta(), aP = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 2), 2); aP.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', aP);
  const mt = veste(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, envMapIntensity: .6 }), U, { chave: 'cama', vDecl: 'attribute vec2 aP;varying vec2 vD;', vPos: '{float q=max(0.,1.-length(position.xz)/.40);q=q*q*(3.-2.*q);transformed.y-=aP.x*q;vD=vec2(aP.x*q,aP.y);}', fDecl: 'varying vec2 vD;',
    fCor: `{vec2 p=vP.xz;float s=.012;float h=min(smoothstep(-s,s,(.29-p.y)*.95-abs(p.x)),smoothstep(-s,s,p.y-.015));float c=min(smoothstep(-s,s,.075-abs(p.x)),min(smoothstep(-s,s,p.y+.27),smoothstep(-s,s,.05-p.y)));float f=max(h,c);float o=max(min(smoothstep(-s,s,(.335-p.y)*.95-abs(p.x)),smoothstep(-s,s,p.y+.02)),min(smoothstep(-s,s,.115-abs(p.x)),min(smoothstep(-s,s,p.y+.31),smoothstep(-s,s,.05-p.y))));
tinta*=.93+.07*step(.5,fract((p.x+p.y)*18.))*step(.5,fract((p.x-p.y)*18.));tinta*=1.-min(vD.x*2.2,.55);tinta=mix(tinta,tinta*.42,o*.85);tinta=mix(tinta,vec3(1.,.95,.80),f);float on=smoothstep(.75,1.,sin(p.y*9.-uT*5.));tinta+=f*on*vec3(.25,.18,.0)+f*vD.y*.35;float bo=max(abs(p.x),abs(p.y));tinta=mix(tinta,vec3(1.,.95,.85),smoothstep(.318,.326,bo)*smoothstep(.342,.334,bo)*step(.4,fract((p.x+p.y)*9.)));}`,
    fEmi: 'totalEmissiveRadiance+=diffuseColor.rgb*(.10+.10*ln);' }); const pano = C.inst(g, L.map(lugar), mt, 1); pano.name = 'cama';
  // alvo no chão
  m = C.massa(5); m.cor([.5, .5, .5], .5).pad(PAD.vinilTinta); m.torno([[.44, .008], [.36, .008]], 28).torno([[.20, .008], [.13, .008]], 20); for (let k = 0; k < 4; k++) m.em(0, 0, 0, k * PI / 2 + PI / 4, () => m.tri([-.05, .008, .33], [.05, .008, .33], [0, .008, .24])); const alvo = C.inst(m, L.map(o => ({ ...lugar(o), x: o.x + o.dx + .5 - ex, z: o.z + o.dz + .5 - ez })), mats.liso, 1); alvo.userData.solto = true;
  // contas do arco: andam da cama para o alvo, discretas até alguém chegar perto
  const NC = C.baixa ? 6 : 9, bg = new THREE.SphereGeometry(1, 8, 6), bm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false }), arco = new THREE.InstancedMesh(bg, bm, L.length * NC), D = new THREE.Object3D(); L.forEach((o, i) => { const c = corL(o.cor).lerp(new THREE.Color(1, 1, 1), .5).multiplyScalar(1.5); for (let k = 0; k < NC; k++) arco.setColorAt(i * NC + k, c); }); arco.frustumCulled = false; arco.renderOrder = 4; arco.name = 'arco'; C.bota(arco);
  const antes = new Map();
  return (t, dt, estado) => {
    const vistos = [...(estado?.coz || []), ...(estado?.chao || [])]; for (const o of L) { o.peso = 0; o.perto = 0; }
    for (const c of vistos) {
      const v = c.voo || null, coz = 'boneco' in c || 'mao' in c; if (v && !antes.get(c.id)) { const o = L.find(k => k.x === Math.floor(v.x0) && k.z === Math.floor(v.z0)); if (o) o.v += coz ? 7.5 : 3.5; } antes.set(c.id, v);
      if (!coz || c.mv || v) continue; for (const o of L) { const q = Math.hypot(c.x - o.x - .5, c.z - o.z - .5); if (q < .6) o.peso = 1; o.perto = Math.max(o.perto, lim((2.6 - q) / 1.2)); }
    }
    if (antes.size > 80) antes.clear();
    L.forEach((o, i) => {
      for (let r = Math.min(dt, .1); r > 0; r -= 1 / 120) { const h = Math.min(r, 1 / 120); o.v += (-(o.d - o.peso * .14) * 420 - o.v * 9) * h; o.d = lim(o.d + o.v * h, -.10, .18); } o.luz += (o.perto - o.luz) * (1 - Math.exp(-dt * 7)); aP.setXY(i, o.d, o.luz);
      for (let k = 0; k < NC; k++) { const u = ((k + t * .9) % NC) / NC, s = (.042 + .030 * o.luz) * Math.min(1, u * 6, (1 - u) * 6); D.position.set(o.x + .5 - ex + o.dx * u, .1 + Math.sin(PI * u) * 1.6, o.z + .5 - ez + o.dz * u); D.scale.setScalar(Math.max(s, .0001)); D.updateMatrix(); arco.setMatrixAt(i * NC + k, D.matrix); }
    }); aP.needsUpdate = true; arco.instanceMatrix.needsUpdate = true;
  };
}
void TAU;