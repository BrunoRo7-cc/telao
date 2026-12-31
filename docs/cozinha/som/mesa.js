// Mesa de som: canais, limitador, vozes e o tocador de música. Serve ao vivo e em OfflineAudioContext (a prova usa a mesma mesa).
import { INST, PERC, SR, SRA, criaSala } from './sintese.js';
import { FX, LACOS, GESTOS, TONS, fazFx, fazLaco, fazVoz } from './efeitos.js';
import { MUSICAS, abre, compasso, fecho, zona } from './musicas.js';
const db = x => Math.pow(10, x / 20), prende = (v, a, b) => v < a ? a : v > b ? b : v;

// ---------- banco de amostras: contas puras, guardadas para sempre; não depende de haver som ----------
const prontas = new Map();
const vira = (d, sr) => { const b = new AudioBuffer({ length: d.length, sampleRate: sr, numberOfChannels: 1 }); b.copyToChannel(d, 0); return b; };
export function amostra(chave) {
  let b = prontas.get(chave); if (b) return b;
  const [tipo, nome, k] = chave.split('/');
  b = tipo === 'n' ? vira(INST[nome].faz(+k, SR), SR) : tipo === 'p' ? vira(PERC[nome].faz(+k), SRA) : tipo === 'f' ? vira(fazFx(nome, +k), SRA) : tipo === 'l' ? vira(fazLaco(nome), SRA) : vira(fazVoz(...nome.split('.'), +k), SR);
  prontas.set(chave, b); return b;
}
export const tem = chave => prontas.has(chave), quantas = () => prontas.size;
export const chavesFx = () => [...Object.entries(FX).flatMap(([n, x]) => Array.from({ length: x.n }, (_, k) => `f/${n}/${k}`)), ...Object.keys(LACOS).map(n => `l/${n}/0`)];
export const chavesVoz = b => Object.keys(GESTOS).flatMap(g => [0, 1].map(k => `v/${b}.${g}/${k}`));
// amostras de um compasso (a música é preparada compasso a compasso, sem travar a página)
export function chavesCompasso(tema, n) { const s = new Set(); for (const T of [.45, 1]) for (const e of compasso(tema, n, T)) if (e.m == null) { s.add(`p/${e.i}/0`); s.add(`p/${e.i}/1`); } else s.add(`n/${e.i}/${zona(e.m, INST[e.i].passo)}`); return s; }

// volume de cada música para todas soarem iguais (medido na prova)
export const GANHO = { feira: 1.1, rio: .97, arraial: 1.1, trem: 1.06, carnaval: .95, menu: 1.25, fim: 1.2, mata: 1, circo: .92, serra: 1 };

export function criaMesa(ctx, { prova = false } = {}) {
  const G = (v, d) => { const g = ctx.createGain(); g.gain.value = v; if (d) g.connect(d); return g; };
  // saída: grave inútil fora -> compressor de cola -> teto macio (nunca passa de 0,97)
  const teto = ctx.createWaveShaper(), curva = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i - 1024) / 1024 * 2, a = Math.abs(x); curva[i] = Math.sign(x) * (a < .7 ? a : .7 + .27 * Math.tanh((a - .7) / .27)); }
  teto.curve = curva; teto.connect(ctx.destination);
  const pos = G(.5 * .62, teto), lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 8; lim.ratio.value = 5; lim.attack.value = .003; lim.release.value = .16; lim.connect(pos);
  const corta = ctx.createBiquadFilter(); corta.type = 'highpass'; corta.frequency.value = 38; corta.Q.value = .6; corta.connect(lim);
  const mestre = G(1, corta), musV = G(1, mestre), cede = G(1, musV), cor = ctx.createBiquadFilter(); cor.type = 'lowpass'; cor.frequency.value = 15000; cor.Q.value = .4; cor.connect(cede);
  const efeV = G(1, mestre), fundo = G(1, efeV), acao = G(1, efeV), lacoG = G(1, efeV);
  const lado = (pan, dest) => { if (!ctx.createStereoPanner) return dest; const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(dest); return p; };
  const M = { ctx, mestre, musV, efeV, cor, tom: 0, vozes: [] };

  // ---------- música cede um pouco quando algo importante toca ----------
  let cedeAte = 0, cedeQt = 0;
  M.abaixa = (t, dB, dur) => { if (t < cedeAte && dB < cedeQt) return; cedeQt = dB; cedeAte = t + dur; cede.gain.cancelScheduledValues(t); cede.gain.setTargetAtTime(db(-dB), t, .025); cede.gain.setTargetAtTime(1, t + dur, .28);
    if (dB >= 3) { for (const g of [fundo.gain, lacoG.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(db(-dB), t, .02); g.setTargetAtTime(1, t + dur, .2); } } };

  // ---------- efeitos ----------
  const LIMITE = 24, porNome = new Map(), ultimaVar = new Map();
  function solta(chave, { t, v, rate = 1, pan = 0, pri = 1, nome, max = 3 }) {
    const vs = M.vozes = M.vozes.filter(x => x.fim > t); const iguais = vs.filter(x => x.nome === nome);
    if (iguais.some(x => t - x.t < .028 && t >= x.t)) return false;                // o mesmo som duas vezes no mesmo instante só dobra o volume
    const mata = x => { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .006); try { x.s.stop(t + .05); } catch { /* já parou */ } x.fim = t; };
    if (iguais.length >= max) mata(iguais[0]);
    if (vs.length >= LIMITE) { const fraca = vs.filter(x => x.fim > t).sort((a, b) => a.pri - b.pri || a.t - b.t)[0]; if (!fraca || fraca.pri > pri) return false; mata(fraca); }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = amostra(chave); s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(lado(prende(pan, -.75, .75), pri === 0 ? fundo : acao)); s.start(t);
    vs.push({ s, g, pri, t, nome, fim: t + s.buffer.duration / rate }); return true;
  }
  M.fx = (nome, { t = ctx.currentTime, pan = 0, ganho = 1, sobe = 0, k } = {}) => {
    const x = FX[nome]; if (!x) return false; let q = k ?? (Math.random() * x.n | 0); if (k == null && x.n > 1 && q === ultimaVar.get(nome)) q = (q + 1) % x.n; ultimaVar.set(nome, q);
    const semi = (x.var ? (Math.random() * 2 - 1) * x.var : 0) + (x.tom ? M.tom : 0) + sobe, v = db(x.lufs + 20) * ganho * (x.pri < 2 ? .9 + Math.random() * .2 : 1);
    if (x.abaixa) M.abaixa(t, x.abaixa, Math.min(1.1, x.dur * .8));
    return solta(`f/${nome}/${q % x.n}`, { t, v, rate: Math.pow(2, semi / 12), pan, pri: x.pri, nome, max: x.pri === 0 ? 4 : 3 });
  };
  M.voz = (bicho, gesto, { t = ctx.currentTime, pan = 0, ganho = 1, k = Math.random() * 2 | 0 } = {}) => { const g = GESTOS[gesto]; return !!g && solta(`v/${bicho}.${gesto}/${k}`, { t, v: db(g.lufs + 20) * ganho, rate: Math.pow(2, (Math.random() - .5) * .09), pan, pri: g.pri, nome: 'voz.' + bicho, max: 1 }); };

  // ---------- contínuos ----------
  const lacos = new Map();
  M.laco = (nome, v, pan = 0, rate = 1, t = ctx.currentTime) => {
    let l = lacos.get(nome);
    if (!l) { if (v <= .001) return; const s = ctx.createBufferSource(), g = G(0), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; s.buffer = amostra(`l/${nome}/0`); s.loop = true; s.connect(g); if (p) { g.connect(p); p.connect(lacoG); p.pan.value = pan; } else g.connect(lacoG); s.playbackRate.value = rate; s.start(t, nome.length * .09); lacos.set(nome, l = { s, g, p, v: 0, some: 0 }); }
    if (v <= .001) { if (l.v) { l.v = 0; l.some = t; l.g.gain.setTargetAtTime(0, t, .07); } else if (t - l.some > .8) { l.s.stop(); l.g.disconnect(); l.p?.disconnect(); lacos.delete(nome); } return; }
    if (Math.abs(v - l.v) > .02) { l.v = v; l.g.gain.setTargetAtTime(v * db(LACOS[nome].lufs + 20), t, .08); }
    if (l.p) l.p.pan.setTargetAtTime(prende(pan, -.7, .7), t, .1); if (Math.abs((l.rate ?? 1) - rate) > .01) { l.rate = rate; l.s.playbackRate.setTargetAtTime(rate, t, .12); }
  };
  M.lacosVivos = () => [...lacos.keys()];
  M.calaLacos = t => { for (const n of [...lacos.keys()]) M.laco(n, 0, 0, 1, t); };

  // ---------- música ----------
  // Cada música é uma peça tocando no seu próprio canal; trocar de tema é uma se despedir enquanto a outra entra.
  // As notas são somadas aqui mesmo, em blocos de 0,1 s, e cada bloco vira UMA fonte de áudio: dezenas de notas juntas custam menos de 1% de um núcleo.
  M.peca = (tema, inicio) => {
    const m = abre(tema), canal = G(GANHO[tema], cor), sr = ctx.sampleRate, BL = Math.round(sr / 10), sala = criaSala(sr), seco = new Float32Array(BL), zero = Math.round(inicio * sr);
    const J = { tema, n: 0, passo: 0, t: 0, bpm: m.bpm, viva: true, ev: null, T: 0, blocos: 0, desloca: 0, soando: [], inicios: prova ? [] : null, maximo: 0 };
    const nota = (e, t, sp) => {
      const I = INST[e.i], X = I || PERC[e.i], n = { i0: Math.round(Math.max(0, t) * sr), pos: 0, solta: 1e12, q: 1 }; let b, v = e.v * X.vol;
      if (I) { const z = zona(e.m, I.passo); b = amostra(`n/${e.i}/${z}`); n.r = Math.pow(2, (e.m - z) / 12); n.solta = n.i0 + Math.round(e.d * sp * sr); n.q = Math.exp(-1 / (I.solta * sr)); }
      else { b = amostra(`p/${e.i}/${J.contadas & 1}`); n.r = .985 + .03 * ((J.contadas * 7 % 11) / 11); }
      J.contadas++; n.d = b.getChannelData(0); n.r *= b.sampleRate / sr; const a = (X.pan + 1) * Math.PI / 4; n.l = v * Math.cos(a); n.g = v * Math.sin(a); J.soando.push(n); J.inicios?.push(inicio + n.i0 / sr);
    };
    J.contadas = 0;
    function bloco() {
      const b = ctx.createBuffer(2, BL, sr), L = b.getChannelData(0), R = b.getChannelData(1), ini = J.blocos * BL, fim = ini + BL; let k = 0; J.maximo = Math.max(J.maximo, J.soando.length);
      for (const n of J.soando) {
        if (n.i0 >= fim) { J.soando[k++] = n; continue; }
        const d = n.d, ult = d.length - 1, r = n.r; let p = n.pos, l = n.l, g = n.g, i = Math.max(0, n.i0 - ini); const cheio = Math.min(BL, i + Math.ceil((ult - p) / r)), a = Math.max(i, Math.min(cheio, n.solta - ini));
        for (; i < a; i++) { const j = p | 0, y = d[j] + (d[j + 1] - d[j]) * (p - j); L[i] += y * l; R[i] += y * g; p += r; }
        if (i < cheio) { const q = n.q; for (; i < cheio; i++) { const j = p | 0, y = d[j] + (d[j + 1] - d[j]) * (p - j); L[i] += y * l; R[i] += y * g; p += r; l *= q; g *= q; } }
        n.pos = p; n.l = l; n.g = g; if (p < ult && l + g > 2e-5) J.soando[k++] = n;
      }
      J.soando.length = k; for (let i = 0; i < BL; i++) seco[i] = L[i] + R[i]; sala(seco, L, R, BL, .045);
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(canal); s.start((zero + J.desloca + ini) / sr); J.blocos++;
    }
    // prepara blocos até `ate`; o andamento desliza em direção ao pedido, passo a passo, sem corte
    J.avanca = (ate, tensao, andamento) => {
      if (!J.viva) return; const x = v => typeof v === 'function' ? v(J.t) : v;
      while ((zero + J.desloca + J.blocos * BL) / sr < ate) {
        const alem = (J.blocos + 1) * BL / sr;
        while (J.t < alem) {
          if (J.passo === 0) { J.T = x(tensao); J.ev = Array.from({ length: 16 }, () => []); for (const e of compasso(tema, J.n, J.T)) J.ev[Math.min(15, Math.max(0, Math.floor(e.p)))].push(e); }
          const alvo = m.bpm * x(andamento); J.bpm += (alvo - J.bpm) * .06; const sp = 15 / J.bpm;
          for (const e of J.ev[J.passo]) if (!J.filtro || J.filtro(e)) nota(e, J.t + (e.p - J.passo) * sp, sp);
          J.t += sp; if (++J.passo === 16) { J.passo = 0; J.n++; }
        }
        bloco();
      }
    };
    // a página engasgou e o próximo bloco já passou da hora: continua de onde estava, um pouco adiante
    J.alcanca = c => { const falta = c + .05 - (zero + J.desloca + J.blocos * BL) / sr; if (falta > .05) J.desloca += Math.ceil(falta * sr); };
    J.para = (t, fade = .12) => { if (!J.viva) return; J.viva = false; canal.gain.cancelScheduledValues(t); canal.gain.setTargetAtTime(0, t, fade); if (!prova) setTimeout(() => canal.disconnect(), 1000 * (fade * 8 + .5)); };
    // fecho: a frase para no lugar e o acorde final soa
    J.fecha = t => {
      if (!J.viva) return; J.para(t, .03); const novo = G(GANHO[tema], cor);
      for (const e of fecho(tema)) {
        const I = INST[e.i], z = I && zona(e.m, I.passo), s = ctx.createBufferSource(), g = G(e.v * (I || PERC[e.i]).vol, novo);
        s.buffer = amostra(I ? `n/${e.i}/${z}` : `p/${e.i}/0`); if (I) s.playbackRate.value = Math.pow(2, (e.m - z) / 12); s.connect(g); s.start(t + .05 + e.p * .12);
      }
    };
    return J;
  };
  M.volume = (mus, efe, t = ctx.currentTime) => { musV.gain.setTargetAtTime(mus, t, .05); efeV.gain.setTargetAtTime(efe, t, .03); };
  M.mudo = (v, t = ctx.currentTime) => mestre.gain.setTargetAtTime(v ? 0 : 1, t, .02);
  M.abafa = (v, t = ctx.currentTime) => cor.frequency.setTargetAtTime(v ? 700 : 15000, t, .12);
  M.afina = tema => { M.tom = TONS[tema] ?? 0; };
  return M;
}
export { FX, LACOS, GESTOS, TONS, MUSICAS, INST, PERC };
