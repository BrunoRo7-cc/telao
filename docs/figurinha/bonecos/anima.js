// O corpo em movimento: esqueleto resolvido à mão (sem árvore de objetos), poses em camadas, molas exatas. Nada depende da taxa de quadros.
// Espaço do desenho: metros da escultura (tampo das estações em ~0,78). Lado E = +x, D = -x; a mão direita (D) é a das ferramentas.
import { Vector3, Quaternion, Matrix4 } from 'three';
import { O, PAI, BU, BN } from './base.js';
const { sin, cos, max, min, abs, exp, sqrt, PI, hypot, floor } = Math, TAU = PI * 2;
const lim = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, sv = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }, perto = (v, dt) => 1 - exp(-v * dt), volta = a => a - TAU * floor((a + PI) / TAU);
// mola amortecida com solução exata: qualquer dt dá o mesmo movimento
export class Mola { constructor(w = 12, z = .35, x = 0) { this.w = w; this.z = z; this.x = x; this.v = 0 }
  vai(g, dt) { const { w, z } = this, d = this.x - g, e = exp(-z * w * dt); if (z >= .999) { const b = this.v + w * d; this.x = g + (d + b * dt) * e; this.v = (this.v - w * b * dt) * e } else { const q = w * sqrt(1 - z * z), c = cos(q * dt), s = sin(q * dt), b = (this.v + z * w * d) / q; this.x = g + e * (d * c + b * s); this.v = e * (this.v * c - (z * w * b + q * d) * s) } return this.x } }

// ---- pose: tudo que um boneco pode fazer, em números
const PE = [.112, .062, -.005];
const NEUTRA = { rx: 0, ry: 0, rz: 0, inc: 0, rol: 0, gir: 0, am: 0, qy: 0, qz: 0, tx: 0, ty: 0, tz: 0, cx: 0, cy: 0, cz: 0,
  ex: .275, ey: .300, ez: .055, ef: .15, er: 0, ed: 0, epx: .35, epy: -.1, epz: -1, dx: -.275, dy: .300, dz: .055, df: .15, dr: 0, dd: 0, dpx: -.35, dpy: -.1, dpz: -1,
  lx: PE[0], ly: 0, lz: 0, lp: 0, mx: -PE[0], my: 0, mz: 0, mp: 0, ore: 0, ra: 0, rb: 0, ax: 0, ay: .72, az: .44, ar: 0 };
const CH = Object.keys(NEUTRA), MAOS = ['ex', 'ey', 'ez', 'ef', 'er', 'ed', 'epx', 'epy', 'epz', 'dx', 'dy', 'dz', 'df', 'dr', 'dd', 'dpx', 'dpy', 'dpz', 'ax', 'ay', 'az', 'ar'];
const mistura = (P, Q, w) => { if (w > .0005) for (const k in Q) P[k] += (Q[k] - P[k]) * w }, soma = (P, Q, w) => { if (w > .0005) for (const k in Q) P[k] += Q[k] * w };
// duas mãos espelhadas: x, y, z do punho; f dobra, r giro, d desvio; p direção do cotovelo
const maos = (x, y, z, f = 0, r = 0, d = 0, p = [.6, -1, -.2]) => ({ ex: x, ey: y, ez: z, ef: f, er: r, ed: d, epx: p[0], epy: p[1], epz: p[2], dx: -x, dy: y, dz: z, df: f, dr: r, dd: d, dpx: -p[0], dpy: p[1], dpz: p[2] });
const mE = (x, y, z, f = 0, r = 0, d = 0, p = [.6, -1, -.2]) => ({ ex: x, ey: y, ez: z, ef: f, er: r, ed: d, epx: p[0], epy: p[1], epz: p[2] }), mD = (x, y, z, f = 0, r = 0, d = 0, p = [-.6, -1, -.2]) => ({ dx: x, dy: y, dz: z, df: f, dr: r, dd: d, dpx: p[0], dpy: p[1], dpz: p[2] });

const LEVA = {
  ing: { ...maos(.128, .610, .385, .22, .25, .1), ax: 0, ay: .560, az: .530, ar: 0, tx: -.05 },
  prato: { ...maos(.165, .620, .335, .05, .95, .15), ax: 0, ay: .645, az: .490, ar: 0, tx: -.06 },
  vasilha: { ...maos(.205, .655, .325, .30, .1, 0, [1, -.8, -.2]), ax: 0, ay: .600, az: .490, ar: 0, tx: -.10 },
  extintor: { ...mE(.110, .500, .330, .3, .5, 0), ...mD(-.060, .745, .345, .3, 0, .1), ax: 0, ay: .385, az: .425, ar: -.08, tx: -.08 },
};
// ações: função do tempo da ação, com o corpo inteiro participando
const ACOES = {
  corta(t, P) { const f = t * 3.9, u = f % 1, k = u < .55 ? sin(u / .55 * PI) : 0, ba = u > .5 && u < .68 ? sin((u - .5) / .18 * PI) : 0, anda = sin(floor(f) * 1.1) * .018; return { ...mD(-.120 + anda, .800 + .150 * k, .470 - .020 * k, .10 - .1 * k, .10, -.22 + .55 * k, [-1, .5, -.1]), ...mE(.130 + anda, .860, .455, .30, -.5, 0, [1, .5, -.1]), inc: .10, tx: .10 + ba * .035, ty: .06, ry: -.012 * ba, am: -.03 * ba, cx: .02 + ba * .03, cy: -.05, rz: -.05 } },
  soca(t, P) { const u = t * 1.9 % 1, k = u < .62 ? sin(sv(0, .62, u) * PI * .5) : cos(sv(.62, .78, u) * PI * .5), ba = u > .76 ? exp(-(u - .76) * 16) : 0; return { ...mD(-.035, .835 + .100 * k, .520, .15, 0, 0, [-.45, -1, -.1]), ...mE(.045, .920 + .100 * k, .505, .15, 0, 0, [.6, -1, -.1]), inc: .12 - .07 * k, tx: .12 - .12 * k, ry: .035 * k - .02 * ba, am: .05 * k - .10 * ba, cx: .02 + .08 * ba - .04 * k, rz: -.05, ore: -.25 * ba } },
  lava(t, P) { const a = t * 7.5; return { ...mD(-.055 + .055 * cos(a), .885 + .022 * sin(a), .455 + .030 * sin(a), .15, .1, -.10, [-1, .5, -.1]), ...mE(.135 - .012 * cos(a), .870, .450, .2, .4, 0, [1, .5, -.1]), inc: .11, tx: .10, ty: .05 * cos(a), tz: .035 * sin(a), cx: .02, cz: .07 * sin(a * .5), qz: .04 * sin(a), rz: -.05 } },
  apaga(t, P) { return { ...mE(.110, .500, .335, .3, .4, 0), ...mD(-.055, .745 + .008 * sin(t * 41), .345, .3, 0, .1), ax: .006 * sin(t * 47), ay: .385 + .006 * sin(t * 53), az: .430, ar: -.10, inc: -.10, tx: -.08, ty: .16 * sin(t * 3.1), rz: -.03 + .006 * sin(t * 39), cx: .05, lx: .145, lz: .07, mx: -.145, mz: -.07, am: -.03 } },
};
// golpes por segundo no relógio próprio, e em que ponto do ciclo a ferramenta encosta
const RITMO = { corta: 3.9, soca: 1.9, lava: 7.5 / TAU }, FASE = { corta: .56, soca: .78, lava: 0 };
// quantos golpes cabem num preparo (igual ao motor): passe golpe = est.prog * GOLPES[acao] em atualiza e o impacto cai junto do evento
export const GOLPES = { corta: 7, soca: 5, lava: 5 }, FERRAMENTAS = { corta: 'faca', soca: 'pilao', lava: 'esponja' };

export const HUMOR = { // abre, feliz(pálpebra de baixo), inclina, pupila, boca, bocaAberta, sobrancelha altura, giro
  neutro: [1.02, .05, .08, 1.10, .95, .10, 1.62, .10], feliz: [1.04, .12, .06, 1.10, 1, .46, 1.70, .04], rindo: [1, .92, 0, 1, 1, .72, 1.66, -.14], foco: [.94, .08, .20, 1, .35, 0, 1.30, .20], esforco: [.80, .10, .40, .92, -.20, .16, 1.24, .44], bravo: [.80, .05, .42, .85, -.55, .12, 1.18, .42], triste: [.78, 0, -.34, 1.05, -.80, .05, 1.50, -.46], assustado: [1.12, 0, -.08, .62, -.35, .62, 1.80, -.30], tonto: [.60, .10, -.12, .70, -.10, .34, 1.62, -.30], sono: [.30, 0, 0, 1, .4, 0, 1.45, -.08], esperto: [.80, .18, .12, 1, .85, 0, 1.55, .10],
};
export const GESTOS = { comemora: 1.7, triste: 2.0, sinal: 1.15, pega: .30, larga: .24, arremessa: .46, susto: .85, jeito: 1.5 };

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), q1 = new Quaternion(), q2 = new Quaternion(), v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), v4 = new Vector3(), m1 = new Matrix4(), m2 = new Matrix4(), UM = new Vector3(1, 1, 1);
const euler = (q, x, y, z) => { q.setFromAxisAngle(Y, y); if (x) q.multiply(q2.setFromAxisAngle(X, x)); if (z) q.multiply(q2.setFromAxisAngle(Z, z)); return q };
const base3 = (m, d, p) => { const e = v3.copy(p).addScaledVector(d, -p.dot(d)); if (e.lengthSq() < 1e-6) e.set(0, 1e-3, 1).addScaledVector(d, -d.z); e.normalize(); return m.makeBasis(d, e, v4.crossVectors(d, e)) };

export class Anima {
  constructor(ficha, U, pos) { // U: uniformes do rosto. pos: quem recebe poeira, estrela e gota
    this.J = ficha.J.map(j => new Vector3(...j)); this.u = U; this.po = pos; this.id = ficha.id; const g = this.jt = { palpebra: 1, calma: 0, passo: 1, salto: 1, cabeca: -.25, cauda: 0, abana: 1, ...ficha.jeito }; this.pp = ficha.p;
    this.dq = ficha.J[0][1] - .37; this.dt_ = ficha.J[3][1] - .548; // diferença de altura do ombro para o padrão
    this.P = this.J.map(j => j.clone()); this.Q = this.J.map(() => new Quaternion()); this.S = this.J.map(() => 1); this.M = this.J.map(() => new Matrix4()); this.B = this.J.map((j, k) => ({ matrixWorld: this.M[k] })); // ossos no formato que o three lê
    this.so = ['faca', 'pilao', 'esponja'].map(n => O[n]); this.t = Math.random() * 9; this.sem = Math.random() * 100; this.fase = 0; this.w = { anda: 0, corre: 0, leva: 0, mira: 0, tonto: 0, caiu: 0, corta: 0, soca: 0, lava: 0, apaga: 0 }; this.tipo = 'ing'; this.ta = 0; this.fer = [0, 0, 0]; this.g = null; this.vel = 0; this.yaw = null; this.pos = null;
    this.mInc = new Mola(9, .55); this.mRol = new Mola(9, .6); this.mAm = new Mola(24, .32); this.mCab = new Mola(17, .42); this.mCabY = new Mola(15, .6); this.mR = [new Mola(9, .30), new Mola(8, .28), new Mola(7, .25)]; this.mRx = [new Mola(10, .32), new Mola(9, .3), new Mola(8, .27)]; this.mO = [new Mola(20, .26), new Mola(18, .26)]; this.mCh = new Mola(19, .30); this.mSa = new Mola(13, .35); this.mQ = new Mola(16, .45); this.mItem = new Mola(18, .35); this.mAsa = new Mola(16, .4);
    this.cara = [...HUMOR.neutro]; this.pisca = 1 + Math.random() * 3; this.olha = [0, 0]; this.olhaA = [0, 0]; this.tOlha = 0; this.yAnt = 0; this.vy = 0; this.pisou = 0; this.item = new Vector3(0, .72, .44); this.itemQ = new Quaternion(); this.pose = { ...NEUTRA }; this.assenta(0)
  }
  gesto(n) { if (!GESTOS[n]) return; if (n === 'pega' || n === 'larga') { this.mAm.v -= 1.6; if (this.g && this.g.n !== 'pega' && this.g.n !== 'larga') return } this.g = { n, t: 0, w: 0, f: 0 }; if (n === 'susto') this.mAm.v += 3; }
  passo(dt, e, mundo) { // e: {vel, corre, acao, carrega, mira, tonto, caiu, humor}; mundo: {x,z,a} do grupo, para inércia e poeira
    dt = min(dt, .1); this.t += dt; const { w, jt, t } = this, v = typeof e.vel === 'number' ? abs(e.vel) : e.vel ? hypot(e.vel[0] ?? e.vel.x ?? 0, e.vel[1] ?? e.vel.z ?? 0) : 0, dv = dt > 0 ? (v - this.vel) / dt : 0; this.vel += (v - this.vel) * perto(26, dt);
    const ac = e.acao && ACOES[e.acao] ? e.acao : '', vs = this.vel, cai = !!e.caiu, ton = !!e.tonto && !cai, corre = !!e.corre || vs > 5.2;
    const mira = typeof e.mira === 'number' ? e.mira : e.mira ? 1 : 0, mirando = (e.acao === 'mira' || mira > 0) && !ac;
    w.anda += ((vs > .15 ? min(1, vs / 1.6) : 0) - w.anda) * perto(16, dt); w.corre += ((corre ? 1 : 0) - w.corre) * perto(12, dt); w.leva += ((e.carrega ? 1 : 0) - w.leva) * perto(e.carrega ? 26 : 18, dt); w.mira += ((mirando ? 1 : 0) - w.mira) * perto(20, dt); w.tonto += ((ton ? 1 : 0) - w.tonto) * perto(9, dt); w.caiu += ((cai ? 1 : 0) - w.caiu) * perto(14, dt);
    for (const k in ACOES) w[k] += ((ac === k ? 1 : 0) - w[k]) * perto(18, dt); if (ac !== this.ac) { this.ac = ac; this.ta = 0 } this.ta += dt; if (e.carrega) this.tipo = LEVA[e.carrega] ? e.carrega : 'ing';
    // giro e aceleração do grupo no mundo
    let dy = 0; if (mundo) { if (this.yaw !== null && dt > 0) dy = lim(volta(mundo.a - this.yaw) / dt, -14, 14); this.yaw = mundo.a }
    const P = this.pose; Object.assign(P, NEUTRA);
    // parado: respira, troca o peso, olha em volta
    const re = sin(t * (2.1 - .5 * jt.calma)), pa = 1 - w.anda, tro = sin(t * .55 + this.sem); P.am += re * .010 * pa; P.tx += re * .018; P.cx += -re * .022; P.ey += re * .006; P.dy += re * .006; P.qz += tro * .035 * pa; P.rx += tro * .012 * pa; P.tz -= tro * .03 * pa; P.cz += tro * .04 * pa * (1 - w.leva * .5); const lg = .012 + (this.J[3].x - .150) * 1.3, al = .07 - this.dt_; P.ex += lg; P.dx -= lg; P.ey += .085; P.dy += .085; // al: leva mãos à altura da bancada, que é a mesma para todos
    // andar e correr: a fase anda com a distância, então o pé não patina
    const pas = jt.passo * mix(.62, .98, w.corre) + vs * .07; this.fase = (this.fase + vs * dt / max(.2, pas)) % 1; const f = this.fase * TAU, A = (.105 + .055 * w.corre) * w.anda, H = (.070 + .055 * w.corre) * w.anda, pe = a => { const s = sin(a), c = cos(a); return [c * A * (s > 0 ? 1 : .96) - .02 * w.corre, max(0, s) * H, s > 0 ? .55 * sin(a * 1 - .6) * w.anda : -.12 * c * w.anda] }, [z1, y1, p1] = pe(f), [z2, y2, p2] = pe(f + PI); P.lz = z1; P.ly = y1; P.lp = p1; P.mz = z2; P.my = y2; P.mp = p2; P.lx -= .022 * w.anda; P.mx += .022 * w.anda;
    const sal = abs(sin(f + .35)); P.ry += w.anda * ((.034 + .030 * w.corre) * sal - .020) * jt.salto; P.am += w.anda * (sal - .5) * .055; P.qy += cos(f) * .20 * w.anda; P.ty -= cos(f) * .26 * w.anda * (1 - .6 * w.leva); P.qz += sin(f) * .06 * w.anda; P.rx += sin(f) * .012 * w.anda; P.tz -= sin(f) * .07 * w.anda; P.cz += sin(f) * .05 * w.anda; P.cy += cos(f) * .05 * w.anda;
    P.inc += .09 * w.anda + .17 * w.corre * w.anda; P.cx -= (.05 + .15 * w.corre) * w.anda; const ba = cos(f) * w.anda, am = .115 + .06 * w.corre; P.ez += -ba * am + .02 * w.corre; P.dz += ba * am + .02 * w.corre; P.ey += w.anda * (.045 + .075 * w.corre) + max(0, -ba) * .05; P.dy += w.anda * (.045 + .075 * w.corre) + max(0, ba) * .05; P.ex -= .02 * w.anda; P.dx += .02 * w.anda; P.ef += .3 * w.corre; P.df += .3 * w.corre; P.ore = .35 * w.corre * w.anda; P.ra += .10 * w.anda + .25 * w.corre * w.anda;
    // poeira: no arranque e em cada pisada da corrida
    const pis = floor(this.fase * 2 + .55); if (pis !== this.pisou) { this.pisou = pis; if (w.anda > .5 && this.po) this.po.solta(corre ? 'poeira' : 'passo', pis % 2 ? .1 : -.1, .03, -.06, corre ? 2 : 1); this.mCab.v += .25 * w.anda } if (corre && !this.corria && this.po) { this.po.solta('poeira', 0, .05, -.15, 7); this.mAm.v -= 2.2 } this.corria = corre;
    // carregar
    if (w.leva > .001) { const L = LEVA[this.tipo], k = w.leva; for (const n of MAOS) if (n in L) P[n] += (L[n] - P[n]) * k; P.tx += (L.tx || 0) * k; P.inc *= 1 - .35 * k; this.alto = (this.alto || 0) + ((this.tipo === 'extintor' ? 0 : e.perto ? .16 : .03 * (1 - w.anda)) - (this.alto || 0)) * perto(14, dt); const bo = (sal - .5) * .022 * w.anda * k + (this.alto + al * (this.tipo === 'extintor' ? .1 : e.perto ? 1 : .15)) * k; /* encostado numa bancada a comida sobe acima do tampo */ P.ay += bo; P.ey += bo; P.dy += bo }
    // ações de bancada
    for (const n in ACOES) if (w[n] > .001) { const Q = ACOES[n](n !== 'apaga' && e.golpe != null ? (e.golpe + FASE[n]) / RITMO[n] : this.ta, P); const sb = n === 'apaga' ? al * .1 : al; Q.ey += sb; Q.dy += sb; if ('ay' in Q) Q.ay += sb; mistura(P, Q, w[n]) }
    { const s = max(w.corta, w.soca, w.lava); P.cy += (jt.vira || 0) * s; P.ry += (.045 + (jt.sobe || 0)) * s; P.tx *= 1 - .45 * s; /* na ponta dos pés: o rosto fica acima do tampo */ P.cx -= (jt.ergue || 0) * max(s, w.leva) } // focinho comprido olha de lado e não cobre as mãos
    // mirar: gira o tronco, leva a comida para trás, a outra mão aponta
    if (w.mira > .001) { const c = lim(mira, 0, 1), tr = sin(t * 34) * .004 * c; mistura(P, { ...mD(-.410 + tr, .690 + .03 * c, -.03 - .07 * c, -.5, 1.2, 0, [-.8, -.5, -.6]), ...mE(.120, .700, .330, -.1, -.6, 0, [.8, -.6, 0]), ax: -.455 + tr, ay: .755 + .03 * c, az: -.035 - .07 * c, ar: -.15, ty: -.42 - .22 * c, inc: -.07 - .05 * c, tx: -.05, cy: .34 + .18 * c, am: -.03 - .04 * c, lx: .13, lz: .10, mx: -.13, mz: -.09 }, w.mira) }
    this.gestoPasso(dt, P);
    if (w.tonto > .001) { const a = t * 5.2; mistura(P, { ...maos(.27, .33, .10, .3, 0, 0), lx: .15, mx: -.15, lz: .02, mz: -.02, ly: 0, my: 0, lp: 0, mp: 0 }, w.tonto * .85); soma(P, { rx: .035 * cos(a), rz: .03 * sin(a), rol: -.14 * cos(a), inc: .12 * sin(a), cx: .22 * sin(a - .7), cz: -.26 * cos(a - .7), am: -.05, ore: .4 }, w.tonto); if (this.po && w.tonto > .5) this.po.estrelas(t) }
    if (w.caiu > .001) { const a = t * 17; mistura(P, { ...mE(.41 + .04 * sin(a), .83 + .07 * cos(a), .06, -.2, 0, 0, [1, -.3, -.4]), ...mD(-.41 - .04 * sin(a + 2), .83 + .07 * cos(a + 2), .06, -.2, 0, 0, [-1, -.3, -.4]), ly: .09 + .05 * sin(a), my: .09 - .05 * sin(a), lz: .10 * cos(a), mz: -.10 * cos(a), lp: .4, mp: .4, inc: -.22, cx: -.18, ry: .02, rol: .10 * sin(t * 6), am: .05, ore: -.5 }, w.caiu) }
    // inércia: arranca inclinando para trás, freia jogando para a frente, deita na curva
    const ai = lim(dv, -40, 40); this.mInc.vai(lim(ai * -.006, -.14, .14), dt); this.mRol.vai(lim(-dy * vs * .010, -.20, .20), dt); P.inc += this.mInc.x; P.rol += this.mRol.x; P.am += this.mAm.vai(0, dt);
    this.monta(P, dt, dy); this.face(dt, e, { ac, mirando, corre, ton, cai })
  }
  gestoPasso(dt, P) {
    const g = this.g; if (!g) return; g.t += dt; const d = GESTOS[g.n]; if (g.t >= d) { this.g = null; return } const u = g.t / d, k = sv(0, .10, u) * sv(1, .80, u), lv = 1 - this.w.leva, s = this.jt.salto, po = this.po, uma = (i, fn) => { if (g.f === i) { g.f++; fn() } };
    if (g.n === 'comemora') { const n = u * 2.0, i = floor(n), q = n - i, h = max(0, sin(sv(.14, .86, q) * PI)), ag = q < .16 ? sin(q / .16 * PI) : q > .86 ? sin((q - .86) / .14 * PI) : 0; soma(P, { ry: .24 * h * s, am: -.16 * ag + .07 * sin(q * TAU) * (h > 0 ? 1 : 0), gir: i ? TAU * sv(.14, .86, q) : 0, cx: -.16 * h, ore: -.5 * h, ra: .5 * h, lp: .5 * h, mp: .5 * h, ly: .05 * h, my: .05 * h, lx: .02 * h, mx: -.02 * h, qz: .10 * sin(n * PI) }, k); const y = .80 + .06 * sin(g.t * 19); mistura(P, { ...maos(.430, y, .03, -.25, 0, 0, [1, -.3, -.3]) }, k * lv); if (q > .86) uma(i, () => { po?.solta('poeira', 0, .03, 0, 5); this.mCab.v += 3 }) }
    else if (g.n === 'triste') { const b = sin(u * PI * 5) * sv(.25, .4, u) * sv(.9, .7, u); soma(P, { tx: .26, cx: .30, inc: .05, am: -.07, cy: .22 * b, ore: .75, ra: -.5, ry: -.012 }, k); mistura(P, maos(.225, .275, .115, .1, 0, 0), k * lv); if (u > .3) uma(0, () => po?.solta('gota', .1, .95, .22, 1)); if (u > .55) uma(1, () => po?.solta('gota', -.1, .95, .22, 1)) }
    else if (g.n === 'sinal') { const h = abs(sin(u * PI * 3)) * sv(1, .7, u), ac = sin(g.t * 17); soma(P, { ry: .055 * h * s, am: .05 * h - .03, cz: -.10, cx: -.12, tz: -.10, ore: -.35, ra: .3 }, k); mistura(P, mE(.385 + .055 * ac, .850, .08, -.35, .4, .35 * ac, [1, -.4, -.2]), k * (1 - .0 * lv)); uma(0, () => po?.solta('nota', .22, 1.18, .1, 1)) }
    else if (g.n === 'pega' || g.n === 'larga') { const h = sin(u * PI); soma(P, { rz: .055 * h, inc: .15 * h, tx: .08 * h, cx: .04 * h, az: .045 * h, ay: -.045 * h, ez: .06 * h, dz: .06 * h, ey: -.03 * h, dy: -.03 * h }, 1); if (g.n === 'larga') mistura(P, maos(.150, .735, .34, 0, .5, 0), h * lv) }
    else if (g.n === 'arremessa') { const a = sv(.0, .34, u), f = sv(1, .55, u); mistura(P, { ...mD(mix(-.36, -.03, a), mix(.72, .70, a) + .16 * sin(a * PI), mix(-.10, .37, a), mix(-.6, .5, a), 0, 0, [-1, -.3, -.3]), ...mE(mix(.12, .29, a), mix(.70, .45, a), mix(.33, -.10, a), .1, 0, 0) }, f); soma(P, { ty: mix(-.55, .60, a), qy: mix(-.2, .25, a), inc: mix(-.10, .20, a), rz: .07 * a, cy: mix(.4, -.45, a), am: mix(-.06, .06, a), mp: .7 * a, my: .05 * a, mz: -.09 * a, lz: .11 }, f); if (a > .5) uma(0, () => po?.solta('poeira', .1, .03, .1, 2)) }
    else if (g.n === 'susto') { const h = sin(sv(0, .45, u) * PI), tr = sin(g.t * 60) * .008 * (1 - u); soma(P, { ry: .13 * h * s, rz: -.05 * sv(0, .2, u), rx: tr, inc: -.17, cx: -.10, am: .09 * h - .04 * sv(.4, .6, u), ore: -.8, ra: .8 }, k); mistura(P, maos(.350, .700, .170, -.5, .8, 0, [1, -.7, 0]), k * lv); uma(0, () => { po?.solta('gota', .2, 1.12, .05, 1); po?.solta('gota', -.2, 1.12, .05, 1) }) }
    else if (g.n === 'jeito') { const c = sv(0, .30, u), e = sv(.30, .40, u), h = sin(sv(.32, .80, u) * PI); soma(P, { am: -.17 * c * (1 - e) + .10 * h, ry: .20 * h * s, gir: TAU * 2 * sv(.30, .82, u), tx: .20 * c * (1 - e) - .10 * h, cx: .12 * c * (1 - e) - .18 * h, ra: .5 * h, ore: .4 * c * (1 - e) - .5 * h, ly: .05 * h, my: .03 * h, lp: .4 * h, mp: .4 * h }, k); mistura(P, maos(.13, .60, .22, .5, 0, 0), k * lv * (1 - e)); mistura(P, maos(.420, .80, .04, -.3, .2, 0, [1, -.3, -.3]), k * lv * e); if (u > .32) uma(0, () => { po?.solta('brilho', 0, .5, 0, 12); po?.solta('poeira', 0, .03, 0, 6) }) }
  }
  // cinemática inversa de dois ossos, com esticada de desenho animado
  membro(a, b, c, alvo, polo, poloB, estica, lado) {
    const { P, Q, J } = this, L1 = v1.subVectors(J[b], J[a]).length(), L2 = v1.subVectors(J[c], J[b]).length(); const D = v1.subVectors(alvo, P[a]); let d = max(.02, D.length()); D.divideScalar(d); const tot = L1 + L2; let e = 1; if (d > tot * .985) { e = min(estica, d / (tot * .985)); d = min(d, tot * .985 * e) }
    const l1 = L1 * e, l2 = L2 * e, ca = lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = sqrt(1 - ca * ca), n = v2.copy(polo).addScaledVector(D, -polo.dot(D)); if (n.lengthSq() < 1e-5) n.set(0, 0, 1).addScaledVector(D, -D.z); n.normalize();
    P[b].copy(P[a]).addScaledVector(D, l1 * ca).addScaledVector(n, l1 * sa); P[c].copy(P[a]).addScaledVector(D, d); const pol = this._n || (this._n = new Vector3()); pol.copy(n); const A = P[a], Bp = P[b], Cp = P[c], u = this._u || (this._u = new Vector3());
    for (const [i, p, q] of [[a, A, Bp], [b, Bp, Cp]]) { const jb = i === a ? b : c; u.subVectors(J[jb], J[i]).normalize(); base3(m1, u, poloB).transpose(); u.subVectors(q, p).normalize(); base3(m2, u, pol); m2.multiply(m1); Q[i].setFromRotationMatrix(m2) }
  }
  filho(k, x = 0, y = 0, z = 0, s = 1) { const p = PAI[k], { P, Q, J, S } = this; P[k].subVectors(J[k], J[p]).multiplyScalar(S[p] === 0 ? 1 : 1).applyQuaternion(Q[p]).add(P[p]); euler(q1, x, y, z); Q[k].copy(Q[p]).multiply(q1); S[k] = s }
  assenta(dt) { this.monta({ ...NEUTRA }, dt, 0) }
  monta(P, dt, dy) {
    const { J, Q, S, jt } = this, p = this.P, a = this._a || (this._a = new Vector3()), b = this._b || (this._b = new Vector3()), dq = this.dq;
    // quadril (gira em volta do chão para a inclinação ter peso), tronco e cabeça
    const inc = P.inc, h0 = J[0].y; euler(Q[0], inc, P.gir + P.qy, P.rol + P.qz); p[0].set(P.rx - sin(P.rol) * h0 * .5, h0 + P.ry - (1 - cos(inc)) * h0 - .012, P.rz + sin(inc) * h0 * .55); S[0] = 1; this.filho(1, P.tx, P.ty - P.qy, P.tz - P.qz);
    const vy = dt > 0 ? (P.ry - this.yAnt) / dt : 0, ay = dt > 0 ? lim((vy - this.vy) / dt, -60, 60) : 0; this.yAnt = P.ry; this.vy = vy;
    if (dt > 0) { this.mCab.vai(lim(-vy * .05, -.12, .12), dt); this.mCabY.vai(lim(-dy * .035, -.35, .35), dt); this.mO[0].vai(lim(-vy * .30 + P.ore, -1, 1.1), dt); this.mO[1].vai(lim(-vy * .30 + P.ore + dy * .02, -1, 1.1), dt); this.mCh.vai(lim(vy * .06, -.1, .1), dt); this.mSa.vai(lim(this.vel * .055 + abs(P.lz) * .5 - vy * .15, -.3, .5), dt) }
    this.filho(2, P.cx + this.mCab.x + jt.cabeca - inc * .45 - P.tx * .55, P.cy + this.mCabY.x, P.cz - P.rol * .6);
    // braços: alvo no espaço do tronco
    const alvo = (x, y, z) => a.set(x, y + (y > .5 ? this.dt_ : this.dt_ * 1), z).sub(J[1]).applyQuaternion(Q[1]).add(p[1]), dir = (x, y, z) => b.set(x, y, z).applyQuaternion(Q[1]).normalize(), PB = this._pb || (this._pb = new Vector3(0, 0, -1)), PF = this._pf || (this._pf = new Vector3(0, 0, 1));
    for (const [s, o, c, m] of [[1, 3, 4, 5], [-1, 6, 7, 8]]) { const E = s > 0; for (const k of [o]) p[k].subVectors(J[k], J[1]).applyQuaternion(Q[1]).add(p[1]); this.membro(o, c, m, alvo(E ? P.ex : P.dx, E ? P.ey : P.dy, E ? P.ez : P.dz), dir(E ? P.epx : P.dpx, E ? P.epy : P.dpy, E ? P.epz : P.dpz), PB, 2.7); const f = E ? P.ef : P.df, r = E ? P.er : P.dr, d = E ? P.ed : P.dd; q1.setFromAxisAngle(v1.set(BU[0] * s, BU[1], 0), r * s); q1.multiply(q2.setFromAxisAngle(v1.set(0, 0, 1), -f * s)); q1.multiply(q2.setFromAxisAngle(v1.set(BN[0] * s, BN[1], 0), d * s)); Q[m].copy(Q[c]).multiply(q1) }
    // pernas: alvo no chão, no espaço do boneco
    const gi = P.gir, cg = cos(gi), sg = sin(gi); for (const [s, o, c, m] of [[1, 9, 10, 11], [-1, 12, 13, 14]]) { const E = s > 0; p[o].subVectors(J[o], J[0]).applyQuaternion(Q[0]).add(p[0]); let x = (E ? P.lx : P.mx) + J[11].x * s - PE[0] * s, y = J[11].y + (E ? P.ly : P.my) * (1 + dq * 2) + max(0, P.ry) * .92, z = (E ? P.lz : P.mz) * (1 + dq * 1.6) + J[11].z; a.set(x * cg + z * sg, y, -x * sg + z * cg); this.membro(o, c, m, a, b.set(sg + s * .12 * cg, 0, cg - s * .12 * sg).normalize(), PF, 1.15); euler(Q[m], (E ? P.lp : P.mp), gi + s * .10, 0) }
    // rabo, orelhas, chapéu, saia: atrasados
    const abana = sin(this.t * (this.w.anda > .3 ? 7 : 2.3) + this.sem) * (.10 + .10 * this.w.anda) * jt.abana; if (dt > 0) { this.mR[0].vai(lim(-dy * .045, -.7, .7) + abana + P.rb, dt); this.mR[1].vai(this.mR[0].x * .9 + abana * .6, dt); this.mR[2].vai(this.mR[1].x * .9 + abana * .6, dt); this.mRx[0].vai(lim(P.ra * .55 + vy * .12, -.6, .7), dt); this.mRx[1].vai(this.mRx[0].x * .8, dt); this.mRx[2].vai(this.mRx[1].x * .9, dt) }
    for (let k = 0; k < 3; k++) this.filho(15 + k, this.mRx[k].x + jt.cauda * .3 - (k ? 0 : inc * .5), this.mR[k].x, 0);
    const ti = max(0, sin(this.t * .9 + this.sem) - .985) * 22 * sin(this.t * 40); this.filho(18, -this.mO[0].x, 0, -this.mO[0].x * .30 + ti * .3); this.filho(19, -this.mO[1].x, 0, this.mO[1].x * .30); this.filho(20, -this.mCab.x * (jt.chapeu ?? .35), 0, 0); p[20].addScaledVector(v1.set(0, 1, 0).applyQuaternion(Q[2]), max(-.006, this.mCh.x) * (jt.pula ?? 1)); this.filho(21, -this.mSa.x * .55, 0, 0); this.filho(22, (this.bico || 0) * .42, 0, 0);
    const as = this.mAsa.vai((this.w.caiu + (this.g && /comemora|jeito|susto/.test(this.g.n) ? 1 : 0)) * (.35 + .55 * sin(this.t * 30)) + this.w.corre * this.w.anda * (.25 + .15 * sin(this.t * 20)) + .05 * sin(this.t * 2.2), dt || .001); this.filho(23, 0, -as * .5, as * .8); this.filho(24, 0, as * .5, -as * .8);
    for (let k = 0; k < 3; k++) { const n = ['corta', 'soca', 'lava'][k], g = this.w[n] > .35 && (k > 1 || this.ferro) ? 1 : 0; this.fer[k] += (g - this.fer[k]) * perto(24, dt); this.filho(25 + k, 0, 0, 0, this.fer[k] < .02 ? 0 : this.fer[k]) }
    // comida na mão: segue o tronco, mas fica quase em pé
    this.item.set(P.ax, P.ay + this.dt_, P.az).sub(J[1]).applyQuaternion(Q[1]).add(p[1]); euler(this.itemQ, inc * .35 + P.ar + this.mItem.vai(lim(-vy * .12, -.15, .15), dt || .001), P.gir + (P.ty) * .5, P.rol * .5);
    // esticar e achatar guardando o volume, a partir do chão
    const am = lim(P.am, -.38, .38), sy = 1 + am, sx = 1 / sqrt(sy); this.esc = [sx, sy]; for (let k = 0; k < p.length; k++) { v1.setScalar(max(S[k], 1e-4)); const m = this.M[k].compose(p[k], Q[k], v1), e = m.elements; for (const c of [0, 4, 8, 12]) { e[c] *= sx; e[c + 1] *= sy; e[c + 2] *= sx } } this.item.multiply(v1.set(sx, sy, sx))
  }
  face(dt, e, k) {
    const u = this.u, g = this.g?.n, jt = this.jt; let h = typeof e.humor === 'string' && HUMOR[e.humor] ? e.humor : typeof e.humor === 'number' ? (e.humor > .4 ? 'feliz' : e.humor < -.4 ? 'triste' : 'neutro') : 'neutro';
    if (k.ac === 'soca') h = 'esforco'; else if (k.ac) h = 'foco'; else if (k.mirando) h = 'foco'; else if (k.corre && h === 'neutro') h = 'feliz'; if (g === 'comemora' || g === 'jeito') h = 'rindo'; else if (g === 'triste') h = 'triste'; else if (g === 'sinal') h = 'feliz'; else if (g === 'susto') h = 'assustado'; else if (g === 'arremessa') h = 'esforco'; if (k.ton) h = 'tonto'; if (k.cai) h = 'assustado';
    const A = HUMOR[h], c = this.cara, q = perto(17, dt); for (let i = 0; i < 8; i++) c[i] += (A[i] - c[i]) * q;
    // piscada e olhar
    this.pisca -= dt; let pi = 1; if (this.pisca < .16) { pi = abs(this.pisca / .08 - 1); if (this.pisca < 0) this.pisca = Math.random() < .2 ? .22 : 1.6 + Math.random() * 3.4 } this.tOlha -= dt; if (this.tOlha < 0) { this.tOlha = .8 + Math.random() * 2.2; this.olhaA = Math.random() < .5 || k.ac ? [0, k.ac ? -.55 : 0] : [(Math.random() - .5) * 1.1, (Math.random() - .4) * .5] } if (k.ac) this.olhaA[1] = -.6; const ql = perto(22, dt); this.olha[0] += (this.olhaA[0] - this.olha[0]) * ql; this.olha[1] += (this.olhaA[1] - this.olha[1]) * ql;
    if (k.ton) { this.olha[0] = .5 * cos(this.t * 7); this.olha[1] = .5 * sin(this.t * 7) }
    const ab = c[0] * (h === 'assustado' ? 1 : jt.palpebra); u.uOl.value.set(ab > 1 ? mix(.0, ab, pi) : ab * pi, c[1], c[2], c[3]); u.uOlha.value.set(this.olha[0], this.olha[1]);
    const fala = g === 'sinal' ? .35 + .3 * sin(this.t * 24) : g === 'comemora' ? .1 * sin(this.t * 20) : 0; const ba = max(0, c[5] + fala); this.bico = (this.bico || 0) + (ba - (this.bico || 0)) * perto(30, dt); u.uBoca.value.y = c[4] * (jt.sorri ?? 1); u.uBoca.value.z = this.bico * (jt.bocao ?? 1); u.uSob.value.x = c[6] + (jt.sob ?? 0); u.uSob.value.y = c[7] + (jt.sobGiro ?? 0);
    if (u.uAcende.value !== undefined && jt.acende) u.uAcende.value = jt.acende * (1 + .25 * sin(this.t * 3))
  }
}