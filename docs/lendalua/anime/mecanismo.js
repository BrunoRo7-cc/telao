// Mecanismo de animação por poses-chave. Não conhece personagem nenhum: as poses ficam em poses/*.js.
// Trabalha com "deltas" no espaço do modelo (W = delta * repouso), então a orientação local dos ossos do GLB não importa.
// Tudo é contínuo no tempo: a pose é recalculada a cada quadro, as trocas de movimento conservam posição e velocidade (sem estalo)
// e as molas têm solução exata, igual com dt de 1/144 a 1/30. Nada é alocado por quadro.
import * as THREE from 'three';
const { Vector3: V3, Quaternion: Q4, Matrix4: M4 } = THREE, G = Math.PI / 180, TAU = Math.PI * 2;

// Campos de uma pose. Lados "_e" e "_d" são simétricos: o primeiro número é sempre "para fora do corpo".
// quadril [x,y,z] em comprimentos de perna; giros em graus [inclina à frente, vira à esquerda, tomba à direita];
// braco/ante: direção [fora, cima, frente] no espaço do peito; mao: [dobra, desvia, torce];
// pe: [fora, cima, frente, gira com a canela (+ = calcanhar sobe num pé comum), abre, solto, ponta] relativo ao repouso, em pernas (solto=1 não colide com o chão;
//     ponta=1: a posição vale para a ponta da sola, e o pé rola em cima dela);
// gira: corpo inteiro em torno do quadril [vira, cambalhota à frente, altura em pernas, tomba];
// arma / arma2: direção da peça da mão principal / da outra, no espaço do modelo + peso; esc: esticar(>1)/achatar(<1); cauda: [levanta, abre, enrola, onda, fase]
export const CAMPOS = {
  gira: [0, 0, 0, 0], quadril: [0, 0, 0], quadrilR: [0, 0, 0], coluna: [0, 0, 0], peito: [0, 0, 0], pescoco: [0, 0, 0], cabeca: [0, 0, 0],
  ombro_e: [0, 0], ombro_d: [0, 0], braco_e: [.35, -.93, 0], braco_d: [.35, -.93, 0], ante_e: [.15, -.95, .3], ante_d: [.15, -.95, .3],
  mao_e: [0, 0, 0], mao_d: [0, 0, 0], arma: [0, 1, 0, 0], arma2: [0, 1, 0, 0],
  pe_e: [0, 0, 0, 0, 0, 0, 0], pe_d: [0, 0, 0, 0, 0, 0, 0], joelho_e: [0.15], joelho_d: [0.15], esc: [1],
  cauda: [0, 0, 0, 0, 0], orelha_e: [0, 0], orelha_d: [0, 0], cabelo: [0, 0], capa: [0, 0], mandibula: [0],
  // asas [ergue, frente, dobra], patas da frente (iguais a pe), chama do rosto [inclina, tomba, tamanho]
  asa_e: [0, 0, 0], asa_d: [0, 0, 0], pm_e: [0, 0, 0, 0, 0, 0, 0], pm_d: [0, 0, 0, 0, 0, 0, 0], labareda: [0, 0, 1],
  // alvo: posição da mão medida do meio dos ombros, em comprimentos de braço [fora, cima, frente, peso]; pega: a outra mão segura a linha da arma a `dist` braços da principal [peso, dist]
  alvo_e: [0, 0, 0, 0], alvo_d: [0, 0, 0, 0], pega: [0, .2],
  // serpente: corpo [onda em graus, fase, rolo (1 = enrolado, sinal = lado), ergue a ponta, vira a ponta, solta do chão]; capelo [fecha, frente]; dedos [fecha]
  corpo: [0, 0, 0, 0, 0, 0], capelo: [0, 0], dedos_e: [0], dedos_d: [0], nuca: [0],
  // brilho da brasa/barriga/água (1 = normal); barriga [incha, empurra em graus]; esfera [fora, cima, frente em braços, tamanho]
  brilho: [1], barriga: [0, 0], esfera: [0, 0, 0, 0],
  piso: [0], // subida medida em poses/piso.js, em metros, para o corpo não entrar no chão
};
const ORDEM = [], POS = {}; let TAM = 0;
for (const k in CAMPOS) { POS[k] = TAM; ORDEM.push(k); TAM += CAMPOS[k].length; }
export { POS };
const IX = {}; // índices por lado, para não montar nomes a cada quadro
for (const s of ['e', 'd']) { const o = IX[s] = {}; for (const k of ['braco', 'ante', 'mao', 'ombro', 'alvo', 'pe', 'pm', 'joelho', 'asa', 'orelha', 'dedos']) o[k] = POS[k + '_' + s]; }
// sobreposição: quadril e coluna puxam o gesto, mãos e pontas chegam depois (segundos)
const GRUPO = new Uint8Array(TAM), ATRASO = [0, .022, -.026];
for (const [g, ks] of [[1, ['quadrilR', 'coluna']], [2, ['mao_e', 'mao_d', 'cabeca', 'orelha_e', 'orelha_d', 'cabelo', 'capa', 'cauda', 'labareda', 'capelo', 'dedos_e', 'dedos_d', 'nuca', 'mandibula', 'ombro_e', 'ombro_d']]]) for (const k of ks) for (let i = 0; i < CAMPOS[k].length; i++) GRUPO[POS[k] + i] = g;
const LISTAS = [0, 1, 2].map(g => Int16Array.from([...GRUPO.keys()].filter(i => GRUPO[i] === g)));
const CICLO = [[POS.gira, 360], [POS.gira + 1, 360], [POS.gira + 3, 360], [POS.cauda + 4, 1], [POS.corpo + 1, 1]]; // valores que dão a volta
const PESADOS = [[POS.alvo_e, 3], [POS.alvo_d, 3], [POS.arma, 3], [POS.arma2, 3]]; // coordenadas que só valem quando o peso é maior que zero

export function compila(pose, base) {
  const a = new Float32Array(TAM);
  for (const k of ORDEM) { const v = (pose && pose[k]) || (base && base[k]) || CAMPOS[k], d = (base && base[k]) || CAMPOS[k]; for (let i = 0; i < CAMPOS[k].length; i++) a[POS[k] + i] = v[i] ?? d[i] ?? CAMPOS[k][i]; }
  return a;
}
/** Troca esquerda por direita e inverte giros laterais. */
export function espelha(p) {
  const o = {};
  for (const k in p) {
    const v = p[k]; if (v === undefined) continue;
    if (k.endsWith('_e')) o[k.slice(0, -2) + '_d'] = v; else if (k.endsWith('_d')) o[k.slice(0, -2) + '_e'] = v;
    else if (k === 'quadril') o[k] = [-v[0], v[1], v[2]];
    else if (k === 'corpo') o[k] = [-v[0], v[1], -(v[2] || 0), v[3], -(v[4] || 0), v[5]];
    else if (['quadrilR', 'coluna', 'peito', 'pescoco', 'cabeca'].includes(k)) o[k] = [v[0], -(v[1] || 0), -(v[2] || 0)];
    else o[k] = v;
  }
  return o;
}
export const junta = (...ps) => Object.assign({}, ...ps);

// 'reto' e 'suave' são trechos de uma curva só, que passa pelas chaves sem parar nelas ('suave' não ultrapassa os extremos; 'reto' balança solto).
// 'chega' ataca e freia, 'parte' demora e dispara, 'passa' ultrapassa e volta, 'segura' fica.
const EASE = { chega: x => 1 - (1 - Math.max(0, x) ** 1.3) ** 3, parte: x => x * x * x, segura: () => 0, passa: x => { const c = 1.9, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; } };
/** Movimento: {dur, volta, chaves:[[t(0..1), pose, curva de chegada, {expr}]], viva(a,t,s), expr, depois, pisada, onda} */
export function compilaMov(m, base) {
  const K = m.chaves.map(([t, p, e, x]) => ({ t, a: compila(p, base), e: EASE[e] || null, solto: e === 'reto', ta: new Float32Array(TAM), ...(x || {}) }));
  for (const [i, w] of PESADOS) for (const k of K) if (k.a[i + w] < .001) { // a mão não passa pelo meio do peito quando o alvo liga ou desliga
    let v = null, d = 9; for (const q of K) if (q.a[i + w] > .001 && Math.abs(q.t - k.t) < d) { d = Math.abs(q.t - k.t); v = q; } if (v) for (let j = 0; j < w; j++) k.a[i + j] = v.a[i + j]; }
  const n = K.length, fim = n > 1 && K[n - 1].t >= .9999, volta = !!m.volta;
  for (let i = 0; i < n && n > 1; i++) {
    const k = K[i]; let A = K[i - 1], B = K[i + 1], ta = A && A.t, tb = B && B.t, da = null, db = null, eb = B;
    if (volta) { if (!A) { A = fim ? K[n - 2] : K[n - 1]; ta = A.t - 1; if (fim) da = -1; } if (!B) { if (fim) { B = K[1]; tb = 1 + B.t; db = 1; eb = K[1]; } else { B = K[0]; tb = 1; eb = K[0]; } } }
    if (!A || !B) continue; const chegada = !i && volta && fim ? K[n - 1] : k; if (chegada.e || eb.e) continue; // chega parado
    const h0 = k.t - ta, h1 = tb - k.t; if (h0 <= 0 || h1 <= 0) continue; const solto = chegada.solto && eb.solto;
    for (let j = 0; j < TAM; j++) {
      const off = da || db ? K[n - 1].a[j] - K[0].a[j] : 0, p0 = A.a[j] - (da ? off : 0), p1 = B.a[j] + (db ? off : 0), s0 = (k.a[j] - p0) / h0, s1 = (p1 - k.a[j]) / h1;
      if (solto) k.ta[j] = (s0 * h1 + s1 * h0) / (h0 + h1);
      else if (s0 * s1 > 0) { const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; k.ta[j] = (w0 + w1) / (w0 / s0 + w1 / s1); }
    }
  }
  return { ...m, chaves: K, base: compila(null, base) };
}
// Passada calculada: durante o apoio a sola anda para trás em linha reta, na velocidade do chão. Tudo em pernas e fração do ciclo.
const sv = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), lim = (x, a, b) => x < a ? a : x > b ? b : x;
const FASES = { pe_e: 0, pe_d: .5 };
function passo(P, f, k, out, i, voo) {
  f -= Math.floor(f); const a = P.a * voo, { z0, z1, h, p0 = -8, p1 = 34, pm = 50 } = P; let y, z, g;
  if (f < a) { const u = f / a, q = Math.max(0, (u - .5) * 2); z = z0 + (z1 - z0) * u; y = 0; g = p0 * (1 - sv(u * 4)) + p1 * q * q; }
  else { const w = (f - a) / (1 - a), m = (z1 - z0) * (1 - a) / a, w2 = w * w, w3 = w2 * w; z = z1 * (2 * w3 - 3 * w2 + 1) + z0 * (3 * w2 - 2 * w3) + m * (.7 * (w3 - 2 * w2 + w) + .5 * (w3 - w2)); y = h * Math.sin(Math.PI * w) * (1 + .4 * Math.cos(Math.PI * w)); g = p1 + (p0 - p1) * sv(w) + pm * Math.sin(Math.PI * Math.min(1, w * 1.15)) ** 2; }
  out[i] = P.x || 0; out[i + 1] = y * (.45 + .55 * k); out[i + 2] = z * k; out[i + 3] = g * (.4 + .6 * k); out[i + 5] = f < a ? 0 : 1; out[i + 6] = 1;
}
/** velocidade (pernas por segundo) em que o pé apoiado fica parado no chão, no ritmo 1 */
export const passadaDe = m => m.pisada ? (m.pisada.z0 - m.pisada.z1) / (m.pisada.a * m.dur) : 0;

const v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), v5 = new V3(), v6 = new V3(), v7 = new V3(), v8 = new V3(), v9 = new V3(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), q4 = new Q4(), q5 = new Q4(), q6 = new Q4(), q7 = new Q4(), q8 = new Q4(), m1 = new M4();
const mA = new M4(), mAi = new M4(), mRi = new M4(), ZERO = new Q4(), F1 = new V3(0, 0, 1), F_1 = new V3(0, 0, -1), CIMA = new V3(0, 1, 0), BAIXO = new V3(0, -1, 0);
const giro = (q, x, y, z) => { const a = x * G * .5, b = y * G * .5, c = z * G * .5, c1 = Math.cos(a), c2 = Math.cos(b), c3 = Math.cos(c), s1 = Math.sin(a), s2 = Math.sin(b), s3 = Math.sin(c); return q.set(s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3); }; // YXZ
const bx = new V3(), by = new V3(), bz = new V3(), u1 = new V3(), u2 = new V3();
const balanco = (q, de, para) => q.setFromUnitVectors(u1.copy(de).normalize(), u2.copy(para).normalize());
function base3(q, dir, frente) { by.copy(dir).normalize(); bx.crossVectors(by, frente).normalize(); bz.crossVectors(bx, by); return q.setFromRotationMatrix(m1.makeBasis(bx, by, bz)); }
const MOLA = { // rigidez (1/s²), amortecimento, peso, ângulo máximo, vento
  cabelo: [230, 15, 0, 26, .10], cauda: [105, 8.5, -.6, 50, .10], capa: [120, 9, -2.2, 46, .10], manto: [120, 9, -2.2, 46, .1], saia: [170, 12, -1.5, 30, .08],
  orelha: [330, 13, 0, 32, .03], lingua: [260, 14, -.6, 14, .05], lanterna: [55, 2.6, 0, 65, .05], chama: [75, 6, 1.2, 40, .3],
  cabaca: [48, 2.4, 0, 60, .05], barba: [120, 8, -1.6, 34, .06], junco: [70, 4.2, 0, 26, .14], pepino: [80, 3, 0, 60, .06], guizo: [120, 4.5, 0, 45, 0], folha: [120, 5, 0, 38, .12],
  barriga: [190, 7, 0, 20, 0], agua: [95, 4, 0, 13, .10], rochedo: [420, 22, 0, 5, 0], nuca: [260, 11, 0, 20, .04], capelo: [170, 12, 0, 24, .05], pinha: [120, 7, 0, 24, .02],
};
const TIPOS = new RegExp('^(' + Object.keys(MOLA).join('|') + ')(?![a-z])'), PENDURA = /lanterna|cabaca|pepino|guizo/, CIMAS = ['cabelo', 'orelha', 'chama', 'junco', 'folha', 'nuca', 'agua', 'rochedo'];
const PENDE = { cabelo: .6, chama: .45, _barba: .55, _junco: .25 };
const FERRAMENTAS = ['lanca', 'cabo', 'leque', 'arco', 'cajado', 'baqueta_e', 'baqueta_d', 'cabaca'];
const ROLO = [30, 42, 42, 36, 34, 33, 30, 24, 14, 6], ERGUE = [0, 0, 0, 0, 0, .05, .15, .55, .9, 1], VIRA = [0, 0, 0, .1, .3, .6, 1, 1, 1, 1];

export class Rig {
  constructor(raizObj, def = {}) {
    this.def = def; this.quad = def.corpo === 'quadrupede'; this.props = []; this.guarda = false; this.gs = 1; this.maoArma = 'd';
    this.obj = raizObj; this.ossos = {}; raizObj.updateMatrixWorld(true); this.curva = 0; this.ace = 0; this.velo = 0;
    const inv = raizObj.matrixWorld.clone().invert(), lista = [];
    raizObj.traverse(o => { if (o.isBone && !this.ossos[o.name]) { this.ossos[o.name] = o; lista.push(o); } });
    this.lista = lista.map(o => {
      m1.multiplyMatrices(inv, o.matrixWorld); const p = new V3(), q = new Q4(), s = new V3(); m1.decompose(p, q, s);
      return { n: o.name, o, p0: p, q0: q, pos: new V3(), d: new Q4(), lp0: o.position.clone(), lq0: o.quaternion.clone(), pai: null, filhos: [], vivo: false, off: new V3(), lado: o.name.endsWith('_e') || /_e_\d$/.test(o.name) ? 1 : o.name.endsWith('_d') || /_d_\d$/.test(o.name) ? -1 : 0 };
    });
    this.b = {}; for (const b of this.lista) this.b[b.n] = b;
    for (const b of this.lista) { b.pai = this.b[b.o.parent && b.o.parent.name] || null; if (b.pai) { b.pai.filhos.push(b); b.off.copy(b.p0).sub(b.pai.p0); } }
    const B = this.b, falta = [];
    for (const n of ['raiz', 'quadril', 'coluna', 'peito', 'cabeca', 'braco_e', 'braco_d', 'antebraco_e', 'antebraco_d', 'mao_e', 'mao_d']) if (!B[n]) falta.push(n);
    if (falta.length) console.warn('anime: ossos ausentes', falta.join(' '));
    // quaternion do pai no repouso (inclui a armadura, se houver)
    for (const b of this.lista) if (!b.pai) { m1.multiplyMatrices(inv, b.o.parent.matrixWorld); const p = new V3(), s = new V3(); b.pq = new Q4(); m1.decompose(p, b.pq, s); b.pqi = b.pq.clone().invert(); if (b.n === 'raiz') this.pPai = p.clone(); }
    const dir = (a, c) => B[a] && B[c] ? B[c].p0.clone().sub(B[a].p0) : new V3(0, -.1, 0);
    this.L = {};
    for (const s of ['e', 'd']) { const L = this.L[s] = {
      s: s === 'e' ? 1 : -1, br: dir('braco_' + s, 'antebraco_' + s), an: dir('antebraco_' + s, 'mao_' + s), cx: dir('coxa_' + s, 'canela_' + s), cn: dir('canela_' + s, 'pe_' + s), pts: [], ptm: [], ix: IX[s], inv: 1, ergue: 0,
      om: B['ombro_' + s], bBr: B['braco_' + s], bAn: B['antebraco_' + s], bMao: B['mao_' + s], bCx: B['coxa_' + s], bCn: B['canela_' + s], bPe: B['pe_' + s], asas: [1, 2, 3].map(i => B['asa' + i + '_' + s]) };
      L.eixo = L.an.clone().normalize(); L.fl = new V3().crossVectors(L.eixo, F1).normalize(); L.dv = new V3().crossVectors(L.fl, L.eixo); }
    const lp = B.coxa_d ? this.L.d : B.coxa_e ? this.L.e : null; this.perna = def.perna0 || (lp ? lp.cx.length() + lp.cn.length() : def.perna || .55);
    this.bracoL = this.L.d.br.length() + this.L.d.an.length(); this.ombros = B.braco_e && B.braco_d ? B.braco_e.p0.clone().add(B.braco_d.p0).multiplyScalar(.5) : new V3(0, 1, 0);
    this.ferr = FERRAMENTAS.map(n => B[n]).filter(Boolean);
    this.medePes(); this.medeArmas();
    // serpente: corrente do corpo, sempre apoiada no chão
    this.serp = []; for (let i = 1; B['corpo_' + i]; i++) this.serp.push(B['corpo_' + i]);
    this.serp.forEach((b, i) => { const f = this.serp[i + 1] || B.pinha, r = b.r = f ? f.p0.clone().sub(b.p0) : this.pontaDe(b) || new V3(0, 0, -.2); b.len = r.length(); b.pit0 = Math.asin(lim(r.y / b.len, -1, 1)); b.alt = f ? f.p0.y : b.p0.y; b.rumo = null; });
    // nomes como dedos_1 (lados _e e _d) e capelo_1 (capelo_e_1, capelo_d_1): giro do lado esquerdo quando fechado, ordem XYZ
    const fecha = (n, r) => { for (const s of [1, -1]) { const l = s > 0 ? '_e' : '_d', b = B[n + l] || B[n.replace('_', l + '_')]; if (b) { b.lado = s; b.punho = new Q4().setFromEuler(new THREE.Euler(r[0] * G, r[1] * s * G, r[2] * s * G)); } } };
    for (const n in def.dedos || {}) fecha(n, def.dedos[n]); for (const n in def.capelo || {}) fecha(n, def.capelo[n]);
    this.dedos = this.lista.filter(b => /^(dedos|polegar)_/.test(b.n) && b.punho);
    // cadeias com mola: só o desvio em relação ao alvo é guardado, então a velocidade do personagem não acumula erro
    this.molas = []; this.tiposMola = {};
    for (const b of this.lista) {
      const m = b.n.match(TIPOS); if (!m || def.semMola && def.semMola.includes(m[1])) continue;
      const f = b.filhos[0]; let r = f ? f.p0.clone().sub(b.p0) : null;
      if (m[1] === 'barriga') r = new V3(0, 0, .22);
      if (!r || r.length() < .01) r = this.pontaDe(b) || (b.pai && b.pai.n.startsWith(m[1]) ? b.p0.clone().sub(b.pai.p0) : new V3(0, CIMAS.includes(m[1]) ? .15 : -.15, 0));
      if ((m[1] === 'capa' || m[1] === 'manto') && r.y > 0 && r.z > 0) r.set(0, -.2, -.1); // aba de ombro curta: o vértice mais longe engana
      if (PENDURA.test(m[1])) r.set(0, -r.length(), 0); if (m[1] === 'agua') r.set(0, .25, 0);
      let ord = 0; for (let p = b.pai; p && p.n.startsWith(m[1]); p = p.pai) ord++;
      const k = (def.molas && def.molas[m[1]]) || MOLA[m[1]], T = this.tiposMola[m[1]] = this.tiposMola[m[1]] || { k: k[0], c: k[1], dt: -1, A: 0, B: 0, C: 0, D: 0 };
      const cad = +(b.n.match(/^cauda(\d)/) || [])[1] || 0; let raiz = b; while (raiz.pai && raiz.pai.n.startsWith(m[1])) raiz = raiz.pai;
      b.mola = { tipo: m[1], r, len: r.length(), ideal: new V3(), e: new V3(), v: new V3(), ord, cad, T, peso: k[2], max: k[3], vento: k[4], arr: k[5] ?? .30, onda: def.onda && def.onda[m[1]], novo: true, id: this.molas.length, pendura: PENDURA.test(m[1]) };
      b.mola.pende = b.mola.onda && PENDE[m[1]] || PENDE['_' + m[1]] || 0; b.mola.max = m[1] === 'cauda' && ord ? 24 : m[1] === 'cabelo' && !b.mola.onda ? (ord ? 28 : 16) : m[1] === 'chama' ? (ord ? 22 : 9) : k[3];
      b.mola.chao = m[1] === 'cauda' ? def.caudaChao ?? .09 : m[1] === 'manto' ? .09 : m[1] === 'cabaca' ? .17 : m[1] === 'saia' ? .02 : m[1] === 'capa' ? .06 : m[1] === 'cabelo' && b.mola.onda ? .04 : 0;
      { const cp = m[1] === 'capa', cb = m[1] === 'cabelo' && b.mola.onda; b.mola.teto = cb ? .5 : cp && r.y < -.3 * r.length() ? .5 : 0; b.mola.piso = cb ? -.35 : -.55; }
      b.mola.atras = m[1] === 'cauda' ? B.quadril : (m[1] === 'capa' || m[1] === 'manto') && raiz.p0.z < B.peito.p0.z - .02 ? B.peito : null;
      if (b.mola.atras) b.mola.zm = raiz.p0.z - b.mola.atras.p0.z - (m[1] === 'cauda' ? .05 + .035 * ord : 0);
      b.mola.saia = m[1] !== 'saia' ? 0 : Math.abs(b.p0.x) > .04 ? (b.p0.x > 0 ? 1 : 2) : b.p0.z > B.quadril.p0.z ? 3 : 4;
      this.molas.push(b);
    }
    this.nCaudas = new Set(this.molas.filter(b => b.mola.tipo === 'cauda').map(b => b.mola.cad)).size;
    const rc = this.molas.filter(b => b.mola.tipo === 'cauda' && !b.mola.ord), mx = Math.max(1e-6, ...rc.map(b => Math.abs(b.p0.x))); this.ladoCauda = {};
    for (const b of rc) this.ladoCauda[b.mola.cad] = mx > .01 ? b.p0.x / mx : b.mola.cad - (rc.length + 1) / 2;
    const id = q => q.angleTo(ZERO) < 1e-4;
    for (const b of this.lista) { b.fixo = !!b.pai && id(b.q0) && id(b.pai.q0) && id(b.lq0); b.move = b.n === 'quadril' || b.n === 'esfera' || b.n === 'corpo_1' || this.armas.some(a => a.osso === b && a.livre); b.dl = new Q4(); }
    this.antes = new V3(); this.primeira = true; this.R = new M4(); this.Rq = new Q4(); this.yawR = new Q4(); this.vm = new V3();
  }
  verts(nome, fn) { // vértices presos sobretudo ao osso `nome`
    this.obj.traverse(o => {
      if (!o.isSkinnedMesh || o.userData.traco) return; const i = o.skeleton.bones.findIndex(b => b.name === nome); if (i < 0) return;
      const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, p = g.attributes.position;
      for (let k = 0; k < p.count; k++) for (const c of ['getX', 'getY', 'getZ', 'getW']) if (si[c](k) === i && sw[c](k) > .5) fn(new V3().fromBufferAttribute(p, k).applyMatrix4(o.bindMatrix), o);
    });
  }
  pontaDe(b) { let m = null, d = 0; this.verts(b.n, v => { v.sub(b.p0); const l = v.length(); if (l > d) { d = l; m = v; } }); return m && d > .02 ? m : null; }
  medePes() {
    for (const s of ['e', 'd']) {
      for (const [pre, k] of this.quad ? [['pe_', 'pts'], ['mao_', 'ptm']] : [['pe_', 'pts']]) {
      const L = this.L[s], b = this.b[pre + s]; if (!b) continue; const vs = []; this.verts(b.n, v => vs.push(v.sub(b.p0)));
      if (!vs.length) vs.push(new V3(0, -b.p0.y, .1), new V3(0, -b.p0.y, -.05));
      for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, c = Math.cos(a), z = Math.sin(a); let m = vs[0], t = -1e9; for (const v of vs) { const h = v.x * c + v.z * z - v.y * 1.5; if (h > t) { t = h; m = v; } } L[k].push(m); }
      const ch = Math.min(...L[k].map(p => p.y)) + b.p0.y; if (k === 'pts') L.chao = ch; else L.chaoM = ch;
      const c = new V3(); vs.forEach(v => c.add(v)); c.multiplyScalar(1 / vs.length); if (k === 'pts') { L.paraTras = c.z < 0 && !this.quad; if (L.paraTras) L.inv = -1; } L[k + 'S'] = new V3(c.x, ch - b.p0.y, c.z);
      let fz = -9; for (const p of vs) if (p.y < ch - b.p0.y + .025 && p.z > fz) fz = p.z; L[k + 'B'] = new V3(c.x, ch - b.p0.y, fz > -9 ? fz * .8 : c.z); // ponto em que o pé rola
      }
    }
  }
  medeArmas() { // peças das mãos: eixo comprido e pontas. As que têm osso próprio giram na palma (livre); a haste da lanterna dobra o punho
    this.armas = []; this.armaDe = {}; const B = this.b;
    if (B.lanterna && B.mao_d && !B.lanca) { const c = B.lanterna.p0.clone().sub(B.mao_d.p0); if (c.length() > .1) this.armas.push(this.armaDe.d = { osso: null, mao: 'd', A0: c.normalize(), lim: 80, livre: false }); return; }
    for (const n of ['lanca', 'cajado', 'arco', 'leque', 'baqueta_e', 'baqueta_d']) { const b = B[n]; if (!b) continue; let vs = []; const so = []; this.verts(n, (v, o) => { vs.push(v); if (/madeira|pedra/.test((o.material.name || '') + o.name)) so.push(v); }); if (so.length > 6) vs = so; if (vs.length < 6) continue;
      let a = vs[0], c = vs[0], d = 0; for (let i = 0; i < 4; i++) { d = 0; for (const v of vs) { const l = v.distanceToSquared(a); if (l > d) { d = l; c = v; } } [a, c] = [c, a]; }
      const e = a.clone().sub(c), baq = n.startsWith('baq'); if (baq ? a.distanceTo(b.p0) < c.distanceTo(b.p0) : e.y < 0) e.negate(); if (e.length() < .1) continue;
      const mao = b.pai && b.pai.n.endsWith('_e') ? 'e' : 'd', A = { osso: b, mao, A0: e.normalize(), pontas: [a.clone().sub(b.p0), c.clone().sub(b.p0)], lim: 50, livre: n !== 'leque', mira: new Q4(), chao: n === 'lanca' || n === 'cajado', usada: false }; this.armas.push(A); this.armaDe[mao] = this.armaDe[mao] || A; }
  }
  segue(b) { b.pos.copy(b.off).applyQuaternion(b.pai.d).add(b.pai.pos); }
  tronco(b, a, i) { if (!b) return; this.segue(b); b.d.copy(b.pai.d).multiply(giro(q1, a[i], a[i + 1], a[i + 2])); b.vivo = true; }
  membro(cx, cn, Lx, Ln, T, polo, F0) { // dois ossos até o ponto T, dobrando para o lado de `polo`. Usa v7 v8 v9
    const A = Lx.length(), C = Ln.length(), M = A + C, d = v7.subVectors(T, cx.pos); let D = d.length(); if (D < 1e-5) { d.set(0, -1, 0); D = 1e-5; } else d.multiplyScalar(1 / D);
    const r = D / M; if (r > .95) D = M * (.95 + .047 * (1 - Math.exp(-(r - .95) / .047))); const mn = Math.abs(A - C) + .02; if (D < mn) D = mn; // perna que estica sem estalar
    polo.addScaledVector(d, -polo.dot(d)); if (polo.lengthSq() < 1e-5) polo.set(0, 1, 0).addScaledVector(d, -d.y); polo.normalize();
    const ca = lim((A * A + D * D - C * C) / (2 * A * D), -1, 1), sa = Math.sqrt(1 - ca * ca), u = v8.copy(d).multiplyScalar(ca).addScaledVector(polo, sa), w = v9.copy(d).multiplyScalar(D).addScaledVector(u, -A);
    const R = F0 === F1 ? 'ri' : 'ri_'; if (!cx[R]) cx[R] = base3(new Q4(), Lx, F0).invert(); if (!cn[R]) cn[R] = base3(new Q4(), Ln, F0).invert();
    base3(cx.d, u, polo).multiply(cx[R]); cx.vivo = true; this.segue(cn); base3(cn.d, w, polo).multiply(cn[R]); cn.vivo = true;
  }
  pata(a, L, cx, cn, pe, k, Lx, Ln, pts, chao, sola, bola, jz) {
    if (!cx || !cn || !pe) return; const P = this.perna, quad = this.b.quadril;
    this.segue(cx); giro(pe.d, a[k + 3], a[k + 4] * L.s * L.inv, 0);
    const T = v4.set(a[k] * L.s * P, a[k + 1] * P, a[k + 2] * P).add(pe.p0);
    if (this.quad) T.add(sola).sub(v5.copy(sola).applyQuaternion(pe.d)); // no quadrúpede quem fica parado é o casco
    else if (a[k + 6] > .001) { const w = Math.min(1, a[k + 6]); T.addScaledVector(bola, w).addScaledVector(v5.copy(bola).applyQuaternion(pe.d), -w); }
    const w = 1 - sv((this.tomba - 8) / 14); if (w > 0) { let m = 1e9; for (let i = 0; i < 8; i++) { const y = v5.copy(pts[i]).applyQuaternion(pe.d).y; if (y < m) m = y; } const f = T.y + m - chao + Math.max(0, this.altG) * sv((a[k + 5] - .25) * 2); if (f < 0) T.y -= f * w; }
    // o lado do joelho gira junto com a perna, a partir da perna em pé: chute para trás ou para a frente não vira o joelho do avesso
    q2.copy(quad.d).invert(); v5.subVectors(T, cx.pos).applyQuaternion(q2).normalize(); if (v5.y > .2) { v5.y = .2 - (v5.y - .2) * .2; if (v5.x * v5.x + v5.z * v5.z < .02) v5.z += .15 * jz; v5.normalize(); }
    q2.setFromUnitVectors(BAIXO, v5); v6.set(jz > 0 ? L.s * a[L.ix.joelho] : 0, 0, jz).applyQuaternion(q2).applyQuaternion(quad.d); this.membro(cx, cn, Lx, Ln, T, v6, jz > 0 ? F1 : F_1); this.freia(cx, this.h, 60); this.segue(cn); this.freia(cn, this.h, 60); this.segue(pe); this.freia(pe, this.h, 44); pe.vivo = true;
  }
  dirMao(out, a, i, s) { out.set(a[i] * s, a[i + 1], a[i + 2]); if (out.lengthSq() < .01) out.set(s * .3, -.9, .2); return out.normalize().applyQuaternion(this.b.peito.d); }
  aponta(b, r, dir) { this.segue(b); v5.copy(r).applyQuaternion(b.pai.d); b.d.copy(balanco(q1, v5, dir)).multiply(b.pai.d); b.vivo = true; }
  alcanca(L, T, peso) { // leva a mão ao ponto, mantendo o cotovelo do lado em que a pose o deixou
    const br = L.bBr, an = L.bAn, polo = v2.copy(L.br).applyQuaternion(br.d), dT = v3.copy(T).sub(br.pos).normalize(); polo.addScaledVector(dT, -polo.dot(dT)); const pl = polo.length(); if (pl < .06) polo.addScaledVector(v5.set(0, -1, -.3), (.06 - pl)); // cotovelo sem lado definido cai
    q5.copy(br.d); q6.copy(an.d); const k0 = v5.copy(L.br).applyQuaternion(br.d).normalize(), k1 = v6.copy(L.an).applyQuaternion(an.d).normalize();
    this.membro(br, an, L.br, L.an, T, polo, F1); q7.setFromUnitVectors(k0, v7.copy(L.br).applyQuaternion(br.d).normalize()).multiply(q5); q8.setFromUnitVectors(k1, v7.copy(L.an).applyQuaternion(an.d).normalize()).multiply(q6);
    // só a direção vem do cálculo; a torção continua a da pose (evita pele torcida no ombro)
    br.d.copy(q7); an.d.copy(q8); if (peso < 1) { br.d.copy(q5).slerp(q7, peso); an.d.copy(q6).slerp(q8, peso); } this.segue(an);
  }
  miraArma(L, s, alvo, peso, soMao) { // 1) gira o antebraço no próprio eixo até onde dá; 2) dobra o punho (ou gira a peça na palma) para o resto. `alvo` em v4
    const mao = L.bMao, an = L.bAn, Ar = this.armaDe[s], livre = this.guarda || soMao || !Ar, A0 = livre ? v2.set(0, .148, .989) : v2.copy(Ar.A0);
    const e = v3.copy(L.eixo).applyQuaternion(an.d), c = v5.copy(A0).applyQuaternion(mao.d); let p1 = peso; if (livre) { const k = c.dot(alvo); if (k < 0) alvo.negate(); p1 *= sv(Math.abs(k) * 3); } // punho vazio serve dos dois lados
    const pa = v6.copy(c).addScaledVector(e, -c.dot(e)), pb = v7.copy(alvo).addScaledVector(e, -alvo.dot(e)), la = pa.lengthSq(), lb = pb.lengthSq();
    if (la > 1e-4 && lb > 1e-4) {
      let ang = pa.angleTo(pb); if (v8.crossVectors(pa, pb).dot(e) < 0) ang = -ang; ang *= p1 * Math.min(1, Math.sqrt(lb) * 1.5) * sv(la * 25) * sv((Math.PI - Math.abs(ang)) * 3);
      an.d.premultiply(q1.setFromAxisAngle(e, ang * .5)); mao.d.premultiply(q1.setFromAxisAngle(e, ang)); c.applyAxisAngle(e, ang);
    }
    q1.setFromUnitVectors(c, alvo); const tot = 2 * Math.acos(Math.min(1, Math.abs(q1.w))), lm = (livre ? 40 : Ar.lim) * G, f = Math.min(1, lm / Math.max(tot, 1e-4)) * p1;
    mao.d.premultiply(q2.identity().slerp(q1, f));
    if (!livre && Ar.livre) { q3.setFromUnitVectors(v8.copy(Ar.A0).applyQuaternion(mao.d), alvo); Ar.mira.identity().slerp(q3, peso).multiply(mao.d); Ar.usada = true; }
  }
  braco(a, L, s) {
    const br = L.bBr, an = L.bAn, mao = L.bMao, ix = L.ix; if (!br || !an || !mao) return;
    this.aponta(br, L.br, this.dirMao(v2, a, ix.braco, L.s)); this.aponta(an, L.an, this.dirMao(v2, a, ix.ante, L.s));
    const pz = Math.min(1, a[ix.alvo + 3]); if (pz > .001) { const T = v1.set(a[ix.alvo] * L.s, a[ix.alvo + 1], a[ix.alvo + 2]).multiplyScalar(this.bracoL).add(this.ombros).sub(this.b.peito.p0).applyQuaternion(this.b.peito.d).add(this.b.peito.pos); this.alcanca(L, T, pz); }
    this.segue(mao); mao.d.copy(an.d).multiply(q1.setFromAxisAngle(L.fl, a[ix.mao] * G)).multiply(q2.setFromAxisAngle(L.dv, a[ix.mao + 1] * G * L.s)).multiply(q3.setFromAxisAngle(L.eixo, a[ix.mao + 2] * G * L.s)); mao.vivo = true;
    const prim = s === this.maoArma, i = prim ? POS.arma : POS.arma2, pa = Math.min(1, a[i + 3]);
    if (pa > .001 && (prim ? this.armaDe[s] || this.guarda || this.props.length : this.armaDe[s] && !this.guarda)) this.miraArma(L, s, v4.set(-a[i], a[i + 1], a[i + 2]).normalize(), pa, false);
  }
  // ---- escreve uma pose nos ossos ----
  aplica(a, h, t, olhar) {
    this.h = h; const B = this.b, P = this.perna, quad = B.quadril, lista = this.lista, gi = POS.gira, R = this.R, L2 = this.L;
    for (let i = 0; i < lista.length; i++) lista[i].vivo = false; for (let i = 0; i < this.armas.length; i++) this.armas[i].usada = false;
    const e = a[POS.esc], l = 1 / Math.sqrt(e), qy = POS.quadril, cv = this.curva, ac = this.ace, ca = a[gi + 1] * G; this.tomba = Math.abs(a[gi + 1] - 360 * Math.round(a[gi + 1] / 360)); const pisoG = sv((this.tomba - 15) / 25) * a[POS.piso], pisoQ = a[POS.piso] - pisoG; this.altG = a[gi + 2] * P + pisoG;
    { const r = B.raiz; r.pos.copy(r.p0); r.d.identity(); r.vivo = true; // R = T * giro * escala, por fora da pose (pés e arma continuam medidos no espaço do corpo)
      giro(q1, a[gi + 1], a[gi], a[gi + 3]); this.Rq.copy(q1); this.yawR.set(0, q1.y, 0, q1.w); if (this.yawR.lengthSq() < 1e-6) this.yawR.identity(); else this.yawR.normalize();
      const py = quad.p0.y + a[qy + 1] * P, pz = a[qy + 2] * P; R.makeRotationFromQuaternion(q1); v2.set(0, py * e, pz * l); v3.copy(v2).applyQuaternion(q1);
      const k = sv((Math.abs(ca) - .12) * 5); // esticar e achatar partem do chão; de cabeça para baixo, do quadril
      R.setPosition(-v3.x, v2.y + (py - v2.y) * k + this.altG - v3.y, v2.z - v3.z); R.scale(v3.set(l, e, l)); r.o.scale.set(l, e, l); }
    this.tronco(quad, a, POS.quadrilR); quad.pos.x += (a[qy] + cv * .16) * P; quad.pos.y += (a[qy + 1] - Math.abs(cv) * .04) * P + pisoQ; quad.pos.z += (a[qy + 2] + ac * .05) * P;
    if (cv || ac) quad.d.multiply(giro(q1, ac * 9, 0, -cv * 15));
    this.tronco(B.coluna, a, POS.coluna); this.tronco(B.peito, a, POS.peito); this.tronco(B.pescoco, a, POS.pescoco); this.tronco(B.cabeca, a, POS.cabeca);
    const cab = B.cabeca; if (cab && olhar) cab.d.multiply(giro(q1, olhar.y - ac * 5, olhar.x + cv * 9, cv * 9));
    if (B.mandibula) { this.segue(B.mandibula); B.mandibula.d.copy(B.mandibula.pai.d).multiply(giro(q1, a[POS.mandibula], 0, 0)); B.mandibula.vivo = true; }
    for (let j = 0; j < 2; j++) {
      const L = j ? L2.d : L2.e; this.pata(a, L, L.bCx, L.bCn, L.bPe, L.ix.pe, L.cx, L.cn, L.pts, L.chao, L.ptsS, L.ptsB, 1);
      if (L.bCx) { v1.copy(L.cx).applyQuaternion(L.bCx.d).applyQuaternion(q1.copy(quad.d).invert()).normalize(); L.ergue = Math.atan2(v1.z, Math.max(.05, -v1.y + .25)) / G; } // quanto a coxa está à frente: a saia acompanha
      if (this.quad) { if (L.om) { this.segue(L.om); L.om.d.copy(L.om.pai.d).multiply(giro(q1, a[L.ix.ombro], 0, 0)); L.om.vivo = true; } this.pata(a, L, L.bBr, L.bAn, L.bMao, L.ix.pm, L.br, L.an, L.ptm, L.chaoM, L.ptmS, L.ptmB, -1); }
    }
    if (this.serp.length) this.serpente(a, h);
    if (!this.quad) {
      for (let j = 0; j < 2; j++) { const L = j ? L2.d : L2.e, om = L.om; if (om) { this.segue(om); const ib = L.ix.braco, nb = Math.hypot(a[ib], a[ib + 1], a[ib + 2]) || 1, so = sv((a[ib + 1] / nb - .15) / .8) * 20 * (this.def.ombroSobe ?? 1); om.d.copy(om.pai.d).multiply(giro(q1, 0, -a[L.ix.ombro + 1] * L.s, (a[L.ix.ombro] + so) * L.s)); /* braço erguido leva o ombro junto e a axila não estica */ om.vivo = true; } }
      const s = this.maoArma, o = s === 'd' ? 'e' : 'd', L = L2[o]; this.braco(a, L2[s], s); this.braco(a, L, o);
      const pg = Math.min(1, a[POS.pega]); if (pg > .001 && L.bMao && L2[s].bMao) { // a mão livre acompanha a linha da arma
        const i = POS.arma; v1.set(-a[i], a[i + 1], a[i + 2]).normalize().multiplyScalar(a[POS.pega + 1] * this.bracoL).add(L2[s].bMao.pos); this.alcanca(L, v1, pg);
        this.segue(L.bMao); q8.copy(L.bMao.d); L.bMao.d.copy(L.bAn.d); this.miraArma(L, o, v4.set(-a[i], a[i + 1], a[i + 2]).normalize(), pg, true); if (pg < 1) L.bMao.d.copy(q8.slerp(L.bMao.d, pg)); }
      for (let j = 0; j < 2; j++) { const M = j ? L2.d : L2.e; if (!M.bAn || !M.bMao) continue; this.freia(M.bBr, h); this.segue(M.bAn); this.freia(M.bAn, h); this.segue(M.bMao); this.freia(M.bMao, h); }
    }
    for (let j = 0; j < 2; j++) { const L = j ? L2.d : L2.e, S = L.s, k = L.ix.asa; for (let i = 0; i < 3; i++) { const b = L.asas[i]; if (!b) continue; this.segue(b); // ergue; frente (negativo = para trás); dobra: articulações alternadas, como leque fechando
      b.d.copy(b.pai.d).multiply(giro(q1, 0, -S * (i === 0 ? a[k + 1] - a[k + 2] * .8 : (i === 1 ? 1.7 : -1.6) * a[k + 2]), S * (a[k] - cv * S * 10) * (i ? i === 1 ? .45 : .3 : 1))); b.vivo = true; } }
    for (let i = 0; i < this.dedos.length; i++) { const b = this.dedos[i]; this.segue(b); const f = lim(a[b.lado > 0 ? POS.dedos_e : POS.dedos_d], -.25, 1); q1.identity().slerp(b.punho, Math.abs(f)); if (f < 0) q1.invert(); b.d.copy(b.pai.d).multiply(q1); b.vivo = true; }
    this.gs += ((this.guarda ? 0 : 1) - this.gs) * (h > 0 ? 1 - Math.exp(-h * 26) : 1); if (this.gs < .02) this.gs = this.guarda ? 1e-4 : .02; for (let i = 0; i < this.ferr.length; i++) this.ferr[i].o.scale.setScalar(this.gs);
    for (let i = 0; i < lista.length; i++) { const b = lista[i]; if (!b.vivo && !b.mola) { if (b.pai) { this.segue(b); b.d.copy(b.pai.d); } else if (b.n !== 'raiz') { b.pos.copy(b.p0); b.d.identity(); } } }
    for (let i = 0; i < this.armas.length; i++) { const A = this.armas[i], b = A.osso; if (!b || !A.livre) continue; this.segue(b); if (A.usada && !this.guarda) b.d.copy(A.mira); this.freia(b, h);
      if (A.chao) for (let j = 0; j < 2; j++) { const y = v1.copy(A.pontas[j]).applyQuaternion(b.d).add(b.pos).applyMatrix4(R).y; if (y > .005) continue; // a ponta não entra no chão: a haste escorrega na mão
        v2.copy(A.A0).applyQuaternion(b.d); const ay = v3.copy(v2).applyQuaternion(this.Rq).y; b.pos.addScaledVector(v2, lim((.005 - y) / (Math.abs(ay) < .12 ? .12 * (ay < 0 ? -1 : 1) : ay), -.6, .6) * sv(Math.abs(ay) * 6)); } }
    if (B.esfera) { const b = B.esfera, m = L2.e.bMao, i = POS.esfera, k = this.bracoL; b.pos.copy(L2.e.eixo).multiplyScalar(k * .16).applyQuaternion(m.d).add(m.pos); b.pos.x += a[i] * k; b.pos.y += (a[i + 1] + .24 + .03 * Math.sin(t * 2.4)) * k; b.pos.z += a[i + 2] * k; giro(b.d, 9 * Math.sin(t * 1.9), t * 40 % 360, 9 * Math.sin(t * 2.6)); b.vivo = true; b.o.scale.setScalar(Math.max(1e-4, a[i + 3])); }
    this.mola(a, h, t); this.escreve();
    if (B.barriga) { const k = 1 + a[POS.barriga]; B.barriga.o.scale.set(1 + (k - 1) * .6, 1 + (k - 1) * .6, k); }
    for (let i = 0; i < this.props.length; i++) { const p = this.props[i], s = p.mao || this.maoArma, m = B['mao_' + s]; if (!m) continue; // objeto na mão: +Y do objeto aponta para onde a pose manda
      const k = POS.arma; if (a[k + 3] > .01) q1.setFromUnitVectors(CIMA, v1.set(-a[k], a[k + 1], a[k + 2]).normalize()); else q1.copy(m.d);
      p.obj.position.copy(L2[s].eixo).multiplyScalar(p.palma ?? this.bracoL * .12).applyQuaternion(m.d).add(m.pos).applyMatrix4(R); p.obj.quaternion.copy(this.Rq).multiply(q1); }
  }
  freia(b, h, w = 32) { // rede de segurança: antebraço e mão nunca giram mais que 32 rad/s, então uma inversão de cálculo vira gesto, não estalo
    q1.copy(b.pai.d).invert().multiply(b.d); if (this.primeira) { b.dl.copy(q1); return; }
    const ang = 2 * Math.acos(Math.min(1, Math.abs(q1.dot(b.dl)))), mx = w * h + 1e-5; if (ang > mx) { b.dl.slerp(q1, mx / ang); b.d.copy(b.pai.d).multiply(b.dl); } else b.dl.copy(q1);
  }
  serpente(a, h) { // cada gomo segue o rumo do da frente com atraso (a cauda faz a curva pelo caminho) e deita no chão
    const i0 = POS.corpo, amp = a[i0], fase = a[i0 + 1] * TAU, rolo = a[i0 + 2], er = a[i0 + 3], vi = a[i0 + 4], solto = lim(a[i0 + 5], 0, 1), S = this.serp, N = S.length, yaw = this.yawObj || 0; let ant = yaw, soma = 0, pai = this.b.quadril;
    for (let i = 0; i < N; i++) {
      const b = S[i], j = Math.min(9, i); if (b.rumo === null || !(h > 0)) b.rumo = yaw; if (b.alvoR === undefined || !(h > 0)) b.alvoR = ant; { let u = ant - b.alvoR; u -= TAU * Math.round(u / TAU); let d = b.alvoR - b.rumo; d -= TAU * Math.round(d / TAU); const kr = 9 + this.velo * 3.2, at = h > 0 ? u / h / kr : 0; b.alvoR = ant; b.rumo = ant - at + (at - d) * Math.exp(-h * kr); } ant = b.rumo; // atraso exato para um rumo que vira em velocidade constante
      let at = b.rumo - yaw; at -= TAU * Math.round(at / TAU); at = lim(at, -.45 * (i + 1), .45 * (i + 1));
      soma += (amp * Math.cos(i * TAU / 6 + fase) * (.55 + .45 * Math.min(1, i / 3)) + rolo * ROLO[j] + vi * VIRA[j] / 4) * G;
      b.pos.copy(b.off).applyQuaternion(pai.d).add(pai.pos); if (!i) b.pos.y = Math.max(b.pos.y, b.p0.y * .75);
      const alvo = b.alt * (1 - solto) + solto * (b.pos.y - .04); let pit = Math.asin(lim((alvo - b.pos.y) / b.len, -.92, .92)) - b.pit0; // positivo = sobe
      pit += er * ERGUE[j] * G; b.d.setFromAxisAngle(CIMA, soma + at).multiply(giro(q1, pit / G, 0, 0)); b.vivo = true; pai = b;
    }
  }
  mola(a, h, t) {
    const M = mA.multiplyMatrices(this.obj.matrixWorld, this.R), Mi = mAi.copy(M).invert(), Ri = mRi.copy(this.R).invert(), O = v1.setFromMatrixPosition(this.obj.matrixWorld), S = Math.hypot(M.elements[4], M.elements[5], M.elements[6]);
    const pulo = this.primeira || O.distanceTo(this.antes) > 1.6, dt = Math.min(h, .12), kv = dt > 0 ? 1 - Math.exp(-dt * 14) : 0, vm = this.vm; if (pulo) vm.set(0, 0, 0); else if (dt > 0) { vm.x += ((O.x - this.antes.x) / dt - vm.x) * kv; vm.y += ((O.y - this.antes.y) / dt - vm.y) * kv; vm.z += ((O.z - this.antes.z) / dt - vm.z) * kv; }
    this.antes.copy(O); this.primeira = false; const pt = this.b.peito.d, pc = POS.cauda, ds = lim(a[POS.capelo], -.3, 1), qr0 = a[POS.quadrilR], ge = this.L.e.ergue, gd = this.L.d.ergue;
    q4.copy(this.Rq).invert().multiply(this.yawR); q5.set(0, pt.y, 0, pt.w); if (q5.lengthSq() < 1e-6) q5.identity(); else q5.normalize();
    for (let n = 0; n < this.molas.length; n++) {
      const b = this.molas[n], m = b.mola, i = m.ord, tp = m.tipo, s = b.lado; this.segue(b);
      if (tp === 'cauda') {
        const lat = this.nCaudas > 1 ? (this.ladoCauda[m.cad] ?? 0) : 0, on = a[pc + 3], f = a[pc + 4] * TAU + t * 2.6 - i * .85 + m.cad * 1.9;
        // levanta e abre na raiz; enrola e onda ao longo da cadeia; a curva da corrida joga a ponta para fora
        giro(q1, (i ? 0 : a[pc] - qr0) + a[pc + 2] * (i ? 1 : 0) + Math.sin(f + 1.3) * on * .55, (i ? 0 : -lat * a[pc + 1]) + Math.sin(f) * on * (.5 + i * .3) + this.curva * 9, 0);
      } else if (tp === 'orelha') { const k = s > 0 ? POS.orelha_e : POS.orelha_d; giro(q1, -a[k], 0, -s * a[k + 1]); }
      else if (m.onda) { const ax = m.onda[0], az = m.onda[1], k = tp === 'cabelo' ? POS.cabelo : POS.capa, w = t * m.onda[2] - i * m.onda[3] + b.p0.x * 5;
        if (tp === 'chama') { const lb = POS.labareda, u = i ? .5 : .35, z = Math.max(.05, a[lb + 2]), z1 = lim(z, .8, 1.25); giro(q1, a[lb] * u + Math.sin(w) * ax * (1 + u * 1.6), 0, a[lb + 1] * u + Math.sin(w * .8 + 1) * az * (1 + u * 1.6)); if (i < 2) b.o.scale.setScalar(i ? z / z1 : z1); }
        else giro(q1, a[k + (tp !== 'cabelo' && i ? 1 : 0)] + Math.sin(w) * ax, 0, Math.sin(w * .8 + 1) * az); }
      else if (tp === 'cabelo') giro(q1, -a[POS.cabelo] + Math.sin(t * 5.3 + b.p0.x * 9 + i) * 3, 0, Math.sin(t * 4.1 + b.p0.z * 11 + i) * 3);
      else if (tp === 'capa' || tp === 'manto') { const k = a[POS.capa + (i ? 1 : 0)]; giro(q1, k, 0, (b.p0.x > .02 ? 1 : b.p0.x < -.02 ? -1 : 0) * k * (this.def.capaAbre || 0) + Math.sin(t * 2.1 + i + b.p0.x * 4) * 1.5); }
      else if (tp === 'saia') { const q = m.saia, x = q === 1 ? ge : q === 2 ? gd : q === 3 ? Math.max(ge, gd) : Math.min(ge, gd); giro(q1, -(q === 4 ? Math.min(0, x + 5) * .7 : q === 3 ? Math.max(0, x - 8) * .55 : x * .5), 0, 0); }
      else if (tp === 'capelo') { q1.identity(); if (b.punho) { q1.slerp(b.punho, Math.abs(ds)); if (ds < 0) q1.invert(); } q1.multiply(giro(q2, 0, (i ? 0 : -s * a[POS.capelo + 1]) + s * Math.sin(t * 1.7 - i * .8) * 1.6, 0)); }
      else if (tp === 'nuca') giro(q1, -a[POS.nuca], 0, -s * a[POS.nuca] * .35);
      else if (tp === 'barriga') giro(q1, a[POS.barriga + 1], 0, 0);
      else q1.identity();
      const pd = q6.copy(b.pai.d).multiply(q1);
      if (m.pendura) pd.copy(q4); else if (tp === 'agua') pd.slerp(q4, .55);
      if (m.pende) pd.slerp(q3.copy(q5).multiply(q1), m.pende); // quanto o ideal volta à vertical do repouso quando o corpo se inclina (cabelo comprido cai, chama sobe)
      const dirI = v3.copy(m.r).applyQuaternion(pd), id = v2.copy(dirI).add(b.pos).applyMatrix4(M), e = m.e, v = m.v, T = m.T;
      if (m.novo || pulo || h > .12) { e.set(0, 0, 0); v.set(0, 0, 0); m.ideal.copy(id); m.novo = false; }
      if (dt > 0) {
        if (T.dt !== dt) { const c = T.c * .5, w = Math.sqrt(Math.max(1, T.k - c * c)), E = Math.exp(-c * dt), C = Math.cos(w * dt) * E, Z = Math.sin(w * dt) / w * E; T.A = C + c * Z; T.B = Z; T.C = -T.k * Z; T.D = C - c * Z; T.dt = dt; }
        // alvo andando em linha reta durante o passo: solução exata do oscilador, em volta do equilíbrio deslocado por peso, ar e vento
        const f = T.c * m.arr / T.k, vl = m.vento * .1 * m.len, ux = (id.x - m.ideal.x) / dt, uy = (id.y - m.ideal.y) / dt, uz = (id.z - m.ideal.z) / dt;
        const qx = -vm.x * f + Math.sin(t * 1.7 + m.id) * vl, qy = -vm.y * f * .7 + m.peso / T.k, qz = -vm.z * f + Math.cos(t * 1.3 + m.id * 1.7) * vl * .6;
        const wx = v.x - ux, wy = v.y - uy, wz = v.z - uz, yx = e.x - qx, yy = e.y - qy, yz = e.z - qz;
        e.set(T.A * yx + T.B * wx + qx, T.A * yy + T.B * wy + qy, T.A * yz + T.B * wz + qz); v.set(T.C * yx + T.D * wx + ux, T.C * yy + T.D * wy + uy, T.C * yz + T.D * wz + uz);
        const el = e.length(), em = m.len * 1.6 * S; if (el > em) e.multiplyScalar(em / el); m.ideal.copy(id);
      }
      const x = v4.copy(id).add(e).applyMatrix4(Mi).sub(b.pos); if (x.lengthSq() < 1e-7) x.copy(dirI);
      q2.setFromUnitVectors(v5.copy(dirI).normalize(), v6.copy(x).normalize()); const ang = 2 * Math.acos(Math.min(1, Math.abs(q2.w))), mx = m.max * G; if (ang > 1e-4) q2.slerp(ZERO, 1 - mx * Math.tanh(ang / mx) / ang); // limite macio
      if (m.atras) { // não atravessa o corpo: a ponta fica atrás das costas
        const C = m.atras; x.copy(dirI).applyQuaternion(q2); v6.copy(x).add(b.pos).sub(C.pos).applyQuaternion(q3.copy(C.d).invert());
        if (v6.z > m.zm) { v6.z = m.zm; v6.applyQuaternion(C.d).add(C.pos).sub(b.pos); if (v6.lengthSq() > 1e-6) q2.setFromUnitVectors(v5, v6.normalize()); }
      }
      if (m.teto) { x.copy(dirI).applyQuaternion(q2); const y = x.y / m.len - m.piso; if (y > 0) { x.y = (m.piso + m.teto * Math.tanh(y / m.teto)) * m.len; if (x.lengthSq() > 1e-6) q2.setFromUnitVectors(v5, x.normalize()); } } // pano e cabelo comprido voam até a linha dos ombros, não por cima da cabeça
      if (m.chao) { x.copy(dirI).applyQuaternion(q2).add(b.pos).applyMatrix4(this.R); if (x.y < m.chao) { x.y = m.chao; x.applyMatrix4(Ri).sub(b.pos); if (x.lengthSq() > 1e-6) q2.setFromUnitVectors(v5, x.normalize()); } }
      b.d.copy(q2).multiply(pd); if (pulo) b.dl.copy(q1.copy(b.pai.d).invert().multiply(b.d)); else this.freia(b, h);
    }
  }
  escreve() {
    const lista = this.lista;
    for (let i = 0; i < lista.length; i++) {
      const b = lista[i], o = b.o;
      if (b.n === 'raiz') { q1.copy(this.Rq).multiply(b.q0); q2.copy(b.pqi); o.quaternion.copy(q2).multiply(q1); o.position.copy(b.p0).applyMatrix4(this.R).sub(this.pPai).applyQuaternion(q2); continue; }
      if (b.pai) { if (b.fixo) q2.copy(b.pai.d).invert(); else q2.copy(b.pai.d).multiply(b.pai.q0).invert(); } else q2.copy(b.pqi);
      if (b.fixo) o.quaternion.copy(q2).multiply(b.d); else o.quaternion.copy(q2).multiply(q1.copy(b.d).multiply(b.q0));
      if (b.move) o.position.copy(b.pos).sub(b.pai.pos).applyQuaternion(q2);
    }
  }
}

/** Toca movimentos: chaves -> curva contínua -> rig. A troca de movimento guarda a diferença (posição e velocidade) e a dissolve em `mistura` segundos. */
export class Tocador {
  constructor(rig, movs) { this.rig = rig; this.movs = movs; this.a = compila(); this.s = this.a.slice(); this.va = new Float32Array(TAM); this.x0 = new Float32Array(TAM); this.v0 = new Float32Array(TAM); this.ant = this.a.slice(); this.t = 0; this.mt = 1; this.y = 0; this.rel = 0; this.expr = 'normal'; this.nome = null; this.olhar = { x: 0, y: 0 }; this.amp = 1; this.voo = 1; this.trava = 0; this.relCorre = -9; this.vel = 1; this.pes = PESADOS.map(() => ({ on: false, x: 0, y: 0, z: 0 })); this.soma = (k, j, v) => { this.s[POS[k] + j] += v; }; }
  toca(nome, { volta, mistura = .14, dur, antecipa = true, velocidade = 1, reinicia = false } = {}) {
    const m = this.movs[nome]; if (!m) { console.warn('anime: movimento desconhecido', nome); return false; }
    if (m.umaVez) { volta = false; if ((nome === this.nome || m.depois && m.depois === this.nome) && !reinicia) return true; } // queda e derrota terminam seguradas
    if (nome === this.nome && !reinicia && (volta ?? m.volta)) { if (nome !== 'corre') this.vel = velocidade; if (dur) this.dur = dur; return true; }
    if (this.nome === 'corre') { this.relCorre = this.rel; this.fCorre = this.fase; }
    this.m = m; this.nome = nome; this.volta = volta ?? !!m.volta; this.dur = dur ?? m.dur; this.vel = velocidade; this.trava = 0; this.amp = 1;
    this.rig.guarda = this.semArma ?? !!m.semArma; this.rig.maoArma = m.maoArma || (m.semArma ? 'd' : this.rig.def.mao || 'd'); this.t = !antecipa && m.semAntecipa ? m.semAntecipa * this.dur : 0; if (nome === 'corre' && this.rel - this.relCorre < .4) this.t = this.fCorre * this.dur; // volta à corrida no mesmo pé
    for (const p of this.pes) p.on = false; this.amostra(this.t, this.s); this.y = mistura > 0 && this.primeiro ? 4.4 / mistura : 1e4; this.primeiro = true; const a = this.a, s = this.s, x0 = this.x0;
    for (let k = 0; k < TAM; k++) x0[k] = a[k] - s[k];
    for (const [i, n] of CICLO) x0[i] -= n * Math.round(x0[i] / n);
    PESADOS.forEach(([i, w], n) => { const p = this.pes[n]; if (a[i + w] < .02) x0[i] = x0[i + 1] = x0[i + 2] = 0; else if (s[i + w] < .001) { p.on = true; p.x = a[i]; p.y = a[i + 1]; p.z = a[i + 2]; x0[i] = x0[i + 1] = x0[i + 2] = 0; } });
    for (let k = 0; k < TAM; k++) { const mx = Math.abs(x0[k]) * 2.2 * this.y; this.v0[k] = lim(this.va[k] * .7, -mx, mx); }
    this.mt = 0; return true;
  }
  amostra(t, out) {
    const m = this.m, K = m.chaves, D = this.dur || 1, n = K.length; let f = t / D; f = this.volta ? f - Math.floor(f) : Math.min(f, 1); const calmo = m.pisada ? .5 : 1;
    for (let g = 2; g >= 0; g--) {
      let q = f + ATRASO[g] * calmo / D; q = this.volta ? q - Math.floor(q) : lim(q, 0, 1); let i = 0; while (i < n - 1 && K[i + 1].t <= q + 1e-6) i++;
      const A = K[i]; let B = K[i + 1], x = 0, len = 0; if (!B) { if (this.volta && A.t < 1 && n > 1) { B = K[0]; len = 1 - A.t; x = (q - A.t) / len; } else B = A; } else { len = B.t - A.t || 1; x = (q - A.t) / len; }
      const I = LISTAS[g], a = A.a, b = B.a;
      if (B === A) for (let j = 0; j < I.length; j++) { const k = I[j]; out[k] = a[k]; }
      else if (B.e) { const e = B.e(x); for (let j = 0; j < I.length; j++) { const k = I[j]; out[k] = a[k] + (b[k] - a[k]) * e; } }
      else { const x2 = x * x, x3 = x2 * x, h1 = 3 * x2 - 2 * x3, h2 = (x3 - 2 * x2 + x) * len, h3 = (x3 - x2) * len, ta = A.ta, tb = B.ta; for (let j = 0; j < I.length; j++) { const k = I[j]; out[k] = a[k] + (b[k] - a[k]) * h1 + ta[k] * h2 + tb[k] * h3; } }
      if (!g) this.expr = A.expr || m.expr || 'normal';
    }
    if (m.viva) m.viva(this.soma, f, t);
    if (m.pisada) { const P = m.pisada, k = this.amp, F = P.fases || FASES; if (k < .999) { const w = (1 - k) * .55, o = m.base; for (let j = 0; j < TAM; j++) out[j] += (o[j] - out[j]) * w; } for (const n in F) passo(n[1] === 'm' && P.frente || P, f - F[n], k, out, POS[n], this.voo); }
    for (let j = 0; j < 4; j++) { const p = this.pes[j], i = PESADOS[j][0]; if (p.on && out[i + 3] < .001) { out[i] = p.x; out[i + 1] = p.y; out[i + 2] = p.z; } }
    if (m.piso) { const T = m.piso, N = T.length, u = f * (this.volta ? N : N - 1), i = Math.floor(u), x = u - i, A = T[i % N], B = this.volta ? T[(i + 1) % N] : T[Math.min(N - 1, i + 1)]; out[POS.piso] = (A + (B - A) * x) / 100; }
    this.fase = f;
  }
  eventos(a, b) { // [[fase, nome]] do movimento; avisa uma vez por passagem
    const E = this.m.eventos; if (!E) return; const D = this.dur;
    for (let i = 0; i < E.length; i++) { const f = E[i][0]; if (this.volta ? Math.floor(b / D - f) > Math.floor(a / D - f) : (a <= f * D && b > f * D)) { if (E[i][1] === 'golpe') this.trava = .05; if (this.aoEvento) this.aoEvento(E[i][1], E[i][2]); } }
  }
  atualiza(dt) {
    if (!this.m) return false; dt = Math.min(dt, .25); let av = dt * this.vel; if (this.trava > 0) { const p = Math.min(dt, this.trava); this.trava -= p; av -= p * this.vel * .92; } // quadro de impacto
    const t0 = this.t; this.t += av; this.eventos(t0, this.t); this.mt += dt; this.rel += dt;
    if (!this.volta && this.t >= this.dur && this.m.depois) { const s = this.t - this.dur; this.toca(this.m.depois, { mistura: .22 }); this.t += s; this.mt = s; }
    this.amostra(this.t, this.s); const y = this.y, T = this.mt, E = Math.exp(-y * T), a = this.a, s = this.s;
    if (E > 1e-4) for (let k = 0; k < TAM; k++) a[k] = s[k] + (this.x0[k] + (this.v0[k] + y * this.x0[k]) * T) * E; else { a.set(s); for (let j = 0; j < 4; j++) this.pes[j].on = false; }
    if (dt > 0) { const i = 1 / dt; for (let k = 0; k < TAM; k++) this.va[k] = (a[k] - this.ant[k]) * i; for (let c = 0; c < CICLO.length; c++) { const j = CICLO[c][0], n = CICLO[c][1], d = a[j] - this.ant[j]; this.va[j] = (d - n * Math.round(d / n)) * i; } } this.ant.set(a);
    this.rig.obj.updateWorldMatrix(true, false); this.rig.aplica(a, dt, this.rel, this.olhar); return true;
  }
}
