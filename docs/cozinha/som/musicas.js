// As dez músicas, escritas nota a nota para este jogo. Só dados e contas: nada de áudio aqui, para a prova poder ler cada nota.
// Compasso = 16 semicolcheias. Melodia: 'nota.duração' em ordem ('-' é pausa); cada compasso soma 16.
// O motivo da Colher (1, 7, 5, 6, 3 da escala, em 3+3+2+3+5) abre o menu e aparece em cada parada com outra roupa.
import { acaso } from './sintese.js';
const LETRA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pcDe = s => (LETRA[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;
export const nota = s => { const m = /^([A-G][#b]?)(\d)$/.exec(s); return pcDe(m[1]) + 12 * (+m[2] + 1); };
const TIPOS = { '': [0, 4, 7], 6: [0, 4, 7, 9], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m: [0, 3, 7], m7: [0, 3, 7, 10], m6: [0, 3, 7, 9], m7b5: [0, 3, 6, 10], dim: [0, 3, 6, 9] };
export const acorde = s => { const m = /^([A-G][#b]?)(.*)$/.exec(s), r = pcDe(m[1]), t = TIPOS[m[2]]; if (!t) throw Error('acorde ' + s); return { s, r, t, pcs: t.map(x => (r + x) % 12), dom: m[2] === '7' }; };
const ESC = { maior: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10], dorico: [0, 2, 3, 5, 7, 9, 10] }, escala = ([r, e]) => ESC[e].map(x => (pcDe(r) + x) % 12);
const S = (tom, ac, mel) => ({ tom: escala(tom), ac: ac.split('|').map(b => b.trim().split(/\s+/).map(acorde)), mel: mel.map(b => { let p = 0; return b.trim() ? b.trim().split(/\s+/).flatMap(x => { const [n, d] = x.split('.'), q = p; p += +d; return n === '-' ? [] : [{ p: q, m: nota(n), d: +d }]; }) : []; }), somas: mel.map(b => b.trim() ? b.trim().split(/\s+/).reduce((s, x) => s + +x.split('.')[1], 0) : 16) });

export const MUSICAS = {
  // ---------------- FEIRA: choro com jeito de samba ----------------
  feira: {
    nome: 'Choro da Ladeira', bpm: 102, par: ['flauta', 'cavaco'],
    partes: {
      I: S(['G', 'maior'], 'G6 | Am7 D7 | G6 | Am7 D7', ['', '', 'G5.3 F#5.3 D5.2 E5.3 B4.5', '-.8 D5.1 F#5.1 A5.1 C6.2 A5.1 F#5.2']),
      A: S(['G', 'maior'], 'G6 | E7 | Am7 | D7 | G6 G7 | C6 Cm6 | G6 E7 | Am7 D7', ['-.1 D5.1 E5.1 G5.1 B5.2 A5.1 G5.3 E5.2 D5.1 B4.3', '-.1 B4.1 D5.1 E5.1 G#5.2 F#5.1 E5.3 D5.2 B4.1 G#4.3', '-.1 C5.1 E5.1 A5.1 C6.2 B5.1 A5.3 G5.2 E5.1 C5.3', 'D5.1 F#5.1 A5.1 C6.1 B5.2 A5.1 F#5.3 E5.1 D5.1 C5.1 A4.3', 'B4.2 D5.1 G5.3 B5.2 D6.3 B5.1 F5.2 D5.2', 'E5.1 G5.1 C6.2 A5.1 G5.3 Eb5.1 G5.1 C6.2 A5.1 G5.3', 'D6.2 B5.1 G5.2 E5.1 D5.2 G#5.2 B5.1 E5.2 D5.1 B4.2', 'C5.1 E5.1 A5.1 G5.2 E5.1 F#5.2 A5.1 C6.1 B5.1 A5.1 F#5.1 D5.3']),
      Z: S(['G', 'maior'], 'G6 | E7 | Am7 | D7 | G6 G7 | C6 Cm6 | G6 E7 | D7 G6', ['B5.1 G5.1 E5.1 D5.3 G5.2 B5.1 D6.1 B5.1 G5.2 E5.1 D5.2', 'B5.1 G#5.1 E5.1 D5.3 E5.2 G#5.1 B5.1 D6.1 B5.2 G#5.1 E5.2', 'C6.1 A5.1 E5.1 C5.3 E5.2 A5.1 C6.1 E6.1 C6.2 A5.1 G5.2', 'F#5.1 A5.1 C6.1 D6.3 C6.2 A5.1 F#5.1 E5.1 D5.2 C5.1 A4.2', 'B4.1 D5.1 G5.1 B5.2 G5.1 D5.2 F5.1 A5.1 B5.1 D6.2 B5.1 G5.2', 'E5.3 G5.3 A5.2 Eb5.3 G5.3 A5.2', 'B5.2 A5.1 G5.2 E5.1 D5.2 E5.1 G#5.1 B5.1 D6.2 B5.1 G#5.2', 'C5.1 E5.1 A5.1 F#5.2 E5.1 D5.2 G5.6 -.2']),
      B: S(['E', 'menor'], 'Em7 | B7 | B7 | Em7 | E7 | Am7 | Em7 C7 | F#m7b5 B7', ['B5.3 G5.3 E5.4 F#5.2 G5.2 A5.2', 'A5.3 F#5.3 D#5.4 B4.2 C#5.2 D#5.2', 'F#5.3 A5.3 B5.2 C6.3 B5.3 A5.2', 'B5.3 G5.1 F#5.1 E5.7 -.4', 'E5.3 G#5.3 B5.2 D6.3 C6.3 B5.2', 'C6.3 B5.1 A5.4 -.2 E5.2 A5.2 C6.2', 'B5.3 G5.3 E5.2 Bb5.3 G5.3 E5.2', 'A5.2 C6.2 A5.2 F#5.2 D#5.2 F#5.1 A5.2 B5.3']),
      C: S(['C', 'maior'], 'C6 | C6 A7 | Dm7 | Dm7 G7 | Gm7 C7 | F6 | F#dim C6 | Am7 D7', ['G4.1 C5.1 E5.1 G5.1 E5.1 C5.1 A4.2 C5.1 E5.1 A5.2 G5.2 E5.2', 'G5.1 A5.1 G5.1 E5.3 C5.2 C#5.1 E5.1 G5.1 A5.2 G5.1 E5.2', 'F5.1 E5.1 D5.1 A4.3 D5.2 F5.1 A5.1 C6.2 A5.2 F5.2', 'A5.1 G5.1 F5.1 D5.3 C5.2 B4.1 D5.1 F5.1 A5.2 G5.1 D5.2', 'Bb4.1 D5.1 G5.1 F5.3 D5.2 E5.1 G5.1 Bb5.1 A5.2 G5.1 E5.2', 'A5.2 F5.1 C5.2 D5.1 F5.2 A5.1 C6.1 A5.1 G5.2 F5.3', 'C5.1 Eb5.1 F#5.1 A5.2 F#5.1 Eb5.2 E5.1 G5.1 C6.1 A5.2 G5.1 E5.2', 'C5.1 E5.1 A5.1 G5.2 E5.1 C5.2 D5.1 F#5.1 A5.1 C6.2 A5.1 F#5.2']),
    },
    forma: [{ s: 'I', sol: 'cavaco' }, { s: 'A', sol: 'flauta' }, { s: 'Z', sol: 'flauta' }, { s: 'B', sol: 'flauta', contra: 1 }, { s: 'A', sol: 'cavaco', orn: 1 }, { s: 'C', sol: 'cavaco' }, { s: 'B', sol: 'cavaco', dobra: 'flauta' }, { s: 'Z', sol: 'flauta', orn: 1, contra: 1 }],
    base: { i: 'cavaco', pat: ['X.xx.Xx.x.X.xx.x', 'X.x.xX.x.xX.x.xx'], faixa: 62, v: .75, d: 1.3 }, baixo: { pat: ['1..5..3.1..5..a.', '1..3..5.1.5.3.a.'], v: .9 }, contra: { i: 'violao', faixa: 52, v: 1.1 },
    perc: [{ k: { g: 'pd_g', p: 'pd_p', t: 'pd_t' }, pat: ['gpptGpptgpptGppt', 'gpptGptpgpptGtpt'], v: .9 }, { k: { x: 'ganza' }, pat: ['xxXxxxXxxxXxxxXx'], de: .2, v: 1 }, { k: { x: 'tamborim' }, pat: ['x.x.x.xx.x.x.xx.', '.x.xx.x.x.x.xx.x'], de: .4, v: .9 }, { k: { a: 'surdo2', b: 'surdo1' }, pat: ['a...B...a...B..a'], de: .6, v: .7 }],
    vira: 'gptgtptgGtgtGtTT',
  },
  // ---------------- RIO: carimbó com guitarrada ----------------
  rio: {
    nome: 'Guitarrada da Maré', bpm: 112, par: ['guitarra', 'flauta'],
    partes: {
      I: S(['A', 'menor'], 'Am | E7 | Am F6 | E7', ['', '', 'A5.3 G5.3 E5.2 F5.3 C5.5', '-.8 B4.1 D5.1 E5.1 G#5.5']),
      A: S(['A', 'menor'], 'Am | Am | Dm | Am | E7 | E7 | Am | E7 Am', ['E5.2 E5.1 C5.2 A4.1 C5.2 E5.2 F5.1 E5.2 D5.1 C5.2', 'B4.2 C5.1 D5.2 C5.1 A4.2 E4.2 A4.1 C5.5', 'F5.2 F5.1 D5.2 A4.1 D5.2 F5.2 G5.1 F5.2 E5.1 D5.2', 'C5.2 D5.1 E5.2 D5.1 C5.2 A4.2 C5.1 E5.5', 'G#4.2 B4.1 D5.2 B4.1 G#4.2 E4.2 G#4.1 B4.2 D5.1 F5.2', 'E5.2 D5.1 B4.2 D5.1 E5.2 F5.2 E5.1 D5.2 C5.1 B4.2', 'A4.1 C5.1 E5.1 A5.3 G5.2 E5.2 D5.1 C5.2 D5.1 E5.2', 'D5.1 B4.1 G#4.1 B4.2 D5.1 B4.2 A4.5 -.3']),
      Z: S(['A', 'menor'], 'Am | Am | Dm | Am | E7 | E7 | Am | E7 Am', ['A5.1 A5.1 G5.1 E5.2 C5.1 E5.2 A5.1 A5.1 B5.1 A5.2 G5.1 E5.2', 'C5.1 C5.1 D5.1 E5.5 A4.1 C5.1 E5.1 A5.5', 'A5.1 A5.1 G5.1 F5.2 D5.1 F5.2 D5.1 F5.1 A5.1 F5.2 E5.1 D5.2', 'E5.1 E5.1 D5.1 C5.5 A4.1 B4.1 C5.1 E5.5', 'E5.1 E5.1 F5.1 E5.2 D5.1 B4.2 G#4.1 B4.1 D5.1 E5.2 D5.1 B4.2', 'D5.1 D5.1 E5.1 D5.2 B4.1 G#4.2 B4.1 D5.1 F5.1 E5.5', 'E5.1 A5.1 C6.1 B5.2 A5.1 E5.2 C5.1 E5.1 A5.1 G5.2 E5.1 C5.2', 'B4.1 D5.1 G#5.1 F5.2 E5.1 D5.2 A4.3 C5.2 A4.3']),
      B: S(['C', 'maior'], 'C | G7 | G7 | C | C C7 | F6 | C G7 | C E7', ['G4.1 C5.1 E5.1 G5.2 E5.1 G5.2 A5.3 G5.5', 'F5.1 D5.1 B4.1 D5.2 F5.1 G5.2 F5.3 D5.5', 'G4.1 B4.1 D5.1 F5.2 D5.1 F5.2 A5.3 G5.5', 'E5.1 C5.1 G4.1 C5.2 E5.1 G5.2 E5.3 C5.5', 'E5.2 G5.1 E5.2 C5.1 E5.2 G5.2 Bb5.1 G5.2 E5.1 C5.2', 'A5.2 F5.1 C5.2 F5.1 A5.2 C6.3 A5.3 F5.2', 'G5.2 E5.1 C5.2 E5.1 G5.2 F5.2 D5.1 B4.2 D5.1 F5.2', 'E5.2 D5.1 C5.5 B4.1 D5.1 E5.1 G#5.5']),
      C: S(['A', 'maior'], 'A | A F#m7 | Bm7 | E7 | A A7 | D6 Dm6 | A F#7 | Bm7 E7', ['C#5.1 C#5.1 E5.1 C#5.2 A4.1 C#5.2 E5.1 E5.1 A5.1 E5.2 C#5.1 E5.2', 'B4.1 C#5.1 E5.1 A5.3 E5.2 F#5.1 E5.1 C#5.1 A4.5', 'D5.1 D5.1 F#5.1 D5.2 B4.1 D5.2 F#5.1 F#5.1 A5.1 F#5.2 D5.1 F#5.2', 'C#5.1 D5.1 E5.1 G#5.3 E5.2 D5.1 B4.1 G#4.1 B4.5', 'E5.1 A5.1 C#6.1 A5.2 E5.1 C#5.2 G5.1 E5.1 C#5.1 E5.2 G5.1 A5.2', 'F#5.1 A5.1 D6.1 B5.2 A5.1 F#5.2 F5.1 A5.1 D6.1 B5.2 A5.1 F5.2', 'E5.2 C#5.1 A4.2 C#5.1 E5.2 A#4.1 C#5.1 E5.1 F#5.5', 'D5.1 F#5.1 A5.1 F#5.2 D5.1 B4.2 G#4.1 B4.1 D5.1 E5.5']),
    },
    forma: [{ s: 'I', sol: 'guitarra' }, { s: 'A', sol: 'guitarra' }, { s: 'Z', sol: 'guitarra' }, { s: 'B', sol: 'flauta', contra: 1 }, { s: 'C', sol: 'guitarra', dobra: 'guitarra' }, { s: 'A', sol: 'guitarra', dobra: 'guitarra' }, { s: 'B', sol: 'guitarra', orn: 1 }, { s: 'C', sol: 'flauta', contra: 1 }, { s: 'Z', sol: 'guitarra', orn: 1, dobra: 'flauta' }],
    base: { i: 'banjo', pat: ['..X.x.X...X.x.X.', '..X.x.Xx..X.xxX.'], faixa: 60, v: .9, d: 1.2 }, baixo: { pat: ['1..1..5.1..5..3.', '1..1..5.3..5..a.'], v: .9 }, contra: { i: 'trombone', faixa: 53, v: .75 },
    perc: [{ k: { g: 'cur_g', t: 'cur_t' }, pat: ['G..g.tt.G..g.tt.', 'G.tg.tt.G..gt.tt'], v: .85 }, { k: { x: 'maraca' }, pat: ['XxxxXxxxXxxxXxxx'], v: .9 }, { k: { a: 'agogo_a', b: 'agogo_b' }, pat: ['a.a.b..a.a.b.b..'], de: .3, v: .7 }, { k: { x: 'caixa', c: 'caixaf' }, pat: ['ccxcccxcccxccxcx'], de: .5, v: .8 }, { k: { g: 'cur_g', t: 'cur_t' }, pat: ['..t.t..t..t.t.gt'], de: .7, v: .7 }],
    vira: 'GttGttgtGtgtGGTT',
  },
  // ---------------- ARRAIAL: baião de sanfona ----------------
  arraial: {
    nome: 'Baião da Fogueira', bpm: 108, par: ['sanfona', 'pifano'],
    partes: {
      I: S(['D', 'mixo'], 'D7 | D7 | D7 | C D7', ['', '', 'D6.3 C6.3 A5.2 B5.3 F#5.5', 'G5.1 E5.1 C5.1 E5.2 G5.1 E5.2 D5.6 -.2']),
      A: S(['D', 'mixo'], 'D7 | D7 | C6 | D7 | G7 | D7 | Am7 G | C D7', ['A4.1 D5.1 F#5.1 A5.2 F#5.1 A5.2 C6.2 A5.1 G5.2 F#5.1 E5.2', 'F#5.1 E5.1 D5.1 A4.3 C5.2 D5.6 -.2', 'G4.1 C5.1 E5.1 G5.2 E5.1 G5.2 A5.2 G5.1 E5.2 D5.1 C5.2', 'E5.1 F#5.1 E5.1 D5.3 A4.2 D5.6 -.2', 'B4.1 D5.1 G5.1 B5.2 G5.1 B5.2 D6.2 B5.1 A5.2 G5.1 F5.2', 'F#5.1 A5.1 C6.1 A5.3 F#5.2 E5.1 F#5.1 E5.1 D5.5', 'E5.1 G5.1 C6.1 B5.2 A5.1 G5.2 B5.1 A5.1 G5.1 D5.2 B4.1 D5.2', 'C5.1 E5.1 G5.1 E5.2 G5.1 E5.2 D5.6 -.2']),
      B: S(['D', 'maior'], 'Bm7 | F#m7 | G6 | D6 | Em7 | A7 | D6 Bm7 | Em7 A7', ['B4.2 D5.2 F#5.3 E5.1 D5.4 -.2 F#5.2', 'A5.3 F#5.3 E5.2 C#5.6 -.2', 'B4.2 D5.2 G5.3 F#5.1 E5.4 -.2 G5.2', 'F#5.3 E5.3 D5.2 A4.6 -.2', 'G5.3 F#5.1 E5.2 B4.2 E5.3 F#5.1 G5.4', 'A5.3 G5.1 E5.2 C#5.2 E5.3 F#5.1 G5.4', 'F#5.3 A5.3 D6.2 B5.3 A5.3 F#5.2', 'G5.2 E5.1 B4.2 E5.1 G5.2 A5.1 G5.1 E5.1 C#5.5']),
      C: S(['D', 'mixo'], 'D7 | E7 | G | D | D7 | E7 | Gm6 D | A7 D', ['D6.1 C6.1 A5.1 F#5.2 A5.1 D5.2 F#5.1 A5.1 C6.1 A5.5', 'D6.1 B5.1 G#5.1 E5.2 G#5.1 D5.2 E5.1 G#5.1 B5.1 G#5.5', 'B5.1 G5.1 D5.1 B4.2 D5.1 G5.2 B5.1 A5.1 G5.1 D5.5', 'A5.1 F#5.1 D5.1 A4.2 D5.1 F#5.2 E5.1 F#5.1 E5.1 D5.5', 'D6.2 D6.1 C6.2 A5.1 C6.2 A5.2 G5.1 F#5.2 G5.1 A5.2', 'B5.2 B5.1 G#5.2 E5.1 G#5.2 B5.2 A5.1 G#5.2 F#5.1 E5.2', 'Bb5.1 G5.1 E5.1 D5.2 E5.1 G5.2 F#5.1 A5.1 F#5.1 D5.5', 'E5.1 G5.1 C#5.1 E5.2 G5.1 E5.2 D5.6 -.2']),
    },
    forma: [{ s: 'I', sol: 'sanfona' }, { s: 'A', sol: 'sanfona' }, { s: 'B', sol: 'sanfona', contra: 1 }, { s: 'C', sol: 'pifano', dobra: 'pifano' }, { s: 'A', sol: 'sanfona', orn: 1, dobra: 'sanfona' }, { s: 'B', sol: 'pifano', contra: 1 }, { s: 'C', sol: 'sanfona', dobra: 'pifano' }],
    base: { i: 'sanfona', pat: ['..x...x...x..xx.', '..x..xx...x...x.'], faixa: 57, v: .28, d: 1.1 }, base2: { i: 'violao', pat: ['x..x..x.x..x..x.'], faixa: 52, v: .75, d: 1.6 }, baixo: { pat: ['1..1..5.1..1..5.', '1..1..3.5..1..a.'], v: .85 }, contra: { i: 'violao', faixa: 50, v: 1 },
    perc: [{ k: { g: 'zab_g', b: 'zab_b' }, pat: ['G..g..b.G..g..b.', 'G..g..b.G..gb.b.'], v: .95 }, { k: { a: 'tri_a', f: 'tri_f' }, pat: ['ffAfffAfffAfffAf'], v: .9 }, { k: { x: 'ganza' }, pat: ['xxXxxxXxxxXxxxXx'], de: .3, v: .9 }, { k: { a: 'agogo_a', b: 'agogo_b' }, pat: ['a..a..b.a..a..b.'], de: .5, v: .7 }, { k: { g: 'pd_g', p: 'pd_p', t: 'pd_t' }, pat: ['pptpgptppptpgptt'], de: .7, v: .8 }],
    vira: 'G.bbG.bbGbbbGbBB',
  },
  // ---------------- TREM: viola caipira no compasso do trilho ----------------
  trem: {
    nome: 'Ponteio da Serra', bpm: 116, par: ['viola', 'sanfona'],
    partes: {
      I: S(['E', 'maior'], 'E | E | E | B7', ['', '', 'E5.3 D#5.3 B4.2 C#5.3 G#4.5', 'B4.1 D#5.1 F#5.1 A5.3 F#5.2 D#5.2 F#5.2 B4.4']),
      A: S(['E', 'maior'], 'E | E E7 | A | E | F#m7 | B7 | A B7 | B7 E', ['G#5.3 F#5.1 E5.2 B4.2 E5.2 F#5.2 G#5.4', 'B5.3 A5.1 G#5.2 E5.2 D5.2 E5.2 G#5.4', 'C#6.3 B5.1 A5.2 E5.2 C#5.2 E5.2 A5.4', 'G#5.3 F#5.1 G#5.2 B5.2 E5.6 -.2', 'A5.3 G#5.1 F#5.2 C#5.2 F#5.2 G#5.2 A5.4', 'F#5.3 E5.1 D#5.2 B4.2 D#5.2 F#5.2 A5.4', 'C#6.2 A5.2 E5.2 A5.2 B5.2 A5.2 F#5.2 D#5.2', 'A5.2 F#5.2 D#5.2 F#5.2 E5.6 -.2']),
      B: S(['C#', 'menor'], 'C#m7 | G#m7 | A | E | F#m7 | C#m7 | A F#7 | B7', ['E5.2 G#5.2 C#6.4 B5.2 G#5.2 E5.4', 'D#5.2 F#5.2 B5.4 G#5.2 F#5.2 D#5.4', 'C#5.2 E5.2 A5.4 B5.2 A5.2 E5.4', 'B4.2 E5.2 G#5.4 F#5.2 E5.2 B4.4', 'A5.1 A5.1 A5.2 G#5.2 F#5.2 C#5.4 F#5.4', 'G#5.1 G#5.1 G#5.2 F#5.2 E5.2 B4.4 E5.4', 'C#6.3 A5.3 E5.2 E5.2 F#5.2 A#5.4', 'B5.4 A5.2 F#5.2 D#5.2 C#5.2 B4.4']),
      C: S(['E', 'mixo'], 'E | D | A | E | E | D | A Am6 | E B7', ['E5.1 B4.1 E5.1 G#5.1 B5.2 G#5.1 E5.1 F#5.1 E5.1 F#5.1 G#5.1 E5.4', 'D5.1 A4.1 D5.1 F#5.1 A5.2 F#5.1 D5.1 E5.1 D5.1 E5.1 F#5.1 D5.4', 'C#5.1 A4.1 C#5.1 E5.1 A5.2 E5.1 C#5.1 B4.1 C#5.1 D5.1 E5.1 C#5.4', 'B4.1 G#4.1 B4.1 E5.1 G#5.2 E5.1 B4.1 C#5.1 B4.1 C#5.1 E5.1 B4.4', 'B5.1 G#5.1 E5.1 G#5.1 B5.2 C#6.2 B5.2 G#5.2 E5.4', 'A5.1 F#5.1 D5.1 F#5.1 A5.2 B5.2 A5.2 F#5.2 D5.4', 'C#6.1 A5.1 E5.1 A5.1 C#6.2 A5.2 C6.2 A5.2 F#5.2 E5.2', 'E5.2 G#5.2 B5.2 G#5.2 F#5.2 D#5.2 B4.4']),
    },
    forma: [{ s: 'I', sol: 'viola' }, { s: 'A', sol: 'viola', dobra: 'viola' }, { s: 'C', sol: 'viola' }, { s: 'B', sol: 'viola', dobra: 'viola', contra: 1 }, { s: 'A', sol: 'sanfona', contra: 1 }, { s: 'C', sol: 'flauta', dobra: 'viola' }, { s: 'B', sol: 'sanfona', dobra: 'viola' }, { s: 'A', sol: 'viola', dobra: 'viola', orn: 1 }],
    base: { i: 'violao', pat: ['X.xxX.xxX.xxX.xx', 'X.xxX.xxX.xxXxxx'], faixa: 52, v: .62, d: 1.4 }, baixo: { pat: ['1...5...1...5...', '1...5...3...a...'], v: .85 }, contra: { i: 'flauta', faixa: 64, v: .5 },
    perc: [{ k: { x: 'tchuc', c: 'tchac' }, pat: ['x.xxC.xxx.xxC.xx', 'x.xxC.xxx.xxCxxx'], v: .95 }, { k: { t: 'trilho' }, pat: ['t.......t.......', '........t.......'], v: .8 }, { k: { x: 'zab_g' }, pat: ['X...x...X...x...'], de: .3, v: .6 }, { k: { x: 'caixa', c: 'caixaf' }, pat: ['ccccXcccccccXccX'], de: .5, v: .75 }, { k: { t: 'trilho' }, pat: ['....t.......t...'], de: .7, v: .8 }],
    vira: 'x.xxC.xxC.CxCcCC', apito: 'maria',
  },
  // ---------------- CARNAVAL: samba-enredo com refrão de marcha ----------------
  carnaval: {
    nome: 'A Avenida Está com Fome', bpm: 126, par: ['trompete', 'cavaco'],
    partes: {
      I: S(['D', 'menor'], 'Dm | Dm | Dm Bb6 | A7', ['', '', 'D6.3 C6.3 A5.2 Bb5.3 F5.5', 'E5.2 G5.1 A5.2 G5.3 E5.2 C#5.1 A4.5']),
      A: S(['D', 'menor'], 'Dm | Dm D7 | Gm7 | A7 | Dm7 | Bb7 A7 | Gm7 A7 | Dm', ['A4.2 D5.1 F5.2 A5.3 G5.2 F5.1 E5.2 D5.3', 'F5.3 E5.2 D5.3 C5.2 D5.1 F#5.2 A5.3', 'Bb5.3 A5.2 G5.3 D5.2 F5.1 G5.2 Bb5.3', 'A5.3 G5.2 E5.3 C#5.2 E5.1 G5.5', 'F5.2 A5.1 D6.2 C6.3 A5.2 G5.1 F5.2 A5.3', 'Bb5.3 Ab5.2 F5.3 G5.2 E5.1 C#5.5', 'D5.2 F5.1 G5.2 Bb5.3 A5.2 G5.1 E5.2 C#5.3', 'D5.3 F5.2 A5.3 D5.5 -.3']),
      B: S(['F', 'maior'], 'F6 | D7 | Gm7 | C7 | F6 F7 | Bb6 Bbm6 | F6 D7 | Em7b5 A7', ['C5.4 F5.4 A5.3 G5.3 F5.2', 'F#5.4 A5.4 C6.3 A5.3 F#5.2', 'D5.4 G5.4 Bb5.3 A5.3 G5.2', 'E5.4 G5.4 Bb5.3 G5.3 E5.2', 'A5.4 C6.4 Eb5.3 F5.3 A5.2', 'D6.4 Bb5.4 Db6.3 Bb5.3 G5.2', 'C6.3 A5.3 F5.2 F#5.3 A5.3 C6.2', 'Bb5.3 G5.3 E5.2 C#5.3 E5.3 G5.2']),
      C: S(['D', 'maior'], 'D6 | B7 | Em7 | A7 | Am7 D7 | G6 Gm6 | D6 B7 | Em7 A7', ['F#5.2 F#5.1 F#5.2 E5.1 F#5.2 A5.3 F#5.3 D5.2', 'D#5.2 D#5.1 D#5.2 C#5.1 D#5.2 F#5.3 A5.3 F#5.2', 'G5.2 G5.1 G5.2 F#5.1 G5.2 B5.3 G5.3 E5.2', 'C#5.2 C#5.1 C#5.2 D5.1 E5.2 G5.3 E5.3 C#5.2', 'E5.2 G5.1 C6.2 B5.1 A5.2 F#5.2 A5.1 C6.5', 'B5.3 G5.3 D5.2 Bb5.3 G5.3 E5.2', 'A5.3 F#5.3 D5.2 D#5.2 F#5.1 A5.5', 'G5.2 E5.1 B4.2 E5.1 G5.2 E5.2 C#5.1 A4.5']),
    },
    forma: [{ s: 'I', sol: 'trompete' }, { s: 'A', sol: 'trompete' }, { s: 'B', sol: 'trompete', contra: 1 }, { s: 'C', sol: 'trompete', dobra: 'trombone' }, { s: 'A', sol: 'cavaco', contra: 1 }, { s: 'C', sol: 'cavaco', dobra: 'trompete', contra: 1 }, { s: 'B', sol: 'trompete', dobra: 'trombone', orn: 1 }, { s: 'A', sol: 'trompete', dobra: 'trombone', orn: 1 }],
    base: { i: 'cavaco', pat: ['X.xx.xX.xx.xX.xx', 'X.xx.xX.x.xxX.xx'], faixa: 62, v: .8, d: 1.2 }, baixo: { pat: ['1..5..1.5..1..3.', '1..5..1.5..3..a.'], v: .85 }, contra: { i: 'trombone', faixa: 50, v: .85 },
    perc: [{ k: { a: 'surdo2', b: 'surdo1' }, pat: ['a...B...a...B...'], v: 1 }, { k: { x: 'caixa', c: 'caixaf' }, pat: ['xccxccxcxccxccxc', 'xccxccxccxcxccxc'], v: .7 }, { k: { x: 'tamborim' }, pat: ['x.x.xx.x.x.x.xx.', 'x.x.xx.x.x.xx.x.'], v: .75 }, { k: { t: 'surdo3' }, pat: ['...t..t..t.t..t.'], de: .25, v: .9 }, { k: { x: 'ganza' }, pat: ['XxxxXxxxXxxxXxxx'], de: .3, v: 1 }, { k: { a: 'agogo_a', b: 'agogo_b' }, pat: ['a.a.bb.a.a.b.bb.'], de: .45, v: .75 }, { k: { a: 'cuica_a', b: 'cuica_b' }, pat: ['..a..b....a.a.b.', '................'], de: .55, v: .8 }, { k: { x: 'repique' }, pat: ['..xx..xx..xx.xxx'], de: .7, v: .85 }],
    vira: 'xxxxx.x.xx.xXXXX', apito: 'apito',
  },
  // ---------------- MATA: baque de noite, marimba e o assovio do Saci ----------------
  mata: {
    nome: 'Assovio na Mata', bpm: 100, par: ['marimba', 'assovio'],
    partes: {
      I: S(['E', 'dorico'], 'Em7 | A7 | Em7 | A7', ['', '', 'E5.3 D5.3 B4.2 C#5.3 G4.5', '-.8 A4.1 C#5.1 E5.1 G5.5']),
      A: S(['E', 'dorico'], 'Em7 | A7 | Em7 | A7 | G6 | D6 | Cmaj7 | B7', ['-.2 E5.1 G5.1 B5.3 A5.1 G5.2 E5.1 D5.2 E5.3', '-.2 C#5.1 E5.1 G5.3 F#5.1 E5.2 C#5.1 B4.2 A4.3', 'B4.2 E5.1 F#5.1 G5.2 F#5.2 E5.3 D5.2 B4.3', 'C#5.1 E5.1 G5.1 A5.5 G5.2 E5.1 C#5.5', 'D5.1 G5.1 B5.1 D6.3 B5.2 A5.2 G5.1 E5.2 D5.3', 'F#5.1 A5.1 B5.1 A5.3 F#5.2 E5.2 D5.1 B4.2 A4.3', 'E5.3 G5.3 B5.2 A5.2 G5.1 E5.5', 'D#5.3 F#5.3 A5.2 B5.2 A5.1 F#5.2 D#5.3']),
      Z: S(['E', 'dorico'], 'Em7 | Em7 | A7 | A7 | Cmaj7 | D6 | Em7 | B7 Em7', ['E5.1 E5.1 G5.1 E5.2 D5.1 B4.2 E5.1 E5.1 G5.1 A5.2 G5.1 E5.2', 'B5.1 B5.1 A5.1 G5.2 E5.1 G5.2 E5.5 -.3', 'C#5.1 C#5.1 E5.1 C#5.2 A4.1 G4.2 C#5.1 C#5.1 E5.1 G5.2 E5.1 C#5.2', 'A5.1 A5.1 G5.1 E5.2 C#5.1 E5.2 A4.5 -.3', 'E5.1 G5.1 B5.1 G5.2 E5.1 G5.2 C6.2 B5.1 G5.5', 'F#5.1 A5.1 D6.1 A5.2 F#5.1 A5.2 B5.2 A5.1 F#5.5', 'G5.1 B5.1 D6.1 B5.2 G5.1 B5.2 A5.1 G5.1 F#5.1 E5.2 D5.1 B4.2', 'D#5.1 F#5.1 A5.1 F#5.2 D#5.1 B4.2 E5.5 -.3']),
      B: S(['E', 'menor'], 'Am7 | D7 | G6 | Cmaj7 | F#m7b5 | B7 | Em7 | Em7 B7', ['C5.4 E5.4 G5.3 E5.3 C5.2', 'D5.4 F#5.4 A5.6 -.2', 'B5.4 G5.4 D5.3 E5.3 G5.2', 'E5.4 G5.4 B5.6 -.2', 'A5.4 C6.4 A5.3 F#5.3 E5.2', 'D#5.4 F#5.4 B5.6 -.2', 'G5.4 E5.4 B4.3 D5.3 E5.2', 'G5.3 F#5.3 E5.2 D#5.3 F#5.5']),
      C: S(['G', 'maior'], 'G6 | Em7 | Am7 | D7 | G6 G7 | C6 Cm6 | G6 B7 | Em7', ['B4.2 D5.1 G5.2 D5.1 B4.2 D5.2 E5.1 G5.2 B5.3', 'B5.2 G5.1 E5.2 G5.1 B5.2 A5.2 G5.1 E5.5', 'C5.2 E5.1 A5.2 E5.1 C5.2 E5.2 G5.1 A5.2 C6.3', 'C6.2 A5.1 F#5.2 A5.1 C6.2 B5.2 A5.1 F#5.5', 'D6.2 B5.1 G5.2 B5.1 D6.2 F5.2 G5.1 B5.2 D6.3', 'E5.2 G5.1 C6.2 G5.1 E5.2 Eb5.2 G5.1 C6.2 A5.3', 'B5.2 G5.1 D5.2 G5.1 B5.2 A5.2 F#5.1 D#5.2 B4.3', 'E5.2 G5.1 B5.2 G5.1 E5.10']),
    },
    forma: [{ s: 'I', sol: 'assovio' }, { s: 'A', sol: 'marimba' }, { s: 'Z', sol: 'marimba', dobra: 'marimba' }, { s: 'B', sol: 'assovio', contra: 1 }, { s: 'A', sol: 'assovio', orn: 1, contra: 1 }, { s: 'C', sol: 'marimba', dobra: 'marimba' }, { s: 'B', sol: 'marimba', dobra: 'assovio', orn: 1 }, { s: 'Z', sol: 'flauta', dobra: 'marimba' }],
    base: { i: 'violao', pat: ['x..x..x...x.x...', 'x..x..x...x..xx.'], faixa: 52, v: .8, d: 2 }, baixo: { pat: ['1.....1.5...1...', '1.....1.3...5.a.'], v: .85 }, contra: { i: 'flauta', faixa: 64, v: .42 },
    perc: [{ k: { g: 'alfaia', t: 'cur_t' }, pat: ['G..g..t.G..g.g..', 'G..g..t...gg..t.'], v: .8 }, { k: { x: 'maraca' }, pat: ['x.xxX.xxx.xxX.xx'], v: .8 }, { k: { s: 'sapinho', c: 'grilo' }, pat: ['c.....s.c.......', 'c.......c..s....'], v: .8 }, { k: { a: 'gongue_a', b: 'gongue_b' }, pat: ['b..a.a..b.a.a...'], de: .25, v: .8 }, { k: { x: 'caixa', c: 'caixaf' }, pat: ['XccxccxcXccxcxcc'], de: .5, v: .75 }, { k: { g: 'alfaia' }, pat: ['...g..g...g..g.g'], de: .7, v: .75 }],
    vira: 'G.tgG.tgGgtgGtGT', apito: 'sapinho',
  },
  // ---------------- CIRCO: dobrado de picadeiro com sotaque de frevo ----------------
  circo: {
    nome: 'Respeitável Panela', bpm: 120, par: ['clarinete', 'realejo'],
    partes: {
      I: S(['Bb', 'maior'], 'Bb6 | F7 | Bbmaj7 | F7', ['', '', 'Bb5.3 A5.3 F5.2 G5.3 D5.5', 'F5.1 A5.1 C6.1 Eb6.3 C6.2 A5.3 F5.5']),
      A: S(['Bb', 'maior'], 'Bb6 | Bb6 | F7 | F7 | F7 | F7 | Bb6 | F7 Bb6', ['-.2 F5.2 Bb5.2 D6.2 C6.1 Bb5.1 G5.2 F5.4', 'D5.2 F5.2 G5.1 F5.1 D5.2 Bb4.2 D5.2 F5.4', '-.2 F5.2 A5.2 C6.2 Eb6.1 C6.1 A5.2 F5.4', 'C5.2 Eb5.2 F5.1 Eb5.1 C5.2 A4.2 C5.2 Eb5.4', 'Eb5.1 Eb5.1 Eb5.2 C5.2 A4.2 F5.1 F5.1 F5.2 Eb5.2 C5.2', 'A5.1 A5.1 A5.2 F5.2 Eb5.2 C6.2 A5.2 G5.2 F5.2', 'D5.2 F5.1 Bb5.3 F5.2 G5.2 F5.1 D5.3 Bb4.2', 'C5.1 Eb5.1 A5.1 F5.2 Eb5.1 C5.2 Bb4.4 Bb5.2 -.2']),
      Z: S(['Bb', 'maior'], 'Eb6 | Bb6 | F7 | Bb6 | Eb6 Ebm6 | Bb6 G7 | C7 F7 | Bb6', ['G5.1 Bb5.1 C6.1 Bb5.3 G5.2 Eb5.2 G5.1 Bb5.5', 'F5.1 G5.1 Bb5.1 F5.3 D5.2 Bb4.2 D5.1 F5.5', 'Eb5.1 F5.1 A5.1 F5.3 Eb5.2 C5.2 Eb5.1 A5.5', 'D5.1 F5.1 Bb5.1 D6.3 Bb5.2 G5.2 F5.1 D5.5', 'Bb5.2 G5.1 Eb5.2 G5.1 Bb5.2 C6.2 Bb5.1 Gb5.5', 'F5.2 Bb5.1 D6.2 Bb5.1 F5.2 G5.2 B5.1 D6.5', 'E5.2 G5.1 Bb5.2 G5.1 E5.2 Eb5.2 F5.1 A5.2 C6.3', 'Bb5.2 F5.1 D5.2 F5.1 Bb4.2 Bb5.4 -.4']),
      B: S(['G', 'menor'], 'Gm7 | Cm7 | F7 | Bb6 | Eb6 | Cm7 | D7 | Gm7 F7', ['G5.4 Bb5.4 D6.3 C6.3 Bb5.2', 'C6.4 G5.4 Eb5.6 -.2', 'A5.4 C6.4 Eb6.3 C6.3 A5.2', 'Bb5.4 F5.4 D5.6 -.2', 'G5.4 Bb5.4 C6.3 Bb5.3 G5.2', 'Eb5.4 G5.4 Bb5.6 -.2', 'A5.4 F#5.4 C6.3 A5.3 F#5.2', 'G5.3 Bb5.3 D6.2 C6.3 A5.3 F5.2']),
      C: S(['Bb', 'maior'], 'Bb6 | G7 | C7 | F7 | Bb6 Bb7 | Eb6 Ebm6 | Bb6 G7 | C7 F7', ['D6.1 Bb5.1 F5.1 D5.1 F5.2 Bb5.2 -.2 D5.1 F5.1 Bb5.4', 'D6.1 B5.1 G5.1 F5.1 G5.2 B5.2 -.2 D5.1 F5.1 B5.4', 'C6.1 Bb5.1 G5.1 E5.1 G5.2 Bb5.2 -.2 C5.1 E5.1 Bb5.4', 'C6.1 A5.1 F5.1 Eb5.1 F5.2 A5.2 -.2 C5.1 Eb5.1 A5.4', 'Bb5.1 D6.1 Bb5.1 F5.1 D5.2 F5.2 Ab5.1 Bb5.1 Ab5.1 F5.1 D5.2 F5.2', 'G5.1 Bb5.1 G5.1 Eb5.1 C5.2 Eb5.2 Gb5.1 Bb5.1 Gb5.1 Eb5.1 C5.2 Eb5.2', 'F5.1 Bb5.1 D6.1 Bb5.3 F5.2 F5.1 B5.1 D6.1 B5.3 G5.2', 'E5.1 G5.1 C6.1 Bb5.3 G5.2 A5.1 C6.1 A5.1 F5.5']),
    },
    forma: [{ s: 'I', sol: 'trompete' }, { s: 'A', sol: 'clarinete' }, { s: 'Z', sol: 'realejo' }, { s: 'B', sol: 'trompete', contra: 1 }, { s: 'A', sol: 'realejo', dobra: 'clarinete' }, { s: 'C', sol: 'clarinete', dobra: 'clarinete' }, { s: 'B', sol: 'realejo', orn: 1, contra: 1 }, { s: 'Z', sol: 'trompete', dobra: 'clarinete' }, { s: 'C', sol: 'realejo', dobra: 'clarinete', orn: 1 }],
    base: { i: 'realejo', pat: ['..x...x...x...x.', '..x...x...x..xx.'], faixa: 58, v: .9, d: 1.1 }, baixo: { i: 'tuba', pat: ['1...5...1...5...', '1...5...3...5.a.'], v: .85 }, contra: { i: 'trombone', faixa: 50, v: .85 },
    perc: [{ k: { g: 'bumbo', c: 'caixaf' }, pat: ['G.c.g.c.G.c.g.cc'], v: .85 }, { k: { p: 'prato' }, pat: ['....p.......p...'], v: .6 }, { k: { x: 'caixa', c: 'caixaf' }, pat: ['c.Xcc.Xcc.XccxXc'], de: .25, v: .8 }, { k: { p: 'pd_p', t: 'pd_t' }, pat: ['pptppptppptpptpt'], de: .45, v: .9 }, { k: { x: 'surdo3' }, pat: ['...x..x....x..x.'], de: .7, v: .75 }],
    vira: 'gccccccccccccGGG',
  },
  // ---------------- SERRA: vanera de rabeca e gaita, com sininhos ----------------
  serra: {
    nome: 'Vanera da Geada', bpm: 110, par: ['rabeca', 'sanfona'],
    partes: {
      I: S(['A', 'maior'], 'A6 | E7 | Amaj7 | E7', ['', '', 'A5.3 G#5.3 E5.2 F#5.3 C#5.5', '-.8 E5.1 G#5.1 B5.1 D6.2 B5.1 G#5.2']),
      A: S(['A', 'maior'], 'A6 | A6 | E7 | E7 | Bm7 | E7 | A6 F#m7 | Bm7 E7', ['C#5.2 E5.1 A5.3 C#6.2 B5.2 A5.1 F#5.2 E5.3', 'C#5.2 E5.1 F#5.3 E5.2 C#5.2 B4.1 A4.5', 'B4.2 D5.1 G#5.3 B5.2 A5.2 G#5.1 E5.2 D5.3', 'G#4.2 B4.1 E5.3 D5.2 C#5.2 D5.1 B4.5', 'D5.2 F#5.1 B5.3 D6.2 C#6.2 B5.1 A5.2 F#5.3', 'G#5.2 B5.1 D6.3 B5.2 G#5.2 F#5.1 E5.5', 'E5.2 A5.1 C#6.2 A5.1 E5.2 F#5.2 A5.1 C#6.2 A5.3', 'D5.2 F#5.1 A5.2 F#5.1 D5.2 E5.2 G#5.1 B5.2 D6.3']),
      Z: S(['A', 'maior'], 'D6 | A6 | E7 | A6 | D6 Dm6 | A6 F#7 | B7 E7 | E7 A6', ['F#5.1 F#5.1 A5.1 B5.3 A5.2 F#5.2 D5.1 F#5.5', 'E5.1 E5.1 F#5.1 A5.3 F#5.2 E5.2 C#5.1 E5.5', 'D5.1 D5.1 E5.1 G#5.3 E5.2 D5.2 B4.1 D5.5', 'C#5.1 C#5.1 E5.1 A5.3 E5.2 F#5.2 E5.1 A5.5', 'D6.2 B5.1 A5.2 F#5.1 A5.2 D6.2 B5.1 A5.2 F5.3', 'E5.2 A5.1 C#6.2 A5.1 E5.2 F#5.2 A#5.1 C#6.2 E6.3', 'D#6.2 B5.1 A5.2 F#5.1 D#5.2 D5.2 E5.1 G#5.2 B5.3', 'D6.2 B5.1 G#5.2 E5.1 D5.2 C#5.2 E5.1 A5.4 -.1']),
      B: S(['F#', 'menor'], 'F#m7 | D6 | A6 | E7 | F#m7 | Bm7 | C#7 | C#7 E7', ['F#5.4 A5.4 C#6.3 B5.3 A5.2', 'B5.4 A5.4 F#5.6 -.2', 'E5.4 A5.4 C#6.3 A5.3 E5.2', 'D5.4 G#5.4 B5.6 -.2', 'A5.4 C#6.4 E6.3 C#6.3 A5.2', 'D6.4 B5.4 F#5.6 -.2', 'F5.4 G#5.4 B5.3 G#5.3 F5.2', 'C#6.3 B5.3 G#5.2 E5.3 G#5.3 B5.2']),
      C: S(['A', 'maior'], 'A6 | E7 | A6 | A7 | D6 | A6 | B7 | E7', ['A5.1 C#6.1 A5.1 E5.1 C#5.2 E5.2 A5.1 C#6.1 E6.1 C#6.3 A5.2', 'G#5.1 B5.1 G#5.1 E5.1 D5.2 E5.2 G#5.1 B5.1 D6.1 B5.3 G#5.2', 'E5.1 A5.1 C#6.1 A5.1 F#5.2 A5.2 E5.1 F#5.1 E5.1 C#5.3 A4.2', 'C#5.1 E5.1 G5.1 E5.1 A5.2 G5.2 C#6.1 A5.1 G5.1 E5.5', 'F#5.1 A5.1 D6.1 A5.1 B5.2 D6.2 A5.1 B5.1 A5.1 F#5.3 D5.2', 'E5.1 A5.1 C#6.1 A5.1 F#5.2 E5.2 C#5.1 E5.1 C#5.1 A4.5', 'D#5.1 F#5.1 A5.1 F#5.1 B5.2 A5.2 D#6.1 B5.1 A5.1 F#5.5', 'E5.1 G#5.1 B5.1 D6.3 B5.2 G#5.2 E5.1 D5.2 B4.3']),
    },
    forma: [{ s: 'I', sol: 'sininho' }, { s: 'A', sol: 'rabeca' }, { s: 'Z', sol: 'sanfona', dobra: 'sanfona' }, { s: 'B', sol: 'rabeca', dobra: 'sininho', contra: 1 }, { s: 'A', sol: 'sanfona', orn: 1, dobra: 'rabeca' }, { s: 'C', sol: 'rabeca' }, { s: 'B', sol: 'sanfona', orn: 1, contra: 1 }, { s: 'Z', sol: 'flauta', dobra: 'sininho' }],
    base: { i: 'violao', pat: ['X..xX.x.X..xX.x.', 'X..xX.x.X..xX.xx'], faixa: 54, v: .72, d: 1.5 }, baixo: { pat: ['1..5..5.1..5..5.', '1..5..5.3..5..a.'], v: .85 }, contra: { i: 'sanfona', faixa: 57, v: .26 },
    perc: [{ k: { g: 'leguero', r: 'aro' }, pat: ['G..r..g.G..r..g.', 'G..r..g.G..rg.r.'], v: .85 }, { k: { x: 'ganza' }, pat: ['x.X.x.X.x.X.x.Xx'], v: .9 }, { k: { a: 'tri_a', f: 'tri_f' }, pat: ['a...f...a...f.f.'], de: .25, v: .8 }, { k: { x: 'caixa', c: 'caixaf' }, pat: ['cccxccXcccccxcXc'], de: .45, v: .7 }, { k: { p: 'pd_p', t: 'pd_t' }, pat: ['pptpptppppt.pptt'], de: .7, v: .85 }],
    vira: 'G.rrG.rrGrrgGrGG',
  },
  // ---------------- MENU: a Trupe da Panela, com percussão de cozinha ----------------
  menu: {
    nome: 'A Trupe da Panela', bpm: 98, par: ['flauta', 'viola'],
    partes: {
      I: S(['C', 'maior'], 'C6 | G7 | C6 | G7', ['', '', '', '-.8 G4.2 B4.1 D5.2 F5.3']),
      A: S(['C', 'maior'], 'Cmaj7 | Am7 | Dm7 | G7 | Em7 A7 | Dm7 Fm6 | C6 A7 | Dm7 G7', ['C6.3 B5.3 G5.2 A5.3 E5.5', '-.2 C5.1 E5.2 G5.1 A5.2 G5.3 E5.5', 'F5.3 E5.3 C5.2 D5.3 A4.5', '-.2 B4.1 D5.2 F5.1 A5.2 G5.3 D5.5', 'B5.3 G5.3 E5.2 C#5.3 E5.3 G5.2', 'F5.3 A5.3 C6.2 Ab5.3 F5.3 D5.2', 'E5.2 G5.1 C6.2 A5.1 G5.2 G5.2 E5.1 C#5.5', 'D5.2 F5.1 A5.2 F5.1 D5.2 B4.2 D5.1 F5.5']),
      B: S(['C', 'maior'], 'Fmaj7 | F#dim | Em7 Am7 | D7 | Dm7 | G7 | C6 C7 | F6 G7', ['A5.4 C6.2 A5.2 G5.2 E5.2 F5.4', 'A5.4 C6.2 A5.2 F#5.2 Eb5.2 C5.4', 'B4.2 E5.2 G5.4 A5.2 E5.2 C5.4', 'D5.2 F#5.2 A5.4 C6.2 B5.2 A5.4', 'F5.1 F5.1 F5.2 E5.2 F5.2 A5.4 D5.4', 'F5.1 F5.1 F5.2 D5.2 F5.2 B5.4 G5.4', 'E5.3 G5.3 C6.2 Bb5.3 G5.3 E5.2', 'A5.3 F5.3 C5.2 D5.3 G5.5']),
      C: S(['A', 'menor'], 'Am7 | E7 | Am7 | D7 | Dm7 | Dm7 G7 | C6 | G7', ['A4.1 C5.1 E5.1 A5.3 G5.2 E5.6 -.2', 'G#4.1 B4.1 D5.1 G#5.3 F#5.2 E5.6 -.2', 'C5.1 E5.1 G5.1 C6.3 B5.2 A5.6 -.2', 'A4.1 D5.1 F#5.1 C6.3 A5.2 F#5.6 -.2', 'F5.2 A5.1 C6.2 A5.1 F5.2 E5.2 F5.1 A5.5', 'D5.2 F5.1 A5.2 F5.1 D5.2 B4.2 D5.1 G5.5', 'E5.3 D5.3 C5.2 G4.3 A4.3 C5.2', 'B4.2 D5.1 F5.2 A5.1 G5.2 F5.2 D5.1 B4.5']),
    },
    forma: [{ s: 'I' }, { s: 'A', sol: 'flauta' }, { s: 'B', sol: 'flauta', contra: 1 }, { s: 'A', sol: 'viola', orn: 1 }, { s: 'C', sol: 'sanfona' }, { s: 'B', sol: 'viola', dobra: 'flauta' }, { s: 'A', sol: 'flauta', dobra: 'viola', contra: 1 }],
    base: { i: 'violao', pat: ['X..x..x...x..x..', '..x..x..x..x..x.'], faixa: 53, v: .8, d: 2.2 }, baixo: { pat: ['1.....5.1.....a.', '1.....5.3...5...'], v: .8 }, contra: { i: 'sanfona', faixa: 57, v: .3 },
    perc: [{ k: { g: 'caixote', c: 'colher' }, pat: ['g..c..c.g..c..cc', 'g..c..c.g.gc..c.'], v: .8 }, { k: { t: 'tampa', c: 'copo' }, pat: ['....t.......t.c.', '....t..c....t...'], v: .7 }, { k: { x: 'ganza' }, pat: ['xxXxxxXxxxXxxxXx'], v: .7 }],
    vira: 'g.ccg.ccg.g.gcgc',
  },
  // ---------------- FIM: ijexá de descanso ----------------
  fim: {
    nome: 'Rede e Café', bpm: 92, par: ['flauta', 'viola'],
    partes: {
      I: S(['F', 'maior'], 'F6 | Bb6 C7', ['', '']),
      A: S(['F', 'maior'], 'Fmaj7 | Dm7 | Gm7 | C7 | Am7 D7 | Gm7 | Bb6 C7 | F6', ['F5.3 E5.3 C5.2 D5.3 A4.5', 'A4.2 C5.2 D5.2 F5.4 E5.2 F5.4', 'G5.3 F5.3 D5.2 Bb4.3 D5.5', 'E5.2 G5.2 Bb5.2 A5.4 G5.2 E5.4', 'C6.3 A5.3 G5.2 F#5.3 A5.5', 'Bb5.2 A5.2 G5.2 D5.4 F5.2 G5.4', 'F5.3 D5.3 Bb4.2 C5.3 E5.3 G5.2', 'A5.2 G5.2 F5.2 C5.4 D5.2 F5.4']),
      B: S(['F', 'maior'], 'Bb6 | C7 | Am7 | Dm7 | Gm7 | C7 | Am7 D7 | Gm7 C7', ['D5.1 F5.1 G5.2 Bb5.4 A5.3 G5.5', 'E5.1 G5.1 A5.2 Bb5.4 G5.3 E5.5', 'C5.1 E5.1 G5.2 A5.4 G5.3 E5.5', 'D5.1 F5.1 A5.2 C6.4 A5.3 F5.5', 'Bb5.2 Bb5.2 A5.2 G5.4 D5.2 F5.4', 'G5.2 G5.2 F5.2 E5.4 C5.2 E5.4', 'E5.3 G5.3 C6.2 A5.3 F#5.5', 'G5.3 Bb5.3 D6.2 Bb5.3 G5.3 E5.2']),
    },
    forma: [{ s: 'I' }, { s: 'A', sol: 'viola' }, { s: 'B', sol: 'flauta', contra: 1 }, { s: 'A', sol: 'flauta', dobra: 'viola', orn: 1 }, { s: 'B', sol: 'viola', dobra: 'viola', contra: 1, orn: 1 }],
    base: { i: 'violao', pat: ['X..x..x..x..x.x.', '..x..xx...x..xx.'], faixa: 53, v: .8, d: 2 }, baixo: { pat: ['1..5..1...5.1...', '1..5..1...3...a.'], v: .85 }, contra: { i: 'sanfona', faixa: 57, v: .28 },
    perc: [{ k: { a: 'agogo_a', b: 'agogo_b' }, pat: ['a.a.bb.a.b.b.a..'], v: .55 }, { k: { a: 'ata_a', b: 'ata_b' }, pat: ['b..ab.a.b..aa.b.', 'b..ab.a.b.a.a.ba'], v: .85 }, { k: { x: 'ganza' }, pat: ['x.X.x.X.x.X.x.X.'], v: .9 }],
    vira: 'b.aab.aab.b.aaaa',
  },
};

// ---------- condução das vozes: resolvida uma vez por música ----------
const proximaDe = (pcs, alvo, lo, hi) => { let b = null, bd = 99; for (let m = lo; m <= hi; m++) if (pcs.includes(m % 12)) { const d = Math.abs(m - alvo); if (d < bd) { bd = d; b = m; } } return b; };
function vozes(pcs, lo, ant) { // quatro notas em posição fechada, a que menos anda em relação ao acorde anterior
  let melhor = null, md = 1e9;
  for (let m = lo; m < lo + 12; m++) if (pcs.includes(m % 12)) { const v = [m]; while (v.length < 4) { let x = v.at(-1) + 1; while (!pcs.includes(x % 12)) x++; v.push(x); } const d = (ant ? v.reduce((s, x, i) => s + Math.abs(x - ant[i]), 0) : 0) + Math.abs(v[0] - lo - 4) * .5; if (d < md) { md = d; melhor = v; } }
  return melhor;
}
export function abre(tema) {
  const M = MUSICAS[tema]; if (M.linha) return M;
  M.linha = M.forma.flatMap((f, vez) => M.partes[f.s].ac.map((ac, i) => ({ f, vez, i, n: M.partes[f.s].ac.length, ac, mel: M.partes[f.s].mel[i], tom: M.partes[f.s].tom })));
  let v1 = null, v2 = null, c = M.contra.faixa + 5;
  for (const L of M.linha) L.vz = L.ac.map((a, q) => {
    v1 = vozes(a.pcs, M.base.faixa, v1); if (M.base2) v2 = vozes(a.pcs, M.base2.faixa, v2);
    // contracanto: terça ou sétima mais perto, longe de meio tom de qualquer nota cantada enquanto ele soa
    const canta = L.mel.filter(x => x.d >= 2 && (L.ac.length < 2 || (q ? x.p + x.d > 8 : x.p < 8))).map(x => x.m % 12), livre = l => l.filter(p => p != null && !canta.some(m => (m - p + 12) % 12 === 1 || (p - m + 12) % 12 === 1));
    const bons = livre([a.pcs[1], a.pcs[3]]), resto = livre([a.pcs[2], a.pcs[0]]); c = proximaDe(bons.length ? bons : resto.length ? resto : [a.pcs[1]], c, M.contra.faixa, M.contra.faixa + 12);
    return { a: v1, b: v2, c, r: 40 + (a.r - 4 + 12) % 12 };
  });
  M.compassos = M.linha.length; M.segundos = M.compassos * 240 / M.bpm; return M;
}
const terca = (m, ac, tom, curta) => { if (curta && tom.includes(m % 12)) { let x = m, k = 0; while (k < 2) { x--; if (tom.includes(x % 12)) k++; } return x; } for (let x = m - 3; x > m - 10; x--) if (ac.pcs.includes(x % 12)) return x; return m - 12; };
const sobe = (m, tom) => { let x = m + 1; while (!tom.includes(x % 12)) x++; return x; };
const camada = (T, de) => de == null ? 1 : Math.max(0, Math.min(1, (T - de) / .12));

const troca = (M, i) => { const k = M.par.indexOf(i); return k < 0 ? i : M.par[1 - k]; };
// Um compasso inteiro como lista de batidas: {p: passo, i: instrumento, m: nota|null, d: duração em passos, v: força, q: papel}.
export function compasso(tema, n, T = 0) {
  const M = abre(tema), C = M.compassos, k = ((n % C) + C) % C, volta = Math.floor(n / C), L = M.linha[k], prox = M.linha[(k + 1) % C], ev = [], h = x => acaso(n * 37.3 + x), dois = L.ac.length > 1, qual = p => dois && p >= 8 ? 1 : 0;
  const p$ = (p, i, m, d, v, q) => ev.push({ p, i, m, d, v, q });
  const intro = L.f.s === 'I', ultimo = L.i === L.n - 1, f = volta % 2 ? { ...L.f, sol: troca(M, L.f.sol), dobra: troca(M, L.f.dobra) } : L.f, com = p => p >= 15 ? [prox.ac[0], prox.vz[0]] : p === 7 && dois ? [L.ac[1], L.vz[1]] : [L.ac[qual(p)], L.vz[qual(p)]];
  // melodia: na segunda volta os solistas trocam de papel, para a música não voltar igual
  if (f.sol) {
    const enf = !!f.orn;
    for (const x of L.mel) {
      const ac = L.ac[qual(x.p)], forca = (x.p % 4 === 0 ? 1 : x.p % 2 ? .82 : .9) * (.94 + .1 * h(x.p)), m = x.m;
      const poe = (p, m, d, v) => { p$(p, f.sol, m, d, v, 'sol'); const curta = d <= 1; if (f.dobra) p$(p + .06, f.dobra, f.dobra === 'trombone' ? m - 12 : terca(m, ac, L.tom, curta), d, v * (f.dobra === f.sol ? .72 : .6), 'dobra'); else if (T > .8 && f.sol !== 'cavaco') p$(p + .04, f.sol, m - 12, d, v * .5, 'dobra'); };
      if (enf && x.d >= 4) { poe(x.p, m, x.d - 2, forca); poe(x.p + x.d - 2, sobe(m, L.tom), 1, forca * .7); poe(x.p + x.d - 1, m, 1, forca * .75); }
      else if (enf && x.d === 3 && h(x.p + 50) > .5) { poe(x.p, m, 2, forca); poe(x.p + 2, m, 1, forca * .7); }
      else poe(x.p, m, x.d, forca);
    }
  }
  // acompanhamento
  for (const [b, qv] of [[M.base, 'a'], [M.base2, 'b']]) if (b) {
    const pat = b.pat[(k + volta) % b.pat.length], solo = b.i === f.sol;
    for (let p = 0; p < 16; p++) { const c = pat[p]; if (c === '.') continue; const [, vz] = com(p), notas = solo ? vz[qv].slice(0, 3) : vz[qv], forte = c < 'a', arr = c === 'X' ? .16 : .09; (forte ? notas : [...notas].reverse()).forEach((m, i) => p$(p + i * arr, b.i, m, b.d, b.v * (forte ? 1 : .68) * (solo ? .55 : 1) * (.9 + .2 * h(p * 3 + i)), 'base')); }
  }
  // baixo: tônica, quinta, terça e nota de passagem para o acorde seguinte
  { const pat = M.baixo.pat[k % M.baixo.pat.length], pos = [...pat].map((c, p) => c === '.' ? -1 : p).filter(p => p >= 0);
    pos.forEach((p, j) => { const [ac, vz] = [L.ac[qual(p)], L.vz[qual(p)]], c = pat[p], r = vz.r; if (intro && L.i === 0 && p >= 8) return; let m = r; const alvo = prox.vz[0].r;
      if (c === '5') m = r + ac.t[2] > 53 ? r + ac.t[2] - 12 : r + ac.t[2]; else if (c === '3') m = r + ac.t[1]; else if (c === 'a') m = alvo === r ? (r + ac.t[2] > 53 ? r + ac.t[2] - 12 : r + ac.t[2]) : proximaDe([(alvo + 1) % 12, (alvo + 11) % 12, (alvo + 2) % 12].filter(x => L.tom.includes(x) || ac.pcs.includes(x)).concat((alvo + 11) % 12), alvo > r ? alvo - 1 : alvo + 1, 38, 55);
      p$(p, M.baixo.i || 'baixo', m, ((pos[j + 1] ?? 16) - p) * .88, M.baixo.v * (p % 8 === 0 ? 1 : .82), c === 'a' ? 'passagem' : 'baixo'); }); }
  // contracanto: terças e sétimas ligadas
  { const v = f.contra ? 1 : camada(T, .5) * .85; if (v > .05 && !intro) L.vz.forEach((vz, i) => p$(i * 8, M.contra.i, vz.c, dois ? 7.4 : 14, M.contra.v * v, 'contra')); }
  // percussão: camadas entram com a tensão; no fim de cada parte, uma virada
  M.perc.forEach((c, j) => { const v = camada(T, c.de) * c.v; if (v < .04 || (intro && L.i === 0 && j > 1)) return; const pat = ultimo && j === 0 ? M.vira : c.pat[(k + volta) % c.pat.length];
    for (let p = 0; p < 16; p++) { const a = pat[p], nome = a && a !== '.' && c.k[a.toLowerCase()]; if (nome) p$(p + (p % 2 ? .05 : 0), nome, null, 0, v * (a < 'a' ? 1 : .66) * (.88 + .24 * h(p + j * 20)), 'perc'); } });
  if (M.apito && L.i === 0 && (L.vez === 0 || L.vez % 3 === 0)) p$(M.apito === 'apito' ? 0 : 8, M.apito, null, 0, .9, 'perc');
  return ev;
}
// Fecho: acorde final na tônica, com tudo junto.
export function fecho(tema) { const M = abre(tema), vz = M.linha[4].vz[0], ev = []; vz.a.forEach((m, i) => ev.push({ p: i * .12, i: M.base.i, m, d: 10, v: 1, q: 'base' })); ev.push({ p: 0, i: M.baixo.i || 'baixo', m: vz.r, d: 10, v: 1, q: 'baixo' }); for (const c of M.perc.slice(0, 2)) ev.push({ p: 0, i: Object.values(c.k)[0], m: null, d: 0, v: 1, q: 'perc' }); return ev; }
// Todas as amostras que uma música pode pedir: [instrumento, nota da amostra]
export function precisa(tema, INST) {
  const M = abre(tema), s = new Set(); for (const T of [0, .45, 1]) for (let n = 0; n < M.compassos * 2; n++) for (const e of compasso(tema, n, T)) s.add(e.m == null ? e.i : e.i + ':' + zona(e.m, INST[e.i].passo)); return [...s];
}
export const zona = (m, passo) => Math.round(m / passo) * passo;
