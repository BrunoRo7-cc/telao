// Peças pequenas usadas por toda a tela. Texto de fora entra sempre como nó de texto.

// h('button.classe.outra', {onclick, title, estilo:{'--c':cor}}, filho, 'texto', [mais])
export function h(marca, props, ...filhos) {
  const [tag, ...classes] = marca.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (tag === 'button') el.type = 'button';
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'estilo') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k === 'classe') el.className += ' ' + v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked' || k === 'disabled' || k === 'selected') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  poe(el, filhos);
  return el;
}
export function poe(el, filhos) {
  for (const f of [filhos].flat(Infinity)) {
    if (f == null || f === false || f === true) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}
// Só para desenho nosso, nunca para texto de jogador.
export function desenho(texto, classe) {
  const t = document.createElement('template');
  t.innerHTML = texto.trim();
  const el = t.content.firstElementChild;
  if (classe) el.setAttribute('class', classe);
  el.setAttribute('aria-hidden', 'true');
  return el;
}
export const num = n => Math.round(n || 0).toLocaleString('pt-BR');
export const contos = n => num(n) + (Math.abs(Math.round(n || 0)) === 1 ? ' conto' : ' contos');
export const sinal = n => (n > 0 ? '+' : n < 0 ? '\u2212' : '') + num(Math.abs(n));
export const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];

const CHAVE = 'metroquadrado.';
export const guarda = {
  le(k, padrao) { try { const v = localStorage.getItem(CHAVE + k); return v == null ? padrao : JSON.parse(v); } catch { return padrao; } },
  poe(k, v) { try { localStorage.setItem(CHAVE + k, JSON.stringify(v)); } catch { /* sem armazenamento, segue sem lembrar */ } },
};
