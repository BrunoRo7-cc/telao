// Controle na tela: alavanca que nasce sob o dedo e botões que mostram o que vão fazer agora. Cada dedo cuida do seu.
import { VASILHAS, FAZ } from '../regras/dados.js';
import * as D from './desenhos.js';
import { el, txt, cls, tra, pinta, lim } from './util.js';
const AGE = { tabua: ['faca', 'Cortar'], pilao: ['pilao', 'Socar'], pia: ['pia', 'Lavar'] };
export function criaToque({ raiz, ic }) {
  raiz.innerHTML = `<div class="zona"></div><div class="alavanca"><i></i></div><div class="botoes">
    ${[['pega', 'Pegar', 'mao'], ['usa', 'Usar', 'faca'], ['corre', 'Correr', 'corre'], ['sinal', 'Sinal', 'sinal'], ['jeito', 'Jeitinho', 'jeito']].map(([k, n, s]) => `<div class="bt-toque ${k}" data-k="${k}" role="button" aria-label="${n}"><svg class="nivel-j" viewBox="0 0 80 80">${k === 'jeito' ? '<circle class="fundo" cx="40" cy="40" r="35"/><circle class="nivel" cx="40" cy="40" r="35" pathLength="100"/>' : ''}</svg><span class="ico">${D.sinal(s)}</span><b>${n}</b></div>`).join('')}</div>`;
  const zona = raiz.querySelector('.zona'), alav = raiz.querySelector('.alavanca'), pino = alav.querySelector('i'), B = Object.fromEntries([...raiz.querySelectorAll('.bt-toque')].map(n => [n.dataset.k, n])), ico = k => B[k].querySelector('.ico'), rot = k => B[k].querySelector('b');
  const ent = { x: 0, z: 0, u: 0, p: 0, d: 0, s: 0, j: 0 }; let manda = null, usa = false, dedo = null, ox = 0, oz = 0, raio = 56, nv = -1, antes = {}, visivel = false;
  const envia = () => manda?.({ ...ent });
  const solta = () => { dedo = null; ent.x = ent.z = 0; cls(alav, 'on', false); envia(); };
  zona.addEventListener('pointerdown', e => { if (dedo !== null) return; dedo = e.pointerId; zona.setPointerCapture?.(dedo); raio = Math.max(44, parseFloat(getComputedStyle(document.documentElement).fontSize) * 4.4); ox = Math.max(raio, e.clientX); oz = Math.min(innerHeight - raio * .8, e.clientY); tra(alav, `translate(${ox}px,${oz}px)`); tra(pino, ''); cls(alav, 'on', true); move(e); });
  const move = e => {
    if (e.pointerId !== dedo) return; let x = e.clientX - ox, z = e.clientY - oz, d = Math.hypot(x, z);
    if (d > raio * 1.35) { const k = 1 - raio * 1.35 / d; ox += x * k; oz += z * k; tra(alav, `translate(${ox.toFixed(0)}px,${oz.toFixed(0)}px)`); x = e.clientX - ox; z = e.clientY - oz; d = Math.hypot(x, z); } // o pé da alavanca vem atrás do dedo
    const f = d < raio * .16 ? 0 : lim((d - raio * .16) / (raio * .62)), n = d || 1; ent.x = +(x / n * f).toFixed(3); ent.z = +(z / n * f).toFixed(3); const v = Math.min(d, raio) / n; tra(pino, `translate(${(x * v).toFixed(1)}px,${(z * v).toFixed(1)}px)`); envia();
  };
  zona.addEventListener('pointermove', move); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zona.addEventListener(t, e => { if (e.pointerId === dedo) solta(); });
  const CAMPO = { pega: 'p', corre: 'd', sinal: 's', jeito: 'j' };
  for (const [k, n] of Object.entries(B)) {
    n.addEventListener('pointerdown', e => { e.preventDefault(); n.setPointerCapture?.(e.pointerId); n._id = e.pointerId; n.classList.add('baixo'); if (k === 'usa') ent.u = 1; else ent[CAMPO[k]]++; navigator.vibrate?.(8); envia(); });
    const fim = e => { if (n._id !== e.pointerId) return; n._id = null; n.classList.remove('baixo'); if (k === 'usa' && ent.u) { ent.u = 0; envia(); } };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) n.addEventListener(t, fim);
  }
  // o que cada botão faria agora
  const dePega = (c, a, est, chao) => {
    const m = c.mao; if (!m) {
      if (chao?.item) return itemIco(chao.item, 'Pegar'); if (!a) return [D.sinal('mao'), 'Pegar', 1]; if (a.item) return itemIco(a.item, 'Pegar'); if (a.e === 'lenheiro') return [D.sinal('lenha'), 'Pegar']; if (a.e === 'caixa') return [ic.ing(a.i), 'Pegar']; if (a.e === 'pratos' || a.e === 'pia') return [D.sinal('prato'), 'Pegar', !a.n]; if (a.e === 'devolve') return [D.sinal('sujo'), 'Pegar', !a.n]; return [D.sinal('mao'), 'Pegar', 1];
    }
    if (m.t === 'lenha' && a) return a.lenha != null ? [D.sinal(a.lenha < .75 ? 'chama' : 'lenha'), 'Pôr lenha', a.lenha >= .75] : [D.sinal('largar'), 'Pôr', !!a.item || a.e !== 'balcao' && a.e !== 'lenheiro']; if (a?.e === 'entrega') return [D.sinal('entrega'), 'Entregar', m.t !== 'prato']; if (a?.e === 'lixo') return [D.sinal('lixo'), 'Jogar fora']; if (a) return [D.sinal(a.item && (a.item.t === 'prato' || VASILHAS[a.item.t]) ? (a.item.t === 'prato' ? 'prato' : a.item.t) : 'largar'), a.item ? 'Juntar' : 'Pôr']; return [D.sinal('largar'), 'Largar'];
  };
  const itemIco = (i, n) => [i.t === 'ing' ? ic.ing(i.i, i.p) : D.sinal(i.t === 'prato' && i.sujo ? 'sujo' : i.t), n];
  const deUsa = (c, a) => {
    if (c.mao?.t === 'extintor') return [D.sinal('extintor'), 'Apagar']; if (c.mao?.t === 'ing' || c.mao?.t === 'lenha') return [D.sinal('arremessa'), 'Arremessar'];
    if (a && AGE[a.e]) { const [i, n] = AGE[a.e], serve = a.e === 'pia' ? a.n > 0 || a.item : a.item && FAZ[a.e]?.i.includes(a.item.i) && a.item.p === 'cru'; return [D.sinal(i), n, !serve]; }
    return [D.sinal('faca'), 'Usar', 1];
  };
  const bota = (k, [i, n, fraco]) => { if (antes[k] !== i) { antes[k] = i; pinta(ico(k), i); } txt(rot(k), n); cls(B[k], 'fraco', fraco); };
  // Safari: sem lupa, sem rolagem elástica, sem zoom de dois dedos
  for (const t of ['touchstart', 'touchmove']) raiz.addEventListener(t, e => e.preventDefault(), { passive: false });
  for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('.cqq [data-rola], .cqq input[type=range]')) e.preventDefault(); }, { passive: false });
  const mostra = v => { if (v === visivel) return; visivel = v; cls(raiz, 'on', v); if (!v && (dedo !== null || ent.u)) { ent.u = 0; solta(); } };
  const liga = v => { if (usa === v) return; usa = v; document.documentElement.classList.toggle('cqq-toque', v); };
  liga(matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches);
  addEventListener('touchstart', () => liga(true), { passive: true, capture: true }); addEventListener('keydown', () => liga(false), true);
  return {
    ligado: () => usa, liga, aoTocar(fn) { manda = fn; }, mostra: v => mostra(v),
    quadro(E, fase, eu) {
      if (!usa || !visivel) return; const c = E.coz.find(q => q.id === eu); if (!c) return;
      const a = c.alvo && E.est.find(e => e.id === c.alvo), chao = !a && c.alvo && E.chao?.find(i => i.id === c.alvo), v = Math.round(lim(c.jeito || 0) * 50) * 2, k = c.id + '|' + c.alvo + '|' + (c.mao ? c.mao.id + c.mao.t + (c.mao.p || '') : '') + '|' + (a ? (a.item ? a.item.id + (a.item.p || '') : '') + a.n + (a.lenha != null ? a.lenha < .75 : '') : '');
      if (k !== antes.k) { antes.k = k; bota('pega', dePega(c, a, E.est, chao)); bota('usa', deUsa(c, a)); }
      if (v !== nv) { nv = v; B.jeito.querySelector('.nivel').style.strokeDashoffset = 100 - v; cls(B.jeito, 'cheio', v >= 100); cls(B.jeito, 'fraco', v < 100); }
    },
  };
}
