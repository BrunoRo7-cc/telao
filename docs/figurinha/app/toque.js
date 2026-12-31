// Controles de toque: o polegar esquerdo anda, o direito olha em volta, um toque curto usa a coisa tocada.
// Só entende dedo; mouse e teclado continuam em jogo.js. Liga sozinho no primeiro toque e desliga quando um mouse de verdade se mexe.
const RAIO = 52, FOLGA = .14, CORRE = 1.35, CURTO = 10, TEMPO = 420;
export function criaToque({ canvas, raiz, livre, gira, toca, inclina = () => {}, solta = () => {}, liga = () => {}, muda = () => {} }) {
  const base = document.createElement('div'), pino = document.createElement('i'), dedos = new Map(); base.className = 'pad'; base.hidden = true; base.setAttribute('aria-hidden', 'true'); base.append(pino); raiz.prepend(base);
  let on = false, anda = null;
  const T = {
    get on() { return on; }, f: 0, l: 0, corre: false,
    liga(v) { if (v === on) return; on = v; document.documentElement.classList.toggle('toque', v); T.larga(); muda(v); },
    larga() { dedos.clear(); para(); },
    mostra(v) { v = !!(v && on); if (base.hidden === v) { base.hidden = !v; if (!v) para(); } },
  };
  function para() { anda = null; T.f = T.l = 0; T.corre = false; base.classList.remove('usa', 'corre'); base.style.left = base.style.top = pino.style.transform = ''; }
  function move(d, x, y) { const dx = x - d.x0, dy = y - d.y0, m = Math.hypot(dx, dy), v = Math.min(1, m / RAIO), k = m ? Math.min(m, RAIO) / m : 0, q = v < FOLGA ? 0 : (v - FOLGA) / (1 - FOLGA) / (m || 1); T.l = dx * q; T.f = -dy * q; T.corre = m > RAIO * CORRE; base.classList.toggle('corre', T.corre); pino.style.transform = `translate(${dx * k}px,${dy * k}px)`; }
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return; T.liga(true); liga(); const x = e.clientX, y = e.clientY, d = { x0: x, y0: y, x, y, t: e.timeStamp, longe: false, papel: 'olha' }; dedos.set(e.pointerId, d);
    if (!livre()) { d.papel = 'inclina'; inclina(x, y); return; }
    if (!anda && !base.hidden && x < innerWidth * .45 && y > innerHeight * .3) { d.papel = 'anda'; anda = d; base.style.left = x + 'px'; base.style.top = y + 'px'; base.classList.add('usa'); }
  });
  canvas.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId); if (!d) return; const x = e.clientX, y = e.clientY, dx = x - d.x, dy = y - d.y; if (Math.hypot(x - d.x0, y - d.y0) > CURTO) d.longe = true; d.x = x; d.y = y;
    if (d.papel === 'inclina') return inclina(x, y); if (!livre()) return; if (d.papel === 'anda') move(d, x, y); else if (d.longe) gira(dx, dy);
  });
  const fim = e => { const d = dedos.get(e.pointerId); if (!d) return; dedos.delete(e.pointerId); if (d === anda) para(); if (d.papel === 'inclina') solta(); if (e.type === 'pointerup' && !d.longe && e.timeStamp - d.t < TEMPO) toca(d.x, d.y); };
  canvas.addEventListener('pointerup', fim); canvas.addEventListener('pointercancel', fim);
  // no iPhone: sem lupa, sem zoom de pinça, e sem um clique atrasado caindo na janela que o toque acabou de abrir
  for (const n of ['touchstart', 'touchmove', 'touchend']) canvas.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  addEventListener('touchend', liga); document.addEventListener('gesturestart', e => e.preventDefault()); // o som do iPhone só acorda no fim do toque
  addEventListener('pointermove', e => { if (on && e.pointerType === 'mouse' && (e.movementX || e.movementY)) T.liga(false); });
  addEventListener('blur', () => T.larga());
  return T;
}
// O navegador do iPhone não gera clique enquanto outro dedo está na tela. Aqui o botão vale mesmo com a pessoa andando.
export function botoesComDoisDedos(el) {
  const ini = new Map(); el.addEventListener('touchstart', e => { for (const t of e.changedTouches) ini.set(t.identifier, [t.clientX, t.clientY]); }, { passive: true });
  el.addEventListener('touchend', e => { for (const t of e.changedTouches) { const p = ini.get(t.identifier); ini.delete(t.identifier); const b = e.target.closest?.('button,.rank>div'); if (!p || !b || b.disabled || Math.hypot(t.clientX - p[0], t.clientY - p[1]) > 14) continue; if (e.cancelable) e.preventDefault(); b.click(); } }, { passive: false });
  el.addEventListener('touchcancel', e => { for (const t of e.changedTouches) ini.delete(t.identifier); });
}
