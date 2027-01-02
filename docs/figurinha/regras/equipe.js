// A concorrência e quem trabalha na loja: preços das outras lojas, gerente, almoxarife, especialistas em cartas, segurança e a venda extra no caixa. Mesma regra do motor.js: sem tela e sem relógio próprio.
import { PRODUTOS, PRODUTO, EQUIPE, RIVAIS, PACOTES, NA_MODA, PRECO_MAX, ACESSORIOS } from './dados.js';
import { PLANTA, lote, estantes, naEstante, separados, vemParaMim, ARMARIO, caixasNaLoja, CAPAC, ESPACOS, embaixo, modaPac, valor, estoque, nosLados, age, R, mb, mistura, lim, vai, vira, caminha, mesasTroca, planta, vitrines, pontaVit, POR_VIT, repetidas, balcoes, reps, destino, noEstoque, noPorao, tiraCaixa, precoCaixa, semPacote, ehAcessorio } from './motor.js';

// ---- níveis: 0 = não trabalha aqui. A equipe vem com as melhorias da loja; até a 1.68.0 ela era contratada à parte, e esse nível, em l.mel, continua valendo. l.fora = quem está de folga, sem trabalhar e sem receber
const VEM = Object.fromEntries(EQUIPE.map(e => [e.id, e.vem]));
export const nivelCheio = (l, id) => { const m = l.mel; if (!m) return 0; let n = 0; for (const x of VEM[id]) if (m[x]) n++; return Math.max(n, m[id] | 0); };
export const nivel = (l, id) => l.fora?.[id] ? 0 : nivelCheio(l, id);

// ---- salários: saem do caixa quando a loja fecha. O que o caixa não paga vira dívida, descontada das próximas vendas
export const pessoas = (l, id, n = nivel(l, id)) => !n ? 0 : id === 'comprador' ? ESPECIALISTAS[n] : id === 'vendedor' ? 1 + l.mais.length : id === 'ajudante' && n > 2 ? 2 : 1;
export const diaria = (l, id, n = nivel(l, id)) => n ? EQUIPE.find(e => e.id === id).niveis[n - 1].diaria * pessoas(l, id, n) : 0;
// quem trabalhou com a loja aberta recebe o dia, mesmo que saia de folga antes de fechar
export const batePonto = l => { const t = l.hoje.tr ||= {}; for (const { id } of EQUIPE) { const v = diaria(l, id); if (v > (t[id] | 0)) t[id] = v; } };
export const folha = l => EQUIPE.reduce((n, { id }) => n + Math.max(diaria(l, id), l.hoje.tr?.[id] | 0), 0);
export const folhaFalta = l => l.pago === l.dia ? 0 : folha(l);
export function pagaEquipe(l, ev = []) { const v = folhaFalta(l); if (l.pago === l.dia) return; l.pago = l.dia; if (!v) return; const ja = lim(Math.floor(l.din), 0, v); l.din -= ja; l.hoje.sal = (l.hoje.sal | 0) + ja; if (ja < v) { l.deve = (l.deve | 0) + v - ja; l.hoje.salDeve = v - ja; } ev.push({ t: 'salarios', v, falta: v - ja }); }
/* o que uma melhoria traz de equipe: [{e, n, mais}], n = o nível a que se chega e mais = quanto a folha do dia sobe */
export function traz(l, id) { const d = { ...l, fora: {}, mel: { ...l.mel, [id]: 1 }, mais: id.startsWith('balcao') ? [...l.mais, 0] : l.mais }, a = { ...l, fora: {} }; return EQUIPE.map(e => ({ e, n: nivel(d, e.id), antes: nivel(a, e.id), mais: diaria(d, e.id) - diaria(a, e.id) })).filter(x => x.n > x.antes || x.mais > 0); }

// ---- as outras lojas
/* O jeito de cada loja do computador: umas vivem de barganha, outras cobram caro. O preço muda todo dia e sobe no que está na moda. */
const JEITO = [.93, 1.02, 1.1, .97, 1.05], memo = new Map();
export function precosRival(semente, n, dia) {
  const k = semente + ':' + n + ':' + dia; let r = memo.get(k); if (r) return r; const m = modaPac(semente, dia);
  r = Object.fromEntries(PRODUTOS.map((p, i) => [p.id, Math.max(p.custo + 1, Math.round(p.ref * JEITO[n % JEITO.length] * (.92 + .16 * mb(mistura(semente, dia, n * 101 + i, 313))[0]) * (p.id === m ? 1.12 : 1)))]));
  if (memo.size > 200) memo.clear(); memo.set(k, r); return r;
}
export const nomeRival = n => RIVAIS[n % RIVAIS.length];
// os preços de uma pessoa viajam pela sala como "10,0,12": 0 = sem esse produto na loja
export const mandaPrecos = l => PRODUTOS.map(p => estoque(l, p.id) ? l.precos[p.id] : 0).join();
export const lePrecos = t => { const v = String(t || '').split(','), r = {}; if (v.length !== PRODUTOS.length) return r; /* outra versão do jogo, com outra lista de produtos */ PRODUTOS.forEach((p, i) => { const n = v[i] | 0; if (n >= 1 && n <= 99) r[p.id] = n; }); return r; };
/* conc = [{nome, pr: {produto: preço}}]. A loja que vende esse produto mais barato, ou null */
export function maisBarata(conc, p) { let m = null; for (const c of conc || []) { const v = c.pr[p]; if (v && (!m || v < m.v)) m = { v, nome: c.nome }; } return m; }
// preço bom corre de boca em boca: vender abaixo da média das outras traz até 25% mais gente, e acima afasta até 20%
export function movimento(l, conc) { let s = 0, n = 0; for (const p of new Set([...l.slots.map(s => s?.q ? s.p : null), ...EXTRAS.filter(p => nosLados(l, p) > 0)])) { const v = p && (conc || []).map(c => c.pr[p]).filter(Boolean); if (!v?.length) continue; s += l.precos[p] / (v.reduce((a, b) => a + b, 0) / v.length); n++; } return n ? lim(1 + (1 - s / n), .8, 1.25) : 1; }
// metade da clientela pesquisa antes e aceita pagar até tanto a mais que na loja mais barata; a outra metade nem olha (nesse caso, 99)
export const PESQUISA = .5, FOLGA = .25, tolera = l => R(l) < PESQUISA ? 1 + R(l) * FOLGA : 99;
/* O preço que rende mais: lucro por venda vezes a chance de o cliente levar, com o bolso dele, a moda e a loja mais barata */
export function precoIdeal(l, p, conc, na = modaPac(l.semente, l.dia) === p) {
  const P = PRODUTO[p], alto = P.ref * (na ? NA_MODA : 1), c = maisBarata(conc, p); let m = P.ref, melhor = -1;
  for (let v = P.custo + 1; v <= Math.min(99, P.ref * 3); v++) { const bolso = lim((1.5 - v / alto) / .62, 0, 1), fica = c ? 1 - PESQUISA + PESQUISA * lim((1 + FOLGA - v / c.v) / FOLGA, 0, 1) : 1, g = (v - P.custo) * (bolso * fica) ** 1.2; if (g > melhor + 1e-9) { melhor = g; m = v; } }
  return m;
}

// ---- gerente de preços
/* O preço que ele põe: o que rende mais. O produto em alta fica uns 10% acima do que custaria num dia comum, e nunca passa do que o cliente mais econômico paga sem reclamar: reclamação tira fama (.88 é o menor bolso, em nasce).
   O que sai pouco perde um passo de preço por vez, até no máximo 30% e sempre com lucro */
export const EM_ALTA = 1.1, PASSOS = 3, piso = p => PRODUTO[p].custo + 1, emAlta = (l, p) => modaPac(l.semente, l.dia) === p;
export function precoGerente(l, p, conc) {
  const n = precoIdeal(l, p, conc, false); if (emAlta(l, p)) return lim(Math.max(n + 1, Math.round(n * EM_ALTA)), piso(p), Math.floor(PRODUTO[p].ref * NA_MODA * .88));
  const b = l.baixa?.[p] | 0; return b ? Math.max(piso(p), Math.min(n - b, Math.round(n * (1 - .1 * b)))) : n;
}
// o que o gerente está fazendo com este preço, para mostrar na tela: 'alta', 'baixa' ou nada
export const motivo = (l, p) => !nivel(l, 'gerente') || l.meu?.[p] ? '' : emAlta(l, p) ? 'alta' : l.baixa?.[p] ? 'baixa' : '';
/* l.giro conta o que saiu hoje de cada produto que estava à mostra com a loja aberta. Sai pouco: o estoque dá para 4 dias nesse ritmo, ou dá para 2 e ele vende bem menos por espaço que os outros pacotes. parte = quanto do dia já passou */
export function avaliaGiro(l, parte = 1) {
  const g = l.giro; if (!g) return; const b = l.baixa ||= {}, esp = p => l.slots.filter(s => s?.p === p).length || 1, pac = Object.keys(g).filter(p => PRODUTO[p]?.tipo === 'pacote'), media = pac.length > 1 ? pac.reduce((n, p) => n + g[p] / esp(p), 0) / pac.length : 0;
  for (const p in g) { if (!PRODUTO[p]) continue; const tem = estoque(l, p), dias = tem / Math.max(g[p] / parte, .5), lento = !emAlta(l, p) && tem >= CAPAC(p) / 2 && (dias >= 4 || dias >= 2 && PRODUTO[p].tipo === 'pacote' && g[p] / esp(p) < media * .6); b[p] = lim((b[p] | 0) + (lento ? 1 : -1), 0, PASSOS); }
}
export const CARTA_ACIMA = 1.08; // a vitrine fica um pouco acima do valor, porque o cliente pechincha
function gerencia(l, dt, ctx, ev) {
  const n = nivel(l, 'gerente'); if (!n) return; const g = l.ger ||= { k: '', t: 0 }; g.t += dt;
  if (ctx.fase === 'aberta' && ctx.resta > 120) { l.giro ||= {}; for (const s of l.slots) if (s?.q) l.giro[s.p] ??= 0; for (const p of EXTRAS) if (nosLados(l, p)) l.giro[p] ??= 0; } if (n > 2 && ctx.fase === 'aberta' && ctx.resta < 120 && ctx.resta > 60 && g.meio !== l.dia) { g.meio = l.dia; avaliaGiro(l, .6); g.k = ''; } // no último nível ele já reage no meio do dia
  const dia = l.dia + ':' + n, k = dia + (n > 2 ? '|' + (ctx.conc || []).map(c => Object.values(c.pr).join()).join('/') : ''); if (ctx.fase !== 'noite' && (g.k !== k || n > 2 && g.t > 15)) {
    const novo = g.dia !== dia; g.k = k; g.dia = dia; g.t = 0; let q = 0;
    for (const p of PRODUTOS) { if (l.meu?.[p.id]) continue; let v = precoGerente(l, p.id, ctx.conc); if (n > 2 && ctx.fase === 'aberta' && l.slots.some(s => s?.p === p.id) && estoque(l, p.id) <= 3 && !l.chegando.some(c => c.p === p.id)) v++; /* está acabando: não precisa correr */ if (v !== l.precos[p.id]) { l.precos[p.id] = v; q++; } }
    if (n > 1) for (const c of l.vit) if (c && !c.meu) { const v = lim(Math.round(valor(l.semente, l.dia, c.id, c.v) * CARTA_ACIMA), 1, PRECO_MAX); if (v !== c.preco) { c.preco = v; q++; } }
    if (q && novo) ev.push({ t: 'precos', n: q });
  }
  // no último nível ele responde a pechincha que ficou sem resposta
  if (n > 2) for (const c of l.cli) if (c.oferta && !c.oferta.eu && c.oferta.t < 16) { const o = c.oferta, v = l.vit[o.i]; ev.push(...age(l, { t: 'responde', id: c.id, r: !v || o.v >= valor(l.semente, l.dia, v.id, v.v) * .92 ? 'sim' : 'meio' }, ctx).ev || []); }
}

// ---- o estoque: o almoxarife e o gerente pedem as caixas
/* Quantas caixas cada produto merece à mostra: os 6 espaços de cada prateleira dele, e meia prateleira para os acessórios, que saem devagar. Capinha e fichário: uma caixa por balcão; protetor, quando a loja já tem a vitrine grande.
   Acessórios: os que já estão à mostra e mais um tipo por prateleira a partir da quarta */
export const acessoriosNo = l => { const posto = p => l.slots.some(s => s?.p === p), n = Math.max(ACESSORIOS.filter(p => posto(p.id)).length, l.ord?.semAces ? 0 : Math.floor(l.slots.length / ESPACOS) - PACOTES.length); return ORDEM_ACES.filter(posto).concat(ORDEM_ACES.filter(p => !posto(p))).slice(0, n); };
const ORDEM_ACES = ['caixinha', 'dados', 'poster', 'tapete', 'moldura'];
export function plano(l) {
  const B = balcoes(l).length, a = { capinha: B, fichario: B, ...((l.mel?.vitrine || nosLados(l, 'protetor')) && { protetor: B }) };
  for (const ps of prateleirasDe(l)) for (const p of ps) a[p] = (a[p] | 0) + (ehAcessorio(p) ? 3 : ESPACOS) / ps.length; return a;
}
export const RESERVA = 100, VERBA = 200, POUCO = 3, // com menos de 3 caixas de um pacote, o estoque vem antes das cartas
  reserva = l => l.ord?.reserva ?? RESERVA;
/* O que se compraria agora: {p}, ou {nao: motivo}, que aparece na aba Equipe. so = só o urgente (o que acabou e o que está na moda): é o que o gerente pede quando não há almoxarife.
   Além dos espaços à mostra, o almoxarife deixa caixas de sobra na sala: uma de cada pacote, duas do que está na moda. Com comprador de cartas, sobra sempre um dinheiro para ele, a não ser que o produto esteja acabando */
export const SOBRA_MAX = 8, sobras = l => l.ord?.sobra || 1; // caixas de sobra de cada pacote, à escolha da pessoa; o que está na moda tem uma a mais
export const caixasChao = l => Math.round(lote(l) * .7), caixasFalta = l => Math.round(lote(l) * .9);
export function queCompra(l, ctx, so = !nivel(l, 'almoxarife')) {
  if (l.ord?.semCompra) return { nao: 'desligado' }; if (ctx.fase === 'noite' || ctx.fase === 'aberta' && ctx.resta < 45) return { nao: 'hora' }; const cheio = caixasNaLoja(l); if (cheio >= caixasFalta(l)) return { nao: 'chao', n: cheio };
  const a = plano(l), na = modaPac(l.semente, l.dia); const sal = folhaFalta(l); /* o salário de hoje fica guardado */ let m = null, n = 0, caro = 0, chao = 0; if (semPacote(l) && (l.din < precoCaixa(l, na) || l.ord?.reserva == null && l.din >= precoCaixa(l, na))) return { p: na }; /* prateleira vazia não traz dinheiro: a primeira caixa vem antes da reserva, ou fiado */
  for (const p in a) { const aces = ehAcessorio(p); if (aces && l.ord?.semAces) continue; const c = CAPAC(p), tem = (estoque(l, p) + l.chegando.filter(x => x.p === p).length * c) / c, sobra = so || PRODUTO[p].tipo !== 'pacote' ? 0 : sobras(l) + (p === na ? 1 : 0), falta = a[p] + sobra - tem; if (falta < (a[p] > 1 ? .9 : .6) || so && p !== na && tem > .25) continue;
    const guarda = reserva(l) + (tem >= 1 ? sal : 0) + (tem >= POUCO && compraSo(l) ? VERBA : 0), custo = precoCaixa(l, p); if (aces && l.din - custo < guarda + VERBA * 2) continue; /* os pacotes vêm antes */ if (l.din - custo < guarda) { caro = Math.min(caro || 1e9, guarda + custo); continue; } if (cheio >= caixasChao(l) && tem) { chao = 1; continue; } const v = (falta / a[p] + (p === na ? 1 : 0) + (tem ? 0 : .3)) * (aces ? .4 : 1); if (v > n) { n = v; m = p; } }
  return m ? { p: m } : chao ? { nao: 'chao', n: cheio } : caro ? { nao: 'dinheiro', v: caro } : { nao: 'cheia' };
}
// tudo o que falta agora, para o botão do computador: {itens: {produto: caixas}, n, custo}. Usa a mesma conta, sem olhar a reserva
export function oQueFalta(l) { const a = plano(l), itens = {}; let n = 0, custo = 0, cabe = lote(l) - caixasNaLoja(l), sobra = p => PRODUTO[p].tipo === 'pacote' ? l.ord?.sobra | 0 : 0; for (const p of PRODUTOS.map(p => p.id)) { if (ehAcessorio(p) && l.ord?.semAces) continue; const c = CAPAC(p), f = Math.min(cabe, 9, Math.max(0, Math.round((a[p] | 0) + sobra(p) - estoque(l, p) / c - l.chegando.filter(x => x.p === p).length))); if (f > 0) { itens[p] = f; n += f; cabe -= f; custo += f * precoCaixa(l, p); } } return { itens, n, custo }; }
// o pacote que tem menos caixas no seu armário, se estiver abaixo do que você pediu para manter
export function faltaNoArmario(l) { const alvo = l.ord?.meus | 0; let m = null, n = alvo; if (separados(l) + (vemParaMim(l) + 1) * 12 <= ARMARIO) for (const p of PACOTES) { const t = (l.meus?.[p.id] | 0) / CAPAC(p.id) + vemParaMim(l, p.id); if (t <= alvo - 1 + 1e-9 && t < n) { n = t; m = p.id; } } return m; }
// o gerente pede o que está na moda, e o almoxarife, o resto; os dois juntos pedem no dobro do ritmo
function compra(l, dt, ctx, ev) {
  const A = nivel(l, 'almoxarife'), G = nivel(l, 'gerente'); if (!A && !G) return; l.tc = (l.tc ?? 1) - dt; if (l.tc > 0) return; l.tc = A && G ? 1 : 2;
  const q = queCompra(l, ctx), { p } = q; if (p && age(l, { t: 'pede', p, so: 1 }, ctx).ok) ev.push({ t: 'comprou', p, quem: !A || G && emAlta(l, p) ? 'gerente' : 'almoxarife' });
  // com a loja abastecida, o almoxarife completa o seu armário
  else if (A && (q.nao === 'cheia' || q.nao === 'chao')) { const m = faltaNoArmario(l); if (m && l.din - precoCaixa(l, m) >= Math.max(reserva(l) + folhaFalta(l) + VERBA, compraSo(l) ? minimoCartas(l) : 0)) age(l, { t: 'pede', p: m, meu: 1, so: 1 }, ctx); }
}
/* Cada produto tem a sua prateleira: primeiro os pacotes, depois os acessórios, sempre na mesma ordem. Sobrando prateleira, ela vai para o pacote da moda e depois para os de maior estoque; faltando, os últimos dividem a última. Devolve, para cada prateleira, os produtos dela */
export function prateleirasDe(l) {
  const S = Math.floor(l.slots.length / ESPACOS), ac = new Set(acessoriosNo(l)), na = modaPac(l.semente, l.dia), pac = PACOTES.map(p => p.id); for (const p of ORDEM_ACES) if (tenho(l, p)) ac.add(p);
  const ps = [...pac, ...ORDEM_ACES.filter(p => ac.has(p))], r = Array.from({ length: S }, () => []); ps.forEach((p, i) => r[Math.min(i, S - 1)].push(p));
  if (ps.length < S) { const q = pac.sort((a, b) => (b === na) - (a === na) || estoque(l, b) - estoque(l, a)); for (let i = ps.length, k = 0; i < S; i++, k++) r[i].push(q[k % q.length]); } return r;
}
const tenho = (l, p) => l.slots.some(s => s?.q && s.p === p) || l.caixas.some(c => c.p === p) || l.chegando.some(c => c.p === p) || reps(l).some(a => a.cx?.p === p) || l.mao?.p === p;
/* O plano das prateleiras: que produto vai em cada espaço. É refeito a cada dia, a cada prateleira nova e quando entra ou acaba um tipo de produto. Uma prateleira dividida reparte as colunas. null = a pessoa pediu para não mexerem nas prateleiras, ou não há repositor */
const planos = new WeakMap();
export function planograma(l) {
  if (!nivel(l, 'ajudante') || l.ord?.semArruma) return null; const k = l.dia + ':' + l.slots.length + ':' + (l.ord?.semAces | 0) + ':' + ORDEM_ACES.map(p => +tenho(l, p)).join(''), m = planos.get(l); if (m?.k === k) return m.v;
  const v = prateleirasDe(l).flatMap(ps => { const r = Array(ESPACOS); [0, 2, 4, 1, 3, 5].forEach((i, n) => { r[i] = ps[Math.floor(n * ps.length / ESPACOS)]; }); return r; }); planos.set(l, { k, v }); return v;
}
// há um cliente indo para este espaço, ou olhando para ele: agora não é hora de mexer
const olhado = (l, i) => l.cli.some(c => c.plano?.s === i && c.est === 'olha' || c.planos.some(p => p.s === i));
// um produto espera na sala e o espaço reservado para ele está com outro, que também não tem para onde ir: devolve o espaço a esvaziar, ou -1
export function abreEspaco(l) { const P = planograma(l); if (!P || l.caixas.filter(c => c.tirada).length > 5) return -1; const espera = new Set(l.caixas.filter(c => !c.tirada).map(c => c.p)), cabe = new Set(l.slots.flatMap((s, i) => s?.q ? [] : [P[i]])); return l.slots.findIndex((s, i) => s?.q && s.p !== P[i] && espera.has(P[i]) && !cabe.has(P[i]) && !olhado(l, i)); }
// um produto fora do lugar: [de onde tirar, para onde levar], ou null
export function arruma(l) { const P = planograma(l); if (!P) return null; for (let i = 0; i < l.slots.length; i++) { const s = l.slots[i]; if (!s?.q || s.p === P[i] || olhado(l, i)) continue; const j = destino(l, P, s.p, j => !olhado(l, j) && (l.slots[j]?.q || embaixo(i) || !embaixo(j))); if (j >= 0) return [i, j]; } return null; }
/* O almoxarife anda entre as estantes, confere as caixas e junta duas abertas do mesmo produto numa só */
function almoxarife(l, dt) {
  const n = nivel(l, 'almoxarife'); if (!n) return; const [x, z] = PLANTA.almoxarife, g = l.alm ||= { x, z, dir: Math.PI, vel: 1.7, anda: 0, t: 0, r: 0 }; caminha(g, dt);
  const livre = c => noEstoque(c) && !noPorao(c) && !reps(l).some(a => a.quer === c.id), v = l.caixas.filter(c => livre(c) && c.q < CAPAC(c.p)); let a = null, b = null; for (const c of v) if (!b) for (const o of v) if (o !== c && o.p === c.p && o.q + c.q <= CAPAC(c.p)) { a = c; b = o; break; }
  if (b) { if (!vai(g, b.x, naEstante(b.z), l)) { g.t = 0; return; } vira(g, b.x, b.z, dt); if ((g.t += dt) < 1) return; g.t = 0; a.q += b.q; if (!b.tirada) delete a.tirada; tiraCaixa(l, l.caixas.indexOf(b)); return; }
  const posto = g.r % 3 === 2, Es = estantes(l), [ex, ez, q] = Es[g.r % Es.length], X = posto ? x : ex + (g.r * 5 % q) * PLANTA.estoque.passo, Z = posto ? z : naEstante(ez); if (!vai(g, X, Z, l)) { g.t = 0; return; } vira(g, X, posto ? z - 1 : ez, dt); if ((g.t += dt) > (posto ? 9 : 3.5)) { g.t = 0; g.r++; }
}

// ---- especialistas em cartas: compram nas mesas de troca, vendem nas vitrines e cuidam do álbum
/* Comprar: carta que falta no álbum ou carta cara, pelo preço pedido; repetida, com pechincha, e se o cliente não baixar ele compra assim mesmo, porque o pedido nunca passa do valor do dia. Faltando dinheiro, dá uma entrada e parcela o resto.
   Vender: responde a pechincha de quem olha a vitrine e sempre fecha. Álbum: a melhor de cada carta fica guardada, e as repetidas vão para as vitrines, as mais caras primeiro */
export const ESPECIALISTAS = [0, 1, 2, 3], especialistas = l => compraSo(l) ? ESPECIALISTAS[nivel(l, 'comprador')] : 0;
export const CARA = 40, RES_CARTAS = 50, resCartas = l => l.ord?.resCartas ?? RES_CARTAS;
const faltaNoAlbum = (l, v) => ((v.ver >> 1) + 1) > (l.alb[v.id]?.[v.ver & 1] | 0), BARGANHA = [0, .5, .75, .75], MENOS = [1, .85, .75, .75], DEMORA = [0, .9, .7, .7];
// um pacote que acabou de vez precisa de uma caixa: esse dinheiro é do estoque, e carta nenhuma gasta
const QUASE = 40, doEstoque = l => PACOTES.reduce((n, p) => n + (estoque(l, p.id) < QUASE && !l.chegando.some(c => c.p === p.id) ? precoCaixa(l, p.id) : 0), 0);
export const minimoCartas = l => resCartas(l) + doEstoque(l) + folhaFalta(l);
/* por que eles deixariam esta carta para a pessoa: '' = compram; 'caixa' = falta dinheiro. O que passa do caixa vira parcela, paga com parte das próximas vendas, até este limite */
export const PARCELA_MAX = 2000, travaCompra = (l, v) => { const falta = v.v - Math.max(0, l.din - minimoCartas(l)); return falta > 0 && (l.ord?.semParcela || (l.deve | 0) + falta > PARCELA_MAX) ? 'caixa' : ''; };
export const compraSo = l => nivel(l, 'comprador') > 0 && !l.ord?.semCartas;
const precoVit = (l, q, dia) => Math.max(1, Math.round(valor(l.semente, dia, q.id, q.v) * l.revende / 100)), expoeCopia = (l, q, i, ctx, ev) => ev.push(...age(l, { t: 'expoe', id: q.id, v: q.v, i, preco: precoVit(l, q, ctx.dia ?? l.dia) }, ctx).ev || []);
/* o que fazer na vitrine: um lugar vazio com repetida guardada, ou uma carta barata ocupando o lugar de uma repetida que vale bem mais. Devolve {i, q}, ou null. A carta com preço trancado não sai */
const TROCA_SE = 2.5;
export function arrumaVitrine(l, k = -1) {
  if (l.ord?.semAlbum) return null; const q = repetidas(l, l.dia)[0]; if (!q) return null; const na = i => k < 0 || Math.floor(i / POR_VIT) === k; let i = l.vit.findIndex((v, i) => !v && na(i)); if (i >= 0) return { i, q };
  let m = q.val / TROCA_SE; l.vit.forEach((v, j) => { if (!v || v.meu || !na(j) || l.cli.some(c => c.oferta?.i === j)) return; const w = valor(l.semente, l.dia, v.id, v.v); if (w < m) { m = w; i = j; } }); return i >= 0 ? { i, q } : null;
}
function negocia(l, dt, ctx, ev) {
  const nv = nivel(l, 'comprador'), N = ESPECIALISTAS[nv]; if (!N) return; const ms = mesasTroca(l), P = planta(l), gs = l.comps ||= [], LADO = 1.03, on = compraSo(l);
  // as rondas: os dois lados de cada mesa de troca e a ponta de cada vitrine
  const ronda = [...ms.flatMap(m => [-1, 1].map(s => [P.trocas[m][0] + s * LADO, P.trocas[m][1], ...P.trocas[m]])), ...vitrines(l).map((v, k) => [...pontaVit(l, k), v[0], v[1]])];
  while (gs.length < N) { const k = gs.length, [x, z] = ronda[k * 2 % ronda.length]; gs.push({ x, z, t: 0, dir: Math.PI / 2, anda: 0, r: k * 2, tr: 0 }); }
  const espera = c => c.venda && !c.venda.olha && !travaCompra(l, c.venda) || c.oferta && !c.oferta.eu, pressa = c => c.venda ? c.venda.t / 2 : c.oferta.t, pode = on ? l.cli.filter(espera) : [];
  // de tempos em tempos um deles vê se há o que arrumar nas vitrines
  if (on && (l.cuida = (l.cuida ?? 1) - dt) <= 0) { l.cuida = 3; if (!gs.some(g => g.vit != null)) { const a = arrumaVitrine(l), g = a && gs.slice(0, N).filter(g => !pode.some(c => c.id === g.id)).sort((a, b) => a.r - b.r)[0]; if (g) g.vit = Math.floor(a.i / POR_VIT); } }
  for (const g of gs.slice(0, N)) {
    g.vel = nv > 1 ? 3.6 : 3.2; caminha(g, dt); const outros = gs.filter(o => o !== g), perto = (a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z);
    const c = pode.find(c => c.id === g.id && espera(c)) || pode.filter(c => espera(c) && !outros.some(o => o.id === c.id)).sort((a, b) => pressa(a) - pressa(b) + perto(a, b))[0]; if (c?.id !== g.id) { g.id = c?.id; g.t = 0; }
    const vai1 = (x, z, vx, vz) => { if (!vai(g, x, z, l)) { g.t = 0; return false; } vira(g, vx, vz, dt); return true; }, mesa = lug => { const m = P.trocas[lug >> 1], k = lug >> 1, o = outros.find(o => o.m === k); if (g.m !== k) { g.m = k; g.s = o ? -o.s : g.x > m[0] ? 1 : -1; } return [m[0] + g.s * LADO, m[1]]; };
    if (c?.venda) { if (!vai1(...mesa(c.lug), c.x, c.z) || (g.t += dt) < DEMORA[nv]) continue; g.t = 0; compraCarta(l, c, nv, ctx, ev); g.id = null; continue; }
    if (c) { g.m = null; const k = Math.floor(c.oferta.i / POR_VIT); if (!vai1(...pontaVit(l, k), c.x, c.z) || (g.t += dt) < DEMORA[nv]) continue; g.t = 0; ev.push(...age(l, { t: 'responde', id: c.id, r: 'tenta' }, ctx).ev || []); g.id = null; continue; }
    if (g.vit != null) { g.m = null; const V = vitrines(l)[g.vit]; if (!V || !on) { g.vit = null; continue; } if (!vai1(...pontaVit(l, g.vit), V[0], V[1]) || (g.t += dt) < DEMORA[nv]) continue; g.t = 0; let n = 0; for (let a; n < 4 && (a = arrumaVitrine(l, g.vit)); n++) { if (l.vit[a.i]) age(l, { t: 'retira', i: a.i }, ctx); expoeCopia(l, a.q, a.i, ctx, ev); } if (n < 4) g.vit = null; continue; }
    // ninguém chamando: espera perto de quem está abrindo um pacote, ou faz a ronda
    const a = on && l.cli.filter(x => x.est === 'troca' && !x.venda && x.pac && !x.rota?.length && !outros.some(o => o.olha === x.id)).sort(perto)[0]; g.olha = a?.id; if (a) { vai1(...mesa(a.lug), a.x, a.z); continue; }
    g.m = null; let p = ronda[g.r % ronda.length]; for (let n = 0; n < ronda.length && outros.some(o => !o.id && Math.hypot((o.alvo?.[0] ?? o.x) - p[0], (o.alvo?.[1] ?? o.z) - p[1]) < .6); n++) p = ronda[++g.r % ronda.length];
    if (vai1(...p) && (g.tr += dt) > 5) { g.tr = 0; g.r++; }
  }
}
function compraCarta(l, c, nv, ctx, ev) {
  const v = c.venda, nova = faltaNoAlbum(l, v); let menos = 0; if (!nova && v.val < CARA && !v.contra) { v.contra = 1; if (R(l) < BARGANHA[nv]) { v.v = Math.max(1, Math.round(v.v * MENOS[nv])); menos = 1; } }
  const r = age(l, { t: 'compra', id: c.id, r: 'sim', parcela: 1 }, ctx); if (!r.ok) return; ev.push(...r.ev); const i = l.vit.indexOf(null), q = { id: v.id, v: v.ver }, album = r.ganho > 0; if (!album && i >= 0) expoeCopia(l, q, i, ctx, ev); ev.push({ t: 'compradorFez', ...q, pagou: r.pagou, album, espera: !album && i < 0, menos, resta: r.resta, val: v.val });
}

// ---- segurança e divulgador
export const PEGA = [0, .6, .95], TRAZ = [1, 1.12, 1.22, 1.35];
function vigia(l, dt, ctx, ev) {
  const n = nivel(l, 'seguranca'); if (!n) return; const [x, z] = PLANTA.seguranca, g = l.seg ||= { x, z, dir: Math.PI }; let alvo = null;
  for (const c of l.cli) if (c.est === 'foge' && c.furto.length) { c.visto ??= R(l) < PEGA[n] ? 1 : 0; alvo = c; if (c.visto && Math.hypot(c.x - x, c.z - z) < 1.6) ev.push(...age(l, { t: 'para', id: c.id }, ctx).ev || []); } vira(g, alvo ? alvo.x : x - 1, alvo ? alvo.z : z - 3, dt);
}
export function equipe(l, dt, ctx, ev) { gerencia(l, dt, ctx, ev); compra(l, dt, ctx, ev); vigia(l, dt, ctx, ev); almoxarife(l, dt); negocia(l, dt, ctx, ev); }

// ---- venda extra no caixa: uma oferta por cliente. A mercadoria sai do móvel daquele balcão (B)
export const EXTRAS = PRODUTOS.filter(p => p.tipo === 'extra').map(p => p.id);
export const temExtra = (B, p) => B.lado[p] > 0;
/* Capinha combina com carta avulsa; fichário, com quem leva vários pacotes; protetor, com carta cara da vitrine. jeito = quanto o vendedor convence */
export function chanceExtra(l, c, k, p, jeito = 1) { const carta = c.itens.some(i => i.carta), pcs = c.itens.filter(i => i.p && PRODUTO[i.p].tipo === 'pacote').length, ja = c.itens.some(i => i.p === p); if (l.precos[p] > PRODUTO[p].ref * k.bolso * 1.05) return 0; const cara = Math.max(0, ...c.itens.filter(i => i.carta).map(i => i.preco)); return lim(((p === 'protetor' ? cara ? lim(.25 + cara / 60, 0, .8) : .03 : p === 'capinha' ? .45 + (carta ? .3 : 0) + (pcs > 1 ? .05 : 0) : .25 + (pcs > 1 ? .25 : 0) + (carta ? .1 : 0)) * (ja ? .3 : 1)) * jeito * lim(2 - l.precos[p] / PRODUTO[p].ref, 1, 1.4), 0, .95); }
// o que o vendedor oferece: os dois têm vez, e o que deve render mais com este cliente sai mais. Nada, se nenhum interessa a ele
export function melhorExtra(l, B, k) { const v = EXTRAS.filter(p => temExtra(B, p)).map(p => [chanceExtra(l, B.cx, k, p) * (l.precos[p] - PRODUTO[p].custo), p]).filter(x => x[0] > 0); if (!v.length) return; let x = R(l) * v.reduce((n, y) => n + y[0], 0); return (v.find(y => (x -= y[0]) < 0) || v[0])[1]; }
export const OFERECE = [.6, .6, .85, 1], JEITO_VEND = [1, 1, 1.1, 1.35], RITMO = [1.5, 1.5, 1.15, .85];
