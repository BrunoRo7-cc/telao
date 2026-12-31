// O que a cozinha faz sozinha em cada instante: móveis, maré, vento, escuro, balanço e os avisos. Função pura do tempo,
// por isso não viaja na rede: motor, mundo, tela e ajudantes calculam o mesmo valor a partir de (fase, t).
// O resultado do último instante fica guardado e é compartilhado: quem chama não deve alterá-lo.
const RAMPA = { mare: 1.5, vento: .8, escuro: .8, geada: 2 }, AVISO = { mare: 4, vento: 3, escuro: 3, geada: 4, redemoinho: 3.5 }, AVISO_BONDE = 2.5, AVISO_MOVEL = 1.5;
const prende = (v, a, b) => v < a ? a : v > b ? b : v;
const guarda = new WeakMap();

// posição de um móvel no instante t. Entre dois pontos da rota ele sai e chega devagar.
function movel(m, t) {
  const r = m.rota;
  if (!r || !r.length) return { x: m.x || 0, z: m.z || 0, a: m.a || 0, vx: 0, vz: 0, va: 0 };
  const ciclo = m.ciclo || (r[r.length - 1].t + 1), p = ((t % ciclo) + ciclo) % ciclo;
  let k = r.length - 1; while (k > 0 && r[k].t > p) k--;
  let A = r[k], ta = A.t, B, tb;
  if (p < r[0].t) { A = r[r.length - 1]; ta = A.t - ciclo; B = r[0]; tb = B.t; }
  else if (k === r.length - 1) { B = r[0]; tb = B.t + ciclo; }
  else { B = r[k + 1]; tb = B.t; }
  const a0 = A.a || 0; let a1 = B.a || 0;
  if (B === r[0]) a1 += Math.PI * 2 * Math.round((a0 - a1) / (Math.PI * 2));   // a volta completa não desenrola
  const d = Math.max(1e-6, tb - ta), u = prende((p - ta) / d, 0, 1), s = u * u * (3 - 2 * u), v = 6 * u * (1 - u) / d;
  return { x: A.x + (B.x - A.x) * s, z: A.z + (B.z - A.z) * s, a: a0 + (a1 - a0) * s, vx: (B.x - A.x) * v, vz: (B.z - A.z) * v, va: (a1 - a0) * v };
}

// quanto falta para o móvel arrancar (Infinity se já está andando ou nunca anda)
function falta(m, t) {
  const r = m.rota; if (!r || r.length < 2) return Infinity;
  const ciclo = m.ciclo || (r[r.length - 1].t + 1), p = ((t % ciclo) + ciclo) % ciclo; let f = Infinity;
  for (let k = 0; k < r.length; k++) {
    const A = r[k], B = r[(k + 1) % r.length];
    if (Math.abs(A.x - B.x) + Math.abs(A.z - B.z) + Math.abs((A.a || 0) - (B.a || 0)) < .01) continue;
    const e = ((A.t - p) % ciclo + ciclo) % ciclo; if (e > 0 && e < f) f = e;
  }
  return f;
}

// arrancadas de um móvel: [{t, para:{x,z,a}}], uma por saída de parado. O destino é onde ele para de novo. Quem nunca para não tem nenhuma.
const saidas = new WeakMap(), VOLTA = Math.PI * 2;
function arrancadas(m) {
  let s = saidas.get(m); if (s) return s; s = []; saidas.set(m, s);
  const r = m.rota; if (!r || r.length < 2) return s;
  const ciclo = m.ciclo || (r[r.length - 1].t + 1), seg = [];
  for (let k = 0; k < r.length; k++) {
    const A = r[k], fecha = k === r.length - 1, B = r[fecha ? 0 : k + 1]; if (B.t + (fecha ? ciclo : 0) - A.t < 1e-6) continue;
    let g = (B.a || 0) - (A.a || 0); if (fecha) g -= VOLTA * Math.round(g / VOLTA);
    seg.push({ t: A.t, B, anda: Math.abs(A.x - B.x) + Math.abs(A.z - B.z) + Math.abs(g) >= .01 });
  }
  const n = seg.length; for (let k = 0; k < n; k++) if (seg[k].anda && !seg[(k + n - 1) % n].anda) { let j = k; while (seg[(j + 1) % n].anda) j = (j + 1) % n; const B = seg[j].B; s.push({ t: seg[k].t, para: { x: B.x, z: B.z, a: B.a || 0 } }); }
  return s;
}

// ponto do redemoinho a `u` (0..1) do caminho, em velocidade constante
const caminhos = new WeakMap();
function noCaminho(e, u, dura) {
  let c = caminhos.get(e); if (!c) { c = { d: [0], tot: 0 }; for (let k = 1; k < e.rota.length; k++) c.d.push(c.tot += Math.hypot(e.rota[k][0] - e.rota[k - 1][0], e.rota[k][1] - e.rota[k - 1][1])); caminhos.set(e, c); }
  const r = e.rota, s = prende(u, 0, 1) * c.tot; let k = 1; while (k < r.length - 1 && c.d[k] < s) k++;
  if (r.length < 2 || !c.tot) return { x: r[0][0], z: r[0][1], vx: 0, vz: 0 };
  const L = c.d[k] - c.d[k - 1] || 1e-6, q = (s - c.d[k - 1]) / L, dx = r[k][0] - r[k - 1][0], dz = r[k][1] - r[k - 1][1], v = c.tot / dura / L; return { x: r[k - 1][0] + dx * q, z: r[k - 1][1] + dz * q, vx: dx * v, vz: dz * v };
}

export function ambiente(fase, t) {
  if (!Number.isFinite(t)) t = 0;
  const g = guarda.get(fase); if (g && g.t === t) return g.r;
  const r = { moveis: {}, mare: 0, vento: [0, 0], escuro: 0, balanco: [0, 0], geada: 0, redemoinhos: [], avisos: [] };
  for (const m of fase.moveis || []) {
    r.moveis[m.id] = movel(m, t);
    if (m.atropela) { const f = falta(m, t); if (f <= AVISO_BONDE) r.avisos.push({ t: 'bonde', falta: f, id: m.id }); }
  }
  let nr = 0; for (const e of fase.eventos || []) {
    const cada = Math.max(.1, e.cada || 30);
    if (e.t === 'balanco') { const f = e.forca ?? 1, w = Math.PI * 2 * t / cada; r.balanco[0] += f * Math.sin(w); r.balanco[1] += f * .4 * Math.sin(w * .5); continue; }
    if (e.t === 'redemoinho') {
      const id = String(e.id ?? 'r' + nr++); if (!e.rota?.length || t < (e.ini || 0)) continue;
      const dura = Math.min(cada, e.dura || 8), p = (((t - (e.ini || 0)) % cada) + cada) % cada, s = p - (cada - dura);
      if (s < 0) { if (-s <= (e.aviso ?? AVISO.redemoinho)) r.avisos.push({ t: 'redemoinho', falta: -s, id, rota: e.rota }); continue; }
      r.redemoinhos.push({ id, ...noCaminho(e, s / dura, dura), raio: e.raio ?? .8, f: prende(Math.min(s, dura - s) / .5, 0, 1) }); continue;
    }
    if (!(e.t in RAMPA)) continue;
    // calmo no começo de cada volta, ativo nos últimos `dura` segundos dela
    const dura = Math.min(cada, e.dura || 8), p = (((t - (e.ini || 0)) % cada) + cada) % cada, ini = cada - dura, av = e.aviso ?? AVISO[e.t], rp = RAMPA[e.t];
    if (t < (e.ini || 0)) continue;
    if (p < ini) { if (ini - p <= av) r.avisos.push({ t: e.t, falta: ini - p }); continue; }
    const f = prende(Math.min((p - ini) / rp, (cada - p) / rp), 0, 1);
    if (e.t === 'vento') { r.vento[0] += (e.dx || 0) * f; r.vento[1] += (e.dz || 0) * f; } else r[e.t] = Math.max(r[e.t], f);
  }
  // por último, para não passar na frente dos avisos de cima; o bonde que atropela já tem o dele
  for (const m of fase.moveis || []) if (!m.atropela) for (const s of arrancadas(m)) { const ciclo = m.ciclo || (m.rota[m.rota.length - 1].t + 1), f = (((s.t - t) % ciclo) + ciclo) % ciclo; if (f > 0 && f <= AVISO_MOVEL) r.avisos.push({ t: 'movel', falta: f, id: m.id, para: s.para }); }
  guarda.set(fase, { t, r }); return r;
}
