// As dezoito peças: miniaturas de desenho próprio, esculpidas por campo de distância e esmaltadas, sobre base de latão com a cor de quem joga.
// Aqui ficam a montagem, o material que dobra e gira, e o jeito de cada uma andar, festejar e ficar triste.
import * as THREE from 'three';
import { Massa, E, lin, PI, TAU, lim, mix } from './util.js';
import { esmalte } from './materiais.js';
import { entalha, cresce, PESCOCO, PARTES } from './formas.js';
import { ENFEITES } from './formas-enfeites.js';
const { sin, cos, max, min, abs, exp } = Math;

export const BASE_H = .15;
// como cada peça se desloca: salta, galopa, mergulha, desliza, asa (bate asas), roda, navega, voa, sobe
export const JEITO = { capivara: 'salta', onca: 'salta', tucano: 'asa', jacare: 'salta', tatu: 'salta', mico: 'salta', preguica: 'salta', quati: 'salta', dragao: 'asa', unicornio: 'galopa', fenix: 'asa', boitata: 'desliza', boto: 'mergulha', carro: 'roda', moto: 'roda', barco: 'navega', aviao: 'voa', balao: 'sobe' };
const DURA = { roda: 1, navega: 1, voa: 1, sobe: 1 }; // lataria: não torce o pescoço, só balança

// base de latão torneada com anel esmaltado na cor de quem joga
function fazBase(enfeite) { const m = new Massa(3); m.cor('#B98835', .24, 1).torno([[0, 0], [.455, 0], [.47, .012], [.47, .03], [.452, .042]], 56); m.C = [1, 1, 1]; m.A = [.16, 0, 1.0, 2]; m.torno([[.452, .042], [.458, .05], [.458, .088], [.45, .097]], 56); m.cor('#D9A647', .2, 1).torno([[.45, .097], [.462, .104], [.462, .12], [.45, .138], [.425, .15], [.405, .152], [.395, .146]], 64); m.C = [.80, .80, .80]; m.A = [.34, 0, 1.0, 2]; m.torno([[.397, .146], [.39, .149], [0, .150]], 64); enfeite?.(m); return m.pronta() }
// o que fica parado na base enquanto a peça se mexe: a nuvem do avião
const NO_CHAO = { aviao: m => { m.cor('#FFFFFF', .75); for (const [x, z, r] of [[0, .02, .150], [.14, -.10, .125], [-.15, -.07, .135], [.02, -.21, .130], [-.05, .21, .115], [.10, .20, .095], [-.29, -.13, .085], [.28, -.16, .080], [-.14, -.29, .085], [.15, -.29, .078]]) m.bola(r, x, BASE_H, z, .78, 20) } };

// deformação no vértice: peça móvel (asa, roda, hélice), depois torção e inclinação a partir do pescoço
const DECL = 'uniform vec4 uDobra;uniform vec3 uForca;uniform vec2 uAm;uniform float uAmassa;uniform vec3 uPp[4];uniform vec3 uPe[4];uniform vec4 uPg;';
const giro = (v, pos) => `{float pk=floor(aM.w+.001);if(pk>.5){int pi=int(pk)-1;float pw=min(1.,(aM.w-pk)/.98)*uPg[pi],pc=cos(pw),ps=sin(pw);vec3 pe=uPe[pi],pq=${v}${pos ? '-uPp[pi]' : ''};${v}=pq*pc+cross(pe,pq)*ps+pe*dot(pe,pq)*(1.-pc)${pos ? '+uPp[pi]' : ''};}}
{float w=smoothstep(uAm.x,uAm.y,position.y);vec3 q=${v},D=uDobra.xyz*uForca*w;float cy=cos(D.x),sy=sin(D.x);q.xz=mat2(cy,-sy,sy,cy)*q.xz;${pos ? 'q.y-=uAm.x;' : ''}q.yz=mat2(cos(D.y),sin(D.y),-sin(D.y),cos(D.y))*q.yz;q.xy=mat2(cos(D.z),sin(D.z),-sin(D.z),cos(D.z))*q.xy;${pos ? 'q.y+=uAm.x;' : ''}${v}=q;}
`;
const POS = giro('transformed', true) + 'transformed.y*=1.+uAmassa;transformed.xz*=1.-uAmassa*.5;transformed.x+=uDobra.w*transformed.y*transformed.y;';
function veuProf(u) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;' + DECL).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + POS) }; m.customProgramCacheKey = () => 'mqprof'; return m }

export class Peoes {
  constructor() { this.geo = {}; this.leve = {}; this.base = fazBase(); this.bases = {}; this.mats = []; this.tempos = {} }
  monta(id, o) { const m = new Massa(5); m.crua(o); ENFEITES[id]?.(m, id); for (let k = 0; k < m.p.length; k += 3) { const r = cresce(id, [m.p[k], m.p[k + 1], m.p[k + 2]], [m.n[k], m.n[k + 1], m.n[k + 2]]); if (r.length < 6) break; for (let q = 0; q < 3; q++) { m.p[k + q] = r[q]; m.n[k + q] = r[q + 3] } } return m.pronta() }
  // pedidos: [{ids, passo}]. Devolve um mapa {id: geometria} por pedido. Trabalhadores em paralelo; ou aqui mesmo se o navegador não deixar
  async esculpe(pedidos, respira, avisa) {
    const G = pedidos.map(() => ({})), ids = [...new Set(pedidos.flatMap(p => p.ids))], total = pedidos.reduce((s, p) => s + p.ids.length, 0); let ws = [], n = 0; const pronto = () => avisa?.(++n / total);
    try { const u = new URL('./formas.js', import.meta.url).href, /* em quadro isolado só entra por blob */ alvo = u.startsWith(self.origin + '/') ? u : URL.createObjectURL(new Blob(['import ' + JSON.stringify(u)], { type: 'text/javascript' })); const k = min(ids.length, max(2, (navigator.hardwareConcurrency || 4) - 1)); for (let i = 0; i < k; i++) ws.push(new Worker(alvo, { type: 'module' })) } catch (e) { ws.forEach(w => w.terminate()); ws = [] }
    if (ws.length) {
      const fila = [...ids]; // cada trabalhador pega a próxima peça livre
      await Promise.race([Promise.allSettled(ws.map(w => new Promise((ok, no) => { let id, meus, v, t0; const outra = () => { id = fila.shift(); if (!id) return ok(); meus = pedidos.map((p, k) => p.ids.includes(id) ? k : -1).filter(k => k >= 0); v = 0; t0 = performance.now(); for (const k of meus) w.postMessage({ id, passo: pedidos[k].passo }) }; w.onmessage = e => { const k = meus[v++]; if (v === 1) this.tempos[id] = Math.round(performance.now() - t0); G[k][id] = this.monta(id, e.data); pronto(); if (v === meus.length) outra() }; w.onerror = no; outra() }))), new Promise(ok => setTimeout(ok, 20000))]); ws.forEach(w => w.terminate())
    }
    for (let k = 0; k < pedidos.length; k++) for (const id of pedidos[k].ids) if (!G[k][id]) { G[k][id] = this.monta(id, entalha(id, pedidos[k].passo)); pronto(); await respira?.() } return G
  }
  // deixa prontas, nas duas finuras, só as peças que ainda faltam
  async prepara(ids, respira, avisa) { ids = [...new Set(ids)].filter(id => ENFEITES[id] && !this.prontas?.has(id)); if (!ids.length) return; const [f, l] = await this.esculpe([{ ids, passo: .0115 }, { ids, passo: .020 }], respira, avisa); Object.assign(this.geo, f); Object.assign(this.leve, l); this.prontas ||= new Set(); ids.forEach(id => this.prontas.add(id)) }
  cria(id, cor) {
    const jeito = JEITO[id] || 'salta', dura = DURA[jeito], P = PARTES[id] || [], v3 = (k, f) => Array.from({ length: 4 }, (_, i) => new THREE.Vector3(...(P[i]?.[k] || f)));
    const u = { uDobra: { value: new THREE.Vector4(0, 0, 0, 0) }, uForca: { value: new THREE.Vector3(...(jeito === 'sobe' ? [.8, .35, 1] : dura ? [.45, .30, .5] : [1, 1, 1])) }, uAm: { value: new THREE.Vector2(...(PESCOCO[id] || [.4, .5])) }, uAmassa: { value: 0 }, uPp: { value: v3('p', [0, 0, 0]) }, uPe: { value: v3('e', [0, 0, 1]) }, uPg: { value: new THREE.Vector4(0, 0, 0, 0) } };
    // corpo: amassa conservando volume, torce, e a cabeça gira a partir do pescoço
    const mat = esmalte({ chave: 'peao', u, decl: DECL, nor: giro('objectNormal', false), pos: POS }); mat.clearcoat = 1; mat.clearcoatRoughness = dura ? .13 : .08; mat.envMapIntensity = .95;
    // bicho é de feltro: fosco, com penugem clara no contorno. Só olho, nariz e metal brilham
    if (!dura) { const a0 = mat.onBeforeCompile; mat.onBeforeCompile = s => { a0(s); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>').replace('float roughnessFactor=asp', 'float pelo=smoothstep(.24,.30,asp)*(1.-step(.3,vM.y));diffuseColor.rgb*=mix(1.,.93+.14*n3(vP*vec3(75.,26.,75.)),pelo);asp=mix(asp,.86,pelo);float roughnessFactor=asp').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-pelo;').replace('#include <lights_fragment_begin>', '{float bo=1.-saturate(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=(diffuseColor.rgb*.85+.05)*(pow(bo,2.6)*.62+.05)*pelo*mix(1.,.30,uNoite);}\n#include <lights_fragment_begin>') }; mat.customProgramCacheKey = () => 'mqpeao-pelo' }
    const prof = veuProf(u), g = new THREE.Group(), corpo = new THREE.Mesh(this.geo[id], mat), mb = esmalte({ chave: 'base', u: { uCor: { value: lin(cor) } }, decl: '', }), bs = new THREE.Mesh(NO_CHAO[id] ? this.bases[id] ||= fazBase(NO_CHAO[id]) : this.base, mb);
    const antes = mb.onBeforeCompile; mb.onBeforeCompile = s => { antes(s); s.fragmentShader = s.fragmentShader.replace('varying vec4 vM;', 'uniform vec3 uCor;varying vec4 vM;').replace('float asp=vM.x;', 'if(vM.w>1.5)diffuseColor.rgb*=uCor;float asp=vM.x;').replace('if(vM.z>0.){', 'if(vM.w>1.5)totalEmissiveRadiance+=uCor*mix(.05,.22,uNoite);else if(vM.z>0.){') }; mb.clearcoat = .6;
    corpo.customDepthMaterial = prof; corpo.position.y = BASE_H; corpo.castShadow = corpo.receiveShadow = bs.castShadow = bs.receiveShadow = true; const tudo = new THREE.Group(); tudo.add(corpo, bs); g.add(tudo); this.mats.push(mat, mb, prof);
    return { id, jeito, dura, g, tudo, corpo, bs, u, mat, mb, vida: { t: 0, bate: 0, fase: 0, roda: 0, alt: 0 }, cor(c) { mb.userData.u.uCor.value.copy(lin(c)) }, forma(nova) { if (nova) corpo.geometry = nova } }
  }
  larga() { for (const g of [...Object.values(this.geo), ...Object.values(this.leve)]) g.dispose(); this.base.dispose(); Object.values(this.bases).forEach(g => g.dispose()); this.mats.forEach(m => m.dispose()) }
}

// ───────── movimento. p = {o, x, y, z, s, ry, casa, preso, livre, t}, o mesmo objeto de peão que mundo.js já usa.
// ctx: rel (Relogio), poe(p), olhar(casa), poeira(x,y,z,n,f), sombra()
export function movimentos({ rel, poe, olhar, poeira = () => { }, sombra = () => { } }) {
  const dobra = p => p.o.u.uDobra.value, amassa = (p, v) => { p.o.u.uAmassa.value = v }, volta = a => ((a + PI) % TAU + TAU) % TAU - PI;
  const corpo = (p, x = 0, z = 0, y = 0) => { const c = p.o.corpo; c.rotation.set(x, 0, z); c.position.y = BASE_H + y };
  const parado = p => { corpo(p); p.o.tudo.rotation.x = p.o.tudo.rotation.z = 0; amassa(p, 0) };
  const sai = u => u * u * (2 - u), chega = u => 1 - sai(1 - u); // arranca e freia com a mesma velocidade de cruzeiro nas pontas
  const giraAte = (p, r0, dir) => { const d = volta(dir - r0); return u => { p.ry = r0 + d * u } };
  const cruza = { asa: .40, voa: .58, sobe: .78 };

  // uma casa por chamada. Mesma assinatura e mesmos tempos do salto de antes
  async function salto(p, x, z, s, y, dur, alto, prim, ult) {
    const j = p.o.jeito, V = p.o.vida, a = { x: p.x, y: p.y, z: p.z, s: p.s, ry: p.ry }, dir = Math.atan2(x - a.x, z - a.z), pula = max(0, alto - .30), dist = Math.hypot(x - a.x, z - a.z);
    const chao = p.o.dura || j === 'asa' || j === 'desliza';
    if (prim) { V.alt = V.inc = V.u0 = 0; const g = giraAte(p, a.ry, dir); await rel.vai(.13, u => { g(u * .9); if (chao && p.o.dura) corpo(p, j === 'roda' ? .05 * u : 0, 0, 0), amassa(p, -.06 * sin(u * PI * .5)); else { amassa(p, -.20 * sin(u * PI * .5)); dobra(p).y = .18 * u } poe(p) }, E.out2) }
    const r0 = p.ry, curva = volta(dir - r0), gira = giraAte(p, r0, dir), em = u => { p.x = mix(a.x, x, u); p.z = mix(a.z, z, u); p.s = mix(a.s, s, u) };
    if (!chao) { // bichos, unicórnio e boto: arco de salto
      const ap = j === 'mergulha' ? 1.35 : j === 'galopa' ? 1.12 : 1, inc = j === 'mergulha' ? .40 : j === 'galopa' ? .26 : .13, seco = prim || ult ? 1 : .8;
      await rel.vai(dur, u => { em(u); p.y = mix(a.y, y, u) + 4 * u * (1 - u) * alto * ap; gira(min(1, u * 2.5)); amassa(p, .17 * cos(u * TAU) * (u < .5 ? .9 : .5) + (u > .88 ? -(u - .88) * 1.6 : 0)); dobra(p).y = mix(.16, -.14, u); p.o.tudo.rotation.x = -cos(u * PI) * inc * seco * (j === 'salta' ? -1 : 1) * (j === 'salta' ? 1 : sin(u * PI) * .6 + .4); poe(p); sombra() }, E.lin); p.o.tudo.rotation.x = 0; poeira(x, y, z, ult ? 9 : 3, .3)
    } else if (j === 'desliza') { // boitatá: serpenteia rente ao chão
      await rel.vai(dur, u => { const w = sin((V.fase + u) * PI); em(prim ? sai(u) : ult ? chega(u) : u); p.y = mix(a.y, y, u) + .05 * sin(u * PI) + 4 * u * (1 - u) * pula; gira(min(1, u * 2)); p.o.tudo.rotation.z = w * .13; dobra(p).x = -w * .42; dobra(p).z = -w * .22; dobra(p).y = -.10; amassa(p, .05 * cos(u * TAU)); poe(p); sombra() }, E.lin); V.fase++; p.o.tudo.rotation.z = 0; if (ult) poeira(x, y, z, 9, .3)
    } else if (cruza[j]) { // quem voa: sobe na saída, mantém a altura, plana e pousa
      const H = (cruza[j] + pula) * (prim && ult ? .7 : 1), h0 = V.alt; V.bate = 1; const rola = lim(-curva * (j === 'sobe' ? .1 : .4), -.32, .32);
      await rel.vai(dur, u => { em(prim && ult ? E.io(u) : prim ? sai(u) : ult ? chega(u) : u); V.alt = prim && ult ? H * sin(u * PI) : ult ? h0 * (1 - E.io(u)) : mix(h0, H, E.out2(u)); p.y = mix(a.y, y, u) + V.alt; gira(min(1, u * 1.6)); const inc = prim ? mix(-.05, j === 'voa' ? -.20 : .16, sin(u * PI * .5)) : ult ? (j === 'voa' ? -.22 : -.26) * sin(u * PI) : j === 'voa' ? 0 : j === 'sobe' ? .10 : .20, k = 1 - exp(-u * 4); p.o.tudo.rotation.x = ult && u === 1 ? 0 : mix(V.inc || 0, inc, k); p.o.tudo.rotation.z = rola * sin(u * PI); if (u === 1) V.inc = inc; if (!p.o.dura) dobra(p).y = -.16; else if (j === 'sobe') dobra(p).w = .07 * sin(u * PI); amassa(p, ult && u > .85 ? -(u - .85) * .8 : .04); poe(p); sombra() }, E.lin); if (ult) { V.alt = 0; V.bate = .25; V.inc = 0; p.o.tudo.rotation.x = p.o.tudo.rotation.z = 0; poeira(x, y, z, 10, .35) }
    } else { // carro, moto e barco: chão, com arrancada, curva deitada e freada
      const moto = p.o.id === 'moto', mar = j === 'navega', deita = lim(-curva * (moto ? .6 : mar ? .08 : -.12), mar ? -.1 : -.42, mar ? .1 : .42);
      await rel.vai(dur, u => { em(prim && ult ? E.io(u) : prim ? sai(u) : ult ? chega(u) : u); V.roda += dist * (u - (V.u0 || 0)) / .16 * 1.0; V.u0 = u === 1 ? 0 : u; const ar = 4 * u * (1 - u) * pula; p.y = mix(a.y, y, u) + ar; gira(min(1, u * 1.8)); const inc = (prim ? -(moto ? .42 : mar ? .20 : .13) * sin(u * PI * (ult ? 1 : .75)) : mar ? -.09 : 0) + (ult && !prim ? (moto ? .16 : .11) * sin(u * PI * .5) : 0) + (pula ? -cos(u * PI) * .28 : 0), bal = mar ? .10 * sin((V.fase + u) * PI) : 0; corpo(p, inc, deita * sin(u * PI) + bal, abs(inc) * .20 + (mar ? .03 * sin(u * PI) : .012 * abs(sin(u * PI * 3)))); amassa(p, pula && u > .85 ? -.08 : 0); poe(p); sombra() }, E.lin); V.fase++; if (mar || ult || prim) poeira(x, y, z, ult ? 9 : 4, .32)
    }
    if (!ult) { if (!chao) amassa(p, 0); return }
    // acomoda: assenta amassando e vira para onde a casa olha
    const i0 = p.o.corpo.rotation.x; await rel.vai(.34, u => { const q = exp(-u * 5) * cos(u * 15); if (p.o.dura) { corpo(p, (i0 || .07) * q, .05 * exp(-u * 4) * sin(u * 13), abs(i0 * q) * .20); amassa(p, -.10 * q) } else { corpo(p, i0 * q); amassa(p, -.24 * q); dobra(p).y = -.12 * q; dobra(p).x *= 1 - u; dobra(p).z *= 1 - u } dobra(p).w *= 1 - u; p.ry = dir + volta(olhar(p.casa) - dir) * E.io(u); poe(p); sombra() }, E.lin); corpo(p); amassa(p, 0)
  }

  const comemora = async (p, vezes = 2) => {
    if (!p) return; p.livre = false; const y = p.y, r = p.ry, j = p.o.jeito, V = p.o.vida, alto = { asa: .62, voa: .85, sobe: .85, roda: .26, navega: .20, desliza: .34, mergulha: .62, galopa: .50 }[j] || .42; V.bate = 1;
    for (let k = 0; k < vezes; k++) { const fim = k === vezes - 1, d = j === 'voa' || j === 'sobe' ? .62 : j === 'roda' ? .55 : .42, sg = k % 2 ? 1 : -1; await rel.vai(d, u => {
      const h = sin(u * PI); p.y = y + (cruza[j] ? E.io(min(1, h * 1.15)) : 4 * u * (1 - u)) * alto; p.ry = r + (fim ? TAU * E.io(u) * (j === 'roda' ? 2 : 1) : h * .4 * sg);
      if (j === 'voa' && fim) { const g = -TAU * E.io(u); corpo(p, g, 0, .43 * (1 - cos(g))); p.o.corpo.position.z = -.43 * sin(g) } // laço completo no ar
      else if (p.o.dura) { corpo(p, (j === 'sobe' ? 0 : -.30) * h, .16 * sin(u * TAU) * sg, .08 * h); V.roda += .35; amassa(p, .08 * sin(u * TAU)) } else { if (j === 'mergulha') p.o.tudo.rotation.x = -cos(u * PI) * .5 * h; amassa(p, .15 * sin(u * TAU) - (u > .9 ? .1 : 0)); dobra(p).y = -.28 * h; if (j === 'desliza') dobra(p).x = sin(u * TAU) * .5 }
      poe(p); sombra() }, E.lin) }
    p.y = y; p.ry = r; p.o.corpo.position.z = 0; parado(p); poe(p); await rel.vai(.2, u => amassa(p, -.14 * sin(u * PI))); V.bate = .25; p.livre = true
  };
  const triste = async p => {
    if (!p) return; p.livre = false; const c = p.o.dura, j = p.o.jeito, V = p.o.vida; V.bate = 0; const cai = u => { if (c) { corpo(p, .10 * u, (j === 'navega' ? .16 : .05) * u, 0); amassa(p, -.15 * u); if (j === 'sobe') dobra(p).w = .16 * u } else { dobra(p).y = .42 * u; amassa(p, -.09 * u) } V.asa = -.55 * u; sombra() };
    await rel.vai(.35, cai); if (c) poeira(p.x, p.y + .5, p.z, 7, .25); await rel.vai(.7, u => { dobra(p).x = sin(u * TAU * 1.5) * (c ? .20 : .30) * (1 - u * .4); if (c) corpo(p, .10, (j === 'navega' ? .16 : .05) * cos(u * TAU), 0); sombra() }); await rel.vai(.3, u => { cai(1 - u); dobra(p).x = 0 }); parado(p); V.asa = 0; dobra(p).w = 0; V.bate = .25; p.livre = true
  };

  // chamada a cada quadro, para toda peça em jogo. vez: é a vez dela; ocioso: nenhuma animação correndo
  function vive(p, dt, vez, ocioso) {
    const o = p.o, V = o.vida, g = o.u.uPg.value; p.t += dt; V.t += dt; const alvo = p.livre ? p.preso ? 0 : vez ? .45 : .16 : V.bate; V.b = (V.b || 0) + (alvo - (V.b || 0)) * (1 - exp(-dt * 9));
    // peças móveis: asas, nadadeiras, rodas e hélice
    if (o.jeito === 'asa' || o.id === 'boto') { V.f = (V.f || 0) + dt * (5 + V.b * 24) * (o.id === 'boto' ? .6 : 1); const w = sin(V.f) * V.b * .72 + .10 * V.b + (V.asa || 0) + (p.preso && p.livre ? -.4 : 0); g.x = w; g.y = -w } else if (o.jeito === 'roda') { g.x = g.y = V.roda % TAU } else if (o.jeito === 'voa') { V.h = ((V.h || 0) + dt * (vez || !p.livre ? 26 : 2.2) * (p.preso ? 0 : 1)) % TAU; g.x = V.h; g.y = V.roda % TAU }
    if (!p.livre || !ocioso) return; const d = dobra(p), k = 1 - exp(-dt * 3), ol = sin(p.t * .37) * sin(p.t * .83 + 1), pr = p.preso;
    d.x += ((pr ? sin(p.t * .9) * .3 : ol * (vez ? .5 : .28)) - d.x) * k; d.y += ((pr ? .30 : sin(p.t * .6) * .04) - d.y) * k; d.z += (sin(p.t * .5 + 2) * .07 - d.z) * k; d.w += (0 - d.w) * k; amassa(p, sin(p.t * 2.1) * .007 + (pr ? -.03 : 0));
    if (o.jeito === 'navega') corpo(p, sin(p.t * 1.3) * .035, sin(p.t * .9 + 1) * .055 * (pr ? .4 : 1), sin(p.t * 1.7) * .008); else if (o.jeito === 'roda') corpo(p, 0, vez && !pr ? sin(p.t * 38) * .0035 : 0); else if (o.jeito === 'sobe') corpo(p, 0, sin(p.t * .8) * .03, pr ? 0 : .03 + sin(p.t * 1.1) * .03); else corpo(p)
  }
  return { salto, comemora, triste, vive, parado, dobra, amassa }
}
