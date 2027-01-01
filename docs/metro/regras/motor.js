// Motor do jogo: puro e determinístico. O estado é JSON simples e o sorteio sai de `estado.rng`.
// Uma jogada passa por confere() (só leitura, devolve o texto do erro) e depois por FAZ (muda a cópia).
// Tudo que fica pendente mora no estado: fila (cobranças), pregao (casas a leiloar), andar (passos), escolha (fase da casa).
import { BAIRROS, CASAS, PEOES, REGRAS, NOTICIAS, precoObra, obrasAte } from './dados.js';

export const TAMANHO = CASAS.length;
export const CASAS_DO_BAIRRO = Object.fromEntries(BAIRROS.map(b => [b.id, CASAS.flatMap((c, i) => (c.bairro === b.id ? [i] : []))]));
const BAIRRO = Object.fromEntries(BAIRROS.map(b => [b.id, b]));
const PODER = Object.fromEntries(PEOES.map(p => [p.id, p.poder]));
const NOTICIA = Object.fromEntries(NOTICIAS.map(n => [n.id, n]));
const ENGARRAFAMENTO = CASAS.findIndex(c => c.tipo === 'engarrafamento');
const HELIPONTO = CASAS.findIndex(c => c.tipo === 'heliponto');
const TIPO = { estacao: [], companhia: [] };
CASAS.forEach((c, i) => TIPO[c.tipo] && TIPO[c.tipo].push(i));

// ---------- utilidades ----------
function copia(o) {
  if (Array.isArray(o)) { const r = new Array(o.length); for (let i = 0; i < r.length; i++) r[i] = copia(o[i]); return r; }
  if (o && typeof o === 'object') { const r = {}; for (const k in o) r[k] = copia(o[k]); return r; }
  return o;
}
function sorteia(s, n) {
  s.rng = (s.rng + 0x6D2B79F5) >>> 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n);
}
function semear(x) {
  let h = 2166136261;
  for (const c of String(x)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
const jog = (s, id) => s.jogadores.find(j => j.id === id);
const vivos = s => s.jogadores.filter(j => !j.falido);
const casaValida = i => Number.isInteger(i) && i >= 0 && i < TAMANHO;
const poder = (s, j, chave) => (s.poderes && PODER[j.peao] && PODER[j.peao][chave]) || 0;
const completo = (s, bairro, id) => CASAS_DO_BAIRRO[bairro].every(i => s.casas[i].dono === id);
const quantas = (s, tipo, id) => TIPO[tipo].reduce((n, i) => n + (s.casas[i].dono === id), 0);

// degrau da "cidade cara": 0 enquanto não começou (e sempre 0 em partida com limite de rodadas)
export function degrau(s) {
  const c = REGRAS.cidadeCara;
  return s.rodadas || s.rodada < c.inicio ? 0 : Math.min(c.teto, 1 + Math.floor((s.rodada - c.inicio) / c.cada));
}
export const altaAluguel = s => Math.pow(1 + REGRAS.cidadeCara.aluguel / 100, degrau(s)); // 1 = tabela
function fatorCidade(s, casa) {
  let f = 1;
  for (const { id } of s.cidade) {
    const n = NOTICIA[id];
    if (n && n.alvo && n.alvo.includes(casa.bairro || casa.tipo)) f *= n.fator;
  }
  return f;
}

// ---------- contas públicas ----------
// custo para erguer o nível `n`; sem `n`, o da próxima obra dali
export function custoObra(casa, s, n) {
  const c = CASAS[casa];
  if (!c || !c.bairro) return 0;
  let v = precoObra(c.bairro, Math.min(5, n || (s ? s.casas[casa].nivel + 1 : 1)));
  if (s) for (const { id } of s.cidade) if (NOTICIA[id] && NOTICIA[id].obra) v *= NOTICIA[id].obra;
  return Math.round(v);
}
// metade do que custou: a obra do nível `n`, ou todas até ele
export const valorVenda = (casa, n) => (n && CASAS[casa] && CASAS[casa].bairro ? Math.floor(precoObra(CASAS[casa].bairro, n) / 2) : 0);
const vendaTudo = (casa, n) => { let v = 0; for (let k = 1; k <= n; k++) v += valorVenda(casa, k); return v; };
// hipoteca: metade do terreno e das obras que estão nele (sem `s`, só o terreno)
export const valorPenhor = (casa, s) => (CASAS[casa] && CASAS[casa].preco ? Math.floor(CASAS[casa].preco / 2) + (s ? vendaTudo(casa, s.casas[casa].nivel) : 0) : 0);
export function jurosPenhor(casa, s) { // em %
  const J = REGRAS.juros, e = s && s.casas[casa];
  return Math.min(J.teto, J.inicio + J.rodada * (e && e.penhor ? Math.max(0, s.rodada - (e.desde || s.rodada)) : 0));
}
export function custoResgate(casa, s, id) {
  const v = valorPenhor(casa, s), j = s && id != null && jog(s, id);
  return j && poder(s, j, 'semJuros') ? v : v + Math.ceil(v * jurosPenhor(casa, s) / 100);
}
export function custoSaida(s, id) { const j = jog(s, id); return j && poder(s, j, 'saidaGratis') ? 0 : REGRAS.saida; }
export function custoVoo(s, id) { const j = jog(s, id); return j && poder(s, j, 'vooGratis') ? 0 : REGRAS.voo; }

export function aluguel(s, casa, soma) {
  const c = CASAS[casa], e = s.casas[casa];
  if (!c || !e || !e.dono || e.penhor) return 0;
  let v = 0;
  if (c.tipo === 'terreno') {
    v = c.alugueis[e.nivel];
    if (!e.nivel) {
      if (completo(s, c.bairro, e.dono)) v *= 2;
      v *= 1 + poder(s, jog(s, e.dono), 'semObra') / 100;
    }
    if (s.festa === c.bairro) v *= 2;
  } else if (c.tipo === 'estacao') v = c.alugueis[quantas(s, 'estacao', e.dono) - 1];
  else if (c.tipo === 'companhia') v = c.fatores[quantas(s, 'companhia', e.dono) - 1] * (soma || 7);
  return Math.round(v * fatorCidade(s, c) * altaAluguel(s));
}
// quanto o jogador `id` paga de fato (com o desconto do poder)
export function aluguelPara(s, casa, id, soma) {
  if (!s.casas[casa] || s.casas[casa].dono === id) return 0;
  const j = jog(s, id), v = aluguel(s, casa, soma);
  return j ? Math.ceil(v * (1 - poder(s, j, 'desconto') / 100)) : v;
}
export function valorRepasse(s, id, emCima) {
  const j = jog(s, id), R = REGRAS.repasse;
  let v = Math.min(R.teto, R.base + R.volta * ((j && j.voltas) || 0)) + (emCima ? R.emCima : 0);
  for (const n of s.cidade) if (NOTICIA[n.id] && NOTICIA[n.id].repasse) v *= NOTICIA[n.id].repasse;
  v *= Math.max(0, 1 - degrau(s) * REGRAS.cidadeCara.repasse / 100);
  return Math.round(v) + (j ? poder(s, j, 'repasse') : 0);
}
export function patrimonio(s, id) {
  const j = jog(s, id);
  if (!j) return 0;
  let v = j.dinheiro;
  s.casas.forEach((e, i) => {
    if (e.dono === id) v += CASAS[i].preco + (e.nivel ? obrasAte(CASAS[i].bairro, e.nivel) : 0) - (e.penhor ? custoResgate(i, s, id) : 0); // a hipoteca é dívida
  });
  return v;
}
// dinheiro que dá para levantar hipotecando tudo (vender as obras antes dá no mesmo)
export function liquidez(s, id) {
  const j = jog(s, id);
  if (!j) return 0;
  let v = j.dinheiro;
  s.casas.forEach((e, i) => { if (e.dono === id && !e.penhor) v += valorPenhor(i, s); });
  return v;
}

// ---------- partida nova ----------
export function criaPartida({ semente = 1, jogadores, rodadas = 20, poderes = true } = {}) {
  if (!Array.isArray(jogadores) || jogadores.length < 2 || jogadores.length > 6) throw new Error('A partida precisa de 2 a 6 jogadores.');
  const ids = jogadores.map(j => j && j.id);
  if (ids.some(id => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) throw new Error('Cada jogador precisa de um id próprio.');
  if (!Number.isInteger(rodadas) || rodadas < 0) throw new Error('Número de rodadas inválido.');
  return {
    v: 1, rng: semear(semente), rodada: 1, rodadas, poderes: !!poderes, fase: 'ordem', vez: ids[0], dados: null, duplas: 0,
    jogadores: jogadores.map((j, i) => {
      const peao = PEOES.find(p => p.id === j.peao) || PEOES[i];
      return {
        id: j.id, nome: String(j.nome || peao.nome), peao: peao.id, cor: j.cor || peao.cor, bot: [0, 1, 2].includes(j.bot) ? j.bot : null,
        dinheiro: REGRAS.inicio + i * REGRAS.compensa, pos: 0, preso: 0, passes: 0, voltas: 0, falido: false, lugar: null,
      };
    }),
    casas: CASAS.map(() => ({ dono: null, nivel: 0, penhor: false })),
    festa: null, cidade: [], leilao: null, divida: null, troca: null, vencedor: null,
    sorteio: { falta: ids.slice(), tiros: Object.fromEntries(ids.map(id => [id, []])) }, // quem começa sai nos dados; null depois disso
    // de uso do motor
    banco: 0,            // quanto o banco recebeu menos o que pagou: soma do dinheiro + banco é constante
    deNovo: false, andar: 0, escolha: null, volta: null, fila: [], pregao: [],
    propostas: 0,        // propostas de troca feitas neste turno
    memoria: [],         // trocas já respondidas: [{k, rodada, sim}]
    jornal: NOTICIAS.map(n => n.id), // notícias que ainda não saíram; a escolhida é sorteada na hora
  };
}

// ---------- dinheiro ----------
function paga(s, ev, de, para, valor, motivo, casa) {
  if (!valor) return;
  if (de) jog(s, de).dinheiro -= valor; else s.banco -= valor;
  if (para) jog(s, para).dinheiro += valor; else s.banco += valor;
  const e = { t: 'paga', de, para, valor, motivo };
  if (casa != null) e.casa = casa;
  ev.push(e);
}
const cobra = (s, de, para, valor, motivo, casa) => { if (valor > 0) s.fila.push({ de, para, valor, motivo, casa: casa == null ? null : casa }); };
function repasse(s, ev, j, emCima, volta = true) { // recuar até a Prefeitura paga, mas não conta como volta
  const valor = valorRepasse(s, j.id, emCima);
  if (volta) j.voltas = (j.voltas || 0) + 1;
  if (!valor) return;
  j.dinheiro += valor; s.banco -= valor;
  ev.push({ t: 'repasse', j: j.id, valor, ...(volta ? { volta: j.voltas } : {}) });
}

// ---------- movimento e parada ----------
function anda(s, ev, j, passos) {
  const de = j.pos, ate = (((de + passos) % TAMANHO) + TAMANHO) % TAMANHO;
  j.pos = ate;
  ev.push({ t: 'anda', j: j.id, de, ate, passos });
  if (ate === 0) repasse(s, ev, j, true, passos > 0);
  else if (passos > 0 && ate < de) repasse(s, ev, j, false);
}
function prende(s, ev, j) {
  j.pos = ENGARRAFAMENTO; j.preso = 1;
  s.deNovo = false; s.duplas = 0;
  ev.push({ t: 'preso', j: j.id });
}
const temTerreno = (s, id) => s.casas.some((e, i) => e.dono === id && CASAS[i].bairro);

function parou(s, ev, j) {
  const i = j.pos, c = CASAS[i], e = s.casas[i];
  if (c.preco) {
    if (!e.dono) s.escolha = 'compra';
    else if (e.dono !== j.id) cobra(s, j.id, e.dono, aluguelPara(s, i, j.id, s.dados ? s.dados[0] + s.dados[1] : 7), 'aluguel', i);
  } else if (c.tipo === 'noticia') noticia(s, ev, j);
  else if (c.tipo === 'festa') { if (temTerreno(s, j.id)) s.escolha = 'festa'; }
  else if (c.tipo === 'heliponto') { if (j.dinheiro >= custoVoo(s, j.id)) s.escolha = 'voo'; }
  else if (c.tipo === 'blitz') prende(s, ev, j);
}

function noticia(s, ev, j) {
  if (!s.jornal.length) s.jornal = NOTICIAS.map(n => n.id);
  const n = NOTICIA[s.jornal.splice(sorteia(s, s.jornal.length), 1)[0]];
  paga(s, ev, null, j.id, poder(s, j, 'noticia'), 'poder');
  ev.push({ t: 'noticia', j: j.id, id: n.id, titulo: n.titulo, texto: n.texto, alcance: n.alcance });
  const doBanco = (q, v) => {
    if (v > 0) paga(s, ev, null, q.id, v, 'noticia');
    else if (v < 0) cobra(s, q.id, null, Math.ceil(-v * (1 - poder(s, q, 'multa') / 100)), 'noticia');
  };
  if (n.alcance === 'cidade') {
    if (n.todos) vivos(s).forEach(q => doBanco(q, n.todos));
    if (n.rodadas) {
      const ativa = s.cidade.find(x => x.id === n.id), ate = s.rodada + n.rodadas;
      if (ativa) ativa.ate = ate; else s.cidade.push({ id: n.id, ate });
    }
    return;
  }
  if (n.valor) doBanco(j, n.valor);
  if (n.porObra) doBanco(j, n.porObra * s.casas.reduce((t, e) => t + (e.dono === j.id ? e.nivel : 0), 0));
  if (n.porTerreno) doBanco(j, n.porTerreno * s.casas.reduce((t, e) => t + (e.dono === j.id), 0));
  if (n.cadaUm) for (const o of vivos(s)) if (o !== j) n.cadaUm > 0 ? cobra(s, o.id, j.id, n.cadaUm, 'noticia') : cobra(s, j.id, o.id, -n.cadaUm, 'noticia');
  if (n.passe) j.passes += n.passe;
  if (n.preso) prende(s, ev, j);
  if (n.bloco && temTerreno(s, j.id)) s.escolha = 'festa';
  let passos = 0;
  if (n.vai != null) passos = (n.vai - j.pos + TAMANHO) % TAMANHO;
  if (n.proxima) { passos = 1; while (CASAS[(j.pos + passos) % TAMANHO].tipo !== n.proxima) passos++; }
  if (n.volta) passos = -n.volta;
  if (passos) { anda(s, ev, j, passos); parou(s, ev, j); }
}

// ---------- o que vem a seguir ----------
function segue(s, ev) {
  for (;;) {
    const v = vivos(s);
    if (v.length <= 1) return acaba(s, ev);
    if (s.fila.length) {
      const d = s.fila.shift(), de = jog(s, d.de);
      if (de.falido) continue;
      if (d.para && jog(s, d.para).falido) d.para = null;
      if (de.dinheiro >= d.valor) { paga(s, ev, d.de, d.para, d.valor, d.motivo, d.casa); continue; }
      s.divida = d; s.fase = 'divida';
      ev.push({ t: 'divida', j: d.de, para: d.para, valor: d.valor });
      return;
    }
    if (s.pregao.length) { if (abreLeilao(s, ev, s.pregao.shift())) return; continue; }
    const j = jog(s, s.vez);
    if (j.falido) return passaVez(s, ev);
    if (s.andar) {
      const n = s.andar;
      s.andar = 0;
      if (j.preso) { j.preso = 0; ev.push({ t: 'solto', j: j.id, como: 'pagou' }); }
      anda(s, ev, j, n); parou(s, ev, j);
      continue;
    }
    if (s.escolha) { s.fase = s.escolha; s.escolha = null; return; }
    s.fase = s.deNovo ? 'rolar' : 'livre';
    s.deNovo = false;
    return;
  }
}

function passaVez(s, ev) {
  const js = s.jogadores, atual = js.findIndex(j => j.id === s.vez);
  let k = atual;
  do k = (k + 1) % js.length; while (js[k].falido);
  if (k <= atual) {
    if (s.rodadas && s.rodada >= s.rodadas) return acaba(s, ev);
    const antes = degrau(s);
    s.rodada++;
    ev.push({ t: 'rodada', n: s.rodada });
    s.cidade = s.cidade.filter(n => { if (n.ate >= s.rodada) return true; ev.push({ t: 'noticia_fim', id: n.id }); return false; });
    const d = degrau(s), c = REGRAS.cidadeCara;
    if (d > antes) {
      ev.push({ t: 'noticia', j: js[k].id, id: 'cidade_cara', titulo: 'Rio, São Paulo e Curitiba ficam mais caras', alcance: 'cidade',
        texto: `Os aluguéis agora estão ${Math.round((altaAluguel(s) - 1) * 100)}% acima da tabela e o repasse da Prefeitura ${d * c.repasse >= 100 ? 'acabou' : `caiu ${d * c.repasse}%`}.` });
    }
  }
  s.vez = js[k].id; s.fase = 'rolar'; s.dados = null; s.duplas = 0; s.deNovo = false; s.andar = 0; s.escolha = null; s.propostas = 0;
  ev.push({ t: 'vez', j: s.vez });
}

function acaba(s, ev) {
  const ordem = j => s.jogadores.indexOf(j), props = j => s.casas.filter(e => e.dono === j.id).length;
  // empate: mais patrimônio, depois mais dinheiro, depois mais propriedades, depois quem saiu por último
  const v = vivos(s).sort((a, b) => patrimonio(s, b.id) - patrimonio(s, a.id) || b.dinheiro - a.dinheiro || props(b) - props(a) || ordem(b) - ordem(a));
  v.forEach((j, i) => { j.lugar = i + 1; });
  s.vencedor = v[0].id; s.fase = 'fim';
  s.fila = []; s.pregao = []; s.leilao = s.divida = s.troca = s.escolha = s.volta = null; s.andar = 0; s.deNovo = false;
  ev.push({ t: 'fim', vencedor: s.vencedor, lugares: s.jogadores.slice().sort((a, b) => a.lugar - b.lugar).map(j => j.id) });
}

function quebra(s, ev, j, credor, divida) {
  const para = credor && !jog(s, credor).falido ? credor : null;
  // vende tudo ao banco pela metade do valor, as obras junto, e entrega o dinheiro a quem cobrava
  paga(s, ev, null, j.id, liquidez(s, j.id) - j.dinheiro, 'falencia');
  if (para) paga(s, ev, j.id, para, Math.min(j.dinheiro, divida), 'falencia'); // o credor não recebe mais do que a dívida
  paga(s, ev, j.id, null, j.dinheiro, 'falencia');
  if (para) jog(s, para).passes += j.passes;
  // os bens ficam sem dono, para quem parar neles comprar pelo preço de tabela
  s.casas.forEach((e, i) => {
    if (e.dono !== j.id) return;
    if (e.nivel) ev.push({ t: 'demole', j: j.id, casa: i, nivel: 0 });
    e.dono = null; e.penhor = false; e.nivel = 0;
  });
  j.lugar = vivos(s).length; j.falido = true; j.preso = 0; j.passes = 0;
  ev.push({ t: 'falencia', j: j.id, para });
}

// ---------- leilão ----------
const lanceMin = L => L.lance + REGRAS.lanceMinimo;
export const menorLance = s => (s.leilao ? lanceMin(s.leilao) : 0);
function abreLeilao(s, ev, casa) {
  const js = s.jogadores, k = js.findIndex(j => j.id === s.vez);
  const ativos = js.map((_, i) => js[(k + 1 + i) % js.length]).filter(j => !j.falido).map(j => j.id);
  s.leilao = { casa, lance: 0, lider: null, ativos, agora: ativos[0] };
  s.fase = 'leilao';
  ev.push({ t: 'leilao', casa });
  return tocaLeilao(s, ev);
}
function saiDoLeilao(s, ev) {
  const L = s.leilao, k = L.ativos.indexOf(L.agora);
  ev.push({ t: 'passa', j: L.agora });
  L.ativos.splice(k, 1);
  L.agora = L.ativos.length ? L.ativos[k % L.ativos.length] : null;
}
// passa por quem não tem dinheiro; devolve true se alguém precisa decidir, false se o leilão acabou
function tocaLeilao(s, ev) {
  const L = s.leilao;
  while (L.ativos.length && L.agora !== L.lider) {
    if (jog(s, L.agora).dinheiro >= lanceMin(L)) return true;
    saiDoLeilao(s, ev);
  }
  if (L.lider) {
    jog(s, L.lider).dinheiro -= L.lance; s.banco += L.lance;
    s.casas[L.casa].dono = L.lider;
    ev.push({ t: 'arremata', j: L.lider, casa: L.casa, valor: L.lance });
  } else ev.push({ t: 'encalha', casa: L.casa });
  s.leilao = null;
  return false;
}

// ---------- trocas ----------
const inteiro = x => Number.isSafeInteger(x) && x >= 0;
function lado(x) {
  if (x == null) x = {};
  if (typeof x !== 'object' || Array.isArray(x)) return null;
  const { dinheiro = 0, casas = [], passes = 0 } = x;
  if (!inteiro(dinheiro) || !inteiro(passes) || !Array.isArray(casas) || casas.length > TAMANHO) return null;
  if (!casas.every(casaValida) || new Set(casas).size !== casas.length) return null;
  return { dinheiro, casas: casas.slice().sort((a, b) => a - b), passes };
}
export const chaveTroca = (de, para, dou, quero) => `${de}>${para}|${dou.join(',')}|${quero.join(',')}`;
function erroLado(s, j, l, eu) {
  if (l.dinheiro > j.dinheiro) return eu ? 'Você não tem todo esse dinheiro.' : `${j.nome} não tem todo esse dinheiro.`;
  if (l.passes > j.passes) return eu ? 'Você não tem tantos passes.' : `${j.nome} não tem tantos passes.`;
  for (const i of l.casas) {
    if (s.casas[i].dono !== j.id) return `${CASAS[i].nome} não é ${eu ? 'sua' : 'de ' + j.nome}.`;
    if (CASAS[i].bairro && CASAS_DO_BAIRRO[CASAS[i].bairro].some(k => s.casas[k].dono === j.id && s.casas[k].nivel)) return `Venda as obras de ${BAIRRO[CASAS[i].bairro].nome} antes de trocar terreno dali.`;
  }
  return null;
}
function lembra(s, t, sim) {
  s.memoria = s.memoria.filter(m => m.rodada > s.rodada - 8);
  s.memoria.push({ k: chaveTroca(t.de, t.para, t.dou.casas, t.quero.casas), rodada: s.rodada, sim });
  if (sim) { // as duas formas de desfazer a troca também ficam lembradas
    s.memoria.push({ k: chaveTroca(t.para, t.de, t.dou.casas, t.quero.casas), rodada: s.rodada, sim });
    s.memoria.push({ k: chaveTroca(t.de, t.para, t.quero.casas, t.dou.casas), rodada: s.rodada, sim });
  }
}

// ---------- conferência: devolve o erro em português, ou null se pode ----------
const ADM = ['rolar', 'livre'];
const erroVez = (s, j, fases) => (s.vez !== j.id ? 'Agora não é a sua vez.' : fases.includes(s.fase) ? null : 'Isso não pode ser feito agora.');
const erroLevantar = (s, j) => (s.fase === 'divida' ? (s.divida.de === j.id ? null : 'Espere o pagamento da dívida.') : erroVez(s, j, ['rolar', 'livre', 'compra']));
function erroMinha(s, j, i) {
  if (!casaValida(i)) return 'Escolha uma casa do tabuleiro.';
  if (!CASAS[i].preco) return `${CASAS[i].nome} não tem dono.`;
  return s.casas[i].dono === j.id ? null : `${CASAS[i].nome} não é sua.`;
}
const CONFERE = {
  sortear: (s, j) => erroVez(s, j, ['ordem']),
  rolar: (s, j) => erroVez(s, j, ['rolar']),
  encerrar: (s, j) => (s.vez === j.id && s.fase === 'rolar' ? 'Role os dados antes de encerrar.' : erroVez(s, j, ['livre'])),
  comprar: (s, j) => erroVez(s, j, ['compra']) || (j.dinheiro < CASAS[j.pos].preco ? 'Falta dinheiro para comprar.' : null),
  recusar: (s, j) => erroVez(s, j, ['compra']),
  lance: (s, j, a) => {
    if (s.fase !== 'leilao') return 'Não há leilão agora.';
    if (s.leilao.agora !== j.id) return 'Espere a sua vez no leilão.';
    if (!inteiro(a.valor)) return 'O lance precisa ser um número inteiro.';
    if (a.valor < lanceMin(s.leilao)) return `O lance mínimo agora é ${lanceMin(s.leilao)}.`;
    return a.valor > j.dinheiro ? 'Você não tem todo esse dinheiro.' : null;
  },
  passar: (s, j) => (s.fase !== 'leilao' ? 'Não há leilão agora.' : s.leilao.agora !== j.id ? 'Espere a sua vez no leilão.' : null),
  construir: (s, j, a) => {
    const erro = erroVez(s, j, ADM) || erroMinha(s, j, a.casa);
    if (erro) return erro;
    const c = CASAS[a.casa], e = s.casas[a.casa];
    if (!c.bairro) return 'Só terrenos recebem obras.';
    const grupo = CASAS_DO_BAIRRO[c.bairro].map(i => s.casas[i]);
    if (!completo(s, c.bairro, j.id)) return `Para construir, tenha todo o bairro ${BAIRRO[c.bairro].nome}.`;
    if (grupo.some(x => x.penhor)) return 'Resgate os terrenos hipotecados do bairro antes de construir.';
    if (e.nivel >= 5) return 'Aqui já está o marco do bairro.';
    if (e.nivel === 4 && grupo.some(x => x.nivel === 5)) return 'O bairro já tem o seu marco.';
    if (grupo.some(x => x.nivel < e.nivel)) return 'Construa por igual: primeiro os terrenos mais baixos do bairro.';
    if (s.cidade.some(n => NOTICIA[n.id] && NOTICIA[n.id].embargo)) return 'As obras estão paradas por causa da chuva.';
    return j.dinheiro < custoObra(a.casa, s) ? 'Falta dinheiro para a obra.' : null;
  },
  vender: (s, j, a) => {
    const erro = erroLevantar(s, j) || erroMinha(s, j, a.casa);
    if (erro) return erro;
    const e = s.casas[a.casa];
    if (!e.nivel) return 'Não há obra para vender aqui.';
    if (e.penhor) return 'Resgate a hipoteca antes de vender a obra.';
    return CASAS_DO_BAIRRO[CASAS[a.casa].bairro].some(i => s.casas[i].nivel > e.nivel) ? 'Venda por igual: primeiro as obras mais altas do bairro.' : null;
  },
  penhorar: (s, j, a) => {
    const erro = erroLevantar(s, j) || erroMinha(s, j, a.casa);
    if (erro) return erro;
    return s.casas[a.casa].penhor ? 'Já está hipotecado.' : null;
  },
  resgatar: (s, j, a) => {
    const erro = erroVez(s, j, ADM) || erroMinha(s, j, a.casa);
    if (erro) return erro;
    if (!s.casas[a.casa].penhor) return 'Não está hipotecado.';
    return j.dinheiro < custoResgate(a.casa, s, j.id) ? 'Falta dinheiro para o resgate.' : null;
  },
  propor: (s, j, a) => {
    const erro = erroVez(s, j, ADM);
    if (erro) return erro;
    if (s.propostas >= REGRAS.propostasPorTurno) return `São até ${REGRAS.propostasPorTurno} propostas por turno.`;
    const o = typeof a.para === 'string' ? jog(s, a.para) : null;
    if (!o || o === j) return 'Escolha com quem trocar.';
    if (o.falido) return `${o.nome} já saiu do jogo.`;
    const dou = lado(a.dou), quero = lado(a.quero);
    if (!dou || !quero) return 'A proposta está mal preenchida.';
    if (!dou.casas.length && !quero.casas.length && !dou.passes && !quero.passes) return 'Inclua ao menos uma propriedade ou um passe.';
    return erroLado(s, j, dou, true) || erroLado(s, o, quero, false);
  },
  aceitar: (s, j) => (s.fase !== 'troca' ? 'Não há proposta em aberto.' : s.troca.para !== j.id ? 'Esta proposta não é para você.' : null),
  negar: (s, j) => (s.fase !== 'troca' ? 'Não há proposta em aberto.' : s.troca.para !== j.id && s.troca.de !== j.id ? 'Esta proposta não é para você.' : null),
  pagar_saida: (s, j) => erroVez(s, j, ['rolar']) || (!j.preso ? 'Você não está preso.' : j.dinheiro < custoSaida(s, j.id) ? 'Falta dinheiro para sair.' : null),
  usar_passe: (s, j) => erroVez(s, j, ['rolar']) || (!j.preso ? 'Você não está preso.' : !j.passes ? 'Você não tem passe.' : null),
  festa: (s, j, a) => {
    const erro = erroVez(s, j, ['festa']);
    if (erro) return erro;
    if (typeof a.bairro !== 'string' || !Object.hasOwn(CASAS_DO_BAIRRO, a.bairro)) return 'Escolha um bairro.';
    return CASAS_DO_BAIRRO[a.bairro].some(i => s.casas[i].dono === j.id) ? null : 'Escolha um bairro onde você tenha terreno.';
  },
  voar: (s, j, a) => {
    const erro = erroVez(s, j, ['voo']);
    if (erro) return erro;
    if (!casaValida(a.casa)) return 'Escolha uma casa do tabuleiro.';
    if (a.casa === j.pos) return 'Você já está aqui.';
    return j.dinheiro < custoVoo(s, j.id) ? 'Falta dinheiro para voar.' : null;
  },
  ficar: (s, j) => erroVez(s, j, ['voo']),
  quitar: (s, j) => (s.fase !== 'divida' ? 'Não há dívida em aberto.' : s.divida.de !== j.id ? 'Esta dívida não é sua.' : j.dinheiro < s.divida.valor ? 'Ainda falta dinheiro: venda obras ou hipoteque.' : null),
  falir: (s, j) => (s.fase !== 'divida' ? 'Só dá para falir com uma dívida em aberto.' : s.divida.de !== j.id ? 'Esta dívida não é sua.' : null),
};

export function confere(s, a) {
  if (!a || typeof a !== 'object' || typeof a.t !== 'string' || !Object.hasOwn(CONFERE, a.t)) return 'Jogada desconhecida.';
  if (s.fase === 'fim') return 'A partida já acabou.';
  const j = typeof a.j === 'string' ? jog(s, a.j) : null;
  if (!j) return 'Jogador desconhecido.';
  return j.falido ? 'Você já saiu do jogo.' : CONFERE[a.t](s, j, a);
}

// ---------- quem começa ----------
// Cada um rola os dois dados e a soma maior joga antes. Quem empatou rola de novo, só entre si.
const comparaTiros = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (b[i] || 0) - (a[i] || 0); if (d) return d; } return 0; };
function fechaRodadaDaOrdem(s, ev) {
  const T = s.sorteio.tiros, js = s.jogadores.slice().sort((a, b) => comparaTiros(T[a.id], T[b.id]));
  const empate = js.filter(j => js.some(k => k !== j && !comparaTiros(T[j.id], T[k.id]))).map(j => j.id);
  if (empate.length) { s.sorteio.falta = empate; s.vez = empate[0]; ev.push({ t: 'empate', js: empate.slice() }); return; }
  s.jogadores = js;
  js.forEach((j, i) => { j.dinheiro = REGRAS.inicio + i * REGRAS.compensa; }); // quem joga depois começa com um pouco mais
  ev.push({ t: 'ordem', lista: js.map(j => ({ j: j.id, tiros: T[j.id] })) });
  s.sorteio = null; s.dados = null; s.vez = js[0].id; s.fase = 'rolar';
  ev.push({ t: 'vez', j: s.vez });
}

// ---------- execução ----------
const FAZ = {
  sortear(s, ev, j) {
    const a = 1 + sorteia(s, 6), b = 1 + sorteia(s, 6);
    s.dados = [a, b]; s.sorteio.tiros[j.id].push(a + b); s.sorteio.falta.shift();
    ev.push({ t: 'dados', j: j.id, a, b, dupla: false, ordem: true });
    if (s.sorteio.falta.length) s.vez = s.sorteio.falta[0]; else fechaRodadaDaOrdem(s, ev);
  },
  rolar(s, ev, j) {
    const a = 1 + sorteia(s, 6), b = 1 + sorteia(s, 6), dupla = a === b;
    s.dados = [a, b]; s.deNovo = false;
    ev.push({ t: 'dados', j: j.id, a, b, dupla });
    if (j.preso) {
      if (dupla) { j.preso = 0; ev.push({ t: 'solto', j: j.id, como: 'dupla' }); s.andar = a + b; } // dupla que solta não dá outra jogada
      else if (j.preso >= 3) { cobra(s, j.id, null, custoSaida(s, j.id), 'saida'); s.andar = a + b; }  // paga, sai e anda (ver segue)
      else j.preso++;
    } else if (dupla && ++s.duplas >= 3) prende(s, ev, j);
    else { s.deNovo = dupla; s.andar = a + b; }
    segue(s, ev);
  },
  encerrar(s, ev) { passaVez(s, ev); },
  comprar(s, ev, j) {
    const valor = CASAS[j.pos].preco;
    j.dinheiro -= valor; s.banco += valor; s.casas[j.pos].dono = j.id;
    ev.push({ t: 'compra', j: j.id, casa: j.pos, valor });
    segue(s, ev);
  },
  recusar(s, ev, j) { s.pregao.push(j.pos); segue(s, ev); },
  lance(s, ev, j, a) {
    const L = s.leilao;
    L.lance = a.valor; L.lider = j.id;
    L.agora = L.ativos[(L.ativos.indexOf(j.id) + 1) % L.ativos.length];
    ev.push({ t: 'lance', j: j.id, valor: a.valor });
    if (!tocaLeilao(s, ev)) segue(s, ev);
  },
  passar(s, ev) { saiDoLeilao(s, ev); if (!tocaLeilao(s, ev)) segue(s, ev); },
  construir(s, ev, j, a) {
    const custo = custoObra(a.casa, s);
    paga(s, ev, j.id, null, custo, 'obra', a.casa);
    s.casas[a.casa].nivel++;
    ev.push({ t: 'obra', j: j.id, casa: a.casa, nivel: s.casas[a.casa].nivel });
    paga(s, ev, null, j.id, Math.floor(custo * poder(s, j, 'obra') / 100), 'poder', a.casa);
  },
  vender(s, ev, j, a) {
    const valor = valorVenda(a.casa, s.casas[a.casa].nivel--);
    ev.push({ t: 'demole', j: j.id, casa: a.casa, nivel: s.casas[a.casa].nivel });
    paga(s, ev, null, j.id, valor, 'venda', a.casa);
  },
  penhorar(s, ev, j, a) {
    s.casas[a.casa].penhor = true; s.casas[a.casa].desde = s.rodada;
    ev.push({ t: 'penhora', j: j.id, casa: a.casa });
    paga(s, ev, null, j.id, valorPenhor(a.casa, s), 'penhor', a.casa);
  },
  resgatar(s, ev, j, a) {
    paga(s, ev, j.id, null, custoResgate(a.casa, s, j.id), 'resgate', a.casa);
    s.casas[a.casa].penhor = false;
    ev.push({ t: 'resgata', j: j.id, casa: a.casa });
  },
  propor(s, ev, j, a) {
    s.troca = { de: j.id, para: a.para, dou: lado(a.dou), quero: lado(a.quero) };
    s.volta = s.fase; s.fase = 'troca'; s.propostas++;
    ev.push({ t: 'proposta', ...copia(s.troca) });
  },
  aceitar(s, ev) {
    const t = s.troca, a = jog(s, t.de), b = jog(s, t.para);
    a.dinheiro += t.quero.dinheiro - t.dou.dinheiro; b.dinheiro += t.dou.dinheiro - t.quero.dinheiro;
    a.passes += t.quero.passes - t.dou.passes; b.passes += t.dou.passes - t.quero.passes;
    t.dou.casas.forEach(i => { s.casas[i].dono = b.id; });
    t.quero.casas.forEach(i => { s.casas[i].dono = a.id; });
    lembra(s, t, true);
    ev.push({ t: 'troca', ...copia(t) });
    s.troca = null; s.fase = s.volta; s.volta = null;
  },
  negar(s, ev) {
    const t = s.troca;
    lembra(s, t, false);
    ev.push({ t: 'troca_nao', de: t.de, para: t.para });
    s.troca = null; s.fase = s.volta; s.volta = null;
  },
  pagar_saida(s, ev, j) {
    paga(s, ev, j.id, null, custoSaida(s, j.id), 'saida');
    j.preso = 0;
    ev.push({ t: 'solto', j: j.id, como: 'pagou' });
  },
  usar_passe(s, ev, j) { j.passes--; j.preso = 0; ev.push({ t: 'solto', j: j.id, como: 'passe' }); },
  festa(s, ev, j, a) { s.festa = a.bairro; ev.push({ t: 'festa', j: j.id, bairro: a.bairro }); segue(s, ev); },
  voar(s, ev, j, a) {
    const de = j.pos;
    paga(s, ev, j.id, null, custoVoo(s, j.id), 'voo');
    j.pos = a.casa;
    ev.push({ t: 'voa', j: j.id, de, ate: a.casa });
    if (a.casa === 0) repasse(s, ev, j, true); else if (a.casa < de) repasse(s, ev, j, false);
    parou(s, ev, j);
    segue(s, ev);
  },
  ficar(s, ev) { segue(s, ev); },
  quitar(s, ev) { const d = s.divida; s.divida = null; paga(s, ev, d.de, d.para, d.valor, d.motivo, d.casa); segue(s, ev); },
  falir(s, ev, j) { const d = s.divida; s.divida = null; quebra(s, ev, j, d.para, d.valor); segue(s, ev); },
};

export function aplica(estado, acao) {
  try {
    const erro = confere(estado, acao);
    if (erro) return { ok: false, erro };
    const s = copia(estado), eventos = [];
    FAZ[acao.t](s, eventos, jog(s, acao.j), acao);
    return { ok: true, estado: s, eventos };
  } catch (e) {
    return { ok: false, erro: 'Essa jogada não pôde ser feita.', detalhe: String((e && e.stack) || e) }; // detalhe só aparece se houver defeito no motor
  }
}

// ---------- quem age e o que pode ----------
export function quemAge(s) {
  if (s.fase === 'fim') return [];
  if (s.fase === 'leilao') return [s.leilao.agora];
  if (s.fase === 'divida') return [s.divida.de];
  if (s.fase === 'troca') return [s.troca.para];
  return [s.vez];
}
export function opcoes(s, id) {
  const r = { acoes: [], construir: [], vender: [], penhorar: [], resgatar: [], podeTrocar: false };
  if (!quemAge(s).includes(id)) return r;
  const j = jog(s, id), tenta = a => { a.j = id; if (!CONFERE[a.t](s, j, a)) r.acoes.push(a); };
  for (const t of ['sortear', 'rolar', 'pagar_saida', 'usar_passe', 'comprar', 'recusar', 'aceitar', 'negar', 'quitar', 'falir']) tenta({ t });
  if (s.fase === 'leilao') {
    const m = lanceMin(s.leilao);
    for (const mais of [0, 40, 90]) tenta({ t: 'lance', valor: m + mais });
    tenta({ t: 'passar' });
  }
  if (s.fase === 'festa') BAIRROS.forEach(b => tenta({ t: 'festa', bairro: b.id }));
  if (s.fase === 'voo') { CASAS.forEach((_, casa) => tenta({ t: 'voar', casa })); tenta({ t: 'ficar' }); }
  if (['rolar', 'livre', 'compra', 'divida'].includes(s.fase)) {
    s.casas.forEach((e, casa) => {
      if (e.dono !== id) return;
      for (const t of ['construir', 'vender', 'penhorar', 'resgatar']) if (!CONFERE[t](s, j, { casa })) { r[t].push(casa); r.acoes.push({ t, j: id, casa }); }
    });
  }
  tenta({ t: 'encerrar' });
  r.podeTrocar = ADM.includes(s.fase) && s.propostas < REGRAS.propostasPorTurno;
  return r;
}
