// Teclado e mouse (dois conjuntos, em teclas.js), até 4 controles e toque viram a entrada do contrato: {x,z,u,p,d,s,j}.
import { padrao, confere, escolhe, FAZEM } from './teclas.js';
// x,z de -1 a 1; u = segurando USAR; p d s j = contadores que só crescem. Nada aqui conhece rede, motor ou desenho.
const BOTOES = { 0: 'p', 2: 'u', 7: 'u', 1: 'd', 3: 's', 5: 'j' }; // A, X ou gatilho direito, B, Y, RB
const CONTA = ['p', 'd', 's', 'j'];
const digita = e => !!e.target?.matches?.('input,select,textarea,[contenteditable]');
const ESPERA = 170, EMENDA = 260, CALMA = 260, RECENTE = 1500; // ms: até aqui foi um toque rápido; depois disto, quem largou algo e continua segurando já usa a estação

/* folga redonda no meio e na borda do analógico, com resposta mais fina perto do centro */
export function analogico(x, z, morto = .2, cheio = .92) {
  const m = Math.hypot(x, z); if (!(m > morto)) return [0, 0];
  const f = Math.min(1, (m - morto) / (cheio - morto)); return [x / m * f, z / m * f];
}

/* mira(x, y): o ponto da cozinha debaixo do ponteiro. agora(k): o que a pessoa k tem na mão e na frente, para o botão que faz várias coisas. alvo: janela que recebe os eventos; aoMenu(): Esc ou Start; ativo(): false quando um menu está aberto (o jogo não anda) */
export function criaEntrada({ alvo = window, aoMenu = () => {}, aoTrocar = () => {}, ativo = () => true, agora = () => null, mira = () => null, relogio = () => performance.now(), controles = () => navigator.getGamepads?.() || [] } = {}) {
  const novo = () => ({ x: 0, z: 0, u: 0, p: 0, d: 0, s: 0, j: 0, a: null });
  const rato = { x: 0, y: 0, em: -1e9 }, miras = [{}, {}, {}, {}];
  const pessoas = [novo(), novo(), novo(), novo()], teclas = new Map(), pads = new Map(), toque = { x: 0, z: 0, u: 0, p: 0, d: 0, s: 0, j: 0, visto: null };
  let mapas = padrao(), por = [], ponteiro = 'mouse', cliqueVale = true, locais = 1, nTeclados = 1, ultimo = 'teclado'; // ultimo aparelho usado pela primeira pessoa: a tela troca os desenhos dos botões
  const usa = q => { if (q !== ultimo) { ultimo = q; aoTrocar(q); } };

  /* Quem é quem. Uma pessoa: tudo vale para ela. Mais de uma: teclado 1, depois teclado 2 enquanto faltar controle, e os controles preenchem do fim para o começo. */
  const indexa = () => { por = mapas.map(q => { const o = new Map(); for (const a in q) for (const c of q[a]) o.set(c, [...(o.get(c) || []), a]); return o; }); };
  indexa();
  const acoesDe = c => { const a = por[0].get(c) || [], b = por[1].get(c) || []; return (nTeclados > 1 ? [[0, a], [1, b]] : [[0, [...new Set([...a, ...b])]]]).filter(x => x[1].length); };
  function reparte() {
    const n = [...pads.keys()].sort((a, b) => a - b); nTeclados = locais > 1 ? Math.max(1, Math.min(2, locais - n.length)) : 1;
    n.forEach((i, k) => { pads.get(i).de = locais === 1 ? 0 : Math.min(locais - 1, nTeclados + k); });
    if (locais > 1 && n.length >= locais) n.forEach((i, k) => { pads.get(i).de = Math.min(k, locais - 1); }); // controles para todos: o teclado também vale para a primeira
  }
  /* teclas: código -> [{k, anda: [rumos], faz: [ações], t, fase, solta}]. fase: 'u' usando, 'espera' ainda não se sabe se é toque ou segurada, '' já fez */
  function aperta(c) {
    teclas.set(c, acoesDe(c).map(([k, l]) => {
      const faz = l.filter(a => FAZEM.includes(a)), b = { k, anda: l.filter(a => !FAZEM.includes(a)), faz, t: relogio(), fase: '', solta: null, rato: c.startsWith('Mouse'), espera: ESPERA }; if (!faz.length) return b;
      const r = faz.length > 1 ? escolhe(faz, { ...agora(k), anda: Math.hypot(pessoas[k].x, pessoas[k].z) > .3, ...(c.startsWith('Mouse') ? {} : { longe: false }) }) : { ja: faz[0] };
      if (r.segura) { b.fase = 'espera'; b.solta = r.solta; if (r.calma) b.espera = CALMA; } else if (r.ja === 'u') b.fase = 'u'; else pessoas[k][r.ja]++;
      return b;
    }));
  }
  function larga1(c) { for (const b of teclas.get(c) || []) if (b.fase === 'espera' && CONTA.includes(b.solta) && ativo()) pessoas[b.k][b.solta]++; teclas.delete(c); }
  function desce(e) {
    if (e.code === 'Escape') { if (!e.repeat) aoMenu(); return; }
    if (!acoesDe(e.code).length || digita(e) || e.ctrlKey || e.altKey || e.metaKey || !ativo()) return;
    e.preventDefault(); if (e.repeat || teclas.has(e.code)) return; usa('teclado'); aperta(e.code);
  }
  const sobe = e => { larga1(e.code); if (e.key === 'Shift') { larga1('ShiftLeft'); larga1('ShiftRight'); } }; // com os dois Shift, o navegador só avisa um
  /* o clique que fecha uma janela não pode virar ação no jogo: vale como estava quando o dedo desceu. O toque também gera clique de mentira */
  const aponta = e => { ponteiro = e.pointerType; cliqueVale = ativo(); };
  const naTela = e => !!e.target?.closest?.('button,a,input,.tela-toque.on,#semplaca');
  function clica(e) {
    const c = 'Mouse' + e.button; if (ponteiro === 'touch' || !cliqueVale || !ativo() || !acoesDe(c).length || naTela(e)) return;
    rato.x = e.clientX; rato.y = e.clientY;
    e.preventDefault(); if (!document.hasFocus()) window.focus(); if (teclas.has(c)) return; usa('teclado'); aperta(c);
  }
  const desclica = e => { const c = 'Mouse' + e.button; if (teclas.has(c)) { e.preventDefault(); larga1(c); } };
  const passeia = e => { if (ponteiro !== 'touch' && (e.clientX !== rato.x || e.clientY !== rato.y)) { rato.x = e.clientX; rato.y = e.clientY; rato.em = relogio(); } if (!e.buttons) for (const c of [...teclas.keys()]) if (c.startsWith('Mouse')) larga1(c); }; // soltou fora da janela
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
      let x = 0, z = 0, u = 0, doRato = false, tecla = false;
      if (on) {
        for (const l of teclas.values()) for (const b of l) if (b.k === k) {
          for (const a of b.anda) if (a === 'dir') x++; else if (a === 'esq') x--; else if (a === 'baixo') z++; else z--;
          const ha = relogio() - b.t; if (b.fase === 'espera' && ha > b.espera) b.fase = 'u';
          else if (!b.fase && ha > EMENDA && b.faz.length > 1 && b.faz.includes('u')) { const q = agora(k); if (q && !q.mao && q.usa) b.fase = 'u'; } // pôs na tábua e continuou segurando: corta
          if (b.fase === 'u') { u = 1; tecla = true; doRato ||= b.rato; }
        }
        x = Math.sign(x); z = Math.sign(z); const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; }
        for (const s of pads.values()) if (s.de === k) { if (Math.hypot(s.x, s.z) > Math.hypot(x, z)) { x = s.x; z = s.z; } u ||= s.u; }
        if (!k) { if (Math.hypot(toque.x, toque.z) > Math.hypot(x, z)) { x = toque.x; z = toque.z; } u ||= toque.u; }
      }
      p.x = x; p.z = z; p.u = u ? 1 : 0;
      /* mira com o mouse: se o botão é do mouse, ou se a pessoa mexeu nele agora há pouco. Quem joga só no teclado, com o mouse parado, mira como sempre */
      const m = miras[k], t = relogio(); if (tecla) { if (!m.on) { m.on = true; m.usa = false; } if (doRato || !k && t - rato.em < RECENTE) m.usa = true; m.fim = t; p.a = m.usa ? mira(rato.x, rato.y, k) : null; } else { m.on = false; if (!(t - m.fim < 250)) p.a = null; }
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
  const liga = [['keydown', desce], ['keyup', sobe], ['blur', solta], ['mousedown', clica], ['mouseup', desclica], ['mousemove', passeia], ['gamepadconnected', lePads], ['gamepaddisconnected', lePads]];
  for (const [n, f] of liga) alvo.addEventListener(n, f); alvo.addEventListener('pointerdown', aponta, true); document.addEventListener('visibilitychange', some);
  return {
    mapas(m) { m = confere(m); if (m) { solta(); mapas = m; indexa(); } return mapas; }, usada: c => por.some(q => q.has(c)),
    atualiza, solta, vibra, toque: doToque, le: k => ({ ...pessoas[k] }), get rato() { return rato; },
    locais(n) { locais = Math.max(1, Math.min(4, n | 0)); reparte(); },
    get aparelho() { return ultimo; }, get controles() { return pads.size; },
    larga() { for (const [n, f] of liga) alvo.removeEventListener(n, f); alvo.removeEventListener('pointerdown', aponta, true); document.removeEventListener('visibilitychange', some); },
  };
}
