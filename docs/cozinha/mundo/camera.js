// Câmera do jogo: do sul, inclinada. Enquadra a cozinha inteira no vão livre da interface e só respira de leve na direção da ação.
// Molas criticamente amortecidas resolvidas na forma exata: iguais em 30, 60 ou 165 quadros por segundo.
import * as THREE from 'three';
import { lim, mix, suave, TAU } from './util.js';
const G = Math.PI / 180, CH = ['x', 'y', 'z', 'd', 'az', 'el', 'fov'], v = new THREE.Vector3();
export function criaCamera() {
  const cam = new THREE.PerspectiveCamera(27, 16 / 9, 1, 220), A = { x: 0, y: 0, z: 0, d: 20, az: 0, el: 52 * G, fov: 27 }, C = { ...A }, V = {}, base = { ...A }; for (const k of CH) V[k] = 0;
  let W = 16, H = 9, cx = [-7.5, 7.5, -4.5, 4.5], modo = 'jogo', w = 3.4, t = 0, tremor = 0, liga = true, rx = 0, rz = 0, folga = 1, gira = 0, MG = null, mgJ = ''; const foco = { x: 0, z: 0, k: 0, y: .8, d: 9 };
  const aplica = k => { cam.position.set(k.x + Math.sin(k.az) * Math.cos(k.el) * k.d, k.y + Math.sin(k.el) * k.d, k.z + Math.cos(k.az) * Math.cos(k.el) * k.d); cam.fov = k.fov; cam.aspect = W / H; cam.up.set(0, 1, 0); cam.lookAt(k.x, k.y, k.z); };
  // procura a distância e o centro para a caixa da cozinha caber no vão livre: pedidos em cima, placar e botões embaixo
  function enquadra() {
    const asp = W / H, baixo = H < 520, x0 = MG?.esq != null ? Math.max(-.96, -1 + 2 * MG.esq / W) : asp > 2 ? -.90 : -.955, x1 = MG?.dir != null ? Math.min(.96, 1 - 2 * MG.dir / W) : -x0, y1 = MG?.topo != null ? Math.max(.3, 1 - 2 * (MG.topo + 4) / H) : baixo ? .57 : .64, y0 = MG?.base != null ? Math.min(-.5, -1 + 2 * MG.base / H) : baixo ? -.95 : -.90, k = { x: 0, y: 0, z: 0, d: 20, az: 0, el: (asp < 1.5 ? 56 : 53) * G, fov: 27 }, [a, b, c, e] = cx, P = []; for (const x of [a, b]) { P.push([x, 0, e], [x, .95, e], [x, 0, c], [x, 1.25, c]); }
    let lo = 6, hi = 90; for (let n = 0; n < 22; n++) {
      k.d = (lo + hi) / 2; k.x = (a + b) / 2; k.z = (c + e) / 2; let l, r, u, o;
      for (let q = 0; q < 5; q++) { aplica(k); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); l = u = 9; r = o = -9; for (const p of P) { v.set(p[0], p[1], p[2]).project(cam); l = Math.min(l, v.x); r = Math.max(r, v.x); u = Math.min(u, v.y); o = Math.max(o, v.y); } const m = (u + o) / 2 - (y0 + y1) / 2; k.z -= m * k.d * Math.tan(k.fov * G / 2) / Math.sin(k.el); }
      if (r - l < x1 - x0 && o - u < y1 - y0) hi = k.d; else lo = k.d; folga = Math.min((x1 - x0) / (r - l), (y1 - y0) / (o - u));
    }
    Object.assign(base, k);
  }
  function destino() {
    if (modo === 'jogo') { Object.assign(A, base); A.x += lim(rx * .055, -.38, .38); A.z += lim(rz * .055, -.26, .26); if (foco.k > 0) { const k = foco.k * .16; A.x = mix(A.x, foco.x, k); A.z = mix(A.z, foco.z, k); A.d *= 1 - .10 * foco.k; } }
    else if (modo === 'fim') { A.x = foco.x; A.y = .6; A.z = foco.z + .45; A.d = foco.d; A.az = Math.sin(t * .35) * .10; A.el = 40 * G; A.fov = 27; }
    else if (modo === 'menu' && api.time) { Object.assign(A, base); A.az = Math.sin(t * .11) * .16; A.el = (17 + Math.sin(t * .083) * 1.5) * G; A.d = base.d * .80; A.y = 1.0; } // com o time na frente: baixa, quase parada
    else if (modo === 'menu') { Object.assign(A, base); A.az = Math.sin(t * .11) * .34; A.el = (30 + Math.sin(t * .083) * 5) * G; A.d = base.d * (.86 + .05 * Math.sin(t * .07)); A.y = .4; }
    else if (modo === 'vitrine') { A.x = 0; A.y = foco.y; A.z = 0; A.d = foco.d; A.az = Math.sin(t * .3) * .05; A.el = 9 * G; A.fov = 24; }
  }
  const api = {
    cam, C, base, time: false, get modo() { return modo; }, get folga() { return folga; },
    // px livres em volta da cozinha, como tela.margens() devolve: {topo, base, esq, dir}. Sem isso, valem as reservas de enquadra().
    margens(m) { const j = m ? [m.topo, m.base, m.esq, m.dir].join() : ''; if (j === mgJ) return; mgJ = j; MG = m ? { ...m } : null; enquadra(); },
    caixa(a, b, c, e) { cx = [a, b, c, e]; enquadra(); }, tamanho(a, b) { W = Math.max(1, a); H = Math.max(1, b); enquadra(); if (modo !== 'jogo') return; destino(); },
    vai(m, o = {}) { if (o.x != null) foco.x = o.x; if (o.z != null) foco.z = o.z; if (o.d != null) foco.d = o.d; if (o.y != null) foco.y = o.y; if (m === modo) return; modo = m; w = m === 'fim' ? 2.4 : m === 'menu' ? 1.2 : 3.4; foco.k = 0; },
    // o voo de abertura: parte do alto e de lado e pousa no enquadramento em cerca de 2 s
    abre() { modo = 'jogo'; rx = rz = 0; foco.k = 0; destino(); for (const k of CH) { C[k] = A[k]; V[k] = 0; } C.d *= .62; C.az = -.62; C.el = 27 * G; C.x -= (cx[1] - cx[0]) * .20; C.z += .6; w = 2.7; },
    corta() { destino(); for (const k of CH) { C[k] = A[k]; V[k] = 0; } }, respira(x, z) { rx = x; rz = z; },
    olha(x, z, k = 1) { foco.x = x; foco.z = z; foco.k = Math.max(foco.k, k); }, treme(f) { if (liga) tremor = Math.min(1, Math.max(tremor, f)); }, liga(on) { liga = !!on; if (!on) tremor = 0; }, inclina(a) { gira = a; },
    passo(dt) {
      t += dt; destino(); const e = Math.exp(-w * dt); for (let i = 0; i < 7; i++) { const k = CH[i], j0 = C[k] - A[k], j1 = V[k] + w * j0; C[k] = A[k] + (j0 + j1 * dt) * e; V[k] = (V[k] - w * j1 * dt) * e; }
      foco.k *= Math.exp(-dt * 1.7); if (foco.k < .01) foco.k = 0; if (modo === 'jogo' && w < 3.4) w = Math.min(3.4, w + dt * .3); tremor = Math.max(0, tremor - dt * 2.4); aplica(C);
      if (tremor > 0) { const f = tremor * tremor * .13; cam.position.x += Math.sin(t * 61) * f; cam.position.y += Math.sin(t * 73 + 1) * f; cam.rotation.z += Math.sin(t * 53 + 2) * f * .06; }
      if (gira && liga) cam.rotation.z += gira; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
  }; for (const k of CH) V[k] = 0; enquadra(); Object.assign(C, base); return api;
}
export { suave, TAU };
