// Monta um personagem jogável a partir do GLB: material anime, traço único, olhos, rig e movimentos.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { materialAnime, materialContorno, normaisSoldadas, coresTraco, CHAMAS } from './material.js';
import { criaRosto, aspecto, EXPR, BOCA, PISCADELA } from './olhos.js';
import { Rig, Tocador, compilaMov, passadaDe, POS } from './mecanismo.js';
import { criaFogo } from './fogo.js';
import { criaVara, criaAr, criaCentelhas } from './aderecos.js';
import { abre, apruma } from './poses/comum.js';
import PISO from './poses/piso.js';
import curupira from './poses/curupira.js';
import kitsune from './poses/kitsune.js';
import mula from './poses/mula.js';
import tengu from './poses/tengu.js';
import boitata from './poses/boitata.js';
import caipora from './poses/caipora.js';
import kappa from './poses/kappa.js';
import tanuki from './poses/tanuki.js';

/** Elenco: para um personagem novo, basta um arquivo em poses/ com { base, movs, chama } e uma linha aqui (ou registra()). */
export const ELENCO = { curupira, mula, caipora, kitsune, boitata, tengu, kappa, tanuki };
export function registra(id, poses) { ELENCO[id] = poses; }

function juntaTraco(ms, esqueleto, bind) { // uma malha só para traço e sombra: 1 desenho em vez de um por material
  let N = 0, I = 0; for (const m of ms) { N += m.geometry.attributes.position.count; I += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; }
  const P = new Float32Array(N * 3), Q = new Float32Array(N * 3), C = new Uint8Array(N * 4), SI = new Uint16Array(N * 4), SW = new Float32Array(N * 4), ix = new Uint32Array(I); let v = 0, k = 0;
  const G4 = ['getX', 'getY', 'getZ', 'getW'];
  for (const m of ms) {
    const g = m.geometry, a = g.attributes, n = a.position.count, inv = bind.clone().invert().multiply(m.bindMatrix), p = new THREE.Vector3();
    Q.set(normaisSoldadas(g), v * 3); C.set(coresTraco(g, m.material, m.userData.tinta || '#1A1030'), v * 4);
    for (let i = 0; i < n; i++) { p.fromBufferAttribute(a.position, i).applyMatrix4(inv).toArray(P, (v + i) * 3); G4.forEach((f, c) => { SI[(v + i) * 4 + c] = a.skinIndex[f](i); SW[(v + i) * 4 + c] = a.skinWeight[f](i); }); }
    if (g.index) for (let i = 0; i < g.index.count; i++) ix[k++] = g.index.getX(i) + v; else for (let i = 0; i < n; i++) ix[k++] = v + i;
    v += n;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normalC', new THREE.BufferAttribute(Q, 3)); g.setAttribute('corT', new THREE.BufferAttribute(C, 4, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const o = new THREE.SkinnedMesh(g, materialContorno({ espessura: 3 })); o.bind(esqueleto, bind); o.frustumCulled = false; o.castShadow = true; o.userData.traco = true; o.name = 'traco'; return o;
}
// Junta malhas do mesmo esqueleto numa só (mesmo material, ou rosto): um desenho no lugar de vários.
function juntaMalhas(ms, esqueleto, bind, mat, nome, qual) {
  let N = 0, I = 0; for (const m of ms) { N += m.geometry.attributes.position.count; I += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; }
  const g = new THREE.BufferGeometry(), ix = new Uint32Array(I), cv = ms.every(m => m.geometry.attributes.color), F = { position: new Float32Array(N * 3), normal: new Float32Array(N * 3), uv: new Float32Array(N * 2), skinWeight: new Float32Array(N * 4) }, SI = new Uint16Array(N * 4), Q = qual && new Float32Array(N), C = cv && new Float32Array(N * 3); let v = 0, k = 0; const G4 = ['getX', 'getY', 'getZ', 'getW'], p = new THREE.Vector3(), M = new THREE.Matrix4(), M3 = new THREE.Matrix3();
  ms.forEach((m, n) => { const a = m.geometry.attributes, c = a.position.count; M.copy(bind).invert().multiply(m.bindMatrix); M3.getNormalMatrix(M); if (!a.normal) m.geometry.computeVertexNormals();
    for (let i = 0; i < c; i++) { p.fromBufferAttribute(a.position, i).applyMatrix4(M).toArray(F.position, (v + i) * 3); p.fromBufferAttribute(m.geometry.attributes.normal, i).applyMatrix3(M3).normalize().toArray(F.normal, (v + i) * 3); if (a.uv) { F.uv[(v + i) * 2] = a.uv.getX(i); F.uv[(v + i) * 2 + 1] = a.uv.getY(i); } if (cv) { C[(v + i) * 3] = a.color.getX(i); C[(v + i) * 3 + 1] = a.color.getY(i); C[(v + i) * 3 + 2] = a.color.getZ(i); } if (Q) Q[v + i] = qual[n]; G4.forEach((f, j) => { SI[(v + i) * 4 + j] = a.skinIndex[f](i); F.skinWeight[(v + i) * 4 + j] = a.skinWeight[f](i); }); }
    if (m.geometry.index) for (let i = 0; i < m.geometry.index.count; i++) ix[k++] = m.geometry.index.getX(i) + v; else for (let i = 0; i < c; i++) ix[k++] = v + i; v += c; });
  for (const n in F) g.setAttribute(n, new THREE.BufferAttribute(F[n], n === 'uv' ? 2 : n === 'skinWeight' ? 4 : 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); if (Q) g.setAttribute('qual', new THREE.BufferAttribute(Q, 1)); if (cv) g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const o = new THREE.SkinnedMesh(g, mat); o.name = nome; o.frustumCulled = false; ms[0].parent.add(o); o.position.copy(ms[0].position); o.quaternion.copy(ms[0].quaternion); o.scale.copy(ms[0].scale); o.updateMatrixWorld(true); o.bind(esqueleto, bind); for (const m of ms) { m.removeFromParent(); m.geometry.dispose(); } return o;
}
// Peças rígidas penduradas num osso (lança, lanterna) viram SkinnedMesh do mesmo esqueleto, e a arma ganha osso próprio na empunhadura.
const daPeca = (n, tipo) => tipo === 'cabo' ? n.startsWith('lanterna_cabo') : n.startsWith(tipo) && !n.startsWith('lanterna_cabo');
function prendePecas(modelo) {
  modelo.updateMatrixWorld(true); const sk = []; modelo.traverse(o => { if (o.isSkinnedMesh) sk.push(o); }); if (!sk.length) return;
  const E = sk[0].skeleton, bind = sk[0].bindMatrix, ossos = E.bones.slice(), invs = E.boneInverses.map(m => m.clone()), pecas = [];
  modelo.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) { let b = o.parent; while (b && !b.isBone) b = b.parent; if (b && ossos.includes(b)) pecas.push([o, b]); } }); if (!pecas.length) return;
  const V = new THREE.Vector3(), novos = {}, mundo = pecas.map(([o]) => { const p = o.geometry.attributes.position, l = []; for (let i = 0; i < p.count; i++) l.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return l; });
  for (const tipo of ['lanca', 'cabo', 'lanterna', 'pente', 'leque']) {
    if (ossos.some(b => b.name === tipo)) continue; const l = pecas.map(([o, b], i) => daPeca(o.name, tipo) && [mundo[i], b]).filter(Boolean); if (!l.length) continue;
    const pai = l[0][1], m = new THREE.Vector3().setFromMatrixPosition(pai.matrixWorld), vs = l.flatMap(x => x[0]), pv = new THREE.Vector3();
    if (tipo === 'lanterna') { pv.copy(vs[0]); for (const v of vs) if (v.y > pv.y) pv.copy(v); } else { let n = 0; for (const v of vs) if (Math.abs(v.y - m.y) < .5) { pv.add(v); n++; } pv.multiplyScalar(1 / Math.max(1, n)); pv.y = m.y; }
    if (tipo === 'cabo') pv.copy(m); const b = new THREE.Bone(); b.name = tipo; pai.worldToLocal(b.position.copy(pv)); pai.add(b); b.updateMatrixWorld(true); novos[tipo] = b; ossos.push(b); invs.push(b.matrixWorld.clone().invert().multiply(sk[0].matrixWorld).multiply(bind.clone().invert()));
  }
  const lt = ossos.find(b => b.name === 'lanterna'); if (novos.cabo && lt && lt.parent === novos.cabo.parent) novos.cabo.attach(lt); // guardar o cabo guarda a lanterna junto
  const esq = new THREE.Skeleton(ossos, invs), base = sk[0];
  for (const m of sk) if (m.skeleton.bones.every((b, i) => b === ossos[i])) m.bind(esq, m.bindMatrix);
  for (const [o, b0] of pecas) { // vértices para o espaço da malha base: v_base = bind^-1 * (matriz base)^-1 * mundo
    const b = Object.entries(novos).find(([t, n]) => daPeca(o.name, t) && n.parent === b0)?.[1] || b0, g = o.geometry.clone(), M = base.matrixWorld.clone().invert().multiply(o.matrixWorld), n = g.attributes.position.count; g.applyMatrix4(M);
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), k = ossos.indexOf(b); for (let i = 0; i < n; i++) { si[i * 4] = k; sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const s = new THREE.SkinnedMesh(g, o.material); s.name = o.name; base.parent.add(s); s.position.copy(base.position); s.quaternion.copy(base.quaternion); s.scale.copy(base.scale); s.updateMatrixWorld(true); s.bind(esq, bind); o.removeFromParent();
  }
}
// UV das placas sempre com u para +X e v para cima; UV da chama com v=0 na raiz. O glTF guarda v invertido, então conferimos pela geometria.
function aumenta(m, k) { // olhos maiores: a placa cresce em torno do próprio centro e avança um pouco para não entrar no rosto
  const g = m.geometry = m.geometry.clone(), p = g.attributes.position; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), o = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { o[i * 3] = c.x + (p.getX(i) - c.x) * k; o[i * 3 + 1] = c.y + (p.getY(i) - c.y) * k; o[i * 3 + 2] = p.getZ(i) + .004; } g.setAttribute('position', new THREE.BufferAttribute(o, 3));
}
function ajeitaUV(m, soV) {
  const g = m.geometry, p = g.attributes.position, uv = g.attributes.uv; if (!uv) { g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2).fill(.5), 2)); return; }
  const n = p.count, md = f => { let s = 0; for (let i = 0; i < n; i++) s += f(i); return s / n; }, U = i => uv.getX(i), W = i => uv.getY(i), X = i => p.getX(i), Y = i => p.getY(i), cov = (a, b) => { const x = md(a), y = md(b); return md(i => (a(i) - x) * (b(i) - y)); };
  const fu = !soV && cov(U, X) < 0, fv = soV ? soV === 'glb' : cov(W, Y) < 0; if (!fu && !fv) return;
  const o = new Float32Array(n * 2); for (let i = 0; i < n; i++) { o[i * 2] = fu ? 1 - U(i) : U(i); o[i * 2 + 1] = fv ? 1 - W(i) : W(i); } g.setAttribute('uv', new THREE.BufferAttribute(o, 2));
}
/** Retira da malha as partes presas aos ossos que casam com `re` (o Boitatá não tem braços). */
function amputa(modelo, re) {
  modelo.traverse(o => { if (!o.isSkinnedMesh || !o.geometry.index) return; const g = o.geometry = o.geometry.clone(), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, fora = new Set(o.skeleton.bones.map((b, i) => re.test(b.name) ? i : -1)), F = ['getX', 'getY', 'getZ', 'getW'], n = si.count, sai = new Uint8Array(n);
    for (let i = 0; i < n; i++) { let w = 0; for (const f of F) if (fora.has(si[f](i))) w += sw[f](i); sai[i] = w > .5 ? 1 : 0; }
    const ix = g.index.array, novo = []; for (let i = 0; i < ix.length; i += 3) if (sai[ix[i]] + sai[ix[i + 1]] + sai[ix[i + 2]] < 1) novo.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(novo); });
}
/** Normais contínuas: junta as faces de um mesmo ponto quando a dobra é menor que uns 65 graus. Tira o aspecto facetado e conserva as quinas de verdade. */
function normaisLisas(g) {
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, o = new Float32Array(N * 3), M = new Map();
  for (let i = 0; i < N; i++) { const c = Math.round(p.getX(i) * 5000) + '_' + Math.round(p.getY(i) * 5000) + '_' + Math.round(p.getZ(i) * 5000), l = M.get(c); l ? l.push(i) : M.set(c, [i]); }
  for (const l of M.values()) for (const i of l) { let x = 0, y = 0, z = 0; const a = n.getX(i), b = n.getY(i), c = n.getZ(i); for (const j of l) { const u = n.getX(j), v = n.getY(j), w = n.getZ(j); if (a * u + b * v + c * w > .42) { x += u; y += v; z += w; } } const q = Math.hypot(x, y, z) || 1; o[i * 3] = x / q; o[i * 3 + 1] = y / q; o[i * 3 + 2] = z / q; }
  return o;
}
let _disco = null, _tx = null; const discoSombra = () => _disco || (_disco = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2));
function matPisa() { if (!_tx) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), G = g.createRadialGradient(64, 64, 4, 64, 64, 64); G.addColorStop(0, 'rgba(8,16,38,1)'); G.addColorStop(.45, 'rgba(8,16,38,.72)'); G.addColorStop(1, 'rgba(8,16,38,0)'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); _tx = new THREE.CanvasTexture(c); _tx.encoding = THREE.sRGBEncoding; } return new THREE.MeshBasicMaterial({ map: _tx, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); }
// proporção de personagem de jogo: cabeça, mãos e pés maiores que no modelo
const PORTE = { curupira: [1.20, 1.18], mula: [1.16, 1], caipora: [1.20, 1.16], kitsune: [1.17, 1.16], tengu: [1.14, 1.14], boitata: [1.16, 1], kappa: [1.12, 1.14], tanuki: [1.12, 1.16] };
let semente = 7;
export async function criaPersonagem(id, glb, { recebeSombra = true, traco = true } = {}) {
  id = id.replace(/_leve$/, ''); const def = ELENCO[id]; if (!def) throw new Error('personagem sem poses: ' + id);
  const modelo = glb && glb.isObject3D ? glb : (await new GLTFLoader().parseAsync(glb, '')).scene;
  const obj = new THREE.Group(); obj.name = id; obj.add(modelo); obj.updateMatrixWorld(true); if (def.semBracos) amputa(modelo, /^(ombro|braco|antebraco|mao|dedos|polegar)_/); prendePecas(modelo);
  const rig = new Rig(obj, def), tempo = { value: 0 }, pulso = { value: 1 }, batida = { value: new THREE.Vector4(0, 0, 0, 9) }; let ms = [];
  modelo.traverse(o => { if (o.isMesh) ms.push(o); });
  const porCor = new Map(); let esq = null, bind = null;
  for (const m of ms) if (m.isSkinnedMesh) {
    m.frustumCulled = false; if (!esq) { esq = m.skeleton; bind = m.bindMatrix; }
    else if (m.skeleton !== esq && m.skeleton.bones.length === esq.bones.length && m.skeleton.bones.every((b, i) => b === esq.bones[i])) { m.skeleton.dispose(); m.bind(esq, m.bindMatrix); }
  }
  // lugar da boca no espaço da cabeça, para o ar do sopro sair do lugar certo
  const lugarBoca = (() => { const c = new THREE.Vector3(), b = new THREE.Box3(), cab = rig.b.cabeca; for (const m of ms) if (/^boca/.test(m.name)) { m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox); if (m.isSkinnedMesh) b.applyMatrix4(m.bindMatrix); b.getCenter(c); c.z = b.max.z; return c.sub(cab ? cab.p0 : c); } return c.set(0, .10, .16); })();
  const comFogo = !!def.fogo || def.chama === 'mula', luzFogo = { value: new THREE.Vector4() }, faixaY = m => { const p = m.geometry.attributes.position; let a = 1e9, b = -1e9; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getY(i)); b = Math.max(b, p.getY(i)); } return [a + (b - a) * .30, b]; };
  const pintados = [], face = [], qual = []; let asp = 1, mascara = null;
  for (const m of ms) {
    const velho = m.material, nome = (velho.name || m.name || '').toLowerCase().replace(/[._]\d+$/, ''), on = m.name.toLowerCase(), boca = on.startsWith('boca_placa');
    if (boca || nome.startsWith('olho') || on.startsWith('olho_')) { ajeitaUV(m); if (!boca) { if (def.olhoEscala) aumenta(m, def.olhoEscala); asp = aspecto(m); } face.push(m); qual.push(boca ? 2 : on.includes('_d') ? 1 : 0); continue; }
    const tipo = nome.startsWith('chama') ? 'chama' : nome === 'escama_capelo' ? 'capelo' : nome.split('_')[0], ch = tipo + '|' + velho.uuid, em = velho.emissiveMap && tipo !== 'chama' && tipo !== 'papel' ? velho.emissiveMap : null;
    if (m.geometry.attributes.normal && tipo !== 'chama') m.geometry.setAttribute('normal', new THREE.BufferAttribute(normaisLisas(m.geometry), 3));
    m.material = porCor.get(ch) || materialAnime({ tipo: def.troca && def.troca[tipo] || tipo, ...(def.tintas && def.tintas[tipo]), map: velho.map, cor: velho.color, emissiveMap: em, pulso, luzFogo: comFogo ? luzFogo : null, faixaFogo: def.fogo && tipo === 'cabelo' ? faixaY(m) : null, batida: tipo === 'barriga' ? batida : null, ...(nome === 'agua_esfera' ? { agua: 2 } : null), vertexColors: !!m.geometry.attributes.color, side: velho.side, cores: def.chama || 'brasa', tempo, alphaTest: velho.alphaTest, fogo: tipo === 'cabelo' && def.fogo ? 1 : 0 });
    porCor.set(ch, m.material); m.material.name = nome; m.receiveShadow = recebeSombra; m.castShadow = false;
    if (tipo === 'chama') { ajeitaUV(m, glb && glb.isObject3D ? 'obj' : 'glb'); const c = CHAMAS[def.chama || 'brasa']; m.material.color.copy(materialAnime({ cor: c[3] }).color); m.userData.tinta = def.chama === 'fatuo' ? '#06323E' : '#4A0C1E'; }
    if (m.isSkinnedMesh && m.skeleton === esq) pintados.push(m);
  }
  const doRosto = face.length ? criaRosto(id, asp, qual.includes(2)) : null, rosto = doRosto && doRosto.mat; if (face.length) { const r = juntaMalhas(face, esq, bind, rosto, 'rosto', qual); r.renderOrder = 3; if (def.chama === 'mula') { r.geometry.computeBoundingBox(); mascara = r.geometry.boundingBox.getCenter(new THREE.Vector3()); } ms = ms.filter(m => !face.includes(m)); ms.push(r); }
  let malhaTraco = null; if (traco && pintados.length) { malhaTraco = juntaTraco(pintados, esq, bind); pintados[0].parent.add(malhaTraco); }
  for (const mat of new Set(pintados.map(m => m.material))) { const l = pintados.filter(m => m.material === mat); if (l.length < 2) continue; const o = juntaMalhas(l, esq, bind, mat, l[0].name); o.receiveShadow = recebeSombra; ms = ms.filter(m => !l.includes(m)); ms.push(o); }
  { const [cb, mo] = PORTE[id] || [1.15, 1.12]; if (rig.b.cabeca) rig.b.cabeca.o.scale.setScalar(cb); for (const l of ['mao_e', 'mao_d']) if (rig.b[l]) rig.b[l].o.scale.setScalar(mo); }
  const movs = {}; for (const k in def.movs) { movs[k] = compilaMov(abre(k, apruma(k, def.movs[k], def), def), def.base); movs[k].piso = PISO[id] && PISO[id][k] || null; }
  const toc = new Tocador(rig, movs); let rnd = semente = (semente * 1103515245 + 12345) % 2147483648; const sorte = () => (rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648;
  let fixa = null, piscaEm = 1 + sorte() * 2, pisca = -1, alvo = null;
  const suave = { x: 0, y: 0 }, tmp = new THREE.Vector3();
  const expr = () => fixa || toc.expr;
  let e0 = '', i0 = 0, b0 = 0, pc = false; // só separa o texto da expressão quando ela muda
  function pintaRosto() {
    const x = expr(); if (x !== e0) { e0 = x; const [e, eb = e] = x.split('/'); pc = e === PISCADELA; i0 = pc ? 0 : Math.max(0, EXPR.indexOf(e)); b0 = BOCA[pc && eb === e ? 'feliz' : eb] ?? 0; }
    if (!rosto) return; let i = i0; if (pisca >= 0 && !pc && (i === 0 || i === 2 || i === 6)) i = pisca < .04 || pisca > .13 ? 6 : 5; const u = rosto.uniforms;
    u.uE.value.set(pc ? 1 : i, i); u.uI.value = 2 * EXPR.length + (i === 4 ? 2 : i === 3 ? 1 : 0); u.uO.value.set(suave.x * .15, suave.y * .09); u.uB.value = b0;
  }
  let vara = null, ar = null, tAd = 0;
  const outroNaMao = () => { for (let i = 0; i < rig.props.length; i++) if (!vara || rig.props[i] !== vara.p) return true; return false; };
  function aderecos(dt) {
    tAd += dt; const m = toc.m || {}, quer = !!m.vara && !rig.quad && !def.semBracos && !outroNaMao();
    if (quer && !vara) { vara = criaVara(api.altura); vara.p = { obj: vara.obj, mao: 'e', palma: undefined }; }
    if (vara) { const tem = rig.props.includes(vara.p); if (quer && !tem) { rig.props.push(vara.p); obj.add(vara.obj); rig.ossos.vara_ponta = vara.ponta; rig.aplica(toc.a, 0, toc.rel, toc.olhar); } else if (!quer && tem) { rig.props.splice(rig.props.indexOf(vara.p), 1); vara.obj.removeFromParent(); delete rig.ossos.vara_ponta; } if (quer) vara.move((toc.fase || 0) * 2, tAd); }
    const f = m.ar ? ((toc.fase || 0) - m.ar[0]) / (m.ar[1] - m.ar[0]) : -1;
    if (f > 0 && f < 1 && !ar) { ar = criaAr(rig.quad ? 1.7 : api.altura); obj.add(ar.obj); }
    if (ar) { if (f > 0 && f < 1 && rig.b.cabeca) ar.obj.position.copy(lugarBoca).applyQuaternion(rig.b.cabeca.d).add(rig.b.cabeca.pos).applyMatrix4(rig.R); ar.move(f); }
  }
  // ritmo da corrida: devagar encurta a passada, depressa acelera e alonga um pouco. A sola acompanha o chão nos dois casos
  let ritmoA = 1, ritmoS = -1;
  function poeRitmo(r) { const pz = toc.m.pisada, k = !pz ? 1 : r < 1 ? Math.max(.42, Math.sqrt(r)) : Math.min(1.12, 1 + (r - 1) * .3), voo = pz && r > 1 ? Math.max(.60, 1 - (r - 1) * .36) : 1; toc.amp = k; toc.voo = voo; toc.vel = Math.min(2.1, r * voo / k); } // mais depressa: menos tempo no chão, mais voo
  // o corpo sente o caminho: inclina para dentro da curva, joga o peso na arrancada e na freada
  let yaw0 = null, vf0 = 0; const lim = (x, m) => x < -m ? -m : x > m ? m : x;
  function corpoVivo(dt) {
    const corre = toc.nome === 'corre'; if (!corre) { ritmoS = -1; } else if (dt > 0) { if (ritmoS < 0) ritmoS = ritmoA; ritmoS += (ritmoA - ritmoS) * (1 - Math.exp(-dt * 14)); poeRitmo(ritmoS); }
    if (!(dt > 0)) return; const e = obj.matrixWorld.elements, yaw = Math.atan2(e[8], e[10]), v = rig.vm, S = Math.hypot(e[8], e[10]) || 1; let w = 0; if (yaw0 !== null) { w = yaw - yaw0; w -= Math.PI * 2 * Math.round(w / Math.PI / 2); w /= dt; } yaw0 = yaw; rig.yawObj = yaw;
    const vf = (v.x * e[8] + v.z * e[10]) / S / S, k = 1 - Math.exp(-dt * 9); rig.velo = Math.hypot(v.x, v.z) / S; if (Math.abs(w) > 60) w = 0;
    const peso = corre ? 1 : toc.nome === 'parado' ? .3 : 0; rig.curva += (Math.tanh(w * Math.max(1, rig.velo) / 16) * peso - rig.curva) * k; rig.ace += (lim((vf - vf0) / dt / 26, 1) * peso - rig.ace) * k; vf0 = vf; if (Math.abs(rig.curva) < 1e-4) rig.curva = 0; if (Math.abs(rig.ace) < 1e-4) rig.ace = 0;
  }
  // fogo vivo: nasce na malha do cabelo ou da chama, no mundo, e deixa rastro
  const fogos = []; { const acha = r => ms.filter(m => r.test(m.material.name || '') || m.material.userData.anime === 'chama' && r.source === 'chama'), cab = rig.b.cabeca;
    if (def.fogo) for (const m of acha(/^cabelo/)) { const [a, b] = faixaY(m); fogos.push(criaFogo({ malha: m, n: 64, tam: .125, sobe: .56, vida: .50, halo: .14, filtro: v => v.y > a + (b - a) * .42 })); }
    for (const m of acha(/chama/)) { const mu = def.chama === 'mula'; fogos.push(criaFogo({ malha: m, cores: def.chama || 'brasa', n: mu ? 110 : 34, tam: mu ? .165 : .10, sobe: mu ? .62 : .5, vida: mu ? .52 : .55, halo: mu ? .22 : 0, filtro: mu && mascara ? v => v.z < mascara.z - .06 : null })); if (mu && mascara) m.material.userData.u.uMasc.value.set(mascara.x, mascara.y, mascara.z, .20); }
    for (const f of fogos) { f.obj.renderOrder = def.chama === 'mula' ? 2.5 : 2.8; obj.add(f.obj); } for (const m of ms) if (m.material.userData.anime === 'chama') m.renderOrder = 2.6; }
  // sombra de contato: disco macio no último chão firme, some quando o personagem sobe
  const pisa = new THREE.Mesh(discoSombra(), matPisa()); pisa.renderOrder = 2.2; pisa.frustumCulled = false; pisa.raycast = () => {}; pisa.name = 'pisa'; obj.add(pisa); let chaoY = null, yAnt = 0; const largo = rig.quad ? [.42, .78] : id === 'boitata' ? [.72, .66] : id === 'tanuki' ? [.62, .52] : [.44, .40];
  function assenta(dt) { const e = obj.matrixWorld.elements, y = e[13], S = Math.hypot(e[4], e[5], e[6]) || 1; if (chaoY === null || y < chaoY || dt > 0 && Math.abs(y - yAnt) < dt * .15) chaoY = y; yAnt = y; const h = Math.max(0, y - chaoY) / S, k = Math.max(0, 1 - h * .8); pisa.visible = k > .02; pisa.position.y = -h + .02 / S; pisa.scale.set(largo[0] * (1 + h * .25), 1, largo[1] * (1 + h * .25)); pisa.material.opacity = .62 * k; }
  { const TOM = { kappa: { pele: [.60, .80, .46], palha: [.86, .80, .72] }, boitata: { escama: [.62, .56, .60], escama_capelo: [.80, .72, .72] } }[id]; if (TOM) for (const m of ms) { const c = TOM[m.material.name]; if (c && m.material.color) m.material.color.setRGB(...c); } }
  const pFogo = new THREE.Vector3();
  function queima(dt) { if (!fogos.length) return; obj.updateWorldMatrix(true, false); obj.updateMatrixWorld(true); const e = obj.matrixWorld.elements, S = Math.hypot(e[4], e[5], e[6]), b = rig.ossos.cabeca; if (b) pFogo.setFromMatrixPosition(b.matrixWorld); pFogo.y += .22 * S; for (const f of fogos) f.move(dt, tempo.value, S, pFogo); luzFogo.value.set(pFogo.x, pFogo.y, pFogo.z, .95 + .12 * Math.sin(tempo.value * 11) + .08 * Math.sin(tempo.value * 17.3)); }
  const cent = def.centelhas && rig.b[def.centelhas.osso] ? criaCentelhas(def.centelhas) : null, pCent = new THREE.Vector3(); if (cent) obj.add(cent.obj);
  function luzes(dt) {
    pulso.value = toc.a[POS.brilho]; batida.value.w += dt;
    if (cent) { const b = rig.b[def.centelhas.osso], e = obj.matrixWorld.elements, o = def.centelhas.desvio; pCent.copy(b.pos); if (o) { pCent.x += o[0]; pCent.y += o[1]; pCent.z += o[2]; } pCent.applyMatrix4(rig.R).applyMatrix4(obj.matrixWorld); const f = def.centelhas.some ? def.centelhas.some(rig, toc.a[POS.esfera + 3]) : 1; cent.move(pCent, tempo.value, dt, Math.hypot(e[4], e[5], e[6]), f); }
  }
  const api = {
    obj, rig, movs, movimentos: Object.keys(movs), altura: new THREE.Box3().setFromObject(modelo).max.y,
    /** velocidade (m/s) em que o pé não patina ao correr no ritmo 1 */ passada: (passadaDe(def.movs.corre) || def.passada || 8) * rig.perna,
    get movimento() { return toc.nome; }, get fase() { return toc.fase; }, get terminou() { return !toc.volta && toc.t >= toc.dur; },
    /** acerta o passo da corrida com a velocidade real (m/s), para o pé não patinar */
    ritmo(v) { ritmoA = Math.max(.12, Math.min(3.4, v / api.passada)); if (toc.nome === 'corre' && ritmoS < 0) poeRitmo(ritmoS = ritmoA); },
    toca: (n, o) => toc.toca(n, o),
    /** fn(nome, ponto): passo, salto, pouso, baque, golpe, na hora do desenho certo (para efeitos e som) */
    aoEvento(fn) { ouve = fn; },
    /** ponto do mundo para onde olhar; null solta */
    olha(p) { alvo = p ? (alvo || new THREE.Vector3()).copy(p) : null; },
    /** prende uma expressão; 'normal' ou nada volta a seguir a do movimento */
    expressao(n) { fixa = n && n !== 'normal' ? n : null; pintaRosto(); },
    atualiza(dt) {
      tempo.value += dt; piscaEm -= dt; if (piscaEm < 0) { pisca = pisca < 0 ? 0 : pisca + dt; if (pisca > .18) { pisca = -1; piscaEm = sorte() < .2 ? .12 : 1.6 + sorte() * 3.2; } }
      let x = 0, y = 0;
      if (alvo) { obj.worldToLocal(tmp.copy(alvo)); tmp.y -= rig.b.cabeca ? rig.b.cabeca.p0.y : 1; const h = Math.hypot(tmp.x, tmp.z); x = Math.atan2(tmp.x, tmp.z); y = Math.atan2(tmp.y, h); if (Math.abs(x) > 2.1) x = 0; x = Math.max(-1, Math.min(1, x)); y = Math.max(-.6, Math.min(.6, y)); }
      const k = 1 - Math.exp(-dt * 9); suave.x += (x - suave.x) * k; suave.y += (y - suave.y) * k; toc.olhar.x = suave.x * 38; toc.olhar.y = -suave.y * 26;
      corpoVivo(dt); const novo = toc.atualiza(dt); aderecos(dt); luzes(dt); queima(dt); assenta(dt); pintaRosto(); return novo;
    },
    /** guarda (false) ou mostra (true) lança, lanterna, leque ou pente; null = o movimento decide */
    arma(v) { toc.semArma = v == null ? undefined : !v; rig.guarda = toc.semArma ?? !!(toc.m && toc.m.semArma); },
    /** põe um objeto na mão (cabo ao longo de +Y, origem onde se segura). A pose decide a direção. Devolve a função que solta.
     *  mao: 'd' | 'e' | nada (a mão principal do movimento); palma: metros do punho até o centro da mão */
    segura(o, { mao, palma } = {}) { const p = { obj: o, mao, palma }; rig.props.push(p); obj.add(o); return () => { const i = rig.props.indexOf(p); if (i >= 0) rig.props.splice(i, 1); o.removeFromParent(); }; },
    /** posição no mundo de um osso (efeitos: ponta da lança, pés) */
    ponto(osso, alvo3 = new THREE.Vector3()) { const b = rig.ossos[osso]; return b ? b.getWorldPosition(alvo3) : alvo3.setFromMatrixPosition(obj.matrixWorld); },
    larga() { obj.removeFromParent(); vara && vara.larga(); ar && ar.larga(); cent && cent.larga(); fogos.forEach(f => f.larga()); pisa.material.dispose(); for (const m of [...ms, malhaTraco]) if (m) { m.geometry.dispose(); if (m !== malhaTraco && m.material !== rosto) { m.material.map && m.material.map.dispose(); m.material.emissiveMap && m.material.emissiveMap.dispose(); m.material.dispose(); } } if (rosto) { rosto.dispose(); doRosto.tex.forEach(t => t.dispose()); } esq && esq.dispose(); },
  };
  let ouve = null; toc.aoEvento = (n, osso) => { if (n === 'tambor' || n === 'bumbo') { const p = def.tambor; if (p) batida.value.set(osso && osso.endsWith('_d') ? -p[0] : p[0], p[1], p[2], 0); } if (ouve) { obj.updateWorldMatrix(true, true); ouve(n, api.ponto(osso || 'raiz')); } };
  toc.toca('parado'); api.atualiza(0); return api;
}
