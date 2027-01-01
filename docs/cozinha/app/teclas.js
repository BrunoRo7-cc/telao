// Quais teclas e botões do mouse fazem o quê. Só tabelas e regras, sem DOM: a entrada lê, a tela mostra e troca, o Telão guarda.
// Um mapa por pessoa no teclado: {acao: [codigos]}. O mesmo código pode estar em várias ações; quem decide na hora é escolhe().
export const ANDA = ['cima', 'baixo', 'esq', 'dir'], FAZEM = ['p', 'u', 'd', 's', 'j'], ACOES = [...ANDA, ...FAZEM], CABEM = 4;
const PADRAO = [
  { cima: ['KeyW'], baixo: ['KeyS'], esq: ['KeyA'], dir: ['KeyD'], p: ['Space'], u: ['KeyE', 'KeyJ'], d: ['ShiftLeft'], s: ['KeyQ'], j: ['KeyR'] },
  { cima: ['ArrowUp'], baixo: ['ArrowDown'], esq: ['ArrowLeft'], dir: ['ArrowRight'], p: ['Enter', 'NumpadEnter', 'Numpad0'], u: ['Period', 'Numpad1'], d: ['ShiftRight'], s: ['Minus', 'NumpadSubtract'], j: ['IntlRo', 'Slash', 'Numpad2'] },
];
export const copia = m => m.map(q => Object.fromEntries(ACOES.map(a => [a, [...q[a]]])));
export const padrao = () => copia(PADRAO);
export const ehPadrao = m => JSON.stringify(copia(m)) === JSON.stringify(PADRAO);

/* Esc é da pausa; Tab e Ctrl, Alt e Windows são do navegador e do Telão (Ctrl segurado com W fecharia a aba) */
const NAO = /^(Escape|Tab|CapsLock|NumLock|ScrollLock|Pause|PrintScreen|ContextMenu|Control\w*|Alt\w*|Meta\w*|OS\w*|F\d+|Unidentified)$/;
export const serve = c => typeof c === 'string' && /^[A-Za-z][A-Za-z0-9]{0,24}$/.test(c) && !NAO.test(c);
/* o que veio guardado, ou null se não der para usar */
export function confere(v) {
  if (!Array.isArray(v) || v.length !== 2) return null;
  const m = v.map(q => q && typeof q === 'object' ? Object.fromEntries(ACOES.map(a => [a, Array.isArray(q[a]) ? [...new Set(q[a].filter(serve))].slice(0, CABEM) : null])) : null);
  return m.every(q => q && ACOES.every(a => q[a])) ? m : null;
}
/* põe `novo` no lugar de `velho` (ou no fim). Nunca recusa um código por já estar em outra ação */
export function troca(m, q, a, velho, novo) {
  const r = copia(m), l = r[q][a], i = l.indexOf(velho); if (novo && l.includes(novo)) { if (i >= 0 && velho !== novo) l.splice(i, 1); return r; }
  if (i >= 0) l.splice(i, 1, ...(novo ? [novo] : [])); else if (novo && l.length < CABEM) l.push(novo); return r;
}
/* clique esquerdo pega, larga e usa; o direito corre. As teclas continuam valendo */
export function comMouse(m) { let r = copia(m); for (const q of r) for (const a of ACOES) q[a] = q[a].filter(c => !/^Mouse/.test(c)); for (const [a, c] of [['p', 'Mouse0'], ['u', 'Mouse0'], ['d', 'Mouse2']]) { if (r[0][a].length >= CABEM) r[0][a].pop(); r[0][a].push(c); } return r; }

// nomes no teclado brasileiro (ABNT2)
const NOMES = { Space: 'Espaço', Enter: 'Enter', NumpadEnter: 'Enter do número', ShiftLeft: 'Shift', ShiftRight: 'Shift direito', Backspace: 'Apagar', Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'Page Up', PageDown: 'Page Down', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Minus: '−', Equal: '=', Period: '.', Comma: ',', Semicolon: 'Ç', Slash: ';', IntlRo: '/', Quote: '~', BracketLeft: '´', BracketRight: '[', Backslash: ']', IntlBackslash: '\\', Backquote: "'", NumpadAdd: 'Num +', NumpadSubtract: 'Num −', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num ,', NumpadComma: 'Num .',
  Mouse0: 'Clique esquerdo', Mouse1: 'Clique do meio', Mouse2: 'Clique direito', Mouse3: 'Botão lateral 1', Mouse4: 'Botão lateral 2' };
export const nomeDe = c => NOMES[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
/* o botão que as dicas mostram: o do mouse, se houver */
export const principal = l => l.find(c => /^Mouse/.test(c)) || l[0] || null;

/* Um botão com várias ações: o que ele faz agora? agora = {mao: ''|'leve'|'extintor'|'outra', alvo: dá para pegar ou pôr na frente, usa: dá para cortar, socar ou lavar na frente, fogo, cheio: jeitinho pronto, anda, longe: o ponteiro aponta para bem longe do que está na frente}
   {ja: acao} faz ao apertar; {segura: 'u', solta: acao} espera para saber se foi toque rápido ou se a pessoa segurou */
export function escolhe(acoes, agora) {
  const tem = a => acoes.includes(a), { mao = '', alvo = false, usa = false, fogo = false, cheio = false, anda = false, longe = false } = agora || {};
  if (tem('u') && (mao === 'extintor' && fogo || !mao && usa)) return { ja: 'u' };
  if (mao === 'leve' && alvo && longe && tem('u') && tem('p')) return { segura: 'u', solta: 'p', calma: true }; // de frente para o balcão, mas apontando para o outro lado
  if (tem('p') && alvo) return { ja: 'p' };
  const resto = anda && tem('d') ? 'd' : cheio && tem('j') ? 'j' : mao && tem('p') ? 'p' : ['s', 'p', 'd', 'u', 'j'].find(tem);
  return mao === 'leve' && tem('u') ? { segura: 'u', solta: resto } : { ja: resto };
}
