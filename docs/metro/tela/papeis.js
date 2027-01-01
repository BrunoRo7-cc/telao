// Papéis do jogo: escritura, frases do registro, ajuda e gráfico final. Recebem dados e estado, devolvem elementos.
import { h, num, contos, lista } from './util.js';
import { icone, sinalCasa, fachada, roseta } from './icones.js';
import { ponto, CIDADE_ESTACAO } from './pontos-svg.js';

export const NIVEIS = ['Terreno', 'Barraca', 'Loja', 'Pousada', 'Hotel', 'Marco'];
export const ONDE = 'no Rio, em São Paulo e em Curitiba';
export const SIGLA = { rio: 'RIO', sp: 'SP', cwb: 'CWB' };
export const ehBem = c => c.tipo === 'terreno' || c.tipo === 'estacao' || c.tipo === 'companhia';
const NEUTRA = { estacao: '#5B4636', companhia: '#4C6B7A' };

export function ajudantes(dados, regras) {
  const { CASAS, BAIRROS, PEOES, REGRAS } = dados;
  const bairro = id => BAIRROS.find(b => b.id === id);
  const corCasa = i => CASAS[i].tipo === 'terreno' ? bairro(CASAS[i].bairro).cor : NEUTRA[CASAS[i].tipo] || '#2347C5';
  const cidadeDe = i => CASAS[i].bairro ? bairro(CASAS[i].bairro).cidade : CIDADE_ESTACAO[CASAS[i].ponto];
  const adesivo = id => id && h('span.adesivo', { classe: id, title: dados.CIDADES[id] }, SIGLA[id]);
  const jog = (E, id) => E.jogadores.find(p => p.id === id);
  const casasDo = (E, id) => CASAS.map((_, i) => i).filter(i => E.casas[i]?.dono === id);
  const casasBairro = b => CASAS.map((c, i) => c.bairro === b ? i : -1).filter(i => i >= 0);
  const completo = (E, b, id) => casasBairro(b).every(i => E.casas[i].dono === id);
  const aluguel = (E, i, soma) => { try { return regras.aluguel(E, i, soma) || 0; } catch { return 0; } };
  const patrimonio = (E, id) => { try { return regras.patrimonio(E, id) || 0; } catch { return jog(E, id)?.dinheiro || 0; } };
  const nomeNivel = (i, n) => n === 5 ? bairro(CASAS[i].bairro).marco : NIVEIS[n];
  const noticia = id => (dados.NOTICIAS || []).find(n => n.id === id);

  function selo(i, classe = '') {
    return h('span.selo', { estilo: { '--c': corCasa(i) }, classe }, icone(sinalCasa(CASAS[i])));
  }

  // A escritura: o aluguel é uma rua que sobe da esquerda para a direita, e a fachada de hoje fica acesa.
  function escritura(i, E, { carimbo, eu } = {}) {
    const c = CASAS[i], s = E?.casas?.[i] || {}, cor = corCasa(i), dono = s.dono && jog(E, s.dono);
    if (!ehBem(c)) return h('article.escritura.lugar', { estilo: { '--c': cor } },
      h('header.esc-topo', null, selo(i, 'grande'), h('div', null, h('h3', null, c.nome))), h('p', null, textoLugar(c)), c.tipo === 'prefeitura' && E && jog(E, eu) && !jog(E, eu).falido && h('p.esc-agora', null, 'Sua próxima passagem rende ', h('b', null, contos(regras.valorRepasse(E, eu, false)))));
    const linhas = [];
    let rua;
    if (c.tipo === 'terreno') {
      rua = c.alugueis.map((v, n) => ({ rot: NIVEIS[n], v: num(v), des: fachada(n), on: dono && !s.penhor && n === s.nivel }));
      linhas.push(['Preço das obras', [1, 2, 3, 4, 5].map(n => num(custo(i, E, n))).join(' · ')]);
    } else if (c.tipo === 'estacao') {
      const n = dono ? casasDo(E, s.dono).filter(k => CASAS[k].tipo === 'estacao').length : 0;
      rua = c.alugueis.map((v, k) => ({ rot: k ? `${k + 1} estações` : '1 estação', v: num(v), des: icone('estacao', 'fachada bonde'), on: dono && !s.penhor && k === n - 1 }));
    } else {
      const n = dono ? casasDo(E, s.dono).filter(k => CASAS[k].tipo === 'companhia').length : 0;
      rua = c.fatores.map((v, k) => ({ rot: k ? 'Com as duas' : 'Com uma', v: `${v} × dados`, des: icone(sinalCasa(c), 'fachada bonde'), on: dono && !s.penhor && k === n - 1 }));
    }
    linhas.push(s.penhor ? [`Resgatar a hipoteca (juros de ${regras.jurosPenhor(i, E)}%)`, contos(regras.custoResgate(i, E))] : [s.nivel ? 'Hipoteca com as obras' : 'Hipoteca', contos(regras.valorPenhor(i, E))]);
    const agora = dono && !s.penhor ? (c.tipo === 'companhia' ? null : aluguel(E, i)) : null;
    return h('article.escritura', { estilo: { '--c': cor } },
      !c.ponto && roseta(7 + i % 5),
      h('header.esc-topo', { classe: c.ponto ? 'com-vista' : '' }, c.ponto && h('figure.vista', null, ponto(c.ponto, { festa: s.nivel === 5 }), adesivo(cidadeDe(i))), selo(i, 'grande'),
        h('div', null, h('h3', null, c.nome), h('p.esc-bairro', null, c.tipo === 'terreno' ? s.nivel === 5 ? `Em festa: ${bairro(c.bairro).marco}` : bairro(c.bairro).nome : c.tipo === 'estacao' ? `Estação, ${dados.CIDADES[cidadeDe(i)]}` : 'Atende as três cidades'))),
      h('p.esc-dono', null, !dono ? [E?.leilao?.casa === i ? 'Preço de tabela: ' : 'À venda por ', h('b', null, contos(c.preco))]
        : [dono.id === eu ? 'Sua propriedade' : ['Pertence a ', h('b', null, dono.nome)], s.penhor ? ', hipotecada: não cobra aluguel' : '']),
      h('div.rua', { classe: 'rua' + rua.length }, rua.map(r => h('div.lote', { classe: r.on ? 'acesa' : '' }, r.des, h('b', null, r.v), h('small', null, r.rot)))),
      agora != null && h('p.esc-agora', null, dono.id !== eu && jog(E, eu) && regras.aluguelPara ? ['Se você parar aqui, paga ', h('b', null, contos(regras.aluguelPara(E, i, eu)))] : ['Quem parar aqui paga ', h('b', null, contos(agora))]),
      h('dl.esc-linhas', null, linhas.map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b)))),
      carimbo && h('span.carimbo', null, carimbo));
  }
  const custo = (i, E, n) => { try { return regras.custoObra(i, E, n); } catch { return dados.precoObra(CASAS[i].bairro, n); } };

  function textoLugar(c) {
    const R = REGRAS;
    return {
      prefeitura: `A primeira volta rende ${contos(R.repasse.base)}. Cada volta que você completa soma ${num(R.repasse.volta)} à próxima, até ${num(R.repasse.teto)}. Parar em cima rende ${num(R.repasse.emCima)} a mais.`,
      engarrafamento: `Quem só passa não sofre nada. Quem fica preso sai tirando uma dupla, pagando ${contos(R.saida)} ou usando um passe livre.`,
      festa: 'Escolha um bairro onde você tenha terreno. O aluguel dali dobra até a próxima festa.',
      heliponto: `Por ${contos(R.voo)}, voe até qualquer casa. O destino vale como parada normal.`,
      blitz: 'Direto para o Engarrafamento, sem passar pela Prefeitura.',
      noticia: 'Sai uma manchete no jornal. Pode valer só para quem parou aqui ou para todo mundo.',
    }[c.tipo] || '';
  }

  // Frases: lista de textos e {j:id}, que a tela transforma em nome com a cor do peão.
  const J = id => ({ j: id });
  function pacote(p) {
    const r = (p?.casas || []).map(i => CASAS[i].nome);
    if (p?.dinheiro) r.push(contos(p.dinheiro));
    if (p?.passes) r.push(p.passes > 1 ? `${p.passes} passes livres` : 'um passe livre');
    return r.length ? lista(r) : 'nada';
  }
  function frase(ev, E) {
    const c = i => CASAS[i]?.nome;
    switch (ev.t) {
      case 'rodada': return [`Começa a rodada ${ev.n}`];
      case 'empate': return ['Empate: ', ...ev.js.flatMap((id, i) => [i ? i === ev.js.length - 1 ? ' e ' : ', ' : '', J(id)]), ' rolam de novo'];
      case 'ordem': return ['Ordem da partida: ', ...ev.lista.flatMap((x, i) => [i ? ', ' : '', J(x.j)])];
      case 'dados': if (ev.ordem) return [J(ev.j), ` tirou ${ev.a + ev.b} para a ordem`]; return [J(ev.j), ` tirou ${ev.a} e ${ev.b}${ev.dupla ? ', dupla' : ''}`];
      case 'voa': return [J(ev.j), ` voou para ${c(ev.ate)}`];
      case 'repasse': return [J(ev.j), ev.volta ? ` completou ${ev.volta} ${ev.volta > 1 ? 'voltas' : 'volta'} e recebeu ${contos(ev.valor)} da Prefeitura` : ` recebeu ${contos(ev.valor)} da Prefeitura`];
      case 'paga': return motivo(ev);
      case 'compra': return [J(ev.j), ` comprou ${c(ev.casa)} por ${contos(ev.valor)}`];
      case 'leilao': return [`${c(ev.casa)} vai a leilão`];
      case 'lance': return [J(ev.j), ` deu ${contos(ev.valor)}`];
      case 'passa': return [J(ev.j), ' saiu do leilão'];
      case 'arremata': return [J(ev.j), ` arrematou ${c(ev.casa)} por ${contos(ev.valor)}`];
      case 'encalha': return [`Ninguém quis ${c(ev.casa)}`];
      case 'obra': return [J(ev.j), ev.nivel === 5 ? ` pôs ${c(ev.casa)} em festa: ${nomeNivel(ev.casa, 5)}` : ` ergueu ${['', 'uma barraca', 'uma loja', 'uma pousada', 'um hotel'][ev.nivel]} em ${c(ev.casa)}`];
      case 'demole': return [J(ev.j), ` vendeu uma obra em ${c(ev.casa)}`];
      case 'penhora': return [J(ev.j), ` hipotecou ${c(ev.casa)}`];
      case 'resgata': return [J(ev.j), ` pagou a hipoteca de ${c(ev.casa)}`];
      case 'noticia': return [ev.titulo];
      case 'noticia_fim': return [`Perdeu a validade: ${noticia(ev.id)?.titulo || 'a notícia'}`];
      case 'preso': return [J(ev.j), ' ficou no Engarrafamento'];
      case 'solto': return [J(ev.j), ' saiu do Engarrafamento'];
      case 'festa': return [J(ev.j), ` fez a festa em ${bairro(ev.bairro)?.nome || ''}: aluguel em dobro`];
      case 'proposta': return [J(ev.de), ' propôs uma troca a ', J(ev.para)];
      case 'troca': return [J(ev.de), ` deu ${pacote(ev.dou)} e recebeu ${pacote(ev.quero)} de `, J(ev.para)];
      case 'troca_nao': return [J(ev.para), ' recusou a troca de ', J(ev.de)];
      case 'divida': return [J(ev.j), ` deve ${contos(ev.valor)}`, ev.para ? [' a ', J(ev.para)] : ' ao banco'].flat();
      case 'falencia': return [J(ev.j), ' faliu'];
      case 'fim': return ev.vencedor ? [J(ev.vencedor), ' venceu a partida'] : ['Fim da partida'];
      default: return null;
    }
  }
  const MOTIVOS = { aluguel: 'de aluguel', saida: 'para sair do Engarrafamento', voo: 'pelo voo', noticia: 'por causa da notícia', imposto: 'de imposto', divida: 'de dívida', juros: 'de juros', poder: 'pelo poder da peça', obra: 'pela obra', venda: 'pela obra vendida', penhor: 'pela hipoteca', resgate: 'para resgatar a hipoteca', falencia: 'na falência' };
  function motivo(ev) {
    const m = ev.motivo ? ' ' + (MOTIVOS[ev.motivo] || `(${ev.motivo})`) : '';
    if (!ev.de) return [J(ev.para), ` recebeu ${contos(ev.valor)}${m}`];
    return ev.para ? [J(ev.de), ` pagou ${contos(ev.valor)} a `, J(ev.para), m] : [J(ev.de), ` pagou ${contos(ev.valor)}${m}`];
  }

  // um item por poder, com as peças que o têm
  const poderes = () => [...PEOES.filter(x => x.poder?.nome).reduce((m, x) => m.set(x.poder.nome, { poder: x.poder, pecas: [...(m.get(x.poder.nome)?.pecas || []), x] }), new Map()).values()];

  function ajuda() {
    const R = REGRAS;
    const sec = (id, t, ...f) => h('section', { id: 'aj-' + id }, h('h3', null, t), f);
    const p = (...t) => h('p', null, t);
    const tecla = (k, t) => h('div', null, h('dt', null, h('kbd', null, k)), h('dd', null, t));
    return [
      sec('ideia', 'A ideia', p(`Compre pontos turísticos ${ONDE}, feche bairros, construa e cobre aluguel. Vence quem sobrar sozinho na mesa ou quem tiver o maior patrimônio quando as rodadas acabarem.`)),
      sec('vez', 'Sua vez', p('No começo, cada um rola os dois dados. Quem tira mais joga primeiro, e quem empata rola de novo. Quem joga depois começa com um pouco mais de dinheiro.'), p('Role os dois dados e ande. Uma dupla dá direito a rolar de novo, mas a terceira dupla seguida leva ao Engarrafamento.'),
        p('Antes de encerrar a vez você pode construir, hipotecar e propor trocas.')),
      sec('comprar', 'Comprar e leiloar', p('Parou em um terreno, estação ou companhia sem dono? Compre pelo preço da escritura ou mande a leilão. No leilão, todos dão lances em rodízio e quem passa não volta.')),
      sec('obras', 'Bairros e obras', p('Ter os três terrenos de um bairro dobra o aluguel e libera as obras. Elas sobem por igual: nenhum terreno fica dois níveis à frente dos vizinhos.'),
        h('div.niveis', { estilo: { '--c': '#2347C5' } }, NIVEIS.map((n, i) => h('div', null, fachada(i), h('small', null, n)))),
        p('Cada obra custa mais que a anterior e também aumenta mais o aluguel. Quem vende uma obra recebe metade do que ela custou.'),
        p('O marco é a obra máxima: o ponto turístico entra em festa. Só um terreno por bairro chega lá.'),
        h('dl.lugares', null, BAIRROS.map(b => h('div', null, h('dt', null, h('span.selo', { estilo: { '--c': b.cor } }, icone(b.id)), b.nome, adesivo(b.cidade)), h('dd', null, `Marco: ${b.marco}`))))),
      sec('estacoes', 'Estações e companhias', p('O aluguel da estação cresce com o número de estações do dono. O da companhia depende da soma dos dados.')),
      sec('lugares', 'Casas especiais', h('dl.lugares', null, ['prefeitura', 'engarrafamento', 'festa', 'heliponto', 'blitz', 'noticia'].map(t => {
        const c = CASAS.find(x => x.tipo === t); return c && h('div', null, h('dt', null, icone(t), c.nome), h('dd', null, textoLugar(c)));
      }))),
      sec('aperto', 'Quando falta dinheiro', p('Venda obras ou hipoteque o que é seu. O banco empresta metade do valor do terreno e das obras. Elas continuam de pé, mas nada ali cobra aluguel até você pagar a hipoteca.'),
        p(`Para resgatar, você devolve o que recebeu mais juros de ${R.juros.inicio}%. Cada rodada que passa soma ${R.juros.rodada}%, até ${R.juros.teto}%.`),
        p('Quando o dinheiro em caixa não cobre uma conta, você também pode declarar falência, mesmo que ainda dê para pagar hipotecando. Quem faliu vende tudo ao banco pela metade do valor e paga o que der, sem passar do valor da dívida. Os imóveis ficam livres, sem obras, para quem parar neles comprar.')),
      R.cidadeCara && sec('sem-fim', 'Partida sem fim', p(`Sem limite de rodadas, tudo encarece a partir da rodada ${R.cidadeCara.inicio}: os aluguéis sobem ${R.cidadeCara.aluguel}% a cada ${R.cidadeCara.cada} rodadas e o repasse da Prefeitura vai sumindo.`)),
      sec('poderes', 'Poderes', PEOES.some(x => x.poder?.nome) ? h('dl.lugares', null, poderes().map(x => h('div', null, h('dt', null, x.poder.nome), h('dd', null, x.poder.texto, h('small.de-quem', null, lista(x.pecas.map(q => q.nome))))))) : p('Cada peça tem um poder pequeno, mostrado no lugar dela à mesa. Dá para desligar antes de começar.')),
      sec('teclas', 'Teclado', h('dl.teclas', null, tecla('Espaço', 'Faz a ação principal'), tecla('Enter', 'Também faz a ação principal'), tecla('Esc', 'Fecha a janela aberta'), tecla('B', 'Abre seus bens'), tecla('T', 'Abre a mesa de troca'), tecla('C', 'Muda a câmera'), tecla('R', 'Abre o registro'), tecla('H', 'Abre esta ajuda'))),
    ].filter(Boolean);
  }

  // Patrimônio por rodada, com o nome no fim de cada linha.
  function grafico(historia, E) {
    if (historia.length < 2) return null;
    const NS = 'http://www.w3.org/2000/svg', L = 560, A = 190, m = { e: 44, d: 92, c: 10, b: 22 };
    const el = (t, a, txt) => { const x = document.createElementNS(NS, t); for (const k in a) x.setAttribute(k, a[k]); if (txt != null) x.textContent = txt; return x; };
    const max = Math.max(100, ...historia.flatMap(r => Object.values(r.pats))), passo = [100, 200, 500, 1000, 2000, 5000, 10000, 20000].find(p => max / p <= 4) || 50000;
    const r0 = historia[0].rodada, r1 = historia[historia.length - 1].rodada;
    const X = r => m.e + (r - r0) / Math.max(1, r1 - r0) * (L - m.e - m.d), Y = v => A - m.b - v / max * (A - m.b - m.c);
    const svg = el('svg', { viewBox: `0 0 ${L} ${A}`, class: 'grafico', role: 'img', 'aria-label': 'Patrimônio de cada jogador por rodada' });
    for (let v = 0; v <= max; v += passo) svg.append(el('path', { d: `M${m.e} ${Y(v)}H${L - m.d}`, class: 'grade' }), el('text', { x: m.e - 6, y: Y(v) + 3.5, 'text-anchor': 'end' }, num(v)));
    svg.append(el('text', { x: m.e, y: A - 5 }, `Rodada ${r0}`), el('text', { x: L - m.d, y: A - 5, 'text-anchor': 'end' }, `Rodada ${r1}`));
    const fins = [];
    for (const p of E.jogadores) {
      const pts = historia.filter(r => r.pats[p.id] != null);
      const linha = el('path', { d: pts.map((r, i) => (i ? 'L' : 'M') + X(r.rodada).toFixed(1) + ' ' + Y(r.pats[p.id]).toFixed(1)).join(''), fill: 'none', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
      linha.style.stroke = p.cor; svg.append(linha);
      const u = pts[pts.length - 1]; if (u) fins.push({ p, y: Y(u.pats[p.id]) });
    }
    fins.sort((a, b) => a.y - b.y).forEach((f, i) => { if (i) f.y = Math.max(f.y, fins[i - 1].y + 13); });
    const sobra = fins.length ? Math.max(0, fins[fins.length - 1].y - (A - m.b)) : 0;
    for (const f of fins) { const c = el('circle', { cx: L - m.d + 8, cy: f.y - sobra, r: 4 }); c.style.fill = f.p.cor; svg.append(c, el('text', { x: L - m.d + 16, y: f.y - sobra + 4, class: 'nome' }, f.p.nome.length > 11 ? f.p.nome.slice(0, 10) + '…' : f.p.nome)); }
    return svg;
  }

  return { bairro, cidadeDe, adesivo, corCasa, jog, casasDo, casasBairro, completo, aluguel, patrimonio, nomeNivel, noticia, selo, escritura, custo, textoLugar, frase, pacote, ajuda, grafico };
}
