// A sala. Cada pessoa roda a própria loja; quem conduz só cuida do relógio, da lista de gente, do placar e de uma cópia de cada loja (para quem cair e voltar).
import { FASES, DIAS, CORES, VAGAS } from '../regras/dados.js';
import { rival } from '../regras/motor.js';
const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a;
const limpa = (s, n = 18) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, n);
export const chave = p => (p.k || p.id) + '|' + p.nome;
export class Sala {
  /* manda(m): recado para o Telão (null quando joga sozinho); mostra(cena); loja(json|null): devolve a loja guardada desta pessoa */
  constructor({ manda, mostra, loja, sorte = () => crypto.getRandomValues(new Uint32Array(1))[0] & 0x7fffffff }) { Object.assign(this, { manda, mostra, loja, sorte }); this.eu = null; this.lider = null; this.gente = []; this.cena = null; this.saves = {}; this.juntando = 0; this.t = 0; this.contou = ''; }
  get conduz() { return this.eu != null && this.eu === this.lider; }
  pessoa(id) { return this.gente.find(p => p.id === id); }
  get minha() { const p = this.pessoa(this.eu); return p ? chave(p) : '?'; }
  para(p, m) { this.manda({ k: 'para', p, m }); }
  papel(d) {
    const antes = this.lider; this.eu = String(d.eu); this.lider = String(d.lider); const vistos = new Set(); this.gente = (Array.isArray(d.gente) ? d.gente : []).map(p => { const q = { id: String(p.id), k: String(p.k || ''), nome: limpa(p.name) || 'Alguém' }; while (vistos.has(chave(q))) q.nome += ' 2'; vistos.add(chave(q)); return q; });
    if (this.conduz) { if (antes !== this.lider) { this.juntando = this.gente.length > 1 && !this.cena ? 1.2 : 0; if (this.cena) this.cena.t0 = null; } if (!this.juntando) this.arruma(); } else this.para('lider', { t: 'oi', tem: antes !== this.lider ? this.cena : null }); if (this.cena) this.mostra(this.cena);
  }
  recado(de, m) {
    de = String(de); if (!objeto(m)) return; if (!this.conduz) { if (de !== this.lider) return; if (m.t === 'cena' && this.vale(m.c)) { this.cena = m.c; this.mostra(m.c); } else if (m.t === 'loja' && (m.l === null || objeto(m.l))) this.loja(m.l, m.partida); return; }
    const p = this.pessoa(de), c = this.cena; if (!p) return; const k = chave(p);
    if (m.t === 'oi') { if (this.vale(m.tem) && (!c || c.modo === 'mesa' && m.tem.modo !== 'mesa' && this.juntando)) { this.cena = m.tem; } if (this.juntando || !this.cena) return; this.para(de, { t: 'cena', c: this.cena }); if (this.cena.modo === 'jogo') this.para(de, { t: 'loja', l: this.saves[k] || null, partida: this.cena.partida }); return; }
    if (!c) return; if (m.t === 'resumo' && objeto(m.r) && m.partida === c.partida) this.resumo(k, m.r); else if (m.t === 'salva' && objeto(m.l) && m.partida === c.partida) this.saves[k] = m.l; else if (m.t === 'pronto' && c.modo === 'jogo' && m.dia === c.dia && m.f === c.f) { c.prontos[k] = 1; this.confere(); }
  }
  vale(c) { return objeto(c) && ['mesa', 'jogo', 'fim'].includes(c.modo) && Number.isFinite(c.resta) && objeto(c.placar) && FASES[c.f] && c.dia >= 1 && c.dia <= DIAS; }
  resumo(k, r) { this.cena.placar[k] = { pts: num(r.pts, 0, 99999) | 0, din: num(r.din, -999, 999999) | 0, alb: String(r.alb).slice(0, 1600), nome: k.split('|').slice(1).join('|') }; }
  novaMesa(r) { return { modo: 'mesa', partida: '', semente: 0, dia: 1, f: 0, resta: FASES[0].seg, prontos: {}, placar: {}, rivais: r ?? (this.gente.length > 1 ? 0 : 2) }; }
  arruma() { if (!this.cena) this.cena = this.novaMesa(); const c = this.cena; c.rivais = Math.min(c.rivais, Math.max(0, VAGAS - this.gente.length)); if (c.modo === 'mesa' && this.gente.length < 2 && !c.rivais) c.rivais = 1; this.confere(); this.espalha(); }
  espalha() { this.para('*', { t: 'cena', c: this.cena }); this.mostra(this.cena); }
  confere() { const c = this.cena; if (c?.modo === 'jogo' && FASES[c.f].id !== 'aberta' && this.gente.length && this.gente.every(p => c.prontos[chave(p)])) c.resta = Math.min(c.resta, .01); }
  // ---- só quem conduz
  muda(d) { const c = this.cena; if (!this.conduz || c.modo !== 'mesa') return; const min = this.gente.length < 2 ? 1 : 0; c.rivais = Math.max(min, Math.min(5, VAGAS - this.gente.length, c.rivais + d)); this.espalha(); }
  comeca() { if (!this.conduz) return; this.saves = {}; const r = this.cena.rivais; this.cena = { ...this.novaMesa(r), modo: 'jogo', partida: this.sorte().toString(36), semente: this.sorte() }; this.espalha(); }
  mesa() { if (!this.conduz) return; this.cena = this.novaMesa(this.cena.rivais); this.arruma(); }
  passo(dt) { // chamado sempre; quem não conduz só adianta o relógio que vê
    if (this.juntando) { this.juntando -= dt; if (this.juntando <= 0) { this.juntando = 0; this.arruma(); if (this.cena.modo === 'jogo') for (const p of this.gente) if (p.id !== this.eu) this.para(p.id, { t: 'cena', c: this.cena }); } return; }
    const c = this.cena; if (c?.modo !== 'jogo') return; c.resta = Math.max(this.conduz ? -1 : 0, c.resta - dt); if (!this.conduz) return; this.t += dt; if (c.resta <= 0) { c.prontos = {}; if (c.f < 2) c.f++; else if (c.dia < DIAS) { c.f = 0; c.dia++; } else { c.modo = 'fim'; c.resta = 0; this.fimEm = .9; } if (c.modo === 'jogo') c.resta = FASES[c.f].seg; this.t = 0; this.espalha(); } else if (this.t > 1) { this.t = 0; this.espalha(); }
  }
  fecha(dt) { if (this.conduz && this.cena?.modo === 'fim' && this.fimEm > 0) { this.fimEm -= dt; if (this.fimEm <= 0) { this.espalha(); if (this.contou !== this.cena.partida) { this.contou = this.cena.partida; this.manda({ k: 'fim', r: this.rank().map((r, i) => ({ id: r.id || '', name: r.nome, pos: i + 1, bot: !!r.bot })) }); } } } }
  // ---- desta pessoa
  manda1(m) { m.partida = this.cena?.partida; if (this.conduz) { const k = this.minha; if (m.t === 'resumo') this.resumo(k, m.r); else if (m.t === 'salva') this.saves[k] = m.l; else if (m.t === 'pronto' && m.dia === this.cena.dia && m.f === this.cena.f) { this.cena.prontos[k] = 1; this.confere(); this.espalha(); } } else this.para('lider', m); }
  rank() { const c = this.cena, fr = c.modo === 'fim' ? 1 : (c.f + 1 - Math.max(0, c.resta) / FASES[c.f].seg) / 3, dia = c.dia, v = this.gente.map((p, i) => ({ k: chave(p), id: p.id, eu: p.id === this.eu, nome: p.nome, cor: CORES[i % 6], pts: 0, din: 0, alb: '', ...c.placar[chave(p)] })); const g = v.length; const q = Math.floor(fr * 60); if (this.rk !== c.partida + dia + q) { this.rk = c.partida + dia + q; this.rv = Array.from({ length: c.rivais }, (_, i) => rival(c.semente, i, dia, fr, .9 + .1 * (i % 3))); } (this.rv || []).slice(0, c.rivais).forEach((r, i) => v.push({ k: 'r' + i, bot: 1, cor: CORES[(g + i) % 6], ...r })); return v.sort((a, b) => b.pts - a.pts || b.din - a.din); }
}
