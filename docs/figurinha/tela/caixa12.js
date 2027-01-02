// A caixa aberta de uma vez: 12 pacotes na mesa, cada um com o preço da carta mais cara dele, para abrir um por um ou todos juntos. Serve à loja e ao modo só de pacotes.
import { CAPAS, LINHAS_CAPA, CARTA, FOILS, PACOTE, partes, selos, nomeCarta, terror } from '../regras/dados.js';
import { guarda } from '../regras/motor.js';
const R$ = v => 'R$ ' + v.toLocaleString('pt-BR');
export const maisCara = (cs, vale) => cs.reduce((m, c) => { const v = vale(c); return !m || v > m.val ? { c, val: v } : m; }, null);
// quanto a carta merece de festa, de 0 a 4
export const festa = c => { const a = partes(c.v); return terror(c.id, c.v) ? 4 : Math.max(a.lado ? 3 : 0, CARTA[c.id].rar, [0, 1, 2, 3, 3][a.nivel], FOILS[a.foil].brilho); };
/* S é a caixa: {p, pacs: [[cartas]], alb: o álbum de antes de abrir, vale(carta), abreUm(cartas): mostra um pacote em 3D, mais(): abre outra, ou null}.
   As cartas já estão guardadas quando a caixa aparece: fechar no meio não perde nada */
export function criaCaixa({ h, img, fc, som, janela, fecha, ver, capaURL, cara }) {
  const capa = p => { const i = CAPAS.indexOf(p); return h('div', { c: 'capa', st: `background-image:url(${capaURL()});background-size:400% ${LINHAS_CAPA * 100}%;background-position:${(i % 4) / 3 * 100}% ${(i >> 2) / (LINHAS_CAPA - 1) * 100}%` }); };
  const nova = o => ({ ...o, falso: { alb: structuredClone(o.alb), tem: {}, novas: 0 }, pacs: o.pacs.map(cs => ({ cs, cara: maisCara(cs, o.vale), aberto: false })) });
  // "nova" depende da ordem em que a pessoa abre: por isso a conta é refeita aqui, sobre o álbum de antes
  const revela = (S, k) => { if (k.aberto) return; k.aberto = true; for (const c of k.cs) Object.assign(c, guarda(S.falso, c.id, c.v)); };
  function mostra(S) {
    const total = S.pacs.reduce((n, k) => n + k.cs.length, 0), nome = S.p === 'meianoite' ? 'Pacote da Meia-Noite' : PACOTE[S.p].nome; let vira = false;
    const topo = Math.max(...S.pacs.map(k => k.cara.val)), corpo = janela('gg c12' + (S.p === 'meianoite' ? ' secreto' : ''), `${S.pacs.length} pacotes: ${nome}`, null, { fecha: () => S.aoFechar?.() });
    const tile = (k, i) => {
      const melhor = k.cara.val === topo;
      if (!k.aberto) return h('button', { c: 'pc' + (cara() && melhor ? ' melhor' : ''), 'aria-label': `Abrir o pacote ${i + 1}` + (cara() ? `. A carta mais cara vale ${R$(k.cara.val)}` : ''), onclick: async () => { revela(S, k); fecha(true); await S.abreUm(k.cs); mostra(S); } }, capa(S.p), cara() ? h('span', { c: 'preco' }, R$(k.cara.val)) : null);
      const c = k.cara.c; return h('button', { c: 'pc ab' + (melhor ? ' melhor' : '') + (vira ? ' vira' : ''), st: vira ? `animation-delay:${i * 90}ms` : null, title: nomeCarta(c.id, c.v), onclick: () => ver(c.id, c.v, () => mostra(S)) }, h('div', { c: 'carta tem' + fc(c.v) }, img(c.id, c.v)), h('span', { c: 'preco' }, R$(k.cara.val)));
    };
    const todos = () => { const resta = S.pacs.filter(k => !k.aberto); for (const k of S.pacs) revela(S, k); const n = Math.max(...resta.flatMap(k => k.cs.map(festa))); som.toca('rasga'); setTimeout(() => som.toca('vira' + n), 350); vira = true; desenha(); vira = false; };
    function desenha() {
      const falta = S.pacs.filter(k => !k.aberto).length, mais = !falta && S.mais?.(), cs = falta ? [] : S.pacs.flatMap(k => k.cs).map(c => ({ c, val: S.vale(c) })).sort((a, b) => b.val - a.val), novas = cs.filter(x => x.c.nova).length, soma = cs.reduce((n, x) => n + x.val, 0);
      const ve = h('button', { c: 'bt n', role: 'switch', 'aria-checked': String(!!cara()), onclick: () => { som.toca('clique'); cara(!cara()); desenha(); } }, cara() ? 'Esconder os preços' : 'Mostrar os preços');
      corpo.replaceChildren(
        h('div', { c: 'linha acao' }, h('span', {}, falta ? cara() ? 'O preço em cada pacote é o da carta mais cara dele, e só você vê. Escolha um, ou abra todos.' : 'Escolha um pacote, ou abra todos.' : h('b', {}, `${novas} ${novas === 1 ? 'carta nova' : 'cartas novas'} de ${total}. Juntas, valem ${R$(soma)}.`)),
          h('div', { c: 'bts' }, falta ? [ve, h('button', { c: 'bt', onclick: todos }, falta === S.pacs.length ? 'Abrir todos' : falta === 1 ? 'Abrir o que falta' : `Abrir os ${falta} que faltam`)] : [mais ? h('button', { c: 'bt', onclick: mais.f }, mais.t) : null, h('button', { c: 'bt n', onclick: () => fecha() }, 'Pronto')])),
        h('div', { c: 'doze' }, S.pacs.map(tile)),
        ...(falta ? [h('p', { c: 'nota' }, 'As cartas já estão no seu álbum. Fechar agora não perde nada.')] : [h('div', { c: 'lug' }, `As ${total} cartas`, h('small', {}, 'da mais cara para a mais barata')), h('div', { c: 'album' }, cs.map(({ c, val }) => h('button', { c: 'carta tem' + fc(c.v), title: [nomeCarta(c.id, c.v), ...selos(c.v)].join(', '), onclick: () => ver(c.id, c.v, () => mostra(S)) }, img(c.id, c.v), c.nova ? h('span', { c: 'nv' }, 'nova') : null, h('span', { c: 'q' }, R$(val)))))]));
    }
    desenha();
  }
  return { nova, mostra, pendente: S => S.pacs.some(k => !k.aberto) };
}
