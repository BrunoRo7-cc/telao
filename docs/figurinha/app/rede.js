// A sala. Cada pessoa roda e guarda a própria loja, que tem os seus próprios dias; quem conduz só cuida do relógio, da lista de gente e do placar. Não tem fim: a partida dura enquanto houver gente.
import { FASES, CORES, VAGAS } from '../regras/dados.js';
import { rival } from '../regras/motor.js';
import { lePrecos, nomeRival, precosRival } from '../regras/equipe.js';
const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a;
const limpa = (s, n = 18) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, n);
export const chave = p => (p.k || p.id) + '|' + p.nome;
export class Sala {
  /* manda(m): recado para o Telão (null quando joga sozinho); mostra(cena) */
  constructor({ manda, mostra, sorte = () => crypto.getRandomValues(new Uint32Array(1))[0] & 0x7fffffff }) { Object.assign(this, { manda, mostra, sorte }); this.eu = null; this.lider = null; this.gente = []; this.cena = null; this.juntando = 0; this.t = 0; }
  get conduz() { return this.eu != null && this.eu === this.lider; }
  pessoa(id) { return this.gente.find(p => p.id === id); }
  get minha() { const p = this.pessoa(this.eu); return p ? chave(p) : '?'; }
  para(p, m) { this.manda({ k: 'para', p, m }); }
  papel(d) {
    const antes = this.lider; this.eu = String(d.eu); this.lider = String(d.lider); const vistos = new Set(); this.gente = (Array.isArray(d.gente) ? d.gente : []).map(p => { const q = { id: String(p.id), k: String(p.k || ''), nome: limpa(p.name) || 'Alguém' }; while (vistos.has(chave(q))) q.nome += ' 2'; vistos.add(chave(q)); return q; });
    if (this.conduz) { if (antes !== this.lider) { this.juntando = this.gente.length > 1 && !this.cena ? 1.2 : 0; if (this.cena) this.cena.t0 = null; } if (!this.juntando) this.arruma(); } else this.para('lider', { t: 'oi', tem: antes !== this.lider ? this.cena : null }); if (this.cena) this.mostra(this.cena);
  }
  recado(de, m) {
    de = String(de); if (!objeto(m)) return; if (!this.conduz) { if (de !== this.lider) return; if (m.t === 'tr') return this.aoTrocar?.(String(m.de), m.m); if (m.t === 'cena' && this.vale(m.c)) { this.cena = m.c; this.mostra(m.c); } return; }
    const p = this.pessoa(de), c = this.cena; if (!p) return; const k = chave(p); if (m.t === 'tr') { const a = String(m.para); if (a === this.eu) this.aoTrocar?.(de, m.m); else if (a !== de && this.pessoa(a)) this.para(a, { t: 'tr', de, m: m.m }); return; } // quem conduz só repassa, e é ele quem diz de quem veio
    if (m.t === 'oi') { if (this.vale(m.tem) && (!c || c.modo === 'mesa' && m.tem.modo !== 'mesa' && this.juntando)) { this.cena = m.tem; } if (this.juntando || !this.cena) return; this.para(de, { t: 'cena', c: this.cena }); return; }
    if (!c) return; if (m.t === 'resumo' && objeto(m.r) && m.partida === c.partida) this.resumo(k, m.r); else if (m.t === 'pronto' && c.modo === 'jogo' && m.dia === c.dia && m.f === c.f) { c.prontos[k] = 1; this.confere(); }
  }
  vale(c) { return objeto(c) && ['mesa', 'jogo'].includes(c.modo) && Number.isFinite(c.resta) && objeto(c.placar) && FASES[c.f] && c.dia >= 1 && c.dia < 1e6; }
  resumo(k, r) { this.cena.placar[k] = { pts: num(r.pts, 0, 1e7) | 0, din: num(r.din, -999, 1e9) | 0, alb: String(r.alb).slice(0, 4000), pr: String(r.pr || '').slice(0, 120), nome: k.split('|').slice(1).join('|') }; }
  novaMesa(r) { return { modo: 'mesa', partida: '', semente: 0, dia: 1, f: 0, resta: FASES[0].seg, prontos: {}, placar: {}, rivais: r ?? (this.gente.length > 1 ? 0 : this.riv || 2) }; }
  arruma() { if (!this.cena) this.cena = this.novaMesa(); const c = this.cena; c.rivais = Math.min(c.rivais, Math.max(0, VAGAS - this.gente.length)); if (c.modo === 'mesa' && this.gente.length < 2 && !c.rivais) c.rivais = 1; this.confere(); this.espalha(); }
  espalha() { this.para('*', { t: 'cena', c: this.cena }); this.mostra(this.cena); }
  confere() { const c = this.cena; if (c?.modo === 'jogo' && FASES[c.f].id !== 'aberta' && this.gente.length && this.gente.every(p => c.prontos[chave(p)])) c.resta = Math.min(c.resta, .01); }
  // ---- só quem conduz
  muda(d) { const c = this.cena; if (!this.conduz || c.modo !== 'mesa') return; const min = this.gente.length < 2 ? 1 : 0; c.rivais = Math.max(min, Math.min(5, VAGAS - this.gente.length, c.rivais + d)); this.espalha(); }
  comeca(de = {}) { if (!this.conduz) return; const r = this.cena.rivais, f = de.f || 0; this.cena = { ...this.novaMesa(r), modo: 'jogo', partida: this.sorte().toString(36), semente: de.semente ?? this.sorte(), dia: de.dia || 1, f, resta: de.resta > 0 ? Math.min(de.resta, FASES[f].seg) : FASES[f].seg }; this.espalha(); }
  passo(dt) { // chamado sempre; quem não conduz só adianta o relógio que vê
    if (this.juntando) { this.juntando -= dt; if (this.juntando <= 0) { this.juntando = 0; this.arruma(); if (this.cena.modo === 'jogo') for (const p of this.gente) if (p.id !== this.eu) this.para(p.id, { t: 'cena', c: this.cena }); } return; }
    const c = this.cena; if (c?.modo !== 'jogo') return; c.resta = Math.max(this.conduz ? -1 : 0, c.resta - dt); if (!this.conduz) return; this.t += dt; if (c.resta <= 0) { c.prontos = {}; if (c.f < 2) c.f++; else { c.f = 0; c.dia++; } c.resta = FASES[c.f].seg; this.t = 0; this.espalha(); } else if (this.t > 1) { this.t = 0; this.espalha(); }
  }
  // ---- desta pessoa
  troca(a, m) { if (this.conduz) this.para(a, { t: 'tr', de: this.eu, m }); else this.para('lider', { t: 'tr', para: a, m }); }
  manda1(m) { m.partida = this.cena?.partida; if (this.conduz) { const k = this.minha; if (m.t === 'resumo') this.resumo(k, m.r); else if (m.t === 'pronto' && m.dia === this.cena.dia && m.f === this.cena.f) { this.cena.prontos[k] = 1; this.confere(); this.espalha(); } } else this.para('lider', m); }
  // as outras lojas da sala com os preços delas: as de gente, pelo último resumo, e as do computador, pela semente desta loja
  conc(semente, dia) { const c = this.cena; return [...this.gente.filter(p => p.id !== this.eu && c.placar[chave(p)]?.pr).map(p => ({ nome: p.nome, pr: lePrecos(c.placar[chave(p)].pr) })), ...Array.from({ length: c.rivais }, (_, i) => ({ nome: nomeRival(i), pr: precosRival(semente, i, dia) }))]; }
  rank() { const c = this.cena, fr = (c.f + 1 - Math.max(0, c.resta) / FASES[c.f].seg) / 3, dia = c.dia, v = this.gente.map((p, i) => ({ k: chave(p), id: p.id, eu: p.id === this.eu, nome: p.nome, cor: CORES[i % 6], pts: 0, din: 0, alb: '', ...c.placar[chave(p)] })); const g = v.length; const q = Math.floor(fr * 60); if (this.rk !== c.partida + dia + q) { this.rk = c.partida + dia + q; this.rv = Array.from({ length: c.rivais }, (_, i) => rival(c.semente, i, dia, fr, .9 + .1 * (i % 3))); } (this.rv || []).slice(0, c.rivais).forEach((r, i) => v.push({ k: 'r' + i, bot: 1, cor: CORES[(g + i) % 6], ...r })); return v.sort((a, b) => b.pts - a.pts || b.din - a.din); }
}
