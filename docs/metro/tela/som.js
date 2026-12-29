// Som de Metro Quadrado: tudo calculado em WebAudio. Nenhuma gravação, nenhuma melodia existente.
// Uso ao vivo: inicia() depois de um gesto; toca(nome), musica(liga), hora(0..1), tensao('leilao'|'divida'|null), volume({musica,efeitos}), mudo(bool), estado().
// Para medir: criaMotor(ctx) aceita um OfflineAudioContext.
const HZ = m => 440 * Math.pow(2, (m - 69) / 12);
const BPM = 94, SEMI = 60 / BPM / 4, COMPASSO = SEMI * 16;

// ---------- a música ----------
// Vozes do violão (de baixo para cima) e baixo de cada acorde.
const AC = {
  D9: [38, [57, 61, 64, 66]], Em9: [40, [55, 62, 66, 71]], A13: [33, [55, 61, 66, 71]], Fsm7: [42, [57, 61, 64, 69]], B7b9: [35, [57, 60, 63, 69]],
  A7: [33, [55, 61, 64, 69]], G9: [43, [54, 59, 62, 69]], C9: [36, [58, 62, 64, 66]], D6: [38, [54, 59, 64, 69]], D7: [38, [54, 60, 63, 69]],
  Bm9: [35, [57, 61, 62, 66]], Bbd: [34, [55, 61, 64, 70]], Am9: [33, [55, 60, 64, 71]], D13: [38, [54, 60, 64, 71]], Gm6: [43, [55, 58, 64, 70]], Asus: [33, [55, 59, 62, 66]],
};
// Melodia: [semicolcheia, nota, duração]
const PARTES = {
  A: { ac: ['D9', 'D9', 'Em9', 'A13', 'Fsm7', 'B7b9', 'Em9', 'A7'], mel: [[[3, 73, 2], [6, 76, 2], [9, 78, 5]], [[4, 76, 2], [7, 73, 2], [10, 69, 6]], [[3, 71, 2], [6, 74, 2], [9, 78, 3], [13, 76, 3]], [[2, 73, 3], [6, 71, 2], [9, 66, 6]], [[3, 69, 2], [6, 73, 2], [9, 76, 5]], [[2, 75, 3], [6, 72, 2], [9, 71, 5]], [[0, 67, 3], [4, 71, 2], [7, 74, 2], [10, 78, 5]], [[3, 76, 2], [6, 73, 2], [8, 71, 6]]] },
  B: { ac: ['G9', 'C9', 'Fsm7', 'B7b9', 'Em9', 'Asus', 'D6', 'D7'], mel: [[[0, 78, 4], [6, 74, 2], [10, 71, 5]], [[2, 78, 3], [7, 76, 2], [10, 74, 5]], [[0, 73, 4], [6, 69, 2], [10, 76, 5]], [[3, 75, 3], [8, 72, 6]], [[2, 71, 2], [5, 74, 2], [8, 78, 2], [11, 79, 4]], [[2, 78, 3], [7, 76, 2], [10, 71, 5]], [[0, 69, 9]], [[6, 66, 2], [9, 69, 2], [12, 72, 3]]] },
  C: { ac: ['Bm9', 'Bbd', 'Am9', 'D13', 'G9', 'Gm6', 'Fsm7', 'A13'], mel: [[[2, 73, 3], [6, 74, 2], [9, 78, 6]], [[2, 76, 3], [6, 73, 2], [9, 70, 5]], [[2, 71, 3], [6, 72, 2], [9, 76, 6]], [[2, 74, 2], [5, 72, 2], [8, 69, 6]], [[0, 71, 3], [4, 74, 2], [7, 78, 2], [10, 81, 5]], [[2, 79, 3], [6, 76, 2], [9, 74, 5]], [[0, 73, 4], [6, 69, 2], [9, 76, 4]], [[0, 71, 4], [6, 74, 2], [8, 73, 3], [12, 66, 3]]] },
  I: { ac: ['D9', 'Asus', 'D9', 'A13'], mel: [[], [], [], [[8, 66, 2], [11, 69, 2], [14, 71, 2]]] },
};
const FORMA = ['I', 'A', 'A', 'B', 'A', 'I', 'C', 'B', 'A', 'I', 'C', 'A'];
const TENSO = ['Bm9', 'Bm9', 'Gm6', 'B7b9', 'Bm9', 'Bbd', 'Gm6', 'B7b9'];
const LEVADA = [[0, 3, 6, 10, 13], [2, 5, 8, 11, 14]]; // onde o violão toca, compasso ímpar e par
export const COMPASSOS = FORMA.reduce((s, p) => s + PARTES[p].ac.length, 0);
export const DURACAO = COMPASSOS * COMPASSO;
const LINHA = FORMA.flatMap((p, v) => PARTES[p].ac.map((a, i) => ({ a, mel: PARTES[p].mel[i], p, v, i })));
const acaso = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// Cordas, eco e ruído são contas puras: ficam guardados por taxa de amostragem e podem ser feitos antes de haver som.
const TAXA = 44100, prontos = new Map();
const guardado = (k, faz) => { if (!prontos.has(k)) prontos.set(k, faz()); return prontos.get(k); };
const eco = sr => guardado('eco' + sr, () => { const n = Math.floor(sr * 1.5), b = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: sr }); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += .45 * ((Math.random() * 2 - 1) - y); d[i] = y * Math.pow(1 - i / n, 3.2); } } return b; });
const ruido = sr => guardado('ruido' + sr, () => { const b = new AudioBuffer({ length: sr * 2, sampleRate: sr }), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; });
// Corda dedilhada (Karplus-Strong), calculada uma vez por nota e guardada.
const cordaDe = (sr, m, baixo) => guardado('c' + sr + m + (baixo ? 'b' : ''), () => {
  const f = HZ(m), P = sr / f - .5, N = Math.floor(P), fr = P - N, n = Math.floor(sr * (baixo ? 1.5 : 1.9)), b = new AudioBuffer({ length: n, sampleRate: sr }), d = b.getChannelData(0), ex = new Float32Array(N + 2);
  let y = 0; for (let i = 0; i <= N; i++) { y += (baixo ? .16 : .42) * ((acaso(i * 7.3 + m) * 2 - 1) - y); ex[i] = y; }
  const pal = Math.max(1, Math.floor(N * .22)), perda = Math.pow(.001, 1 / (f * (baixo ? 2.6 : 2.2 + (76 - m) * .03)));
  let media = 0; for (let i = 0; i <= N; i++) media += ex[i]; media /= N + 1;
  let ant = 0;
  for (let i = 0; i < n; i++) {
    if (i <= N) d[i] = (ex[i] - media) - (i >= pal ? (ex[i - pal] - media) * .7 : 0);
    else { const a = d[i - N] * (1 - fr) + d[i - N - 1] * fr; const s = a * .74 + ant * .26; ant = a; d[i] = s * perda; }
  }
  let pico = 0; for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(d[i]));
  const sai = Math.floor(sr * .12), ent = Math.floor(sr * .0015);
  for (let i = 0; i < n; i++) d[i] = d[i] / pico * Math.min(1, i / ent) * Math.min(1, (n - 1 - i) / sai);
  return b;
});

export function criaMotor(ctx) {
  const sr = ctx.sampleRate;
  const mestre = ctx.createGain(), lim = ctx.createDynamicsCompressor(), mus = ctx.createGain(), efe = ctx.createGain(), sala = ctx.createConvolver(), salaG = ctx.createGain(), corMus = ctx.createBiquadFilter();
  lim.threshold.value = -9; lim.ratio.value = 12; lim.knee.value = 6; lim.attack.value = .002; lim.release.value = .18;
  corMus.type = 'lowpass'; corMus.frequency.value = 9000;
  mus.connect(corMus).connect(mestre); efe.connect(mestre); mestre.connect(lim).connect(ctx.destination);
  sala.buffer = eco(sr);
  salaG.gain.value = .32; sala.connect(salaG).connect(mestre);
  const envM = ctx.createGain(), envE = ctx.createGain(); envM.gain.value = .3; envE.gain.value = .22; corMus.connect(envM).connect(sala); efe.connect(envE).connect(sala);

  const ruidoB = ruido(sr);

  const corda = (m, baixo) => cordaDe(sr, m, baixo);
  const liga = (no, g, dest, pan) => { let x = no.connect(g); if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; x = x.connect(p); } x.connect(dest); };
  function toqueCorda(t, m, v, { dest = mus, dur = 1.6, baixo, pan = 0, brilho = 3200 } = {}) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = corda(m, baixo);
    f.type = 'lowpass'; f.frequency.value = brilho; g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + dur, .06);
    s.connect(f); liga(f, g, dest, pan); s.start(t); s.stop(t + dur + .5);
  }
  // Tom com envelope exponencial; `ate` faz a nota escorregar.
  function tom(t, f, dur, v, { dest = efe, tipo = 'sine', ate, atq = .004, pan = 0, corte } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atq); g.gain.exponentialRampToValueAtTime(.0004, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .02);
    let no = o; if (corte) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; no = o.connect(q); }
    liga(no, g, dest, pan); o.start(t); o.stop(t + dur + .03);
  }
  function chiado(t, dur, v, { dest = efe, tipo = 'bandpass', f = 2000, ate, q = 1, atq = .002, pan = 0 } = {}) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(); s.buffer = ruidoB; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (ate) b.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atq); g.gain.exponentialRampToValueAtTime(.0004, t + Math.max(dur, atq + .01)); g.gain.linearRampToValueAtTime(0, t + dur + .03);
    s.connect(b); liga(b, g, dest, pan); s.start(t, acaso(t * 13 + f) * 1.8); s.stop(t + dur + .05);
  }
  const sino = (t, m, v, dur = 1.4, o = {}) => { const f = HZ(m); tom(t, f, dur, v, o); tom(t, f * 3.98, dur * .3, v * .22, o); tom(t, f * 9.6, dur * .08, v * .1, o); };
  const madeira = (t, f, v, pan = 0) => { tom(t, f, .07, v, { ate: f * .82, pan }); tom(t, f * 2.7, .03, v * .45, { pan }); chiado(t, .018, v * .8, { f: f * 5, q: .8, pan }); };
  const metal = (t, f, v, pan = 0) => { [1, 2.76, 5.4].forEach((r, i) => tom(t, f * r, .3 / (i + 1), v / (i + 1.3), { pan })); };

  // Um compasso de música. n cresce sem parar; o clima muda no começo do compasso, então nada corta no meio.
  function compasso(n, t, { hora = .3, tensao = null } = {}) {
    const vez = Math.floor(n / COMPASSOS), L = LINHA[n % COMPASSOS], par = n % 2, h = k => acaso(n * 31 + k);
    const noite = hora > .78, dia = hora < .3;
    if (tensao) {
      const [bx, voz] = AC[TENSO[n % 8]], rap = tensao === 'leilao';
      for (let k = 0; k < 16; k += rap ? 2 : 4) toqueCorda(t + k * SEMI, bx + (k % 8 === 6 ? 7 : 0), .34, { baixo: true, dur: .16, brilho: 900 });
      for (const k of rap ? [3, 6, 11, 14] : [4, 12]) voz.slice(1).forEach((m, i) => toqueCorda(t + k * SEMI + i * .006, m, .12, { dur: .1, brilho: 1700, pan: -.25 }));
      for (let k = 0; k < 16; k += rap ? 1 : 2) chiado(t + k * SEMI, .03, k % 4 ? .018 : .04, { dest: mus, tipo: 'highpass', f: 6500, pan: .3 });
      if (n % 2) sino(t + 8 * SEMI, voz[3] + 12, .035, 1.6, { dest: mus, pan: .2 });
      return;
    }
    const [bx, voz] = AC[L.a], cheia = !(L.p === 'I'), calma = noite ? .8 : 1;
    // baixo: um e três, com antecipação
    toqueCorda(t, bx, .4 * calma, { baixo: true, dur: 5 * SEMI, brilho: 760 });
    if (cheia || !dia) { toqueCorda(t + 8 * SEMI, bx + 7 > 47 ? bx - 5 : bx + 7, .34 * calma, { baixo: true, dur: 5 * SEMI, brilho: 700 }); if (h(1) > .55) toqueCorda(t + 14 * SEMI, bx, .24 * calma, { baixo: true, dur: 1.6 * SEMI, brilho: 700 }); }
    // violão
    const lev = noite ? [0, 6, 11] : LEVADA[par];
    lev.forEach((k, q) => { if (q && h(20 + q) < .1) return; const v = (.115 + .035 * h(40 + q)) * calma; voz.forEach((m, i) => toqueCorda(t + k * SEMI + i * (k ? .007 : .017) + h(q) * .006, m, v * (i === 3 ? 1.1 : .9), { dur: ((lev[q + 1] ?? 16) - k) * SEMI * .8, brilho: noite ? 1900 : 2700, pan: -.22 })); });
    // melodia: violão agudo de dia, vibrafone do anoitecer em diante; às vezes descansa para o ouvido respirar
    const canta = cheia ? !(vez % 2 && L.v % 4 === 2) : true;
    if (canta) for (const [k, m, d] of L.mel) {
      const tt = t + k * SEMI + h(k) * .008, alt = vez % 3 === 2 && L.p === 'A' && k > 8 ? m - 12 : m;
      if (hora > .5) sino(tt, alt, .075 * calma, Math.max(.7, d * SEMI * 1.9), { dest: mus, pan: .24, atq: .008 });
      else toqueCorda(tt, alt, .25, { dur: d * SEMI * 1.15, brilho: 4200, pan: .2 });
    }
    // percussão leve: ganzá, aro e tambor grave
    if (cheia || L.i >= 2) for (let k = 0; k < 16; k++) { const f = k % 4 === 0 ? 1 : k % 2 ? .4 : .62; if (!noite || k % 2 === 0) chiado(t + k * SEMI + (k % 2 ? .008 : 0), .045, .03 * f * calma, { dest: mus, tipo: 'bandpass', f: 7200, q: .7, atq: .012, pan: .35 }); }
    if (cheia && !dia) for (const k of par ? [2, 5, 10, 13] : [0, 3, 7, 12]) { tom(t + k * SEMI, 1650, .035, .03 * calma, { dest: mus, pan: -.4 }); chiado(t + k * SEMI, .02, .03 * calma, { dest: mus, f: 2600, pan: -.4 }); }
    if (cheia && !noite) { tom(t + 4 * SEMI, 78, .2, .1, { dest: mus, ate: 58 }); tom(t + 12 * SEMI, 70, .28, .16, { dest: mus, ate: 50 }); }
  }

  const FX = {
    toque: t => madeira(t, 900, .09),
    papel: t => { chiado(t, .13, .11, { f: 2600, ate: 5200, q: .6, atq: .03 }); chiado(t + .06, .09, .06, { f: 6000, q: .8, atq: .02 }); },
    dados: t => { chiado(t, .3, .05, { f: 1500, q: .7, atq: .08 }); [.34, .4, .5, .57, .66, .71, .8, .86, .91, .95].forEach((d, i) => madeira(t + d + acaso(t + i) * .02, 420 + acaso(i + t * 3) * 380, .42 * Math.pow(.84, i), (acaso(i * 5) - .5) * .7)); tom(t + .34, 120, .14, .3, { ate: 80 }); },
    dupla: t => [74, 78, 81].forEach((m, i) => sino(t + i * .07, m, .15, .7)),
    passo: (t, o) => { madeira(t, 560 + (o.k || 0) % 4 * 45, .28); tom(t, 150, .05, .14, { ate: 100 }); },
    moedas: t => [0, .07, .12, .2].forEach((d, i) => metal(t + d, [2300, 2750, 2480, 3100][i], .11 - i * .012, (i - 1.5) * .2)),
    notas: t => { [0, .075, .15, .22].forEach((d, i) => chiado(t + d, .06, .2, { f: 3000 + i * 350, q: .7, atq: .012 })); metal(t + .32, 2600, .08); },
    carimbo: t => { tom(t, 130, .16, .62, { ate: 58 }); chiado(t, .05, .4, { tipo: 'lowpass', f: 1300 }); madeira(t + .13, 330, .1); },
    martelo: t => [0, .2].forEach((d, i) => { madeira(t + d, 520, .5 - i * .08); tom(t + d, 170, .13, .36, { ate: 105 }); }),
    arremate: t => { [0, .2, .46].forEach(d => { madeira(t + d, 500, .48); tom(t + d, 160, .13, .34, { ate: 98 }); }); [69, 74, 78, 81].forEach((m, i) => sino(t + .62 + i * .07, m, .13, .9)); },
    lance: t => { sino(t, 81, .13, .35); sino(t + .08, 86, .13, .5); },
    vez: t => { sino(t, 74, .17, .9); sino(t + .14, 81, .16, 1.1); },
    rodada: t => { [62, 69, 74].forEach((m, i) => sino(t + i * .13, m, .13, 1.5)); },
    obra: t => { [0, .13, .26].forEach((d, i) => { metal(t + d, 880 + i * 60, .16); madeira(t + d, 360, .28); }); chiado(t + .38, .16, .1, { f: 900, ate: 2200, q: 1.2, atq: .05 }); sino(t + .5, 78, .12, .7); },
    marco: t => { FX.obra(t); [62, 66, 69, 74, 78, 81].forEach((m, i) => { sino(t + .6 + i * .085, m, .14, 1.8); tom(t + .6 + i * .085, HZ(m - 12), .9, .06, { tipo: 'triangle' }); }); },
    demole: t => { tom(t, 110, .45, .4, { ate: 42 }); chiado(t, .55, .3, { tipo: 'lowpass', f: 1900, ate: 260 }); [.12, .2, .33].forEach((d, i) => madeira(t + d, 300 - i * 40, .2)); },
    jornal: t => { [0, .085, .17].forEach((d, i) => chiado(t + d, .1, .17, { f: 1700 + i * 500, q: .6, atq: .02 })); chiado(t + .3, .05, .28, { tipo: 'lowpass', f: 2200 }); tom(t + .3, 190, .09, .2, { ate: 120 }); sino(t + .42, 86, .07, .5); },
    buzinas: t => [[0, 392, 494, .22, -.5], [.3, 349, 440, .13, .4], [.48, 349, 440, .3, .4], [.62, 466, 587, .2, -.1]].forEach(([d, a, b, l, p]) => [a, b].forEach(f => { const o = ctx.createOscillator(), g = ctx.createGain(), q = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; q.type = 'bandpass'; q.frequency.value = 1100; q.Q.value = .7; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.17, t + d + .015); g.gain.setValueAtTime(.17, t + d + l - .03); g.gain.linearRampToValueAtTime(0, t + d + l); o.connect(q); liga(q, g, efe, p); o.start(t + d); o.stop(t + d + l + .02); })),
    solto: t => [67, 71, 74].forEach((m, i) => sino(t + i * .08, m, .14, .7)),
    helicoptero: t => { for (let k = 0; k < 24; k++) { const d = k * .072, v = Math.sin(Math.PI * (k + .5) / 24), p = -.7 + k / 24 * 1.4; chiado(t + d, .055, .34 * v, { tipo: 'lowpass', f: 520 + 500 * v, atq: .012, pan: p }); tom(t + d, 74, .06, .3 * v, { ate: 52, pan: p }); } chiado(t, 1.75, .045, { f: 2600, q: 2, atq: .7 }); },
    fogos: t => [[0, .55, -.45], [.38, .5, .4], [.75, .6, 0]].forEach(([d, l, p], i) => { tom(t + d, 500, .28, .06, { ate: 1500, pan: p }); const e = t + d + .29; tom(e, 105, .3, .36, { ate: 44, pan: p }); chiado(e, l, .26, { tipo: 'lowpass', f: 4200, ate: 420, pan: p }); for (let k = 0; k < 9; k++) chiado(e + .1 + acaso(i * 9 + k) * .45, .02, .1, { tipo: 'highpass', f: 5200, pan: p + (acaso(k + i) - .5) * .5 }); }),
    troca: t => { FX.papel(t); madeira(t + .16, 300, .3); [69, 73, 76, 81].forEach((m, i) => sino(t + .22 + i * .06, m, .11, .7)); },
    nao: t => { tom(t, 220, .13, .22, { tipo: 'triangle', ate: 196 }); tom(t + .13, 175, .2, .22, { tipo: 'triangle', ate: 147 }); },
    divida: t => { [62, 61, 58].forEach((m, i) => { tom(t + i * .2, HZ(m), .5, .17, { tipo: 'triangle' }); tom(t + i * .2, HZ(m - 12), .5, .16); }); },
    falencia: t => { [66, 62, 59, 55, 50].forEach((m, i) => { toqueCorda(t + i * .23, m, .42, { dest: efe, dur: .9, brilho: 2200 }); tom(t + i * .23, HZ(m - 12), .6, .12, { tipo: 'triangle' }); }); FX.demole(t + 1.2); },
    vitoria: t => { [[0, [62, 66, 69]], [.2, [62, 66, 69]], [.4, [64, 67, 73]], [.75, [66, 69, 74]], [1.15, [69, 74, 78, 81]]].forEach(([d, v], i) => { v.forEach((m, k) => { toqueCorda(t + d + k * .012, m, .24, { dest: efe, dur: i === 4 ? 1.5 : .3, brilho: 4200 }); sino(t + d, m + 12, .05, i === 4 ? 2 : .5); }); tom(t + d, HZ(38 + (i === 2 ? 7 : 0)), .3, .22, { ate: HZ(38) * .98 }); }); FX.fogos(t + 1.3); },
  };
  return { ctx, mestre, mus, efe, corMus, compasso, toca: (nome, t = ctx.currentTime, o = {}) => { const f = FX[nome]; if (f) f(t + .005, o); return !!f; }, nomes: Object.keys(FX) };
}

// ---------- ao vivo ----------
const le = () => { try { return JSON.parse(localStorage.getItem('metroquadrado.som')) || {}; } catch { return {}; } };
const cfg = { musica: .5, efeitos: .7, mudo: false, ...le() };
let m = null, tocado = false, preparando = null, querMusica = false, clima = { hora: .3, tensao: null }, n = 0, prox = 0, relogio = null;
const guarda = () => { try { localStorage.setItem('metroquadrado.som', JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
const curva = v => v * v * 1.5;
function ajusta() {
  if (!m) return; const t = m.ctx.currentTime;
  m.mus.gain.setTargetAtTime(curva(cfg.musica), t, .08); m.efe.gain.setTargetAtTime(curva(cfg.efeitos), t, .03); m.mestre.gain.setTargetAtTime(cfg.mudo ? 0 : 1, t, .03);
  m.corMus.frequency.setTargetAtTime(clima.hora > .78 ? 5200 : 9000, t, 1);
}
function agenda() {
  if (!m || !tocado || !querMusica || m.ctx.state !== 'running') return;
  const t = m.ctx.currentTime; if (prox < t) prox = t + .12;
  while (prox < t + .6) { m.compasso(n, prox, clima); n++; prox += COMPASSO; }
}
function monta() {
  if (m) return true;
  const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return false;
  m = criaMotor(new C({ latencyHint: 'interactive', sampleRate: TAXA })); m.mus.gain.value = 0; ajusta();
  relogio = setInterval(agenda, 120);
  document.addEventListener('visibilitychange', () => { if (document.hidden) m?.ctx.suspend(); else if (tocado) m?.ctx.resume(); });
  m.ctx.onstatechange = agenda; if (!tocado) m.ctx.suspend();
  return true;
}
// Só depois de um gesto da pessoa.
export function inicia() {
  tocado = true;
  if (monta() && m.ctx.state === 'suspended' && !document.hidden) m.ctx.resume();
}
// Faz as contas pesadas aos pedaços, enquanto a pessoa olha o menu. Não emite som: o contexto nasce parado.
export function prepara() {
  return preparando ||= (async () => {
    const notas = new Map(), nota = (n, b) => notas.set(n + (b ? 'b' : ''), [n, b]);
    for (const [bx, voz] of Object.values(AC)) { [bx, bx + 7, bx - 5].forEach(x => nota(x, true)); voz.forEach(x => nota(x)); }
    for (const q of Object.values(PARTES)) for (const c of q.mel) for (const [, x] of c) nota(x);
    const fila = [() => ruido(TAXA), () => eco(TAXA), ...[...notas.values()].map(([n, b]) => () => cordaDe(TAXA, n, b)), monta];
    while (fila.length) { const t0 = performance.now(); do fila.shift()(); while (fila.length && performance.now() - t0 < 5); await new Promise(r => setTimeout(r, 16)); }
  })().catch(e => console.warn('som.prepara', e));
}
export function toca(nome, o = {}) { if (m && tocado && !cfg.mudo && m.ctx.state === 'running') m.toca(nome, m.ctx.currentTime, o); }
export function musica(liga) { querMusica = !!liga; }
export function hora(x) { clima = { ...clima, hora: x }; ajusta(); }
export function tensao(x) { clima = { ...clima, tensao: x || null }; }
export function volume(v) { for (const k of ['musica', 'efeitos']) if (v[k] != null) cfg[k] = Math.min(1, Math.max(0, v[k])); guarda(); ajusta(); }
export function mudo(v) { cfg.mudo = !!v; guarda(); ajusta(); }
export function estado() { return { ...cfg, ativo: m?.ctx.state === 'running', compasso: n, clima: { ...clima } }; }
export function para() { clearInterval(relogio); m?.ctx.close(); m = null; }
