// Tela da partida: tudo por cima do mundo. Regra da casa: por quadro só transform e opacity, e o resto só quando muda.
import { PRATOS, INGREDIENTES, ESTACOES, PREPAROS, VASILHAS, JEITOS, BONECOS } from '../regras/dados.js';
import * as D from './desenhos.js';
import { el, txt, cls, tra, opa, pinta, esc, num, lim, tenta, receitaHtml, paradinho } from './util.js';

const JEITO_DE = Object.fromEntries(BONECOS.map(b => [b.id, b.jeito]));
const AMB = {
  mare: ['mare', 'A água vai subir', 'A água subiu'], vento: ['vento', 'Vem ventania', 'Segura o chapéu'], escuro: ['escuro', 'Túnel à frente', 'Escureceu'], balanco: ['balanco', 'O barco vai virar de lado', 'Balançou'],
  movel: ['movel', 'A cozinha vai se mexer', 'Olha o vão'], bonde: ['movel', 'Lá vem o bonde', 'Sai da frente'], separa: ['movel', 'Os vagões vão se soltar', 'Vagões soltos'], gira: ['movel', 'O palco vai girar', 'Girando'], atropela: ['movel', 'Sai do trilho', 'Sai do trilho'],
  redemoinho: ['redemoinho', 'Lá vem redemoinho', 'Segura a comida'], geada: ['geada', 'Vai gear: chão liso', 'Chão liso'],
};
const ERRO = { prato: 'Ninguém pediu esse', sujo: 'Prato sujo não vai', queimado: 'Queimou, refaz' };
const HUMOR = [
  '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#38b45c" stroke="#1c1250" stroke-width="3.4"/><path d="M13 15v2M27 15v2M12 23c4 7 12 7 16 0" fill="none" stroke="#1c1250" stroke-width="3.6" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M20 2 38 20 20 38 2 20Z" fill="#ffcf24" stroke="#1c1250" stroke-width="3.4" stroke-linejoin="round"/><path d="M14 16v2M26 16v2M14 25h12" fill="none" stroke="#1c1250" stroke-width="3.6" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M20 0l5 7 8-3 0 9 7 5-7 5 1 9-9-2-5 8-5-8-9 2 1-9-7-5 7-5 0-9 8 3Z" fill="#e8321c" stroke="#1c1250" stroke-width="3" stroke-linejoin="round"/><path d="M20 10v11" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="28" r="3" fill="#fff"/></svg>',
];

export function criaJogo({ raiz, ic, mods, toque, som, controles = null }) {
  raiz.innerHTML = `
    <div class="mundinho"></div>
    <div class="topo">
      <div class="placa tempo" role="timer"><span class="dig"></span><span class="dig"></span><span class="dois">:</span><span class="dig"></span><span class="dig"></span></div>
      <div class="varal"><svg class="corda" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 13 100 1" vector-effect="non-scaling-stroke"/></svg><div class="pedidos"></div></div>
      <div class="placa pontos"><div class="linha"><b class="valor">0</b><span class="combo"></span></div><div class="trilho"><i></i>${[0, 1, 2].map(() => `<span class="meta">${D.estrela(false)}${D.estrela(true)}</span>`).join('')}</div><div class="vidas" title="Três pedidos perdidos em seguida fecham a cozinha">${[0, 1, 2].map(() => `<span>${D.sinal('prato')}${D.sinal('fechar')}</span>`).join('')}</div></div>
    </div>
    <div class="jeitos"></div>
    <div class="faixa" role="status"><span class="fi"></span><span class="ft"></span><span class="fb"><i></i></span></div>
    <div class="contagem"><div class="cartaz"><p class="cf"></p><p class="cd"></p><div class="cp"></div><p class="ck"></p></div><div class="numero"></div></div>`;
  /* as dicas mostram a tecla ou o botão que a pessoa escolheu */
  const tecla1 = a => { const c = controles && controles.principal(controles.mapas[0][a]); return c ? controles.nomeDe(c) : null; }, dica = a => tecla1(a) || 'o botão do jeitinho';
  const comoJoga = () => {
    const k = t => `<kbd>${esc(t)}</kbd>`, anda = ['cima', 'esq', 'baixo', 'dir'].map(tecla1).filter(Boolean).join(' '), p = tecla1('p'), u = tecla1('u'), d = tecla1('d');
    return [anda && k(anda) + ' anda', p && k(p) + (p === u ? ' pega, larga e usa' : ' pega e larga'), u && p !== u && k(u) + ' usa', d && k(d) + ' corre'].filter(Boolean).join(' ');
  };
  const q = s => raiz.querySelector(s), mundinho = q('.mundinho'), tempo = q('.tempo'), digs = [...raiz.querySelectorAll('.dig')], valor = q('.valor'), combo = q('.combo'), trilho = q('.trilho'), vidas = q('.vidas'), enche = q('.trilho>i'), metas = [...raiz.querySelectorAll('.meta')],
    varal = q('.varal'), listaP = q('.pedidos'), jeitos = q('.jeitos'), faixa = q('.faixa'), contagem = q('.contagem'), numero = q('.numero');
  let rem = 16, W = 1280, H = 720, larguraVaral = 600, mostrados = 0, melhor = 0, ultimoT = 0, lento = 0, faseId = null, faixaAte = 0, ultimoMinuto = false, mao = 'teclado', metasK = '', E = null, faseA = null, eus = [], proj = null, arruma = true, areaTopo = 0;
  const ped = new Map(), gente = new Map(), ests = new Map(), lenhas = new Map(), jeit = new Map(), saltos = [], idos = new Set(); // idos: pedidos que o evento já tirou, para o estado atrasado da rede não trazer de volta

  const mede = () => { rem = parseFloat(getComputedStyle(document.documentElement).fontSize); W = innerWidth; H = innerHeight; larguraVaral = varal.clientWidth; areaTopo = q('.topo').offsetHeight; arruma = true; for (const c of ped.values()) c.w = 0; };
  addEventListener('resize', mede);

  // posição no mapa, já contando o móvel que carrega a estação ou o cozinheiro
  const onde = o => o.mv != null && mods.mundoDe ? tenta(() => mods.mundoDe(E, faseA, o), o) || o : o;

  const encurta = t => t.replace('Espere ficar pronto:', 'Espere:').replace('Sirva no prato:', 'Sirva:').replace('no cesto de fritura', 'na fritura').replace(/ e (?=.* e )/g, ', '); // cabe no papel sem reticências
  // ---------- pedidos no varal ----------
  function novoPedido(p) {
    const P = PRATOS[p.prato] || { nome: p.prato }, n = el('article', 'pedido', `<svg class="pregador" viewBox="0 0 16 30" aria-hidden="true"><path d="M3 2h4l1 6 1-6h4l1 26h-5l-1-10-1 10H2Z" fill="#f2b65a" stroke="#1c1250" stroke-width="2" stroke-linejoin="round"/><path d="M1 12h14" stroke="#8a4f1a" stroke-width="3"/></svg>
      <div class="folha"><b class="np">${esc(P.nome)}</b><span class="humor"></span><div class="meio"><span class="foto">${ic.prato(p.prato)}</span><div class="receita">${receitaHtml(p.prato, ic)}</div></div><p class="passo"></p><div class="pac"><i></i></div></div><span class="carimbo"></span>`);
    const h = [...String(p.id)].reduce((a, c) => a + c.charCodeAt(0), 0); n.dataset.papel = h % 4; n.style.setProperty('--gira', ['-1.2deg', '.9deg', '-.5deg', '1.3deg'][h % 4]);
    listaP.append(n); arruma = true;
    return { n, w: 0, passo: n.querySelector('.passo'), pac: n.querySelector('.pac i'), humor: n.querySelector('.humor'), nivel: -1, f: -1, saiu: 0 };
  }
  function tiraPedido(id, jeito) { const c = ped.get(id); if (!c || c.saiu) return; c.saiu = 1; ped.delete(id); if (jeito) idos.add(id); arruma = true; c.n.classList.add(jeito || 'some'); c.n.querySelector('.carimbo').textContent = jeito === 'entregue' ? 'Saiu!' : jeito === 'perdido' ? 'Desistiu' : ''; setTimeout(() => c.n.remove(), jeito ? 750 : 250); }
  function pedidos(L, passos) {
    L = L.filter(p => !idos.has(p.id));
    for (const p of L) {
      let c = ped.get(p.id); if (!c) ped.set(p.id, c = novoPedido(p));
      const f = lim(p.resta / (p.total || 1)), n = f > .5 ? 0 : f > .22 ? 1 : 2;
      if (Math.abs(f - c.f) > .003) { c.f = f; tra(c.pac, `scaleX(${f.toFixed(3)})`); }
      if (n !== c.nivel) { c.nivel = n; c.n.dataset.nivel = n; c.humor.innerHTML = HUMOR[n]; }
      if (passos) { const t = encurta(mods.proximo ? tenta(() => mods.proximo(E, faseA, p), '') || '' : ''); if (txt(c.passo, t)) { cls(c.passo, 'tem', t); cls(c.passo, 'lenha', /lenha/.test(t)); c.w = 0; arruma = true; } }
    }
    if (ped.size !== L.length) for (const id of [...ped.keys()]) if (!L.some(p => p.id === id)) tiraPedido(id);
    if (!arruma) return; arruma = false;
    const l = L.map(p => ped.get(p.id)).filter(Boolean); for (const c of l) if (!c.w) c.w = c.n.offsetWidth;
    const vao = rem * .7, soma = l.reduce((a, c) => a + c.w, 0) + vao * Math.max(0, l.length - 1), k = Math.min(1, larguraVaral / (soma || 1)); let x = (larguraVaral - soma * k) / 2;
    for (const c of l) { tra(c.n, `translate(${x.toFixed(1)}px,0) scale(${k.toFixed(3)})`); x += (c.w + vao) * k; opa(c.n, 1); }
  }

  // ---------- cozinheiros ----------
  const novaGente = c => { const n = el('div', 'cozi', `<div class="balao"></div><div class="nome"><i></i><b></b></div><svg class="bico" viewBox="0 0 24 14"><path d="M2 2H22L12 12Z"/></svg><div class="longe"><span class="rl">${ic.rosto(c.boneco)}</span><svg class="dedo" viewBox="0 0 24 24"><path d="M3 3 21 12 3 21Z"/></svg></div>`); n.style.setProperty('--cor', c.cor); mundinho.append(n); return { n, nome: n.querySelector('.nome b'), balao: n.querySelector('.balao'), dedo: n.querySelector('.dedo'), boneco: c.boneco, cor: c.cor }; };
  const iconeDoSinal = o => {
    if (o === 'ajuda') return D.sinal('gente');
    if (o == null) return D.sinal('sinal'); if (typeof o === 'object') o = o.i || o.prato || o.e || o.t || o.o; const [a, b] = String(o).split(':');
    if (INGREDIENTES[a]) return ic.ing(a, b || 'cru'); if (PRATOS[a]) return ic.prato(a); if (D.temSinal(a)) return D.sinal(a); if (PRATOS[b]) return ic.prato(b); if (INGREDIENTES[b]) return ic.ing(b); return `<b>${esc(o)}</b>`;
  };
  function cozinheiros(L) {
    for (const c of L) {
      let g = gente.get(c.id); if (g && (g.boneco !== c.boneco || g.cor !== c.cor)) { g.n.remove(); gente.delete(c.id); g = null; } if (!g) gente.set(c.id, g = novaGente(c));
      txt(g.nome, c.nome || ''); cls(g.n, 'eu', eus.includes(c.id)); cls(g.n, 'bot', c.bot != null);
      const m = onde(c), P = proj(m.x, c.caiu ? .4 : 1.72 + (c.voo ? Math.sin(Math.PI * c.voo.t) * 1.6 : 0), m.z), b = rem * 1.9, fora = P[2] === false || P[0] < -rem || P[0] > W + rem || P[1] < -rem || P[1] > H + rem; let x = P[0], y = P[1];
      cls(g.n, 'fora', fora);
      if (fora) { x = lim(x, b, W - b); y = lim(y, areaTopo + b, H - b); tra(g.dedo, `rotate(${(Math.atan2(P[1] - y, P[0] - x) * 57.3).toFixed(0)}deg) translateX(${(rem * 1.75).toFixed(0)}px)`); }
      else { x = lim(x, rem * 2, W - rem * 2); y = Math.max(y, areaTopo + rem * (g.k ? 6 : 2.6)); } // nome e balão nunca ficam atrás dos pedidos
      tra(g.n, `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);
      const s = c.sinal && (c.sinal.ate == null || c.sinal.ate > E.t) ? c.sinal.o ?? 'sinal' : null, k = s && JSON.stringify(s); if (k !== g.k) { g.k = k; cls(g.n, 'fala', k); if (k) g.balao.innerHTML = iconeDoSinal(s === 'sinal' ? null : s); }
    }
    if (gente.size !== L.length) for (const [id, g] of gente) if (!L.some(c => c.id === id)) { g.n.remove(); gente.delete(id); }
  }

  // ---------- estações ----------
  const estadoDe = e => {
    if (e.fogo > .02) return ['fogo', e.fogo]; const i = e.item, v = i && VASILHAS[i.t];
    if (v && i.c?.length) { if (i.q >= 2) return ['queimou', 1]; if (i.q > 1.35) return ['corra', (i.q - 1) % 1]; if (i.q >= 1) return ['pronto', 1]; if (e.lenha <= 0) return ['semlenha', 1]; if (i.q > 0) return ['cozinha', i.q]; }
    return e.prog > .005 && e.prog < .999 ? ['faz', e.prog] : null;
  };
  const SELO = { fogo: 'chama', queimou: 'lixo', corra: 'perigo', pronto: 'certo', semlenha: 'semlenha' };
  const GOMOS = 4; // o medidor de lenha tem quatro gomos: conta-se de longe, sem depender da cor
  function medeLenha(e) {
    let g = lenhas.get(e.id); if (!g) { const n = el('div', 'lenha-m', `<div>${D.sinal('lenha')}${'<i></i>'.repeat(GOMOS)}</div>`); mundinho.append(n); lenhas.set(e.id, g = { n, gomos: [...n.querySelectorAll('i')], v: -1 }); }
    const v = e.lenha <= 0 ? 0 : Math.max(1, Math.ceil(e.lenha * GOMOS - .02)); if (v !== g.v) { g.v = v; g.gomos.forEach((q, i) => cls(q, 'on', i < v)); }
    cls(g.n, 'pouca', e.lenha < .2); cls(g.n, 'acabou', e.lenha <= 0); const m = onde(e), P = proj(m.x, .35, m.z + .5); tra(g.n, `translate(${P[0].toFixed(1)}px,${P[1].toFixed(1)}px)`);
  }
  function estacoes(L) {
    for (const e of L) {
      if (e.lenha != null) medeLenha(e);
      const s = estadoDe(e); let g = ests.get(e.id); if (!s) { if (g?.on) { g.on = 0; g.tipo = ''; g.n.style.display = 'none'; } continue; }
      if (!g) { const n = el('div', 'selo', '<div class="cara"></div><div class="barra"><i></i></div>'); mundinho.append(n); ests.set(e.id, g = { n, cara: n.firstChild, i: n.querySelector('i'), on: 0, tipo: '' }); }
      if (!g.on) { g.on = 1; g.n.style.display = ''; }
      if (g.tipo !== s[0]) { g.tipo = s[0]; g.n.dataset.tipo = s[0]; g.cara.innerHTML = SELO[s[0]] ? D.sinal(SELO[s[0]]) : ''; }
      if (s[0] === 'faz' || s[0] === 'cozinha') { const v = Math.round(s[1] * 200) / 200; tra(g.i, `scaleX(${v})`); }
      if (s[0] === 'corra') cls(g.n, 'ja', e.item.q > 1.7);
      const m = onde(e), P = proj(m.x, 1.75, m.z); tra(g.n, `translate(${P[0].toFixed(1)}px,${P[1].toFixed(1)}px)`);
    }
  }

  // ---------- jeitinho ----------
  function medidores(L) {
    const meus = L.filter(c => eus.includes(c.id));
    for (const c of meus) {
      let g = jeit.get(c.id); const J = JEITOS[JEITO_DE[c.boneco]] || { nome: 'Jeitinho' };
      if (g && g.boneco !== c.boneco) { g.n.remove(); jeit.delete(c.id); g = null; }
      if (!g) { const n = el('div', 'medidor', `<div class="medalha"><svg class="anel" viewBox="0 0 80 80"><circle class="fundo" cx="40" cy="40" r="33"/><circle class="nivel" cx="40" cy="40" r="33" pathLength="100"/></svg><span class="rj">${ic.rosto(c.boneco)}</span></div><div class="diz"><b>${esc(J.nome)}</b><span></span></div>`); n.style.setProperty('--cor', c.cor); jeitos.append(n); jeit.set(c.id, g = { n, nivel: n.querySelector('.nivel'), diz: n.querySelector('.diz span'), v: -1, boneco: c.boneco }); }
      const ativo = c.jeitoAte > E.t, v = Math.round(lim(c.jeito || 0) * 50) * 2; if (v !== g.v) { g.v = v; g.nivel.style.strokeDashoffset = 100 - v; }
      cls(g.n, 'cheio', v >= 100 && !ativo); cls(g.n, 'ativo', ativo); txt(g.diz, ativo ? 'Valendo!' : v >= 100 ? (eus.indexOf(c.id) ? 'Pronto para usar' : 'Aperta ' + (mao === 'pad' ? 'RB' : dica('j'))) : 'Enche a cada entrega');
    }
    if (jeit.size !== meus.length) for (const [id, g] of jeit) if (!meus.some(c => c.id === id)) { g.n.remove(); jeit.delete(id); }
  }

  // ---------- textos que saltam ----------
  function salta(texto, x, z, classe = '', y = 1.9) {
    if (!proj || x == null) return; const P = proj(x, y, z); if (P[2] === false) return;
    let n = saltos.find(s => !s._vivo); if (!n) { if (saltos.length > 11) return; n = el('div', 'salto', '<span></span>'); mundinho.append(n); saltos.push(n); }
    n._vivo = true; n.className = 'salto ' + classe; n.firstChild.textContent = texto; n.style.display = ''; tra(n, `translate(${P[0].toFixed(0)}px,${Math.max(areaTopo + rem, P[1]).toFixed(0)}px)`);
    const a = n.firstChild.animate(paradinho() ? [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [{ transform: 'translate(-50%,0) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-60%) scale(1.25)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-70%) scale(1)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-130%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-170%) scale(.9)', opacity: 0 }], { duration: 1250, easing: 'ease-out' });
    a.onfinish = () => { n._vivo = false; n.style.display = 'none'; };
  }
  function mostraFaixa(icone, texto, seg = 2.4, tipo = '') { const t = performance.now(); pinta(faixa.querySelector('.fi'), D.sinal(icone)); txt(faixa.querySelector('.ft'), texto); faixa.dataset.tipo = tipo; cls(faixa, 'on', true); faixaAte = t + seg * 1000; opa(faixa.querySelector('.fb'), 0); }
  function ambiente(agora) {
    const A = mods.ambiente && tenta(() => mods.ambiente(faseA, E.t), null), a = A?.avisos?.[0];
    if (a) { const I = AMB[a.t] || AMB.movel, b = faixa.querySelector('.fb'); if (faixa._qual !== a.t + (a.id ?? '')) { faixa._qual = a.t + (a.id ?? ''); faixa._cheio = 0; }
      if (faixa.dataset.tipo !== 'amb' || faixaAte < agora || faixa._mostra !== a.t) { faixa._mostra = a.t; mostraFaixa(I[0], a.texto || I[1], 1, 'amb'); } faixaAte = agora + 500; if (a.falta != null) { faixa._cheio = Math.max(a.falta, faixa._cheio || 0); opa(b, 1); tra(b.firstChild, `scaleX(${lim(a.falta / faixa._cheio).toFixed(2)})`); } } else faixa._cheio = 0;
  }

  const zera = () => { for (const m of [ped, gente, ests, lenhas, jeit]) { for (const g of m.values()) g.n.remove(); m.clear(); } listaP.innerHTML = ''; idos.clear(); mostrados = 0; melhor = 0; ultimoMinuto = false; cls(faixa, 'on', false); cls(contagem, 'on', false); };
  function abreContagem(f) {
    q('.cf').textContent = f.nome; q('.cd').textContent = f.dica || ''; q('.cp').innerHTML = (f.pratos || []).map(p => `<span>${ic.prato(p)}<small>${esc(PRATOS[p]?.nome || p)}</small></span>`).join('');
    q('.ck').innerHTML = toque.ligado() ? 'Esquerda anda. Os botões mostram o que vão fazer.' : comoJoga(); numero.textContent = ''; cls(contagem, 'on', true);
  }
  return {
    margens: () => ({ topo: q('.topo').offsetTop + areaTopo, base: rem * .8, esq: rem, dir: rem }), // px que o mundo deve deixar livres em volta da cozinha
    melhor: () => melhor, espera(l) { const t = l?.length ? 'Esperando ' + l.join(' e ') : ''; if (t) mostraFaixa('relogio', t, 1e6, 'espera'); else if (faixa.dataset.tipo === 'espera') { faixaAte = 0; faixa.dataset.tipo = ''; cls(faixa, 'on', false); } },
    mede, zera, aparelho(k) { mao = k; },
    quadro(estado, fase, eu, projeta) {
      E = estado; faseA = fase; eus = Array.isArray(eu) ? eu : [eu]; proj = projeta; const agora = performance.now(), dt = Math.min(.1, (agora - ultimoT) / 1000); ultimoT = agora;
      if (faseId !== fase.id + '|' + estado.modo) { faseId = fase.id + '|' + estado.modo; zera(); mede(); }
      const passos = agora - lento > 250; if (passos) lento = agora;
      if (estado.etapa === 'contagem') { if (!contagem._c?.on) abreContagem(fase); } else if (contagem._c?.on && numero.textContent !== 'Já!') cls(contagem, 'on', false);
      // relógio
      const semfim = estado.modo === 'semfim' || !Number.isFinite(estado.resta), s = Math.max(0, Math.ceil(semfim ? estado.t : estado.resta)), m = Math.min(99, s / 60 | 0), ss = s % 60;
      txt(digs[0], m > 9 ? String(m / 10 | 0) : ''); txt(digs[1], String(m % 10)); txt(digs[2], String(ss / 10 | 0)); txt(digs[3], String(ss % 10));
      const fimPerto = !semfim && estado.etapa === 'jogando' && s <= 60; cls(tempo, 'curto', fimPerto); cls(tempo, 'dez', fimPerto && s <= 10);
      if (fimPerto && !ultimoMinuto) { ultimoMinuto = true; if (s > 50) mostraFaixa('relogio', 'Último minuto!', 2.6, 'minuto'); }
      // pontos
      if (mostrados !== estado.pontos) { const d = estado.pontos - mostrados; mostrados = Math.abs(d) < 1 ? estado.pontos : mostrados + d * Math.min(1, dt * 9); txt(valor, num(mostrados)); }
      txt(combo, estado.combo > 1 ? 'x' + estado.combo : ''); cls(combo, 'on', estado.combo > 1);
      const M = semfim ? [] : estado.metas || []; cls(trilho, 'nada', !M[2]); if (cls(vidas, 'on', semfim) || semfim) [...vidas.children].forEach((n, i) => cls(n, 'foi', (estado.seguidos || 0) > i)); if (estado.combo > melhor) melhor = estado.combo;
      if (M[2]) { const k = M.join(); if (k !== metasK) { metasK = k; metas.forEach((n, i) => { n.style.left = M[i] / M[2] * 100 + '%'; }); } tra(enche, `scaleX(${Math.round(lim(mostrados / M[2]) * 250) / 250})`); metas.forEach((n, i) => cls(n, 'on', estado.pontos >= M[i])); }
      pedidos(estado.pedidos || [], passos); cozinheiros(estado.coz || []); estacoes(estado.est || []); if (passos || jeit.size === 0) medidores(estado.coz || []);
      if (passos && estado.etapa === 'jogando') ambiente(agora);
      if (faixaAte && agora > faixaAte) { faixaAte = 0; cls(faixa, 'on', false); }
      toque.quadro(estado, fase, eus[0], dt);
    },
    evento(ev, estado) {
      E = estado || E; const { x, z } = ev, meu = eus.includes(ev.c);
      switch (ev.t) {
        case 'entrega': salta('+' + ((ev.valor || 0) + (ev.gorjeta || 0)), x, z, ev.gorjeta ? 'ouro' : 'verde'); if (ev.combo > 1) setTimeout(() => salta('x' + ev.combo, x, z, 'combo', 2.7), 180); tiraPedido(ev.pedido ?? ev.id, 'entregue'); break;
        case 'errou': if (meu || ev.c == null) salta(ERRO[ev.motivo] || ev.motivo || 'Esse não', x, z, String(ev.motivo || '').length > 18 ? 'frase' : 'vermelho'); break;
        case 'pedido_perdido': tiraPedido(ev.id, 'perdido'); break;
        case 'pronto': salta('Pronto', x, z, 'mini verde', 2.3); break;
        case 'queimou': salta('Queimou!', x, z, 'vermelho'); break;
        case 'lavou': salta('Limpo', x, z, 'mini azul'); break;
        case 'apagou': salta('Ufa!', x, z, 'azul'); break;
        case 'caiu': salta(meu ? 'Opa!' : 'Caiu!', x, z, 'azul'); break;
        case 'atropela': salta('Eita!', x, z, 'vermelho'); break;
        case 'pega_no_ar': salta('Boa!', x, z, 'ouro'); break;
        case 'redemoinho_pega': salta('Levou!', x, z, 'mini azul'); break;
        case 'redemoinho_solta': salta('Caiu aqui', x, z, 'mini azul'); break;
        case 'sem_lenha': if (!ev.apagou) salta('Pouca lenha', x, z, 'mini ouro', 2.3); else mostraFaixa('semlenha', 'Fogão sem lenha', 2.6, 'lenha'); break;
        case 'poe_lenha': salta('Fogo bom', x, z, 'mini ouro', 2.3); break;
        case 'jeito': { const J = JEITOS[ev.j]; salta(J?.nome || 'Jeitinho', x, z, 'ouro jeitao'); break; }
        case 'jeito_cheio': if (meu) salta('Jeitinho pronto', x, z, 'mini ouro', 2.4); break;
        case 'aviso': if (!mods.ambiente) { const I = AMB[ev.o] || AMB.movel; mostraFaixa(I[0], I[1], 2.4, 'amb'); } break;
        case 'tempo': if (ev.resta === 30) mostraFaixa('relogio', 'Trinta segundos', 1.8, 'minuto'); break;
        case 'contagem': if (faseA && !contagem._c?.on) abreContagem(faseA); bate(ev.n); break;
        case 'comeca': if (contagem._c?.on) { bate('Já!'); setTimeout(() => cls(contagem, 'on', false), 650); } break;
      }
      function bate(n) { numero.textContent = n; if (!paradinho()) numero.animate([{ transform: 'scale(1.9) rotate(-6deg)', opacity: 0 }, { transform: 'scale(.92) rotate(2deg)', opacity: 1, offset: .35 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 380, easing: 'ease-out' }); }
    },
  };
}
export { JEITO_DE };
