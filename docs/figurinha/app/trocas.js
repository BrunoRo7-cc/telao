// Troca de cartas entre pessoas da mesma sala. Quem propõe deixa a carta separada; quem aceita entrega a dele na hora e avisa. Cada loja confere o que recebe, porque a carta do outro vem de fora.
import { cartaValida, repetida, paraTroca, leTroca } from '../regras/vida.js';
export const PRAZO = 45, FOLGA = 20, CALADO = 6; // segundos: quem recebe tem PRAZO para decidir; quem propôs espera um pouco mais, para os dois não desistirem ao mesmo tempo
export function criaTrocas({ sala, tela, pega, loja, livre, som, salva, agora = () => performance.now() / 1000 }) {
  let eu = null, convites = []; // eu: a troca que comecei {com, nome, n, etapa: 'lista' | 'escolhe' | 'espera', ate, dou, quero}; convites: propostas que chegaram
  const nome = id => sala.pessoa(id)?.nome || 'seu amigo', manda = (p, m) => sala.troca(p, m), carta = c => cartaValida(c) ? { id: c.id, v: c.v } : null;
  const devolve = () => { if (loja()?.esc) { pega({ t: 'trocaVolta' }); salva(); } };
  function encerra(texto) { const t = eu; eu = null; if (!t) return; if (t.etapa === 'espera') { devolve(); manda(t.com, { k: 'cancela', n: t.n }); } if (texto) tela.recado(texto, 'ruim'); }
  const api = {
    get minha() { return eu; }, get convites() { return convites; },
    comeca(id) { if (!loja() || !sala.pessoa(id)) return; if (eu?.etapa === 'espera') return tela.recado(`Você já tem uma proposta com ${eu.nome}. Espere a resposta.`, 'ruim'); eu = { com: id, nome: nome(id), n: Math.random().toString(36).slice(2, 10), etapa: 'lista', ate: agora() + CALADO }; const t = eu; tela.trocas.espera(eu.nome, () => { if (eu === t && t.etapa === 'lista') eu = null; }); manda(id, { k: 'oi', n: eu.n }); },
    propoe(dou, quero) { const r = pega({ t: 'trocaPoe', dou }); if (!r.ok) { som.toca('nao'); tela.recado(r.erro, 'ruim'); return false; } Object.assign(eu, { etapa: 'espera', dou, quero, ate: agora() + PRAZO + FOLGA }); manda(eu.com, { k: 'propoe', n: eu.n, dou, quero }); salva(); tela.fecha(); tela.recado(`Proposta enviada para ${eu.nome}.`, 'bom'); return true; },
    chega(de, m) {
      if (!m || typeof m !== 'object' || !loja()) return; const n = String(m.n).slice(0, 20), meu = eu && eu.com === de && eu.n === n;
      if (m.k === 'oi') return manda(de, { k: 'lista', n, l: paraTroca(loja()) });
      if (m.k === 'lista' && meu && eu.etapa === 'lista') { const t = eu; t.etapa = 'escolhe'; return tela.trocas.escolhe(t.nome, leTroca(m.l), api.propoe, () => { if (eu === t && t.etapa === 'escolhe') eu = null; }); }
      if (m.k === 'propoe') { const dou = carta(m.quero), recebo = carta(m.dou); if (!dou || !recebo || !repetida(loja(), dou) || convites.length > 2 || convites.some(c => c.de === de)) return manda(de, { k: 'recusa', n, porque: 'nao-tem' }); convites.push({ de, nome: nome(de), n, dou, recebo, ate: agora() + PRAZO }); som.toca('oferta'); if (!livre()) tela.recado(`${nome(de)} quer trocar uma carta com você.`, 'bom'); return; }
      if (m.k === 'cancela') { const c = convites.find(c => c.de === de && c.n === n); if (c) { convites = convites.filter(x => x !== c); if (c.aberto) { c.aberto = 0; c.fim = 1; tela.fecha(); } tela.recado(`${c.nome} desistiu da troca.`); } return; }
      if (!meu || eu.etapa !== 'espera') return; const t = eu;
      if (m.k === 'aceita') { const r = pega({ t: 'trocaFecha', recebe: t.quero }); eu = null; if (!r.ok) return; salva(); som.toca('compra'); if (livre()) tela.trocas.feita(t.nome, t.quero, r.ganho); else tela.recado(`${t.nome} aceitou a troca. A carta nova está no seu álbum.`, 'bom'); }
      else if (m.k === 'recusa') { eu = null; devolve(); tela.recado(m.porque === 'nao-tem' ? `${t.nome} não pode fazer essa troca agora. Sua carta voltou.` : `${t.nome} não quis trocar. Sua carta voltou.`); }
    },
    passo() {
      const t = eu; if (t) { if (!sala.pessoa(t.com)) { if (t.etapa !== 'espera') tela.fecha(); eu = t; encerra(`${t.nome} saiu da sala. A troca foi desfeita.`); } else if (t.etapa === 'lista' && agora() > t.ate) { tela.fecha(); eu = null; tela.recado(`${t.nome} não respondeu. Talvez o jogo dele esteja numa versão antiga.`, 'ruim'); } else if (t.etapa === 'espera' && agora() > t.ate) encerra(`${t.nome} não respondeu a tempo. Sua carta voltou.`); }
      for (const c of [...convites]) if (agora() > c.ate || !sala.pessoa(c.de)) { convites = convites.filter(x => x !== c); if (c.aberto) { c.fim = 1; tela.fecha(); } manda(c.de, { k: 'recusa', n: c.n }); }
      const c = convites[0]; if (!c || c.aberto || !livre()) return; c.aberto = 1; const sai = () => { convites = convites.filter(x => x !== c); };
      tela.trocas.proposta(c.nome, c.recebo, c.dou, () => { sai(); if (c.fim) return; const r = pega({ t: 'trocaAceita', dou: c.dou, recebe: c.recebo }); manda(c.de, r.ok ? { k: 'aceita', n: c.n } : { k: 'recusa', n: c.n, porque: 'nao-tem' }); if (!r.ok) return tela.recado(r.erro, 'ruim'); salva(); som.toca('compra'); tela.trocas.feita(c.nome, c.recebo, r.ganho); }, () => { if (c.fim) return; sai(); manda(c.de, { k: 'recusa', n: c.n }); });
    },
    // a loja vai ser trocada, ou o jogo voltou para a mesa: nada fica pendurado
    para() { if (eu) encerra(''); for (const c of convites) manda(c.de, { k: 'recusa', n: c.n }); convites = []; },
  };
  return api;
}
