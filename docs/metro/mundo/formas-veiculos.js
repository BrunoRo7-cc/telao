// Veículos de brinquedo: carrocerias gordas por campo de distância. Rodas, vidros e metais entram depois, em formas-enfeites.js.
import { el, elr, cap, cai, su, sx, hex, mx, sv } from './escultor.js';
const { abs, sin, max, min, hypot, atan2 } = Math;
export const VEICULOS = {};
const RIGIDO = [-.02, -.01]; // a peça inteira acompanha a inclinação

// ───────── carro: bolha vermelha de teto creme, prancha no bagageiro
{
  const cor = hex('#F0402F'), cre = hex('#FFF1D2'), esc = hex('#2B2F3C'), roda = (y, z, q) => hypot(y - .145, z - q);
  const corpo = (x, y, z) => su(cai(x, y, z, 0, .285, 0, .29, .145, .425, .135), cai(x, y, z, 0, .335, .20, .23, .12, .20, .115), .05), cabine = (x, y, z) => cai(x, y, z, 0, .50, -.055, .245 - (y - .4) * .16, .165, .25 - (y - .4) * .22, .13);
  const f = (X, y, z) => { const x = abs(X); let d = su(corpo(x, y, z), cabine(x, y, z), .05); for (const q of [.245, -.245]) { d = su(d, max(roda(y, z, q) - .195, x - .305, .2 - x), .035); d = sx(d, -max(roda(y, z, q) - .158, .17 - x), .015) } return sx(d, .10 - y, .02) };
  VEICULOS.carro = { f, caixa: [-.35, .06, -.46, .35, .70, .46], pesc: RIGIDO, partes: [{ p: [0, .145, .245], e: [1, 0, 0] }, { p: [0, .145, -.245], e: [1, 0, 0] }], tinta: (X, y, z) => { const x = abs(X); if (y < .125 || (min(roda(y, z, .245), roda(y, z, -.245)) < .162 && x > .16)) return [esc, .7]; return [mx(cor, cre, sv(.585, .598, y)), .22] } };
}
// ───────── moto: uma bolinha de duas rodas, frente redonda, selim fofo e malinhas
{
  const cor = hex('#2E7BF0'), cre = hex('#FFF1D2'), sel = hex('#F0603C'), esc = hex('#6B3A22'), mal = hex('#C98A45'), aco = hex('#C9D2DE');
  const arco = (x, y, z, q, a) => max(hypot(hypot(y - .165, z - q) - .195, x * .36) - .052, a - y), selim = (x, y, z) => su(el(x, y, z, 0, .565, -.13, .135, .062, .15), el(x, y, z, 0, .605, -.27, .115, .070, .055), .05), mala = (x, y, z) => cai(x, y, z, .185, .375, -.225, .060, .092, .110, .05), garfo = (x, y, z) => cap(x, y, z, .125, .47, .235, .125, .165, .245, .034, .034);
  const f = (X, y, z) => {
    const x = abs(X); let d = su(el(x, y, z, 0, .475, .05, .175, .150, .20), cai(x, y, z, 0, .405, -.13, .135, .105, .175, .09), .08); d = su(d, el(x, y, z, 0, .575, .225, .165, .150, .125), .07); d = su(d, el(x, y, z, 0, .27, .0, .140, .125, .115), .06); d = su(d, min(arco(x, y, z, .245, .20), arco(x, y, z, -.245, .17)), .02); return min(d, selim(x, y, z), mala(x, y, z), garfo(x, y, z))
  };
  VEICULOS.moto = { f, caixa: [-.26, .08, -.52, .26, .76, .52], pesc: RIGIDO, partes: [{ p: [0, .165, .245], e: [1, 0, 0] }, { p: [0, .165, -.245], e: [1, 0, 0] }], tinta: (X, y, z) => { const x = abs(X); if (selim(x, y, z) < .003) return [sel, .45]; if (mala(x, y, z) < .003) return [mx(mal, esc, sv(.385, .395, y)), .5]; if (garfo(x, y, z) < .003) return [aco, .2, .9]; return [mx(cor, cre, sv(.355, .340, y) * (hypot(y - .165, abs(z) - .245) > .15 && abs(z) < .16 ? 1 : 0)), .2] } };
}
// ───────── barco: rebocadorzinho de proa alta sobre a própria marola
{
  const azul = hex('#1C86D0'), bra = hex('#FFF8EA'), ver = hex('#F04A35'), deque = hex('#D99A56'), agua = hex('#35C3D6'), esp = hex('#F2FFFF'), preto = hex('#2B2F3C');
  const borda = z => .335 + max(0, z) ** 2 * .75 + max(0, -z - .15) ** 2 * .5, casco = (x, y, z) => sx(el(x, y, z, 0, .36, .02, .285, .30, .455), y - borda(z), .025), oco = (x, y, z) => max(el(x, y, z, 0, .36, .02, .235, .30, .39), borda(z) - .05 - y), cab = (x, y, z) => cai(x, y, z, 0, .43, -.05, .165, .165, .165, .055), teto = (x, y, z) => cai(x, y, z, 0, .605, -.04, .205, .032, .21, .03), cha = (x, y, z) => cap(x, y, z, 0, .62, -.13, 0, .79, -.15, .066, .072);
  const mar = (x, y, z) => { const r = hypot(x, z), a = atan2(x, z); return max(r - .415 - .018 * sin(a * 9), y - .075 - .022 * sin(a * 6 + 1) * sv(.1, .3, r) - .035 * sv(.30, .38, r) * sv(.43, .38, r)) * .7 };
  const f = (X, y, z) => { const x = abs(X); let d = sx(casco(x, y, z), -oco(x, y, z), .012); d = min(d, cab(x, y, z), teto(x, y, z)); d = min(d, sx(cha(x, y, z), y - .80, .01)); return min(d, mar(X, y, z)) };
  VEICULOS.barco = { f, caixa: [-.46, -.02, -.46, .46, .84, .50], pesc: RIGIDO, tinta: (X, y, z, a, b) => {
    const x = abs(X); if (mar(X, y, z) < .003) return [mx(agua, esp, max(sv(.072, .104, y), sv(.04, .012, abs(casco(x, y, z)))) * .95), .12]; if (cha(x, y, z) < .004 && y > .64) return [y > .775 ? preto : y > .70 && y < .745 ? bra : ver, .3]; if (teto(x, y, z) < .003) return [ver, .28]; if (cab(x, y, z) < .003) return [bra, .3];
    if (oco(x, y, z) < .006 && b > .5) return [deque, .55]; const g = borda(z) - y; return [mx(mx(azul, ver, sv(.172, .160, y)), bra, sv(.080, .044, g)), .22] } };
}
// ───────── avião: barrigudo amarelo, asa curta, cauda azul
{
  const cor = hex('#FFC224'), az = hex('#2463C9'), bra = hex('#FFF8EA');
  const asa = (x, y, z) => cai(x, y, z, 0, .40 + x * .10, .05, .52, .032, .135 - x * .06, .03), est = (x, y, z) => cai(x, y, z, 0, .49, -.36, .20, .024, .075, .022), lem = (x, y, z) => cai(x, y, z + (y - .5) * .45, 0, .60, -.345, .026, .145, .08, .024);
  const f = (X, y, z) => { const x = abs(X); let d = su(el(x, y, z, 0, .43, .09, .205, .20, .28), cap(x, y, z, 0, .45, .0, 0, .49, -.37, .175, .055), .06); d = su(d, asa(x, y, z), .035); d = su(d, est(x, y, z), .02); d = su(d, lem(x, y, z), .02); return su(d, cap(x, y, z, .10, .33, .10, .175, .155, .12, .035, .03), .02) };
  VEICULOS.aviao = { f, caixa: [-.55, .10, -.48, .55, .80, .40], pesc: RIGIDO, partes: [{ p: [0, .43, .40], e: [0, 0, 1] }, { p: [0, .115, .12], e: [1, 0, 0] }], tinta: (X, y, z) => { const x = abs(X); if (y > .61 && z < -.2) return [y > .69 ? bra : az, .25]; if (x > .40 && z > -.2) return [x > .455 ? az : bra, .25]; if (x > .13 && z < -.25) return [az, .25]; return [cor, .22] } };
}
// ───────── balão: aqui só o cesto e os saquinhos; o pano listrado entra nos enfeites
{
  const vime = hex('#C98A45'), esc = hex('#8F5A28'), cou = hex('#7A3E1F'), pano = hex('#F2D9A0'), saco = (x, y, z) => el(x, y, z, .205, .135, .07, .045, .062, .045);
  const f = (X, y, z) => { const x = abs(X); let d = cai(x, y, z, 0, .125, 0, .15 + y * .10, .115, .15 + y * .10, .06); d = sx(d, -cai(x, y, z, 0, .24, 0, .135, .16, .135, .05), .01); d += sin(y * 105) * .0035 * (y < .21 ? 1 : 0); d = min(d, hypot(max(abs(max(x, abs(z)) - .158) - .004, 0), y - .242) - .022); return min(d, saco(x, y, z)) };
  VEICULOS.balao = { f, caixa: [-.27, -.02, -.22, .27, .29, .22], pesc: [0, 1.4], passo: .8, tinta: (X, y, z) => { if (saco(abs(X), y, z) < .004) return [y > .175 ? cou : pano, .7]; if (y > .222) return [cou, .5]; const k = Math.floor((X + z) * 22) + Math.floor(y * 30); return [mx(vime, esc, (k & 1) * .55), .65] } };
}
