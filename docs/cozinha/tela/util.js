// Miudezas da tela: DOM que só muda quando precisa, receitas lidas das tabelas, foco por teclado e controle.
import { FAZ, VASILHAS, PRATOS, INGREDIENTES } from '../regras/dados.js';
import * as D from './desenhos.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, k => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[k]));
export const el = (tag, classe, html) => { const n = document.createElement(tag); if (classe) n.className = classe; if (html != null) n.innerHTML = html; return n; };
export const num = n => Math.round(n || 0).toLocaleString('pt-BR');
export const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const tenta = (f, r) => { try { return f(); } catch { return r; } };
export const paradinho = () => document.documentElement.classList.contains('cqq-calmo') || matchMedia('(prefers-reduced-motion: reduce)').matches;

// escreve só quando muda; devolve true se mudou
export function txt(n, v) { if (n._t === v) return false; n._t = v; n.textContent = v; return true; }
export function cls(n, k, on) { const m = n._c ||= {}; on = !!on; if (m[k] === on) return false; m[k] = on; n.classList.toggle(k, on); return true; }
export function tra(n, v) { if (n._x === v) return; n._x = v; n.style.transform = v; }
export function opa(n, v) { if (n._o === v) return; n._o = v; n.style.opacity = v; }
export function pinta(n, html) {
  if (n._h === html) return false;
  const a = document.activeElement, f = n.contains(a) && a.dataset?.f, rol = [...n.querySelectorAll('[data-rola]')].map(x => [x.dataset.rola, x.scrollTop]);
  n._h = html; n.innerHTML = html;
  for (const [k, y] of rol) { const x = n.querySelector(`[data-rola="${k}"]`); if (x) x.scrollTop = y; }
  if (f) n.querySelector(`[data-f="${CSS.escape(f)}"]`)?.focus({ preventScroll: true });
  return true;
}

// ---------- ícones: a foto do modelo quando houver, senão o desenho ----------
export function criaIcones(ic, retratos) {
  const img = (u, k) => `<img class="${k}" src="${esc(u)}" alt="" draggable="false">`;
  return {
    ing: (i, p = 'cru') => { const o = ic?.ingredientes?.[i], u = o?.[p] || (p !== 'queimado' && o && p !== 'cru' && o.cortado) || null; return u ? img(u, 'ing') : D.ingrediente(i, p); },
    prato: id => ic?.pratos?.[id] ? img(ic.pratos[id], 'pra') : D.prato(id),
    vasilha: id => D.sinal(id, 'fer'),
    rosto: id => retratos?.[id] ? img(retratos[id], 'ros') : D.rosto(id),
  };
}

// ---------- receita em grupos: {vai: vasilha|null, vira, itens:[{i, antes:preparo|null}]} ----------
const memo = {};
export function receita(id) {
  if (memo[id]) return memo[id]; const P = PRATOS[id]; if (!P) return [];
  const deMao = new Set(Object.values(FAZ).map(f => f.p)), soltos = [], grupos = [];
  const passo = comp => {
    const [i, p] = comp.split(':'); if (p === 'cru') return { i, antes: null, vai: null }; if (deMao.has(p)) return { i, antes: p, vai: null };
    const [v, V] = Object.entries(VASILHAS).find(([, V]) => V.vira === p && V.aceita.some(a => a.startsWith(i + ':'))) || [null, null], pre = V?.aceita.find(a => a.startsWith(i + ':'))?.split(':')[1];
    return { i, antes: pre && pre !== 'cru' ? pre : null, vai: v, vira: p };
  };
  for (const x of P.c.map(passo)) {
    if (!x.vai) { soltos.push(x); continue; }
    const j = P.junto?.findIndex(g => g.includes(x.i)) ?? -1, k = j < 0 ? x.i : 'j' + j; let g = grupos.find(g => g.k === k);
    if (!g) grupos.push(g = { k, vai: x.vai, vira: x.vira, itens: [] }); g.itens.push(x);
  }
  if (soltos.length) grupos.push({ k: 'mao', vai: null, itens: soltos });
  return memo[id] = grupos;
}
const VERBO = { cortado: 'cortar', socado: 'socar', batido: 'bater' }, NA = { panela: 'na panela', frigideira: 'na frigideira', cesto: 'na fritura', assadeira: 'no forno' }, LEVA = { panela: 'à panela', frigideira: 'à frigideira', cesto: 'à fritura', assadeira: 'ao forno' };
export const receitaHtml = (id, ic) => receita(id).map(g => `<span class="grupo ${g.vai || 'mao'}"><span class="itens">${g.itens.map(x => `<span class="comp" title="${esc(INGREDIENTES[x.i].nome)}${x.antes ? ': ' + VERBO[x.antes] : ''}">${ic.ing(x.i)}${x.antes ? `<i class="prep">${D.ferramenta(x.antes)}</i>` : ''}</span>`).join('')}</span>${g.vai ? `<span class="vai">${D.sinal(g.vai, 'fer')}</span>` : ''}</span>`).join('');
export const receitaTexto = id => receita(id).map(g => { const l = g.itens.map(x => (x.antes ? VERBO[x.antes] + ' ' : '') + INGREDIENTES[x.i].nome.toLowerCase()), j = l.length > 1, t = j ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0]; return !g.vai ? t : g.itens.some(x => x.antes) ? `${t}${j ? '; levar tudo junto' : ' e levar'} ${LEVA[g.vai]}` : `${t}${j ? ', juntos' : ''} ${NA[g.vai]}`; }).map(x => x[0].toUpperCase() + x.slice(1)).join('. ') + '.';

// ---------- foco por setas e controle ----------
const FOCAVEL = 'button:not([disabled]),input:not([disabled]),[tabindex="0"]';
export const focaveis = r => [...r.querySelectorAll(FOCAVEL)].filter(n => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden' && !n.closest('[inert]'));
export function anda(raiz, dx, dz) {
  const l = focaveis(raiz), a = document.activeElement; if (!l.length) return;
  if (!l.includes(a)) return foca(l.find(n => n.dataset.f === 'comecar') || l.find(n => n.classList.contains('principal')) || l[0]);
  if (a.type === 'range' && dx) { a.value = +a.value + dx * (+a.step || 1) * 5; a.dispatchEvent(new Event('input', { bubbles: true })); return; }
  const A = a.getBoundingClientRect(); let m = null, mv = 1e9;
  for (const n of l) {
    if (n === a) continue; const R = n.getBoundingClientRect();
    // distância entre bordas no rumo pedido, e o desvio de lado pesa mais
    const vao = dx ? (dx > 0 ? R.left - A.right : A.left - R.right) : (dz > 0 ? R.top - A.bottom : A.top - R.bottom), cx = R.left + R.width / 2 - A.left - A.width / 2, cz = R.top + R.height / 2 - A.top - A.height / 2;
    if ((dx ? cx * dx : cz * dz) < 4 || vao < -Math.min(dx ? A.width : A.height, dx ? R.width : R.height) * .6) continue;
    const lado = dx ? Math.max(0, R.top - A.bottom, A.top - R.bottom) : Math.max(0, R.left - A.right, A.left - R.right), v = Math.max(0, vao) + lado * 2.6 + (dx ? Math.abs(cz) : Math.abs(cx)) * .18;
    if (v < mv) { mv = v; m = n; }
  }
  if (m) foca(m);
}
export function foca(n) { if (!n) return; n.focus({ focusVisible: true, preventScroll: true }); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
