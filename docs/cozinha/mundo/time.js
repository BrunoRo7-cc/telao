// O time na mesa: cozinheiros de pé num estrado, na frente da cozinha, sempre dentro do vão livre da interface.
// O grupo é preso à câmera (mesma distância, tamanho calculado), então cabe em qualquer tela e nada da cozinha passa na frente.
import * as THREE from 'three';
import { CORES } from '../regras/dados.js';
import { lin, textura } from './materiais.js';
import { folha } from './pinta.js';
const PERTO = 6, PASSO = .98, ALTO = 1.95; // metros: distância da câmera, vão entre dois bonecos, altura reservada (com o pulo)

function estrado() {
  const [c, g] = folha(1024, 256); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) { const m = 58 + r() * 7; g.fillStyle = `hsl(${28 + r() * 4} 52% ${m}%)`; g.fillRect(0, i * 64, 1024, 64); for (let k = 0; k < 34; k++) { g.fillStyle = `rgba(96,48,16,${.04 + r() * .08})`; g.fillRect(r() * 1024, i * 64 + r() * 62, 60 + r() * 300, 1 + r() * 2); } g.fillStyle = 'rgba(60,26,10,.62)'; g.fillRect(0, i * 64, 1024, 3); g.fillRect((i % 2 ? 300 : 790), i * 64, 3, 64); }
  const t = textura(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 5; const m = new THREE.Mesh(new THREE.BoxGeometry(22, .16, 1.5), new THREE.MeshStandardMaterial({ map: t, roughness: .75 })); m.position.y = -.08; m.receiveShadow = true; m.name = 'estrado'; return m;
}
function mancha() { const [c, g] = folha(64, 64), d = g.createRadialGradient(32, 32, 4, 32, 32, 31); d.addColorStop(0, 'rgba(255,255,255,.62)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

// nasce(boneco, cor) -> Promise do boneco pronto; esquenta(grupo) -> compila antes de aparecer
export function criaTime({ nasce, esquenta, arg }) {
  const g = new THREE.Group(), L = new Map(), piso = estrado(), gS = new THREE.PlaneGeometry(1.15, .72).rotateX(-Math.PI / 2), mS = new THREE.MeshBasicMaterial({ map: mancha(), color: lin('#2a0f08'), transparent: true, depthWrite: false }), f = new THREE.Vector3(), d = new THREE.Vector3(); g.name = 'time'; g.visible = false; g.add(piso);
  let quer = [], vao = null, n = 1;
  const arruma = () => { const l = [...L.values()].filter(q => !q.sai).sort((a, b) => a.i - b.i); n = Math.max(1, l.length); l.forEach((q, k) => { q.alvo = (k - (l.length - 1) / 2) * PASSO; if (q.x == null) q.x = q.alvo; }); };
  const solta = q => { g.remove(q.g); q.r.larga?.(); };
  const api = {
    g, get tem() { return L.size > 0; }, get vao() { return vao; },
    // lugares: como em cena.mesa.lugares (null = vago). A cor é a do lugar. v = {esq, dir, topo, base}: px do vão livre, contados de cada beira
    async poe(lugares, v) {
      vao = v && v.esq != null ? { ...v } : null; quer = (lugares || []).map((b, i) => b && { i, id: typeof b === 'string' ? b : b.boneco || b.id, cor: b.cor || CORES[i % CORES.length] }).filter(Boolean);
      for (const [i, q] of L) if (!quer.some(k => k.i === i)) { solta(q); L.delete(i); } arruma();
      for (const k of quer.slice()) {
        const a = L.get(k.i); if (a && a.id === k.id && a.cor === k.cor || api.fazendo.has(k.i + k.id + k.cor)) continue; const ch = k.i + k.id + k.cor; api.fazendo.add(ch);
        try {
          const r = await nasce(k.id, k.cor), vale = () => quer.some(o => o.i === k.i && o.id === k.id && o.cor === k.cor); if (!vale()) { r.larga?.(); continue; }
          const q = { ...k, r, g: new THREE.Group(), arg: arg(), t: 0, olha: 0, vira: 0, alvo: 0, x: null }; q.s = new THREE.Mesh(gS, mS); q.s.position.y = .012; q.g.add(r.grupo, q.s); q.g.visible = false; g.add(q.g); await esquenta(); if (!vale()) { solta(q); continue; }
          const v0 = L.get(k.i); if (v0) { q.x = v0.x; solta(v0); } L.set(k.i, q); arruma(); q.g.visible = true; try { r.gesto?.('comemora'); } catch { }
          for (const o of L.values()) if (o !== q) { o.olha = 1.5; o.para = q; } // os outros viram para ver quem chegou
        } finally { api.fazendo.delete(ch); }
      }
    }, fazendo: new Set(),
    // depois de a câmera andar no quadro. Devolve a distância, para o foco
    quadro(dt, cam, W, H, luz) {
      const v = vao || { esq: W * .283, dir: W * .28, topo: Math.max(72, H * .205), base: H * .235 }, lw = Math.max(80, W - v.esq - v.dir), lh = Math.max(60, H - v.topo - v.base), tg = Math.tan(cam.fov * Math.PI / 360), larg = (n - 1) * PASSO + 1.25, px = Math.min(lw / larg, lh * .96 / ALTO), D = H / (2 * tg * px), esc = PERTO / D;
      const nx = ((v.esq + lw / 2) / W) * 2 - 1, ny = 1 - ((H - v.base - lh * .055) / H) * 2; f.set(0, 0, -1).applyQuaternion(cam.quaternion); d.set(nx * tg * cam.aspect, ny * tg, -1).applyQuaternion(cam.quaternion); g.position.copy(cam.position).addScaledVector(d, PERTO); g.rotation.y = Math.atan2(-f.x, -f.z); g.scale.setScalar(esc); void luz;
      for (const q of L.values()) { q.t += dt; q.x += (q.alvo - q.x) * (1 - Math.exp(-dt * 9)); q.olha = Math.max(0, q.olha - dt); const quer = q.olha > 0 && q.para && L.has(q.para.i) ? Math.sign(q.para.x - q.x) * .75 : -Math.atan(q.x * .16); q.vira += (quer - q.vira) * (1 - Math.exp(-dt * 8)); const b = q.t, k = b < .2 ? 1 - (1 - b / .2) ** 3 : 1 + Math.exp(-(b - .2) * 10) * Math.sin((b - .2) * 26) * .14; q.g.position.set(q.x, 0, 0); q.g.rotation.y = q.vira; q.g.scale.set(1 / Math.sqrt(Math.max(.3, k)), Math.max(.05, k), 1 / Math.sqrt(Math.max(.3, k))); try { q.r.atualiza(dt, q.arg); } catch { } }
      return PERTO;
    },
    esvazia() { quer = []; for (const q of L.values()) solta(q); L.clear(); },
    larga() { api.esvazia(); piso.geometry.dispose(); piso.material.map.dispose(); piso.material.dispose(); gS.dispose(); mS.map.dispose(); mS.dispose(); },
  }; return api;
}
