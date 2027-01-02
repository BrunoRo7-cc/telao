// O que dá motivo para voltar: semana com eventos, encomendas, nível da loja, conquistas, filiais, decoração, trocas entre amigos, o relatório e o primeiro dia guiado. Mesma regra do motor.js: sem tela e sem relógio próprio.
import { CARTAS, CARTA, COLECOES, MELHORIAS, EQUIPE, FOILS, NIVEIS, partes, versao, evento, INSCRICAO, NIVEL_MAX, xpDoNivel, premioNivel, TITULOS, FILIAIS, FILIAL_MAX, QUEM_PEDE, ENCOMENDAS_MAX, DECOR, POSTERES, PRECO_POSTER, PRODUTO } from './dados.js';
import { mb, mistura, valor, conta, melhor, guarda, gasta, fama, lim, salas, balcoes, prats, lugarSlot, PLANTA, CAPAC, ehExtra, baseCaixa } from './motor.js';
import { nivel, pagaEquipe, batePonto } from './equipe.js';
const dado = (...v) => { let s = mistura(...v); return () => { const [x, n] = mb(s); s = n; return x; }; }; // sorteio à parte, para não mexer na sorte da loja
const erro = e => ({ ok: false, erro: e });

// ---- contas da vida inteira da loja: o que já fechou (tot) mais o dia de hoje
export const SOMA = ['vendas', 'clientes', 'pegos', 'encomendas', 'trocas', 'partidas'];
export const totais = ds => Object.fromEntries(SOMA.map(k => [k, ds.reduce((n, d) => n + (d?.[k] > 0 ? d[k] : 0), 0)]));
export const total = (l, k) => (l.tot?.[k] | 0) + (l.hoje[k] | 0);
export const fechaConta = l => { const t = l.tot ||= totais([]); for (const k of SOMA) t[k] += l.hoje[k] | 0; };
// dinheiro que entra sem ser venda
export const ganha = (l, v) => { l.din += v; l.hoje.outros = (l.hoje.outros | 0) + v; };
/* as contas de um dia. compras: mercadoria e cartas; invest: melhorias, equipe, filiais e decoração, que não contam no lucro porque ficam na loja */
export const contaDia = d => { const invest = d.invest | 0, entra = (d.vendas | 0) + (d.outros | 0) + (d.filiais | 0), compras = Math.max(0, (d.gasto | 0) - invest); return { entra, compras, invest, sal: d.sal | 0, lucro: entra - compras - (d.sal | 0) }; };
// os últimos dias, do mais antigo ao mais novo, com o número de cada um. fechado = o dia de hoje já entra na conta
export const historico = (l, n = 14) => { const v = [...l.dias, l.hoje].slice(-n); return v.map((d, i) => ({ dia: l.dia - (v.length - 1 - i), ...contaDia(d) })); };

// ---- nível da loja
export const xp = l => Math.floor(total(l, 'vendas') / 10) + total(l, 'clientes') + 10 * total(l, 'encomendas') + 10 * total(l, 'trocas') + 2 * (conta(l.alb, 0) + conta(l.alb, 1));
export const nivelDe = x => { let n = 1; while (n < NIVEL_MAX && x >= xpDoNivel(n + 1)) n++; return n; };
export const titulo = n => TITULOS.filter(t => t[0] <= n).at(-1)[1];
// quanta gente a mais aparece: 1% por nível, e o torneio
export const gente = l => (1 + .01 * ((l.nv || 1) - 1)) * (evento(l.dia) === 'torneio' ? l.mel?.mesa ? 1.25 : 1.1 : 1);

// ---- conquistas
const tem = (l, f) => CARTAS.some(c => [0, 1].some(v => l.alb[c.id]?.[v] && f(partes(melhor(l.alb, c.id, v))))) ? 1 : 0;
const C = (id, nome, texto, alvo, premio, quanto) => ({ id, nome, texto, alvo, premio, quanto });
export const CONQUISTAS = [
  C('venda1', 'Primeiro milhar', 'Venda R$ 1.000.', 1000, 50, l => total(l, 'vendas')), C('venda2', 'Caixa cheio', 'Venda R$ 10.000.', 10000, 200, l => total(l, 'vendas')), C('venda3', 'Império de papel', 'Venda R$ 100.000.', 100000, 1500, l => total(l, 'vendas')),
  C('gente1', 'Boca a boca', 'Atenda 100 clientes.', 100, 50, l => total(l, 'clientes')), C('gente2', 'Casa cheia', 'Atenda 1.000 clientes.', 1000, 300, l => total(l, 'clientes')), C('gente3', 'A cidade inteira', 'Atenda 5.000 clientes.', 5000, 1200, l => total(l, 'clientes')),
  C('abre1', 'Cheiro de carta nova', 'Abra 50 pacotes.', 50, 60, l => l.aberto | 0), C('abre2', 'Dedos rápidos', 'Abra 500 pacotes.', 500, 300, l => l.aberto | 0), C('abre3', 'Montanha de embalagens', 'Abra 2.000 pacotes.', 2000, 1000, l => l.aberto | 0),
  C('alb1', 'Colecionador', 'Tenha 100 criaturas no álbum.', 100, 80, l => conta(l.alb, 0)), C('alb2', 'Meio caminho', 'Tenha metade das criaturas no álbum.', CARTAS.length / 2, 400, l => conta(l.alb, 0)), C('alb3', 'Tem que ter todas', 'Complete o álbum inteiro.', CARTAS.length, 3000, l => conta(l.alb, 0)),
  ...COLECOES.map(k => C('col' + k.id, `${k.nome} completa`, `Complete as criaturas da ${k.nome.toLowerCase()}.`, CARTAS.filter(c => c.col === k.id).length, 800, l => conta(l.alb, 0, k.id))),
  C('sec1', 'O outro lado', 'Tenha 10 mutantes ou fantasias.', 10, 100, l => conta(l.alb, 1)), C('sec2', 'Guardião dos segredos', 'Tenha 150 mutantes ou fantasias.', 150, 900, l => conta(l.alb, 1)),
  C('ghost', 'Viu um fantasma', 'Tenha uma carta Ghost.', 1, 100, l => tem(l, p => p.foil === 2 || p.foil === 3)), C('full', 'Arte completa', 'Tenha uma Full Art.', 1, 150, l => tem(l, p => p.nivel === 4)),
  C('enc1', 'Promessa é dívida', 'Entregue 5 encomendas.', 5, 80, l => total(l, 'encomendas')), C('enc2', 'Pode pedir que tem', 'Entregue 40 encomendas.', 40, 600, l => total(l, 'encomendas')),
  C('pega', 'Olho vivo', 'Pegue 10 espertinhos.', 10, 100, l => total(l, 'pegos')), C('joga', 'Clube de jogo', 'Receba 50 partidas nas suas mesas.', 50, 200, l => total(l, 'partidas')), C('troca', 'Amigo de álbum', 'Troque 5 cartas com amigos da sala.', 5, 150, l => total(l, 'trocas')),
  C('fama', 'Todo mundo conhece', 'Chegue a 100 de fama.', 100, 200, l => Math.round(l.fama)), C('time', 'Time completo', 'Tenha alguém em cada função.', EQUIPE.length, 250, l => EQUIPE.filter(e => nivel(l, e.id)).length),
  C('obra', 'Não falta nada', 'Compre todas as melhorias.', MELHORIAS.length, 800, l => MELHORIAS.filter(m => l.mel?.[m.id]).length), C('filial', 'Rede de lojas', 'Abra as 3 filiais.', FILIAIS.length, 2500, l => FILIAIS.filter(f => l.fil?.[f.id]).length),
];
// l.conq[id]: 1 = alcançada e com prêmio para receber, 2 = recebida
export const paraReceber = l => CONQUISTAS.filter(c => l.conq?.[c.id] === 1);
function confere(l, ev) {
  const q = l.conq ||= {}; for (const c of CONQUISTAS) if (!q[c.id] && c.quanto(l) >= c.alvo) { q[c.id] = 1; ev.push({ t: 'conquista', c: c.id }); }
  const n = nivelDe(xp(l)); while ((l.nv || 1) < n) { l.nv = (l.nv || 1) + 1; const v = premioNivel(l.nv); ganha(l, v); ev.push({ t: 'nivel', n: l.nv, v }); }
}

// ---- encomendas: alguém procura uma criatura, paga bem e espera até um dia certo
export const copias = (l, id, lado = null) => Object.entries(l.tem[id] || {}).reduce((n, [v, q]) => n + (q > 0 && (lado == null || (v & 1) === lado) ? q : 0), 0);
// a cópia mais barata que serve para a encomenda: {v, val}, ou nada
export const serve = (l, e) => Object.entries(l.tem[e.id] || {}).filter(([v, q]) => q > 0 && !(v & 1) && (!e.foil || partes(+v).foil)).map(([v]) => ({ v: +v, val: valor(l.semente, l.dia, e.id, +v) })).sort((a, b) => a.val - b.val)[0];
function novaEncomenda(l, d) {
  const x = d(), rar = x < .45 ? 0 : x < .75 ? 1 : x < .94 ? 2 : 3, usada = new Set(l.enc.map(e => e.id)), v = CARTAS.filter(c => c.rar === rar && !usada.has(c.id)), minhas = v.filter(c => copias(l, c.id, 0)), de = minhas.length && d() < .65 ? minhas : v, c = de[Math.floor(d() * de.length)], foil = d() < .25 ? 1 : 0;
  const vale = valor(l.semente, l.dia, c.id, versao(0, 0, 0, foil ? 4 : 0)), paga = Math.round(Math.max(vale * 2, [14, 22, 45, 120][rar]) * (.9 + .3 * d())) + (foil ? 15 : 0), ocupados = new Set(l.enc.map(e => e.nome)), nomes = QUEM_PEDE.filter(n => !ocupados.has(n));
  return { n: l.encN = (l.encN | 0) + 1, id: c.id, foil, paga, ate: l.dia + 2 + Math.floor(d() * 3), nome: nomes[Math.floor(d() * nomes.length)] };
}
/* o que acontece uma vez por dia, de manhã: encomenda vencida sai, outra pode chegar, e as filiais mandam o dinheiro de ontem. Chamar de novo no mesmo dia não faz nada */
export function amanhece(l) {
  if (l.ama === l.dia) return; const antes = l.ama; l.ama = l.dia; const d = dado(l.semente, l.dia, 7001); l.enc = (l.enc || []).filter(e => e.ate >= l.dia);
  if (l.dia > 1) for (let i = 0; i < 2 && l.enc.length < ENCOMENDAS_MAX; i++) if (!l.enc.length || d() < .5) l.enc.push(novaEncomenda(l, d));
  if (antes) { let v = 0; for (const f of FILIAIS) if (l.fil?.[f.id]) v += Math.round(rendeFilial(f, l.fil[f.id]) * (.6 + .8 * d())); if (v) { l.din += v; l.hoje.filiais = v; } }
}

// ---- filiais
export const rendeFilial = (f, n) => Math.round(f.rende * (1 + .4 * (n - 1))), precoFilial = (f, n) => n ? Math.round(f.preco * .45 * n) : f.preco; // por dia, em média; e quanto custa abrir (n = 0) ou passar do nível n para o seguinte

// ---- decoração
export const decor = (l, k) => DECOR[k].find(d => d.id === l.dec?.[k]) || DECOR[k][0], nQuadros = l => POSTERES[salas(l)];
export const NOME_MAX = 18, limpaNome = s => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, NOME_MAX);

// ---- trocas entre amigos: só cartas repetidas. A carta oferecida sai da loja e espera em l.esc até a resposta
export const cartaValida = c => !!c && typeof c === 'object' && typeof c.id === 'string' && Object.hasOwn(CARTA, c.id) && Number.isInteger(c.v) && c.v >= 0 && c.v < 2 * NIVEIS.length * 2 * FOILS.length;
export const repetida = (l, c) => (l.tem[c.id]?.[c.v] | 0) > 0 && copias(l, c.id, c.v & 1) > 1;
const tiraCopia = (l, c) => { const t = l.tem[c.id]; if (!--t[c.v]) delete t[c.v]; }, devolveCopia = (l, c) => { const t = l.tem[c.id] ||= {}; t[c.v] = (t[c.v] | 0) + 1; };
// as que dá para trocar, da mais cara para a mais barata: [posição, versão, quantas]
export const paraTroca = (l, max = 300) => { const r = []; for (const id in l.tem) if (CARTA[id]) for (const v in l.tem[id]) if (repetida(l, { id, v: +v })) r.push([CARTA[id].i, +v, Math.min(l.tem[id][v], copias(l, id, v & 1) - 1), valor(l.semente, l.dia, id, +v)]); return r.sort((a, b) => b[3] - a[3]).slice(0, max).map(x => x.slice(0, 3)); };
export const leTroca = t => (Array.isArray(t) ? t : []).slice(0, 300).map(x => Array.isArray(x) && CARTAS[x[0]] ? { id: CARTAS[x[0]].id, v: x[1], n: lim(x[2] | 0, 1, 99) } : null).filter(cartaValida);

// ---- as ações. Devolve nada se a ação não é daqui
export function ageVida(l, a, ctx) {
  const ev = [], ok = x => ({ ok: true, ev, ...x }), paga = v => { gasta(l, v); l.hoje.invest = (l.hoje.invest | 0) + v; };
  switch (a.t) {
    case 'entrega': { const e = l.enc?.find(e => e.n === a.n); if (!e) return erro('Essa encomenda já venceu.'); const c = serve(l, e); if (!c) return erro(e.foil ? 'Você não tem essa carta em foil.' : 'Você não tem essa carta.'); tiraCopia(l, { id: e.id, v: c.v }); l.enc = l.enc.filter(x => x !== e); ganha(l, e.paga); l.hoje.encomendas = (l.hoje.encomendas | 0) + 1; fama(l, 1.5); ev.push({ t: 'entregou', v: e.paga, nome: e.nome }); return ok(); }
    case 'recebe': { const v = paraReceber(l).filter(c => !a.c || c.id === a.c); if (!v.length) return erro('Nada para receber.'); let s = 0; for (const c of v) { l.conq[c.id] = 2; s += c.premio; } ganha(l, s); return ok({ v: s }); }
    case 'filial': { const f = FILIAIS.find(f => f.id === a.id); if (!f) return erro('?'); const n = l.fil?.[f.id] | 0; if (n >= FILIAL_MAX) return erro('Já está no nível mais alto.'); if (!n && (l.nv || 1) < f.nivel) return erro(`A loja precisa chegar ao nível ${f.nivel}.`); const v = precoFilial(f, n); if (l.din < v) return erro('Falta dinheiro.'); paga(v); (l.fil ||= {})[f.id] = n + 1; ev.push({ t: 'filial', nome: f.nome, n: n + 1 }); return ok(); }
    case 'decora': { const d = DECOR[a.k]?.find(d => d.id === a.id); if (!d) return erro('?'); if (d.preco && !l.temDec?.[d.id]) { if (l.din < d.preco) return erro('Falta dinheiro.'); paga(d.preco); (l.temDec ||= {})[d.id] = 1; } (l.dec ||= {})[a.k] = d.id; return ok(); }
    case 'nomeia': { (l.dec ||= {}).nome = limpaNome(a.v); return ok(); }
    case 'quadro': { if (!(a.i >= 0 && a.i < nQuadros(l))) return erro('?'); if (!a.id) { if (l.dec?.quadros) delete l.dec.quadros[a.i]; return ok(); } if (!cartaValida(a) || !l.alb[a.id]?.[a.v & 1]) return erro('Essa carta não está no seu álbum.'); if (l.din < PRECO_POSTER) return erro('Falta dinheiro.'); paga(PRECO_POSTER); ((l.dec ||= {}).quadros ||= {})[a.i] = { id: a.id, v: a.v }; return ok(); }
    case 'pulaGuia': l.guia = 0; return ok();
    // trocar com um amigo: poe = ofereço esta; volta = não deu; fecha = ele aceitou; aceita = aceitei a dele
    case 'trocaPoe': { if (l.esc) return erro('Você já tem uma proposta esperando resposta.'); if (!cartaValida(a.dou) || !repetida(l, a.dou)) return erro('Você só pode oferecer carta repetida.'); tiraCopia(l, a.dou); l.esc = { id: a.dou.id, v: a.dou.v }; return ok(); }
    case 'trocaVolta': { if (l.esc) { devolveCopia(l, l.esc); l.esc = null; } return ok(); }
    case 'trocaFecha': { if (!l.esc || !cartaValida(a.recebe)) return erro('A troca já acabou.'); l.esc = null; l.hoje.trocas = (l.hoje.trocas | 0) + 1; return ok(guarda(l, a.recebe.id, a.recebe.v)); }
    case 'trocaAceita': { if (!cartaValida(a.dou) || !cartaValida(a.recebe)) return erro('Essa carta não existe neste jogo.'); if (!repetida(l, a.dou)) return erro('Você não tem mais essa carta repetida.'); tiraCopia(l, a.dou); l.hoje.trocas = (l.hoje.trocas | 0) + 1; return ok(guarda(l, a.recebe.id, a.recebe.v)); }
  }
}
// o que corre junto com a loja
export function vida(l, dt, ctx, ev) { amanhece(l); if (ctx.fase === 'noite') pagaEquipe(l, ev); avancaGuia(l, ctx, ev); if ((l.tv = (l.tv || 0) + dt) < 2) return; l.tv = 0; if (ctx.fase === 'aberta') batePonto(l); confere(l, ev); }
// loja guardada que ainda não conhecia nada disto: o nível sai do que ela já fez, sem prêmio atrasado, e o primeiro dia guiado não aparece
export function reabreVida(r, s) {
  const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}; r.guia = s.guia | 0; r.tot = s.tot ? { ...totais([]), ...totais([s.tot]) } : totais(r.dias || []); r.conq = { ...obj(s.conq) }; r.fil = Object.fromEntries(FILIAIS.filter(f => s.fil?.[f.id] > 0).map(f => [f.id, lim(s.fil[f.id] | 0, 1, FILIAL_MAX)]));
  r.enc = (Array.isArray(s.enc) ? s.enc : []).filter(e => e && Object.hasOwn(CARTA, e.id) && e.paga > 0 && e.ate > 0); r.temDec = { ...obj(s.temDec) }; const d = obj(s.dec); r.dec = { ...d, nome: limpaNome(d.nome), quadros: Object.fromEntries(Object.entries(obj(d.quadros)).filter(([i, c]) => cartaValida(c))) };
  if (cartaValida(s.esc)) devolveCopia(r, s.esc); r.esc = null; r.d0 = s.tot ? s.d0 | 0 : r.dia; if (!(s.nv >= 1)) { r.nv = nivelDe(xp(r)); r.novid = 1; }
}

// ---- o primeiro dia guiado. l.guia = o passo, 0 = não há
const PASSOS = [null,
  { texto: 'Vá à sala de estoque, na porta atrás dos balcões, e pegue uma caixa.', feito: l => !!l.mao, alvo: l => { const c = l.caixas[0]; return c && { x: c.x, y: .5 + baseCaixa(c), z: c.z }; } },
  { texto: 'Leve a caixa até uma prateleira com espaço e reponha.', feito: l => !l.mao, alvo: l => { const p = l.mao?.p, i = l.slots.findIndex(s => s?.p === p && s.q < CAPAC(p)), k = i >= 0 ? i : l.slots.findIndex(s => !s?.q); if (k < 0) return; const s = lugarSlot(k, l); return { x: s.fx * .5 + s.x * .5, y: s.y + .6, z: s.fz * .5 + s.z * .5 }; } },
  { texto: 'Tudo no lugar. Aperte “Abrir a loja”, no alto da tela.', feito: (l, c) => c.fase !== 'manha' },
  { texto: 'Os clientes levam as compras ao balcão. Vá até lá para atender.', feito: (l, c) => !!c.noCaixa || l.hoje.clientes > 0, alvo: () => ({ x: PLANTA.balcoes[0][0], y: 1.5, z: PLANTA.balcoes[0][1] }) },
  { texto: 'Passe cada item, cobre e, se for dinheiro, dê o troco.', feito: l => l.hoje.clientes > 0 },
  { texto: 'O estoque vai acabar. Encomende uma caixa no computador do balcão.', feito: (l, c) => l.hoje.gasto > 0 || c.fase === 'noite', alvo: () => ({ x: PLANTA.balcoes[0][0] + .25, y: 1.9, z: PLANTA.balcoes[0][1] - .9 }) },
  { texto: 'Atenda até a loja fechar. À noite, abra um pacote na mesa verde.', feito: l => l.aberto > 0, alvo: (l, c) => c.fase === 'noite' ? { x: PLANTA.mesa[0], y: 1.2, z: PLANTA.mesa[1] } : null },
];
export const GUIA = PASSOS.length - 1, passoGuia = (l, ctx) => { const p = PASSOS[l.guia | 0]; return p ? { n: l.guia, de: GUIA, texto: p.texto, alvo: p.alvo?.(l, ctx) || null } : null; };
export function avancaGuia(l, ctx, ev = []) { const p = PASSOS[l.guia | 0]; if (!p) return; if (l.dia > 1 && ctx.fase !== 'manha') { l.guia = 0; return; } if (!p.feito(l, ctx)) return; if (l.guia < GUIA) { l.guia++; return; } l.guia = 0; ganha(l, 30); ev.push({ t: 'guiaFim', v: 30 }); }
