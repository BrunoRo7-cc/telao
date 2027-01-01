// Motor do jogo. Puro e determinístico: sem DOM, relógio, Math.random ou three. O estado é JSON simples.
// Posições: tudo que está sobre um móvel (mv != null) guarda x, z, ang e velocidade no referencial dele; mundoDe() converte.
import { PASSO, MAX_COZ, BONECOS, JEITOS, INGREDIENTES, PREPAROS, FAZ, VASILHAS, PRATOS, ESTACOES } from './dados.js';
import { monta } from './monta.js';
import { ambiente } from './ambiente.js';
export { ambiente, monta, PASSO };

// ---------- números do tato e do ritmo (explicados em REGRAS.md) ----------
export const NUM = {
  raio: .32, vel: 4.3, acel: 15, freia: 20, gira: 20, corrida: 9.2, corridaDura: .17, corridaEspera: .5, memoria: .12, folego: 1.45, miraVel: .28, alagado: .55,
  alcance: .52, corta: 1.8, soca: 2.2, lava: 1.9, bate: 4, maos: 5, apaga: .9, alcanceFogo: 2.7,
  cozinha: { panela: 9, frigideira: 7, cesto: 8, assadeira: 11 }, cozinhaMais: 1.5, folga: { panela: 18, frigideira: 12, cesto: 12, assadeira: 16 },
  miraCheia: .45, arremesso: [6, 12], sobe: 3.2, g: 14, caiu: 2.4, tonto: 1.3, louca: 6, voltaVasilha: 4,
  alertas: [1.35, 1.55, 1.7, 1.8, 1.87, 1.93], esteira: 1.2, contagem: 3, ajudante: [1.2, 1.6, 1.7],
  voo: .75, vooAlto: 1.6, vooEspera: .35, gelo: { acel: 3.2, freia: 2.6, vel: 1.12 }, puxa: 3, levaMax: 3, lenha: 50, lenhaCabe: .75, lenhaPouca: .2,
};
const G = 1e-9, PI = Math.PI, TAU = PI * 2;
const DIF = { calma: { cada: 1.25, pac: 1.4, meta: .75, folga: 1.5, fogo: .5 }, normal: { cada: 1, pac: 1, meta: 1, folga: 1, fogo: 1 }, brava: { cada: .85, pac: .8, meta: 1.2, folga: .8, fogo: 1.5 } };
const ESC = [.5, 1, 1.55, 2.05, 2.45, 2.8, 3.1, 3.35, 3.55, 3.75];
const JEITO_DE = Object.fromEntries(BONECOS.map(b => [b.id, b.jeito]));
const VIRA = Object.fromEntries(Object.entries(VASILHAS).map(([t, v]) => [v.vira, t]));
const INFLAMA = new Set(['balcao', 'tabua', 'pilao', 'liquidificador', 'fogao', 'fritadeira', 'forno']);
const NA = { panela: 'na panela', frigideira: 'na frigideira', cesto: 'no cesto', assadeira: 'na assadeira' };
const ONDE = { tabua: 'Na tábua', pilao: 'No pilão', liquidificador: 'No liquidificador' };
const dif = E => DIF[E.dificuldade] || DIF.normal;
const prende = (v, a, b) => v < a ? a : v > b ? b : v;
const num = v => typeof v === 'number' && v - v === 0 ? v : 0;
const giro = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };
const nomeI = i => INGREDIENTES[i]?.nome || i;
const minI = i => nomeI(i).toLowerCase();
const comp = it => it.i + ':' + it.p;
const sorteia = E => { let a = E.rng = (E.rng + 0x6D2B79F5) | 0; a = Math.imul(a ^ a >>> 15, a | 1); a ^= a + Math.imul(a ^ a >>> 7, a | 61); return ((a ^ a >>> 14) >>> 0) / 4294967296; };
const ehVas = it => !!it && it.t in VASILHAS;
const leve = it => it.t === 'ing' || it.t === 'lenha';   // o que se arremessa, boia e não faz falta se sumir
const oque = it => it.t === 'ing' ? comp(it) : it.t;

// ---------- a planta da fase, lida uma vez ----------
const plantas = new WeakMap();
export function planta(fase) {
  let P = plantas.get(fase); if (P) return P;
  const M = monta(fase); P = { ...M, fase, idx: {}, casa: {}, mv: {}, viz: [], prox: M.prox, segue: [], temExtintor: false, chaoLista: [] };
  for (const m of M.moveis) { m.raio = Math.hypot(m.W, m.H) / 2; m.atropela = !!(fase.moveis || []).find(f => f.id === m.id)?.atropela; P.mv[m.id] = m; }
  M.est.forEach((e, k) => { P.idx[e.id] = k; if (e.item) { P.casa[e.item.id] = k; if (e.item.t === 'extintor') P.temExtintor = true; } });
  M.est.forEach((e, k) => {
    P.viz[k] = []; M.est.forEach((o, j) => { if (j !== k && o.mv === e.mv && Math.abs(o.x - e.x) + Math.abs(o.z - e.z) < 1.1 && INFLAMA.has(o.e)) P.viz[k].push(j); });
    if (e.e === 'esteira') { const g = e.mv ? P.mv[e.mv] : P, c = g.cel[Math.floor(e.z + e.dz)]?.[Math.floor(e.x + e.dx)]; P.segue[k] = { est: c?.est ? P.est.findIndex(o => o.id === c.est) : -1, chao: !!c?.chao, parede: !c || c.parede }; }
  });
  for (let z = 0; z < M.H; z++) for (let x = 0; x < M.W; x++) if (M.cel[z][x].chao) P.chaoLista.push([x + .5, z + .5, null]);
  for (const m of M.moveis) for (let z = 0; z < m.H; z++) for (let x = 0; x < m.W; x++) if (m.cel[z][x].chao) P.chaoLista.push([x + .5, z + .5, m.id]);
  P.pulas = P.chaoLista.filter(q => q[2] === null && M.cel[q[1] - .5][q[0] - .5].pula);
  P.nasce = M.nasce.filter(Boolean); if (!P.nasce.length) P.nasce = P.chaoLista.slice(0, 6);
  P.pratos = (fase.pratos || []).filter(p => PRATOS[p]); if (!P.pratos.length) P.pratos = ['salada'];
  // grupos que podem cozinhar juntos em cada vasilha, só com o que esta fase pede
  P.grupos = {}; for (const v in VASILHAS) P.grupos[v] = [];
  for (const p of P.pratos) for (const g of gruposDe(p)) if (!P.grupos[g.v].some(o => o.in.join() === g.in.join())) P.grupos[g.v].push(g);
  P.serve = {}; for (const e of ['tabua', 'pilao', 'liquidificador']) P.serve[e] = new Set(P.pratos.flatMap(p => precisos(p)).filter(c => c.endsWith(':' + FAZ[e].p)).map(c => c.split(':')[0]));
  plantas.set(fase, P); return P;
}
// [{v:'panela', in:['peixe:cortado',...], sai:['peixe:cozido',...]}] de um prato
const memoG = {};
export function gruposDe(p) {
  if (memoG[p]) return memoG[p];
  const D = PRATOS[p], r = [], visto = new Set();
  for (const c of D.c) {
    const [i, pr] = c.split(':'), v = VIRA[pr]; if (!v || visto.has(c)) continue;
    const g = (D.junto || []).find(j => j.includes(i)) || [i], sai = g.map(k => k + ':' + pr).filter(k => D.c.includes(k)); sai.forEach(k => visto.add(k));
    r.push({ v, sai, in: sai.map(k => { const n = k.split(':')[0] + ':'; return VASILHAS[v].aceita.find(a => a.startsWith(n)) || n + 'cru'; }) });
  }
  return memoG[p] = r;
}
const precisos = p => [...PRATOS[p].c, ...gruposDe(p).flatMap(g => g.in)];

// ---------- referenciais ----------
const T = { x: 0, z: 0, a: 0 };
function paraMundo(P, amb, mv, x, z, o = T) {
  const m = mv != null ? P.mv[mv] : null, b = m && amb.moveis[mv]; if (!b) { o.x = x; o.z = z; o.a = 0; return o; }
  const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - m.W / 2, dz = z - m.H / 2; o.x = b.x + m.W / 2 + dx * c + dz * s; o.z = b.z + m.H / 2 - dx * s + dz * c; o.a = b.a; return o;
}
function paraMovel(P, amb, mv, x, z, o) {
  const m = P.mv[mv], b = amb.moveis[mv], c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x - m.W / 2, dz = z - b.z - m.H / 2; o.x = m.W / 2 + dx * c - dz * s; o.z = m.H / 2 + dx * s + dz * c; o.a = b.a; return o;
}
export function mundoDe(E, fase, obj) {
  const P = planta(fase), o = paraMundo(P, ambiente(fase, E.t), obj.mv, obj.x, obj.z, {}); o.a = giro(o.a + (obj.ang ?? obj.a ?? 0)); return o;
}
const solida = (g, x, z) => { const c = g.cel[z]?.[x]; return !!c && (c.parede || c.est !== null); };

// penetração mais funda de um círculo nos sólidos (base e móveis). Resposta em F, no mundo.
const F = { d: 0, nx: 0, nz: 0, mv: null }, L = { x: 0, z: 0, a: 0 };
function furaGrade(g, x, z, r, mv, a) {
  const x0 = Math.floor(x - r), x1 = Math.floor(x + r), z0 = Math.floor(z - r), z1 = Math.floor(z + r);
  for (let cz = z0; cz <= z1; cz++) for (let cx = x0; cx <= x1; cx++) {
    if (!solida(g, cx, cz)) continue;
    const px = prende(x, cx, cx + 1), pz = prende(z, cz, cz + 1); let dx = x - px, dz = z - pz, h = Math.hypot(dx, dz), d;
    if (h > G) { d = r - h; if (d <= 0) continue; dx /= h; dz /= h; }
    else { // o centro entrou na célula: sai pelo lado aberto mais perto
      let m = 9; dx = 0; dz = 0;
      for (const [ex, ez, q] of [[-1, 0, x - cx], [1, 0, cx + 1 - x], [0, -1, z - cz], [0, 1, cz + 1 - z]]) { const k = q + (solida(g, cx + ex, cz + ez) ? 2 : 0); if (k < m) { m = k; dx = ex; dz = ez; } }
      d = r + m;
    }
    if (d > F.d) { const c = Math.cos(a), s = Math.sin(a); F.d = d; F.nx = dx * c + dz * s; F.nz = -dx * s + dz * c; F.mv = mv; }
  }
}
function fura(P, amb, x, z, r) {
  F.d = 0; F.mv = null; furaGrade(P, x, z, r, null, 0);
  for (const m of P.moveis) { const b = amb.moveis[m.id]; if (Math.hypot(x - b.x - m.W / 2, z - b.z - m.H / 2) > m.raio + r) continue; paraMovel(P, amb, m.id, x, z, L); furaGrade(m, L.x, L.z, r, m.id, b.a); }
  return F.d;
}
// que chão há em (x,z) do mundo? Resposta em A. O piso do móvel fica por cima do piso da base.
const A = { mv: null, x: 0, z: 0, a: 0, cel: null }, firme = c => !!c && (c.chao || c.parede || c.est !== null);
function noPiso(g, mv, x, z, a, tol) {
  for (let k = 0; k < (tol ? 5 : 1); k++) { const c = g.cel[Math.floor(z + (k === 3 ? tol : k === 4 ? -tol : 0))]?.[Math.floor(x + (k === 1 ? tol : k === 2 ? -tol : 0))]; if (firme(c)) { A.mv = mv; A.x = x; A.z = z; A.a = a; A.cel = c; return true; } }
  return false;
}
function apoio(P, amb, x, z, mv, tol) {
  if (mv != null && P.mv[mv]) { paraMovel(P, amb, mv, x, z, L); if (noPiso(P.mv[mv], mv, L.x, L.z, L.a, 0)) return true; }
  for (const m of P.moveis) if (m.id !== mv) { paraMovel(P, amb, m.id, x, z, L); if (noPiso(m, m.id, L.x, L.z, L.a, 0)) return true; }
  if (noPiso(P, null, x, z, 0, 0)) return true;
  if (tol) { if (mv != null && P.mv[mv]) { paraMovel(P, amb, mv, x, z, L); if (noPiso(P.mv[mv], mv, L.x, L.z, L.a, tol)) return true; } return noPiso(P, null, x, z, 0, tol); }
  return false;
}
const livre = (P, amb, x, z, r = .3) => apoio(P, amb, x, z, null, 0) && A.cel.chao && fura(P, amb, x, z, r) < .02;
function achaLivre(P, amb, x, z, ate = 3, r = .3) {
  if (livre(P, amb, x, z, r)) return [x, z];
  for (let d = .15; d <= ate; d += .15) for (let k = 0; k < 16; k++) { const a = k * TAU / 16, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (livre(P, amb, X, Z, r)) return [X, Z]; }
  return null;
}
const naAgua = (P, x, z) => !!P.cel[Math.floor(z)]?.[Math.floor(x)]?.agua;

// ---------- criar, entrar e sair ----------
const novoCoz = c => ({
  id: String(c.id), nome: String(c.nome ?? ''), boneco: JEITO_DE[c.boneco] ? c.boneco : BONECOS[0].id, cor: c.cor ?? null, bot: c.bot ?? null, x: 0, z: 0, vx: 0, vz: 0, ang: 0, mv: null, mao: null, alvo: null, acao: '', mira: 0, corre: 0, tonto: 0, caiu: 0, jeito: 0, jeitoAte: 0, sinal: null, voo: null,
  st: { cortes: 0, socos: 0, lavou: 0, entregas: 0, gorjeta: 0, queimou: 0, apagou: 0, arremessos: 0, pegou_ar: 0, caiu: 0, atropelado: 0, esbarra: 0, errou: 0, metros: 0, sinais: 0, lixo: 0, jeitos: 0, pulos: 0 },
  // memória de botões: últimos contadores vistos (cp pega, cd corre, cs sinal, cj jeito), USAR no passo anterior, toques guardados e esperas
  cp: null, cd: null, cs: null, cj: null, ua: 0, bp: 0, bd: 0, rec: 0, imu: 0, ac: 0, pul: 0,
});
const forca = E => { let n = 0; for (const c of E.coz) n += c.bot == null ? 1 : NUM.ajudante[c.bot] ?? NUM.ajudante[1]; n = prende(n, 0, 9); const k = Math.min(8, Math.floor(n)); return ESC[k] + (ESC[k + 1] - ESC[k]) * (n - k); };
function acertaMetas(E, fase) {
  const base = fase.metas || [100, 200, 300], tot = Math.max(1, fase.tempo || 180), f = E.modo === 'semfim' ? forca(E) : (E.soma + forca(E) * Math.max(0, E.resta)) / tot;
  E.metas = [0, 1, 2].map(k => Math.max(5, Math.round((base[k] || 100 * (k + 1)) * f * dif(E).meta / 5) * 5)); contaEstrelas(E);
}
const contaEstrelas = E => { E.estrelas = E.metas.filter(m => E.pontos >= m).length; };
function poeNoComeco(E, P, c, k, amb) {
  let m = null, md = -1;
  for (let j = 0; j < P.nasce.length; j++) {
    const n = P.nasce[(k + j) % P.nasce.length], w = paraMundo(P, amb, n[2], n[0], n[1], {}); if (!livre(P, amb, w.x, w.z)) continue;
    let d = 9; for (const o of E.coz) if (o !== c && !o.caiu) { const q = paraMundo(P, amb, o.mv, o.x, o.z); d = Math.min(d, Math.hypot(q.x - w.x, q.z - w.z)); }
    if (d > .8) { m = w; break; } if (d > md) { md = d; m = w; }
  }
  if (!m) for (const n of P.chaoLista) { const w = paraMundo(P, amb, n[2], n[0], n[1], {}); if (livre(P, amb, w.x, w.z)) { m = w; break; } }
  if (!m) { const n = P.nasce[0] || [1, 1, null]; m = paraMundo(P, amb, n[2], n[0], n[1], {}); }
  apoio(P, amb, m.x, m.z, null, 0) || (A.mv = null, A.x = m.x, A.z = m.z, A.a = 0); c.mv = A.mv; c.x = A.x; c.z = A.z; c.ang = giro(-A.a); c.vx = c.vz = 0;
}
export function criaPartida({ semente = 1, fase, modo = 'campanha', dificuldade = 'normal', cozinheiros = [] }) {
  const P = planta(fase), amb = ambiente(fase, 0);
  const E = {
    v: 1, fase: fase.id, modo: modo === 'semfim' ? 'semfim' : 'campanha', dificuldade: DIF[dificuldade] ? dificuldade : 'normal', t: 0, rng: (num(semente) * 2654435761 | 0) ^ 0x5bd1e995, etapa: 'contagem', resta: modo === 'semfim' ? 0 : fase.tempo || 180,
    pontos: 0, metas: [0, 0, 0], estrelas: 0, combo: 0, entregues: 0, perdidos: 0, seguidos: 0, coz: [], est: structuredClone(P.est), chao: [], pedidos: [], volta: [],
    ni: P.prox, np: 1, prx: 0, ult: null, soma: 0, avs: '',
  };
  for (const c of cozinheiros.slice(0, MAX_COZ)) { if (E.coz.some(o => o.id === String(c.id))) continue; const n = novoCoz(c); E.coz.push(n); poeNoComeco(E, P, n, E.coz.length - 1, amb); }
  acertaMetas(E, fase); return E;
}
export function entra(E, fase, coz) {
  const id = String(coz.id), ja = E.coz.find(c => c.id === id);
  if (ja) { for (const k of ['nome', 'boneco', 'cor', 'bot']) if (coz[k] !== undefined) ja[k] = coz[k]; if (!JEITO_DE[ja.boneco]) ja.boneco = BONECOS[0].id; ja.cp = ja.cd = ja.cs = ja.cj = null; ja.ua = 0; acertaMetas(E, fase); return ja; }
  if (E.coz.length >= MAX_COZ) return null;
  const c = novoCoz(coz), P = planta(fase); c.imu = 1; E.coz.push(c); poeNoComeco(E, P, c, E.coz.length - 1, ambiente(fase, E.t)); acertaMetas(E, fase); return c;
}
export function sai(E, id, fase) {
  const k = E.coz.findIndex(c => c.id === String(id)); if (k < 0) return false;
  const c = E.coz[k];
  if (c.mao) {
    // sem a fase (o contrato não passa), o item volta por conta própria; com ela, fica no chão onde a pessoa estava
    const it = c.mao; c.mao = null;
    if (fase && !c.caiu) { const P = planta(fase), amb = ambiente(fase, E.t), w = c.voo ? { x: c.voo.x1, z: c.voo.z1 } : paraMundo(P, amb, c.mv, c.x, c.z); solta(E, P, amb, it, w.x, w.z, null, null, !!c.voo); }
    else devolveItem(E, it);
  }
  E.coz.splice(k, 1); if (fase) acertaMetas(E, fase); else E.remeta = 1; return true;
}

// ---------- andar ----------
const NADA = { x: 0, z: 0, u: 0, p: null, d: null, s: null, j: null, a: null };
function limpa(e) {
  if (!e || typeof e !== 'object') return NADA;
  let x = prende(num(e.x), -1, 1), z = prende(num(e.z), -1, 1); const h = Math.hypot(x, z); if (h < .14) x = z = 0; else if (h > 1) { x /= h; z /= h; }
  const c = v => typeof v === 'number' && v - v === 0 ? v : null; return { x, z, u: e.u ? 1 : 0, p: c(e.p), d: c(e.d), s: c(e.s), j: c(e.j), a: Array.isArray(e.a) && e.a.every(v => c(v) != null && Math.abs(v) < 200) && e.a.length === 2 ? e.a : null };
}
// contador que só cresce: verdadeiro quando houve toque novo. O primeiro valor visto só marca o começo; um pacote velho não repete o toque.
function tocou(c, k, v) { if (v === null) return false; const a = c[k]; if (a == null) { c[k] = v; return false; } if (v > a) { c[k] = v; return true; } if (v < a - 8) c[k] = v; return false; }
const comJeito = (E, c, j) => c.jeitoAte > E.t && JEITO_DE[c.boneco] === j;
const algumJeito = (E, j) => { for (const c of E.coz) if (comJeito(E, c, j)) return c; return null; };

const W1 = { x: 0, z: 0, a: 0 }, W2 = { x: 0, z: 0, a: 0 };
function anda(E, P, amb, c, en, dt, R) {
  if (c.caiu > 0) return;
  if (c.mv != null && !amb.moveis[c.mv]) c.mv = null;
  if (c.voo) { // na cama elástica: segue sozinho até o destino e, no instante em que chega, já sai andando
    const v = c.voo, resta = (1 - v.t) * NUM.voo; if (tocou(c, 'cd', en.d)) c.bd = NUM.memoria; else if (c.bd > 0) c.bd -= Math.min(dt, resta); if (c.rec > 0) c.rec = Math.max(0, c.rec - Math.min(dt, resta));
    if (dt < resta - G) { v.t += dt / NUM.voo; c.x = v.x0 + (v.x1 - v.x0) * v.t; c.z = v.z0 + (v.z1 - v.z0) * v.t; return; }
    c.x = v.x1; c.z = v.z1; c.voo = null; c.pul = NUM.vooEspera; dt = Math.max(0, dt - resta); const h = Math.hypot(c.vx, c.vz) || 1, q = Math.min(1, NUM.vel * .8 / h); c.vx *= q; c.vz *= q; if (R) R.ev('pousa', c.x, c.z, { c: c.id });
  } else if (c.pul > 0) c.pul = Math.max(0, c.pul - dt);
  paraMundo(P, amb, c.mv, c.x, c.z, W1); let x = W1.x, z = W1.z, ang = c.ang + W1.a; const co = Math.cos(W1.a), se = Math.sin(W1.a); let vx = c.vx * co + c.vz * se, vz = -c.vx * se + c.vz * co;
  const preso = c.tonto > 0 || E.etapa !== 'jogando', ix = preso ? 0 : en.x, iz = preso ? 0 : en.z, mag = Math.hypot(ix, iz);
  if (c.rec > 0) c.rec = Math.max(0, c.rec - dt); if (c.bd > 0) c.bd -= dt;
  if (tocou(c, 'cd', en.d) && !preso) c.bd = NUM.memoria;
  if (mag > .1 && !(en.a && c.acao === 'mira')) ang += giro(Math.atan2(ix, iz) - ang) * (1 - Math.exp(-dt * NUM.gira));
  const alaga = amb.mare > .5 && c.mv == null && !!P.cel[Math.floor(z)]?.[Math.floor(x)]?.baixo;
  const liso = amb.geada > 0 && c.mv == null && P.cel[Math.floor(z)]?.[Math.floor(x)]?.gelo ? amb.geada : 0;
  let vel = NUM.vel; if (comJeito(E, c, 'folego')) vel *= NUM.folego; if (liso) vel *= 1 + (NUM.gelo.vel - 1) * liso; if (c.acao === 'mira') vel *= NUM.miraVel; else if (c.acao === 'apaga') vel *= .55; if (alaga) vel *= NUM.alagado;
  if (c.bd > 0 && c.rec <= 0 && c.corre <= 0 && !preso && c.acao !== 'mira') {
    c.bd = 0; c.corre = NUM.corridaDura; c.rec = NUM.corridaEspera; const a = mag > .1 ? Math.atan2(ix, iz) : ang, f = NUM.corrida * (alaga ? .6 : 1) * (vel > NUM.vel ? 1.15 : 1); ang = a; vx = Math.sin(a) * f; vz = Math.cos(a) * f; if (R) R.corre(c, x, z);
  }
  if (c.corre > 0) { c.corre = Math.max(0, c.corre - dt); if (mag > .1) { const h = Math.hypot(vx, vz), k = 1 - Math.exp(-dt * 6); vx += (ix / mag * h - vx) * k; vz += (iz / mag * h - vz) * k; } }
  else {
    let q = c.tonto > 0 ? 3.5 : mag > .1 ? NUM.acel : NUM.freia; if (liso) { q += (Math.min(q, mag > .1 ? NUM.gelo.acel : NUM.gelo.freia) - q) * liso; if (vx * vx + vz * vz > vel * vel * 1.3) q = Math.max(q, 5); }   // no gelo demora a pegar e a parar; o excesso da corrida some logo
    const k = 1 - Math.exp(-dt * q); vx += (ix * vel - vx) * k; vz += (iz * vel - vz) * k; if (mag < .1 && Math.abs(vx) + Math.abs(vz) < .02) vx = vz = 0; }
  const ox = x, oz = z; x += (vx + amb.vento[0] * .35 + amb.balanco[0]) * dt; z += (vz + amb.vento[1] * .35 + amb.balanco[1]) * dt;
  // redemoinho: carrega e puxa para o meio, mas nunca para fora do chão
  for (const r of amb.redemoinhos) {
    const dx = r.x - x, dz = r.z - z, h = Math.hypot(dx, dz); if (h >= r.raio) continue; const w = Math.min(1, (r.raio - h) / (r.raio * .3)) * r.f, px = (r.vx + dx * NUM.puxa) * w * dt, pz = (r.vz + dz * NUM.puxa) * w * dt;
    if (apoio(P, amb, x + px, z + pz, c.mv, 0)) { x += px; z += pz; } else if (apoio(P, amb, x + px, z, c.mv, 0)) x += px; else if (apoio(P, amb, x, z + pz, c.mv, 0)) z += pz;
  }
  // empurrão leve entre cozinheiros: cada um cede a sua metade
  for (const o of E.coz) {
    if (o === c || o.caiu > 0 || o.voo) continue; paraMundo(P, amb, o.mv, o.x, o.z, W2); let dx = x - W2.x, dz = z - W2.z, h = Math.hypot(dx, dz); const j = NUM.raio * 2 - h; if (j <= 0) continue;
    if (h < G) { dx = c.id < o.id ? 1 : -1; dz = 0; h = 1; } dx /= h; dz /= h;
    if (j > .15) { const q = dx * .88 - dz * .48; dz = dx * .48 + dz * .88; dx = q; }   // amontoados na mesma linha (empurrados por um móvel): desviam em vez de ficar espremidos
    x += dx * j * .4; z += dz * j * .4;
    if (R && c.corre > 0 && vx * -dx + vz * -dz > 2.6) R.esbarra(c, o, -dx, -dz, x, z);
  }
  // sólidos: resolve o mais fundo primeiro, assim a emenda entre balcões não segura ninguém
  let bateu = false, hit = null;
  for (let k = 0; k < 4; k++) {
    if (fura(P, amb, x, z, NUM.raio) < 1e-4) break;
    const { nx, nz, d, mv } = F; x += nx * d; z += nz * d; const vn = vx * nx + vz * nz; if (vn < 0) { vx -= nx * vn; vz -= nz * vn; } if (ix * nx + iz * nz < -.5) bateu = true;
    if (mv != null && mv !== c.mv) { const m = P.mv[mv], b = amb.moveis[mv], rx = x - b.x - m.W / 2, rz = z - b.z - m.H / 2, v = (b.vx + b.va * rz) * nx + (b.vz - b.va * rx) * nz; if (m.atropela && v > .8) hit = { nx, nz, v, b }; }
  }
  // quina: empurrando de frente com só um pedaço do corpo preso, escorrega para o lado livre
  if (bateu && mag > .5 && c.corre <= 0) {
    const ux = ix / mag, uz = iz / mag;
    if ((x - ox) * ux + (z - oz) * uz < vel * dt * .4) for (const s of [.1, -.1, .2, -.2]) { const px = x - uz * s, pz = z + ux * s; if (fura(P, amb, px, pz, NUM.raio) < .01 && fura(P, amb, px + ux * .3, pz + uz * .3, NUM.raio) < .01) { const q = Math.min(Math.abs(s), vel * dt * .7) * Math.sign(s); x -= uz * q; z += ux * q; break; } }
  }
  if (hit && R && c.imu <= 0) { R.atropela(c, x, z); vx = hit.nx * (4 + hit.v); vz = hit.nz * (4 + hit.v); }
  // espremido entre um móvel e uma parede: salta para o lugar livre mais perto
  if (fura(P, amb, x, z, NUM.raio) > .1) { const q = achaLivre(P, amb, x, z); if (q) { x = q[0]; z = q[1]; vx = vz = 0; } else if (R) { cai(E, P, amb, c, x, z, R); return; } }
  if (R) { c.ac += Math.hypot(x - ox, z - oz); if (c.ac >= 1) { c.ac -= 1; c.st.metros++; } }
  if (apoio(P, amb, x, z, c.mv, .16)) { c.mv = A.mv; c.x = A.x; c.z = A.z; const k = Math.cos(A.a), s = Math.sin(A.a); c.vx = vx * k - vz * s; c.vz = vx * s + vz * k; c.ang = giro(ang - A.a);
    // pisou na cama elástica andando (ou embalado): voa. Quem está parado em cima dela fica.
    const q = c.mv == null && !(c.pul > 0) && E.etapa === 'jogando' && P.cel[Math.floor(z)]?.[Math.floor(x)]?.pula;
    if (q && (mag > .1 || Math.hypot(vx, vz) > .5)) { const v = c.voo = { x0: x, z0: z, x1: Math.floor(x) + .5 + q[0], z1: Math.floor(z) + .5 + q[1], t: 0 }; c.vx = (v.x1 - x) / NUM.voo; c.vz = (v.z1 - z) / NUM.voo; c.ang = Math.atan2(c.vx, c.vz); c.corre = c.mira = 0; c.acao = ''; if (R) { c.st.pulos++; R.ev('pula', x, z, { c: c.id }); } } }
  else if (R) cai(E, P, amb, c, x, z, R);
  else { c.mv = null; c.x = x; c.z = z; c.vx = vx; c.vz = vz; c.ang = giro(ang); }
}
export function move(E, fase, c, entrada, dt) {
  const P = planta(fase), amb = ambiente(fase, E.t), en = limpa(entrada); dt = prende(num(dt), 0, .25);
  while (dt > G) { const d = Math.min(dt, 1 / 30); anda(E, P, amb, c, en, d, null); dt -= d; }
}
function cai(E, P, amb, c, x, z, R) {
  c.caiu = NUM.caiu; c.mv = null; c.x = x; c.z = z; c.vx = c.vz = 0; c.corre = c.mira = c.bp = c.tonto = 0; c.voo = null; c.acao = ''; c.alvo = null; c.st.caiu++; R.ev('caiu', x, z, { c: c.id });
  if (c.mao) { const it = c.mao; c.mao = null; if (leve(it) && naAgua(P, x, z)) { E.chao.push({ id: it.id, item: it, x, y: 0, z, vx: 0, vy: 0, vz: 0, mv: null, boia: 1 }); R.ev('boia', x, z, { o: oque(it) }); } else perde(E, it, x, z, R); }
}

// ---------- itens que somem voltam ----------
function devolveItem(E, it) {
  if (leve(it)) return; if (it.t === 'prato') E.volta.push({ t: E.t + NUM.louca, n: it.n || 1 });
  else { if (it.c) { it.c = []; it.q = 0; delete it.de; } E.volta.push({ t: E.t + NUM.voltaVasilha, item: it }); }
}
function perde(E, it, x, z, R) { R?.ev('cai_item', x, z, { o: oque(it) }); devolveItem(E, it); }
function volta(E, P, amb, R) {
  for (let k = E.volta.length - 1; k >= 0; k--) {
    const v = E.volta[k]; if (v.t > E.t) continue; let s = null;
    if (v.item) {
      const casa = E.est[P.casa[v.item.id]], serve = s => s && !s.item && !(s.fogo > 0) && (s.e === 'balcao' || VASILHAS[v.item.t]?.em === s.e); s = serve(casa) ? casa : E.est.find(s => s.e !== 'balcao' && serve(s)) || E.est.find(serve); if (!s) continue; s.item = v.item; s.prog = 0;
    } else { s = E.est.find(s => s.e === 'devolve') || E.est.find(s => s.e === 'pratos') || E.est.find(s => s.e === 'pia'); if (s) s.n = (s.n || 0) + v.n; }
    E.volta.splice(k, 1); if (s) { const w = paraMundo(P, amb, s.mv, s.x, s.z, W2); R.ev(v.item ? 'poe' : 'prato_volta', w.x, w.z, { e: s.id }); }
  }
}
// põe no chão perto de (x,z), no referencial certo
// guarda: a comida não pode sumir (redemoinho, cama elástica); sem chão por perto, vai para o chão livre mais próximo que houver
function solta(E, P, amb, it, x, z, R, de, guarda) {
  let q = achaLivre(P, amb, x, z, 4, .15);
  if (!q && guarda) { let m = 1e9; for (const n of P.chaoLista) { const w = paraMundo(P, amb, n[2], n[0], n[1], W2), h = Math.hypot(w.x - x, w.z - z); if (h < m && livre(P, amb, w.x, w.z, .15)) { m = h; q = [w.x, w.z]; } } }
  if (!q) { perde(E, it, x, z, R); return; }
  apoio(P, amb, q[0], q[1], null, 0); const j = { id: it.id, item: it, x: A.x, y: 0, z: A.z, vx: 0, vy: 0, vz: 0, mv: A.mv, ...(de ? { de } : {}) }; E.chao.push(j); if (!guarda) salta(E, P, j, R);
}
// comida que cai na cama elástica também voa
function salta(E, P, j, R) {
  const q = j.mv == null && P.pulas.length && P.cel[Math.floor(j.z)]?.[Math.floor(j.x)]?.pula; if (!q) return false;
  const x1 = Math.floor(j.x) + .5 + q[0], z1 = Math.floor(j.z) + .5 + q[1]; j.voo = { x0: j.x, z0: j.z, x1, z1, t: 0 }; j.vx = (x1 - j.x) / NUM.voo; j.vz = (z1 - j.z) / NUM.voo; j.vy = 0; j.em = E.t; delete j.b; R?.ev('pula', j.x, j.z, { i: j.id, o: oque(j.item) }); return true;
}

// ---------- o que combina com o quê ----------
let motivo = '', tiraM = false, tiraO = false;
const nao = m => { motivo = m; return 0; };
function dentro(c, d) { for (let k = 0; k < c.length; k++) if (!d.includes(c[k]) || c.indexOf(c[k]) !== k) return false; return true; }
function cabeNoPrato(P, c, mais) { const t = c.concat(mais); for (const p of P.pratos) if (dentro(t, PRATOS[p].c)) return true; return false; }
function cabeNaVas(P, v, k) {
  const V = VASILHAS[v.t], i = k.split(':')[0];
  if (v.q >= 2) return nao('Queimou! Esvazie na lixeira');
  if (!V.aceita.includes(k)) { const q = V.aceita.find(a => a.startsWith(i + ':')); return nao(q && k.endsWith(':cru') ? `Antes, ${verbo(q)} ${minI(i)}` : `${nomeI(i)} não vai ${NA[v.t]}`); }
  if (v.c.length >= V.cabe) return nao(v.t === 'cesto' ? 'O cesto está cheio' : `A ${V.nome.toLowerCase()} está cheia`);
  const t = v.c.concat(k); return P.grupos[v.t].some(g => dentro(t, g.in)) ? 3 : nao(v.c.length ? `${nomeI(i)} não combina com o que está ${NA[v.t]}` : `Nenhum pedido daqui leva ${minI(i)} ${NA[v.t]}`);
}
const verbo = k => ({ cortado: 'corte', socado: 'soque', batido: 'bata' })[k.split(':')[1]] || 'prepare';
const saiDe = v => v.c.map(k => k.split(':')[0] + ':' + VASILHAS[v.t].vira);
function serve(P, v, pr, faz) {
  if (pr.sujo) return nao('Esse prato está sujo'); if (!v.c.length) return nao(`Não tem nada ${NA[v.t]}`); if (v.q >= 2) return nao('Queimou! Esvazie na lixeira'); if (v.q < 1) return nao('Ainda não está pronto');
  const cheio = P.grupos[v.t].some(g => g.in.length === v.c.length && dentro(v.c, g.in));
  if (!cheio) { const g = P.grupos[v.t].find(g => dentro(v.c, g.in)); return nao(g ? `Falta ${minI(g.in.find(k => !v.c.includes(k)).split(':')[0])} ${NA[v.t]}` : 'Nenhum pedido leva isso'); }
  const s = saiDe(v); if (!cabeNoPrato(P, pr.c, s)) return nao('Não combina com esse prato');
  if (faz) { pr.c.push(...s); v.c = []; v.q = 0; delete v.de; } return 3;
}
// m: o que está na mão; o: o que está no balcão, no chão ou na outra mão. Devolve 0 (com motivo) ou quanto faz sentido.
function combina(P, m, o, faz, quem) {
  tiraM = tiraO = false; motivo = '';
  if (m.t === 'ing') {
    if (o.t === 'prato') { if (o.sujo) return nao('Esse prato está sujo'); if (!cabeNoPrato(P, o.c, [comp(m)])) return nao(m.p === 'cru' ? `${nomeI(m.i)} ainda está cru` : `${nomeI(m.i)} não combina com esse prato`); tiraM = true; if (faz) o.c.push(comp(m)); return 3; }
    if (ehVas(o)) { const v = cabeNaVas(P, o, comp(m)); if (v) { tiraM = true; if (faz) botaNaVas(o, comp(m), quem); } return v; }
  } else if (m.t === 'prato') {
    if (o.t === 'prato' && m.sujo && o.sujo) { tiraM = true; if (faz) o.n = (o.n || 1) + (m.n || 1); return 2; }
    if (m.sujo) return nao('Prato sujo vai para a pia');
    if (o.t === 'ing') { if (!cabeNoPrato(P, m.c, [comp(o)])) return nao(o.p === 'cru' ? `${nomeI(o.i)} ainda está cru` : `${nomeI(o.i)} não combina com esse prato`); tiraO = true; if (faz) m.c.push(comp(o)); return 3; }
    if (ehVas(o)) return serve(P, o, m, faz);
    if (o.t === 'prato' && !o.sujo && m.c.length && o.c.length) { if (!cabeNoPrato(P, o.c, m.c)) return nao('Esses pratos não se juntam'); if (faz) { o.c.push(...m.c); m.c = []; } return 3; }
    if (o.t === 'prato' && !o.sujo && m.c.length && !o.c.length) return nao('Aqui já tem um prato');
  } else if (ehVas(m)) {
    if (o.t === 'prato') return serve(P, m, o, faz);
    if (o.t === 'ing') { const v = cabeNaVas(P, m, comp(o)); if (v) { tiraO = true; if (faz) botaNaVas(m, comp(o), quem); } return v; }
  }
  return nao('Aqui já tem coisa');
}
function botaNaVas(v, k, quem) { const n = v.c.length; v.q = n ? Math.min(1, v.q) * n / (n + 1) : 0; v.c.push(k); if (quem) v.de = quem; }
// a estação vazia aceita este item?
function aceita(P, s, m) {
  if (s.e === 'balcao' || s.e === 'esteira') return 1;
  if (FAZ[s.e]) { if (m.t !== 'ing') return nao(`${ONDE[s.e]} só vai ingrediente`); if (m.p !== 'cru') return nao(`${nomeI(m.i)} já está ${PREPAROS[m.p]}`); return FAZ[s.e].i.includes(m.i) ? P.serve[s.e].has(m.i) ? 3 : .8 : nao(`${nomeI(m.i)} não vai ${ONDE[s.e].toLowerCase()}`); }
  if (s.e === 'fogao' || s.e === 'fritadeira' || s.e === 'forno') return VASILHAS[m.t]?.em === s.e ? m.c.length ? 3 : 2 : nao(ehVas(m) ? `${VASILHAS[m.t].nome} não vai aqui` : m.t === 'ing' ? `Use uma vasilha para ${s.e === 'fogao' ? 'cozinhar' : s.e === 'forno' ? 'assar' : 'fritar'}` : 'Aqui só vai vasilha');
  return nao('Aqui não dá para deixar isso');
}
// cabe lenha neste fogão? (com vasilha em cima ou não)
const querLenha = (s, it) => it.t !== 'lenha' ? false : s.lenha == null ? s.e === 'fogao' || s.e === 'forno' ? nao('Este fogão não usa lenha') : false : s.lenha < NUM.lenhaCabe ? true : nao('Ainda tem bastante lenha');
const poeLenha = s => { s.lenha = Math.min(1, s.lenha + 1); };
const ocupada = s => s.e === 'liquidificador' && s.item?.t === 'ing' && s.item.p === 'cru';

// PEGAR/LARGAR na estação s. Sem `faz`, só diz quanto faz sentido (0 = não dá, com motivo).
function naEstacao(E, P, c, s, faz, R) {
  motivo = ''; const m = c.mao, o = s.item;
  if (s.fogo > 0 && !(!m && o?.t === 'extintor')) return nao('Está pegando fogo!');   // o extintor sai até do meio do fogo
  const poe = tipo => { if (faz) R.est(tipo, s, { c: c.id }); };
  if (m?.t === 'lenha' && (s.lenha != null || s.e === 'fogao' || s.e === 'forno')) { if (!querLenha(s, m)) return 0; if (faz) { poeLenha(s); c.mao = null; poe('poe_lenha'); } return 3; }
  if (!m) {
    if (o) { if (ocupada(s)) return nao('Ainda está batendo'); if (faz) { c.mao = o; s.item = null; s.prog = 0; poe('pega'); } return usavel(s) ? 1.2 : ehVas(o) ? o.c.length && o.q < 1 && VASILHAS[o.t].em === s.e ? .8 : 1.5 : 2; }
    if (s.e === 'caixa') { if (faz) { c.mao = { id: 'i' + E.ni++, t: 'ing', i: s.i, p: 'cru' }; poe('pega'); } return 2; }
    if (s.e === 'lenheiro') { if (faz) { c.mao = { id: 'i' + E.ni++, t: 'lenha' }; poe('pega'); } return 2; }
    if (s.e === 'pratos') { if (!(s.n > 0)) return nao('Acabaram os pratos limpos: lave a louça'); if (faz) { s.n--; c.mao = { id: 'i' + E.ni++, t: 'prato', c: [] }; poe('pega'); } return 2; }
    if (s.e === 'devolve') { if (!(s.n > 0)) return nao(''); if (faz) { c.mao = { id: 'i' + E.ni++, t: 'prato', c: [], sujo: true, n: s.n }; s.n = 0; poe('pega'); } return 2; }
    if (s.e === 'pia' && s.n > 0) return nao('Segure USAR para lavar');
    return nao('');
  }
  if (o) {
    const v = combina(P, m, o, faz, c.id); if (v) { const novo = o.t === 'prato' || m.t === 'prato'; if (faz) { if (tiraM) c.mao = null; if (tiraO) { s.item = null; s.prog = 0; } poe(novo ? 'junta' : 'poe'); } return v; }
    // troca: o que está pronto na estação de trabalho sai, o da mão entra
    const mot = motivo; if (s.e !== 'balcao' && s.e !== 'esteira' && !ocupada(s) && !usavel(s) && aceita(P, s, m) >= 2 && !(ehVas(o) && o.c.length && o.q < 1)) { if (faz) { c.mao = o; s.item = m; s.prog = 0; poe('troca'); } return 1.5; }
    return nao(mot);
  }
  switch (s.e) {
    case 'caixa':
      if (m.t === 'ing') { if (m.i !== s.i || m.p !== 'cru') return nao(`Este caixote é de ${minI(s.i)}`); if (faz) { c.mao = null; poe('larga'); } return .6; }
      if (ehVas(m)) { const v = cabeNaVas(P, m, s.i + ':cru'); if (v && faz) { botaNaVas(m, s.i + ':cru', c.id); poe('poe'); } return v; }
      return nao(m.t === 'prato' ? `${nomeI(s.i)} ainda está cru` : 'Largue isso antes');
    case 'lenheiro': if (m.t !== 'lenha') return nao('Aqui só fica lenha'); if (faz) { c.mao = null; poe('larga'); } return .6;
    case 'pratos': if (m.t !== 'prato' || m.sujo || m.c.length) return nao(m.sujo ? 'Prato sujo vai para a pia' : 'Aqui só fica prato limpo e vazio'); if (faz) { s.n = (s.n || 0) + 1; c.mao = null; poe('larga'); } return .9;
    case 'pia': case 'devolve': if (m.t !== 'prato' || !m.sujo) return nao(s.e === 'pia' ? 'Na pia só vai prato sujo' : 'Aqui só fica louça suja'); if (faz) { s.n = (s.n || 0) + (m.n || 1); c.mao = null; poe('larga'); } return s.e === 'pia' ? 3 : .5;
    case 'lixo': {
      if (m.t === 'extintor') return nao('O extintor não vai para o lixo'); if (!leve(m) && !m.c.length) return nao(m.sujo ? 'Prato sujo vai para a pia' : 'Já está vazio');
      const v = m.p === 'queimado' || m.q >= 2 ? 3 : .4; if (faz) { if (leve(m)) c.mao = null; else { m.c = []; if (ehVas(m)) { m.q = 0; delete m.de; } } c.st.lixo++; R.est('larga', s, { c: c.id, fora: 1 }); } return v;
    }
    case 'entrega': {
      if (m.t !== 'prato') return nao('A comida precisa ir num prato'); if (m.sujo) return nao('Prato sujo vai para a pia'); if (!m.c.length) return nao('O prato está vazio');
      const k = pedidoDe(E, m.c); if (k < 0) return nao(P.pratos.some(p => PRATOS[p].c.length === m.c.length && dentro(m.c, PRATOS[p].c)) ? 'Ninguém pediu isso agora' : 'Este prato ainda não está completo'); if (faz) { c.mao = null; entrega(E, k, m, s, c, R); } return 3;
    }
  }
  const v = aceita(P, s, m); if (v && faz) { s.item = m; s.prog = 0; c.mao = null; poe(m.t === 'ing' && FAZ[s.e] || ehVas(m) ? 'poe' : 'larga'); } return v;
}
export const usavel = s => !(s.fogo > 0) && ((s.e === 'tabua' || s.e === 'pilao') ? s.item?.t === 'ing' && s.item.p === 'cru' && FAZ[s.e].i.includes(s.item.i) : s.e === 'pia' && s.n > 0);

// ---------- escolha do alvo ----------
let alvoS = null, alvoC = null; const atrai = v => Math.min(v, 3) * .13 + (v >= 2 ? .2 : 0);
function escolhe(E, P, amb, c, usa, ruim) {
  alvoS = alvoC = null; if (c.caiu > 0 || c.voo) return 0;
  const w = paraMundo(P, amb, c.mv, c.x, c.z, W1), wx = w.x, wz = w.z, a = c.ang + w.a, sx = Math.sin(a), sz = Math.cos(a), extintor = c.mao?.t === 'extintor'; let melhor = 9, valor = 0, um = null, lx = 0, lz = 0, fx = 0, fz = 0;
  for (const s of E.est) {
    if (s.mv !== um || um === null && lx === 0 && lz === 0) { um = s.mv; if (um == null) { lx = wx; lz = wz; fx = sx; fz = sz; } else { paraMovel(P, amb, um, wx, wz, L); lx = L.x; lz = L.z; const k = Math.cos(L.a), q = Math.sin(L.a); fx = sx * k - sz * q; fz = sx * q + sz * k; } }
    const ex = s.x - lx, ez = s.z - lz; if (ex > 1.7 || ex < -1.7 || ez > 1.7 || ez < -1.7) continue;
    const qx = prende(lx, s.x - .5, s.x + .5) - lx, qz = prende(lz, s.z - .5, s.z + .5) - lz, h = Math.hypot(qx, qz); if (h > NUM.raio + NUM.alcance) continue;
    // mira meio no ponto mais perto, meio no centro: funciona de lado e na quina
    const px = qx * .6 + ex * .4, pz = qz * .6 + ez * .4, ph = Math.hypot(px, pz) || 1, cos = (px * fx + pz * fz) / ph; if (cos < .15) continue;
    let v; if (usa) v = usavel(s) ? 3 : 0; else { v = naEstacao(E, P, c, s, false, null); if (!c.mao && usavel(s)) v = Math.max(v, 2.2); } if (!v && !ruim) continue; if (extintor && v && v < 1) continue;
    const n = h * .9 + (1 - cos) * 1.1 - atrai(v) + (v ? 0 : c.mao ? .15 : .8) - (c.alvo === s.id ? .07 : 0); if (n < melhor) { melhor = n; alvoS = s; valor = v; }
  }
  if (!usa) for (const j of E.chao) {
    if (j.y > .5 || j.giro || j.voo) continue; const p = paraMundo(P, amb, j.mv, j.x, j.z, W2), dx = p.x - wx, dz = p.z - wz, h = Math.hypot(dx, dz); if (h > 1.15) continue; const cos = h < .3 ? 1 : (dx * sx + dz * sz) / h; if (cos < .1) continue;
    const v = c.mao ? combina(P, c.mao, j.item, false) : 2; if (!v) continue;
    const n = Math.max(0, h - NUM.raio) * .9 + (1 - cos) * .9 - atrai(v) - (c.alvo === j.id ? .07 : 0); if (n < melhor) { melhor = n; alvoS = null; alvoC = j; valor = v; }
  }
  return valor;
}
export function alvoDe(E, fase, c) { const P = planta(fase); return escolhe(E, P, ambiente(fase, E.t), c, false, true) ? alvoS?.id ?? alvoC?.id ?? null : null; }

// ---------- pedidos ----------
function pedidoDe(E, c) { for (let k = 0; k < E.pedidos.length; k++) { const d = PRATOS[E.pedidos[k].prato].c; if (d.length === c.length && dentro(c, d)) return k; } return -1; }
function entrega(E, k, prato, s, c, R) {
  const p = E.pedidos[k], D = PRATOS[p.prato]; E.combo = k === 0 ? Math.min(9, E.combo + 1) : 0;
  const mult = 1 + Math.min(4, Math.max(0, E.combo - 1)) * .25, gorjeta = Math.round(D.preco * .5 * prende(p.resta / p.total, 0, 1) * mult * (algumJeito(E, 'carisma') ? 2 : 1));
  E.pontos += D.preco + gorjeta; E.entregues++; E.seguidos = 0; E.pedidos.splice(k, 1); E.volta.push({ t: E.t + NUM.louca, n: 1 }); contaEstrelas(E);
  if (c) { c.st.entregas++; c.st.gorjeta += gorjeta; } R.est('entrega', s, { c: c?.id ?? null, prato: p.prato, valor: D.preco, gorjeta, combo: E.combo, id: p.id });
  for (const o of E.coz) if (o.jeito < 1 && !(o.jeitoAte > E.t)) { o.jeito = Math.min(1, o.jeito + (o === c ? .25 : .18)); if (o.jeito >= 1) R.coz('jeito_cheio', o); }
}
function pedidos(E, P, dt, R) {
  const D = dif(E), F0 = P.fase.pedidos || {}, sf = E.modo === 'semfim', ac = sf ? 1 / (1 + E.t / 200) : 1, calmo = algumJeito(E, 'carisma');
  if (!calmo) for (let k = 0; k < E.pedidos.length; k++) {
    const p = E.pedidos[k]; p.resta -= dt; if (p.resta > 0) continue;
    E.pedidos.splice(k--, 1); E.perdidos++; E.seguidos++; E.combo = 0; E.pontos = Math.max(0, E.pontos - Math.round(PRATOS[p.prato].preco * .25)); contaEstrelas(E); R.ev('pedido_perdido', P.W / 2, 0, { id: p.id, prato: p.prato });
    if (sf && E.seguidos >= 3) { acaba(E, P, R); return; }
  }
  const max = Math.min(6, (F0.max || 4) + Math.floor((E.coz.length - 1) / 2)); if (E.pedidos.length >= max) return;
  E.prx -= dt * (E.pedidos.length ? 1 : 4); if (E.prx > 0) return;
  let soma = 0; const primeiro = E.np === 1, barato = Math.min(...P.pratos.map(p => PRATOS[p].preco));
  const peso = P.pratos.map(p => { let q = 0; for (const o of E.pedidos) if (o.prato === p) q++; const w = primeiro ? PRATOS[p].preco <= barato + 5 ? 1 : 0 : 1 / (1 + q * 2.5 + (E.ult === p ? 2.5 : 0)); soma += w; return w; });
  let r = sorteia(E) * soma, i = 0; while (i < peso.length - 1 && (r -= peso[i]) >= 0) i++; while (peso[i] === 0 && i > 0) i--;
  const prato = P.pratos[i], total = Math.round((F0.paciencia || 75) * D.pac * (.75 + .1 * PRATOS[prato].c.length) * (sf ? Math.max(.1, 1 / (1 + E.t / 300 + (E.t / 600) ** 2)) : 1));
  E.pedidos.push({ id: 'p' + E.np++, prato, resta: total, total }); E.ult = prato; R.ev('pedido', P.W / 2, 0, { id: 'p' + (E.np - 1), prato });
  E.prx = (F0.cada || 20) * D.cada * ac / forca(E) * (E.np === 2 ? .5 : 1) * (.85 + .3 * sorteia(E));
}
function acaba(E, P, R) { if (E.etapa === 'fim') return; E.etapa = 'fim'; contaEstrelas(E); for (const c of E.coz) { c.acao = ''; c.mira = 0; c.corre = 0; } R.ev('fim', P.W / 2, P.H / 2, { estrelas: E.estrelas, pontos: E.pontos }); }

// ---------- ações do cozinheiro ----------
function pega(E, P, amb, c, en, dt, R) {
  if (tocou(c, 'cp', en.p)) c.bp = NUM.memoria + G; if (c.bp <= 0) return;
  c.bp -= dt; const v = escolhe(E, P, amb, c, false, true);
  if (v && alvoS) { c.bp = 0; naEstacao(E, P, c, alvoS, true, R); }
  else if (v && alvoC) {
    const j = alvoC; c.bp = 0; paraMundo(P, amb, j.mv, j.x, j.z, W2); const x = W2.x, z = W2.z;
    if (!c.mao) { c.mao = j.item; tiraO = true; R.ev('pega', x, z, { c: c.id }); } else { const novo = c.mao.t === 'prato' || j.item.t === 'prato'; combina(P, c.mao, j.item, true, c.id); if (tiraM) c.mao = null; R.ev(novo ? 'junta' : 'poe', x, z, { c: c.id }); }
    if (tiraO) { const k = E.chao.indexOf(j); if (k >= 0) E.chao.splice(k, 1); }
  } else if (c.bp <= G || Math.abs(c.vx) + Math.abs(c.vz) < .5) {   // andando, espera a memória do botão: pode chegar num balcão
    c.bp = 0; if (alvoS) { naEstacao(E, P, c, alvoS, false, null); if (motivo) erra(c, motivo, R); if (motivo || !c.mao) return; }
    if (!c.mao) return; const it = c.mao, w = paraMundo(P, amb, c.mv, c.x, c.z, {}), a = c.ang + w.a; c.mao = null;
    let px = w.x, pz = w.z; for (const f of [.6, .4, .2]) { const X = w.x + Math.sin(a) * f, Z = w.z + Math.cos(a) * f; if (livre(P, amb, X, Z, .15)) { px = X; pz = Z; break; } }
    solta(E, P, amb, it, px, pz, R, c.id); R.ev('larga', px, pz, { c: c.id });
  }
}
function erra(c, m, R) { c.st.errou++; R.coz('errou', c, { motivo: m }); }
function usa(E, P, amb, c, en, dt, R) {
  const u = en.u, novo = u && !c.ua; c.ua = u; const antes = c.acao; c.acao = '';
  if (antes === 'mira') { if (!c.mao || !leve(c.mao)) { c.mira = 0; return; } const A = en.a && aponta(E, P, amb, c, en.a); c.pm = A || null;
    if (A) { const w = paraMundo(P, amb, c.mv, c.x, c.z, W1); c.ang = giro(c.ang + giro(A.a - w.a - c.ang) * (u ? 1 - Math.exp(-dt * 20) : 1)); c.mira = prende((A.v - NUM.arremesso[0]) / (NUM.arremesso[1] - NUM.arremesso[0]), .03, 1); } // quem só vê de longe, ou não recebeu o ponto, ainda vê quase o mesmo arco
    if (u) { c.acao = 'mira'; if (!A) c.mira = Math.min(1, c.mira + dt / NUM.miraCheia); } else arremessa(E, P, amb, c, R, A); return; }
  if (!u) return;
  if (c.mao) {
    if (c.mao.t === 'extintor') { c.acao = 'apaga'; apaga(E, P, amb, c, dt, R); return; }
    if (leve(c.mao)) { if (novo) { c.acao = 'mira'; c.mira = 0; } return; }
    if (novo) { escolhe(E, P, amb, c, true, false); erra(c, alvoS ? 'Largue o que está na mão antes' : 'Só ingrediente se arremessa', R); } return;
  }
  if (!escolhe(E, P, amb, c, true, false) || !alvoS) return;
  const s = alvoS, r = comJeito(E, c, 'maos') ? NUM.maos : 1; c.alvo = s.id; const a0 = s.prog;
  if (s.e === 'pia') {
    c.acao = 'lava'; s.prog += dt * r / NUM.lava; if (Math.floor(a0 * 5) !== Math.floor(s.prog * 5)) R.est('passo_lava', s, { c: c.id });
    if (s.prog >= 1) { s.prog = 0; s.n--; c.st.lavou++; let d = null, md = 1e9; for (const o of E.est) if (o.e === 'pratos') { const h = Math.hypot(o.x - s.x, o.z - s.z) + (o.mv === s.mv ? 0 : 50); if (h < md) { md = h; d = o; } } if (d) d.n = (d.n || 0) + 1; else c.mao = { id: 'i' + E.ni++, t: 'prato', c: [] }; R.est('lavou', s, { c: c.id, para: d?.id ?? null }); }
    return;
  }
  const corta = s.e === 'tabua'; c.acao = corta ? 'corta' : 'soca'; s.prog += dt * r / (corta ? NUM.corta : NUM.soca); const q = corta ? 7 : 5;
  if (Math.floor(a0 * q) !== Math.floor(s.prog * q) && s.prog < 1) R.est(corta ? 'corta_passo' : 'soca_passo', s, { c: c.id });
  if (s.prog >= 1) { s.prog = 0; s.item.p = FAZ[s.e].p; c.st[corta ? 'cortes' : 'socos']++; R.est(corta ? 'cortou' : 'socou', s, { c: c.id, o: comp(s.item) }); }
}
function apaga(E, P, amb, c, dt, R) {
  const w = paraMundo(P, amb, c.mv, c.x, c.z, W1), a = c.ang + w.a, sx = Math.sin(a), sz = Math.cos(a), wx = w.x, wz = w.z;
  for (const s of E.est) if (s.fogo > 0) { const p = paraMundo(P, amb, s.mv, s.x, s.z, W2), dx = p.x - wx, dz = p.z - wz, h = Math.hypot(dx, dz); if (h > NUM.alcanceFogo || h > 1 && (dx * sx + dz * sz) / h < .65 || (dx * sx + dz * sz) < 0) continue; s.fogo -= dt / NUM.apaga; if (s.fogo <= 0) { apagou(s); c.st.apagou++; R.est('apagou', s, { c: c.id }); } }
}
const apagou = s => { s.fogo = 0; delete s.qf; };
// cabe neste lugar o que está voando?
const recebe = (P, s, it) => !(s.fogo > 0) && (querLenha(s, it) ? 3 : s.item ? combina(P, it, s.item, false) : aceita(P, s, it)) >= 2;
/* arremesso com o mouse: cai onde o ponteiro está. Um lugar que aceita a comida, um colega de mãos vazias ou a cama elástica bem perto do ponteiro puxam o ponto para o centro.
   Além do alcance, vai até onde o braço chega, na direção do ponteiro. v: velocidade; t: tempo até chegar; x, z: onde cai; alto: cai num tampo */
function aponta(E, P, amb, c, [mx, mz]) {
  const it = c.mao, w = paraMundo(P, amb, c.mv, c.x, c.z, {}), TAMPO = .487, CHAO = .67; let m = .75, x = mx, z = mz, t = 0, max = 14;
  const puxa = (px, pz, tempo) => { const h = Math.hypot(px - mx, pz - mz); if (h < m && Math.hypot(px - w.x, pz - w.z) <= max * tempo) { m = h; x = px; z = pz; t = tempo; } };
  for (const o of E.coz) if (o !== c && !o.mao && !o.caiu && !o.tonto && !o.voo) { const p = paraMundo(P, amb, o.mv, o.x, o.z, W2); puxa(p.x, p.z, TAMPO); }
  let tampo = false; for (const s of E.est) { const p = paraMundo(P, amb, s.mv, s.x, s.z, W2); if (Math.abs(p.x - mx) <= .5 && Math.abs(p.z - mz) <= .5) tampo = true; if (recebe(P, s, it)) puxa(p.x, p.z, TAMPO); }
  for (const q of P.pulas) puxa(q[0], q[1], CHAO);
  if (!t) { t = tampo ? TAMPO : CHAO; max = NUM.arremesso[1]; }
  const dx = x - w.x, dz = z - w.z, h = Math.hypot(dx, dz), a = h > .05 ? Math.atan2(dx, dz) : c.ang + w.a, v = Math.min(max, h / t); return { a, v, t, x: w.x + Math.sin(a) * v * t, z: w.z + Math.cos(a) * v * t, alto: t === TAMPO };
}
function arremessa(E, P, amb, c, R, A) {
  const it = c.mao, w = paraMundo(P, amb, c.mv, c.x, c.z, {}), [v0, v1] = NUM.arremesso; let a = c.ang + w.a, v = v0 + (v1 - v0) * c.mira; const tv = .487, longe = v * tv * 1.35; let m = .24, alvo = null;
  const tenta = (x, z, folga, ate = tv) => { const dx = x - w.x, dz = z - w.z, h = Math.hypot(dx, dz) * (tv / ate); if (h < 1.3 || h > longe) return; const d = Math.abs(giro(Math.atan2(dx, dz) - a)) - folga; if (d < m) { m = d; alvo = [dx, dz, h]; } };
  if (A) { a = A.a; v = A.v; } else {
  for (const o of E.coz) if (o !== c && !o.mao && !o.caiu && !o.tonto && !o.voo) { const p = paraMundo(P, amb, o.mv, o.x, o.z, W2); tenta(p.x, p.z, .06); }
  for (const s of E.est) if (recebe(P, s, it)) { const p = paraMundo(P, amb, s.mv, s.x, s.z, W2); tenta(p.x, p.z, 0); }
  for (const q of P.pulas) tenta(q[0], q[1], -.04, .67);   // cair na cama elástica demora mais: ela está no chão
  if (alvo) { a = Math.atan2(alvo[0], alvo[1]); v = Math.min(14, alvo[2] / tv); }
  }
  const sx = Math.sin(a), sz = Math.cos(a); E.chao.push({ id: it.id, item: it, x: w.x, y: 1, z: w.z, vx: sx * v, vy: NUM.sobe, vz: sz * v, mv: null, de: c.id, em: E.t });
  c.mao = null; c.mira = 0; c.pm = null; c.st.arremessos++; R.ev('arremessa', w.x, w.z, { c: c.id });
}

// ---------- soltos: no ar, no chão, boiando ----------
function soltos(E, P, amb, dt, R) {
  if (P.fase.eventos?.length) redemoinhos(E, P, amb, dt, R);
  const cor = P.fase.correnteza || [.5, 0], bal = Math.hypot(amb.balanco[0], amb.balanco[1]);
  for (let k = E.chao.length - 1; k >= 0; k--) {
    const j = E.chao[k]; if (j.giro) continue;
    if (j.voo) { // comida na cama elástica: passa por cima de tudo; quem está no destino pega
      const v = j.voo; v.t = Math.min(1, v.t + dt / NUM.voo); j.x = v.x0 + (v.x1 - v.x0) * v.t; j.z = v.z0 + (v.z1 - v.z0) * v.t; j.y = Math.max(0, Math.sin(PI * v.t) * NUM.vooAlto); if (v.t > .5 && pegaNoAr(E, P, amb, j, R)) { E.chao.splice(k, 1); continue; } if (v.t < 1 - G) continue;
      E.chao.splice(k, 1); solta(E, P, amb, j.item, v.x1, v.z1, R, j.de, true); R.ev('pousa', v.x1, v.z1, { i: j.id, o: oque(j.item) }); continue;
    }
    if (j.y > 0 || j.vy || j.y < 0 && !j.boia) { if (voa(E, P, amb, j, dt, R)) { const q = E.chao.indexOf(j); if (q >= 0) E.chao.splice(q, 1); } continue; }
    const cel = j.mv == null ? P.cel[Math.floor(j.z)]?.[Math.floor(j.x)] : null, agua = !!cel?.agua, alaga = !!cel?.baixo && amb.mare > .5;
    if (agua || alaga) {
      if (!j.boia) { if (agua && !leve(j.item)) { E.chao.splice(k, 1); perde(E, j.item, j.x, j.z, R); continue; } j.boia = 1; R.ev('boia', j.x, j.z, {}); }
      const x = j.x + (cor[0] + amb.balanco[0] * .5) * dt, z = j.z + (cor[1] + amb.balanco[1] * .5) * dt; j.vx = cor[0]; j.vz = cor[1];
      if (fura(P, amb, x, z, .15) < .01) { const n = P.cel[Math.floor(z)]?.[Math.floor(x)]; if (!n || !(n.agua || n.chao)) { E.chao.splice(k, 1); perde(E, j.item, x, z, R); continue; } if (n.agua || n.baixo) { j.x = x; j.z = z; } else j.vx = j.vz = 0; } else j.vx = j.vz = 0;
      if (agua) { j.vida = (j.vida || 0) + dt; if (j.vida > 20) { E.chao.splice(k, 1); perde(E, j.item, j.x, j.z, R); } } continue;
    }
    if (j.boia) { delete j.boia; delete j.vida; j.vx = j.vz = 0; }
    // barco inclinado: o que está no chão escorrega
    if (bal > .45) { const w = paraMundo(P, amb, j.mv, j.x, j.z, {}), x = w.x + amb.balanco[0] * .7 * dt, z = w.z + amb.balanco[1] * .7 * dt; if (apoio(P, amb, x, z, j.mv, 0) && A.cel.chao) { const mv = A.mv, ax = A.x, az = A.z; if (fura(P, amb, x, z, .15) < .01) { j.mv = mv; j.x = ax; j.z = az; } } }
  }
  // sujeira demais no chão: o ingrediente mais velho some
  if (E.chao.length > 40) { const k = E.chao.findIndex(j => leve(j.item) && !j.vy && !j.giro && !j.voo); if (k >= 0) { const j = E.chao[k], w = paraMundo(P, amb, j.mv, j.x, j.z, W2); E.chao.splice(k, 1); perde(E, j.item, w.x, w.z, R); } }
}
// quem está perto e olhando pega o que vem pelo ar
function pegaNoAr(E, P, amb, j, R) {
  if (j.y > .15 && j.y < 1.75) for (const c of E.coz) {
    if (c.caiu > 0 || c.tonto > 0 || c.voo || c.id === j.de && E.t - (j.em || 0) < .45) continue; const w = paraMundo(P, amb, c.mv, c.x, c.z, W2), dx = j.x - w.x, dz = j.z - w.z, h = Math.hypot(dx, dz); if (h > .68) continue;
    const a = c.ang + w.a; if (!j.voo && h > .2 && (dx * Math.sin(a) + dz * Math.cos(a)) / h < -.6) continue;
    if (!c.mao) c.mao = j.item; else { if (!leve(j.item) || combina(P, j.item, c.mao, false) < 2) continue; combina(P, j.item, c.mao, true, j.de); }
    c.mira = 0; if (c.acao === 'mira') c.acao = ''; c.st.pegou_ar++; R.coz('pega_no_ar', c, { de: j.de ?? null }); return true;
  }
  return false;
}
// redemoinho: apanha até 3 comidas do chão e dos balcões, leva girando e devolve no fim do caminho
function redemoinhos(E, P, amb, dt, R) {
  if (E.etapa === 'jogando') for (const r of amb.redemoinhos) {
    const longe = r.raio + .4; let n = 0; for (const j of E.chao) if (j.giro === r.id) n++;
    for (const s of E.est) {
      if (!(s.fogo > 0) && (n >= NUM.levaMax || r.f < 1 || s.e !== 'balcao' || s.item?.t !== 'ing')) continue; const w = paraMundo(P, amb, s.mv, s.x, s.z, W2); if (Math.hypot(w.x - r.x, w.z - r.z) > longe) continue;
      if (s.fogo > 0) { s.fogo -= dt * 3; if (s.fogo <= 0) { apagou(s); R.est('apagou', s, { r: r.id }); } continue; }
      const it = s.item; s.item = null; s.prog = 0; n++; E.chao.push({ id: it.id, item: it, x: w.x, y: .9, z: w.z, vx: 0, vy: 0, vz: 0, mv: null, giro: r.id }); R.est('redemoinho_pega', s, { i: it.id, o: comp(it), r: r.id });
    }
    if (r.f >= 1) for (const j of E.chao) {
      if (n >= NUM.levaMax) break; if (j.giro || j.voo || j.item.t !== 'ing' || j.y > 0 || j.vy) continue; const w = paraMundo(P, amb, j.mv, j.x, j.z, W2); if (Math.hypot(w.x - r.x, w.z - r.z) > longe) continue;
      n++; j.x = w.x; j.z = w.z; j.mv = null; j.vx = j.vz = 0; j.giro = r.id; delete j.boia; delete j.vida; delete j.de; R.ev('redemoinho_pega', w.x, w.z, { i: j.id, o: comp(j.item), r: r.id });
    }
  }
  const vez = {};
  for (let k = 0; k < E.chao.length; k++) {
    const j = E.chao[k]; if (!j.giro) continue; const r = amb.redemoinhos.find(r => r.id === j.giro);
    if (r) { // roda em volta do centro, cada um na sua altura
      const n = vez[r.id] = (vez[r.id] || 0) + 1, a = E.t * 7 + n * TAU / 3, q = 1 - Math.exp(-dt * 9), x = r.x + Math.sin(a) * r.raio * .55, z = r.z + Math.cos(a) * r.raio * .55; j.x += (x - j.x) * q; j.z += (z - j.z) * q; j.y += (.7 + n * .28 - j.y) * q; continue;
    }
    // acabou o caminho: balcão livre a até 1,6 m; senão, chão
    E.chao.splice(k--, 1); let s = null, m = 1.6; for (const o of E.est) if (o.e === 'balcao' && !o.item && !(o.fogo > 0)) { const w = paraMundo(P, amb, o.mv, o.x, o.z, W2), h = Math.hypot(w.x - j.x, w.z - j.z); if (h < m) { m = h; s = o; } }
    if (s) { s.item = j.item; s.prog = 0; R.est('redemoinho_solta', s, { i: j.id, o: comp(j.item) }); } else { solta(E, P, amb, j.item, j.x, j.z, R, null, true); const n = E.chao[E.chao.length - 1], w = n?.id === j.id ? paraMundo(P, amb, n.mv, n.x, n.z, W2) : j; R.ev('redemoinho_solta', w.x, w.z, { i: j.id, o: comp(j.item) }); }
  }
}
// devolve true quando o item deixou de estar solto
function voa(E, P, amb, j, dt, R) {
  const ox = j.x, oz = j.z; j.vx += amb.vento[0] * 3 * dt; j.vz += amb.vento[1] * 3 * dt; j.vy -= NUM.g * dt; j.x += j.vx * dt; j.z += j.vz * dt; j.y += j.vy * dt;
  if (j.y < -4) { perde(E, j.item, j.x, j.z, R); return true; }
  if (pegaNoAr(E, P, amb, j, R)) return true;
  if (j.y < 1.7 && j.y > -.5) {
    let s = null, par = false; const ver = (g, x, z) => { const c = g.cel[Math.floor(z)]?.[Math.floor(x)]; if (c?.parede) par = true; else if (c?.est) s = E.est[P.idx[c.est]]; };
    ver(P, j.x, j.z); if (!s && !par) for (const m of P.moveis) { paraMovel(P, amb, m.id, j.x, j.z, L); if (L.x >= 0 && L.z >= 0 && L.x < m.W && L.z < m.H) { ver(m, L.x, L.z); if (s || par) break; } }
    if (par || s && j.y < .95 && j.vy <= 0 && !pousa(E, P, j, s, R)) {
      j.b = (j.b || 0) + 1; j.x = ox; j.z = oz; if (par) { j.vx *= -.35; j.vz *= -.35; } else { j.vx *= -.3; j.vz *= -.3; j.vy = 2.2; j.y = Math.max(j.y, .95); }
      if (j.b > 3) { solta(E, P, amb, j.item, j.x, j.z, R, j.de); return true; }
    } else if (s && j.y < .95 && j.vy <= 0) return true;
  }
  if (j.y <= 0 && j.y > -.6) {
    if (apoio(P, amb, j.x, j.z, null, .1) && A.cel.chao) { j.mv = A.mv; j.x = A.x; j.z = A.z; j.y = j.vx = j.vy = j.vz = 0; delete j.b; delete j.em; const w = paraMundo(P, amb, j.mv, j.x, j.z, W2); R.ev('cai_item', w.x, w.z, { o: oque(j.item), chao: 1 }); salta(E, P, j, R); }
    else if (naAgua(P, j.x, j.z)) { j.y = j.vx = j.vy = j.vz = 0; j.boia = 1; R.ev('boia', j.x, j.z, {}); }
  }
  return false;
}
function pousa(E, P, j, s, R) {
  if (s.fogo > 0) return false; const it = j.item;
  if (querLenha(s, it)) { poeLenha(s); R.est('poe_lenha', s, { c: j.de ?? null }); return true; }
  if (s.e === 'lenheiro' && it.t === 'lenha') { R.est('larga', s, { c: j.de ?? null }); return true; }
  if (s.item) { if (!combina(P, it, s.item, true, j.de)) return false; R.est(s.item.t === 'prato' ? 'junta' : 'poe', s, { c: j.de ?? null }); return true; }
  if (s.e === 'lixo') { R.est('larga', s, { c: j.de ?? null, fora: 1 }); return true; }
  if (s.e === 'caixa' && it.i === s.i && it.p === 'cru') { R.est('larga', s, { c: j.de ?? null }); return true; }
  if (!aceita(P, s, it)) return false; s.item = it; s.prog = 0; R.est('poe', s, { c: j.de ?? null }); return true;
}

// ---------- estações ----------
function estacoes(E, P, amb, dt, R) {
  const calma = algumJeito(E, 'calma'), D = dif(E); let brasas = null, fogos = 0;
  for (const c of E.coz) if (comJeito(E, c, 'brasa') && !c.caiu) { const w = paraMundo(P, amb, c.mv, c.x, c.z, {}); (brasas ||= []).push(w); }
  for (let k = 0; k < E.est.length; k++) {
    const s = E.est[k], it = s.item;
    if (s.fogo > 0) { fogos++; continue; }
    if (it && it.c && it.t !== 'prato' && it.c.length && it.q < 2 && VASILHAS[it.t].em === s.e) {
      const a = it.q;
      if (s.lenha != null) { const l = s.lenha; if (l <= 0) continue; s.lenha = Math.max(0, l - dt / NUM.lenha); if (l >= NUM.lenhaPouca && s.lenha < NUM.lenhaPouca || !s.lenha) R.est('sem_lenha', s, s.lenha ? {} : { apagou: 1 }); }   // sem lenha, a comida só espera
      if (a < 1) {
        let r = 1; if (brasas) { const w = paraMundo(P, amb, s.mv, s.x, s.z, W2); for (const b of brasas) if (Math.hypot(b.x - w.x, b.z - w.z) < 4.5) r = 2; }
        it.q = Math.min(1, a + dt * r / (NUM.cozinha[it.t] + NUM.cozinhaMais * (it.c.length - 1))); if (it.q >= 1 - G) { it.q = 1; R.est('pronto', s, { o: it.t }); }
      } else if (!calma) {
        it.q = Math.min(2, a + dt / (NUM.folga[it.t] * D.folga)); let nivel = 0; for (let q = 0; q < NUM.alertas.length; q++) if (a < NUM.alertas[q] && it.q >= NUM.alertas[q]) nivel = q + 1; if (nivel) R.est('alerta', s, { nivel });
        if (it.q >= 2 - G) { it.q = 2; s.fogo = .2; const c = it.de && E.coz.find(c => c.id === it.de); if (c) c.st.queimou++; R.est('queimou', s, { c: it.de ?? null, o: it.t }); R.est('fogo', s, {}); }
      }
    } else if (s.e === 'liquidificador' && it && it.p === 'cru') { s.prog += dt / NUM.bate; if (s.prog >= 1) { s.prog = 0; it.p = 'batido'; R.est('bateu', s, { o: comp(it) }); } }
    else if (s.e === 'esteira' && it) esteira(E, P, amb, s, k, dt, R);
  }
  if (!fogos) return;
  const vento = Math.hypot(amb.vento[0], amb.vento[1]);
  for (let k = 0; k < E.est.length; k++) {
    const s = E.est[k]; if (!(s.fogo > 0)) continue; s.qf = (s.qf || 0) + dt;
    if (calma || !P.temExtintor && s.qf > 14) { s.fogo -= dt * .4; if (s.fogo <= 0) { apagou(s); R.est('apagou', s, {}); } continue; }
    s.fogo = Math.min(1, s.fogo + dt / 7); if (s.fogo < 1) continue;
    if (s.item?.t === 'ing' && s.item.p !== 'queimado') { s.item.p = 'queimado'; s.prog = 0; }
    if (fogos >= 7 || !P.viz[k].length || sorteia(E) > dt * .11 * D.fogo * (1 + vento * .8)) continue;
    let m = null, mv = -9; for (const q of P.viz[k]) { const o = E.est[q]; if (o.fogo > 0 || o.item?.t === 'extintor') continue; const v = sorteia(E) + ((o.x - s.x) * amb.vento[0] + (o.z - s.z) * amb.vento[1]) * .8; if (v > mv) { mv = v; m = o; } }
    if (m) { m.fogo = .15; fogos++; R.est('fogo', m, {}); }
  }
}
// prog da esteira = quanto o item já andou até a próxima célula
function esteira(E, P, amb, s, k, dt, R) {
  const g = P.segue[k], n = g.est >= 0 ? E.est[g.est] : null, it = s.item;
  const pode = n ? !(n.fogo > 0) && (querLenha(n, it) ? true : n.item ? combina(P, it, n.item, false) >= 2 : n.e === 'entrega' ? it.t === 'prato' && !it.sujo && it.c.length && pedidoDe(E, it.c) >= 0 : n.e === 'lixo' ? leve(it) : (n.e === 'pia' || n.e === 'devolve') ? it.t === 'prato' && it.sujo : aceita(P, n, it) > 0) : g.chao;
  if (!pode) { s.prog = s.prog > .35 ? Math.max(.35, s.prog - dt * 3) : Math.min(.35, s.prog + dt * NUM.esteira); return; }
  s.prog += dt * NUM.esteira; if (s.prog < 1) return; s.prog = 0; s.item = null;
  if (!n) { const w = paraMundo(P, amb, s.mv, s.x + s.dx, s.z + s.dz, {}); solta(E, P, amb, it, w.x, w.z, R, null); R.ev('cai_item', w.x, w.z, { o: it.t, chao: 1 }); return; }
  if (querLenha(n, it)) { poeLenha(n); R.est('poe_lenha', n, {}); return; }
  if (n.item) { combina(P, it, n.item, true, null); if (!tiraM) s.item = it; return; }
  if (n.e === 'entrega') entrega(E, pedidoDe(E, it.c), it, n, null, R); else if (n.e === 'lixo') R.est('larga', n, { fora: 1 }); else if (n.e === 'pia' || n.e === 'devolve') n.n = (n.n || 0) + (it.n || 1); else { n.item = it; n.prog = 0; }
}

// ---------- o que falta: próximo passo de um pedido e o sinal ----------
function cadaItem(E, f) { for (const c of E.coz) if (c.mao) f(c.mao, c, null); for (const s of E.est) if (s.item) f(s.item, null, s); for (const j of E.chao) f(j.item, null, null); }
/* falta(E, fase, pedido) -> {v, o, txt} | null. v: 'entrega' 'serve' 'monta' 'prato' 'lava' 'pega' 'corta' 'soca' 'bate' 'poe' 'leva' 'espera' 'esvazia';
   o: 'ingrediente:preparo', 'prato', 'lenha' ou o tipo da vasilha. v também pode ser 'lenha' (o fogão não termina de cozinhar com a que tem) */
export function falta(E, fase, pedido) {
  const D = PRATOS[pedido?.prato]; if (!D) return null; planta(fase);
  const soltos = new Set(), vas = []; let melhor = null, limpo = false, sujo = false, temLenha = false;
  cadaItem(E, (it, c, s) => {
    if (it.t === 'lenha') temLenha = true; else if (it.t === 'ing') soltos.add(comp(it)); else if (it.t === 'prato') { if (it.sujo) sujo = true; else if (!it.c.length) limpo = true; else if (dentro(it.c, D.c) && (!melhor || it.c.length > melhor.c.length)) melhor = it; } else if (it.c) vas.push([it, s]);
  });
  if (melhor && melhor.c.length === D.c.length) return { v: 'entrega', o: 'prato', txt: `Entregue: ${D.nome}` };
  const tem = melhor ? melhor.c : []; let espera = null, temPrato = !!melhor || limpo;
  for (const s of E.est) { if (s.e === 'pratos' && s.n > 0) temPrato = true; if ((s.e === 'pia' || s.e === 'devolve') && s.n > 0) sujo = true; }
  const semPrato = () => temPrato ? null : sujo ? { v: 'lava', o: 'prato', txt: 'Lave um prato' } : { v: 'espera', o: 'prato', txt: 'Espere um prato voltar' };
  const arruma = k => { // caminho até ter 'ingrediente:preparo' pronto na mão
    const [i, p] = k.split(':'), n = minI(i); if (soltos.has(k)) return null; if (p === 'cru') return { v: 'pega', o: k, txt: `Pegue ${n}` }; const e = Object.keys(FAZ).find(e => FAZ[e].p === p); if (!e) return { v: 'pega', o: k, txt: `Prepare ${n}` };
    if (!soltos.has(i + ':cru')) return { v: 'pega', o: i + ':cru', txt: `Pegue ${n}` }; if (e === 'liquidificador') return E.est.some(s => s.e === e && s.item?.i === i) ? { v: 'espera', o: k, txt: `Espere bater: ${n}` } : { v: 'bate', o: k, txt: `Bata ${n}` };
    return { v: e === 'tabua' ? 'corta' : 'soca', o: k, txt: `${e === 'tabua' ? 'Corte' : 'Soque'} ${n}` };
  };
  for (const g of gruposDe(pedido.prato)) {
    if (tem.includes(g.sai[0])) continue; let v = null, sv = null, queim = false;
    for (const [w, s] of vas) if (w.t === g.v) { if (w.q >= 2) { queim = true; continue; } if (dentro(w.c, g.in) && (!v || w.c.length > v.c.length)) { v = w; sv = s; } }
    if (!v) { espera ||= queim ? { v: 'esvazia', o: g.v, txt: `Esvazie ${g.v === 'cesto' ? 'o' : 'a'} ${VASILHAS[g.v].nome.toLowerCase()} na lixeira` } : { v: 'espera', o: g.v, txt: `Espere vagar: ${VASILHAS[g.v].nome.toLowerCase()}` }; continue; }
    const f = g.in.find(k => !v.c.includes(k)); if (f) return arruma(f) || { v: 'poe', o: f, txt: `Ponha ${minI(f.split(':')[0])} ${NA[g.v]}` };
    if (v.q < 1 && sv?.lenha != null && sv.lenha * NUM.lenha < (1 - v.q) * (NUM.cozinha[g.v] + NUM.cozinhaMais * (v.c.length - 1))) { const n = ESTACOES[sv.e].toLowerCase(); return { v: 'lenha', o: 'lenha', txt: temLenha ? `Ponha lenha no ${n}` : 'Pegue lenha' }; }
    if (v.q >= 1) return semPrato() || { v: 'serve', o: g.sai[0], txt: `Sirva no prato: ${g.sai.map(k => minI(k.split(':')[0])).join(' e ')}` };
    if (sv?.e !== VASILHAS[g.v].em) return { v: 'leva', o: g.v, txt: `Leve ${g.v === 'cesto' ? 'o' : 'a'} ${VASILHAS[g.v].nome.toLowerCase()} ao ${ESTACOES[VASILHAS[g.v].em].toLowerCase()}` };
    espera = { v: 'espera', o: g.v, txt: `Espere ficar pronto: ${minI(g.in[0].split(':')[0])}` };
  }
  for (const k of D.c) { if (tem.includes(k) || VIRA[k.split(':')[1]]) continue; const a = arruma(k); if (a && a.v === 'espera') { espera ||= a; continue; } if (a) return a; return semPrato() || { v: 'monta', o: k, txt: `Ponha ${minI(k.split(':')[0])} no prato` }; }
  return espera;
}
export function proximo(E, fase, pedido) { return falta(E, fase, pedido)?.txt ?? null; }
// deduz o que a pessoa precisa: o fogo, o que falta no que ela segura, a louça, ou o próximo passo do pedido mais urgente
function precisa(E, P, c) {
  if (E.est.some(s => s.fogo > 0) && c.mao?.t !== 'extintor') return 'fogo'; const m = c.mao;
  const sede = s => s?.lenha != null && s.lenha < NUM.lenhaPouca, aSt = E.est[P.idx[c.alvo]]; if (m?.t !== 'lenha' && (sede(aSt) || E.est.some(s => sede(s) && s.item?.c?.length && s.item.q < 1))) return 'lenha';
  const acha = (tem, listas) => { for (const l of listas) if (dentro(tem, l) && tem.length < l.length) return l.find(k => !tem.includes(k)); return null; };
  const emOrdem = E.pedidos.map(p => p.prato).concat(P.pratos), alvo = E.est[P.idx[c.alvo]]?.item;
  for (const it of [m, alvo]) {
    if (!it || !it.c || it.sujo) continue; if (it.t === 'prato') { if (it.c.length) { const k = acha(it.c, emOrdem.map(p => PRATOS[p].c)); if (k) return k; if (pedidoDe(E, it.c) >= 0) return 'entrega'; } continue; }
    if (it.c.length && it.q < 2) { const k = acha(it.c, emOrdem.flatMap(p => gruposDe(p).filter(g => g.v === it.t).map(g => g.in))); if (k) return k; if (it.q >= 1) return 'prato'; }
  }
  if (m?.t === 'ing') { const k = comp(m), v = Object.keys(VASILHAS).find(v => P.grupos[v].some(g => g.in.includes(k))); if (v) return v; if (m.p !== 'cru') return 'prato'; }
  if (!E.est.some(s => s.e === 'pratos' && s.n > 0) && E.est.some(s => (s.e === 'pia' || s.e === 'devolve') && s.n > 0)) return 'lava';
  for (const p of E.pedidos) { const f = falta(E, P.fase, p); if (f && f.v !== 'espera') return f.v === 'entrega' ? 'entrega' : f.v === 'lava' ? 'lava' : f.o; }
  return 'ajuda';
}

// ---------- um passo de 1/60 s ----------
export function passo(E, fase, entradas) {
  const P = planta(fase), dt = PASSO, evs = [], t0 = E.t; E.t += dt; const amb = ambiente(fase, E.t);
  const ev = (t, x, z, o) => { evs.push({ t, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, ...o }); };
  const R = {
    ev, est: (t, s, o) => { const w = paraMundo(P, amb, s.mv, s.x, s.z, {}); ev(t, w.x, w.z, { e: s.id, ...o }); }, coz: (t, c, o) => { const w = paraMundo(P, amb, c.mv, c.x, c.z, {}); ev(t, w.x, w.z, { c: c.id, ...o }); },
    corre: (c, x, z) => ev('corre', x, z, { c: c.id }),
    esbarra: (c, o, nx, nz, x, z) => { c.corre = 0; c.st.esbarra++; if (o.imu <= 0) { const a = o.mv != null ? amb.moveis[o.mv].a : 0, k = Math.cos(a), s = Math.sin(a); o.vx += (nx * k - nz * s) * 5; o.vz += (nx * s + nz * k) * 5; } ev('esbarra', x, z, { c: c.id, o: o.id }); },
    atropela: (c, x, z) => { c.tonto = NUM.tonto; c.imu = NUM.tonto + 1; c.corre = c.mira = c.bp = 0; c.acao = ''; c.st.atropelado++; ev('atropela', x, z, { c: c.id }); ev('tonto', x, z, { c: c.id }); if (c.mao) { const it = c.mao; c.mao = null; solta(E, P, amb, it, x, z, R, c.id); } },
  };
  if (E.remeta) { delete E.remeta; acertaMetas(E, fase); }
  if (E.etapa === 'contagem') {
    for (let n = NUM.contagem; n > 0; n--) { const q = NUM.contagem - n; if (t0 <= q && E.t > q) ev('contagem', P.W / 2, P.H / 2, { n }); } if (E.t >= NUM.contagem) { E.etapa = 'jogando'; ev('comeca', P.W / 2, P.H / 2, {}); }
  }
  const jogando = E.etapa === 'jogando', avs = amb.avisos.map(a => a.t + (a.id ?? '')).join(); if (avs !== E.avs) { if (jogando) for (const a of amb.avisos) if (!E.avs.split(',').includes(a.t + (a.id ?? ''))) ev('aviso', P.W / 2, P.H / 2, { o: a.t, falta: a.falta, ...(a.t === 'movel' ? { id: a.id, para: a.para } : a.t === 'redemoinho' ? { id: a.id } : {}) }); E.avs = avs; }
  const ents = entradas && typeof entradas === 'object' ? entradas : {};
  for (const c of E.coz) {
    const en = limpa(ents[c.id]); if (c.imu > 0) c.imu = Math.max(0, c.imu - dt); if (c.sinal && c.sinal.ate <= E.t) c.sinal = null;
    if (c.tonto > 0) { c.tonto = Math.max(0, c.tonto - dt); c.acao = ''; c.mira = 0; }
    if (c.caiu > 0) {
      tocou(c, 'cp', en.p); tocou(c, 'cd', en.d); tocou(c, 'cs', en.s); tocou(c, 'cj', en.j); c.ua = en.u; c.caiu = Math.max(0, c.caiu - dt);
      if (!c.caiu) { const w = { x: c.x, z: c.z }; let k = 0, m = 1e9; P.nasce.forEach((n, i) => { const q = paraMundo(P, amb, n[2], n[0], n[1], W2), h = Math.hypot(q.x - w.x, q.z - w.z); if (h < m) { m = h; k = i; } }); poeNoComeco(E, P, c, k, amb); c.imu = 1.2; R.coz('voltou', c); } continue;
    }
    anda(E, P, amb, c, en, dt, R); if (c.caiu > 0) continue;
    if (!jogando || c.tonto > 0) { tocou(c, 'cp', en.p); tocou(c, 'cs', en.s); tocou(c, 'cj', en.j); c.ua = en.u; c.alvo = null; continue; }
    if (c.voo) { if (tocou(c, 'cp', en.p)) c.bp = NUM.memoria + G; else if (c.bp > 0) c.bp -= dt; c.ua = en.u; c.mira = 0; c.acao = ''; }   // no ar não pega nem usa; o toque perto do pouso fica guardado
    else { pega(E, P, amb, c, en, dt, R); usa(E, P, amb, c, en, dt, R); }
    if (!c.acao || c.acao === 'mira') { const v = escolhe(E, P, amb, c, false, true); c.alvo = v ? alvoS?.id ?? alvoC?.id ?? null : null; } else if (c.acao === 'apaga') c.alvo = null;
    if (tocou(c, 'cs', en.s)) { const o = precisa(E, P, c); c.sinal = { o, ate: E.t + 3.5 }; c.st.sinais++; R.coz('sinal', c, { o }); }
    if (c.jeitoAte && c.jeitoAte <= E.t) c.jeitoAte = 0;
    if (tocou(c, 'cj', en.j)) { if (c.jeito >= 1) { const j = JEITO_DE[c.boneco]; c.jeito = 0; c.jeitoAte = E.t + JEITOS[j].dura; c.st.jeitos++; R.coz('jeito', c, { j }); } else erra(c, 'O jeitinho ainda está carregando', R); }
  }
  if (!jogando) { if (E.etapa === 'fim') soltos(E, P, amb, dt, R); return evs; }
  estacoes(E, P, amb, dt, R); soltos(E, P, amb, dt, R); if (E.volta.length) volta(E, P, amb, R); pedidos(E, P, dt, R);
  E.soma += forca(E) * dt;
  if (E.modo !== 'semfim' && E.etapa === 'jogando') {
    const a = E.resta; E.resta = Math.max(0, a - dt); const n = Math.ceil(E.resta - G); if (n !== Math.ceil(a - G) && (n === 60 || n === 30 || n <= 10 && n > 0)) ev('tempo', P.W / 2, 0, { resta: n }); if (E.resta <= 0) acaba(E, P, R);
  }
  return evs;
}
