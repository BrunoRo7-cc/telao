// As lojas guardadas neste aparelho. A que está aberta vai inteira no texto, como sempre foi, e leva as outras no campo `outras`.
// Assim um Telão antigo, que só sabe guardar um texto, guarda todas, e a loja de quem tinha uma só vira a Loja 1.
import { reabre, conta } from '../regras/motor.js';
export const MAX = 5;
const abre = s => { try { return reabre(s); } catch { return null; } };
export class Lojas {
  constructor() { this.todas = []; this.atual = 0; this.resto = null; } // atual: o número da loja que está no topo do texto
  le(texto) {
    let d = null; try { d = JSON.parse(texto || 'null'); } catch {} this.todas = []; this.atual = 0; this.resto = null; if (!d || typeof d !== 'object') return;
    const { outras, ...topo } = d; for (const s of [topo, ...(Array.isArray(outras) ? outras : [])]) { if (!abre(s)) continue; if (!(Number.isInteger(s.lug) && s.lug > 0) || this.acha(s.lug)) s.lug = this.livre; this.todas.push(s); this.atual ||= s.lug; }
  }
  acha(n) { return this.todas.find(s => s.lug === n) || null; }
  get livre() { let n = 1; while (this.acha(n)) n++; return n; }
  get cheia() { return this.todas.length >= MAX; }
  /* guarda o retrato da loja aberta, no lugar dela */
  poe(s) { if (this.atual !== s.lug) { this.atual = s.lug; this.resto = null; } const i = this.todas.findIndex(x => x.lug === s.lug); if (i < 0) this.todas.push(s); else this.todas[i] = s; }
  apaga(n) { this.todas = this.todas.filter(s => s.lug !== n); this.resto = null; if (this.atual === n) this.atual = this.todas[0]?.lug || 0; }
  /* as outras não mudam enquanto uma está aberta: o texto delas é feito uma vez só */
  texto() { const s = this.acha(this.atual); if (!s) return 'null'; this.resto ??= JSON.stringify(this.todas.filter(x => x !== s)); const t = JSON.stringify(s); return this.resto === '[]' ? t : t.slice(0, -1) + ',"outras":' + this.resto + '}'; }
  lista() { return this.todas.map(s => { const l = abre(s); return { n: s.lug, dia: l.dia, din: l.din, cartas: conta(l.alb, 0) + conta(l.alb, 1) }; }).sort((a, b) => a.n - b.n); }
}
