// Câmera de cinema: molas criticamente amortecidas (iguais em qualquer taxa de quadros), enquadramento da mesa com margem para a interface, modo livre no mouse.
import * as THREE from 'three';
import { PI, TAU, lim, mix, suave } from './util.js';
import { CASAS_POS, casaEm, LOTE } from './mapa.js';
import { contorno } from './tabuleiro.js';
const G = PI / 180, CH = ['x', 'y', 'z', 'd', 'az', 'el', 'fov', 'ox', 'oy'];
export function criaCamera(tela, opc) {
  const cam = new THREE.PerspectiveCamera(26, 16 / 9, .5, 260), A = { x: 0, y: 0, z: 0, d: 40, az: 0, el: 55 * G, fov: 26, ox: 0, oy: 0 }, C = { ...A }, V = Object.fromEntries(CH.map(k => [k, 0])); let modo = 'mesa', alvo = null, W = 16, H = 9, w = 3.2, mesa = null, t = 0, foco = null; const v = new THREE.Vector3(), livre = { ...A };
  const aplica = (c, k) => { cam.position.set(k.x + Math.sin(k.az) * Math.cos(k.el) * k.d, k.y + Math.sin(k.el) * k.d, k.z + Math.cos(k.az) * Math.cos(k.el) * k.d); cam.fov = k.fov; cam.aspect = W / H; cam.lookAt(k.x, k.y, k.z); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] += k.ox; cam.projectionMatrix.elements[9] += k.oy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld() };
  // acha distância e deslocamento para o tabuleiro INTEIRO caber no vão livre da interface: cartões à esquerda, barra embaixo
  let inclina = null; const CEL = 51 * G, CAZ = 9 * G;
  function cabe(el, az) {
    const k = { x: 0, y: 0, z: 0, d: 40, az, el, fov: 24, ox: 0, oy: 0 }, asp = W / H, [x0, x1, y0, y1] = asp > 1.1 ? [-1 + 2 * .188, 1 - 2 * .012, -1 + 2 * .128, 1 - 2 * (asp < 1.5 ? .085 : .02)] : [-.97, .97, -.68, .93], pts = [...contorno(1.0).filter((_, n) => n % 3 === 0).map(p => [p[0], 0, p[1]]), ...contorno(-.4).filter((p, n) => n % 3 === 0 && p[1] < 0).map(p => [p[0], 1.2, p[1]])]; let a = 15, b = 160, cx = 0, cy = 0, lg = 1;
    for (let n = 0; n < 24; n++) { k.d = (a + b) / 2; aplica(cam, k); let l = 9, r = -9, u = 9, t = -9; for (const p of pts) { v.set(...p).project(cam); l = Math.min(l, v.x); r = Math.max(r, v.x); u = Math.min(u, v.y); t = Math.max(t, v.y) } r - l < x1 - x0 && t - u < y1 - y0 ? b = k.d : a = k.d; cx = (l + r) / 2; cy = (u + t) / 2; lg = r - l } k.ox = cx - Math.max(0, x0 + lg / 2); // no meio da tela; só vai para a direita se tocar nos cartões
     k.oy = cy - (y0 + y1) / 2; return k
  }
  function enquadra() { mesa = cabe(56 * G, 0); inclina = [cabe(CEL, -CAZ), cabe(CEL, 0), cabe(CEL, CAZ)] }
  const lado = x => -lim(x / 9, -1, 1) * 24 * G, limita = k => { k.el = lim(k.el, 12 * G, 86 * G); k.d = lim(k.d, 6, 62); k.x = lim(k.x, -10, 10); k.z = lim(k.z, -10, 10) };
  function destino() {
    if (modo === 'mesa') Object.assign(A, mesa);
    else if (modo === 'peao') { const p = opc.peao(alvo); if (p) Object.assign(A, { x: p.x * .96, y: .75, z: p.z - .1, d: 10.5, az: lado(p.x), el: 41 * G, fov: 24, ox: 0, oy: -.06 }); else Object.assign(A, mesa) }
    else if (modo === 'casa') { const p = CASAS_POS[alvo ?? 0]; Object.assign(A, { x: (p.x + p.ob.x) / 2, y: .7, z: (p.z + p.ob.z) / 2, d: p.canto ? 11 : 8.6, az: lado(p.x) * .9, el: 35 * G, fov: 24, ox: 0, oy: -.05 }) }
    else if (modo === 'menu') { Object.assign(A, { x: Math.sin(t * .05) * 1.2, y: .5, z: -.4, d: 24 + Math.sin(t * .07) * 3.5, az: t * .045, el: (27 + Math.sin(t * .09) * 6) * G, fov: 26, ox: 0, oy: 0 }) }
    else Object.assign(A, livre);
    // o diretor se inclina de leve para o que acontece, só na câmera de mesa. Cada inclinação já foi medida para o tabuleiro inteiro continuar no vão livre
    if (foco && modo === 'mesa') { const f = foco.f(); if (f) { const q = -lim(f.x / 9, -1, 1), a = inclina[1], b = inclina[q < 0 ? 0 : 2], n = Math.abs(q), k = Math.min(1, foco.k * 2); for (const c of CH) A[c] = mix(A[c], mix(a[c], b[c], n), k) } }
  }
  let toca = null, mexeu = 0, pegou = false; const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(), cx = new THREE.Box3(), hit = new THREE.Vector3(), clic = [], passa = []; let sobre = null;
  const casaNo = e => { const r = tela.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m2, cam); const R = ray.ray; let me = null, md = 1e9; for (const p of CASAS_POS) { const hs = [[p.cx, .16], ...(p.canto ? [] : [[[p.ob.x - .6, p.ob.z - .6, p.ob.x + .6, p.ob.z + .6], opc.altura(p.i)]])]; for (const [c, h] of hs) { cx.min.set(c[0], 0, c[1]); cx.max.set(c[2], h, c[3]); if (R.intersectBox(cx, hit)) { if (h < .2 && p.canto && casaEm(hit.x, hit.z) !== p.i) continue; const d = hit.distanceToSquared(R.origin); if (d < md) { md = d; me = p.i } } } } return me };
  const aLivre = () => { if (modo === 'livre') return; Object.assign(livre, C); livre.az = ((livre.az + PI) % TAU + TAU) % TAU - PI; C.az = livre.az; modo = 'livre'; foco = null; api.aoLivre?.() }, dedos = new Map(); let pinca = 0;
  const ev = {
    pointerdown(e) { dedos.set(e.pointerId, e); toca = { x: e.clientX, y: e.clientY, b: e.button }; mexeu = 0; pegou = true; try { tela.setPointerCapture(e.pointerId) } catch (_) { } },
    pointermove(e) { if (dedos.has(e.pointerId)) dedos.set(e.pointerId, e); if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinca) { aLivre(); livre.d *= pinca / d; limita(livre) } pinca = d; mexeu = 99; return } if (!pegou || !toca) { const i = casaNo(e); if (i !== sobre) { sobre = i; passa.forEach(f => f(i)) } return } const dx = e.clientX - toca.x, dy = e.clientY - toca.y; mexeu += Math.abs(dx) + Math.abs(dy); toca.x = e.clientX; toca.y = e.clientY; if (mexeu < 6) return; aLivre(); if (toca.b === 0) { livre.az -= dx * .005; livre.el += dy * .004 } else { const s = livre.d * .0011, c = Math.cos(livre.az), n = Math.sin(livre.az); livre.x -= (dx * c + dy * n) * s; livre.z -= (-dx * n + dy * c) * s } limita(livre) },
    pointerup(e) { dedos.delete(e.pointerId); pinca = 0; if (pegou && mexeu < 6 && e.button === 0) { const i = casaNo(e); clic.forEach(f => f(i)) } if (!dedos.size) { pegou = false; toca = null } }, pointercancel(e) { dedos.delete(e.pointerId); pegou = false; toca = null; pinca = 0 }, pointerleave() { if (!pegou && sobre !== null) { sobre = null; passa.forEach(f => f(null)) } },
    wheel(e) { e.preventDefault(); if (modo === 'menu') return; aLivre(); livre.d *= Math.exp(lim(e.deltaY, -120, 120) * .0012); limita(livre) }, contextmenu(e) { e.preventDefault() },
  }; for (const k in ev) tela.addEventListener(k, ev[k], { passive: false });
  const api = {
    cam, C, clic, passa, casaNo, get modo() { return modo }, get alvo() { return alvo }, get sobre() { return sobre },
    vai(m, a) { modo = m; alvo = a ?? null; w = m === 'menu' ? 1.4 : m === 'livre' ? 9 : 3.0; if (m === 'livre') Object.assign(livre, C); else if (m !== 'menu') { while (C.az > PI) C.az -= TAU; while (C.az < -PI) C.az += TAU } else t = C.az / .045 },
    foca(f, k = .35, d = 17) { foco = f ? { f, k, d } : null }, tamanho(a, b) { W = Math.max(1, a); H = Math.max(1, b); enquadra() },
    corta() { destino(); for (const k of CH) { C[k] = A[k]; V[k] = 0 } aplica(cam, C) },
    passo(dt) { t += dt; destino(); const o = modo === 'livre' ? 11 : foco && modo === 'mesa' ? 2.6 : w, e = Math.exp(-o * dt); for (const k of CH) { const j0 = C[k] - A[k], j1 = V[k] + o * j0; C[k] = A[k] + (j0 + j1 * dt) * e; V[k] = (V[k] - o * j1 * dt) * e } aplica(cam, C) },
    larga() { for (const k in ev) tela.removeEventListener(k, ev[k]) },
  }; enquadra(); Object.assign(C, mesa); return api;
}
