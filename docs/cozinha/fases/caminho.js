// Caminho dos ajudantes: grade de células (base e móveis) percorrida NO TEMPO. Cada camada vale DT segundos; esperar também é um passo,
// então a mesma busca resolve parede, multidão, bonde, balsa, vagão solto e plataforma que gira.
import { ambiente, planta } from '../regras/motor.js';
export const DT = .25;
const MAXK = 110, guarda = new WeakMap();

export function mundo(P, amb, mv, x, z, o = {}) {
  const m = mv != null ? P.mv[mv] : null, b = m && amb.moveis[mv]; if (!b) { o.x = x; o.z = z; return o; }
  const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - m.W / 2, dz = z - m.H / 2; o.x = b.x + m.W / 2 + dx * c + dz * s; o.z = b.z + m.H / 2 - dx * s + dz * c; return o;
}
const L = { x: 0, z: 0 };
function local(P, amb, m, x, z) { const b = amb.moveis[m.id], c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x - m.W / 2, dz = z - b.z - m.H / 2; L.x = m.W / 2 + dx * c - dz * s; L.z = m.H / 2 + dx * s + dz * c; return L; }
// 0 vazio, 1 chão, 2 sólido
const tipo = c => !c ? 0 : c.parede || c.est !== null ? 2 : c.chao ? 1 : 0;
export function oQueHa(P, amb, x, z) {
  let r = 0; for (const m of P.moveis) { const l = local(P, amb, m, x, z), t = tipo(m.cel[Math.floor(l.z)]?.[Math.floor(l.x)]); if (t === 2) return 2; if (t) r = 1; }
  const t = tipo(P.cel[Math.floor(z)]?.[Math.floor(x)]); return t === 2 ? 2 : r || t;
}

export function rede(fase) {
  let G = guarda.get(fase); if (G) return G;
  const P = planta(fase), nos = [], grade = {};
  const poe = (mv, g) => { const q = grade[mv] = g.cel.map(l => l.map(() => -1)); for (let z = 0; z < g.H; z++) for (let x = 0; x < g.W; x++) if (tipo(g.cel[z][x]) === 1) { q[z][x] = nos.length; nos.push({ i: nos.length, mv, x: x + .5, z: z + .5, baixo: !!g.cel[z][x].baixo, gelo: !!g.cel[z][x].gelo, pula: mv == null && g.cel[z][x].pula || null, salto: 0, viz: [], est: [] }); } };
  poe(null, P); for (const m of P.moveis) poe(m.id, m);
  const acc = P.est.map(() => []);
  for (const n of nos) { const q = grade[n.mv]; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = q[Math.floor(n.z) + dz]?.[Math.floor(n.x) + dx]; if (v >= 0) n.viz.push(v); } }
  P.est.forEach((e, k) => { const q = grade[e.mv]; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = q[Math.floor(e.z) + dz]?.[Math.floor(e.x) + dx]; if (v >= 0) { acc[k].push(v); nos[v].est.push(k); } } });
  // cama elástica: quem entra só sai no destino, três camadas depois; dela não se alcança estação nenhuma
  const camas = []; for (const n of nos) if (n.pula) { const d = grade[null][Math.floor(n.z) + n.pula[1]]?.[Math.floor(n.x) + n.pula[0]]; n.viz = d >= 0 ? [d] : []; n.salto = 2; n.est = []; if (d >= 0) { nos[d].pouso = true; camas.push({ i: n.i, x: n.x, z: n.z, d, dx: nos[d].x, dz: nos[d].z }); } }
  if (camas.length) for (let k = 0; k < acc.length; k++) acc[k] = acc[k].filter(i => !nos[i].pula);
  // balcões por onde o redemoinho passa: quando (fração do caminho) e onde ele larga a comida
  const sopro = new Map(), alimenta = {};
  for (const e of fase.eventos || []) if (e.t === 'redemoinho') {
    let tot = 0; const pts = [], raio = (e.raio ?? .8) + .35; for (let k = 1; k < e.rota.length; k++) { const [ax, az] = e.rota[k - 1], [bx, bz] = e.rota[k], h = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(h / .2)); for (let i = 0; i <= n; i++) pts.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n, tot + h * i / n]); tot += h; }
    const dura = Math.min(e.cada, e.dura || 8), fim = e.rota[e.rota.length - 1];
    P.est.forEach((s, k) => { if (s.e !== 'balcao' || s.mv != null) return; const p = pts.find(p => p[2] / tot * dura > .5 && p[2] / tot * dura < dura - .5 && Math.hypot(p[0] - s.x, p[1] - s.z) < raio); if (p) sopro.set(k, { ini: e.ini || 0, cada: e.cada, quando: e.cada - dura + p[2] / tot * dura, x: fim[0], z: fim[1] }); });
  }
  // esteiras que terminam num fogão a lenha: alimenta[fogão] = [[esteira, células até lá]]
  P.est.forEach((s, k) => { if (s.e !== 'esteira') return; let q = k, n = 1; while (q >= 0 && P.est[q].e === 'esteira' && n < 20) { q = P.segue[q].est; n++; } if (q >= 0 && P.est[q].lenha != null) (alimenta[q] ||= []).push([k, n]); });
  G = { P, fase, nos, grade, acc, camas, sopro, alimenta, lenha: P.est.some(e => e.lenha != null), geada: nos.some(n => n.gelo), fotos: new Map(), movel: P.moveis.length > 0, bonde: P.moveis.some(m => m.atropela), vazio: P.cel.some(l => l.some(c => !tipo(c))), mare: (fase.eventos || []).some(e => e.t === 'mare') };
  guarda.set(fase, G); return G;
}
const VAZIO = { bloq: null, viz: null, acc: [], mare: 0, geada: 0 };
// segundos até o redemoinho levar o que estiver neste balcão, e para onde (null se nunca)
export function sopra(G, k, t) { const s = G.sopro.get(k); if (!s) return null; let f = s.quando - (((t - s.ini) % s.cada) + s.cada) % s.cada; if (f < .2) f += s.cada; return { falta: f, x: s.x, z: s.z }; }
// a cozinha no instante k*DT: o que está coberto, que ligações existem entre chão e móvel
function foto(G, k) {
  if (!G.movel && !G.mare && !G.geada) return VAZIO;
  let S = G.fotos.get(k); if (S) return S;
  const { P, nos } = G, amb = ambiente(G.fase, k * DT); S = { bloq: null, viz: null, acc: [], mare: amb.mare, geada: amb.geada };
  if (G.movel) {
    S.bloq = new Uint8Array(nos.length); S.viz = new Map(); const pos = [];
    const liga = (a, b) => { let v = S.viz.get(a); if (!v) S.viz.set(a, v = []); v.push(b); v = S.viz.get(b); if (!v) S.viz.set(b, v = []); v.push(a); };
    for (const m of P.moveis) for (const [am, folga] of m.atropela ? [[amb, .42], [ambiente(G.fase, (k + 2) * DT), .42], [ambiente(G.fase, (k + 4) * DT), .42]] : [[amb, .12]]) {
      const b = am.moveis[m.id], cx = b.x + m.W / 2, cz = b.z + m.H / 2, r = m.raio + 1; const parado = !(Math.abs(b.vx) + Math.abs(b.vz) + Math.abs(b.va) > .02), f = parado ? .05 : folga;
      for (let z = Math.max(0, Math.floor(cz - r)); z < Math.min(P.H, cz + r); z++) for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(P.W, cx + r); x++) {
        const i = G.grade[null][z][x]; if (i < 0 || S.bloq[i]) continue;
        for (const [ox, oz] of [[0, 0], [f, 0], [-f, 0], [0, f], [0, -f]]) { const l = local(P, am, m, x + .5 + ox, z + .5 + oz), t = tipo(m.cel[Math.floor(l.z)]?.[Math.floor(l.x)]); if (t === 2 || t === 1 && !ox && !oz) { S.bloq[i] = 1; break; } }
      }
    }
    for (const n of nos) if (n.mv != null) { const p = mundo(P, amb, n.mv, n.x, n.z); pos.push([n.i, p.x, p.z]); if (oQueHa(P, amb, p.x, p.z) === 2) S.bloq[n.i] = 1; }
    for (const [i, x, z] of pos) {
      for (let cz = Math.floor(z) - 1; cz <= Math.floor(z) + 1; cz++) for (let cx = Math.floor(x) - 1; cx <= Math.floor(x) + 1; cx++) { const j = G.grade[null][cz]?.[cx]; if (j >= 0 && !S.bloq[j] && !nos[j].pula && Math.hypot(cx + .5 - x, cz + .5 - z) < 1.28) liga(i, j); }
      for (const [j, X, Z] of pos) if (j > i && nos[j].mv !== nos[i].mv && Math.hypot(X - x, Z - z) < 1.28) liga(i, j);
    }
    // estação de um lado, chão do outro
    P.est.forEach((e, q) => {
      if (e.mv != null) { const p = mundo(P, amb, e.mv, e.x, e.z); for (let cz = Math.floor(p.z) - 1; cz <= Math.floor(p.z) + 1; cz++) for (let cx = Math.floor(p.x) - 1; cx <= Math.floor(p.x) + 1; cx++) { const j = G.grade[null][cz]?.[cx]; if (j >= 0 && !S.bloq[j] && Math.hypot(cx + .5 - p.x, cz + .5 - p.z) < 1.18) S.acc.push([q, j]); } }
      const wx = e.mv == null ? e.x : null; if (wx !== null) for (const [i, x, z] of pos) if (Math.abs(x - wx) < 1.2 && Math.abs(z - e.z) < 1.2 && Math.hypot(x - wx, z - e.z) < 1.18) S.acc.push([q, i]);
    });
  }
  if (G.fotos.size > 400) for (const q of G.fotos.keys()) if (q < k - 130) G.fotos.delete(q);
  G.fotos.set(k, S); return S;
}
export function noDe(G, amb, c) {
  const g = G.grade[c.mv ?? null], i = g?.[Math.floor(c.z)]?.[Math.floor(c.x)]; if (i >= 0) return i;
  const w = mundo(G.P, amb, c.mv, c.x, c.z); let m = 1e9, r = 0; for (const n of G.nos) { const p = mundo(G.P, amb, n.mv, n.x, n.z, L2), d = (p.x - w.x) ** 2 + (p.z - w.z) ** 2; if (d < m) { m = d; r = n.i; } } return r;
}
const L2 = { x: 0, z: 0 };
/* Alcança tudo a partir de `ini`, no instante t. custo[i] = camadas a mais para entrar no nó (gente parada).
   Devolve {no:[chegada], est:[chegada], k0}; chegada = {n, k, de}. */
export function alcanca(G, t, ini, custo) {
  const { nos, P } = G, k0 = Math.floor(t / DT), no = new Array(nos.length).fill(null), on = new Array(nos.length).fill(null), est = new Array(P.est.length).fill(null), pend = []; let ativo = [], faltaN = nos.length, faltaE = P.est.length;
  const marca = new Int16Array(nos.length).fill(-1); pend[0] = [{ n: ini, k: 0, de: null }];
  for (let k = 0; k < MAXK; k++) {
    const S = foto(G, k0 + k), lista = pend[k]; pend[k] = null;
    if (lista) for (const o of lista) {
      if (on[o.n]) continue; if (S.bloq && S.bloq[o.n] && k > 0) { marca[o.n] = -1; continue; }
      on[o.n] = o; ativo.push(o.n); if (!no[o.n]) { no[o.n] = o; faltaN--; } for (const e of nos[o.n].est) if (!est[e]) { est[e] = o; faltaE--; }
    }
    for (const [e, n] of S.acc) if (!est[e] && on[n]) { est[e] = { n, k, de: on[n].k === k ? on[n].de : on[n] }; faltaE--; }
    if (!faltaE && !faltaN) break;
    const fica = [];
    for (const n of ativo) {
      const o = on[n]; if (S.bloq && S.bloq[n] && k > 1) { on[n] = null; marca[n] = -1; continue; } let resta = G.movel;
      const vai = m => { if (on[m] || marca[m] > k) return; const d = k + 1 + nos[n].salto + (custo ? custo[m] : 0) + (nos[m].baixo && S.mare > .5 || nos[m].gelo && S.geada > .5 ? 1 : 0); marca[m] = d; (pend[d] ||= []).push({ n: m, k: d, de: o }); resta = true; };
      for (const m of nos[n].viz) vai(m); if (S.viz) { const v = S.viz.get(n); if (v) for (const m of v) vai(m); }
      if (resta) fica.push(n);
    }
    ativo = fica; if (!ativo.length && !pend.some((p, i) => i > k && p)) break;
  }
  return { no, est, k0 };
}
// linha reta livre para andar (corpo de raio .3) ou para arremessar (só parede atrapalha)
export function reta(P, amb, ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .22); if (!n) return true; const px = -(bz - az) / d * .33, pz = (bx - ax) / d * .33;
  for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (oQueHa(P, amb, x, z) !== 1 || oQueHa(P, amb, x + px, z + pz) !== 1 || oQueHa(P, amb, x - px, z - pz) !== 1) return false; } return true;
}
// a linha passa por cima de uma cama elástica (que não seja a célula de chegada)?
function pisaCama(P, ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .15), fx = Math.floor(bx), fz = Math.floor(bz); for (let i = 1; i <= n; i++) { const x = Math.floor(ax + (bx - ax) * i / n), z = Math.floor(az + (bz - az) * i / n); if ((x !== fx || z !== fz) && P.cel[z]?.[x]?.pula) return true; } return false; }
export function voo(P, amb, ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .3);
  for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (P.cel[Math.floor(z)]?.[Math.floor(x)]?.parede) return false; for (const m of P.moveis) { const l = local(P, amb, m, x, z); if (m.cel[Math.floor(l.z)]?.[Math.floor(l.x)]?.parede) return false; } } return true;
}
// do ponto (x,z) do mundo até a chegada `fim`: poucos pontos, cortando quinas; `ate` = instante antes do qual não se passa dali
export function trilha(G, amb, x, z, fim, k0) {
  const L = []; for (let o = fim; o; o = o.de) L.push(o); L.reverse();
  const r = [], { P, nos } = G; let ax = x, az = z, i = 0; const w = o => mundo(P, amb, nos[o.n].mv, nos[o.n].x, nos[o.n].z);
  const folga = j => j + 1 < L.length ? L[j + 1].k - L[j].k : 0;
  while (i < L.length) {
    let j = i; if (!(folga(i) > 3)) while (j + 1 < L.length && j - i < 9 && folga(j) <= 3 && nos[L[j + 1].n].mv === nos[L[i].n].mv && !nos[L[j].n].pula) { const p = w(L[j + 1]); if (!reta(P, amb, ax, az, p.x, p.z) || G.camas.length && pisaCama(P, ax, az, p.x, p.z)) break; j++; }
    const n = nos[L[j].n], p = w(L[j]); r.push({ mv: n.mv, x: n.x, z: n.z, ate: folga(j) > 3 ? (k0 + L[j + 1].k - 1) * DT : 0, ...(n.pula ? { pula: 1 } : {}) }); ax = p.x; az = p.z; i = j + 1;
  }
  return r;
}
// alguma coisa que atropela passa por aqui no próximo segundo e meio?
export function perigo(G, t, n) { if (!G.movel) return false; const k0 = Math.floor(t / DT); for (let k = 0; k < 6; k++) if (foto(G, k0 + k).bloq?.[n]) return true; return false; }
