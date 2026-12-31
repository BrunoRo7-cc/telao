// A animação é a do jogo; o vinil ganha por cima uma pose com peso: quadril de lado, cabeça que acompanha, passo mais quicado.
import { Anima } from './anima.js';
const { sin, max, abs, exp } = Math;
export class AnimaVinil extends Anima {
  monta(P, dt, dy) {
    const { w, jt, t } = this, g = jt.ginga ?? 1; let oc = max(w.corta, w.soca, w.lava, w.apaga, w.mira, w.tonto, w.caiu); const par = (1 - w.anda) * (1 - oc), alvo = this.g ? 0 : 1; this.solto = (this.solto ?? 1) + (alvo - (this.solto ?? 1)) * (1 - exp(-12 * dt)); const k = par * this.solto, m = k * (1 - w.leva);
    // parado: peso numa perna, trocando devagar de lado
    const l = Math.tanh(3 * sin(t * .42 + this.sem)), b = sin(t * 2.6 + this.sem); P.rx += .020 * l * g * k; P.qz += .075 * l * g * k; P.tz -= .125 * l * g * k; P.cz += .105 * l * g * k; P.ty += .06 * l * g * k; P.cy -= .10 * l * g * k; P.am += .016 * b * k; P.cx += .025 * sin(t * 2.6 + this.sem - .8) * k;
    if (l > 0) { P.mx -= .012 * k; P.mz += .030 * k } else { P.lx += .012 * k; P.lz += .030 * k }
    if (jt.pulo) { const s = abs(sin(t * 2.6)); P.ry += .014 * s * m; P.am += .018 * (s - .5) * m }
    if (jt.quadril) { const q = m; for (const [n, v] of [['ex', .262], ['ey', .345], ['ez', .055], ['ef', 1.25], ['er', .5], ['epx', 1], ['epy', .15], ['epz', -.35]]) P[n] += (v - P[n]) * q }
    P.cy += (jt.ergue ? jt.vira : 0) * w.leva * (1 - oc); // bico e focinho comprido: vira o rosto e deixa a comida à vista
    // andando: mais quique, mais gingado
    const a = w.anda * (1 - oc); P.ry *= 1 + .30 * a; P.am *= 1 + .45 * a; P.qz *= 1 + .5 * g * a; P.tz *= 1 + .4 * g * a; P.cz *= 1 + .5 * a;
    super.monta(P, dt, dy)
  }
}