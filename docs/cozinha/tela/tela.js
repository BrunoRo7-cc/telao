// Interface do jogo: mesa, partida, fim e janelas. HTML, CSS e SVG por cima do canvas. API no CONTRATO.md; diferenças em STATUS.md.
import * as DADOS from '../regras/dados.js';
import * as D from './desenhos.js';
import { el, esc, num, lim, pinta, txt, cls, tra, tenta, anda, foca, focaveis, criaIcones, receitaHtml, receitaTexto } from './util.js';
import { criaJogo, JEITO_DE } from './jogo.js';
import { criaToque } from './toque.js';
import { criaFim } from './fim.js';

const LETRAS = 'https://fonts.googleapis.com/css2?family=Ranchers&family=Sansita:ital,wght@0,400;0,700;0,800;0,900;1,700&display=swap';
const NIVEIS = ['Aprendiz', 'Bom de prato', 'Mão cheia'], DIFIC = { calma: ['Calma', 'Mais tempo, menos correria.'], normal: ['Normal', 'O ritmo da casa.'], brava: ['Brava', 'Freguês sem paciência.'] };
const QUAL = { auto: 'Automática', alta: 'Alta', media: 'Média', baixa: 'Baixa' };
const guarda = { le: () => tenta(() => JSON.parse(localStorage.getItem('cqq-tela')), null) || {}, poe: v => tenta(() => localStorage.setItem('cqq-tela', JSON.stringify(v))) };

export function criaTela({ raiz, dados = DADOS, fases = [], retratos = null, icones = null, som = null, proximo = null, mundoDe = null, ambiente = null, controles = null }) {
  const { NOME, BONECOS, JEITOS, PRATOS, TEMAS, CORES } = dados, lista = Array.isArray(fases) ? fases : Object.values(fases), faseDe = id => lista.find(f => f.id === id), ic = criaIcones(icones, retratos), html = document.documentElement;
  if (!document.querySelector('link[data-cqq]')) { const l = el('link'); l.rel = 'stylesheet'; l.href = LETRAS; l.dataset.cqq = 1; document.head.append(l); }
  if (!document.querySelector('link[href*="tela.css"]')) { const l = el('link'); l.rel = 'stylesheet'; l.href = new URL('./tela.css', import.meta.url).href; document.head.append(l); }
  const mods = { proximo, mundoDe, ambiente };
  if (!proximo || !mundoDe) import('../regras/motor.js').then(m => { mods.proximo ||= m.proximo; mods.mundoDe ||= m.mundoDe; }).catch(() => {});
  if (!ambiente) import('../regras/ambiente.js').then(m => { mods.ambiente = m.ambiente; }).catch(() => {});

  const R = el('div', 'cqq'); for (const [k, v] of Object.entries(D.TEXTURAS)) R.style.setProperty(k, v);
  R.innerHTML = `<div class="tela-jogo"></div><div class="tela-toque"></div><div class="tela-mesa"></div><div class="tela-fim"></div><div class="janelas"></div>
    <div class="recados" role="status" aria-live="polite"></div>
    <button class="liga-som" data-a="acorda" tabindex="-1" hidden>${D.sinal('som')}<span></span></button>
    <div class="carrega" role="progressbar" aria-label="Carregando"><div class="carga"><div class="logo-c"></div><div class="estrada"><i></i><span>${D.parada('trem')}</span></div><p></p></div></div>
    <div class="virar"><div>${D.sinal('virar')}<b>Vire o aparelho</b><p>A cozinha só cabe deitada.</p></div></div>`;
  raiz.append(R); const q = s => R.querySelector(s), tMesa = q('.tela-mesa'), tJogo = q('.tela-jogo'), tToque = q('.tela-toque'), tFim = q('.tela-fim'), tJan = q('.janelas'), tCar = q('.carrega'), tRec = q('.recados');
  let pedido = null, cena = { modo: null, mesa: null }, eu = { id: null, lider: true }, vista = null, modo = null, carregou = false, ultimoFoco = null;
  const pede = m => pedido?.(m);
  const cfg = { musica: .7, efeitos: .9, qualidade: 'auto', tremor: true, contraste: false, calmo: false, ...guarda.le() };
  const nome = grande => { const p = NOME.split(' '), m = Math.ceil(p.length / 2); const l = p.length > 1 ? [p.slice(0, m).join(' '), p.slice(m).join(' ')] : [NOME]; return `<span class="logo" ${grande ? 'role="heading" aria-level="1"' : ''} aria-label="${esc(NOME)}">${l.map((x, i) => `<span class="l${i}" aria-hidden="true">${esc(x)}</span>`).join('')}</span>`; };
  q('.logo-c').innerHTML = nome();

  function aplica(primeira) {
    tenta(() => som?.volume({ musica: cfg.musica, efeitos: cfg.efeitos })); html.classList.toggle('cqq-contraste', cfg.contraste); html.classList.toggle('cqq-calmo', cfg.calmo); if (!primeira) guarda.poe(cfg);
  }
  aplica(true);
  const toque = criaToque({ raiz: tToque, ic }), jogo = criaJogo({ raiz: tJogo, ic, mods, toque, som, controles });
  const proxima = id => { const i = lista.findIndex(f => f.id === id), n = lista[i + 1]; return i < 0 || !n || n.semfim || n.id === 'semfim' ? null : n; };
  const fim = criaFim({ raiz: tFim, ic, som, faseDe, proxima, melhor: () => jogo.melhor() });

  // ================= mesa =================
  const paradaDe = f => !f ? Object.keys(TEMAS)[0] : f.semfim || f.id === 'semfim' ? 'semfim' : f.tema;
  const estrelinhas = n => `<span class="estrelinhas" role="img" aria-label="${n} de 3 estrelas">${[0, 1, 2].map(i => D.estrela(i < n)).join('')}</span>`;
  const meu = l => l?.dono && l.dono.id === eu.id, lugares = () => cena.mesa?.lugares || [], posso = l => l && (meu(l) || l.bot != null && !l.dono && eu.lider);
  const ajudantes = () => lugares().filter(l => l && !l.dono), locais = () => lugares().filter(meu);
  const SEMFIM = { nome: 'Turno sem fim', texto: 'Sem relógio de saída: a cozinha vai até onde o time aguentar.' }, lugarDe = t => TEMAS[t] || SEMFIM, curto = t => t ? lugarDe(t).nome : '';
  const paradas = () => [...Object.keys(TEMAS), ...(lista.some(f => paradaDe(f) === 'semfim') ? ['semfim'] : [])], total = t => lista.filter(f => paradaDe(f) === t).reduce((a, f) => a + (cena.mesa?.estrelas?.[f.id] || 0), 0);
  const fasesHtml = (l, pre) => l.length ? l.map(f => { const on = f.id === cena.mesa.fase; return `<button class="fase ${on ? 'on' : ''}" data-a="fase" data-id="${esc(f.id)}" data-f="${pre}fase-${esc(f.id)}" aria-pressed="${on}" ${eu.lider ? '' : 'disabled'}><span class="nf">${esc(f.nome)}</span>${paradaDe(f) === 'semfim' ? '' : estrelinhas(cena.mesa.estrelas?.[f.id] || 0)}<span class="pratos">${(f.pratos || []).slice(0, 7).map(p => `<span title="${esc(PRATOS[p]?.nome || p)}">${ic.prato(p)}</span>`).join('')}</span></button>`; }).join('') : '<p class="obras">A cozinha daqui ainda está sendo montada.</p>';
  function mesa() {
    const M = cena.mesa; if (!M) return; const F = faseDe(M.fase), tema = vista || paradaDe(F), chefe = eu.lider, dis = chefe ? '' : 'disabled', temas = paradas(), daqui = lista.filter(f => paradaDe(f) === tema), T = lugarDe(tema);
    const boneco = id => BONECOS.find(b => b.id === id) || BONECOS[0], aj = ajudantes(), nivel = M.nivel ?? aj[0]?.bot ?? 1, vagas = lugares().filter(l => !l).length, quem = eu.quem || lugares().find(l => l?.dono?.lider)?.dono.nome || 'quem conduz';
    const k = temas.indexOf(tema), t3 = lista.filter(f => paradaDe(f) === tema && tema !== 'semfim').length * 3;
    pinta(tMesa, `
      <header class="marca">${nome(1)}</header>
      <nav class="cantos"><button class="redondo" data-a="ajuda" data-f="ajuda" aria-label="Como se joga">${D.sinal('ajuda')}</button><button class="redondo" data-a="ajustes" data-f="ajustes" aria-label="Ajustes">${D.sinal('ajustes')}</button><button class="redondo" data-a="sair" data-f="sair" aria-label="Sair do jogo">${D.sinal('sair')}</button></nav>
      <section class="cardapio" aria-label="Fases de ${esc(T.nome)}">
        <button class="abre-mapa" data-a="mapa" data-f="mapa" aria-label="Abrir o mapa. Parada ${k + 1} de ${temas.length}: ${esc(T.nome)}"><span class="emb">${D.parada(tema)}</span><span class="onde"><small>${tema === 'semfim' ? 'Fim da linha' : `Parada ${k + 1}`}${t3 ? `<em>${D.estrela(true)}${total(tema)}/${t3}</em>` : ''}</small><b>${esc(T.nome)}</b></span><span class="ver">${D.sinal('mapa')}mapa</span></button>
        <div class="fases" data-rola="fases">${fasesHtml(daqui, '')}</div>
        <nav class="passa"><button data-a="passa" data-n="-1" data-f="passa-" ${k > 0 ? '' : 'disabled'}>${D.sinal('antes')}<span>${esc(curto(temas[k - 1]))}</span></button><button data-a="passa" data-n="1" data-f="passa+" ${k < temas.length - 1 ? '' : 'disabled'}><span>${esc(curto(temas[k + 1]))}</span>${D.sinal('depois')}</button></nav></section>
      <section class="mando">
        ${chefe ? `<div class="linha-m"><span class="rot">Freguesia</span><div class="escolhas">${Object.entries(DIFIC).map(([k, v]) => `<button data-a="dificuldade" data-v="${k}" data-f="dif-${k}" class="${k === M.dificuldade ? 'on' : ''}" aria-pressed="${k === M.dificuldade}" title="${v[1]}">${v[0]}</button>`).join('')}</div></div>
        <div class="linha-m"><span class="rot">Ajudantes</span><div class="conta"><button data-a="aj" data-n="-1" data-f="aj-" aria-label="Tirar ajudante" ${aj.length ? '' : 'disabled'}>−</button><b>${aj.length}</b><button data-a="aj" data-n="1" data-f="aj+" aria-label="Chamar ajudante" ${vagas ? '' : 'disabled'}>+</button></div>
          <button class="nivel-aj" data-a="nivel" data-f="nivel" ${aj.length ? '' : 'disabled'} aria-label="Nível dos ajudantes: ${NIVEIS[nivel]}. Trocar"><small>nível</small>${NIVEIS[nivel]}</button></div>` : `<p class="espera"><b>${esc(quem)}</b> escolhe a fase e dá a partida. Você cuida do seu cozinheiro.</p>`}
        <div class="linha-m"><span class="rot">Neste aparelho</span><div class="conta"><button data-a="local" data-n="-1" data-f="local-" aria-label="Tirar jogador daqui" ${locais().length > 1 ? '' : 'disabled'}>−</button><b>${locais().length || 1}</b><button data-a="local" data-n="1" data-f="local+" aria-label="Mais um jogador aqui" ${locais().length < 4 && (vagas || aj.length) ? '' : 'disabled'}>+</button></div><span class="nota">${locais().length > 1 ? 'dividem o teclado e os controles' : 'joga com alguém do lado?'}</span></div>
        ${chefe ? `<button class="comecar" data-a="comecar" data-f="comecar">${D.filetes()}<span>Abrir a cozinha</span><small>${esc(F?.nome || 'Escolha uma fase')}</small></button>` : ''}
      </section>
      <section class="carroceria" aria-label="Lugares na cozinha">${[0, 1, 2, 3, 4, 5].map(i => {
        const l = lugares()[i], b = l && boneco(l.boneco), dono = !l ? '' : meu(l) ? (locais().length > 1 ? `Jogador ${(l.local || 0) + 1}` : 'Você') : l.dono ? l.dono.nome : 'Ajudante';
        return l ? `<button class="lugar ${meu(l) ? 'meu' : ''} ${l.dono ? '' : 'robo'}" style="--cor:${CORES[i]}" data-a="bonecos" data-i="${i}" data-f="lugar-${i}" ${posso(l) ? '' : 'disabled'} aria-label="${esc(dono)}: ${esc(b.nome)}, ${esc(b.bicho)}${posso(l) ? '. Trocar boneco' : ''}">${D.filetes()}<span class="rosto">${ic.rosto(b.id)}</span><span class="quem"><small>${l.dono ? '' : D.sinal('ajudante')}${esc(dono)}</small><b style="--tam:${b.nome.length < 7 ? 1.7 : b.nome.length < 8 ? 1.5 : 1.3}rem">${esc(b.nome)}</b><i>${esc(JEITOS[b.jeito].nome)}</i></span>${posso(l) ? '<span class="troca">trocar</span>' : ''}</button>`
          : `<div class="lugar vago" style="--cor:${CORES[i]}">${D.filetes()}<span class="quem"><b>Vago</b><i>${chefe ? 'chame um ajudante' : 'quem chegar, entra'}</i></span></div>`;
      }).join('')}</section>`);
  }

  // ================= janelas =================
  const pilha = []; let ouvindo = null; // {q, a, c}: a etiqueta que espera uma tecla
  function abre(id, o) {
    if (pilha.some(j => j.id === id)) return; if (!pilha.length) ultimoFoco = document.activeElement?.dataset?.f;
    const n = el('div', 'veu ' + (o.classe || '')); n.innerHTML = `<section class="janela" role="dialog" aria-modal="true" aria-label="${esc(o.titulo)}"><header><h2>${esc(o.titulo)}</h2><button class="redondo fecha" data-a="fecha" data-f="fecha" aria-label="Fechar">${D.sinal('fechar')}</button></header><div class="corpo" data-rola="corpo" tabindex="0"></div><footer></footer></section>`;
    const j = { id, o, n, corpo: n.querySelector('.corpo'), pe: n.querySelector('footer') }; pilha.push(j); tJan.append(n); redesenha(j); trava(); n.addEventListener('pointerdown', e => { if (e.target === n) fecha(); });
    const c = n.querySelector('.escolhido') || n.querySelector('.principal') || focaveis(j.corpo).find(x => x !== j.corpo) || j.corpo; c.focus({ preventScroll: true }); som && tenta(() => som.evento({ t: 'janela', on: 1 }));
  }
  const redesenha = j => { pinta(j.corpo, j.o.corpo()); pinta(j.pe, j.o.pe?.() || ''); j.pe.hidden = !j.pe.innerHTML; };
  function trava() { const on = pilha.length > 0; for (const n of [tMesa, tJogo, tFim]) n.inert = on; pilha.forEach((j, i) => { j.n.inert = i < pilha.length - 1; }); cls(R, 'com-janela', on); toque.mostra(!on && modo === 'jogo'); }
  function fecha(id) {
    const i = id ? pilha.findIndex(j => j.id === id) : pilha.length - 1; if (i < 0) return; const [j] = pilha.splice(i, 1); j.n.remove(); trava(); j.o.aoFechar?.(); tenta(() => som?.evento({ t: 'janela', on: 0 }));
    if (pilha.length) foca(focaveis(pilha.at(-1).n)[1]); else if (modo !== 'jogo') { const r = raizFoco(), l = focaveis(r); foca(l.find(n => n.dataset.f === ultimoFoco) || r.querySelector('.comecar,.principal') || l[0]); } else document.activeElement?.blur?.();
  }
  const fechaTudo = () => { while (pilha.length) fecha(); };
  const tecla = (...t) => t.map(k => `<kbd>${k}</kbd>`).join('');
  const J = {
    mapa() {
      abre('mapa', { titulo: 'Para onde vamos?', classe: 'mapao', corpo: () => {
        const F = faseDe(cena.mesa.fase), aqui = paradaDe(F), tema = vista || aqui, ids = paradas(), R1 = D.rota(ids), T = lugarDe(tema), t3 = t => t === 'semfim' ? 0 : lista.filter(f => paradaDe(f) === t).length * 3;
        return `<nav class="rota" aria-label="Rota da viagem">${R1.svg}${ids.map((t, i) => `<button class="parada ${t === tema ? 'vista escolhido' : ''}" data-a="parada" data-t="${t}" data-f="parada-${t}" aria-pressed="${t === tema}" style="left:${R1.pos[i][0].toFixed(2)}%;top:${R1.pos[i][1].toFixed(2)}%" aria-label="${esc(lugarDe(t).nome)}${t3(t) ? `, ${total(t)} de ${t3(t)} estrelas` : ''}${t === aqui ? ', o time está aqui' : ''}"><span class="emb">${D.parada(t)}</span><b>${esc(lugarDe(t).nome)}</b>${t3(t) ? `<small>${D.estrela(true)}${total(t)}/${t3(t)}</small>` : ''}${t === aqui ? `<i class="time">${D.sinal('caminhao')}</i>` : ''}</button>`).join('')}</nav>
          <section class="guia" aria-label="Fases de ${esc(T.nome)}"><h3>${esc(T.nome)}</h3><p>${esc(T.texto)}</p><div class="fases" data-rola="guia">${fasesHtml(lista.filter(f => paradaDe(f) === tema), 'm-')}</div>${eu.lider ? '' : `<p class="so-olha">${esc(eu.quem || 'Quem conduz')} escolhe a fase.</p>`}</section>`;
      } });
    },
    bonecos(i) {
      const l = () => lugares()[i], b0 = l()?.boneco; let olha = b0; const j = {
        titulo: 'Quem vai para a cozinha?', classe: 'larga',
        corpo: () => {
          const cur = BONECOS.find(b => b.id === olha) || BONECOS[0], J1 = JEITOS[cur.jeito]; return `<div class="escala"><div class="turma" role="listbox" aria-label="Cozinheiros">${BONECOS.map(b => { const de = lugares().findIndex((x, k) => x && k !== i && x.boneco === b.id); return `<button class="gente-b ${b.id === l()?.boneco ? 'escolhido' : ''}" data-a="escolhe" data-b="${b.id}" data-f="b-${b.id}" role="option" aria-selected="${b.id === l()?.boneco}" style="--cor:${CORES[i]}"><span class="rosto">${ic.rosto(b.id)}</span><b>${esc(b.nome)}</b>${de >= 0 ? `<i class="ja" style="--cor:${CORES[de]}">${de + 1}</i>` : ''}</button>`; }).join('')}</div>
          <aside class="ficha" style="--cor:${CORES[i]}"><span class="rosto">${ic.rosto(cur.id)}</span><h3>${esc(cur.nome)}</h3><p class="bicho">${esc(cur.bicho)}</p><div class="jeitinho"><span>${D.sinal({ folego: 'corre', maos: 'faca', brasa: 'chama', calma: 'extintor', carisma: 'sinal' }[cur.jeito] || 'jeito')}</span><div><b>${esc(J1.nome)}</b><p>${esc(J1.texto)}</p></div></div></aside></div>`;
        },
        pe: () => `<button class="bt principal" data-a="fecha" data-f="pronto">Pronto</button>`,
      };
      j.olha = b => { if (b !== olha) { olha = b; redesenha(pilha.find(x => x.o === j)); } }; j.lugar = i; abre('bonecos', j);
    },
    pausa() {
      pede({ t: 'pausa', v: true });
      abre('pausa', { titulo: eu.sozinho === false || !eu.lider || eu.sala ? 'Um respiro' : 'Pausa', classe: 'estreita', aoFechar: () => pede({ t: 'pausa', v: false }),
        corpo: () => `${eu.sala ? '<p class="nota-j">A cozinha dos outros continua andando.</p>' : ''}<div class="menu-j"><button class="bt principal" data-a="fecha" data-f="continua">Continuar</button><button class="bt" data-a="ajuda" data-f="ajuda">Como se joga</button><button class="bt" data-a="receitas" data-f="receitas">Receitas da fase</button><button class="bt" data-a="ajustes" data-f="ajustes">Ajustes</button>${controles ? '<button class="bt" data-a="controles" data-f="controles">Controles</button>' : ''}${eu.lider ? '<button class="bt" data-a="confirma" data-q="denovo" data-f="denovo">Recomeçar a fase</button><button class="bt" data-a="confirma" data-q="mesa" data-f="mesa">Voltar à mesa</button>' : ''}<button class="bt" data-a="sair" data-f="sair">Sair do jogo</button></div>` });
    },
    receitas() { const f = faseDe(faseAtual) || faseObj; abre('receitas', { titulo: 'Receitas da fase', corpo: () => `<ul class="receitas">${(f?.pratos || []).map(p => `<li><span class="foto">${ic.prato(p)}</span><div><b>${esc(PRATOS[p].nome)}</b><p>${esc(receitaTexto(p))}</p></div><div class="receita">${receitaHtml(p, ic)}</div><span class="preco">${PRATOS[p].preco}</span></li>`).join('')}</ul>` }); },
    ajuda() {
      const tc = (q, a) => { const t = controles?.mapas[q][a] || [], m = t.length && controles.principal(t), l = m === t[0] ? t : [m, ...t.filter(c => c !== m)]; return t.length ? l.slice(0, 2).map(c => tecla(esc(controles.nomeDe(c)))).join('ou') : '<i class="sem">nenhuma</i>'; }, segura = q => `segure ${tc(q, 'u')}, solte`, anda = q => ['cima', 'esq', 'baixo', 'dir'].map(a => tc(q, a)).join('');
      const linhas = [['mao', 'Pegar e largar', tc(0, 'p'), tc(1, 'p'), 'A'], ['faca', 'Usar a estação', tc(0, 'u'), tc(1, 'u'), 'X'], ['arremessa', 'Arremessar', segura(0), segura(1), 'X'], ['corre', 'Correr', tc(0, 'd'), tc(1, 'd'), 'B'], ['sinal', 'Pedir algo ao time', tc(0, 's'), tc(1, 's'), 'Y'], ['jeito', 'Jeitinho', tc(0, 'j'), tc(1, 'j'), 'RB']];
      abre('ajuda', { titulo: 'Como se joga', classe: 'larga', corpo: () => `
        <ol class="passos-a"><li>${D.sinal('relogio')}<p>Leia o pedido no varal. Cada bloco vai junto para a mesma panela.</p></li><li>${D.sinal('faca')}<p>Prepare, cozinhe e monte no prato limpo.</p></li><li>${D.sinal('entrega')}<p>Entregue rápido. Seguidas valem mais, e enchem o jeitinho.</p></li><li>${D.sinal('chama')}<p>Passou do ponto, pega fogo. O extintor resolve.</p></li></ol>
        <table class="teclas"><thead><tr><th></th><th>Teclado e mouse</th><th>Segundo no teclado</th><th>Controle</th></tr></thead><tbody><tr><th>${D.sinal('movel')}Andar</th><td>${anda(0)}</td><td>${anda(1)}</td><td>analógico</td></tr>${linhas.map(l => `<tr><th>${D.sinal(l[0])}${l[1]}</th><td>${l[2]}</td><td>${l[3]}</td><td><kbd class="bola b${l[4]}">${l[4]}</kbd></td></tr>`).join('')}</tbody></table>
        <h3 class="sub-a">Truques da estrada</h3>
        <ul class="passos-a"><li>${D.sinal('cama')}<p><b>Cama elástica.</b> Pise e voe para onde a seta aponta, com tudo na mão. Comida jogada nela também voa.</p></li><li>${D.sinal('redemoinho')}<p><b>Redemoinho.</b> O caminho aparece no chão antes. Ele carrega gente e leva comida solta; prato e panela ficam.</p></li><li>${D.sinal('lenha')}<p><b>Fogão a lenha.</b> Sem lenha, a panela só espera. Pegue na pilha e ponha no fogão, ou arremesse.</p></li><li>${D.sinal('geada')}<p><b>Geada.</b> O chão claro vira sabão. Solte o passo antes da curva.</p></li></ul>
        <p class="nota-j">No toque, encoste o dedo à esquerda para andar. À direita, cada botão mostra o que vai fazer. Comida e lenha se arremessam; prato e panela, não. Com o mouse, o arremesso vai para onde o ponteiro estiver. Esc abre a pausa.</p>`, pe: () => controles ? '<button class="bt" data-a="controles" data-f="controles">Trocar os controles</button><button class="bt principal" data-a="fecha" data-f="ok">Entendi</button>' : '' });
    },
    ajustes() {
      const chave = (k, t, d) => `<button class="chave ${cfg[k] ? 'on' : ''}" role="switch" aria-checked="${!!cfg[k]}" data-a="chave" data-k="${k}" data-f="chave-${k}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`, vol = (k, t, s) => `<label class="volume">${D.sinal(s)}<b>${t}</b><input type="range" min="0" max="100" step="1" value="${Math.round(cfg[k] * 100)}" data-vol="${k}" data-f="vol-${k}" style="--v:${Math.round(cfg[k] * 100)}%"><output>${Math.round(cfg[k] * 100)}</output></label>`;
      abre('ajustes', { titulo: 'Ajustes', corpo: () => `${vol('musica', 'Música', 'musica')}${vol('efeitos', 'Efeitos', 'som')}<div class="linha-m qual"><span class="rot">Imagem</span><div class="escolhas">${Object.entries(QUAL).map(([k, v]) => `<button data-a="qualidade" data-v="${k}" data-f="q-${k}" class="${cfg.qualidade === k ? 'on' : ''}" aria-pressed="${cfg.qualidade === k}">${v}</button>`).join('')}</div></div>${chave('tremor', 'Tremor da câmera', 'Nas batidas e no fogo.')}${chave('contraste', 'Contraste reforçado', 'Fundos lisos e contornos mais fortes.')}${chave('calmo', 'Menos movimento', 'Tira os pulos e tremores da tela.')}${controles ? '<button class="bt vai-controles" data-a="controles" data-f="controles">Trocar os controles</button>' : ''}` });
    },
    /* cada etiqueta é uma tecla ou botão do mouse. Clicou nela, a próxima tecla ou clique entra no lugar. Repetir em várias ações é permitido de propósito */
    controles() {
      const NOMES = [['cima', 'movel', 'Andar para cima'], ['baixo', 'movel', 'Andar para baixo'], ['esq', 'movel', 'Andar para a esquerda'], ['dir', 'movel', 'Andar para a direita'], ['p', 'mao', 'Pegar e largar'], ['u', 'faca', 'Usar e arremessar'], ['d', 'corre', 'Correr'], ['s', 'sinal', 'Pedir algo ao time'], ['j', 'jeito', 'Jeitinho']];
      const { nomeDe, FAZEM, CABEM } = controles, M = () => controles.mapas, ouve = (q, a, c) => ouvindo && ouvindo.q === q && ouvindo.a === a && ouvindo.c === c;
      const etq = (q, a, c, n) => `<button class="tc ${ouve(q, a, c) ? 'ouve' : ''} ${c ? '' : 'mais'}" data-a="ouve" data-q="${q}" data-k="${a}" data-c="${c}" data-f="tc-${q}-${a}-${c}" aria-label="${esc(n)}: ${c ? esc(nomeDe(c)) + '. Trocar' : 'pôr mais uma tecla'}">${ouve(q, a, c) ? 'aperte…' : c ? esc(nomeDe(c)) : '+'}</button>`;
      const cel = (q, a, n) => `<td><div class="tcs">${M()[q][a].map(c => etq(q, a, c, n)).join('')}${M()[q][a].length < CABEM ? etq(q, a, '', n) : ''}</div></td>`;
      const varias = () => { const n = {}; for (const a of FAZEM) for (const c of M()[0][a]) n[c] = (n[c] || 0) + 1; return Object.keys(n).filter(c => n[c] > 1).map(nomeDe); };
      abre('controles', { titulo: 'Controles', classe: 'larga', aoFechar: () => { ouvindo = null; },
        corpo: () => { const v = varias(); return `<p class="nota-j">Clique numa etiqueta e aperte a tecla ou o botão do mouse que você quer. O mesmo botão pode ficar em várias ações: o jogo escolhe pelo que está na sua mão e na sua frente.</p>
          <table class="teclas troca-t"><thead><tr><th></th><th>Teclado e mouse</th><th>Segundo no teclado</th></tr></thead><tbody>${NOMES.map(([a, s, n]) => `<tr><th>${D.sinal(s)}${n}</th>${cel(0, a, n)}${cel(1, a, n)}</tr>`).join('')}</tbody></table>
          ${v.length ? `<p class="nota-j"><b>${esc(v.join(', '))}</b> faz mais de uma coisa. Toque rápido pega, põe e larga. Segure para cortar, socar, lavar ou apagar o fogo. Com comida na mão, segure, aponte com o mouse e solte: ela vai para onde o ponteiro estiver.</p>` : ''}`; },
        pe: () => ouvindo ? `<p class="ouvindo" role="status">${esc(ouvindo.erro || 'Aperte a tecla ou o botão do mouse. Esc cancela.')}</p>${ouvindo.c ? '<button class="bt" data-a="tira" data-f="tira">Tirar esta</button>' : ''}<button class="bt" data-a="desiste" data-f="desiste">Cancelar</button>`
          : `<button class="bt" data-a="tcPadrao" data-f="tcPadrao" ${controles.ehPadrao(M()) ? 'disabled' : ''}>Voltar ao padrão</button><button class="bt" data-a="tcMouse" data-f="tcMouse">Jogar com o mouse</button><button class="bt principal" data-a="fecha" data-f="pronto">Pronto</button>` });
    },
    confirma(k) {
      const C = { denovo: ['Recomeçar a fase?', 'Os pontos deste turno se perdem.', 'Recomeçar'], mesa: ['Voltar à mesa?', eu.sala ? 'O turno acaba para todo mundo.' : 'Os pontos deste turno se perdem.', 'Voltar à mesa'], sair: ['Sair do jogo?', modo === 'jogo' && eu.sala ? 'O time segue com um ajudante no seu lugar.' : 'A cozinha fica esperando você voltar.', 'Sair'] }[k];
      abre('confirma', { titulo: C[0], classe: 'estreita', corpo: () => `<p class="grande">${C[1]}</p>`, pe: () => `<button class="bt" data-a="fecha" data-f="fica">Ficar</button><button class="bt principal perigo" data-a="faz" data-q="${k}" data-f="vai">${C[2]}</button>` });
    },
  };

  // ================= ações =================
  const refazC = () => { const j = pilha.find(x => x.id === 'controles'); if (j) redesenha(j); }, poeC = m => { ouvindo = null; controles.poe(m); refazC(); };
  const A = {
    ouve: d => { ouvindo = { q: +d.q, a: d.k, c: d.c }; refazC(); }, desiste: () => { ouvindo = null; refazC(); }, tira: () => poeC(controles.troca(controles.mapas, ouvindo.q, ouvindo.a, ouvindo.c, null)),
    tcPadrao: () => poeC(controles.padrao()), tcMouse: () => poeC(controles.comMouse(controles.mapas)),
    mapa: () => J.mapa(), acorda: () => {}, passa: d => { const l = paradas(); vista = l[lim(l.indexOf(vista || paradaDe(faseDe(cena.mesa.fase))) + +d.n, 0, l.length - 1)]; mesa(); },
    // por tecla ou controle, escolher a parada já leva o foco às fases dela
    parada: d => { vista = d.t; mesa(); const j = pilha.find(x => x.id === 'mapa'); if (j) { redesenha(j); if (html.classList.contains('cqq-tecla')) foca(j.n.querySelector('.guia .fase.on:not([disabled]),.guia .fase:not([disabled])')); } },
    fase: d => { pede({ t: 'fase', id: d.id }); fecha('mapa'); }, dificuldade: d => pede({ t: 'dificuldade', v: d.v }),
    aj: d => pede({ t: 'ajudantes', n: lim(ajudantes().length + +d.n, 0, 6), nivel: cena.mesa.nivel ?? ajudantes()[0]?.bot ?? 1 }), nivel: () => pede({ t: 'ajudantes', n: ajudantes().length, nivel: ((cena.mesa.nivel ?? ajudantes()[0]?.bot ?? 1) + 1) % 3 }),
    local: d => pede({ t: 'local', n: +d.n, v: +d.n }), comecar: () => pede({ t: 'comecar' }), bonecos: d => J.bonecos(+d.i), escolhe: d => { const j = pilha.find(x => x.id === 'bonecos'); pede({ t: 'boneco', lugar: j.o.lugar, boneco: d.b }); j.o.olha(d.b); },
    fecha: () => fecha(), ajuda: () => J.ajuda(), ajustes: () => J.ajustes(), controles: () => J.controles(), receitas: () => J.receitas(), sair: () => J.confirma('sair'), confirma: d => J.confirma(d.q),
    faz: d => { fechaTudo(); pede({ t: d.q }); }, mesa: () => pede({ t: 'mesa' }), denovo: () => pede({ t: 'denovo' }), proxima: () => pede({ t: 'proxima' }),
    qualidade: d => { cfg.qualidade = d.v; aplica(); pede({ t: 'qualidade', v: d.v }); redesenha(pilha.at(-1)); },
    chave: d => { cfg[d.k] = !cfg[d.k]; aplica(); if (d.k === 'tremor') pede({ t: 'tremor', v: cfg.tremor }); redesenha(pilha.at(-1)); },
  };
  R.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; tenta(() => som?.acorda()); tenta(() => som?.evento({ t: 'clique' })); A[b.dataset.a]?.(b.dataset); });
  R.addEventListener('input', e => { const k = e.target.dataset.vol; if (!k) return; const v = +e.target.value; cfg[k] = v / 100; e.target.style.setProperty('--v', v + '%'); e.target.nextElementSibling.textContent = v; aplica(); });
  const espia = e => { const b = e.target.closest?.('.gente-b'); if (b) pilha.find(j => j.id === 'bonecos')?.o.olha(b.dataset.b); }; R.addEventListener('focusin', espia); R.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') espia(e); });

  // ================= teclado e controle nos menus =================
  const noMenu = () => pilha.length > 0 || modo === 'mesa' || modo === 'fim', aparelho = k => { html.classList.toggle('cqq-tecla', k !== 'mouse'); html.classList.toggle('cqq-pad', k === 'pad'); };
  const raizFoco = () => pilha.at(-1)?.n || (modo === 'fim' ? tFim : tMesa);
  function rumo(dx, dz) { const a = document.activeElement; if (dz && a?.classList.contains('corpo')) { const y = a.scrollTop; a.scrollTop += dz * 60; if (a.scrollTop !== y) return; } anda(raizFoco(), dx, dz); }
  function volta() { if (carregou === 'on') return; if (pilha.length) fecha(); else if (modo === 'jogo') J.pausa(); else if (modo === 'fim') eu.lider ? pede({ t: 'mesa' }) : J.confirma('sair'); else if (modo === 'mesa' && vista) { vista = null; mesa(); } }
  const RUMO = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  /* esperando uma tecla: nada mais ouve. Só os botões Tirar e Cancelar continuam clicáveis */
  let engole = '', ponteiro = 'mouse'; const para = e => { e.preventDefault(); e.stopImmediatePropagation(); }, livre = e => !!e.target?.closest?.('[data-a="tira"],[data-a="desiste"]');
  function ouviu(c) {
    const o = ouvindo; if (!controles.serve(c)) { o.erro = 'Essa o navegador ou o Telão já usam. Escolha outra, ou Esc para cancelar.'; return refazC(); }
    poeC(controles.troca(controles.mapas, o.q, o.a, o.c, c)); foca(pilha.at(-1)?.n.querySelector(`[data-f="tc-${o.q}-${o.a}-${c}"]`));
  }
  addEventListener('keydown', e => { if (!ouvindo) return; para(e); if (e.repeat) return; engole = e.code; if (e.code === 'Escape') A.desiste(); else ouviu(e.code); }, true);
  addEventListener('keyup', e => { if (engole && engole === e.code) { engole = ''; para(e); } }, true);
  addEventListener('pointerdown', e => { ponteiro = e.pointerType; engole = ''; if (ouvindo && !livre(e)) { e.stopImmediatePropagation(); if (ponteiro === 'touch') { A.desiste(); engole = 'clique'; } } }, true);
  addEventListener('mousedown', e => { if (!ouvindo || ponteiro === 'touch' || livre(e)) return; para(e); engole = 'clique'; ouviu('Mouse' + e.button); }, true);
  addEventListener('mouseup', e => { if (engole === 'clique' && e.button) { engole = ''; para(e); } }, true);
  addEventListener('click', e => { if (engole === 'clique') { engole = ''; para(e); } }, true);
  addEventListener('keydown', e => {
    jogo.aparelho('teclado');
    if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) { aparelho('teclado'); volta(); } return; }
    if (!noMenu() || e.ctrlKey || e.metaKey || e.altKey) return; const r = RUMO[e.code];
    if (r) { e.preventDefault(); aparelho('teclado'); rumo(...r); } else if (e.code === 'Tab') aparelho('teclado');
    else if ((e.code === 'Enter' || e.code === 'Space') && !raizFoco().contains(document.activeElement)) { e.preventDefault(); aparelho('teclado'); foca(raizFoco().querySelector('.comecar,.principal') || focaveis(raizFoco())[0]); }
  }, true);
  addEventListener('pointerdown', e => { aparelho('mouse'); if (e.pointerType === 'mouse') jogo.aparelho('teclado'); }, true);
  addEventListener('keyup', e => { if (pilha.length && e.code === 'Tab') { const t = pilha.at(-1).n; if (!t.contains(document.activeElement)) foca(focaveis(t)[0]); } });
  const pads = {};
  function lePads(agora) {
    requestAnimationFrame(lePads); const l = navigator.getGamepads?.(); if (!l) return;
    for (const g of l) {
      if (!g?.connected || g.buttons.length < 6) continue; const s = pads[g.index] ||= { b: g.buttons.map(b => b.pressed), t: 0, r: '' }, B = i => !!g.buttons[i]?.pressed, toca = i => B(i) && !s.b[i]; if (g.buttons.some(b => b.pressed)) jogo.aparelho('pad');
      if (toca(9)) { aparelho('pad'); volta(); } else if (noMenu()) {
        const x = B(15) ? 1 : B(14) ? -1 : Math.abs(g.axes[0]) > .55 ? Math.sign(g.axes[0]) : 0, z = B(13) ? 1 : B(12) ? -1 : Math.abs(g.axes[1]) > .55 ? Math.sign(g.axes[1]) : 0, r = z ? '0,' + z : x ? x + ',0' : '';
        if (r && (r !== s.r || agora > s.t)) { s.t = agora + (r !== s.r ? 380 : 120); aparelho('pad'); rumo(...r.split(',').map(Number)); } s.r = r;
        const c = pilha.at(-1)?.corpo; if (c && Math.abs(g.axes[3] || 0) > .3) c.scrollTop += g.axes[3] * 14;
        if (toca(0)) { aparelho('pad'); const a = document.activeElement; raizFoco().contains(a) && a !== document.body ? a.click() : rumo(1, 0); } else if (toca(1)) { aparelho('pad'); volta(); }
      }
      s.b = g.buttons.map(b => b.pressed);
    }
  }
  requestAnimationFrame(lePads);

  // som preso até a primeira tecla ou toque: só avisa se a trava durar, e quem joga só no controle fica sabendo
  const tSom = q('.liga-som'); let presoDesde = 0;
  if (som?.estado) setInterval(() => {
    const preso = tenta(() => som.estado().precisaToque, false) && carregou !== 'on', t = performance.now(); if (!preso) presoDesde = 0; else presoDesde ||= t; const on = preso && t - presoDesde > 1200; if (tSom.hidden === on) tSom.hidden = !on;
    if (on) txt(tSom.lastChild, document.documentElement.classList.contains('cqq-toque') ? 'Toque aqui para ligar o som' : 'Aperte uma tecla para ligar o som');
  }, 400);

  // ================= API =================
  let faseAtual = null, faseObj = null, escondeCarga = 0;
  function vai(m) {
    if (m === modo) return; modo = m; fechaTudo(); R.dataset.modo = m; for (const [n, k] of [[tMesa, 'mesa'], [tJogo, 'jogo'], [tFim, 'fim']]) { cls(n, 'on', k === m); }
    if (m !== 'fim') { fim.fecha(); pinta(tFim, ''); } if (m === 'jogo') { jogo.zera(); jogo.mede(); document.activeElement?.blur?.(); } toque.mostra(m === 'jogo');
  }
  return {
    cena(c, quem) {
      cena = c || cena; if (quem != null) eu = typeof quem === 'object' ? { lider: true, ...quem } : { id: quem, lider: c.lider == null || c.lider === quem }; const antes = modo; vai(cena.modo); if (modo === 'jogo') jogo.espera((eu.carregando || []).filter(Boolean));
      if (modo === 'mesa') { if (faseAtual !== cena.mesa?.fase) { faseAtual = cena.mesa?.fase; vista = null; } mesa(); if (antes !== 'mesa' && !pilha.length && html.classList.contains('cqq-tecla')) foca(tMesa.querySelector('.comecar')); for (const j of pilha) if (j.id === 'bonecos' || j.id === 'mapa') redesenha(j); }
      if (modo === 'fim' && fim.mostra(cena, eu) && html.classList.contains('cqq-tecla')) foca(tFim.querySelector('.principal'));
    },
    quadro(estado, fase, ids, projeta) { if (modo !== 'jogo') return; faseObj = fase; faseAtual = fase.id; jogo.quadro(estado, fase, ids, projeta); },
    evento(ev, estado) { if (modo === 'jogo') jogo.evento(ev, estado); },
    carregando(f, texto) {
      clearTimeout(escondeCarga); if (texto === null || f == null) { carregou = false; cls(tCar, 'on', false); return; }
      carregou = 'on'; cls(tCar, 'on', true); const k = lim(f); tra(tCar.querySelector('.estrada i'), `scaleX(${k.toFixed(3)})`); tra(tCar.querySelector('.estrada span'), `translateX(${(k * 100).toFixed(1)}%)`); txt(tCar.querySelector('p'), texto || 'Acendendo o fogo'); tCar.setAttribute('aria-valuenow', Math.round(k * 100));
    },
    aviso(t) { const n = el('div', 'recado'); n.textContent = t; tRec.append(n); while (tRec.children.length > 3) tRec.firstChild.remove(); setTimeout(() => { n.classList.add('sai'); setTimeout(() => n.remove(), 300); }, 2600 + t.length * 35); },
    erro(t) { fecha('erro'); this.carregando(1, null); abre('erro', { titulo: 'A panela entornou', classe: 'estreita', corpo: () => `<p class="grande">${esc(t)}</p>`, pe: () => `${modo && modo !== 'mesa' && eu.lider ? '<button class="bt" data-a="faz" data-q="mesa" data-f="mesa">Voltar à mesa</button>' : ''}<button class="bt principal" data-a="fecha" data-f="ok">Entendi</button>` }); },
    aoPedir(fn) { pedido = fn; if (!cfg.tremor) pede({ t: 'tremor', v: false }); if (cfg.qualidade !== 'auto') pede({ t: 'qualidade', v: cfg.qualidade }); },
    toque(fn) { toque.aoTocar(fn); },
    ocupada: () => pilha.length > 0 || modo !== 'jogo', abre: (k, v) => J[k]?.(v), volta, margens: () => jogo.margens(), ajustes: () => ({ ...cfg }),
  };
}
