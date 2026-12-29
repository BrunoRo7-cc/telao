// Os oito bichos: cabeção, corpo gordinho, sentados de frente para +Z. Só matemática, sem three.js.
import { el, elr, gel, cap, cai, su, sx, fio, cano, tor, hex, mx, sv, movel } from './escultor.js';
const { abs, sin, cos, max, min, hypot, atan2 } = Math;
export const BICHOS = {};
// tronco em pera, pés e braços que quase todos dividem
const tronco = (x, y, z) => su(el(x, y, z, 0, .23, -.02, .25, .235, .22), el(x, y, z, 0, .40, -.01, .19, .17, .17), .10);
const pes = (x, y, z, d, px = .125, pz = .165) => su(d, el(x, y, z, px, .052, pz, .088, .056, .115), .03);
const bracos = (x, y, z, d) => su(d, cap(x, y, z, .195, .385, .03, .145, .25, .185, .068, .058), .03);
const orelha = (x, y, z, d, cx, cy, cz, r, e = .045, fundo = .6) => sx(su(d, el(x, y, z, cx, cy, cz, r, r, e), .03), -el(x, y, z, cx, cy, cz + e * .95, r * fundo, r * fundo, e * .75), .012);

// ───────── capivara: focinho quadrado, olhos de sono, chapéu de palha
{
  const pele = hex('#D9974F'), claro = hex('#FFDDA8'), esc = hex('#7A4522'), foc = hex('#E3AC74');
  const f = (X, y, z) => {
    const x = abs(X); let d = tronco(x, y, z); d = su(d, el(x, y, z, .19, .14, .03, .115, .14, .16), .05);
    let c = cai(x, y, z, 0, .725, -.03, .250, .225, .220, .205); c = su(c, cai(x, y, z, 0, .640, .200, .180, .132, .190, .125), .10); d = su(d, c, .05);
    d = orelha(x, y, z, d, .245, .885, -.045, .058, .042); return bracos(x, y, z, pes(x, y, z, d))
  };
  BICHOS.capivara = { f, caixa: [-.36, -.02, -.3, .36, 1.0, .49], pesc: [.42, .54], tinta: (X, y, z, a, b, c) => { const x = abs(X); let q = mx(pele, claro, sv(.05, .16, z) * sv(.17, .08, hypot(x, (y - .26) * .8)) * sv(.5, .42, y)); q = mx(q, foc, sv(.20, .40, z) * sv(.5, .6, y)); q = mx(q, esc, max(sv(.075, .045, y) * .8, sv(.05, .03, hypot(x - .245, y - .885)) * sv(-.035, -.005, z))); return [q, .42] } };
}
// ───────── onça: rosetas, cauda erguida, cachecol azul
{
  const pele = hex('#F7A623'), claro = hex('#FFF3DC'), esc = hex('#3A1D0E'), len = hex('#2463C9'), fx = hex('#FFD84A'), rosa = hex('#F0A08C');
  const RB = cano([[.05, .10, -.2], [.27, .09, -.27], [.41, .22, -.23], [.40, .42, -.19], [.33, .56, -.19]], [.055, .056, .056, .058, .062]);
  const cach = (X, y, z) => { const t = tor(X, y * .9, z * 1.02, 0, .425, .0, .165, .062), p = cai(X * cos(.2) + (y - .4) * sin(.2), y, z - .035 - (.42 - y) * .1, .085, .33, .165, .055, .115, .026, .022); return su(t, p, .02) };
  const f = (X, y, z) => {
    const x = abs(X); let d = tronco(x, y, z), c = el(x, y, z, 0, .725, 0, .305, .25, .245); c = su(c, el(x, y, z, .17, .645, .07, .13, .11, .14), .06); c = su(c, el(x, y, z, .058, .635, .225, .085, .066, .062), .035); c = su(c, el(x, y, z, 0, .59, .19, .06, .04, .055), .03);
    d = su(d, c, .04); d = orelha(x, y, z, d, .212, .935, -.01, .092, .05); d = bracos(x, y, z, pes(x, y, z, d)); d = su(d, RB(X, y, z), .03); return min(d, cach(X, y, z))
  };
  BICHOS.onca = { f, rabo: RB, caixa: [-.38, -.02, -.35, .49, 1.06, .33], pesc: [.44, .56], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (cach(X, y, z) < .004) return [y < .265 ? fx : len, .75]; if (RB(X, y, z) < .012) { const t = RB.t(X, y, z); return [mx(pele, esc, max(sv(.84, .87, t), sv(.3, .33, t) * sv(.2, .5, sin(t * 38)))), .42] }
    let q = mx(pele, claro, max(sv(.10, .15, z) * sv(.17, .11, hypot(x, (y - .25) * .8)) * sv(.44, .38, y), sv(.10, .06, hypot((x - .055) * .75, y - .625)) * sv(.12, .16, z), sv(.09, .05, y) * .9)); q = mx(q, rosa, sv(.062, .045, hypot(x - .212, y - .935)) * sv(.0, .02, z)); q = mx(q, esc, sv(-.025, -.055, z) * sv(.88, .93, y) * sv(.115, .15, x)); return [q, .42]
  } };
}
// ───────── tucano: bico enorme, asas que batem, óculos de aviador
{
  const preto = hex('#23283A'), am = hex('#FFC928'), lar = hex('#FF7B1C'), ver = hex('#E8362B'), azul = hex('#3FA9F0'), pe = hex('#F28A2E');
  const bico = (X, y, z) => { const x = X * 1.18; let d = cap(x, y, z, 0, .69, .17, 0, .695, .33, .112, .112); d = su(d, cap(x, y, z, 0, .69, .33, 0, .615, .455, .110, .066), .04); return su(d, cap(x, y, z, 0, .61, .475, 0, .555, .485, .07, .035), .03) * .85 };
  const asa = gel(.262, .33, -.035, .062, .175, .13, -.25, .30), RB = (x, y, z) => elr(x * .8, y, z, 0, .16, -.27, .10, .17, .035, -.95);
  const f = (X, y, z) => {
    const x = abs(X); let d = su(el(x, y, z, 0, .30, -.02, .245, .26, .22), el(x, y, z, 0, .74, -.02, .265, .245, .245), .13); d = su(d, el(x, y, z, 0, .985, -.06, .05, .055, .08), .05); d = su(d, asa(x, y, z), .02); d = su(d, RB(x, y, z), .03);
    let p = el(x, y, z, .11, .035, .13, .075, .036, .105); for (const k of [-.045, .045]) p = su(p, el(x, y, z, .11 + k, .03, .215, .03, .03, .05), .02); return min(d, p, bico(X, y, z))
  };
  BICHOS.tucano = { f, bico, caixa: [-.38, -.02, -.46, .38, 1.06, .56], pesc: [.44, .56], partes: [{ p: [.2, .45, -.03], e: [0, 0, 1] }, { p: [-.2, .45, -.03], e: [0, 0, 1] }], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (bico(X, y, z) < .003) { let q = mx(lar, am, sv(.66, .75, y + z * .1)); q = mx(q, ver, sv(.62, .56, y + max(0, .36 - z) * .4) * .8); return [mx(q, preto, max(sv(.448, .462, z + (.62 - y) * .45), sv(.21, .19, z))), .25] } if (y < .075 && z > .04 && el(x, y, z, .11, .035, .15, .1, .06, .15) < .02) return [pe, .4];
    const w = asa(x, y, z) < .012 ? sv(.21, .27, x) : 0; let q = preto; if (w > 0 && y < .27) q = mx(q, azul, sv(.26, .22, y)); if (z < -.2 && y < .17) q = ver; return [q, .3, 0, 0, w > 0 ? movel(X > 0 ? 1 : 2, w) : 0]
  } };
}
// ───────── jacaré: olhos no alto, focinho comprido, crista macia, gravata
{
  const pele = hex('#4DB24A'), esc = hex('#2C8440'), papo = hex('#FFF0B0'), cr = hex('#F7C531');
  const RB = cano([[0, .15, -.16], [.2, .10, -.28], [.38, .085, -.18], [.44, .10, .0]], [.13, .10, .07, .032], .05);
  const queixo = (x, y, z) => el(x, y, z, 0, .585, .165, .168, .072, .220);
  const CR = [0, 1, 2, 3, 4].map(k => gel(0, .93 - k * .148, [-.10, -.205, -.215, -.19, -.225][k], .034, .056 - k * .0016, .058, -.5 + k * .1)), crista = (x, y, z) => { let d = 9; for (const g of CR) d = min(d, g(x, y, z)); return d };
  const f = (X, y, z) => {
    const x = abs(X); let d = tronco(x, y, z), c = el(x, y, z, 0, .70, -.03, .265, .19, .205); c = su(c, el(x, y, z, 0, .680, .18, .205, .088, .245), .07); c = su(c, queixo(x, y, z), .015); c = su(c, el(x, y, z, .075, .735, .385, .05, .036, .045), .03); c = su(c, el(x, y, z, .135, .855, .03, .105, .10, .095), .035); d = su(d, c, .05);
    d = bracos(x, y, z, pes(x, y, z, d, .14, .17)); d = su(d, RB(X, y, z), .06); return z < .1 ? min(d, crista(x, y, z)) : d
  };
  BICHOS.jacare = { f, caixa: [-.37, -.02, -.4, .5, 1.0, .45], pesc: [.40, .5], tinta: (X, y, z, a, b, c) => { const x = abs(X); if (z < .0 && y > .28 && crista(x, y, z) < .004) return [cr, .4]; let q = mx(pele, esc, sv(-.05, -.22, z) * .5); q = mx(q, papo, max(sv(.10, .15, z) * sv(.18, .13, hypot(x, (y - .25) * .8)) * sv(.46, .4, y), sv(.60, .592, y) * sv(.5, .53, y) * sv(.04, .10, z))); return [q, .36] } };
}
// ───────── tatu: casco em faixas gordas, orelhas compridas, capacete amarelo
{
  const casca = hex('#8C6BB0'), sulco = hex('#59407F'), clara = hex('#B596D6'), pele = hex('#F6CDA4'), rosa = hex('#D8697A'), unha = hex('#FFF3DC');
  const RB = cano([[0, .10, -.3], [.18, .08, -.38], [.34, .075, -.28], [.42, .09, -.12]], [.07, .055, .042, .02]);
  const u = (y, z) => y * .9 - z * .42, casco = (x, y, z) => { const e = elr(x, y, z, 0, .36, -.09, .335, .345, .285, .15), v = u(y, z), w = abs(((v * 11.5) % 1 + 1) % 1 - .5), t = sv(.15, .18, v) * sv(.66, .62, v); return sx(e + t * sv(.36, .5, w) * .022, z - .115 + abs(y - .30) * .30, .05) };
  const f = (X, y, z) => {
    const x = abs(X); let d = su(el(x, y, z, 0, .27, -.0, .25, .27, .215), el(x, y, z, 0, .69, .075, .235, .215, .205), .07); d = su(d, cap(x, y, z, 0, .635, .20, 0, .625, .30, .115, .070), .06); d = su(d, el(x, y, z, 0, .645, .362, .046, .038, .032), .02);
    d = sx(su(d, elr(x, y, z, .25, .86, .03, .062, .15, .03, 0, -.5), .025), -elr(x, y, z, .253, .865, .06, .038, .115, .024, 0, -.5), .012); d = bracos(x, y, z, pes(x, y, z, d)); for (const k of [-.045, 0, .045]) d = su(d, el(x, y, z, .125 + k, .035, .27, .02, .024, .032), .008); d = su(d, RB(X, y, z) + sin(X * 55 + z * 30) * .004, .03); return min(d, casco(x, y, z))
  };
  BICHOS.tatu = { f, caixa: [-.38, -.02, -.46, .47, 1.04, .49], pesc: [.42, .54], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (casco(x, y, z) < .003 || (RB(X, y, z) < .01 && z < -.02)) { const v = u(y, z), w = abs(((v * 11.5) % 1 + 1) % 1 - .5), t = sv(.15, .18, v) * sv(.66, .62, v); return [mx(mx(casca, clara, (1 - t) * .35 + .3 * sv(.2, 0, w) * t), sulco, t * sv(.38, .47, w)), .34] }
    let q = mx(pele, rosa, max(sv(.350, .362, z) * sv(.60, .62, y), sv(.05, .025, hypot((x - .253) * 1.2 + (y - .86) * .5, (y - .865) * .45)) * sv(.03, .05, z) * sv(.72, .76, y))); if (y < .06 && z > .255) q = unha; return [q, .42]
  } };
}
// ───────── mico: juba de sol, rabo em caracol, moeda no peito
{
  const ouro = hex('#FF9A1F'), clar = hex('#FFD04F'), esc = hex('#D9590F'), face = hex('#FFDDB4');
  const RB = cano([[.03, .10, -.18], [.22, .09, -.28], [.38, .22, -.27], [.44, .44, -.22], [.36, .60, -.18], [.26, .53, -.19], [.31, .44, -.21]], [.048, .048, .046, .046, .046, .046, .044]);
  const mecha = (x, y, z, n, g, R0, R1, zc, r) => { const p = 2 * Math.PI / n, a = atan2(x, y - .71) + g, q = ((a / p + .5) % 1 + 1) % 1 * p - p / 2, R = hypot(x, y - .71); return cap(R * cos(q), R * sin(q), z, R0, 0, zc, R1, 0, zc - .015, r, .050) }, tras = (x, y, z) => mecha(x, y, z, 9, .349, .22, .365, -.10, .098), juba = (x, y, z) => su(el(x, y, z, 0, .72, -.055, .285, .275, .175), su(mecha(x, y, z, 9, 0, .20, .315, .015, .086), tras(x, y, z), .012), .03), rosto = (x, y, z) => su(el(x, y, z, 0, .70, .055, .215, .185, .16), el(x, y, z, .075, .765, .10, .125, .11, .11), .04);
  const f = (X, y, z) => {
    const x = abs(X); let d = tronco(x * 1.05, y, z); d = su(d, juba(x, y, z), .04); d = min(d, rosto(x, y, z)); d = su(d, el(x, y, z, 0, .625, .175, .085, .06, .06), .04); d = pes(x, y, z, d); d = su(d, cap(x, y, z, .195, .385, .03, .125, .27, .21, .062, .055), .03); return su(d, RB(X, y, z), .03)
  };
  BICHOS.mico = { f, caixa: [-.46, -.02, -.36, .52, 1.17, .33], pesc: [.40, .52], tinta: (X, y, z, a, b, c) => { const x = abs(X), R = hypot(x, y - .71); if (z > .02 && min(rosto(x, y, z), el(x, y, z, 0, .625, .175, .085, .06, .06)) < (z > .10 && y > .55 ? .022 : .005)) return [face, .42]; let q = mx(ouro, clar, y > .42 ? 0 : sv(.12, .17, z) * sv(.16, .1, x) * .9); if (y > .46) q = tras(x, y, z) < mecha(x, y, z, 9, 0, .20, .315, .015, .086) && R > .27 ? mx(esc, ouro, sv(.30, .42, R) * .35) : mx(ouro, clar, sv(.24, .345, R) * .9); if (RB(X, y, z) < .01 && RB.t(X, y, z) > .86) q = clar; if ((y < .06 && z > .2) || (z > .22 && y < .33 && y > .2)) q = face; return [q, .42] } };
}
// ───────── preguiça: máscara clara, sorriso largo, gorro de dormir
{
  const pelo = hex('#A98258'), cl = hex('#C9A478'), esc = hex('#5D4029'), gor = hex('#7A57C8'), bar = hex('#FFF8EA');
  const G = cano([[0, .87, -.03], [.03, 1.02, -.05], [.16, 1.10, -.04], [.29, 1.03, .0], [.335, .91, .03]], [.225, .15, .10, .065, .045], .06), pom = (x, y, z) => el(x, y, z, .345, .845, .035, .068, .068, .068), aba = (x, y, z) => tor(x, y - z * .12, z, 0, .885, -.02, .218, .052);
  const f = (X, y, z) => {
    const x = abs(X); let d = su(tronco(x, y, z), el(x, y, z, 0, .70, 0, .325, .235, .24), .06); d += sin(x * 30 + y * 12) * .0045 * sv(.12, .0, z); d = pes(x, y, z, d, .13, .16);
    d = su(d, fio(x, y, z, [[.215, .40, .02], [.29, .26, .10], [.13, .235, .225]], [.078, .072, .066]), .03); for (const k of [-.036, 0, .036]) d = su(d, cap(x, y, z, .09, .235 + k, .255, .035, .235 + k * .8, .262, .021, .015), .006); return min(d, G(X, y, z), pom(X, y, z), aba(X, y, z))
  };
  BICHOS.preguica = { f, caixa: [-.40, -.02, -.3, .45, 1.24, .35], pesc: [.42, .54], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (min(pom(X, y, z), aba(X, y, z)) < .004) return [bar, .8]; if (G(X, y, z) < .004) return [gor, .6]; if (z > .2 && x < .095 && abs(y - .235) < .07 && c > -.5) return [bar, .3];
    return [mx(mx(pelo, cl, max(sv(.10, .16, z) * sv(.17, .12, x) * sv(.45, .38, y), .35 * (sin(x * 30 + y * 12) * .5 + .5))), esc, sv(.06, .035, y) * .5), .5]
  } };
}
// ───────── quati: nariz arrebitado, máscara escura, rabo de argolas e mochila
{
  const pele = hex('#C8703A'), claro = hex('#FFEBCB'), esc = hex('#4A2718'), moc = hex('#19A38C'), bol = hex('#FFC93C');
  const RB = cano([[.04, .10, -.2], [.24, .10, -.3], [.40, .26, -.29], [.40, .52, -.25], [.32, .74, -.23], [.36, .92, -.2]], [.062, .070, .078, .078, .068, .032]);
  const mochila = (x, y, z) => cai(x, y, z, 0, .33, -.235, .175, .165, .10, .07), bolso = (x, y, z) => cai(x, y, z, 0, .27, -.335, .115, .08, .03, .028), foc = (x, y, z) => su(cap(x, y, z, 0, .655, .16, 0, .655, .32, .125, .078), cap(x, y, z, 0, .655, .32, 0, .70, .415, .078, .052), .03);
  const f = (X, y, z) => {
    const x = abs(X); let d = su(tronco(x, y, z), el(x, y, z, 0, .725, -.01, .285, .235, .225), .05); d = su(d, foc(x, y, z), .06); d = orelha(x, y, z, d, .20, .915, -.03, .075, .045); d = bracos(x, y, z, pes(x, y, z, d)); d = su(d, RB(X, y, z), .025); return min(d, mochila(x, y, z), bolso(x, y, z))
  };
  BICHOS.quati = { f, caixa: [-.36, -.02, -.40, .50, 1.02, .49], pesc: [.42, .54], tinta: (X, y, z, a, b, c) => {
    const x = abs(X); if (bolso(x, y, z) < .003) return [bol, .6]; if (mochila(x, y, z) < .003) return [moc, .6]; if (RB(X, y, z) < .012 && (X > .2 || z < -.24)) { const t = RB.t(X, y, z); return [mx(mx(pele, claro, .55), esc, sv(-.18, .18, sin(t * 34 - .6))), .45] }
    let q = mx(pele, claro, max(sv(.10, .15, z) * sv(.17, .11, hypot(x, (y - .25) * .8)) * sv(.46, .4, y), sv(.20, .27, z) * sv(.70, .655, y + (z - .3) * -.3))); q = mx(q, esc, max(sv(.05, .035, hypot(x - .2, y - .915)) * sv(-.02, 0, z), sv(.07, .045, y) * .85)); return [q, .42]
  } };
}
