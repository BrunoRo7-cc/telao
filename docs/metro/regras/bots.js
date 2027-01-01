// Jogadores do computador. decide(estado, id) devolve uma ação válida.
// Só usa o que está à vista na mesa: nunca lê `rng` nem `jornal`. As variações do fácil saem de acaso(), que mistura dados públicos.
import { BAIRROS, CASAS, REGRAS, obrasAte } from './dados.js';
import {
  TAMANHO, CASAS_DO_BAIRRO, confere, opcoes, aluguel, aluguelPara, custoObra, custoResgate, custoSaida, custoVoo,
  valorPenhor, valorVenda, valorRepasse, menorLance, chaveTroca, liquidez,
} from './motor.js';

// Ajustes por nível. `rival`: quanto pesa o ganho do outro numa troca; `bonus`: peso da renda futura de um bairro completo;
// `propoe`: propõe troca em 1 de cada N turnos (0 = nunca); `parte`: como reparte o ganho da troca; `corte` e `risco`: tamanho da reserva do difícil.
export const NIVEIS = [
  { reservaCompra: 500, reservaObra: 550, resgate: 900, leilao: 0.5, propoe: 0, rival: 0, bonus: 0 },
  { reservaCompra: 220, reservaObra: 350, resgate: 550, leilao: 0.9, propoe: 3, rival: 0, bonus: 0.25, parte: 0.5 },
  { reservaCompra: 0, reservaObra: 0, resgate: 200, leilao: 1, propoe: 1, rival: 1, bonus: 1, risco: 1, corte: 1 / 12, parte: 0.5 },
];
const CHANCE = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map(x => x / 36);
const VISITA = 1.17 / TAMANHO; // chance de um adversário parar numa casa por rodada, contando as duplas

const jog = (s, id) => s.jogadores.find(j => j.id === id);
const rivais = (s, id) => s.jogadores.filter(j => !j.falido && j.id !== id);
const donos = s => s.casas.map(e => e.dono);
function acaso(s, j, sal) { // 0 a 1, fixo para a mesma situação pública
  let h = 2166136261;
  for (const c of `${s.rodada}|${j.id}|${j.dinheiro}|${j.pos}|${sal}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
const comObra = (s, b) => CASAS_DO_BAIRRO[b].some(i => s.casas[i].nivel > 0);

// ---------- valor das posses ----------
// Quanto vale o conjunto de posses de `id`, em contos, supondo os donos em `dono` e `dinheiro` em caixa.
function posses(s, id, dono, dinheiro, n) {
  let total = 0, est = 0, comp = 0;
  const outros = Math.max(1, rivais(s, id).length);
  const horizonte = s.rodadas ? Math.max(0, Math.min(14, s.rodadas - s.rodada)) : 14;
  for (const b of BAIRROS) {
    const casas = CASAS_DO_BAIRRO[b.id];
    let k = 0, soma = 0;
    for (const i of casas) if (dono[i] === id) { k++; soma += CASAS[i].preco - (s.casas[i].penhor ? valorPenhor(i) : 0); }
    if (!k) continue;
    total += soma * (k === 2 ? 1.15 : 1);
    if (k === 3 && n.bonus) {
      // nível que o caixa sustenta logo (até a torre) e a renda que isso traz no horizonte
      const nivel = [4, 3, 2].find(k => 3 * obrasAte(b.id, k) <= dinheiro * 0.7 + 200) || 1;
      const renda = casas.reduce((t, i) => t + CASAS[i].alugueis[nivel], 0) * VISITA * outros;
      total += n.bonus * renda * horizonte + 60;
    }
  }
  CASAS.forEach((c, i) => {
    if (dono[i] !== id || c.bairro) return;
    if (c.tipo === 'estacao') est++; else comp++;
    total += c.preco - (s.casas[i].penhor ? valorPenhor(i) : 0);
  });
  if (n.bonus) total += [0, 0, 40, 110, 200][est] + (comp === 2 ? 70 : 0);
  return total;
}
// ganho de `id` ao ficar com `casa` (livre)
function ganho(s, id, casa, n) {
  const d = donos(s), dinheiro = jog(s, id).dinheiro, antes = posses(s, id, d, dinheiro, n);
  d[casa] = id;
  return posses(s, id, d, dinheiro - CASAS[casa].preco, n) - antes;
}
function valorNoLeilao(s, id, casa, n) {
  if (!n.bonus) return CASAS[casa].preco * (0.8 + 0.4 * acaso(s, jog(s, id), 'leilao' + casa));
  let v = ganho(s, id, casa, n);
  if (n.rival) { // tomar a casa que fecharia o bairro de alguém também vale
    const perigo = Math.max(0, ...rivais(s, id).filter(r => r.dinheiro >= menorLance(s)).map(r => ganho(s, r.id, casa, n) - CASAS[casa].preco * 1.2));
    v += Math.min(perigo * 0.35, CASAS[casa].preco * 0.8);
  }
  return v;
}

// ---------- risco ----------
// Reserva do difícil: cobre o aluguel que só é superado em 1 de cada 12 próximas jogadas.
function reserva(s, j) {
  const dores = [];
  for (let d = 2; d <= 12; d++) dores.push([aluguelPara(s, (j.pos + d) % TAMANHO, j.id, 7), CHANCE[d]]);
  dores.sort((a, b) => b[0] - a[0]);
  let p = 0;
  for (const [valor, chance] of dores) { p += chance; if (p > NIVEIS[2].corte) return Math.max(60, Math.min(valor * NIVEIS[2].risco, 700)); }
  return 60;
}
const perigoGeral = (s, id) => CASAS.reduce((t, c, i) => t + (c.preco ? aluguelPara(s, i, id, 7) : 0), 0) / TAMANHO; // custo médio de uma parada

// ---------- obras ----------
function melhorObra(s, j, lista, nivel) {
  if (!lista.length) return null;
  if (nivel === 0) return lista[Math.floor(acaso(s, j, 'obra') * lista.length)];
  if (nivel === 1) return lista.reduce((a, b) => (CASAS[b].preco > CASAS[a].preco ? b : a));
  let melhor = null, nota = -1;
  for (const i of lista) {
    const c = CASAS[i], k = s.casas[i].nivel;
    // olha dois níveis à frente, para não desprezar o primeiro degrau
    const ate = Math.min(4, k + 2), base = k ? c.alugueis[k] : c.alugueis[0] * 2;
    const n = k === 4 ? (c.alugueis[5] - base) : (c.alugueis[ate] - base) / (ate - k);
    const gasto = k === 4 ? custoObra(i, s) : (custoObra(i, s) + custoObra(i, s, ate)) / 2; // média dos dois
    const v = n / gasto * (s.festa === c.bairro ? 1.5 : 1);
    if (v > nota) { nota = v; melhor = i; }
  }
  return melhor;
}
// propriedades que o difícil penhora primeiro: soltas, e as que menos rendem por conto levantado
function penhoraveis(s, j, lista) {
  return lista.map(i => {
    const c = CASAS[i], meus = c.bairro ? CASAS_DO_BAIRRO[c.bairro].filter(x => s.casas[x].dono === j.id).length : 1;
    return { i, meus, nota: aluguel(s, i, 7) / valorPenhor(i, s) + (meus === 3 ? 10 : meus === 2 ? 0.1 : 0) };
  }).sort((a, b) => a.nota - b.nota);
}

// ---------- trocas ----------
// Utilidade de uma troca para `id`: ganho próprio menos parte do ganho do outro.
function utilidade(s, id, outro, dono, meu, dele, nivelMeu) {
  const n = NIVEIS[nivelMeu], a = jog(s, id), b = jog(s, outro), d0 = donos(s);
  const eu = posses(s, id, dono, a.dinheiro + meu, n) - posses(s, id, d0, a.dinheiro, n) + meu;
  if (!n.rival) return eu;
  const ele = posses(s, outro, dono, b.dinheiro + dele, n) - posses(s, outro, d0, b.dinheiro, n) + dele;
  const peso = n.rival / Math.max(1, rivais(s, id).length);
  return eu - Math.max(0, ele) * peso;
}
function responde(s, j, nivel) {
  const t = s.troca, dono = donos(s);
  t.dou.casas.forEach(i => { dono[i] = j.id; });
  t.quero.casas.forEach(i => { dono[i] = t.de; });
  const caixa = t.dou.dinheiro - t.quero.dinheiro, passes = (t.dou.passes - t.quero.passes) * REGRAS.saida * 0.7;
  const u = utilidade(s, j.id, t.de, dono, caixa, -caixa, nivel) + passes;
  if (nivel === 2 && caixa < 0 && j.dinheiro + caixa < 80) return false;
  return u >= [15, 10, 25][nivel];
}
function propoe(s, j, nivel) {
  const n = NIVEIS[nivel];
  if (!n.propoe || s.propostas >= 1 || (nivel === 1 && acaso(s, j, 'troca') > 1 / n.propoe)) return null;
  const recente = (prefixo, r) => s.memoria.some(m => m.k.startsWith(prefixo) && m.rodada > s.rodada - r);
  const d0 = donos(s), piso = nivel === 2 ? 100 : 60;
  let melhor = null, nota = nivel === 2 ? 40 : 25;
  for (const b of BAIRROS) {
    if (comObra(s, b.id)) continue;
    const casas = CASAS_DO_BAIRRO[b.id], faltam = casas.filter(i => d0[i] !== j.id);
    if (faltam.length === 0 || faltam.length === 3) continue;
    const o = d0[faltam[0]];
    if (!o || faltam.some(i => d0[i] !== o)) continue;
    const r = jog(s, o);
    if (recente(`${j.id}>${o}|`, r.bot == null ? 3 : 2)) continue; // não insiste com a mesma pessoa
    // o que dar em troca: nada, uma ou duas propriedades soltas que ajudem o outro
    const moeda = CASAS.map((c, i) => i).filter(i => d0[i] === j.id && CASAS[i].bairro !== b.id && !(CASAS[i].bairro && (comObra(s, CASAS[i].bairro) || CASAS_DO_BAIRRO[CASAS[i].bairro].every(x => d0[x] === j.id))));
    const ofertas = [[]];
    for (const i of moeda) ofertas.push([i]);
    if (nivel === 2) for (const c of BAIRROS) { const p = moeda.filter(i => CASAS[i].bairro === c.id); if (p.length === 2) ofertas.push(p); }
    for (const dou of ofertas) {
      if (s.memoria.some(m => m.k === chaveTroca(j.id, o, dou, faltam))) continue;
      const dono = d0.slice();
      dou.forEach(i => { dono[i] = o; }); faltam.forEach(i => { dono[i] = j.id; });
      // dinheiro c que vai de mim para ele: o suficiente para ele topar, com o ganho repartido
      const nivelDele = r.bot == null ? 2 : Math.max(1, r.bot); // com pessoa, supõe o critério mais exigente
      const eu = c => utilidade(s, j.id, o, dono, -c, c, nivel), ele = c => utilidade(s, o, j.id, dono, c, -c, nivelDele);
      const teto = Math.max(0, j.dinheiro - piso), chao = -Math.max(0, r.dinheiro - 100);
      let c = Math.max(chao, Math.min(teto, 0));
      for (let k = 0; k < 6; k++) { // aproxima o ponto em que os dois ganham parecido (o do outro primeiro)
        const falta = (eu(c) * n.parte - ele(c) * (1 - n.parte));
        c = Math.max(chao, Math.min(teto, Math.round((c + falta) / 5) * 5));
      }
      const u = eu(c);
      if (u > nota && ele(c) >= 40) { nota = u; melhor = { t: 'propor', j: j.id, para: o, dou: { dinheiro: Math.max(0, c), casas: dou, passes: 0 }, quero: { dinheiro: Math.max(0, -c), casas: faltam, passes: 0 } }; }
    }
  }
  return melhor;
}

// ---------- administração (antes de encerrar) ----------
function administra(s, j, nivel, op) {
  const n = NIVEIS[nivel], A = (t, casa) => ({ t, j: j.id, casa });
  const guarda = nivel === 2 ? reserva(s, j) : n.reservaObra;
  const obra = melhorObra(s, j, op.construir, nivel);
  if (obra != null && j.dinheiro - custoObra(obra, s) >= guarda && !(nivel === 0 && acaso(s, j, 'quero') < 0.45)) return A('construir', obra);
  if (nivel === 2 && s.fase === 'livre') {
    // penhora o que está solto para levantar o bairro completo até o prédio
    const alvo = s.casas.findIndex((e, i) => e.dono === j.id && CASAS[i].bairro && e.nivel < 3 && CASAS_DO_BAIRRO[CASAS[i].bairro].every(x => s.casas[x].dono === j.id && !s.casas[x].penhor));
    const chove = alvo >= 0 && confere({ ...s, jogadores: s.jogadores.map(x => (x === j ? { ...j, dinheiro: 1e6 } : x)) }, A('construir', op.construir[0] ?? alvo));
    if (alvo >= 0 && !chove) {
      const soltas = penhoraveis(s, j, op.penhorar).filter(p => !s.casas[p.i].nivel && (p.meus < 2 || (p.meus === 2 && CASAS[p.i].preco < 200)));
      const soma = soltas.reduce((t, p) => t + valorPenhor(p.i), 0);
      if (soltas.length && j.dinheiro + soma >= custoObra(alvo, s) + guarda) return A('penhorar', soltas[0].i);
    }
  }
  const trocaBoa = op.podeTrocar && s.fase === 'livre' ? propoe(s, j, nivel) : null;
  if (trocaBoa) return trocaBoa;
  if (op.resgatar.length) {
    const doGrupo = i => (CASAS[i].bairro && CASAS_DO_BAIRRO[CASAS[i].bairro].every(x => s.casas[x].dono === j.id) ? 1 : 0);
    const i = nivel === 0 ? op.resgatar[0] : op.resgatar.slice().sort((a, b) => s.casas[b].nivel - s.casas[a].nivel || doGrupo(b) - doGrupo(a) || CASAS[b].preco - CASAS[a].preco)[0];
    const folga = nivel === 2 ? guarda + (doGrupo(i) ? 40 : n.resgate) : n.resgate - (nivel && doGrupo(i) ? 300 : 0);
    if (j.dinheiro - custoResgate(i, s, j.id) >= folga) return A('resgatar', i);
  }
  return null;
}

// ---------- decisões de cada fase ----------
function compra(s, j, nivel, op) {
  const casa = j.pos, preco = CASAS[casa].preco, n = NIVEIS[nivel], pode = j.dinheiro >= preco;
  if (nivel === 0) return pode && (j.dinheiro - preco >= n.reservaCompra || acaso(s, j, 'compra') < 0.35) ? 'comprar' : 'recusar';
  const extra = ganho(s, j.id, casa, n) - preco;
  if (nivel === 1) return pode && (j.dinheiro - preco >= n.reservaCompra || extra > 150) ? 'comprar' : 'recusar';
  const bloqueio = rivais(s, j.id).some(r => CASAS[casa].bairro && CASAS_DO_BAIRRO[CASAS[casa].bairro].every(i => i === casa || s.casas[i].dono === r.id));
  // se ninguém mais tem caixa para disputar, o leilão sai mais barato que o preço de tabela
  const disputa = Math.max(...rivais(s, j.id).map(r => r.dinheiro)) + REGRAS.lanceMinimo;
  if (disputa < preco * 0.85 && j.dinheiro > disputa + 20 && extra > -preco * 0.1) return 'recusar';
  if (pode) return 'comprar';
  if (extra > 150 || bloqueio) { // vale penhorar algo solto para não perder esta casa
    const soltas = penhoraveis(s, j, op.penhorar).filter(p => p.meus < 2 && !s.casas[p.i].nivel);
    if (j.dinheiro + soltas.reduce((t, p) => t + valorPenhor(p.i), 0) >= preco) return { t: 'penhorar', j: j.id, casa: soltas[0].i };
  }
  return 'recusar';
}
function lance(s, j, nivel) {
  const L = s.leilao, min = menorLance(s), n = NIVEIS[nivel];
  const limite = Math.floor(Math.min(j.dinheiro - (nivel === 2 ? 20 : n.reservaCompra * 0.6), valorNoLeilao(s, j.id, L.casa, n) * n.leilao));
  if (limite < min) return { t: 'passar', j: j.id };
  // o salto encurta o leilão; o difícil quase não salta, para não pagar à toa
  const salto = Math.floor((limite - min) * (nivel === 2 ? 0.1 : 0.35) / 10) * 10;
  return { t: 'lance', j: j.id, valor: min + salto };
}
function divida(s, j, nivel, op) {
  if (j.dinheiro >= s.divida.valor) return { t: 'quitar', j: j.id };
  if (liquidez(s, j.id) < s.divida.valor) return { t: 'falir', j: j.id };
  const A = (t, casa) => ({ t, j: j.id, casa });
  if (nivel === 0 && op.vender.length) return A('vender', op.vender[0]);
  if (op.penhorar.length) {
    const fila = penhoraveis(s, j, op.penhorar), falta = s.divida.valor - j.dinheiro;
    if (nivel < 2) return A('penhorar', op.penhorar.find(i => !s.casas[i].nivel) ?? op.penhorar[0]);
    // a menor que resolve sozinha entre as soltas; senão, a de menor renda
    const resolve = fila.filter(p => p.meus < 3 && valorPenhor(p.i, s) >= falta).sort((a, b) => valorPenhor(a.i, s) - valorPenhor(b.i, s))[0];
    return A('penhorar', (resolve || fila[0]).i);
  }
  // vende a obra que menos rende por conto devolvido
  const perda = i => { const c = CASAS[i], k = s.casas[i].nivel; return (c.alugueis[k] - c.alugueis[k - 1]) / valorVenda(i, k); };
  return A('vender', nivel === 2 ? op.vender.slice().sort((a, b) => perda(a) - perda(b))[0] : op.vender[0]);
}
function festa(s, j, nivel, op) {
  const bairros = op.acoes.filter(a => a.t === 'festa').map(a => a.bairro);
  if (nivel === 0) return bairros[Math.floor(acaso(s, j, 'festa') * bairros.length)];
  const nota = b => CASAS_DO_BAIRRO[b].reduce((t, i) => {
    const v = aluguel({ ...s, festa: null }, i, 7);
    return t + (s.casas[i].dono === j.id ? v : nivel === 2 ? -v : 0);
  }, 0);
  return bairros.reduce((a, b) => (nota(b) > nota(a) ? b : a));
}
function voo(s, j, nivel) {
  const n = NIVEIS[nivel], custo = custoVoo(s, j.id), fica = { t: 'ficar', j: j.id };
  if (nivel === 0) return fica;
  let melhor = fica, nota = nivel === 2 ? 25 : 60;
  const sobra = j.dinheiro - custo;
  CASAS.forEach((c, i) => {
    if (i === j.pos || c.tipo === 'blitz' || c.tipo === 'heliponto') return;
    let v = -custo + (i === 0 ? valorRepasse(s, j.id, true) : i < j.pos ? valorRepasse(s, j.id, false) : 0);
    if (nivel === 1) v = Math.min(v, 0); // o normal não pensa no repasse
    if (c.preco && !s.casas[i].dono) { if (sobra >= c.preco + n.reservaCompra) v += Math.max(0, ganho(s, j.id, i, n) - c.preco) + c.preco * 0.15; }
    else if (c.preco) v -= aluguelPara(s, i, j.id, 7);
    if (v > nota) { nota = v; melhor = { t: 'voar', j: j.id, casa: i }; }
  });
  return melhor;
}
function preso(s, j, nivel) {
  if (!j.preso || nivel === 0) return 'rolar';
  const livres = CASAS.filter((c, i) => c.preco && !s.casas[i].dono).length, custo = custoSaida(s, j.id);
  const sair = nivel === 1 ? livres > 0 && j.dinheiro > 400 : livres >= 4 || perigoGeral(s, j.id) < 25;
  if (!sair) return 'rolar';
  if (j.passes) return 'usar_passe';
  return j.dinheiro >= custo + (custo && nivel === 2 ? 120 : 0) ? 'pagar_saida' : 'rolar';
}

function pensa(s, j, nivel, op) {
  const A = t => ({ t, j: j.id });
  switch (s.fase) {
    case 'ordem': return A('sortear');
    case 'rolar': return administra(s, j, nivel, op) || A(preso(s, j, nivel));
    case 'livre': return administra(s, j, nivel, op) || A('encerrar');
    case 'compra': { const r = compra(s, j, nivel, op); return typeof r === 'string' ? A(r) : r; }
    case 'leilao': return lance(s, j, nivel);
    case 'divida': return divida(s, j, nivel, op);
    case 'festa': return { t: 'festa', j: j.id, bairro: festa(s, j, nivel, op) };
    case 'voo': return voo(s, j, nivel);
    case 'troca': return A(responde(s, j, nivel) ? 'aceitar' : 'negar');
  }
  return null;
}

// Para pessoa ausente (bot null) joga como o normal.
export function decide(s, id) {
  const op = opcoes(s, id), j = jog(s, id);
  if (!op.acoes.length) return null; // não é a vez de `id`
  const a = pensa(s, j, j.bot == null ? 1 : j.bot, op);
  if (a && !confere(s, a)) return a;
  const seguras = ['encerrar', 'passar', 'negar', 'recusar', 'ficar', 'quitar', 'rolar', 'festa'];
  return op.acoes.find(x => seguras.includes(x.t)) || op.acoes.find(x => x.t !== 'falir') || op.acoes[0];
}
