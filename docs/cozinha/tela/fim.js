// Fim do turno: estrelas batendo, números do time e um prêmio carinhoso para cada pessoa.
import * as D from './desenhos.js';
import { esc, num, pinta, tenta, paradinho } from './util.js';
// procura os números pelo nome da chave em `st`, para não quebrar se o motor chamar "cortes" ou "cortou"
const PREMIOS = [
  { re: /^entreg/, t: 'Garçom relâmpago', s: 'entrega', f: n => `${n} ${n > 1 ? 'pratos na mesa' : 'prato na mesa'}, sem derrubar o sorriso.` },
  { re: /^(cort|corta)/, t: 'Faca de feirante', s: 'faca', f: n => `${n} cortes. A tábua pediu um aumento.` },
  { re: /^(lav|louca)/, t: 'Espuma e glória', s: 'pia', f: n => `${n} ${n > 1 ? 'pratos lavados' : 'prato lavado'}. A pia sente saudade.` },
  { re: /^(apag|incend)/, t: 'Bombeiro da casa', s: 'extintor', f: n => `${n > 1 ? n + ' sustos resolvidos' : 'Um susto resolvido'} com calma.` },
  { re: /^(arremess|jog|lanc)/, t: 'Braço de ouro', s: 'arremessa', f: n => `${n} ${n > 1 ? 'ingredientes voaram' : 'ingrediente voou'} com estilo.` },
  { re: /^(pega_no_ar|pegou_ar|pegou_no_ar)/, t: 'Mão de goleiro', s: 'mao', f: n => `${n} ${n > 1 ? 'pegadas' : 'pegada'} no ar. A torcida viu.` },
  { re: /^(soc|pilao)/, t: 'Ritmo do pilão', s: 'pilao', f: n => `${n} socadas no tempo do samba.` },
  { re: /^(sina)/, t: 'Voz da cozinha', s: 'sinal', f: n => `${n} ${n > 1 ? 'recados' : 'recado'}. Ninguém ficou perdido.` },
  { re: /^(corr|dist|and|passos|metros)/, t: 'Sola gasta', s: 'corre', f: n => `${num(n)} metros sem sair da cozinha.`, peso: .6 },
  { re: /^gorjeta/, t: 'Sorriso que paga', s: 'jeito', f: n => `${num(n)} só de gorjeta. Freguês encantado.`, peso: .8 },
  { re: /^pul/, t: 'Artista do picadeiro', s: 'cama', f: n => `${n} ${n > 1 ? 'saltos' : 'salto'} e aterrissagem de respeito.`, peso: .8 },
  { re: /^lixo/, t: 'Faxina em dia', s: 'lixo', f: () => 'Bancada limpa, cabeça limpa.', peso: .6 },
  { re: /^atropel/, t: 'Íntimo do bonde', s: 'movel', f: () => 'Conhece cada parafuso do para-choque.', peso: .6 },
  { re: /^(poe|mont|junt|cozin|vasilh)/, t: 'Panela no ponto', s: 'panela', f: n => `${n} ${n > 1 ? 'juntadas certeiras' : 'juntada certeira'}.` },
  { re: /^(jeit)/, t: 'Jeitinho na hora certa', s: 'jeito', f: () => 'Guardou o trunfo e soube usar.' },
  { re: /^(caiu|queda|caid)/, t: 'Mergulho artístico', s: 'mare', f: n => n > 1 ? `${n} mergulhos, todos com volta por cima.` : 'Um mergulho, com volta por cima.', peso: .6 },
  { re: /^(queim)/, t: 'Toque defumado', s: 'chama', f: () => 'Deu ao prato aquele gostinho de fogueira.', peso: .55 },
  { re: /^(esbarr|bat)/, t: 'Abraço de cozinha', s: 'gente', f: () => 'Ninguém trabalhou tão perto do time.', peso: .5 },
];
const RESTO = [{ t: 'Tempero da equipe', s: 'jeito', d: 'Sem você, faltava sal.' }, { t: 'Cozinha em paz', s: 'prato', d: 'Segurou o turno no capricho.' }, { t: 'Olho no fogão', s: 'panela', d: 'Viu tudo antes de ferver.' }, { t: 'Firme no balcão', s: 'largar', d: 'Sempre no lugar certo.' }, { t: 'Bom de prosa', s: 'sinal', d: 'Deixou o turno mais leve.' }, { t: 'Pé quente', s: 'corre', d: 'O time andou melhor com você.' }];
export function premia(coz) {
  const soma = (c, P) => Object.entries(c.st || {}).reduce((a, [k, v]) => a + (P.re.test(k) && typeof v === 'number' ? v : 0), 0), op = [], de = {}, usado = new Set();
  for (const P of PREMIOS) { const v = coz.map(c => soma(c, P)), T = v.reduce((a, b) => a + b, 0); v.forEach((x, i) => { if (Math.round(x) >= 1 && x === Math.max(...v)) op.push({ i, P, n: Math.round(x), k: (x / T) * (P.peso || 1) * (1 + Math.min(1, x / 12)) }); }); }
  op.sort((a, b) => b.k - a.k); for (const o of op) if (!de[o.i] && !usado.has(o.P)) { de[o.i] = { t: o.P.t, s: o.P.s, d: o.P.f(o.n) }; usado.add(o.P); }
  let r = 0; return coz.map((c, i) => de[i] || RESTO[r++ % RESTO.length]);
}
const FRASE = [['Hoje foi treino', 'A primeira estrela está perto. Mais uma?'], ['Deu para servir', 'O povo comeu e já quer voltar.'], ['Casa cheia', 'Falta pouco para virar lenda.'], ['Lambeu o prato', 'Não sobrou nem farofa.']];
export function criaFim({ raiz, ic, som, faseDe, proxima, melhor = () => 0 }) {
  let vez = null, tempos = [];
  const limpa = () => { tempos.forEach(clearTimeout); tempos = []; };
  return {
    fecha() { limpa(); vez = null; },
    mostra(cena, eu) {
      const R = cena.resultado || {}, P = cena.partida?.estado || cena.partida || {}, v = k => R[k] ?? P[k], fase = faseDe(typeof R.fase === 'string' ? R.fase : R.fase?.id || P.fase || cena.mesa?.fase) || { nome: '' }, estrelas = v('estrelas') || 0, metas = v('metas') || fase.metas || [], coz = v('coz') || v('cozinheiros') || [], semfim = v('modo') === 'semfim', F = semfim ? ['Fim do turno', 'Dessa vez a cozinha pediu arrego.'] : FRASE[estrelas], premios = premia(coz), falta = metas[estrelas] - v('pontos'), px = proxima(fase.id);
      const nova = JSON.stringify([fase.id, v('pontos'), estrelas, v('t')]), conta = [['Pratos na mesa', v('entregues') || 0], ['Pedidos perdidos', v('perdidos') || 0], ['Melhor sequência', 'x' + (R.melhorCombo ?? Math.max(melhor(), v('combo') || 0))]];
      pinta(raiz, `<div class="quadro-fim ${paradinho() ? 'parado' : ''}">
        <div class="painel-fim" data-rola="fim">
          <header class="placa resultado"><p class="fase-fim">${esc(fase.nome)}</p><h1>${F[0]}</h1><p>${F[1]}</p>${R.recorde ? '<span class="recorde">Melhor marca!</span>' : ''}</header>
          <div class="estrelas-fim" role="img" aria-label="${semfim ? num(v('pontos')) + ' pontos' : estrelas + ' de 3 estrelas'}">${semfim ? '' : [0, 1, 2].map(i => `<div class="ef ${i < estrelas ? 'ganhou' : ''}" style="--d:${(.5 + i * .55).toFixed(2)}s">${D.estrela(false)}${i < estrelas ? D.estrela(true) : ''}<small>${metas[i] ? num(metas[i]) : ''}</small></div>`).join('')}</div>
          <div class="contas"><div class="total"><b>${num(v('pontos'))}</b><span>${!semfim && falta > 0 ? `faltaram ${num(falta)} para a próxima estrela` : 'pontos do time'}</span></div><dl>${conta.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
          <ul class="premios" data-n="${coz.length}">${coz.map((c, i) => `<li style="--cor:${esc(c.cor)};--d:${(2.1 + i * .16).toFixed(2)}s"><span class="rp">${ic.rosto(c.boneco)}</span><div><small>${esc(c.nome)}</small><b>${premios[i].t}</b><p>${premios[i].d}</p></div><span class="ip">${D.sinal(premios[i].s)}</span></li>`).join('')}</ul>
        </div>
        <nav class="acoes-fim">${eu.lider ? `<button class="bt" data-a="mesa" data-f="mesa">Voltar à mesa</button><button class="bt ${px ? '' : 'principal'}" data-a="denovo" data-f="denovo">De novo</button>${px ? `<button class="bt principal" data-a="proxima" data-f="proxima"><small>Próxima fase</small>${esc(px.nome)}</button>` : ''}` : `<p class="espera">${esc(eu.quem || 'Quem conduz')} escolhe a próxima. Descansa o avental.</p><button class="bt" data-a="ajustes" data-f="ajustes">Ajustes</button><button class="bt" data-a="sair" data-f="sair">Sair</button>`}</nav></div>`);
      if (nova !== vez) { vez = nova; limpa(); if (!semfim) for (let i = 0; i < estrelas; i++) tempos.push(setTimeout(() => tenta(() => som?.evento({ t: 'estrela', n: i + 1 })), 700 + i * 550)); return true; }
    },
  };
}
