// Partida em grupo dentro do Telão, que serve só de carteiro. Sem DOM, sem three, sem relógio próprio: tudo entra por quem chama.
//
// Uma pessoa CONDUZ: roda o motor a 60 passos por segundo. Os outros fazem três coisas ao mesmo tempo:
//  1. guardam o estado certo (B), que chega em pedaços pelo canal certo (só o que mudou) e em retratos pelo canal rápido (corpos, voo e relógio);
//  2. tocam esse estado com cerca de 0,1 s de atraso (tr), para os outros andarem lisos mesmo com pacote perdido ou fora de ordem;
//  3. preveem o próprio boneco (P): B mais as minhas entradas que quem conduz ainda não usou, no mesmo motor. Pegar, cortar e arremessar saem na hora.
// A tela mostra P com o corpo dos outros tirado de (2). Como tudo que está em mão, estação ou chão vem de um estado só, item nunca aparece duas vezes.
//
// O corpo de cada pessoa anda na tela DELA: junto da entrada vai a posição prevista, e quem conduz a adota quando é possível (adota()). Assim uma trombada não
// tem duas versões. Queda, atropelo e tonteira continuam sendo de quem conduz; o empurrão de uma corrida chega como evento e é sentido na tela de quem levou.
//
// Cada passo de cada pessoa tem número. Quem conduz usa uma entrada por passo e responde qual foi a última: a previsão só é refeita quando diverge.
export const PASSO = 1 / 60, HZ = 60, CADA = 2, MOLE = 24, HIST = 150;
const EMPURRA = 5, LONGE = 3; // força do esbarrão em regras/motor.js; até onde quem conduz acredita na posição que recebe
const LIM = { folga: 3, vazio: 8, some: 30, gente: 12 };

// ---------- pequenos ----------
const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, a = -1e9, b = 1e9) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0);
const limpa = (s, n = 16) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, '').trim().slice(0, n);
export function clona(v) { if (v === null || typeof v !== 'object') return v; if (Array.isArray(v)) { const o = new Array(v.length); for (let i = 0; i < v.length; i++) o[i] = clona(v[i]); return o; } const o = {}; for (const k in v) o[k] = clona(v[k]); return o; }
const arred = v => (Number.isInteger(v) ? v : Math.round(v * 1e4) / 1e4);
/* o que soma um pouco por passo e acaba num valor certo (lavar, cortar, cozinhar) viaja sem arredondar: faltando 0,00001 a tarefa refeita acaba um passo depois
   e a pegada que a pessoa já deu erra o prato */
export const semExato = { v: false }; let exato = false; const EXATOS = new Set(['prog', 'q', 'qf', 'fogo', 'quei', 'bate', 'vida', 'resta', 'prx', 'soma', 'lenha']);
/* cópia do que viaja: números curtos, nada indefinido, sem os campos de `fora` */
function enxuga(v, fora) {
  if (v === null || v === undefined) return null; const t = typeof v;
  if (t === 'number') return Number.isFinite(v) ? (exato ? v : arred(v)) : 0; if (t !== 'object') return t === 'function' ? null : v;
  if (Array.isArray(v)) return v.map(x => enxuga(x)); const o = {}; for (const k in v) if (v[k] !== undefined && !fora?.has(k)) { const antes = exato; exato = !semExato.v && EXATOS.has(k); o[k] = enxuga(v[k]); exato = antes; } return o;
}
/* diferença de a para b. f.duro liga quando algo que não é só um número correndo mudou. Troca inteira = {_s:v}; lista do mesmo tamanho = {_a:{i:d}}; campo que sumiu = {_x:1} */
export function difere(a, b, f = {}, mole = false) {
  if (a === b) return undefined;
  if (typeof b === 'number' && typeof a === 'number') { if (!mole && (a === 0 || b === 0 || (Number.isInteger(a) && Number.isInteger(b)))) f.duro = true; return b; }
  if (!mole) if (b === null || typeof b !== 'object' || a === null || typeof a !== 'object' || Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)) f.duro = true;
  if (b === null || typeof b !== 'object') return b;
  if (a === null || typeof a !== 'object' || Array.isArray(a) !== Array.isArray(b)) return { _s: b };
  if (Array.isArray(b)) { if (a.length !== b.length) return { _s: b }; let o; for (let i = 0; i < b.length; i++) { const d = difere(a[i], b[i], f, mole); if (d !== undefined) (o ??= {})[i] = d; } return o && { _a: o }; }
  let o; for (const k in b) { const d = k in a ? difere(a[k], b[k], f, mole || MOLES.has(k)) : ((f.duro ||= !mole), objeto(b[k]) || Array.isArray(b[k]) ? { _s: b[k] } : b[k]); if (d !== undefined) (o ??= {})[k] = d; }
  for (const k in a) if (!(k in b)) { (o ??= {})[k] = { _x: 1 }; f.duro ||= !mole; }
  return o;
}
const MOLES = new Set(['st', 't', 'resta', 'rng', 'alvo', 'avs', 'vida']); // contam para todo mundo, mas não valem um recado só para eles
export function remenda(a, d) {
  if (d === undefined) return a; if (d === null || typeof d !== 'object') return d; if ('_s' in d) return clona(d._s);
  if ('_a' in d) { const o = Array.isArray(a) ? a : []; for (const i in d._a) if (+i >= 0 && +i < 400) o[i] = remenda(o[i], d._a[i]); return o; }
  const o = objeto(a) ? a : {}; for (const k in d) { if (k === '__proto__') continue; if (objeto(d[k]) && d[k]._x) delete o[k]; else o[k] = remenda(o[k], d[k]); } return o;
}
const giro = (a, b, f) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * f; };

// só o id não basta: quem assume o comando da sala herda o id de quem comandava antes
const mesma = (d, p) => !!d && !!p && d.id === p.id && (!d.k || !p.k || d.k === p.k);
/* donos: lista de {id,k,nome}. Devolve quem de `gente` é cada um (o id muda quando a sala troca de comando; k não muda) */
export function acomoda(donos, gente) {
  const sobra = gente.slice(), em = donos.map(() => null);
  const acha = (i, f) => { const q = sobra.findIndex(f); if (q >= 0) em[i] = sobra.splice(q, 1)[0]; };
  donos.forEach((d, i) => d && acha(i, p => mesma(d, p)));
  donos.forEach((d, i) => d && !em[i] && d.k && acha(i, p => p.k === d.k && p.nome === d.nome)); // duas janelas do mesmo computador têm a mesma chave
  donos.forEach((d, i) => d && !em[i] && d.k && acha(i, p => p.k === d.k));
  return { em, sobra };
}

// ---------- retrato do canal rápido ----------
// campos do cozinheiro que mudam a cada passo; o resto (mão, ação, alvo, sinal, prêmios) vai pelo certo
export const CORPO = ['x', 'z', 'vx', 'vz', 'ang', 'jeito', 'mira', 'corre', 'rec', 'bp', 'bd', 'tonto', 'caiu', 'imu', 'pul'];
const FORA_COZ = new Set([...CORPO, 'ac', 'voo', 'pm']), FORA_CHAO = new Set(['x', 'y', 'z', 'vx', 'vy', 'vz']);
const mil = v => Math.round((+v || 0) * 1000), GROSSO = new Set(['vx', 'vz', 'ang', 'jeito', 'mira']), ESCALA = CORPO.map(k => (GROSSO.has(k) ? 100 : 1000));
export function vista(E) { // o que viaja pelo canal certo
  const o = {}; for (const k in E) o[k] = k === 'coz' ? E.coz.map(c => enxuga(c, FORA_COZ)) : k === 'chao' ? E.chao.map(c => enxuga(c, FORA_CHAO)) : enxuga(E[k]); return o;
}
/* o pulo na cama elástica (c.voo) viaja junto do corpo: de onde, para onde e quanto já voou */
const VOO = .75, QV = 3 + CORPO.length, voa1 = v => (v ? { x0: v.x0, z0: v.z0, x1: v.x1, z1: v.z1, t: v.t } : null), pousou = (v, x, z) => Math.hypot(v.x1 - x, v.z1 - z) < .6;
const veste = (c, r) => { for (const k of CORPO) c[k] = r[k]; c.mv = r.mv; c.voo = voa1(r.voo); };
const anda = i => i.y !== 0 || !!i.voo || !!i.giro || Math.abs(i.vx) + Math.abs(i.vy) + Math.abs(i.vz) > .02, voando = i => i.y > 0 || !!i.vy || !!i.voo || !!i.giro; // boiar anda, mas não voa
function retrataCorpos(E, usos) { return E.coz.map(c => { const v = [+c.id.slice(1), c.mv ?? 0, usos?.[c.id]?.u ? 1 : 0, ...CORPO.map((k, i) => Math.round((+c[k] || 0) * ESCALA[i]))]; if (c.voo) return [...v, mil(c.voo.x0), mil(c.voo.z0), mil(c.voo.x1), mil(c.voo.z1), Math.round(c.voo.t * 1e4)]; while (v.length > 5 && !v[v.length - 1]) v.pop(); return v; }); }
function retrataChao(E, q, todos) {
  let l = E.chao; if (!todos) { l = l.filter(anda).slice(0, 16); const p = E.chao.filter(i => !anda(i)); for (let i = 0; i < Math.min(2, p.length); i++) l.push(p[(Math.floor(q / CADA) + i) % p.length]); }
  return l.map(i => [i.id, mil(i.x), mil(i.y), mil(i.z), mil(i.vx), mil(i.vy), mil(i.vz), ...(i.mv ? [i.mv] : [])]);
}
function leCorpos(l) {
  const o = new Map(); if (!Array.isArray(l)) return o;
  for (const v of l.slice(0, 6)) { if (!Array.isArray(v)) continue; const c = { mv: v[1] || null, u: v[2] ? 1 : 0 }; CORPO.forEach((k, i) => { c[k] = num(v[3 + i]) / ESCALA[i]; }); c.voo = v.length >= QV + 5 ? { x0: num(v[QV]) / 1000, z0: num(v[QV + 1]) / 1000, x1: num(v[QV + 2]) / 1000, z1: num(v[QV + 3]) / 1000, t: num(v[QV + 4], 0, 1e4) / 1e4 } : null; o.set('c' + (v[0] | 0), c); }
  return o;
}
function leChao(l) { const o = new Map(); if (Array.isArray(l)) for (const v of l.slice(0, 80)) if (Array.isArray(v)) o.set(v[0], { x: num(v[1]) / 1000, y: num(v[2]) / 1000, z: num(v[3]) / 1000, vx: num(v[4]) / 1000, vy: num(v[5]) / 1000, vz: num(v[6]) / 1000, mv: v[7] || null }); return o; }

// ---------- entradas ----------
const NADA = Object.freeze({ x: 0, z: 0, u: 0, p: 0, d: 0, s: 0, j: 0, a: null }), CONTA = ['p', 'd', 's', 'j'];
export const afina = e => { const m = Math.max(1, Math.hypot(num(e?.x), num(e?.z))); return { x: Math.round(num(e?.x) / m * 64) / 64, z: Math.round(num(e?.z) / m * 64) / 64, u: e?.u ? 1 : 0, p: num(e?.p, 0) | 0, d: num(e?.d, 0) | 0, s: num(e?.s, 0) | 0, j: num(e?.j, 0) | 0, a: Array.isArray(e?.a) ? [Math.round(num(e.a[0], -99, 199) * 16) / 16, Math.round(num(e.a[1], -99, 199) * 16) / 16] : null }; };
const linha = e => [Math.round(e.x * 64), Math.round(e.z * 64), e.u, e.p, e.d, e.s, e.j, ...(e.a ? [Math.round(e.a[0] * 16), Math.round(e.a[1] * 16)] : [])], abre = v => ({ x: num(v[1], -64, 64) / 64, z: num(v[2], -64, 64) / 64, u: v[3] ? 1 : 0, p: num(v[4], 0) | 0, d: num(v[5], 0) | 0, s: num(v[6], 0) | 0, j: num(v[7], 0) | 0, a: v.length > 9 ? [num(v[8], -1600, 3200) / 16, num(v[9], -1600, 3200) / 16] : null });
/* os últimos passos de uma pessoa, em trechos iguais: [quantos, x,z,u,p,d,s,j] e, se a pessoa mira com o mouse, o ponto da cozinha: [..., ax,az] */
export function junta(l) { const o = []; for (const e of l) { const v = linha(e), u = o[o.length - 1]; if (u && u.length === v.length + 1 && v.every((x, i) => x === u[i + 1])) u[0]++; else o.push([1, ...v]); } return o; }

/* as entradas de um boneco meu nesses passos. Num passo em que eu não o guiava (troca de ids, de comando) os contadores ficam onde estavam: zero ali viraria um toque que ninguém deu */
function trecho(u, id) { let v = u.find(x => x.e[id])?.e[id]; return v ? u.map(x => (x.e[id] ? v = x.e[id] : { ...v, x: 0, z: 0, u: 0 })) : u.map(() => NADA); }
/* a fila de quem está longe: uma entrada por passo, na ordem certa, com folga que se ajusta sozinha ao balanço da rede */
export class Fila {
  constructor() { this.m = new Map(); this.ack = null; this.ult = null; this.seco = 0; this.min = 99; this.nm = 0; this.pula = 0; this.segura = 0; this.fora = 0; this.falhas = 0; }
  recebe(n, l, larga) { // l: por lugar da pessoa, trechos do mais velho ao mais novo; n: número do mais novo
    if (!Number.isInteger(n) || !Array.isArray(l) || !l.length || l.length > 4) return;
    if (this.ack == null) this.ack = n - LIM.folga;
    else if (Math.abs(n - this.ack) > (larga || 40)) { if (++this.fora > (n > this.ack ? 2 : 3)) { this.ack = n - LIM.folga; this.m.clear(); this.fora = 0; } else return; } else this.fora = 0;
    l.forEach((trechos, k) => {
      if (!Array.isArray(trechos)) return; let i = n; for (const v of trechos.slice(0, 40).reverse()) { if (!Array.isArray(v)) return; const e = abre(v); for (let q = Math.min(40, num(v[0], 0) | 0); q > 0; q--, i--) if (i > this.ack) { let o = this.m.get(i); if (!o) this.m.set(i, o = []); o[k] = e; } }
    });
    this.min = Math.min(this.min, n - this.ack);
    if (++this.nm >= 40) { if (this.min < 1) this.segura = Math.min(4, 1 - this.min); else if (this.min > 3) this.pula = this.min - 2; this.nm = 0; this.min = 99; }
  }
  /* onde a pessoa se viu em cada passo: por lugar, [móvel, estado (1 tonto, 2 caiu, 3 voando), vx, vz, ângulo (ou quanto já voou), x, z, dx, dz...] do mais novo ao mais velho */
  recebeOnde(n, l, b) { this.onde ||= new Map(); if (!Number.isInteger(n) || !Array.isArray(l) || !Number.isInteger(b)) return; l.slice(0, 4).forEach((v, k) => { if (!Array.isArray(v) || v.length < 7) return; let x = num(v[5]), z = num(v[6]); for (let i = 0; i < 8 && 7 + i * 2 <= v.length; i++) { if (i) { x += num(v[5 + i * 2]); z += num(v[6 + i * 2]); } if (n - i < (this.ack ?? 0)) break; let o = this.onde.get(n - i); if (!o) this.onde.set(n - i, o = []); if (!o[k] || !i) o[k] = { x: x / 1000, z: z / 1000, mv: v[0] || null, tonto: v[1] === 1, caiu: v[1] === 2, voa: v[1] === 3 ? num(v[4], 0, 1e4) / 1e4 - i / HZ / VOO : null, vv: [num(v[2]) / 100, num(v[3]) / 100], b, v: i ? null : [num(v[2]) / 100, num(v[3]) / 100], ang: i || v[1] === 3 ? null : num(v[4]) / 100 }; } }); for (const q of this.onde.keys()) if (q < this.ack - 2) this.onde.delete(q); }
  tira() { // a entrada deste passo, por lugar
    if (this.ack == null) return null; let n = this.ack + 1;
    if (this.segura > 0 && this.ult) { this.segura--; return this.ult; }
    if (this.pula > 0 && this.m.has(n + 1)) { this.pula--; this.m.delete(n); n++; }
    const e = this.m.get(n); if (e) { this.m.delete(n); this.ack = n; this.seco = 0; return this.ult = e; }
    this.seco++; this.falhas++;
    if (this.m.size && Math.min(...this.m.keys()) > n + 1) { this.ack = Math.min(...this.m.keys()) - 1; return this.ult; }
    if (this.seco <= LIM.vazio) this.ack = n; // supõe que a pessoa seguiu igual: quase sempre acerta, e o que chegar atrasado não conta duas vezes
    if (this.seco > LIM.some && this.ult) this.ult = this.ult.map(e => e && { ...e, x: 0, z: 0, u: 0 }); // sumiu: o boneco para
    return this.ult;
  }
}

// ---------- a sala ----------
export class Sala {
  /* fases: {FASES, fase(id)}; motor: regras/motor.js; pensa: fases/bots.js; manda(m): recado para o Telão
     aoCena(cena, eu), aoEvento(ev, estado), aoErro(texto), aoMudar(eu) avisam a tela; sorte() dá um inteiro de 32 bits */
  constructor({ dados, fases, motor, pensa, manda = () => {}, aoCena = () => {}, aoEvento = () => {}, aoErro = () => {}, aoMudar = () => {}, sorte = () => (Math.random() * 4294967296) >>> 0 }) {
    Object.assign(this, { dados, fases, motor, pensa, manda, aoCena, aoEvento, aoErro, aoMudar, sorte });
    this.eu = null; this.lider = null; this.gente = []; this.cena = null; this.era = 0; this.agora = 0; this.antes = null; this.folga = 0; this.teto = 140; this.pausado = false; this.ligado = false; this.oi = 0; this.junta = null; this.guardadas = {};
    this.carregou = ''; this.contou = ''; this.prontos = new Set(); this.med = { rapidos: 0, rapidosB: 0, certos: 0, certosB: 0, maiorRt: 0, maiorCerto: 0, corr: 0, corrN: 0, corrMax: 0, refaz: 0, refeitos: 0, desvio: 0, desvioN: 0, desvioMax: 0, desvioG: 0, recusados: 0, pulos: 0 };
    this.zera();
  }
  zera() { // esquece a partida, não a mesa
    this.E = null; this.fase = null; this.q = 0; this.n = 0; this.V = null; this.evs = []; this.ant = new Map(); this.soma = {}; this.vistos = {}; this.quem = {}; this.memo = {}; this.filas = new Map(); this.usos = {}; this.ackDe = {}; this.falta = {}; this.graca = 0; this.trava = {}; this.zonzo = {}; this.ref = 0; this.duvida = null; this.tranco = {}; this.espera = 0; this.maiorCombo = 0; this.passosMoles = 0; this.fimEm = 0;
    this.B = null; this.bn = 0; this.bq = 0; this.ent = {}; this.certos = []; this.F = []; this.amostras = []; this.off = null; this.tr = null; this.P = null; this.s0 = null; this.fora = []; this.hist = []; this.seq ??= 0; this.des = {}; this.previstos = []; this.base = false; this.partidaB = '';
  }
  get conduz() { return this.lider != null && this.lider === this.eu; }
  pessoa(id) { return this.gente.find(p => p.id === id) || null; }
  get lugares() { return this.cena?.mesa.lugares || []; }
  /* de quem é o lugar. Quem volta com outro id é reconhecido pela chave já aqui, sem esperar a mesa corrigida: senão o meu boneco seria de outro por um instante e pularia. Duas janelas com a mesma chave ficam para a mesa resolver */
  donoDe(d) {
    if (!d) return null; const p = this.gente.find(p => mesma(d, p)); if (p || !d.k || this.semAceite || this.gente.some(p => p.id === d.id)) return p || null;
    const c = this.gente.filter(p => p.k === d.k); return c.length === 1 && !this.lugares.some(l => l?.dono?.id === c[0].id) ? c[0] : null;
  }
  meusLugares() { const p = this.pessoa(this.eu); return this.lugares.map((l, i) => (l?.dono && p && (mesma(l.dono, p) || this.donoDe(l.dono) === p) ? i : -1)).filter(i => i >= 0).sort((a, b) => this.lugares[a].local - this.lugares[b].local); }
  meus() { const E = this.P || this.E; return this.cena?.modo === 'mesa' || !E ? [] : this.meusLugares().map(i => 'c' + i).filter(id => E.coz.some(c => c.id === id)); }
  ativos(E) { const m = new Set(this.meusLugares().map(i => 'c' + i)); return E.coz.filter(c => c.bot == null && m.has(c.id)).map(c => c.id); } // os que eu guio agora (enquanto carrego, um ajudante guia)
  get mudo() { return !this.conduz && this.cena?.modo === 'jogo' && !this.cena.espera && this.agora - (this.ouvi ?? this.agora) > 1000; } // quem conduz sumiu: congela até alguém assumir
  resumo() { // o `eu` que a tela recebe
    return { id: this.eu, lider: this.conduz, quem: this.pessoa(this.lider)?.nome || 'quem abriu', sala: this.gente.length > 1, meus: this.meus(), lugares: this.meusLugares(), gente: this.gente.map(p => ({ id: p.id, nome: p.nome })), esperando: !!this.cena?.espera, carregando: this.cena?.modo === 'jogo' && this.espera ? this.gente.filter(p => !this.prontos.has(p.id)).map(p => p.nome) : [], pausado: this.pausado };
  }
  mostra() { if (this.cena) this.aoCena(this.leve(), this.resumo()); }
  leve() { return this.cena; }

  // ---------- recados do Telão ----------
  /* fora do Telão o mesmo código roda sozinho */
  sozinho(nome = 'Você') { this.solo = true; this.papel({ eu: 'eu', lider: 'eu', gente: [{ id: 'eu', name: nome, k: 'eu' }] }); }
  papel(d) {
    if (!objeto(d) || d.eu == null || d.lider == null) return;
    const antes = this.lider, era = this.eu, conduzia = this.conduz;
    this.eu = String(d.eu); this.lider = String(d.lider); this.gente = (Array.isArray(d.gente) ? d.gente : []).filter(objeto).slice(0, 64).map(p => ({ id: String(p.id), k: String(p.k || ''), nome: limpa(p.name) || 'Alguém' }));
    if (!this.pessoa(this.eu)) this.gente.push({ id: this.eu, k: '', nome: 'Você' });
    if (this.conduz) { if (!conduzia || antes !== this.lider || era !== this.eu) { if (conduzia && this.cena && !this.junta) this.arruma(); else this.assume(); } else if (!this.junta) this.arruma(); }
    else {
      this.junta = null; if (conduzia && this.E) this.larga(); // passei o comando: viro quem assiste do mesmo ponto
      if (antes !== this.lider || era !== this.eu || !this.ligado) { this.ligado = false; this.cumprimenta(); }
    }
    this.aoMudar(this.resumo());
  }
  recado(de, m) {
    if (!objeto(m)) return; de = String(de);
    try {
      if (m.t === 'quero' && this.cena) return this.para(de, { t: 'tenho', ...this.tudo() });
      if (this.conduz) return this.atende(de, m);
      if (de !== this.lider) return;
      if (m.t === 'nao') return this.aoErro(limpa(m.erro, 200));
      if (m.t === 'cena' || m.t === 'tudo') { if (this.ligado && !(m.era >= this.era)) return; if (!this.valeCena(m.c)) throw new Error('cena estranha'); if (m.t === 'cena') return this.chegaCena(m); return this.chegaTudo(m); }
      if (m.t === 'd') { if (!this.ligado || m.era !== this.era || m.p !== this.cena?.partida || !this.partidaB) return; if (m.n !== this.bn + this.certos.filter(c => c.t === 'd').length + 1) return this.cumprimenta(400); this.certos.push(m); this.toca(m.q); if (m.f) this.guardaF({ ...m.f, q: m.q, n: m.n }); }
    } catch (e) { this.med.recusados++; if (!this.conduz) this.cumprimenta(400); }
  }
  /* canal rápido: pode faltar, repetir e trocar a ordem */
  rapido(de, m) {
    if (!objeto(m) || !this.cena || (!this.conduz && m.r !== this.era)) return;
    try {
      if (this.junta) { this.junta.rt.push([String(de), m]); if (this.junta.rt.length > 400) this.junta.rt.shift(); return; }
      if (this.conduz) {
        const p = this.pessoa(String(de)); if (!p || !this.E || !Array.isArray(m.i)) return; let f = this.filas.get(p.id); if (!f) this.filas.set(p.id, f = new Fila());
        f.i = m.i.map(i => i | 0); f.recebe(m.n, m.l); if (m.r === this.era) f.recebeOnde(m.n, m.o, m.b);
      } else { if (String(de) !== this.lider || !this.ligado || !this.partidaB || m.p !== this.partidaB.slice(0, 4) || !Number.isInteger(m.q) || !Array.isArray(m.c)) return; this.toca(m.q); this.guardaF(m); }
    } catch { this.med.recusados++; }
  }
  para(p, m) { if (this.solo) return; const t = JSON.stringify(m).length; this.med.certos++; this.med.certosB += t; this.med.maiorCerto = Math.max(this.med.maiorCerto, t); this.manda({ k: 'para', p, m }); }
  voa(m) { if (this.solo) return; const t = JSON.stringify(m).length; this.med.rapidos++; this.med.rapidosB += t; this.med.maiorRt = Math.max(this.med.maiorRt, t); this.manda({ k: 'rt', m }); }
  cumprimenta(espera = 0) { if (this.solo || this.conduz || this.lider == null) return; if (espera && this.agora - this.oi < espera) return; this.oi = this.agora; this.para('lider', { t: 'oi', ...this.ponto(), est: this.estrelas(), pr: this.carregou, ...(this.P && this.partidaB && this.hist.length ? { h: this.passado() } : {}) }); }
  /* minhas últimas entradas: quem assume a condução refaz o que eu já vi acontecer */
  passado() { const u = this.hist.slice(-90), ids = Object.keys(u[u.length - 1].e); return { p: this.partidaB, n: this.seq, i: ids.map(id => +id.slice(1)), l: ids.map(id => junta(trecho(u, id))) }; }
  ponto() { return { era: this.era, s: this.cena?.s ?? -1, p: this.cena?.partida || '', n: this.conduz ? this.n : this.bn, q: this.conduz ? this.q : this.bq }; }
  estrelas() { return { ...this.guardadas, ...(this.cena?.mesa.estrelas || {}) }; }
  valeCena(c) { return objeto(c) && Number.isFinite(c.s) && ['mesa', 'jogo', 'fim'].includes(c.modo) && typeof c.partida === 'string' && objeto(c.mesa) && Array.isArray(c.mesa.lugares) && c.mesa.lugares.length === 6 && c.mesa.lugares.every(l => l === null || (objeto(l) && this.dados.BONECOS.some(b => b.id === l.boneco))) && !!this.acha(c.mesa.fase); }
  acha(id) { try { return this.fases.fase(id) || null; } catch { return null; } }

  // ---------- assumir a condução ----------
  assume() {
    this.ligado = false; const outros = this.gente.filter(p => p.id !== this.eu).map(p => p.id);
    this.junta = { ate: this.agora + 600, falta: new Set(outros), melhor: null, pedido: null, h: new Map(), rt: [] }; if (!outros.length) this.assumiu();
  }
  static melhor(a, b) { for (const k of ['era', 's', 'n', 'q']) { const d = (a[k] || 0) - (b[k] || 0); if (d) return d > 0; } return false; }
  ouve(de, m) { // durante a troca: junta o que cada um tem e fica com o mais novo
    const J = this.junta;
    if (m.t === 'oi') {
      J.falta.delete(de); this.somaEstrelas(m.est); if (m.pr) this.jaTem(de, m.pr); if (objeto(m.h)) J.h.set(de, m.h);
      const ponto = { era: num(m.era, 0), s: num(m.s, -1), n: num(m.n, 0), q: num(m.q, 0), de }; if (Sala.melhor(ponto, J.melhor || this.ponto())) J.melhor = ponto;
      if (!J.falta.size && !J.pedido) this.decideJunta();
    } else if (m.t === 'tenho' && J.pedido === de) { J.pedido = null; J.melhor = null; try { if (this.valeCena(m.c)) { this.chegaTudo(m, true); } } catch { this.med.recusados++; } this.assumiu(); }
  }
  decideJunta() { const J = this.junta; if (J.melhor && this.pessoa(J.melhor.de)) { J.pedido = J.melhor.de; J.ate = this.agora + 900; this.era = Math.max(this.era, J.melhor.era); this.para(J.pedido, { t: 'quero' }); } else this.assumiu(); }
  jaTem(id, partida) { this.trouxe ??= new Map(); this.trouxe.set(id, partida); }
  assumiu() {
    const J = this.junta; this.junta = null; this.era++; this.ligado = true;
    if (!this.cena) this.cena = { s: 0, modo: 'mesa', partida: '', mesa: this.mesaNova(), resultado: null };
    this.cena = { ...this.cena, s: this.cena.s + 1, mesa: { ...this.cena.mesa, estrelas: this.estrelas() } };
    if (this.cena.modo === 'jogo' && !this.E) { // eu assistia: o estado certo mais novo, com o que eu já tinha feito e quem saiu não chegou a usar
      this.engole(true); if (this.B) { this.tr = Math.max(this.bq, this.F[this.F.length - 1]?.q ?? 0); const meu = this.hist; this.hist = []; this.refaz(true); this.hist = meu; this.E = this.P; for (const i of this.fora) this.E.chao.push(i); this.q = this.s0.q; this.n = this.bn; this.preparaMestre(this.s0.a, J); if (this.cena.espera) this.espera = this.agora + 8000; } else this.cena = { ...this.cena, modo: 'mesa', partida: '' };
    }
    this.prontos = new Set(this.gente.filter(p => this.trouxe?.get(p.id) === this.cena.partida || (p.id === this.eu && this.carregou === this.cena.partida)).map(p => p.id));
    this.arruma(true);
  }
  preparaMestre(acks, J) {
    const E = this.E; this.V = null; this.evs = []; this.P = null; this.B = null; this.F = []; this.certos = []; this.fora = []; this.tr = null; this.partidaB = ''; this.filas = new Map();
    for (const c of E.coz) { this.soma[c.id] = (this.ent[c.id] || [0, 0, 0, 0]).slice(); const a = acks.get(c.id), d = this.lugares[+c.id.slice(1)]?.dono; this.vistos[c.id] = a?.length > 4 ? a.slice(1) : null; this.quem[c.id] = a && d ? 'k:' + d.k : null; if (a) this.ackDe[c.id] = a[0]; }
    // refaz o que cada um já tinha visto acontecer na própria tela e quem saiu não chegou a contar
    const meus = this.ativos(E), meuAck = acks.get(meus[0])?.[0], pend = meuAck == null ? [] : this.hist.filter(h => h.n > meuAck); let k = pend.length;
    for (const [de, h] of J?.h || []) { const a = h.p === this.cena.partida && Array.isArray(h.i) && acks.get('c' + (h.i[0] | 0)); if (!a) continue; const f = new Fila(); f.i = h.i.map(i => i | 0); f.ack = a[0]; f.recebe(h.n, h.l, 100); this.filas.set(de, f); k = Math.max(k, h.n - a[0] - 4); }
    for (const [de, m] of J?.rt || []) { const f = this.filas.get(de); if (f && Array.isArray(m.i)) f.recebe(m.n, m.l, 100); }
    const ouve = this.aoEvento; this.aoEvento = ev => { if (ev.c != null && meus.includes(ev.c)) { const i = this.previstos.findIndex(p => p.t === ev.t && p.c === ev.c); if (i >= 0) return void this.previstos.splice(i, 1); } ouve(ev, E); };
    this.adianta = true; const porLocal = l => 'c' + this.meusLugares().find(i => this.lugares[i].local === l);
    try { for (let n = 0; n < Math.min(90, k); n++) { const h = pend[n] || pend[pend.length - 1]; this.passoMestre(l => h?.e[porLocal(l)] || NADA); } } finally { this.adianta = false; this.aoEvento = ouve; this.evs = []; }
    if (pend.length < 1) for (const id of meus) this.vistos[id] = null;
  }  larga() { // eu conduzia e deixei de conduzir: guardo o estado como o certo até o novo mandar o dele
    const E = this.E, ent = {}; for (const c of E.coz) ent[c.id] = (this.soma[c.id] || [0, 0, 0, 0]).slice(); const q = this.q, n = this.n, usos = this.usos, a = this.acks(); for (const i of this.meusLugares()) { const v = this.vistos['c' + i]; if (v && String(this.quem['c' + i]).startsWith('k:')) { const k = a.findIndex(x => x[0] === i); if (k >= 0) a.splice(k, 1); a.push([i, this.seq, ...v]); } } // as entradas que já usei vão junto: quem assume continua daí
    this.E = null; this.B = E; this.ent = ent; this.bq = q; this.bn = n; this.partidaB = this.cena.partida; this.hist = []; this.certos = []; this.F = []; this.amostras = []; this.off = null; this.tr = q; this.des = {}; this.previstos = [];
    this.guardaF({ q, n, t: E.t, l: E.resta, g: E.rng, c: retrataCorpos(E, usos), v: retrataChao(E, q, true), a }); this.refaz(true);
  }

  // ---------- quem conduz: a mesa ----------
  atende(de, m) {
    if (this.junta) return this.ouve(de, m);
    if (!this.cena) return;
    if (m.t === 'oi') { this.somaEstrelas(m.est); if (m.pr && m.pr === this.cena.partida) this.carregouDe(de); return this.para(de, { t: 'tudo', ...this.tudo() }); }
    if (m.t === 'carregou') { if (m.p === this.cena.partida) this.carregouDe(de); return; }
    const p = this.pessoa(de); if (m.t !== 'pede' || !p || !objeto(m.o)) return;
    const r = this.faz(p, m.o, de === this.eu); if (r) { if (de === this.eu) this.aoErro(r); else this.para(de, { t: 'nao', erro: r }); }
  }
  /* pedidos desta pessoa: os da tela, com a forma do contrato */
  pede(o) { if (!objeto(o)) return; if (o.t === 'pausa') return this.pausa(typeof o.v === 'boolean' ? o.v : undefined); if (this.conduz) this.atende(this.eu, { t: 'pede', o }); else this.para('lider', { t: 'pede', o }); }
  pausa(v = !this.pausado) { this.pausado = !!v && this.cena?.modo === 'jogo' && this.conduz && this.gente.length < 2; this.aoMudar(this.resumo()); return this.pausado; }
  carreguei(partida) { this.carregou = partida; if (this.conduz) this.carregouDe(this.eu); else if (this.ligado) this.para('lider', { t: 'carregou', p: partida }); }
  carregouDe(id) { if (this.prontos.has(id)) return; this.prontos.add(id); this.confereBots(); this.aoMudar(this.resumo()); }
  faz(p, o, chefe) {
    const c = this.cena, L = c.mesa.lugares.slice(), meu = L.map((l, i) => (l?.dono && mesma(l.dono, p) ? i : -1)).filter(i => i >= 0), mesa = n => (this.poe({ mesa: { ...c.mesa, ...n } }), null);
    if (o.t === 'boneco') {
      const i = o.lugar | 0; if (c.modo !== 'mesa' || !L[i] || !this.dados.BONECOS.some(b => b.id === o.boneco)) return null; if (!(meu.includes(i) || (chefe && !L[i].dono))) return 'Esse lugar é de outra pessoa.';
      const k = L.findIndex(l => l?.boneco === o.boneco); if (k === i) return null; if (k >= 0) { if (L[k].dono && !meu.includes(k)) return 'Esse cozinheiro já é de outra pessoa.'; L[k] = { ...L[k], boneco: L[i].boneco }; }
      L[i] = { ...L[i], boneco: o.boneco }; return mesa({ lugares: L });
    }
    if (o.t === 'local') {
      if (o.n === 1 || o['+1'] || o.v === 1) { if (meu.length >= 4) return 'Cabem até quatro pessoas por computador.'; const i = this.vaga(L); if (i < 0) return 'A cozinha está cheia.'; const usados = meu.map(i => L[i].local); let k = 0; while (usados.includes(k)) k++; this.senta(L, i, p, k); }
      else { if (meu.length < 2) return null; const i = meu.sort((a, b) => L[a].local - L[b].local).pop(); this.levanta(L, i); }
      if (c.modo === 'mesa') this.ajeitaBots(L); mesa({ lugares: L }); this.casaCozinha(); return null;
    }
    if (!chefe) return o.t === 'mesa' && c.modo !== 'jogo' ? null : 'Só quem conduz a cozinha pode escolher isso.';
    if (o.t === 'mesa') { if (c.modo === 'mesa') return null; this.zera(); for (let i = 0; i < 6; i++) if (L[i]) { const { extra: _, ...l } = L[i]; L[i] = l; } this.poe({ modo: 'mesa', partida: '', resultado: null, mesa: { ...c.mesa, lugares: L } }); this.arruma(); return null; }
    if (o.t === 'fase') return this.acha(o.id) && c.modo !== 'jogo' ? mesa({ fase: o.id }) : null;
    if (o.t === 'dificuldade') return ['calma', 'normal', 'brava'].includes(o.v) && c.modo !== 'jogo' ? mesa({ dificuldade: o.v }) : null;
    if (o.t === 'ajudantes') {
      if (c.modo !== 'mesa') return null; const n = num(o.n, 0, 5) | 0, nivel = [0, 1, 2].includes(o.nivel) ? o.nivel : 1; let tem = 0;
      for (let i = 0; i < 6; i++) if (L[i] && !L[i].dono) { if (tem < n) { L[i] = { ...L[i], bot: nivel }; tem++; } else L[i] = null; }
      for (let i = 0; i < 6 && tem < n; i++) if (!L[i]) { L[i] = { boneco: this.livre(L), dono: null, local: 0, bot: nivel }; tem++; }
      return mesa({ lugares: L, escolheu: true, nivel });
    }
    if (o.t === 'comecar' || o.t === 'denovo') { if (c.modo === 'jogo' && o.t === 'comecar') return null; return this.comeca(c.mesa); }
    if (o.t === 'proxima') { const F = this.fases.FASES.map(f => f.id ?? f), i = F.indexOf(c.mesa.fase), prox = F[(i + 1) % F.length]; return this.acha(prox) ? this.comeca({ ...c.mesa, fase: prox }) : null; }
    return null;
  }
  livre(L) { const q = this.dados.BONECOS.filter(b => !L.some(l => l?.boneco === b.id)); return q[this.sorte() % q.length].id; }
  mesaNova() { const F = this.fases.FASES; return { lugares: [null, null, null, null, null, null], fase: F[0].id ?? F[0], dificuldade: 'normal', estrelas: this.estrelas() }; }
  vaga(L) { let i = this.cena.modo === 'mesa' ? L.indexOf(null) : L.findIndex(l => l && !l.dono); if (i < 0) i = this.cena.modo === 'mesa' ? L.findIndex(l => l && !l.dono) : L.indexOf(null); return i; }
  senta(L, i, p, local) { const jogo = this.cena.modo !== 'mesa'; L[i] = { ...(L[i] || { boneco: this.livre(L), ...(jogo ? { extra: true } : {}) }), dono: { id: p.id, k: p.k, nome: p.nome }, local, bot: null }; }
  levanta(L, i) { L[i] = this.cena.modo === 'mesa' || L[i].extra ? null : { ...L[i], dono: null, local: 0, bot: 1 }; }
  ajeitaBots(L) { // até alguém escolher, quem está só ganha um ajudante, e com mais gente ninguém
    if (this.cena.mesa.escolheu) return; const gente = L.filter(l => l?.dono).length; const b = L.findIndex(l => l && !l.dono);
    if (gente > 1) L.forEach((l, i) => { if (l && !l.dono) L[i] = null; }); else if (gente === 1 && b < 0) { const i = L.indexOf(null); L[i] = { boneco: this.livre(L), dono: null, local: 0, bot: 1 }; }
  }
  somaEstrelas(e) { if (!objeto(e)) return; for (const k of Object.keys(e).slice(0, 40)) if (this.acha(k) && e[k] >= 1 && e[k] <= 3) { const v = e[k] | 0; if (!(this.guardadas[k] >= v)) this.guardadas[k] = v; if (this.cena && !(this.cena.mesa.estrelas?.[k] >= v)) this.cena = { ...this.cena, mesa: { ...this.cena.mesa, estrelas: { ...this.cena.mesa.estrelas, [k]: v } } }; } }
  poe(novo) { this.cena = { ...this.cena, ...novo, s: this.cena.s + 1 }; this.para('*', { t: 'cena', era: this.era, q: this.q, c: this.cena }); this.mostra(); }
  /* põe cada pessoa no seu lugar: quem voltou retoma o seu, quem chegou assume um ajudante ou um lugar vazio, e quem saiu deixa um ajudante */
  arruma(tudo) {
    if (!this.cena) return; const c = this.cena, L = c.mesa.lugares.slice(), donos = [];
    for (const l of L) if (l?.dono && !donos.some(d => mesma(d, l.dono) && d.nome === l.dono.nome)) donos.push(l.dono);
    const { em, sobra } = acomoda(donos, this.gente);
    for (let i = 0; i < 6; i++) { const l = L[i]; if (!l?.dono) continue; const p = em[donos.findIndex(d => mesma(d, l.dono) && d.nome === l.dono.nome)]; if (p) L[i] = { ...l, dono: { id: p.id, k: p.k, nome: p.nome } }; else this.levanta(L, i); }
    for (const p of sobra) { const i = this.vaga(L); if (i < 0) break; this.senta(L, i, p, 0); }
    if (c.modo === 'mesa') this.ajeitaBots(L);
    for (const id of this.filas.keys()) if (!this.pessoa(id)) this.filas.delete(id); for (const id of this.prontos) if (!this.pessoa(id)) this.prontos.delete(id);
    this.cena = { ...c, s: c.s + 1, mesa: { ...c.mesa, lugares: L } }; this.casaCozinha();
    if (tudo && c.modo === 'jogo') this.para('*', { t: 'tudo', ...this.tudo() }); else this.para('*', { t: 'cena', era: this.era, q: this.q, c: this.cena });
    this.mostra(); if (this.gente.length > 1 && this.pausado) this.pausa(false);
  }
  /* a cozinha acompanha a mesa quando alguém entra ou sai no meio */
  casaCozinha() {
    if (this.cena.modo !== 'jogo' || !this.E) return;
    this.lugares.forEach((l, i) => { const id = 'c' + i, tem = this.E.coz.some(c => c.id === id); if (l && !tem) this.motor.entra(this.E, this.fase, this.cozinheiro(l, i)); else if (!l && tem) { this.motor.sai(this.E, id, this.fase); delete this.soma[id]; delete this.vistos[id]; delete this.quem[id]; delete this.ackDe[id]; } });
    this.confereBots();
  }
  cozinheiro(l, i) { return { id: 'c' + i, nome: l.dono ? l.dono.nome + (l.local ? ' ' + (l.local + 1) : '') : this.dados.BONECOS.find(b => b.id === l.boneco).nome, boneco: l.boneco, cor: this.dados.CORES[i], bot: l.dono ? null : l.bot ?? 1 }; }
  /* quem ainda está carregando fica com um ajudante no lugar até chegar */
  confereBots() {
    if (!this.E) return; if (this.eu && this.carregou && this.carregou === this.cena.partida) this.prontos.add(this.eu); // conduzo e mudei de id: ninguém me avisa que já carreguei, e um ajudante tomaria o meu boneco
    const largou = this.espera && this.gente.every(p => this.prontos.has(p.id)); if (largou) this.espera = 0;
    for (const c of this.E.coz) { const i = +c.id.slice(1), l = this.lugares[i]; if (!l) continue; const p = l.dono && this.donoDe(l.dono), k = this.cozinheiro(l, i); let bot = p && (this.espera || this.prontos.has(p.id)) ? null : l.bot ?? 1;
      if (p && bot != null && c.bot == null && !this.semAceite) { const t = this.falta[c.id] ||= this.agora; if (this.agora - t < 1200) { bot = null; this.graca = t + 1200; } } else delete this.falta[c.id]; // só mudou de id? O boneco espera um instante antes de um ajudante sair andando com ele
      if (c.bot !== bot || c.nome !== k.nome) this.motor.entra(this.E, this.fase, { ...k, bot }); }
    if (largou) this.poe({ espera: false });
  }
  comeca(mesa) {
    const f = this.acha(mesa.fase); if (!f) return 'Essa fase não abriu.'; const partida = this.sorte().toString(36) + this.sorte().toString(36), L = mesa.lugares.map(l => { if (!l) return null; const { extra: _, ...r } = l; return r; });
    this.zera(); this.fase = f; this.E = this.motor.criaPartida({ semente: this.sorte(), fase: f, modo: mesa.fase === 'semfim' ? 'semfim' : 'campanha', dificuldade: mesa.dificuldade, cozinheiros: L.map((l, i) => l && this.cozinheiro(l, i)).filter(Boolean) });
    this.prontos.clear(); this.pausado = false; this.espera = this.agora + 20000; this.cena = { ...this.cena, s: this.cena.s + 1, modo: 'jogo', espera: true, partida, mesa: { ...mesa, lugares: L }, resultado: null }; this.confereBots();
    this.para('*', { t: 'tudo', ...this.tudo() }); this.mostra(); return null;
  }
  tudo() { // recado completo: vale sozinho
    const o = { era: this.era, c: this.cena }; let E = this.E, q = this.q, n = this.n, ent = this.soma, usos = this.usos, a = this.acks();
    if (!this.conduz) { this.engole(true); E = this.B; q = this.bq; n = this.bn; ent = this.ent; usos = {}; const s = this.s0; a = s ? [...s.a].map(([id, v]) => [+id.slice(1), ...v]) : []; if (s && E) for (const c of E.coz) usos[c.id] = { u: s.c.get(c.id)?.u }; }
    if (this.cena.modo !== 'jogo' || !E) return o; const V = this.conduz ? (this.V ||= { E: vista(E), ent: clona(ent) }) : { E: vista(E), ent: clona(ent) };
    return { ...o, q, n, E: V.E, ent: V.ent, f: { t: semExato.v ? arred(E.t) : E.t, l: semExato.v ? arred(E.resta) : E.resta, g: E.rng, c: retrataCorpos(E, usos), v: retrataChao(E, q, true), a } };
  }

  // ---------- quem conduz: o passo ----------
  acks() { const o = []; this.lugares.forEach((l, i) => { if (!l?.dono) return; const p = this.donoDe(l.dono), f = p && this.filas.get(p.id); const n = f?.ack ?? this.ackDe['c' + i]; if (n != null) { this.ackDe['c' + i] = n; o.push([i, n, ...(this.vistos['c' + i] || [])]); } }); return o; } // sem fila (id novo), vale a última que usei
  /* de contadores de alguém para os do motor: quem troca de mãos recomeça a contar sem apertar nada */
  conta(id, quem, e, zero) {
    const s = this.soma[id] ||= [0, 0, 0, 0]; if (this.quem[id] !== quem) { this.quem[id] = quem; this.vistos[id] = zero ? [0, 0, 0, 0] : null; }
    const v = this.vistos[id]; if (v) CONTA.forEach((k, i) => { const d = e[k] - v[i]; if (d > 0) s[i] += Math.min(d, 3); }); this.vistos[id] = CONTA.map(k => e[k]);
    return { x: e.x, z: e.z, u: e.u, p: s[0], d: s[1], s: s[2], j: s[3], a: e.a };
  }
  passoMestre(ler) {
    if (this.graca && this.agora > this.graca) { this.graca = 0; this.confereBots(); }
    const E = this.E, ents = {}, tirou = new Map();
    for (const c of E.coz) {
      const l = this.lugares[+c.id.slice(1)], p = l?.dono && c.bot == null ? this.donoDe(l.dono) : null; let e;
      if (p && p.id === this.eu) e = this.conta(c.id, 'k:' + p.k, afina(ler(l.local)));
      else if (p) {
        const f = this.filas.get(p.id); if (f && !tirou.has(p.id)) tirou.set(p.id, f.tira()); let r = tirou.get(p.id)?.[f.i?.indexOf(+c.id.slice(1)) ?? 0]; const s = this.soma[c.id] ||= [0, 0, 0, 0];
        if (r && f.seco >= 2 && !this.semAceite) r = { ...r, x: 0, z: 0 }; // faltam pacotes: a posição de verdade vem logo; adivinhar o passo podia derrubar o boneco num buraco
        e = r ? this.conta(c.id, 'k:' + p.k, r) : { ...NADA, p: s[0], d: s[1], s: s[2], j: s[3] };
      } else {
        let r = NADA; try { r = afina(this.pensa(E, this.fase, c.id, this.memo[c.id] ||= {}, c.bot ?? 1)); } catch (x) { if (!this.erroBot) { this.erroBot = true; console.error('ajudante', x); } }
        e = this.conta(c.id, 'bot', r, true);
      }
      ents[c.id] = e; if (p && p.id !== this.eu && !this.semAceite && (c.bp > 0 || e.p !== c.cp)) this.apruma(E, c, e);
    }
    this.usos = ents; this.lembra(E); const evs = this.motor.passo(E, this.fase, ents) || []; this.q++; if (!this.adianta) this.adota(evs);
    for (const ev of evs) { if (ev.combo > (this.maiorCombo || 0)) this.maiorCombo = ev.combo; this.evs.push(ev); this.aoEvento(ev, E); }
    if (this.adianta) return; if (this.q % CADA === 0) this.transmite();
    if (E.etapa === 'fim' && this.cena.modo === 'jogo') this.acaba();
  }
  /* onde quem está longe se viu neste passo, se dá para acreditar */
  visto(E, c) {
    const i = +c.id.slice(1), l = this.lugares[i], p = l?.dono && this.donoDe(l.dono), f = p && p.id !== this.eu && this.filas.get(p.id), o = f && f.onde?.get(f.ack)?.[f.i.indexOf(i)];
    return o && !o.caiu && o.voa == null && !c.voo && o.tonto === c.tonto > 0 && !(c.caiu > 0) && o.b > (this.trava[c.id] ?? -1) && (o.mv || null) === (c.mv || null) ? o : null;
  }
  /* ele apertou PEGAR: o motor escolhe o alvo depois de andar e de separar os corpos. Acho a partida que faz o passo terminar onde ele se viu, senão um empurrão que só existe aqui muda o alvo */
  apruma(E, c, e) {
    const o = this.visto(E, c); if (!o) return; const g = { ...c }; let dx = 0, dz = 0;
    for (let k = 0; k < 4; k++) {
      Object.assign(c, g); c.x = g.x + dx; c.z = g.z + dz; this.motor.move(E, this.fase, c, e, 1 / HZ); const ex = o.x - c.x, ez = o.z - c.z, bom = (c.mv || null) === (g.mv || null);
      Object.assign(c, g); if (!bom) return; if (Math.hypot(ex, ez) < .004) { c.x = g.x + dx; c.z = g.z + dz; return; } dx += ex; dz += ez; if (Math.hypot(dx, dz) > .5) return;
    }
  }
  /* um passo previsto. Dos outros eu não adivinho gesto nenhum: não pegam, não largam, não arremessam nem são atropelados aqui; isso só vem de quem conduz */
  preve(P, ents, meus) {
    if (this.semAceite) return this.motor.passo(P, this.fase, ents); const L = [];
    for (const c of P.coz) if (!meus.includes(c.id)) { L.push(c, c.imu || 0); c.bp = 0; c.imu = 9; const e = ents[c.id]; if (e) { e.p = c.cp ?? e.p; if (c.mira > 0) e.u = 1; } }
    const evs = this.motor.passo(P, this.fase, ents); for (let i = 0; i < L.length; i += 2) L[i].imu = Math.max(0, L[i + 1] - 1 / HZ); return evs;
  }
  /* quem está longe já viu o próprio boneco andar: fico com a posição que ele viu, se ela é possível e se ele já sabe da última queda ou tonteira */
  adota(evs) {
    const E = this.E; for (const c of E.coz) {
      const tonto = c.tonto > 0; if (c.caiu > 0 || tonto !== !!this.zonzo[c.id]) this.trava[c.id] = this.q; this.zonzo[c.id] = tonto; if (c.caiu > 0 || c.bot != null) continue;
      const i = +c.id.slice(1), l = this.lugares[i], p = l?.dono && this.donoDe(l.dono); if (!p || p.id === this.eu) continue; const f = this.filas.get(p.id), o = f?.onde?.get(f.ack)?.[f.i.indexOf(i)];
      if (!o || (o.tonto !== tonto && !o.caiu) || o.b <= (this.trava[c.id] ?? -1) || (o.mv != null && !(this.fase.moveis || []).some(m => m.id === o.mv))) continue;
      const A = this.motor.mundoDe(E, this.fase, c), ax = A.x, az = A.z, B = this.motor.mundoDe(E, this.fase, o); if (!(Math.hypot(B.x - ax, B.z - az) < (c.imu > 0 ? 99 : LONGE))) continue; // acabou de voltar da queda: vale o lugar onde a própria pessoa se viu voltar
     
      if (!this.pulo(c, o, evs)) continue;
      c.x = o.x; c.z = o.z; c.mv = o.mv; if (o.ang != null) c.ang = o.ang; if (o.v) f.ultV = o.v; if (o.v || (f.ultV && evs.some(e => e.t === 'esbarra' && e.o === c.id))) [c.vx, c.vz] = f.ultV;
    }
  }
  /* na cama elástica as duas telas decidem o pulo sozinhas, e quase sempre no mesmo passo. Um passo de diferença na saída ou no pouso não conta; além disso vale o que a pessoa viu.
     Devolve se a posição dela pode ser usada */
  pulo(c, o, evs) {
    if (o.voa == null && !c.voo) return true; const v = c.voo;
    if (o.voa == null) { if (v.t < .12 && Math.hypot(o.x - v.x0, o.z - v.z0) < .5) return false; c.voo = null; c.pul = pousou(v, o.x, o.z) ? .35 : 0; return true; }
    const t = Math.max(0, Math.min(1, o.voa)), x1 = o.x + o.vv[0] * (1 - t) * VOO, z1 = o.z + o.vv[1] * (1 - t) * VOO;
    if (v) { if (Math.hypot(v.x1 - x1, v.z1 - z1) > .4) return false; v.t = t; return true; }
    if (t > .88 || !this.camas()) return false; /* aqui já pousou */
    const m = [Math.floor(x1) + .5, Math.floor(z1) + .5]; c.voo = { x0: m[0] - o.vv[0] * VOO, z0: m[1] - o.vv[1] * VOO, x1: m[0], z1: m[1], t }; c.corre = c.mira = 0; c.acao = ''; if (!evs.some(e => e.t === 'pula' && e.c === c.id)) this.evs.push({ t: 'pula', x: c.voo.x0, z: c.voo.z0, c: c.id }); return true;
  }
  camas() { const L = this.fase.legenda || {}; for (const k in L) if (L[k]?.pula) return true; return false; }
  lembra(E) { const a = this.ant; a.clear(); for (const c of E.coz) a.set(c.id, { x: c.x, z: c.z, ang: c.ang, mv: c.mv, mira: c.mira, vt: c.voo ? c.voo.t : null }); for (const i of E.chao) a.set(i.id, { x: i.x, y: i.y, z: i.z, mv: i.mv }); this.antT = E.t; }
  transmite() {
    if (this.gente.length < 2) { this.evs.length = 0; if (this.V) { this.V = null; this.n++; } return; }
    const E = this.E, W = { E: vista(E), ent: clona(this.soma) }, f = {}, a = this.acks();
    if (!this.V) { this.V = W; this.evs.length = 0; return this.para('*', { t: 'tudo', ...this.tudo() }); }
    const d = difere(this.V, W, f), duro = f.duro || this.evs.length; this.passosMoles++;
    if (d && f.duro || this.passosMoles * CADA >= MOLE && d) {
      this.n++; this.V = W; this.passosMoles = 0;
      this.para('*', { t: 'd', era: this.era, p: this.cena.partida, q: this.q, n: this.n, d, ...(this.evs.length ? { ev: this.evs.map(e => enxuga(e)) } : {}), f: { t: semExato.v ? arred(E.t) : E.t, l: semExato.v ? arred(E.resta) : E.resta, g: E.rng, c: retrataCorpos(E, this.usos), v: retrataChao(E, this.q, true), a } }); this.evs.length = 0;
      if (this.q % (CADA * 2)) return; // o retrato já foi junto
    } else if (duro) { this.n++; this.para('*', { t: 'd', era: this.era, p: this.cena.partida, q: this.q, n: this.n, ev: this.evs.map(e => enxuga(e)) }); this.evs.length = 0; }
    this.voa({ r: this.era, p: this.cena.partida.slice(0, 4), q: this.q, n: this.n, t: semExato.v ? arred(E.t) : E.t, l: semExato.v ? arred(E.resta) : E.resta, g: E.rng, c: retrataCorpos(E, this.usos), v: retrataChao(E, this.q), a });
  }
  acaba() {
    this.transmite(); const E = this.E, m = this.cena.mesa, estrelas = num(E.estrelas, 0, 3) | 0, antes = m.estrelas?.[m.fase] || 0;
    const resultado = { fase: m.fase, modo: E.modo, estrelas, pontos: E.pontos, metas: E.metas, entregues: E.entregues, perdidos: E.perdidos, melhorCombo: this.maiorCombo || 0, recorde: estrelas > antes, coz: E.coz.map(c => ({ id: c.id, nome: c.nome, boneco: c.boneco, cor: c.cor, bot: c.bot, st: enxuga(c.st || {}) })) };
    if (estrelas > antes) this.guardadas[m.fase] = estrelas;
    this.poe({ modo: 'fim', resultado, mesa: { ...m, estrelas: { ...m.estrelas, ...(estrelas > antes ? { [m.fase]: estrelas } : {}) } } });
    if (this.contou !== this.cena.partida) { this.contou = this.cena.partida; const vistos = new Set(); this.manda({ k: 'fim', pontos: E.pontos, estrelas, fase: this.fase.nome, r: this.lugares.filter(Boolean).map((l, i) => { const p = l.dono && this.donoDe(l.dono), repete = p && vistos.has(p.id); if (p) vistos.add(p.id); return { id: p && !repete ? p.id : '', name: l.dono?.nome || resultado.coz[i]?.nome || '', pos: estrelas ? 1 : 3, bot: !p || repete }; }) }); }
  }

  // ---------- quem não conduz: receber ----------
  chegaCena(m) {
    this.era = m.era; if (!this.ligado) { this.ligado = true; }
    if (m.c.modo === 'jogo' && m.c.partida !== this.partidaB) { this.cena = m.c; return this.cumprimenta(300); } // falta o estado: vem no recado completo
    if (this.partidaB && m.c.partida === this.partidaB && this.bn + 1 && (this.certos.length || m.c.modo === 'fim')) this.certos.push({ t: 'cena', q: m.q, c: m.c, em: this.agora }); else this.veste(m.c);
  }
  veste(c) { if (this.cena && c.s < this.cena.s && c.partida === this.cena.partida && this.ligado && c.modo === this.cena.modo) return; const mudou = this.cena?.modo !== c.modo; this.cena = c; for (const k in c.mesa.estrelas || {}) if (!(this.guardadas[k] >= c.mesa.estrelas[k])) this.guardadas[k] = c.mesa.estrelas[k]; if (c.modo === 'mesa' && mudou) this.zera(); this.mostra(); }
  chegaTudo(m, calado) {
    if (m.c.modo === 'jogo') {
      if (!objeto(m.E) || !Array.isArray(m.E.coz) || !Array.isArray(m.E.est) || !Array.isArray(m.E.chao) || !objeto(m.f) || !Number.isInteger(m.q)) throw new Error('estado estranho');
      const outra = m.c.partida !== this.partidaB, relogio = !outra && m.era === this.era && this.off != null, guarda = { hist: this.hist, des: this.des, previstos: this.previstos, P: this.P, tr: this.tr, off: this.off, am: this.amostras }; this.zera(); const f = this.acha(m.c.mesa.fase);
      if (!outra) { this.hist = guarda.hist; this.previstos = guarda.previstos; this.P = guarda.P; this.des = guarda.des; }
      this.fase = f; this.partidaB = m.c.partida; this.B = clona(m.E); this.ent = clona(m.ent || {}); this.bn = m.n; this.bq = m.q; this.tr = m.q; this.era = m.era; this.ligado = true; this.cena = m.c;
      this.guardaF({ ...m.f, q: m.q, n: m.n }); this.corpos(this.B, this.F[0]); if (relogio) { this.amostras = guarda.am; this.off = guarda.off; this.tr = guarda.tr; } if (!calado) { this.toca(m.q); if (!relogio) this.tr = m.q - 6; }
      this.refaz(outra); if (!calado) { if (this.carregou === m.c.partida) this.para('lider', { t: 'carregou', p: this.carregou }); this.mostra(); }
    } else { this.era = m.era; this.ligado = true; if (calado) this.cena = m.c; else { this.zera(); this.cena = null; this.veste(m.c); } }
  }
  /* relógio: o pacote que chegou mais depressa diz que horas são lá; o balanço diz quanto atraso guardar */
  toca(q) {
    if (this.lt >= q && this.lt - q < 60) { /* repetido ou fora de ordem também conta como amostra */ } this.lt = q;
    const A = this.amostras, v = this.agora - q * 1000 / HZ; A.push([this.agora, v]); while (A.length > 1 && A[0][0] < this.agora - 2500) A.shift();
    const ult = A.slice(-6); let m = Infinity, M = -Infinity; for (const [, x] of A) { if (x < m) m = x; if (x > M) M = x; }
    if (ult.length === 6) { const u = Math.min(...ult.map(x => x[1])); if (u - m > 220) { this.amostras = ult; m = u; M = Math.max(...ult.map(x => x[1])); } } // quem conduz engasgou: o relógio de lá atrasou de vez
    this.ouvi = this.agora; this.off = m; this.atraso = Math.max(80, Math.min(230, M - m + 38));
  }
  guardaF(m) {
    if (this.F.some(f => f.q === m.q) || m.q < this.bq - 60) return; const f = { q: m.q, n: m.n, t: num(m.t), l: num(m.l), g: Number.isInteger(m.g) ? m.g : null, c: leCorpos(m.c), v: leChao(m.v), a: new Map() }; if (!f.c.size) return;
    if (Array.isArray(m.a)) for (const v of m.a.slice(0, 6)) if (Array.isArray(v)) f.a.set('c' + (v[0] | 0), v.slice(1, 6).map(x => num(x) | 0));
    let i = this.F.length; while (i > 0 && this.F[i - 1].q > f.q) i--; this.F.splice(i, 0, f); if (this.F.length > 60) this.F.shift();
  }
  /* aplica o que já está na hora (ou tudo); diz se algo mudou de verdade */
  engole(tudo) {
    let mudou = false; if (!this.B) return false;
    while (this.certos.length) {
      const m = this.certos[0]; if (!tudo && m.q > this.tr && !(m.em != null && this.agora - m.em > 500)) break; this.certos.shift();
      if (m.t === 'cena') { this.veste(m.c); if (!this.B) return true; continue; }
      this.bn = m.n;
      if (m.d) { this.bq = m.q; const W = remenda({ E: this.B, ent: this.ent }, m.d); if (!objeto(W.E) || !Array.isArray(W.E.coz) || !Array.isArray(W.E.est)) throw new Error('recado estragado'); this.B = W.E; this.ent = W.ent; mudou = true; const f = this.F.find(f => f.q === m.q); if (f) this.corpos(this.B, f); }
      if (Array.isArray(m.ev)) for (const ev of m.ev) if (objeto(ev)) this.chegaEvento(ev);
    }
    return mudou;
  }
  chegaEvento(ev) {
    if (ev.t === 'esbarra' && !this.semAceite && this.P && this.ativos(this.P).includes(ev.o)) { const s = this.retratoAte(this.tr) || this.s0, a = s?.c.get(ev.c), b = s?.c.get(ev.o), eu = this.P.coz.find(c => c.id === ev.o); if (a && b && !(eu.imu > 0)) { const A = this.motor.mundoDe(this.P, this.fase, a), ax = A.x, az = A.z, B = this.motor.mundoDe(this.P, this.fase, b), h = Math.hypot(B.x - ax, B.z - az) || 1; this.tranco[ev.o] = [(B.x - ax) / h, (B.z - az) / h]; } }
    if (ev.c != null && this.meus().includes(ev.c)) { const i = this.previstos.findIndex(p => p.t === ev.t && p.c === ev.c); if (i >= 0) { this.previstos.splice(i, 1); return; } }
    this.aoEvento(ev, this.P || this.B);
  }
  corpos(E, f, menos) {
    E.t = f.t; E.resta = f.l; for (const c of E.coz) { const r = f.c.get(c.id); if (!r) { for (const k of CORPO) c[k] ??= 0; c.voo ??= null; continue; } if (menos?.has(c.id)) continue; veste(c, r); }
    for (const c of E.coz) c.ac ??= 0; if (f.g != null) E.rng = f.g;
    for (const i of E.chao) { const r = f.v.get(i.id); if (r) Object.assign(i, r); else for (const k of FORA_CHAO) i[k] ??= 0; if (i.voo) { const v = i.voo, d = Math.hypot(v.x1 - v.x0, v.z1 - v.z0); if (d > 0) v.t = Math.min(1, Math.hypot(i.x - v.x0, i.z - v.z0) / d); } }
  }

  // ---------- quem não conduz: prever ----------
  retratoAte(q, n = Infinity) { let r = null; for (const f of this.F) { if (f.q > q) break; if (f.n <= n) r = f; } return r; }
  /* o empurrão que acabei de levar, no referencial do meu boneco */
  empurra(P, t) { for (const id in t || {}) { const c = P.coz.find(c => c.id === id); if (!c || c.caiu > 0) continue; const a = c.mv != null ? this.motor.mundoDe(P, this.fase, c).a || 0 : 0, k = Math.cos(a), s = Math.sin(a), [nx, nz] = t[id]; c.vx += (nx * k - nz * s) * EMPURRA; c.vz += (nx * s + nz * k) * EMPURRA; } }
  veste1(P, pos) { for (const c of P.coz) { const p = pos?.[c.id]; if (p) { c.x = p[0]; c.z = p[1]; c.mv = p[2]; c.vx = p[3]; c.vz = p[4]; c.ang = p[5]; c.voo = voa1(p[8]); c.pul = p[9] || 0; } } }
  refaz(sem, host) { // P = estado certo + minhas entradas que ainda não foram usadas
    const s = this.retratoAte(Math.max(this.tr ?? 0, this.bq), this.bn) || this.F[0], velho = this.P; if (!s || !this.B) return; this.s0 = s; this.med.refaz++;
    const P = clona(this.B), meus = this.ativos(P), ack = s.a.get(meus[0])?.[0], base = this.F.find(f => f.q === this.bq), em = new Map(this.hist.map(h => [h.n, h])); this.corpos(P, base || s);
    // o que corre sozinho (fogo, panela, corte) anda da hora do estado certo até a hora do retrato
    if (base) for (let k = Math.min(60, s.q - this.bq); k > 0; k--) { const e = ack != null && em.get(ack - k + 1)?.e, o = this.entradas(P, {}, s, []); for (const id of meus) if (e?.[id]) { o[id].x = e[id].x; o[id].z = e[id].z; o[id].u = e[id].u; o[id].a = e[id].a; } if (sem) this.motor.passo(P, this.fase, o); else this.preve(P, o, meus); this.med.refeitos++; }
    this.corpos(P, s); this.fora = []; const idm = new Set(meus), fio = !this.semAceite && !sem && !host; if (fio) this.veste1(P, (ack != null ? em.get(ack) : this.hist[this.hist.length - 1])?.pos);
    P.chao = P.chao.filter(i => { if (!voando(i) || idm.has(i.de)) return true; this.fora.push(i); return false; }); // o que os outros jogaram voa no tempo dos outros
    this.P = P; this.fila = 0; this.lembra(P);
    if (ack != null) { for (const h of this.hist) { if (h.n <= ack) continue; this.lembra(P); if (h.tr) this.empurra(P, h.tr); this.preve(P, this.entradas(P, h.e, s, meus), meus); if (fio && h.pos) this.veste1(P, h.pos); h.pos = this.onde(P, meus); this.fila++; this.med.refeitos++; } while (this.hist.length && this.hist[0].n <= ack - 60) this.hist.shift(); }
    if (velho && !sem) for (const id of meus) {
      const a = velho.coz.find(c => c.id === id), b = P.coz.find(c => c.id === id); if (!a) continue; let dx = a.x - b.x, dz = a.z - b.z;
      if (a.mv !== b.mv) { const A = this.motor.mundoDe(velho, this.fase, a), M = this.motor.mundoDe(P, this.fase, b); dx = A.x - M.x; dz = A.z - M.z; }
      if (!this.semAceite && a.caiu > 0) { this.des[id] = { x: 0, z: 0 }; continue; } // eu estava no fundo d'água: ninguém vê a troca, o boneco só reaparece
      const m = Math.hypot(dx, dz); this.med.corr += m; this.med.corrN++; this.med.corrMax = Math.max(this.med.corrMax, m); if (m < 1e-4) continue; this.aoCorrigir?.(m, id, P, s, a);
      const d = this.des[id] ||= { x: 0, z: 0 }; d.x += dx; d.z += dz; if (Math.hypot(d.x, d.z) > 3.2 || !!a.caiu !== !!b.caiu) { this.med.pulos++; d.x = d.z = 0; }
    }
  }
  onde(P, meus) { const o = {}; for (const c of P.coz) if (meus.includes(c.id)) o[c.id] = [c.x, c.z, c.mv, c.vx, c.vz, c.ang, c.caiu > 0, c.tonto > 0, voa1(c.voo), c.pul || 0]; return o; }
  /* minhas: {id: entrada}. Os contadores viajam como diferença: o que o motor já viu (ent) mais o que apertei depois da última entrada usada */
  entradas(P, minhas, s, meus) {
    const o = {}, usado = {};
    for (const c of P.coz) {
      const e = this.ent[c.id] || [0, 0, 0, 0]; if (!meus.includes(c.id)) { o[c.id] = { x: 0, z: 0, u: s?.c.get(c.id)?.u || 0, p: e[0], d: e[1], s: e[2], j: e[3] }; continue; }
      const m = minhas[c.id] || NADA, a = this.partida0(s, c.id, m, e), v = CONTA.map((q, i) => e[i] + Math.min(3, Math.max(0, m[q] - a[i])));
      usado[c.id] = v; (this.ultUso ||= {})[c.id] = { m: CONTA.map(q => m[q]), v, p: this.partidaB }; o[c.id] = { x: m.x, z: m.z, u: m.u, p: v[0], d: v[1], s: v[2], j: v[3], a: m.a };
    }
    if (meus.length) this.usado = usado; return o;
  }
  /* de onde contar os meus toques neste retrato. Se quem conduz ainda não me conta (acabou de assumir, mudei de id), acho pelo que o motor de lá já viu; zero ali viraria toque que ninguém deu */
  partida0(s, id, m, e) {
    const r = s?.a.get(id); if (r?.length > 4) return r.slice(1); const z = s ? s.z ||= {} : {}; if (z[id]) return z[id];
    const u = this.ultUso?.[id]; return z[id] = u && u.p === this.partidaB ? u.m.map((x, i) => x - Math.min(3, Math.max(0, u.v[i] - e[i]))) : CONTA.map(q => m[q]);
  }
  passoMeu(ler) {
    const P = this.P, meus = this.ativos(P), e = {}; for (const id of meus) e[id] = afina(ler(this.lugares[+id.slice(1)].local));
    this.seq++; const h = { n: this.seq, e, pos: null }; for (const id in this.tranco) { h.tr = this.tranco; this.empurra(P, h.tr); this.tranco = {}; break; } this.hist.push(h); if (this.hist.length > HIST) this.hist.shift();
    this.lembra(P); for (const c of P.coz) if (!meus.includes(c.id)) { const r = this.corpoEm(c.id); if (r) veste(c, r); }
    const evs = this.preve(P, this.entradas(P, e, this.s0, meus), meus) || []; h.pos = this.onde(P, meus);
    if (this.previstos.length) this.previstos = this.previstos.filter(p => this.agora - p.em < 2500);
    for (const ev of evs) if (ev.c != null && meus.includes(ev.c)) { this.previstos.push({ t: ev.t, c: ev.c, em: this.agora }); this.aoEvento(ev, P); }
    if (meus.length && this.seq % CADA === 0) { const u = this.hist.slice(-LIM.gente); this.voa({ r: this.era, n: this.seq, i: meus.map(id => +id.slice(1)), l: meus.map(id => junta(trecho(u, id))), ...(this.semAceite ? {} : { b: this.ref | 0, o: meus.map(id => this.relata(id)) }) }); }
  }
  relata(id) { const H = this.hist, u = H[H.length - 1].pos?.[id]; if (!u) return 0; const queda = u[6]; /* caí na minha tela: conto onde, e a falta de chão ali derruba o boneco também em quem conduz */ let x = mil(u[0]), z = mil(u[1]); const o = [u[2] ?? 0, queda ? 2 : u[7] ? 1 : u[8] ? 3 : 0, Math.round(u[3] * 100), Math.round(u[4] * 100), u[8] ? Math.round(u[8].t * 1e4) : Math.round(u[5] * 100), x, z]; for (let i = 2; i <= 6; i++) { const p = H[H.length - i]?.pos?.[id]; if (!p || p[2] !== u[2] || p[6] !== queda || p[7] !== u[7] || !p[8] !== !u[8]) break; const a = mil(p[0]), b = mil(p[1]); o.push(a - x, b - z); x = a; z = b; } return o; }
  /* o retrato certo conta outra história do meu boneco? Diferença curta é só recado a caminho; a que dura é de verdade */
  desmente(s) {
    let r = 0; for (const id of this.ativos(this.P)) { const c = s.c.get(id), n = s.a.get(id)?.[0], p = n != null && this.hist.find(h => h.n === n)?.pos?.[id]; if (!c) continue; if (!p) { r = Math.max(r, 1); continue; }
      const estado = p[6] !== c.caiu > 0 || p[7] !== c.tonto > 0; if (estado) r = 3; else { const A = this.motor.mundoDe(this.P, this.fase, { mv: p[2], x: p[0], z: p[1] }), ax = A.x, az = A.z, B = this.motor.mundoDe(this.P, this.fase, c); const d = Math.hypot(B.x - ax, B.z - az); this.med.desvio += d; this.med.desvioN++; this.med.desvioMax = Math.max(this.med.desvioMax, d); if (d > .4) this.med.desvioG++; if (d > .02) r = Math.max(r, 2); } }
    if (r !== 3) this.ref = s.q; if (r < 2) { this.duvida = null; return r === 1 && this.agora - (this.ultRefaz || 0) > 120 ? 'meu' : ''; }
    if (this.duvida?.r !== r) this.duvida = { r, em: this.agora }; if (this.agora - this.duvida.em < (r === 3 ? 120 : this.P.coz.some(c => c.caiu > 0 && s.c.get(c.id)?.caiu > 0 && this.meus().includes(c.id)) ? 0 : 700)) return ''; this.duvida = null; return 'host';
  }
  /* corpo de alguém no instante tr, entre dois retratos */
  corpoEm(id) {
    const F = this.F, tr = this.tr; let a = null, b = null; for (const f of F) { if (!f.c.has(id)) continue; if (f.q <= tr) a = f; else { b = f; break; } }
    if (!a) return b?.c.get(id) || null; const p = a.c.get(id); if (!b) { const dt = Math.min(6, tr - a.q) / HZ; if (p.voo) { const t = Math.min(1, p.voo.t + dt / VOO), v = p.voo; return { ...p, x: v.x0 + (v.x1 - v.x0) * t, z: v.z0 + (v.z1 - v.z0) * t, voo: { ...v, t } }; } return p.tonto || p.caiu ? p : { ...p, x: p.x + p.vx * dt, z: p.z + p.vz * dt }; }
    const s = b.c.get(id), f = (tr - a.q) / (b.q - a.q); if ((p.mv || null) !== (s.mv || null)) { const A = this.motor.mundoDe(this.P, this.fase, p), B = this.motor.mundoDe(this.P, this.fase, s); return { ...(f < .5 ? p : s), mv: null, x: A.x + (B.x - A.x) * f, z: A.z + (B.z - A.z) * f, ang: f < .5 ? p.ang : s.ang }; }
    if (p.voo || s.voo) { // no ar: a altura sai do quanto já voou, então o caminho é o do pulo, e não a reta entre dois retratos
      const T = VOO * HZ, v = p.voo || s.voo, t = p.voo ? p.voo.t + (tr - a.q) / T : s.voo.t - (b.q - tr) / T; if (t > 0 && t < 1) return { ...(p.voo ? p : s), x: v.x0 + (v.x1 - v.x0) * t, z: v.z0 + (v.z1 - v.z0) * t, voo: { ...v, t } };
      const m = p.voo ? { x: v.x1, z: v.z1, k: (t - 1) * T / (b.q - a.q), o: s, d: 1 } : { x: v.x0, z: v.z0, k: f * (b.q - a.q) / Math.max(1e-6, b.q - a.q - s.voo.t * T), o: p, d: 0 }, k = Math.max(0, Math.min(1, m.k)); // antes de sair do chão, ou depois de pousar
      return m.d ? { ...s, voo: null, x: s.voo ? m.x : m.x + (s.x - m.x) * k, z: s.voo ? m.z : m.z + (s.z - m.z) * k } : { ...p, voo: null, x: p.x + (m.x - p.x) * k, z: p.z + (m.z - p.z) * k };
    }
    if (Math.hypot(s.x - p.x, s.z - p.z) > 1.5 && b.q - a.q < 20) return f < .5 ? p : s; // voltou da queda: aparece lá, não desliza
    return { ...p, x: p.x + (s.x - p.x) * f, z: p.z + (s.z - p.z) * f, vx: p.vx + (s.vx - p.vx) * f, vz: p.vz + (s.vz - p.vz) * f, ang: giro(p.ang, s.ang, f), mira: p.mira + (s.mira - p.mira) * f };
  }
  vooEm(i) { const F = this.F, tr = this.tr; let a = null, b = null; for (const f of F) { if (!f.v.has(i.id)) continue; if (f.q <= tr) a = f; else { b = f; break; } } if (!a) return b?.v.get(i.id) || i; const p = a.v.get(i.id); if (!b) { const dt = Math.min(8, tr - a.q) / HZ; return { ...p, x: p.x + p.vx * dt, y: Math.max(0, p.y + p.vy * dt), z: p.z + p.vz * dt }; } const s = b.v.get(i.id); if ((s.mv || null) !== (p.mv || null)) return p; const f = (tr - a.q) / (b.q - a.q); return { ...p, x: p.x + (s.x - p.x) * f, y: p.y + (s.y - p.y) * f, z: p.z + (s.z - p.z) * f }; }

  // ---------- o relógio ----------
  /* chamar a cada quadro e também de um relógio que não pare com a aba escondida. ler(local) devolve a entrada de cada pessoa deste computador */
  avanca(agora, ler = () => NADA) {
    const dt = this.antes == null ? 0 : Math.max(0, agora - this.antes); this.antes = this.agora = agora;
    if (this.junta && agora >= this.junta.ate) { if (this.junta.pedido) { this.junta.melhor = null; this.assumiu(); } else this.decideJunta(); }
    if (!this.conduz && !this.ligado && this.lider != null) this.cumprimenta(700);
    if (this.cena?.modo !== 'jogo' || this.pausado) { this.folga = 0; if (this.certos.length && this.B && !this.conduz) try { this.engole(true); } catch { this.certos = []; } return; }
    if (this.conduz) {
      if (this.junta || !this.E) return;
      if (this.espera) { if (agora >= this.espera) { this.espera = 0; this.confereBots(); this.poe({ espera: false }); this.aoMudar(this.resumo()); } this.folga = 0; return; }
      this.folga += Math.min(dt, this.teto) / 1000; while (this.folga >= PASSO && this.cena.modo === 'jogo') { this.folga -= PASSO; this.passoMestre(ler); }
      return;
    }
    if (!this.P || !this.partidaB || this.cena.espera) { this.folga = 0; this.ouvi = agora; if (this.cena.espera) try { this.engole(true); } catch { this.certos = []; } return; }
    if (this.off != null) { const alvo = (agora - this.off - this.atraso) * HZ / 1000, d = alvo - this.tr, topo = (this.F[this.F.length - 1]?.q ?? this.tr) + 6; const passo = dt * HZ / 1000; let t = Math.abs(d) > 40 ? alvo : this.tr + passo * (1 + Math.max(-.12, Math.min(.12, (d - passo) * .03))); this.tr = Math.max(Math.min(this.tr, topo), Math.min(t, topo)); }
    try {
      let refaz = this.engole(false); if (!this.P || this.conduz || this.cena.modo !== 'jogo') return;
      const s = this.retratoAte(this.tr, this.bn);
      if (s && s !== this.s0 && refaz && !this.semAceite && this.desmente(s) === 'host') refaz = 'host'; if (s && s !== this.s0 && !refaz) { // o retrato que entrou na hora concorda com o que eu previ?
        if (!this.semAceite) { refaz = this.desmente(s); } else for (const id of this.ativos(this.P)) { const r = s.c.get(id), n = s.a.get(id)?.[0], h = n != null && this.hist.find(h => h.n === n), p = h && h.pos?.[id]; if (!r) continue; if (!p) refaz = this.agora - (this.ultRefaz || 0) > 120; else refaz = (p[2] || null) !== r.mv || Math.hypot(p[0] - r.x, p[1] - r.z) > .02; if (refaz) break; }
        if (!refaz && this.fora.some(i => { const v = s.v.get(i.id); return v && !voando(v); })) refaz = true;
        if (!refaz) this.s0 = s;
      }
      if (refaz) { this.ultRefaz = agora; this.refaz(false, refaz === 'host'); }
      while (this.F.length > 3 && this.F[2].q < Math.min(this.tr, this.bq) - 4) this.F.shift();
    } catch (e) { this.med.recusados++; this.med.erro = String(e.stack || e); this.cumprimenta(400); }
    if (this.mudo) this.folga = 0; else { this.folga += Math.min(dt, this.teto) / 1000; while (this.folga >= PASSO) { this.folga -= PASSO; this.passoMeu(ler); } }
    const k = Math.exp(-dt / 90); for (const id in this.des) { this.des[id].x *= k; this.des[id].z *= k; }
  }
  /* o estado para desenhar agora, já interpolado. Não é o estado do jogo: não mude nem guarde */
  retrato() {
    const E = this.conduz ? this.E : this.P; if (!E) return null; const f = Math.max(0, Math.min(1, this.folga / PASSO)), meus = this.conduz ? null : new Set(this.ativos(E)), parado = this.pausado || !!this.cena.espera;
    const entre = c => { const a = this.ant.get(c.id); if (!a || parado) return c; if ((a.mv || null) !== (c.mv || null)) { const A = this.motor.mundoDe(E, this.fase, a), B = this.motor.mundoDe(E, this.fase, c); return Math.hypot(A.x - B.x, A.z - B.z) > 1 ? c : { ...c, mv: null, x: A.x + (B.x - A.x) * f, z: A.z + (B.z - A.z) * f }; } if (Math.hypot(a.x - c.x, a.z - c.z) > 1) return c; return { ...c, x: a.x + (c.x - a.x) * f, z: a.z + (c.z - a.z) * f, ang: giro(a.ang, c.ang, f), mira: a.mira + (c.mira - a.mira) * f, ...(c.voo ? { voo: { ...c.voo, t: (a.vt ?? 0) + (c.voo.t - (a.vt ?? 0)) * f } } : {}) }; };
    const coz = E.coz.map(c => { if (!meus) return entre(c); if (meus.has(c.id)) { const r = entre(c), d = this.des[c.id]; return d && (d.x || d.z) ? { ...r, x: r.x + d.x, z: r.z + d.z } : r; } const r = this.corpoEm(c.id); return r ? { ...c, ...r } : c; });
    const chao = E.chao.map(i => { const a = this.ant.get(i.id); return a && !parado && (a.mv || null) === (i.mv || null) ? { ...i, x: a.x + (i.x - a.x) * f, y: a.y + (i.y - a.y) * f, z: a.z + (i.z - a.z) * f } : i; });
    if (meus) for (const i of this.fora) { const v = this.vooEm(i); chao.push({ ...i, x: v.x, y: v.y, z: v.z, vx: v.vx, vy: v.vy, vz: v.vz }); }
    return { ...E, t: parado ? E.t : E.t - (1 - f) * PASSO * (this.antT !== E.t ? 1 : 0), coz, chao };
  }
}
