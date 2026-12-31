// Contas puras de som: cada função devolve amostras calculadas na hora (Float32Array). Nenhuma gravação.
// Tudo é calculado uma vez e guardado; ao vivo só se toca a amostra pronta, por isso o jogo gasta pouco.
export const HZ = m => 440 * Math.pow(2, (m - 69) / 12);
export const SR = 32000, SRA = 44100; // instrumentos de nota; percussão e efeitos
const TAU = Math.PI * 2;
export const acaso = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const sorteio = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// valor de uma linha quebrada [[x,y],...] em x
const linha = (p, x) => { if (typeof p === 'number') return p; let a = p[0]; if (x <= a[0]) return a[1]; for (let i = 1; i < p.length; i++) { const b = p[i]; if (x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); a = b; } return a[1]; };

// uma volta de onda com os harmônicos dados (índice 0 = fundamental)
const TAB = 2048, tabelas = new Map();
function tabela(h, chave) {
  const k = chave + ':' + h.length; let t = chave && tabelas.get(k); if (t) return t;
  t = new Float32Array(TAB + 1); let pico = 0;
  for (let j = 0; j < h.length; j++) if (h[j]) { const w = TAU * (j + 1) / TAB; for (let i = 0; i < TAB; i++) t[i] += h[j] * Math.sin(w * i + j * j * .7); }
  for (let i = 0; i < TAB; i++) pico = Math.max(pico, Math.abs(t[i])); for (let i = 0; i < TAB; i++) t[i] /= pico || 1; t[TAB] = t[0];
  if (chave) tabelas.set(k, t); return t;
}
const le = (t, fase) => { const x = (fase - Math.floor(fase)) * TAB, i = x | 0; return t[i] + (t[i + 1] - t[i]) * (x - i); };
const SENO = tabela([1], 'seno');
const cabem = (f, sr, max) => Math.max(1, Math.min(max, Math.floor(sr * .46 / f)));
const FORMAS = { serra: k => 1 / k, quadrada: k => k % 2 ? 1 / k : 0, triangulo: k => k % 2 ? 1 / (k * k) : 0, cana: k => (k % 2 ? 1 : .55) / Math.pow(k, .8) };
const onda = (nome, f, sr, max = 40) => { const n = cabem(f, sr, max); return tabela(Array.from({ length: n }, (_, i) => FORMAS[nome](i + 1)), nome); };

// Folha em branco onde se somam tons, chiados e batidas.
export class Folha {
  constructor(dur, semente = 1, sr = SRA) { this.sr = sr; this.n = Math.ceil(dur * sr); this.d = new Float32Array(this.n); this.r = sorteio(semente * 7919 + 13); }
  // tom que cai: f -> ate, com ataque e queda exponencial (ou sustentado, com `solta`)
  tom(t, dur, f, v, { ate = f, atq = .003, tipo, solta = 0, vib = 0, vibHz = 6, queda = 6.5, curva = 1 } = {}) {
    const { sr, d } = this, i0 = Math.floor(t * sr), n = Math.min(this.n - i0, Math.floor(dur * sr)), T = tipo && onda(tipo, Math.max(f, ate), sr), raz = Math.log(ate / f), O = T || SENO, desce = Math.exp(-queda / n); let fase = 0, q = 1, ff = f;
    for (let i = 0; i < n; i++) {
      const x = i / n, s = i / sr; if (!(i & 15) && (raz || vib)) ff = f * Math.exp(raz * (curva === 1 ? x : Math.pow(x, curva))) * (vib ? 1 + vib * Math.sin(TAU * vibHz * s) : 1);
      fase += ff / sr; if (fase >= 1) fase -= 1;
      let e = s < atq ? s / atq : 1; if (solta) { const r = (dur - s) / solta; if (r < 1) e *= r; } else { e *= q; q *= desce; if (x > .9167) e *= (1 - x) * 12; }
      const y = fase * TAB, j = y | 0; d[i0 + i] += v * e * (O[j] + (O[j + 1] - O[j]) * (y - j));
    }
    return this;
  }
  // batida de coisa sólida: modos [razão, força, duração]
  modos(t, f, v, lista, atq = .0006) { for (const [r, a, q] of lista) if (f * r < this.sr * .45) this.tom(t, q, f * r, v * a, { atq }); return this; }
  chiado(t, dur, v, { tipo = 'bp', f = 2000, ate = f, q = 1, atq = .002, solta = 0, queda = 6, trem = 0, tremHz = 20 } = {}) {
    const { sr, d, r } = this, i0 = Math.floor(t * sr), n = Math.min(this.n - i0, Math.floor(dur * sr)), k = 1 / q, raz = Math.log(ate / f); let a = 0, b = 0, g = 0, a1 = 0, a2 = 0, a3 = 0;
    for (let i = 0; i < n; i++) {
      const x = i / n, s = i / sr;
      if (!(i & 15)) { g = Math.tan(Math.PI * Math.min(.45, f * Math.exp(raz * x) / sr)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
      const w = r() * 2 - 1, v3 = w - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b;
      const y = tipo === 'lp' ? v2 : tipo === 'hp' ? w - k * v1 - v2 : v1 * k;
      const e = Math.min(1, s / atq) * (solta ? Math.min(1, (dur - s) / solta) : Math.exp(-queda * x) * Math.min(1, (1 - x) * 12)) * (trem ? 1 - trem * (.5 + .5 * Math.sin(TAU * tremHz * s)) : 1);
      d[i0 + i] += v * e * y;
    }
    return this;
  }
  estalos(t, dur, v, n, { f = 3000, espalha = 1, q = 3, len = .012 } = {}) { for (let i = 0; i < n; i++) { const a = this.r(); this.chiado(t + this.r() * dur, len * (.5 + this.r()), v * (.25 + .75 * a * a), { f: f * Math.pow(2, (this.r() - .5) * 2 * espalha), q, atq: .0004 }); } return this; }
  soma(o, t = 0, v = 1) { const i0 = Math.floor(t * this.sr), n = Math.min(o.length, this.n - i0); for (let i = 0; i < n; i++) this.d[i0 + i] += o[i] * v; return this; }
  satura(k) { const { d } = this, m = Math.tanh(k); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k) / m; return this; }
  // vira laço: o fim se dissolve no começo
  laco(cruza = .25) { const c = Math.floor(cruza * this.sr), n = this.n - c, o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = i < c ? this.d[i] * Math.sin(Math.PI / 2 * i / c) + this.d[n + i] * Math.cos(Math.PI / 2 * i / c) : this.d[i]; return semDC(o); }
  fim() { return acaba(this.d, this.sr); }
}
const semDC = d => { let m = 0; for (let i = 0; i < d.length; i++) m += d[i]; m /= d.length; for (let i = 0; i < d.length; i++) d[i] -= m; return d; };
function acaba(d, sr, sai = .008) { let y = 0, x = 0; const k = 1 - TAU * 22 / sr; for (let i = 0; i < d.length; i++) { const e = d[i]; y = e - x + k * y; x = e; d[i] = y; } const s = Math.min(d.length, Math.floor(sai * sr)), n = d.length; for (let i = 0; i < s; i++) d[n - 1 - i] *= i / s; d[0] = 0; return d; }

// ---------- volume ouvido (curva K do BS.1770, janela curta) ----------
export function ponderaK(d, sr) {
  const o = new Float32Array(d.length); let b0, b1, b2, a1, a2;
  { const G = 3.99984385397, Q = .7071752369554193, K = Math.tan(Math.PI * 1681.9744509555319 / sr), Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, .499666774155), a0 = 1 + K / Q + K * K; b0 = (Vh + Vb * K / Q + K * K) / a0; b1 = 2 * (K * K - Vh) / a0; b2 = (Vh - Vb * K / Q + K * K) / a0; a1 = 2 * (K * K - 1) / a0; a2 = (1 - K / Q + K * K) / a0; }
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y; }
  { const Q = .5003270373253953, K = Math.tan(Math.PI * 38.13547087613982 / sr), a0 = 1 + K / Q + K * K; a1 = 2 * (K * K - 1) / a0; a2 = (1 - K / Q + K * K) / a0; }
  x1 = x2 = y1 = y2 = 0; for (let i = 0; i < d.length; i++) { const x = o[i], y = x - 2 * x1 + x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y; }
  return o;
}
export function volumeMax(d, sr, jan = .1) { const k = ponderaK(d, sr), n = Math.floor(jan * sr), h = n >> 2; let m = 0; for (let i = 0; i === 0 || i + n <= k.length + h; i += h) { let s = 0; for (let j = i; j < Math.min(i + n, k.length); j++) s += k[j] * k[j]; m = Math.max(m, s / n); } return -.691 + 10 * Math.log10(m + 1e-12); }
const nivela = (d, sr, alvo = -20, teto = .98) => { const g0 = Math.pow(10, (alvo - volumeMax(d, sr)) / 20); let p = 0; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); const g = Math.min(g0, teto / p); for (let i = 0; i < d.length; i++) d[i] *= g; return d; };

// ---------- cordas (Karplus-Strong afinado) ----------
function corda(sr, f, dur, { brilho = .5, abafa = .25, t60 = 2, palheta = .2, semente = 1, corpo = 0 }) {
  const P = sr / f - abafa, N = Math.floor(P), fr = P - N, n = Math.floor(sr * dur), d = new Float32Array(n), ex = new Float32Array(N + 2), r = sorteio(semente * 31 + Math.round(f)); let y = 0, m = 0;
  for (let i = 0; i <= N; i++) { y += brilho * (r() * 2 - 1 - y); ex[i] = y; m += y; } m /= N + 1;
  const pal = Math.max(1, Math.floor(N * palheta)), perda = Math.pow(.001, 1 / (f * t60)); let ant = 0;
  for (let i = 0; i < n; i++) { if (i <= N) d[i] = (ex[i] - m) - (i >= pal ? (ex[i - pal] - m) * .8 : 0); else { const a = d[i - N] * (1 - fr) + d[i - N - 1] * fr; d[i] = (a * (1 - abafa) + ant * abafa) * perda; ant = a; } }
  if (corpo) ressoa(d, sr, corpo);
  return d;
}
// caixa do instrumento: soma ressonâncias [hz, q, força]
function ressoa(d, sr, lista) {
  const o = new Float32Array(d.length);
  for (const [f, q, v] of lista) { const g = Math.tan(Math.PI * f / sr), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2; let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const v3 = d[i] - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b; o[i] += v1 * k * v; } }
  for (let i = 0; i < d.length; i++) d[i] += o[i]; return d;
}
const junta = (a, b, v, atraso = 0) => { for (let i = atraso; i < a.length; i++) a[i] += b[i - atraso] * v; return a; };

// ---------- sopros, foles e metais (tabelas de onda) ----------
function sopro(sr, f, dur, { harm, claro, vib = .004, vibHz = 5.2, vibDepois = .25, ar = 0, atq = .04, sobe = .012, vozes = [0], trem = .06, passa = 0, semente = 3, brilhoCai = .5 }) {
  const n = Math.floor(sr * dur), d = new Float32Array(n), r = sorteio(semente + Math.round(f)), nh = cabem(f * 1.03, sr, 36);
  const A = tabela(Array.from({ length: nh }, (_, i) => harm(i + 1, f)), ''), B = claro ? tabela(Array.from({ length: nh }, (_, i) => claro(i + 1, f)), '') : null;
  vozes.forEach((c, q) => {
    let fase = r(); const raz = Math.pow(2, c / 1200), at = atq * (1 + q * .25), fv = vibHz * (1 + q * .07), p0 = q * 1.7;
    for (let i = 0; i < n; i++) {
      const s = i / sr, quanto = Math.min(1, Math.max(0, (s - vibDepois) / .3)), vv = Math.sin(TAU * fv * s + p0) * quanto;
      fase += f * raz * (1 + vib * vv - sobe * Math.exp(-s / .025)) / sr;
      const e = s < at ? Math.pow(Math.sin(Math.PI / 2 * s / at), 1.4) : 1, x = le(A, fase);
      const luz = B ? Math.min(1, s / (at * 1.6)) * (1 - brilhoCai * Math.min(1, s / .6)) : 0;
      d[i] += (B ? x + (le(B, fase) - x) * luz : x) * e * (1 + trem * vv) / vozes.length;
    }
  });
  if (ar) { const h = new Folha(dur, semente + 5, sr); h.chiado(0, dur, ar, { f: Math.min(f * 2, 9000), q: 1.1, atq: atq * .6, solta: .02 }); h.chiado(0, .07, ar * 3, { f: Math.min(f * 3, 9000), q: .8, atq: .006 }); junta(d, h.d, 1); }
  if (passa) ressoa(d, sr, passa);
  for (let i = Math.floor(n * .8); i < n; i++) d[i] *= (n - i) / (n * .2);
  return d;
}

// Instrumentos de nota: vol = volume na mistura, pan = lugar no palco, passo = de quantos em quantos semitons há amostra.
const inst = (faz, dur, o) => ({ faz: (m, sr) => nivela(acaba(faz(HZ(m), sr, dur, m), sr, .03), sr), passo: 3, ...o });
export const INST = {
  cavaco: inst((f, sr, dur) => { const c = [[520, 2, .5], [1150, 2.5, .6], [2900, 1.5, .5]]; return junta(corda(sr, f, dur, { brilho: .85, abafa: .2, t60: .9, palheta: .13, corpo: c }), corda(sr, f * 1.0012, dur, { brilho: .8, abafa: .24, t60: .8, palheta: .17, semente: 5 }), .4, 20); }, .95, { vol: .3, pan: -.32, solta: .035 }),
  violao: inst((f, sr, dur) => corda(sr, f, dur, { brilho: .42, abafa: .3, t60: 2.1, palheta: .24, corpo: [[118, 3, .5], [215, 3, .5], [430, 2, .35]] }), 1.5, { vol: .3, pan: -.2, solta: .06 }),
  // baixo com harmônicos fortes de propósito: caixa pequena não toca 60 Hz, o ouvido completa pela segunda e terceira parciais
  baixo: inst((f, sr, dur) => { const d = corda(sr, f, dur, { brilho: .3, abafa: .32, t60: 2.4, palheta: .3, corpo: [[230, 1.6, .9], [480, 2, .5]] }); let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] / p * 2.2); return d; }, 1.4, { vol: .5, pan: 0, solta: .05 }),
  guitarra: inst((f, sr, dur) => { const d = junta(corda(sr, f, dur, { brilho: .62, abafa: .16, t60: 2.4, palheta: .11 }), corda(sr, f * 1.0009, dur, { brilho: .5, abafa: .2, t60: 2, palheta: .28, semente: 9 }), .5, 9); let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] / p * 2.6) * (1 + .1 * Math.sin(TAU * 5.6 * i / sr)); return ressoa(d, sr, [[700, 1.2, .5], [2600, 1.6, .8]]); }, 1.5, { vol: .66, pan: .12, solta: .05 }),
  banjo: inst((f, sr, dur) => corda(sr, f, dur, { brilho: .9, abafa: .27, t60: .42, palheta: .09, corpo: [[640, 3, 1], [1500, 3, .8]] }), .6, { vol: .24, pan: -.38, solta: .03 }),
  viola: inst((f, sr, dur) => { const c = [[190, 2.5, .4], [560, 2, .4], [2400, 1.6, .5]], d = corda(sr, f, dur, { brilho: .8, abafa: .15, t60: 2, palheta: .14, corpo: c }); junta(d, corda(sr, f * 1.0022, dur, { brilho: .72, abafa: .17, t60: 1.8, palheta: .16, semente: 7 }), .8, 90); return f < 330 ? junta(d, corda(sr, f * 2.001, dur, { brilho: .8, abafa: .2, t60: 1.2, palheta: .15, semente: 4 }), .5, 40) : d; }, 1.5, { vol: .62, pan: .1, solta: .06 }),
  flauta: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => [1, .42, .16, .07, .03, .015][k - 1] || 0, claro: k => [1, .7, .3, .16, .08, .04, .02][k - 1] || 0, vib: .006, trem: .16, ar: .075, atq: .035 }), 1.9, { vol: .42, pan: .15, solta: .05 }),
  pifano: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => [1, .75, .45, .22, .12, .07, .03][k - 1] || 0, vib: .004, vibHz: 6.3, trem: .1, ar: .16, atq: .02, sobe: .03, vozes: [0, 11] }), 1.5, { vol: .44, pan: .28, solta: .035 }),
  sanfona: inst((f, sr, dur) => sopro(sr, f, dur, { harm: (k, f) => (k % 2 ? 1 : .7) / Math.pow(k, .72) * (1 + 1.2 * Math.exp(-Math.pow((k * f - 1500) / 900, 2))) / (1 + Math.pow(k * f / 5200, 4)), vib: .0012, trem: .05, atq: .028, sobe: 0, vozes: [-7, 6, 0] }), 1.9, { vol: .5, pan: -.08, solta: .045 }),
  trompete: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => Math.pow(.62, k - 1), claro: (k, f) => (1 + 1.6 * Math.exp(-Math.pow((k * f - 1400) / 700, 2))) / Math.pow(k, .55) / (1 + Math.pow(k * f / 4800, 4)), vib: .005, atq: .03, sobe: .03, vozes: [-6, 5, 1], trem: .05, ar: .015 }), 1.6, { vol: .56, pan: .14, solta: .05 }),
  trombone: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => Math.pow(.66, k - 1), claro: (k, f) => (1 + 1.4 * Math.exp(-Math.pow((k * f - 700) / 450, 2))) / Math.pow(k, .7) / (1 + Math.pow(k * f / 3000, 4)), vib: .003, atq: .045, sobe: .04, vozes: [-7, 6], trem: .04 }), 1.9, { vol: .34, pan: -.25, solta: .07 }),
  // --- mata, circo e serra ---
  marimba: inst((f, sr, dur) => { const h = new Folha(dur, Math.round(f), sr); h.modos(0, f, 1, [[1, 1, Math.min(dur, 1.1)], [3.93, .32, .22], [9.2, .12, .06]], .0015); h.chiado(0, .012, .35, { f: 1800, q: .8 }); return h.d; }, 1.2, { vol: .62, pan: -.12, solta: .12 }),
  assovio: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => [1, .07, .025][k - 1] || 0, vib: .009, vibHz: 5.6, vibDepois: .12, trem: .12, ar: .06, atq: .035, sobe: .05 }), 1.9, { vol: .46, pan: .2, solta: .06 }),
  clarinete: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => (k % 2 ? 1 : .1) / Math.pow(k, 1.1), claro: k => (k % 2 ? 1 : .3) / Math.pow(k, .8) / (1 + Math.pow(k / 9, 4)), vib: .003, trem: .05, ar: .02, atq: .025, sobe: .015 }), 1.6, { vol: .52, pan: .16, solta: .045 }),
  realejo: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => [1, .5, .34, .2, .16, .08, .06, .05][k - 1] || 0, vib: .003, vibHz: 6.4, vibDepois: .02, trem: .22, ar: .05, atq: .014, sobe: .01, vozes: [-6, 7] }), 1.5, { vol: .44, pan: -.18, solta: .035 }),
  tuba: inst((f, sr, dur) => sopro(sr, f, dur, { harm: k => Math.pow(.62, k - 1), claro: (k, f) => (1 + 1.5 * Math.exp(-Math.pow((k * f - 320) / 220, 2))) / Math.pow(k, .8) / (1 + Math.pow(k * f / 1400, 4)), vib: .002, atq: .03, sobe: .03, vozes: [-4, 4], ar: .02 }), 1.4, { vol: .46, pan: 0, solta: .06 }),
  rabeca: inst((f, sr, dur) => sopro(sr, f, dur, { harm: (k, f) => (1 + 1.3 * Math.exp(-Math.pow((k * f - 1100) / 420, 2)) + .9 * Math.exp(-Math.pow((k * f - 2700) / 700, 2))) / Math.pow(k, 1.05) / (1 + Math.pow(k * f / 6500, 4)), vib: .006, vibHz: 5.8, trem: .07, ar: .03, atq: .045, sobe: .025, vozes: [0, 5] }), 1.9, { vol: .5, pan: .14, solta: .06 }),
  sininho: inst((f, sr, dur) => { const h = new Folha(dur, Math.round(f), sr); h.modos(0, f * 2, 1, [[1, 1, Math.min(dur, 1.2)], [2.71, .3, .4], [5.15, .12, .14]], .001); return h.d; }, 1.3, { vol: .3, pan: .34, solta: .2 }),
};

// ---------- percussão ----------
const madeira = [[1, 1, .09], [2.71, .5, .05], [5.1, .25, .025]], sinoM = [[1, 1, .5], [2.76, .5, .32], [5.4, .28, .18], [8.9, .12, .09]], pele = [[1, 1, .3], [1.59, .5, .16], [2.14, .3, .11], [2.65, .2, .08]];
const platinela = (h, t, v, dur = .09) => { h.chiado(t, dur, v, { tipo: 'hp', f: 6800, q: .8, atq: .001 }); [5200, 6830, 8120, 9410, 11300].forEach((f, i) => h.tom(t + h.r() * .004, dur * (1.4 - i * .12), f * (1 + h.r() * .01), v * .22, { atq: .0008 })); return h; };
const bate = (dur, faz) => k => { const h = new Folha(dur, 40 + k * 17); faz(h, k); return nivela(h.fim(), SRA); };
export const PERC = {
  pd_g: { vol: .42, pan: .25, faz: bate(.42, h => { h.tom(0, .38, 118, .9, { ate: 84, curva: .4 }); h.tom(0, .16, 236, .35, { ate: 190 }); h.chiado(0, .02, .5, { f: 1200 }); platinela(h, .004, .16); }) },
  pd_p: { vol: .13, pan: .25, faz: bate(.13, h => { platinela(h, 0, .5, .075); }) },
  pd_t: { vol: .3, pan: .25, faz: bate(.2, h => { h.chiado(0, .05, 1, { f: 1500, q: .8, atq: .0006 }); h.modos(0, 330, .5, pele); platinela(h, 0, .35, .11); }) },
  ganza: { vol: .1, pan: .42, faz: bate(.1, h => { h.chiado(0, .085, 1, { f: 7600, q: .8, atq: .014 }); }) },
  maraca: { vol: .13, pan: .42, faz: bate(.09, h => { h.chiado(0, .05, .8, { f: 5200, q: 1.1, atq: .006 }); h.estalos(0, .035, .9, 9, { f: 5200, espalha: .5, len: .006 }); }) },
  surdo1: { vol: .54, pan: -.05, faz: bate(.75, h => { h.tom(0, .7, 92, 1, { ate: 62, curva: .25, queda: 5 }); h.tom(0, .3, 170, .45, { ate: 128 }); h.chiado(0, .03, .6, { tipo: 'lp', f: 900 }); }) },
  surdo2: { vol: .5, pan: .05, faz: bate(.6, h => { h.tom(0, .5, 112, 1, { ate: 80, curva: .25, queda: 6 }); h.tom(0, .22, 210, .45, { ate: 160 }); h.chiado(0, .03, .6, { tipo: 'lp', f: 1000 }); }) },
  surdo3: { vol: .42, pan: .12, faz: bate(.36, h => { h.tom(0, .3, 150, 1, { ate: 112, curva: .3 }); h.tom(0, .14, 290, .4, { ate: 230 }); h.chiado(0, .02, .6, { tipo: 'lp', f: 1500 }); }) },
  caixa: { vol: .27, pan: -.15, faz: bate(.2, h => { h.tom(0, .1, 230, .6, { ate: 180 }); h.chiado(0, .16, .9, { tipo: 'hp', f: 1800, q: .7 }); h.chiado(0, .02, .8, { f: 3000 }); }) },
  caixaf: { vol: .1, pan: -.15, faz: bate(.1, h => { h.chiado(0, .07, .9, { tipo: 'hp', f: 2300, q: .7 }); }) },
  tamborim: { vol: .24, pan: -.42, faz: bate(.12, h => { h.modos(0, 640, .9, [[1, 1, .09], [1.6, .6, .05], [2.4, .4, .03]]); h.chiado(0, .02, 1, { f: 3600, q: .8 }); }) },
  repique: { vol: .3, pan: .34, faz: bate(.22, h => { h.modos(0, 285, 1, [[1, 1, .18], [1.59, .6, .1], [2.3, .4, .06]]); h.chiado(0, .02, .8, { f: 2400 }); }) },
  agogo_a: { vol: .2, pan: .46, faz: bate(.4, h => h.modos(0, 1180, .8, [[1, 1, .3], [1.5, .5, .2], [2.62, .5, .14], [4.1, .25, .07]])) },
  agogo_b: { vol: .2, pan: .46, faz: bate(.4, h => h.modos(0, 880, .8, [[1, 1, .32], [1.5, .5, .22], [2.62, .5, .15], [4.1, .25, .07]])) },
  cuica_a: { vol: .2, pan: .36, faz: bate(.24, h => { h.tom(0, .2, 520, .8, { ate: 780, tipo: 'cana', solta: .05, atq: .02 }); h.chiado(0, .2, .1, { f: 1500, q: 2, solta: .05, atq: .02 }); }) },
  cuica_b: { vol: .2, pan: .36, faz: bate(.28, h => { h.tom(0, .24, 430, .8, { ate: 330, tipo: 'cana', solta: .06, atq: .02 }); h.chiado(0, .24, .1, { f: 1200, q: 2, solta: .05, atq: .02 }); }) },
  apito: { vol: .13, pan: 0, faz: bate(.3, h => { h.tom(0, .28, 2350, .6, { solta: .04, atq: .012, vib: .03, vibHz: 34 }); h.chiado(0, .28, .12, { f: 2400, q: 3, solta: .04, atq: .01 }); }) },
  zab_g: { vol: .52, pan: 0, faz: bate(.5, h => { h.tom(0, .42, 105, 1, { ate: 70, curva: .3 }); h.tom(0, .2, 196, .5, { ate: 150 }); h.chiado(0, .025, .6, { tipo: 'lp', f: 1100 }); }) },
  zab_b: { vol: .24, pan: .06, faz: bate(.12, h => { h.chiado(0, .035, 1, { f: 2100, q: .9 }); h.modos(0, 410, .5, madeira); }) },
  tri_a: { vol: .17, pan: .4, faz: bate(.55, h => { [2110, 3540, 5230, 7080, 9360].forEach((f, i) => h.tom(0, .5 - i * .06, f, .4 / (1 + i * .35), { atq: .0006, queda: 4.5 })); }) },
  tri_f: { vol: .11, pan: .4, faz: bate(.08, h => { [2110, 3540, 5230, 7080, 9360].forEach((f, i) => h.tom(0, .055, f, .4 / (1 + i * .3), { atq: .0006 })); }) },
  cur_g: { vol: .56, pan: -.06, faz: bate(.45, h => { h.tom(0, .4, 128, 1, { ate: 92, curva: .3 }); h.tom(0, .2, 224, .45, { ate: 182 }); h.chiado(0, .025, .5, { tipo: 'lp', f: 1300 }); }) },
  cur_t: { vol: .3, pan: -.1, faz: bate(.2, h => { h.modos(0, 262, .9, pele); h.chiado(0, .03, .9, { f: 1700, q: .8 }); }) },
  ata_a: { vol: .3, pan: -.36, faz: bate(.3, h => { h.modos(0, 310, 1, [[1, 1, .26], [1.6, .4, .1], [2.2, .25, .07]]); h.chiado(0, .015, .5, { f: 1900 }); }) },
  ata_b: { vol: .36, pan: -.3, faz: bate(.36, h => { h.modos(0, 205, 1, [[1, 1, .32], [1.6, .4, .14], [2.2, .25, .08]]); h.chiado(0, .015, .5, { f: 1500 }); }) },
  tchuc: { vol: .17, pan: .2, faz: bate(.13, h => { h.chiado(0, .11, 1, { f: 2900, ate: 1700, q: .7, atq: .012 }); }) },
  tchac: { vol: .24, pan: .2, faz: bate(.2, h => { h.chiado(0, .17, 1, { f: 3600, ate: 1500, q: .6, atq: .006 }); h.tom(0, .08, 190, .4, { ate: 140 }); }) },
  trilho: { vol: .3, pan: -.2, faz: bate(.22, h => { for (const [t, v] of [[0, 1], [.075, .7]]) { h.modos(t, 520, .35 * v, [[1, 1, .09], [2.3, .5, .06], [4.7, .3, .04]]); h.tom(t, .1, 140, .7 * v, { ate: 95 }); h.chiado(t, .02, .5 * v, { f: 1400 }); } }) },
  maria: { vol: .15, pan: -.3, faz: bate(1.25, h => { [554, 659, 831].forEach((f, i) => h.tom(0, 1.2, f, .3, { tipo: 'triangulo', atq: .12, solta: .4, vib: .004, vibHz: 5 + i })); h.chiado(0, 1.2, .1, { f: 1500, q: 1.2, atq: .1, solta: .4 }); }) },
  colher: { vol: .17, pan: .34, faz: bate(.09, h => { h.modos(0, 1750, .8, [[1, 1, .05], [2.4, .6, .035], [3.9, .3, .02]]); h.modos(.012, 1900, .5, [[1, 1, .04], [2.4, .6, .03]]); }) },
  tampa: { vol: .15, pan: -.36, faz: bate(.4, h => { h.modos(0, 690, .8, [[1, 1, .3], [1.51, .6, .26], [2.37, .5, .2], [3.92, .35, .12], [6.1, .2, .07]]); h.chiado(0, .015, .4, { f: 4000 }); }) },
  caixote: { vol: .46, pan: 0, faz: bate(.25, h => { h.tom(0, .2, 130, 1, { ate: 92 }); h.modos(0, 235, .6, madeira); h.chiado(0, .02, .6, { tipo: 'lp', f: 1800 }); }) },
  alfaia: { vol: .5, pan: -.05, faz: bate(.6, h => { h.tom(0, .55, 98, 1, { ate: 70, curva: .3 }); h.tom(0, .24, 188, .5, { ate: 146 }); h.modos(0, 330, .3, madeira); h.chiado(0, .03, .6, { tipo: 'lp', f: 1200 }); }) },
  gongue_a: { vol: .17, pan: .4, faz: bate(.35, h => h.modos(0, 930, .8, [[1, 1, .24], [1.47, .6, .16], [2.56, .5, .1], [4.3, .3, .05]])) },
  gongue_b: { vol: .17, pan: .4, faz: bate(.35, h => h.modos(0, 640, .8, [[1, 1, .26], [1.47, .6, .18], [2.56, .5, .11], [4.3, .3, .05]])) },
  sapinho: { vol: .15, pan: -.42, faz: bate(.2, h => { for (let i = 0; i < 6; i++) h.modos(i * .018, 760 + i * 45, .3 + i * .1, [[1, 1, .045], [2.3, .4, .025]]); }) },
  grilo: { vol: .07, pan: .46, faz: bate(.16, h => { for (let i = 0; i < 4; i++) h.tom(i * .034, .026, 4300, .5, { atq: .004 }); }) },
  bumbo: { vol: .5, pan: 0, faz: bate(.45, h => { h.tom(0, .38, 110, 1, { ate: 74, curva: .3 }); h.tom(0, .16, 215, .45, { ate: 165 }); h.chiado(0, .03, .6, { tipo: 'lp', f: 1100 }); }) },
  prato: { vol: .13, pan: .24, faz: bate(.6, h => { h.chiado(0, .55, 1, { tipo: 'hp', f: 4600, q: .7, atq: .002 }); [3170, 4410, 5830, 7690].forEach(f => h.tom(0, .4, f, .1, { atq: .001 })); }) },
  leguero: { vol: .5, pan: -.04, faz: bate(.6, h => { h.tom(0, .5, 104, 1, { ate: 78, curva: .3, queda: 5 }); h.tom(0, .22, 176, .5, { ate: 148 }); h.chiado(0, .04, .5, { tipo: 'lp', f: 800 }); }) },
  aro: { vol: .17, pan: .16, faz: bate(.1, h => { h.modos(0, 830, .9, [[1, 1, .05], [2.2, .6, .03], [3.8, .3, .02]]); h.chiado(0, .012, .7, { f: 3000 }); }) },
  copo: { vol: .11, pan: .42, faz: bate(.4, h => { h.modos(0, 2093, .7, [[1, 1, .34], [2.7, .4, .14], [4.6, .2, .07]], .001); }) },
};
export { madeira, sinoM, pele, linha, nivela, le, onda };

// Sala pequena por linhas de atraso (custa quase nada): quatro pentes amortecidos por lado e um passa-tudo que espalha.
export function criaSala(sr, vivo = .74) {
  const P = [[.0297, .0371, .0411, .0437], [.0307, .0361, .0423, .0451]].map(l => l.map(s => ({ b: new Float32Array(Math.round(s * sr)), i: 0, y: 0 }))), T = [.0061, .0067].map(s => ({ b: new Float32Array(Math.round(s * sr)), i: 0 }));
  // soma a sala de `ent` em L e R
  return (ent, L, R, n, v) => { for (let c = 0; c < 2; c++) { const S = c ? R : L; if (!S) break; const t = T[c], tb = t.b, tn = tb.length, [a, b, d, e] = P[c]; let ti = t.i;
    for (let k = 0; k < n; k++) { const x = ent[k]; let s = 0;
      let o = a.b[a.i]; a.y += .55 * (o - a.y); a.b[a.i] = x + a.y * vivo; if (++a.i === a.b.length) a.i = 0; s += o;
      o = b.b[b.i]; b.y += .5 * (o - b.y); b.b[b.i] = x + b.y * vivo; if (++b.i === b.b.length) b.i = 0; s -= o;
      o = d.b[d.i]; d.y += .45 * (o - d.y); d.b[d.i] = x + d.y * vivo; if (++d.i === d.b.length) d.i = 0; s += o;
      o = e.b[e.i]; e.y += .4 * (o - e.y); e.b[e.i] = x + e.y * vivo; if (++e.i === e.b.length) e.i = 0; s -= o;
      const z = tb[ti], w = s + z * .5; tb[ti] = w; if (++ti === tn) ti = 0; S[k] += (z - w * .5) * v; }
    t.i = ti; } };
}
// amostra com a sala já dentro
export function comSala(d, sr, v = .1, cauda = .22) { const n = d.length + Math.floor(cauda * sr), e = new Float32Array(n), o = new Float32Array(n); e.set(d); o.set(d); criaSala(sr, .66)(e, o, null, n, v); const s = Math.floor(sr * .06); for (let i = 0; i < s; i++) o[n - 1 - i] *= i / s; return o; }