// Teclado (dois conjuntos), até 4 controles e toque viram a entrada do contrato: {x,z,u,p,d,s,j}.
// x,z de -1 a 1; u = segurando USAR; p d s j = contadores que só crescem. Nada aqui conhece rede, motor ou desenho.
const T1 = { KeyW: 'cima', KeyS: 'baixo', KeyA: 'esq', KeyD: 'dir', Space: 'p', KeyE: 'u', KeyJ: 'u', ShiftLeft: 'd', KeyQ: 's', KeyR: 'j' };
const T2 = { ArrowUp: 'cima', ArrowDown: 'baixo', ArrowLeft: 'esq', ArrowRight: 'dir', Enter: 'p', NumpadEnter: 'p', Numpad0: 'p', Numpad1: 'u', Period: 'u', ShiftRight: 'd', Minus: 's' };
const T2_JEITO = { Slash: 'j', IntlRo: 'j', Numpad2: 'j', NumpadSubtract: 's' }; // o contrato não deu tecla de jeitinho ao segundo teclado
const BOTOES = { 0: 'p', 2: 'u', 7: 'u', 1: 'd', 3: 's', 5: 'j' }; // A, X ou gatilho direito, B, Y, RB
const CONTA = ['p', 'd', 's', 'j'];
const digita = e => !!e.target?.matches?.('input,select,textarea,[contenteditable]');
export const TECLAS = new Set([...Object.keys(T1), ...Object.keys(T2), ...Object.keys(T2_JEITO), 'Escape', 'Tab']);

/* folga redonda no meio e na borda do analógico, com resposta mais fina perto do centro */
export function analogico(x, z, morto = .2, cheio = .92) {
  const m = Math.hypot(x, z); if (!(m > morto)) return [0, 0];
  const f = Math.min(1, (m - morto) / (cheio - morto)); return [x / m * f, z / m * f];
}

/* alvo: janela que recebe os eventos; aoMenu(): Esc ou Start; ativo(): false quando um menu está aberto (o jogo não anda) */
export function criaEntrada({ alvo = window, aoMenu = () => {}, aoTrocar = () => {}, ativo = () => true, controles = () => navigator.getGamepads?.() || [] } = {}) {
  const novo = () => ({ x: 0, z: 0, u: 0, p: 0, d: 0, s: 0, j: 0 });
  const pessoas = [novo(), novo(), novo(), novo()], teclas = new Set(), pads = new Map(), toque = { x: 0, z: 0, u: 0, p: 0, d: 0, s: 0, j: 0, visto: null };
  let locais = 1, nTeclados = 1, ultimo = 'teclado'; // ultimo aparelho usado pela primeira pessoa: a tela troca os desenhos dos botões
  const usa = q => { if (q !== ultimo) { ultimo = q; aoTrocar(q); } };

  /* Quem é quem. Uma pessoa: tudo vale para ela. Mais de uma: teclado 1, depois teclado 2 enquanto faltar controle, e os controles preenchem do fim para o começo. */
  const doTeclado = c => (c in T1 ? 0 : nTeclados > 1 ? 1 : 0);
  function reparte() {
    const n = [...pads.keys()].sort((a, b) => a - b); nTeclados = locais > 1 ? Math.max(1, Math.min(2, locais - n.length)) : 1;
    n.forEach((i, k) => { pads.get(i).de = locais === 1 ? 0 : Math.min(locais - 1, nTeclados + k); });
    if (locais > 1 && n.length >= locais) n.forEach((i, k) => { pads.get(i).de = Math.min(k, locais - 1); }); // controles para todos: o teclado também vale para a primeira
  }
  const acao = c => T1[c] || T2[c] || T2_JEITO[c];
  function desce(e) {
    if (e.code === 'Escape') { if (!e.repeat) aoMenu(); return; }
    const a = acao(e.code); if (!a || digita(e) || e.ctrlKey || e.altKey || e.metaKey || !ativo()) return;
    e.preventDefault(); if (e.repeat || teclas.has(e.code)) return;
    teclas.add(e.code); usa('teclado'); if (CONTA.includes(a)) pessoas[doTeclado(e.code)][a]++;
  }
  const sobe = e => { teclas.delete(e.code); if (e.key === 'Shift') { teclas.delete('ShiftLeft'); teclas.delete('ShiftRight'); } }; // com os dois Shift, o navegador só avisa um
  function solta() { teclas.clear(); Object.assign(toque, { x: 0, z: 0, u: 0 }); for (const g of pads.values()) g.preso = true; }
  const some = () => { if (document.hidden) solta(); };

  function lePads() {
    let mudou = false; const lista = controles(), vistos = new Set();
    for (const g of lista) {
      if (!g || !g.connected || g.buttons.length < 6 || vistos.size >= 4) continue; vistos.add(g.index);
      let s = pads.get(g.index); if (!s) { pads.set(g.index, s = { b: g.buttons.map(b => b.pressed), x: 0, z: 0, u: 0, de: 0, preso: false }); mudou = true; reparte(); }
      let [x, z] = analogico(g.axes[0] || 0, g.axes[1] || 0); const B = i => !!g.buttons[i]?.pressed;
      if (B(14) || B(15) || B(12) || B(13)) { x = B(15) - B(14); z = B(13) - B(12); const m = Math.hypot(x, z) || 1; x /= m; z /= m; }
      if (B(9) && !s.b[9]) aoMenu();
      if (ativo()) for (const i in BOTOES) if (B(i) && !s.b[i] && CONTA.includes(BOTOES[i])) { pessoas[s.de][BOTOES[i]]++; if (!s.de) usa('controle'); }
      const u = B(2) || B(7); s.b = g.buttons.map(b => b.pressed);
      if (s.preso && !x && !z && !u) s.preso = false; // perdeu o foco com o analógico inclinado: espera voltar ao centro
      s.x = s.preso ? 0 : x; s.z = s.preso ? 0 : z; s.u = !s.preso && u ? 1 : 0; s.g = g; if ((s.x || s.z || s.u) && !s.de) usa('controle');
    }
    for (const i of pads.keys()) if (!vistos.has(i)) { pads.delete(i); mudou = true; }
    if (mudou) reparte();
  }
  /* uma vez por quadro, antes dos passos */
  function atualiza() {
    lePads(); const on = ativo(); if (!on) teclas.clear();
    pessoas.forEach((p, k) => {
      let x = 0, z = 0, u = 0;
      if (on) {
        for (const c of teclas) if (doTeclado(c) === k) { const a = acao(c); if (a === 'dir') x++; else if (a === 'esq') x--; else if (a === 'baixo') z++; else if (a === 'cima') z--; else if (a === 'u') u = 1; }
        x = Math.sign(x); z = Math.sign(z); const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; }
        for (const s of pads.values()) if (s.de === k) { if (Math.hypot(s.x, s.z) > Math.hypot(x, z)) { x = s.x; z = s.z; } u ||= s.u; }
        if (!k) { if (Math.hypot(toque.x, toque.z) > Math.hypot(x, z)) { x = toque.x; z = toque.z; } u ||= toque.u; }
      }
      p.x = x; p.z = z; p.u = u ? 1 : 0;
    });
  }
  /* o que a alavanca e os botões da tela mandam. Aceita contadores (só crescem) */
  function doToque(t) {
    if (!t || typeof t !== 'object') return; const n = v => (Number.isFinite(+v) ? +v : 0), m = Math.max(1, Math.hypot(n(t.x), n(t.z)));
    if ('x' in t) toque.x = n(t.x) / m; if ('z' in t) toque.z = n(t.z) / m; if ('u' in t) toque.u = t.u ? 1 : 0;
    for (const k of CONTA) if (k in t) { const v = n(t[k]); if (v > toque[k] && ativo()) pessoas[0][k] += v - toque[k]; toque[k] = Math.max(toque[k], v); }
    usa('toque');
  }
  /* forte e fraco de 0 a 1 */
  function vibra(local, forte = .5, fraco = .5, ms = 90) {
    let foi = false;
    for (const s of pads.values()) if (s.de === local) { try { s.g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: forte, weakMagnitude: fraco })?.catch?.(() => {}); foi = true; } catch { /* controle sem motor */ } }
    if (!foi && !local && ultimo === 'toque') try { navigator.vibrate?.(Math.min(40, ms / 3)); } catch { /* sem vibração */ }
  }
  const liga = [['keydown', desce], ['keyup', sobe], ['blur', solta], ['gamepadconnected', lePads], ['gamepaddisconnected', lePads]];
  for (const [n, f] of liga) alvo.addEventListener(n, f); document.addEventListener('visibilitychange', some);
  return {
    atualiza, solta, vibra, toque: doToque, le: k => ({ ...pessoas[k] }),
    locais(n) { locais = Math.max(1, Math.min(4, n | 0)); reparte(); },
    get aparelho() { return ultimo; }, get controles() { return pads.size; },
    larga() { for (const [n, f] of liga) alvo.removeEventListener(n, f); document.removeEventListener('visibilitychange', some); },
  };
}
