// As cinco lendas, tão fofas quanto os bichos. Só matemática, sem three.js.
import { el, elr, gel, cap, cai, su, sx, cano, hex, mx, sv, movel } from './escultor.js';
const { abs, sin, cos, max, min, hypot, atan2, PI } = Math;
export const LENDAS = {};
const tronco = (x, y, z) => su(el(x, y, z, 0, .23, -.02, .25, .235, .22), el(x, y, z, 0, .40, -.01, .19, .17, .17), .10);
const pes = (x, y, z, d, px = .125, pz = .165) => su(d, el(x, y, z, px, .052, pz, .088, .056, .115), .03);
const bracos = (x, y, z, d) => su(d, cap(x, y, z, .195, .385, .03, .145, .25, .185, .068, .058), .03);
// leque de penas ou de gomos: cada um é [ângulo, comprimento, largura], saindo do ombro (bx,by,bz)
const leque = (bx, by, bz, L, e, k = .012) => { const G = L.map(([a, c, w]) => gel(bx + cos(a) * c * .5, by + sin(a) * c * .5, bz, c * .54, w, e, 0, a)); return (x, y, z) => { let d = 9; for (const g of G) d = d > 8 ? g(x, y, z) : su(d, g(x, y, z), k); return d } };

// ───────── dragão: vermelho, barriga creme, asinhas douradas, rabo de coração
{
  const pele = hex('#E2403A'), esc = hex('#A8232E'), papo = hex('#FFE3A6'), asaC = hex('#FFC02E'), asaB = hex('#F58A1F'), chi = hex('#FFF1CF');
  const RB = cano([[0, .14, -.16], [.2, .09, -.28], [.37, .10, -.20], [.42, .24, -.13]], [.11, .08, .055, .036], .05), cora = (x, y, z) => su(cap(x, y, z, .425, .275, -.13, .425, .385, -.125, .066, .010), el(abs(x - .425), y, z, .045, .275, -.13, .042, .034, .034), .03);
  const LQ = [[1.05, .30, .062], [.55, .33, .066], [.05, .28, .062]], AS = leque(.19, .36, -.13, LQ, .034, .02), asa = (x, y, z) => AS(x, y, z + (x - .2) * .35), chifre = cano([[.13, .89, -.02], [.18, .99, -.05], [.165, 1.08, -.03]], [.052, .040, .018]);
  const PC = [[.955, .0], [.90, -.14], [.77, -.225], [.60, -.225], [.40, -.215], [.24, -.255]], CG = PC.map((p, k) => gel(0, p[0], p[1], .032, .062, .055, -k * .28)), crista = (x, y, z) => { let d = 9; for (const g of CG) d = min(d, g(x, y, z)); return d };
  const f = (X, y, z) => {
    const x = abs(X); let d = tronco(x, y, z), c = su(el(x, y, z, 0, .72, -.01, .295, .235, .235), cai(x, y, z, 0, .635, .19, .175, .10, .15, .095), .08); c = su(c, el(x, y, z, .07, .705, .315, .042, .034, .04), .025); d = su(d, c, .04); d = su(d, elr(x, y, z, .31, .775, -.04, .10, .05, .032, 0, .55), .025);
    d = bracos(x, y, z, pes(x, y, z, d)); d = su(d, RB(X, y, z), .05); d = min(d, chifre(x, y, z), crista(x, y, z), cora(X, y, z)); return su(d, asa(x, y, z), .008)
  };
  LENDAS.dragao = { f, passo: 1.06, caixa: [-.53, -.02, -.36, .53, 1.12, .37], pesc: [.46, .58], partes: [{ p: [.2, .38, -.14], e: [0, 0, 1] }, { p: [-.2, .38, -.14], e: [0, 0, 1] }], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (chifre(x, y, z) < .004) return [chi, .3]; if (crista(x, y, z) < .004 || cora(X, y, z) < .004) return [asaC, .35]; if (asa(x, y, z) < .006 && x > .2 && z < 0) { const r = hypot(x - .19, y - .36), an = atan2(y - .36, x - .19), w = abs(((an - .05) / .5 % 1 + 1) % 1 - .5); return [mx(asaC, asaB, sv(.2, .0, r - .08) * .5 + sv(.18, .05, w) * .7), .4, 0, 0, movel(X > 0 ? 1 : 2, sv(.2, .27, x))] }
    let q = mx(pele, papo, max(sv(.10, .15, z) * sv(.175, .125, hypot(x, (y - .25) * .8)) * sv(.46, .4, y), sv(.615, .595, y) * sv(.08, .16, z) * sv(.5, .53, y))); q = mx(q, esc, sv(-.08, -.24, z) * .4); if (y < .05 && z > .235) q = chi; return [q, .34]
  } };
}
// ───────── unicórnio: branco leitoso, crina de três cores, casco dourado
{
  const pele = hex('#FFFFFF'), foc = hex('#FFCFE0'), C3 = [hex('#A66BF0'), hex('#FF78B4'), hex('#3FD0DE')], casco = hex('#F2B632');
  const M = [[.0, .955, .10, .085, .075, .10, 1], [-.085, .985, .0, .10, .085, .11, 0], [-.20, .93, -.05, .095, .10, .11, 2], [-.29, .82, -.04, .085, .105, .11, 1], [-.32, .69, -.03, .075, .10, .10, 0], [-.31, .565, -.01, .062, .085, .08, 2], [.05, .955, -.12, .12, .085, .10, 2], [0, .83, -.21, .13, .12, .08, 0], [0, .65, -.225, .12, .12, .075, 1]];
  const RB = cano([[.06, .16, -.2], [.25, .22, -.28], [.38, .16, -.2], [.42, .06, -.06]], [.055, .085, .075, .032], .04);
  const crina = (X, y, z) => { let d = 9; for (const m of M) { const e = el(X, y, z, m[0], m[1], m[2], m[3], m[4], m[5]); d = d > 8 ? e : su(d, e, .012) } return d }, fu = (x, y, z) => cai(x, y, z, 0, .61, .16, .175, .105, .155, .10);
  const orelha = (x, y, z, d) => sx(su(d, elr(x, y, z, .195, .985, -.0, .05, .092, .034, 0, -.3), .025), -elr(x, y, z, .197, .985, .032, .028, .062, .024, 0, -.3), .01);
  const f = (X, y, z) => {
    const x = abs(X); let d = su(tronco(x, y, z), el(x, y, z, 0, .74, -.01, .275, .235, .23), .05); d = su(d, fu(x, y, z), .07); d = orelha(x, y, z, d); d = su(d, cap(x, y, z, .15, .15, .10, .16, .06, .22, .085, .075), .04); d = su(d, cap(x, y, z, .175, .385, .03, .105, .255, .20, .064, .062), .03); return min(d, crina(X, y, z), RB(X, y, z))
  };
  LENDAS.unicornio = { f, caixa: [-.42, -.02, -.38, .48, 1.10, .35], pesc: [.44, .56], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (crina(X, y, z) < .004) { let m = 9, k = 0; for (const p of M) { const e = el(X, y, z, p[0], p[1], p[2], p[3], p[4], p[5]); if (e < m) { m = e; k = p[6] } } return [C3[k], .38] } if (RB(X, y, z) < .004) return [C3[Math.floor(RB.t(X, y, z) * 6.99) % 3], .38];
    if ((y < .075 && z > .12 && x > .06) || (z > .245 && y > .2 && y < .31)) return [casco, .25, .7]; return [mx(pele, foc, max(sv(.18, .25, z) * sv(.72, .66, y) * sv(.5, .53, y), sv(.045, .025, hypot(x - .197, (y - .985) * .6)) * sv(.005, .02, z))), .32]
  } };
}
// ───────── fênix: pintinho de fogo, topete em chama, asas e leque de penas
{
  const am = hex('#FFD640'), lar = hex('#FF8A1C'), ver = hex('#EE3B24'), bic = hex('#FFB300'), cre = hex('#FFF0C2'), fogo = t => t < .5 ? mx(ver, lar, t * 2) : mx(lar, am, t * 2 - 1);
  const LA = [[.95, .27, .058], [.45, .33, .062], [-.05, .30, .060], [-.55, .24, .056]], AS = leque(.20, .36, -.02, LA, .040, .02), asa = (x, y, z) => AS(x, y, z + (x - .2) * .25), LC = [[1.571, .86, .075], [1.18, .82, .075], [.80, .70, .072]], CA = leque(0, .22, -.20, LC, .040, .015), cauda = (x, y, z) => CA(x, y, z + .02 + y * .10);
  const top = [cano([[0, .93, .02], [.02, 1.06, -.0], [-.015, 1.19, .03]], [.075, .06, .012]), cano([[.07, .92, -.02], [.14, 1.02, -.04], [.13, 1.12, -.01]], [.06, .048, .012]), cano([[-.07, .92, -.02], [-.14, 1.00, -.04], [-.145, 1.09, -.01]], [.06, .046, .012])], topete = (X, y, z) => su(su(top[0](X, y, z), top[1](X, y, z), .02), top[2](X, y, z), .02);
  const f = (X, y, z) => {
    const x = abs(X); let d = su(el(x, y, z, 0, .30, 0, .265, .27, .24), el(x, y, z, 0, .725, .01, .295, .25, .255), .12); d = su(d, topete(X, y, z), .02); let p = el(x, y, z, .11, .035, .15, .072, .036, .10); for (const k of [-.042, .042]) p = su(p, el(x, y, z, .11 + k, .03, .235, .028, .028, .045), .02); d = min(d, p); d = su(d, asa(x, y, z), .01); return min(d, cauda(x, y, z))
  };
  LENDAS.fenix = { f, passo: 1.12, caixa: [-.62, -.02, -.42, .62, 1.24, .34], pesc: [.44, .58], partes: [{ p: [.21, .40, -.02], e: [0, 0, 1] }, { p: [-.21, .40, -.02], e: [0, 0, 1] }], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (y < .08 && z > .06 && el(x, y, z, .11, .035, .17, .1, .06, .16) < .02) return [bic, .35]; if (cauda(x, y, z) < .004 && z < -.12) { const t = sv(.42, .84, hypot(x, y - .22)); return [fogo(t), .4, 0, 1 + .5 * t] }
    if (asa(x, y, z) < .008 && x > .235) { const t = sv(.08, .30, hypot(x - .2, y - .36)); return [fogo(t), .4, 0, 1 + .35 * t, movel(X > 0 ? 1 : 2, sv(.23, .29, x))] } if (topete(X, y, z) < .012 && y > .955) return [fogo(sv(.97, 1.15, y)), .4, 0, 1.3];
    return [mx(mx(lar, ver, sv(.35, .95, y)), cre, sv(.06, .13, z) * sv(1.12, .90, hypot(x / .175, (y - .27) / .20))), .4]
  } };
}
// ───────── boitatá: cobra de fogo enrolada, crista de chamas, olhos que acendem
{
  const pele = hex('#17A89C'), esc = hex('#0B6E77'), papo = hex('#FFE08A'), am = hex('#FFD83A'), lar = hex('#FF7A1A'), ver = hex('#F0402A'), fg = t => t < .5 ? mx(ver, lar, t * 2) : mx(lar, am, t * 2 - 1);
  const P = [], R = []; for (let k = 0; k <= 15; k++) { const t = k / 15, a = -.3 + t * PI * 3.6, r = .30 - t * .13; P.push([cos(a) * r, .105 + t * .25, sin(a) * r]); R.push(.105 - t * .012) } const RL = cano(P, R, .015, 1), T = P[P.length - 1], N = cano([T, [T[0] * .6, .43, -.12], [0, .55, -.09], [0, .66, -.02]], [.093, .10, .10, .10], .04);
  const cauda = cano([P[0], [.40, .14, .06], [.44, .27, .10], [.40, .41, .08]], [.10, .062, .055, .010], .03), cha = [[0, .92, .0, 0, 1.19, .02, .085], [.10, .90, -.03, .185, 1.08, -.03, .07], [-.10, .90, -.03, -.17, 1.10, -.03, .07], [0, .86, -.16, .0, 1.03, -.25, .075], [0, .72, -.21, 0, .82, -.33, .07]];
  const chamas = (X, y, z) => { let d = 9; for (const c of cha) { const e = cap(X, y, z, c[0], c[1], c[2], c[3], c[4], c[5], c[6], .012); d = d > 8 ? e : su(d, e, .02) } return d };
  const cab = (x, y, z) => { let c = su(el(x, y, z, 0, .755, -.0, .285, .215, .225), el(x, y, z, 0, .665, .155, .20, .105, .155), .08); return su(c, el(x, y, z, .06, .72, .285, .03, .022, .03), .02) };
  const f = (X, y, z) => { let d = su(RL(X, y, z), N(X, y, z), .02); d = su(d, cab(abs(X), y, z), .05); return min(d, cauda(X, y, z), chamas(X, y, z)) };
  LENDAS.boitata = { f, caixa: [-.44, -.02, -.44, .52, 1.23, .43], pesc: [.42, .60], tinta: (X, y, z, a, b, c) => {
    if (chamas(X, y, z) < .004) { let m = 9, t = 0; for (const k of cha) { const e = cap(X, y, z, k[0], k[1], k[2], k[3], k[4], k[5], k[6], .012); if (e < m) { m = e; t = ((y - k[1]) + abs(z - k[2]) * .5) / ((k[4] - k[1]) + abs(k[5] - k[2]) * .5) } } return [fg(sv(-.1, .95, t)), .35, 0, 1.55] }
    if (cauda(X, y, z) < .006 && y > .15) { const t = sv(.13, .36, y); return [mx(pele, fg(t), sv(.15, .21, y)), .35, 0, 1 + .5 * t] }
    if (y > .52) return [mx(mx(pele, esc, sv(-.05, -.22, z) * .4), papo, sv(.655, .635, y) * sv(.03, .1, z)), .3]; if (N(X, y, z) < RL(X, y, z)) return [mx(pele, papo, sv(.02, .07, z + .06)), .3];
    const w = sin(RL.t(X, y, z) * 62), lz = sv(.25, .55, w) * sv(-.25, .1, b); let q = mx(pele, esc, sv(.1, -.7, b) * .4); q = mx(q, papo, sv(-.35, -.62, b)); return [mx(q, mx(lar, am, sv(.4, 1, w)), lz), .3, 0, lz > .4 ? 1.35 : 0]
  } };
}
// ───────── boto-cor-de-rosa: em pé na cauda, sorriso, chapéu branco da lenda
{
  const pele = hex('#FF8DB8'), cla = hex('#FFE0EA'), esc = hex('#E85F97');
  const bico = (x, y, z) => cap(x, y, z, 0, .655, .16, 0, .665, .385, .112, .068), nad = (x, y, z) => elr(x, y, z, .285, .335, .055, .052, .165, .085, -.25, .62), CD = cano([[0, .20, -.05], [.13, .10, -.17], [.27, .12, -.19], [.355, .20, -.16]], [.19, .12, .075, .045], .06), NC = [gel(.375, .275, -.15, .042, .105, .034, 0, .55), gel(.425, .215, -.15, .105, .042, .034, 0, .12)];
  const f = (X, y, z) => {
    const x = abs(X); let d = su(el(x, y, z, 0, .32, 0, .245, .32, .225), el(x, y, z, 0, .735, 0, .29, .235, .245), .11); d = su(d, el(x, y, z, 0, .80, .13, .19, .14, .14), .05); d = su(d, bico(x, y, z), .055); d = su(d, CD(X, y, z), .06); d = su(d, su(NC[0](X, y, z), NC[1](X, y, z), .02), .03);
    d = su(d, nad(x, y, z), .025); return su(d, elr(x, y, z, 0, .47, -.225, .034, .125, .085, .7), .03)
  };
  LENDAS.boto = { f, caixa: [-.44, -.02, -.36, .56, 1.0, .47], pesc: [.44, .58], partes: [{ p: [.21, .43, .03], e: [0, 0, 1] }, { p: [-.21, .43, .03], e: [0, 0, 1] }], tinta: (X, y, z, a, b, c) => { const x = abs(X); let q = mx(pele, cla, max(sv(.04, .13, z) * sv(1.12, .88, hypot(x / .185, (y - .25) / .25)), sv(.655, .635, y - (z - .2) * .04) * sv(.10, .16, z) * sv(.52, .55, y))); q = mx(q, esc, max(sv(-.1, -.3, z) * .35, sv(.24, .16, y) * sv(.3, .36, x) * .4)); return [q, .42, 0, 0, nad(x, y, z) < .012 ? movel(X > 0 ? 1 : 2, sv(.22, .29, x)) : 0] } };
}
