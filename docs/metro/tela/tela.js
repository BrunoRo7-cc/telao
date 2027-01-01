// Interface do jogo. API em CONTRATO.md; acréscimos em STATUS.md.
import { h, poe, num, contos, sinal, calmo, guarda } from './util.js';
import { icone, bicho, face, fachada } from './icones.js';
import { ponto, gravura } from './pontos-svg.js';
import { ajudantes, ehBem, NIVEIS, ONDE, SIGLA } from './papeis.js';

const NIVEL_BOT = ['fácil', 'normal', 'difícil'];

export function criaTela({ raiz, dados, regras, som }) {
  const { CASAS, BAIRROS, PEOES, REGRAS } = dados;
  const A = ajudantes(dados, regras);
  const S = new Proxy({}, { get: (_, k) => (...a) => { try { return som?.[k]?.(...a); } catch (e) { console.warn('som', k, e); } } });
  if (!document.querySelector('link[href*="tela.css"]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./tela.css', import.meta.url).href }));

  let E = null, eu = null, op = null, retratos = {}, ritmo = 1, modo = 'nada';
  let agirFn = () => {}, pedirFn = () => {};
  let sala = null; // dentro do Telão: {lider: conduzo eu?, quem: nome de quem conduz, pede(m)}
  let fichaFixa = null, balcaoFechado = '', escolha = {}, carimbando = null;
  let historia = [], contas = {}, camera = 'mesa', fimAberto = null;
  const vistos = new Set(guarda.le('dicas', []));
  const jog = id => A.jog(E, id), meu = () => E && eu != null ? jog(eu) : null;
  const ehBot = p => p && p.bot != null && p.bot !== false;
  const pessoas = () => E.jogadores.filter(p => !ehBot(p) && !p.falido);
  const custoSaida = () => regras.custoSaida?.(E, eu) ?? REGRAS.saida, custoVoo = () => regras.custoVoo?.(E, eu) ?? REGRAS.voo;
  const pode = t => op?.acoes?.find(a => a.t === t);
  const podem = t => (op?.acoes || []).filter(a => a.t === t);

  // ---------- esqueleto ----------
  const placas = h('section.placas', { 'aria-label': 'Jogadores' });
  const cidade = h('section.cidade', { 'aria-label': 'Rodada' });
  const balcao = h('aside.balcao', { 'aria-label': 'Decisão' });
  const barra = h('section.barra', { 'aria-label': 'Ações' });
  const registro = h('aside.registro', { 'aria-label': 'O que aconteceu' });
  const avisos = h('div.avisos', { 'aria-live': 'polite' });
  const voos = h('div.voos', { 'aria-hidden': 'true' });
  const hud = h('div.hud', null, placas, cidade, balcao, registro, barra, avisos, voos);
  const menuEl = h('div.menu');
  const janelas = h('div.janelas');
  const mq = h('div.mq', null, hud, menuEl, janelas);
  raiz.append(mq);

  const mede = () => {
    const w = mq.clientWidth || innerWidth, a = mq.clientHeight || innerHeight;
    const u = Math.min(1.75, Math.max(.84, Math.pow(Math.min(w / 1280, a / 720), .72)));
    document.documentElement.style.fontSize = (16 * u).toFixed(2) + 'px';
    mq.classList.toggle('aperto', w < 1100 || a < 640); mq.classList.toggle('fino', w < 620); mq.classList.toggle('baixo', a < 460);
  };
  mede();
  new ResizeObserver(mede).observe(mq);

  // Um redesenho no meio de um clique faria o clique se perder: espera o botão do mouse subir.
  let apertado = false; const depois = new Map();
  const quando = (k, f) => { if (apertado) depois.set(k, f); else f(); };
  const solta = () => setTimeout(() => { apertado = false; const fs = [...depois.values()]; depois.clear(); fs.forEach(f => f()); }, 0);
  mq.addEventListener('pointerdown', () => { apertado = true; try { window.focus(); } catch { /* quadro sem permissão */ } }, true);
  addEventListener('pointerup', solta, true);
  addEventListener('pointercancel', solta, true);
  addEventListener('blur', solta);
  // Depois de clique de mouse o foco sai do botão, senão o próximo Espaço repetiria o botão errado.
  mq.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.toca('toque'); if (e.detail > 0) b.blur(); } });

  // ---------- esperas ----------
  const pulos = new Set();
  function espera(ms, livre) {
    if (document.hidden) return Promise.resolve();
    return new Promise(r => {
      const fim = () => { clearTimeout(t); pulos.delete(fim); document.removeEventListener('visibilitychange', some); r(); };
      const some = () => document.hidden && fim();
      const t = setTimeout(fim, livre ? ms : ms / ritmo);
      document.addEventListener('visibilitychange', some);
      pulos.add(fim);
    });
  }
  const pula = () => { const n = pulos.size;[...pulos].forEach(f => f()); return n > 0; };

  // ---------- janelas ----------
  const pilha = [];
  function abre({ id, titulo, classe = '', corpo, pe, obrigatoria, aoFechar, semMoldura }) {
    fecha(id, true);
    const volta = document.activeElement;
    const rol = h('div.jan-corpo', { tabindex: '-1' }), rod = h('footer.jan-pe');
    const cx = h('section.janela', { classe, role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo },
      h('header.jan-topo', null, semMoldura ? h('span') : h('h2', null, titulo), h('button.fechar', { 'aria-label': 'Fechar', title: 'Fechar (Esc)', onclick: () => fecha(id) }, icone('fechar'))), rol, rod);
    const veu = h('div.veu', { onpointerdown: e => { veu._fora = e.target === veu; }, onclick: e => { if (e.target === veu && veu._fora && !obrigatoria) fecha(id); } }, cx);
    const jan = {
      id, veu, volta, aoFechar, nasceu: performance.now(),
      pinta() {
        const y = rol.scrollTop, k = document.activeElement?.closest?.('[data-k]')?.dataset.k, dentro = cx.contains(document.activeElement);
        rol.replaceChildren(); poe(rol, corpo(jan)); rod.replaceChildren(); const f = pe?.(jan); poe(rod, f); rod.hidden = !rod.childNodes.length;
        rol.scrollTop = y;
        if (dentro) (k && [...cx.querySelectorAll('[data-k]')].find(x => x.dataset.k === k && !x.disabled) || rol).focus({ preventScroll: true });
      },
    };
    pilha.push(jan); jan.pinta(); janelas.append(veu); rol.focus({ preventScroll: true });
    S.toca('papel');
    return jan;
  }
  function fecha(id, quieto) {
    const i = id ? pilha.findIndex(j => j.id === id) : pilha.length - 1;
    if (i < 0) return false;
    const [j] = pilha.splice(i, 1);
    j.veu.remove();
    if (!quieto) { j.aoFechar?.(); (pilha.length ? pilha[pilha.length - 1].veu.querySelector('.jan-corpo') : j.volta?.isConnected ? j.volta : null)?.focus?.({ preventScroll: true }); }
    return true;
  }
  const janela = id => pilha.find(j => j.id === id);
  const repinta = () => pilha.forEach(j => quando('j' + j.id, () => pilha.includes(j) && j.pinta()));
  const bt = (rot, f, { classe = '', ico, k, principal, desab, sub, title } = {}) => h('button.bt', { classe: classe + (principal ? ' principal' : ''), onclick: f, disabled: desab, title, 'data-k': k || rot, 'data-principal': principal || null }, ico && icone(ico), h('span', null, rot, sub && h('small', null, sub)));
  function confirma(titulo, texto, rotulo, f) {
    abre({ id: 'confirma', titulo, classe: 'pequena', corpo: () => h('p.texto', null, texto), pe: () => [bt('Voltar', () => fecha('confirma')), bt(rotulo, () => { fecha('confirma'); f(); }, { classe: 'grave' })] });
  }

  // ---------- teclado ----------
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const alvo = e.target instanceof Element ? e.target : document.body;
    const escreve = alvo.matches('input:not([type=range]):not([type=checkbox]),textarea'), escolhe = alvo.matches('select,input');
    if (e.key === 'Escape') {
      e.preventDefault();
      if (e.repeat) return;
      if (escreve) { alvo.blur(); if (!pilha.length) return; }
      if (fecha()) return;
      if (fichaFixa != null) { fichaFixa = null; return pintaBalcao(); }
      if (balcao.dataset.chave) { balcaoFechado = balcao.dataset.chave; pintaBalcao(); pintaBarra(); return; }
      if (registro.classList.contains('aberto')) abreRegistro(false);
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      if (escreve) { if (e.key === 'Enter') { e.preventDefault(); alvo.blur(); } return; }
      if (escolhe) return;
      if (e.repeat) return e.preventDefault();
      if (alvo.closest('button,a,summary') && mq.contains(alvo)) return; // o navegador aciona o botão em foco, uma vez só
      e.preventDefault();
      const j = pilha[pilha.length - 1];
      if (j && performance.now() - j.nasceu < 250) return;
      const lugar = j ? j.veu : modo === 'menu' ? menuEl : barra;
      const b = lugar.querySelector('[data-principal]:not(:disabled)');
      if (b) { b.classList.add('apertado'); setTimeout(() => b.classList.remove('apertado'), 130); b.click(); }
      else if (!j) pula();
      return;
    }
    if (escolhe || e.repeat || pilha.length || modo !== 'jogo') return;
    const f = { b: () => abreBens(eu), t: () => abreTroca(), h: abreAjuda, r: () => abreRegistro(), c: giraCamera }[e.key.toLowerCase()];
    if (f) { e.preventDefault(); f(); }
  });

  function agir(a) {
    if (!op) return;
    op = null;
    pintaBarra(); repinta();
    pedirFn({ t: 'destaca', casas: null });
    agirFn(a);
  }

  // ---------- retrato e nome ----------
  function medalha(p, classe = '') {
    const url = retratos[p.peao];
    return h('span.medalha', { classe, estilo: { '--cor': p.cor } }, url ? h('img', { src: url, alt: '', draggable: 'false' }) : bicho(p.peao));
  }
  const nome = id => { const p = jog(id); return p ? h('b.nome', { estilo: { '--cor': p.cor } }, p.nome) : 'banco'; };
  const monta = partes => partes.map(x => x && typeof x === 'object' && 'j' in x ? nome(x.j) : x);

  // ---------- placas dos jogadores ----------
  let refs = {};
  function criaPlacas() {
    refs = {}; contas = {};
    placas.replaceChildren(...E.jogadores.map(p => {
      const r = { din: h('span.din'), pat: h('small.pat'), bai: h('span.bai'), ext: h('span.ext') };
      r.el = h('button.placa', { estilo: { '--cor': p.cor }, onclick: () => abreBens(p.id), onpointerenter: () => mostraBens(p.id), onpointerleave: () => destacaFase(), title: `Ver os bens de ${p.nome}` },
        medalha(p), h('span.pl-meio', null, h('span.pl-nome', null, h('span', null, p.nome), ehBot(p) && h('span', { title: `Computador, nível ${NIVEL_BOT[p.bot]}` }, icone('pc')), r.ext), h('span.pl-din', null, r.din, r.pat), h('span.pl-pe', null, r.bai)));
      r.b = {};
      r.bai.append(...Object.keys(dados.CIDADES).map(cid => h('span.cid', { classe: cid }, h('span', null, BAIRROS.filter(b => b.cidade === cid).map(b => r.b[b.id] = h('i', { estilo: { '--c': b.cor }, title: `, ${dados.CIDADES[cid]}` }, h('u'), h('u'), h('u')))), h('small', null, SIGLA[cid]))));
      refs[p.id] = r; contas[p.id] = { v: p.dinheiro };
      r.din.textContent = num(p.dinheiro);
      return r.el;
    }));
  }
  // passar o mouse na placa de alguém acende no tabuleiro tudo o que é dessa pessoa
  const mostraBens = id => { if (modo === 'jogo') pedirFn({ t: 'destaca', casas: E.casas.map((c, i) => c.dono === id ? i : -1).filter(i => i >= 0) }); };
  const destacaFase = () => { if (modo === 'jogo') pedirFn({ t: 'destaca', casas: E.leilao ? [E.leilao.casa] : E.fase === 'voo' ? podem('voar').map(a => a.casa) : E.fase === 'festa' ? A.casasDo(E, eu).filter(i => CASAS[i].bairro === escolha.festa) : null }); };
  function conta(id, alvo, ms = 550) {
    const c = contas[id], r = refs[id];
    if (!c || !r || c.alvo === alvo) return;
    cancelAnimationFrame(c.q); clearTimeout(c.t);
    c.alvo = alvo;
    const fim = () => { cancelAnimationFrame(c.q); c.v = alvo; r.din.textContent = num(alvo); };
    if (document.hidden || calmo() || Math.abs(c.v - alvo) < 1) return fim();
    const de = c.v, t0 = performance.now();
    const passo = t => { const k = Math.min(1, (t - t0) / ms); c.v = de + (alvo - de) * (1 - Math.pow(1 - k, 3)); r.din.textContent = num(c.v); if (k < 1) c.q = requestAnimationFrame(passo); };
    c.q = requestAnimationFrame(passo); c.t = setTimeout(fim, ms + 80);
  }
  function mexe(id, valor) { // variação ao lado da placa
    const c = contas[id], r = refs[id];
    if (!c || !r || !valor) return;
    conta(id, (c.alvo ?? c.v) + valor);
    const t = h('span.delta', { classe: valor > 0 ? 'mais' : 'menos' }, sinal(valor));
    r.el.append(t); setTimeout(() => t.remove(), 1500);
  }
  function pintaPlacas() {
    for (const p of E.jogadores) {
      const r = refs[p.id]; if (!r) continue;
      const vez = E.fase !== 'fim' && (E.leilao ? E.leilao.agora : E.vez) === p.id;
      r.el.classList.toggle('vez', vez); r.el.classList.toggle('falido', !!p.falido); r.el.classList.toggle('eu', p.id === eu);
      vez ? r.el.setAttribute('aria-current', 'true') : r.el.removeAttribute('aria-current');
      const t = E.sorteio?.tiros[p.id];
      r.pat.textContent = t ? t.length ? 'tirou ' + t.join(' e ') : 'vai rolar' : p.falido ? 'faliu' : 'patrimônio ' + num(A.patrimonio(E, p.id));
      BAIRROS.forEach(b => {
        const el = r.b[b.id], cs = A.casasBairro(b.id); let n = 0;
        cs.forEach((i, q) => { const m = E.casas[i].dono === p.id; if (m) n++; el.children[q].className = m ? E.casas[i].penhor ? 'penhor' : 'tem' : ''; });
        el.className = n === 3 ? 'cheio' : n ? 'algum' : '';
      });
      const meus = A.casasDo(E, p.id), est = meus.filter(i => CASAS[i].tipo === 'estacao').length, com = meus.filter(i => CASAS[i].tipo === 'companhia').length;
      r.ext.replaceChildren();
      const m = (ic, n, t) => n && r.ext.append(h('span', { title: t }, icone(ic), n > 1 ? n : null));
      m('estacao', est, 'Estações'); m('luz', com, 'Companhias'); m('passe', p.passes, 'Passes livres'); m('engarrafamento', p.preso ? 1 : 0, 'Preso no Engarrafamento');
    }
  }

  // ---------- rodada, hora e ferramentas ----------
  function pintaCidade() {
    const t = E.rodadas ? (E.rodada - 1) / Math.max(1, E.rodadas - 1) : ((E.rodada - 1) % 20) / 19;
    const hora = t < .3 ? 'Manhã' : t < .58 ? 'Tarde' : t < .78 ? 'Anoitecer' : 'Noite';
    S.hora(t);
    const a = Math.PI * (1 - Math.min(1, t / .8)), noite = t > .8;
    const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('viewBox', '0 0 64 36'); sv.setAttribute('class', 'sol'); sv.setAttribute('aria-hidden', 'true');
    const e = (n, at) => { const x = document.createElementNS(NS, n); for (const k in at) x.setAttribute(k, at[k]); sv.append(x); };
    e('path', { d: 'M6 31a26 26 0 0 1 52 0', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5, 'stroke-dasharray': '2 3', opacity: .7 });
    e('path', { d: 'M1 32h62', stroke: 'currentColor', 'stroke-width': 2 });
    if (noite) e('path', { d: 'M36 6a9 9 0 1 0 6 15 8 8 0 0 1-6-15z', fill: '#fffaf0' });
    else e('circle', { cx: 32 + 26 * Math.cos(a), cy: 31 - 26 * Math.sin(a), r: 5.5, fill: '#ffc52e' });
    const ferr = (ic, rot, f) => h('button.ferr', { 'aria-label': rot, title: rot, onclick: f, 'data-k': rot }, icone(ic));
    const cam = { mesa: 'mesa toda', peao: 'seguir o peão', livre: 'livre' };
    const mudo = S.estado()?.mudo;
    cidade.replaceChildren(
      h('div.placa-rua', null, sv, h('div', null, h('strong', null, `Rodada ${E.rodada}`), h('span', null, E.rodadas ? `de ${E.rodadas}, ` : '', E.rodadas ? hora.toLowerCase() : hora))),
      h('div.ferrs', null,
        ferr('camera', `Câmera: ${cam[camera]} (C)`, giraCamera),
        ferr(ritmo > 1 ? 'velocidade' : 'normal', ritmo > 1 ? 'Ritmo rápido' : 'Ritmo normal', () => mudaRitmo(ritmo > 1 ? 1 : 2)),
        ferr(mudo ? 'mudo' : 'som', mudo ? 'Ligar o som' : 'Desligar o som', () => { S.mudo(!mudo); pintaCidade(); }),
        ferr('ajuda', 'Como se joga (H)', abreAjuda), ferr('ajustes', 'Ajustes', abreAjustes)),
      h('ul.vigor', null,
        E.festa && h('li', { estilo: { '--c': A.bairro(E.festa).cor } }, icone('festa'), h('span', null, `Festa em ${A.bairro(E.festa).nome}: aluguel em dobro`)),
        regras.altaAluguel?.(E) > 1 && h('li', null, icone('noticia'), h('span', null, `Tudo mais caro: aluguéis ${Math.round((regras.altaAluguel(E) - 1) * 100)}% acima da tabela`)),
        (E.cidade || []).map(n => h('li', { title: A.noticia(n.id)?.texto }, icone('noticia'), h('span', null, A.noticia(n.id)?.titulo || 'Notícia', h('small', null, `, vale até a rodada ${n.ate}`))))));
  }
  function giraCamera() {
    camera = { mesa: 'peao', peao: 'livre', livre: 'mesa' }[camera];
    pedirFn({ t: 'camera', modo: camera, alvo: camera === 'peao' ? E?.vez : undefined });
    if (E && modo === 'jogo') pintaCidade();
    fala([{ mesa: 'Câmera: mesa toda', peao: 'Câmera: segue o peão da vez', livre: 'Câmera livre: arraste para girar' }[camera]]);
  }
  function mudaRitmo(v) { ritmo = v; pedirFn({ t: 'velocidade', valor: v }); if (E) pintaCidade(); }

  // ---------- registro e fala ----------
  let diario = [];
  function anota(partes, classe = '', ev) {
    diario.push({ partes, classe, ev }); if (diario.length > 160) diario.shift();
    if (registro.classList.contains('aberto')) { const u = registro.querySelector('ol'); if (u) { u.querySelector('.vazio-reg')?.remove(); const fim = u.scrollHeight - u.scrollTop - u.clientHeight < 40; u.append(linhaReg(diario[diario.length - 1])); while (u.children.length > 160) u.firstChild.remove(); if (fim) u.scrollTop = u.scrollHeight; } }
  }
  const linhaReg = d => h('li', { classe: d.classe }, d.ev?.t === 'noticia' ? h('button.liga', { onclick: () => abreJornal(d.ev) }, icone('noticia'), monta(d.partes)) : monta(d.partes));
  function abreRegistro(v = !registro.classList.contains('aberto')) {
    registro.classList.toggle('aberto', v); hud.classList.toggle('com-registro', v); guarda.poe('registro', v); pintaRegistro();
  }
  function pintaRegistro() {
    const v = registro.classList.contains('aberto');
    registro.replaceChildren(h('button.reg-topo', { onclick: () => abreRegistro(), 'aria-expanded': String(v), title: 'Registro da partida (R)' }, icone('registro'), h('span', null, 'Registro'), v && icone('fechar')));
    if (v) { const ol = h('ol', { tabindex: '0' }, diario.length ? diario.map(linhaReg) : h('li.vazio-reg', null, 'O que acontecer na partida aparece aqui.')); registro.append(ol); ol.scrollTop = ol.scrollHeight; }
  }
  const falaEl = h('p.fala', { role: 'status' }), botoesEl = h('div.botoes'), bensEl = h('div.fixos');
  barra.append(falaEl, h('div.trilho', null, bensEl, botoesEl));
  barra.addEventListener('click', e => { if (!e.target.closest('button')) pula(); });
  function fala(partes) { falaEl.replaceChildren(); poe(falaEl, monta(partes)); }

  // ---------- barra de ação ----------
  let assina = '';
  function decide() { // o que dá para fazer agora: [{rot, sub, f, principal, ...}]
    const p = meu(), acao = (a, rot, o = {}) => a && { rot, f: () => agir(a), ...o };
    if (E.fase === 'fim' && sala && !sala.lider) return [{ rot: 'Ver a classificação', f: abreFim, principal: 1 }];
    if (E.fase === 'fim') return fimAberto ? [{ rot: sala ? 'Voltar à mesa' : 'Voltar ao menu', f: () => fimAberto('menu') }, { rot: 'Ver a classificação', f: abreFim }, { rot: 'Jogar de novo', f: () => fimAberto('de_novo'), principal: 1 }] : [];
    if (!op || !p) return [];
    if (E.fase === 'compra') {
      const i = p.pos, c = pode('comprar'), n = pode('recusar');
      return [acao(n, 'Mandar a leilão', { ico: 'leilao', principal: !c }), c ? acao(c, 'Comprar', { sub: contos(CASAS[i].preco), principal: 1 }) : { rot: 'Comprar', sub: `faltam ${contos(CASAS[i].preco - p.dinheiro)}`, desab: 1 }];
    }
    if (E.fase === 'leilao' && E.leilao) {
      const L = E.leilao, vs = podem('lance').map(a => a.valor), min = vs.length ? Math.min(...vs) : null;
      if (min == null) return [acao(pode('passar'), 'Sair do leilão', { principal: 1 })];
      const lances = [...new Set([min, L.lance + 50, L.lance + 100])].filter(v => v >= min && v <= p.dinheiro).sort((a, b) => a - b);
      return [acao(pode('passar'), 'Sair do leilão'), ...lances.slice(1).map(v => ({ rot: `Dar ${num(v)}`, f: () => agir({ t: 'lance', j: eu, valor: v }) })), { rot: `Dar ${num(min)}`, sub: 'lance mínimo', ico: 'leilao', principal: 1, f: () => agir({ t: 'lance', j: eu, valor: min }) }];
    }
    if (E.fase === 'festa') {
      const b = bairrosFesta(); if (!b.includes(escolha.festa)) escolha.festa = b[0];
      return [acao(pode('ficar'), 'Sem festa'), b.length && { rot: 'Fazer a festa', sub: A.bairro(escolha.festa).nome, ico: 'festa', principal: 1, f: () => agir({ t: 'festa', j: eu, bairro: escolha.festa }) }];
    }
    if (E.fase === 'voo') {
      const d = escolha.voo;
      return [acao(pode('ficar'), 'Ficar aqui', { principal: !podem('voar').length }), podem('voar').length && { rot: d == null ? 'Escolha o destino' : 'Voar', sub: d == null ? 'no mapa ou na lista' : CASAS[d].nome, ico: 'heliponto', principal: 1, desab: d == null, f: () => agir({ t: 'voar', j: eu, casa: d }) }];
    }
    if (E.fase === 'divida' && E.divida) {
      const q = pode('quitar'), f = pode('falir'), falta = E.divida.valor - p.dinheiro;
      return [f && { rot: 'Declarar falência', classe: 'grave', f: () => confirma('Declarar falência', `${regras.liquidez(E, eu) >= E.divida.valor ? 'Você ainda consegue pagar. Se falir, vende' : 'Você vende'} tudo ao banco, a dívida é paga com esse dinheiro e você sai da partida. Não dá para voltar atrás.`, 'Declarar falência', () => agir(f)) }, q ? acao(q, 'Pagar a dívida', { sub: contos(E.divida.valor), principal: 1 }) : { rot: 'Pagar a dívida', sub: `faltam ${contos(Math.max(0, falta))}`, desab: 1 }];
    }
    if (E.fase === 'troca' && E.troca) return [{ rot: 'Ver a proposta', ico: 'troca', f: abreResposta }, acao(pode('negar'), 'Recusar'), acao(pode('aceitar'), 'Aceitar a troca', { principal: 1 })];
    if (E.fase === 'ordem') return [acao(pode('sortear'), 'Rolar os dados', { ico: 'dado', principal: 1, sub: 'para ver quem começa' })];
    const r = pode('rolar'), fim = pode('encerrar'), ps = pode('pagar_saida'), up = pode('usar_passe');
    return [up && acao(up, 'Usar um passe', { ico: 'passe' }), ps && acao(ps, custoSaida() ? 'Pagar e sair' : 'Sair de graça', { sub: custoSaida() ? contos(custoSaida()) : 'poder da peça' }),
      fim && acao(fim, 'Encerrar a vez', { ico: 'encerrar', principal: !r }),
      r && acao(r, p.preso ? 'Tentar uma dupla' : E.fase === 'livre' || E.duplas ? 'Rolar de novo' : 'Rolar os dados', { ico: 'dado', principal: 1, sub: !p.preso && E.duplas ? 'você tirou dupla' : null })];
  }
  function pintaBarra() {
    if (!E) return;
    const bs = decide().filter(Boolean);
    if (balcaoFechado && balcaoFechado === chaveBalcao() && op) bs.unshift({ rot: 'Ver a escritura', f: () => { balcaoFechado = ''; pintaBalcao(); pintaBarra(); }, tex: 1 });
    if (bs[0]?.tex && E.fase !== 'compra') bs[0].rot = 'Abrir detalhes';
    const p = meu(), nova = JSON.stringify([bs, eu, !!op, E.fase === 'fim', p?.falido, op?.podeTrocar]);
    hud.classList.toggle('minha', !!op);
    if (nova !== assina) quando('barra', () => {
      assina = nova;
      botoesEl.replaceChildren(...bs.map(b => bt(b.rot, b.f, { ico: b.ico, sub: b.sub, principal: b.principal, desab: b.desab, classe: b.classe })));
      if (!bs.length && E.fase !== 'fim') { const q = jog(E.leilao?.agora || E.vez); botoesEl.append(h('span.espera', null, q && medalha(q), q && (q.id === eu ? 'Só um instante' : [q.nome, ' está jogando', sala && !p && h('small', null, 'Você está assistindo')]))); }
      bensEl.replaceChildren(...(p ? [bt('Meus bens', () => abreBens(eu), { ico: 'bens', title: 'Construir, vender, hipotecar e resgatar (B)' }), E.fase !== 'divida' && bt('Trocar', () => abreTroca(), { ico: 'troca', title: 'Propor uma troca (T)', desab: !op?.podeTrocar })] : []));
    });
  }
  function perguntaDaVez() {
    const p = meu(); if (!p || !op) return;
    const quem = pessoas().length > 1 && !sala ? [nome(eu), ', '] : [], M = s => quem.length ? s : s.charAt(0).toUpperCase() + s.slice(1);
    const c = CASAS[p.pos];
    const t = { ordem: M(E.sorteio?.tiros[eu]?.length ? 'deu empate: role de novo' : 'role os dados para ver quem começa'), rolar: p.preso ? M(`você está no Engarrafamento, tentativa ${p.preso} de 3`) : M('é a sua vez'), compra: M(`${c.nome} está à venda`), leilao: E.leilao && M(E.leilao.lider ? 'cubra o lance ou saia do leilão' : 'abra os lances ou saia do leilão'), festa: M('escolha o bairro da festa'), voo: M('para onde vamos voar?'), divida: E.divida && M(`pague ${contos(E.divida.valor)} para continuar`), troca: E.troca && [nome(E.troca.de), ' quer trocar com você'], livre: M('construa, troque ou encerre a vez') }[E.fase];
    if (t) { falaEl.replaceChildren(); poe(falaEl, [quem, t]); }
  }

  // ---------- balcão: papéis à direita, que nunca tapam a mesa ----------
  const bairrosFesta = () => { const a = podem('festa').map(x => x.bairro).filter(Boolean); const soma = b => A.casasBairro(b).reduce((s, i) => s + (E.casas[i].dono === eu ? A.aluguel(E, i) : 0), 0); return [...new Set(a)].sort((x, y) => soma(y) - soma(x)); };
  function chaveBalcao() {
    if (!E || E.fase === 'fim') return '';
    if (E.leilao) return 'leilao' + E.leilao.casa;
    if (!op) return '';
    const p = meu();
    if (E.fase === 'compra') return 'compra' + p.pos + E.rodada;
    if (['festa', 'voo', 'divida'].includes(E.fase)) return E.fase + E.rodada;
    if (E.fase === 'rolar' && p.preso) return 'preso' + p.preso;
    return '';
  }
  function pintaBalcao() { quando('balcao', pintaBalcaoJa); }
  function pintaBalcaoJa() {
    if (!E) return;
    const chave = chaveBalcao(), mostra = chave && chave !== balcaoFechado;
    let corpo = null, fechaF = null, tit = '';
    if (carimbando) { corpo = carimbando; tit = 'Escritura'; }
    else if (fichaFixa != null) { corpo = [A.escritura(fichaFixa, E, { eu }), acoesFicha(fichaFixa)]; fechaF = () => { fichaFixa = null; pintaBalcao(); }; tit = 'Escritura'; }
    else if (mostra) {
      fechaF = () => { balcaoFechado = chave; pintaBalcao(); pintaBarra(); };
      if (E.leilao) { tit = 'Leilão'; corpo = papelLeilao(); }
      else if (E.fase === 'compra') { tit = 'À venda'; corpo = [notaBairro(meu().pos), A.escritura(meu().pos, E, { eu })]; }
      else if (E.fase === 'festa') { tit = CASAS.find(c => c.tipo === 'festa').nome; corpo = papelFesta(); }
      else if (E.fase === 'voo') { tit = 'Heliponto'; corpo = papelVoo(); }
      else if (E.fase === 'divida') { tit = 'Conta a pagar'; corpo = papelDivida(); }
      else { tit = 'Engarrafamento'; corpo = papelPreso(); }
    }
    const antes = balcao.querySelector('.bal-corpo'), y = antes?.scrollTop || 0, mesma = balcao.dataset.mostra === (fichaFixa ?? chave) + '';
    const foco = balcao.contains(document.activeElement) && document.activeElement.dataset.k;
    balcao.dataset.chave = mostra && !carimbando && fichaFixa == null ? chave : '';
    balcao.dataset.mostra = (fichaFixa ?? chave) + '';
    hud.classList.toggle('com-balcao', !!corpo);
    if (!corpo) { balcao.replaceChildren(); balcao.classList.remove('entra'); return; }
    const rol = h('div.bal-corpo', { tabindex: '-1' }, corpo);
    balcao.replaceChildren(h('header.bal-topo', null, h('h2', null, tit), fechaF && h('button.fechar', { 'aria-label': 'Fechar', title: 'Fechar (Esc)', onclick: fechaF }, icone('fechar'))), rol);
    if (mesma) { rol.scrollTop = y; if (foco) [...balcao.querySelectorAll('[data-k]')].find(b => b.dataset.k === foco)?.focus({ preventScroll: true }); }
    else if (!calmo()) { balcao.classList.remove('entra'); void balcao.offsetWidth; balcao.classList.add('entra'); }
  }
  function acoesFicha(i) {
    const s = E.casas[i]; if (!ehBem(CASAS[i]) || !s.dono) return null;
    if (s.dono === eu) return h('div.bal-pe', null, bt('Administrar', () => abreBens(eu, i), { ico: 'bens' }));
    return op?.podeTrocar && !jog(s.dono).falido && h('div.bal-pe', null, bt('Propor troca', () => abreTroca(s.dono, i), { ico: 'troca' }));
  }
  function notaBairro(i) {
    const c = CASAS[i]; if (c.tipo !== 'terreno') return null;
    const outros = A.casasBairro(c.bairro).filter(k => k !== i), meus = outros.filter(k => E.casas[k].dono === eu).length;
    const t = meus === 2 ? 'Com este você fecha o bairro e já pode construir.' : meus === 1 ? 'Você já tem um terreno neste bairro.' : null;
    const rival = E.jogadores.find(p => p.id !== eu && outros.every(k => E.casas[k].dono === p.id));
    return (t || rival) && h('p.nota', { classe: meus === 2 || rival ? 'forte' : '' }, t || [nome(rival.id), ' tem os outros dois e fecha o bairro com este.']);
  }
  function papelLeilao() {
    const L = E.leilao;
    return [h('div.bilhete.leilao', null,
      h('div.lei-lance', null, h('strong', { 'data-lance': L.lance }, num(L.lance)), h('span', null, L.lider ? ['contos, de ', nome(L.lider)] : 'contos, ninguém deu lance')),
      h('ul.lei-gente', null, E.jogadores.filter(p => !p.falido).map(p => h('li', { classe: (L.ativos.includes(p.id) ? '' : 'fora') + (L.lider === p.id ? ' lider' : '') + (L.agora === p.id ? ' agora' : '') }, medalha(p), h('span', null, p.nome), h('small', null, !L.ativos.includes(p.id) ? 'saiu' : L.lider === p.id ? 'na frente' : L.agora === p.id ? 'pensando' : contos(p.dinheiro)))))),
      notaBairro(L.casa), A.escritura(L.casa, E, { eu })];
  }
  const opcao = (k, ligado, f, ...f2) => h('button.opcao', { disabled: !f, classe: ligado ? 'ligada' : '', 'aria-pressed': String(!!ligado), onclick: f, 'data-k': k }, f2);
  function papelFesta() {
    return h('div.bilhete', null, h('p.texto', null, 'O aluguel do bairro escolhido dobra até a próxima festa.'), bairrosFesta().map(b => {
      const x = A.bairro(b), cs = A.casasBairro(b).filter(i => E.casas[i].dono === eu);
      return opcao('f' + b, escolha.festa === b, () => { escolha.festa = b; pedirFn({ t: 'destaca', casas: cs }); pintaBalcao(); pintaBarra(); }, h('span.selo', { estilo: { '--c': x.cor } }, icone(b)), h('span', null, h('b', null, x.nome), h('small', null, cs.filter(i => !E.casas[i].penhor).map(i => `${CASAS[i].nome}: ${num(A.aluguel({ ...E, festa: null }, i))} vira ${num(A.aluguel({ ...E, festa: b }, i))}`).join(', ') || 'tudo hipotecado')), A.adesivo(x.cidade));
    }));
  }
  function papelVoo() {
    return h('div.bilhete', null, h('p.texto', null, `O voo ${custoVoo() ? 'custa ' + contos(custoVoo()) : 'é de graça para você'}. Clique em uma casa do tabuleiro ou escolha aqui.`), podem('voar').map(a => a.casa).filter(i => i != null).map(i => {
      const c = CASAS[i], s = E.casas[i], d = s?.dono && jog(s.dono);
      const q = !ehBem(c) ? '' : !d ? `livre, ${num(c.preco)}` : d.id === eu ? 'sua' : s.penhor ? 'hipotecada' : [`${d.nome}, aluguel ${c.tipo === 'companhia' ? 'pelos dados' : num(A.aluguel(E, i))}`];
      return opcao('v' + i, escolha.voo === i, () => escolheVoo(i), A.selo(i), h('span', null, h('b', null, c.nome), h('small', null, q)), A.adesivo(A.cidadeDe(i)));
    }));
  }
  function escolheVoo(i) { escolha.voo = i; pedirFn({ t: 'camera', modo: 'casa', alvo: i }); pintaBalcao(); pintaBarra(); }
  function papelPreso() {
    const p = meu();
    return h('div.bilhete', null, h('p.texto', null, 'Trânsito parado. Há três jeitos de sair:'), h('ul.saidas', null,
      h('li', null, icone('dado'), h('span', null, h('b', null, 'Tirar uma dupla'), h('small', null, p.preso >= 3 ? 'Última tentativa: se não der, você paga e sai.' : `Tentativa ${p.preso} de 3.`))),
      h('li', null, icone('engarrafamento'), h('span', null, h('b', null, custoSaida() ? `Pagar ${contos(custoSaida())}` : 'Sair de graça'), h('small', null, 'Sai agora e rola os dados normalmente.'))),
      h('li', { classe: p.passes ? '' : 'sem' }, icone('passe'), h('span', null, h('b', null, 'Usar um passe livre'), h('small', null, p.passes ? `Você tem ${p.passes}.` : 'Você não tem nenhum.')))));
  }
  const simula = a => { try { const r = regras.aplica(E, a); return r?.ok ? { ...r, p: A.jog(r.estado, a.j) } : { erro: r?.erro || 'Não dá para fazer isso agora.' }; } catch { return { erro: 'Não dá para fazer isso agora.' }; } };
  function papelDivida() {
    const D = E.divida, p = meu(), falta = Math.max(0, D.valor - p.dinheiro);
    const itens = [...(op?.vender || []).map(i => ['vender', i]), ...(op?.penhorar || []).map(i => ['penhorar', i])].map(([t, i]) => ({ t, i, r: simula({ t, j: eu, casa: i }) })).filter(x => !x.r.erro);
    return h('div.bilhete.conta', null, h('p.texto', null, 'Você deve ', h('b', null, contos(D.valor)), D.para ? [' a ', nome(D.para)] : ' ao banco', '.'),
      h('div.falta', { classe: falta ? '' : 'ok' }, h('span', null, falta ? 'Ainda faltam' : 'Já dá para pagar'), h('strong', null, num(falta || p.dinheiro)), h('div.regua', { estilo: { '--p': Math.min(1, p.dinheiro / D.valor) } })),
      itens.length ? itens.map(x => opcao(x.t + x.i, false, () => agir({ t: x.t, j: eu, casa: x.i }), A.selo(x.i), h('span', null, h('b', null, x.t === 'vender' ? 'Vender obra' : 'Hipotecar'), h('small', null, CASAS[x.i].nome, x.t === 'penhorar' && E.casas[x.i].nivel ? `, com ${NIVEIS[E.casas[x.i].nivel].toLowerCase()}` : '')), h('em', null, sinal(x.r.p.dinheiro - p.dinheiro)))) : h('p.nota', null, falta ? 'Você não tem mais o que vender nem hipotecar.' : 'Pague para seguir a partida.'));
  }

  // ---------- bens ----------
  const sel = {};
  function abreBens(id, casa) {
    if (!E || id == null || !jog(id)) return;
    const cs = () => A.casasDo(E, id); sel.bens = casa ?? (cs().includes(sel.bens) ? sel.bens : cs()[0]);
    const p = () => jog(id);
    abre({
      id: 'bens', titulo: id === eu ? 'Meus bens' : `Bens de ${p().nome}`, classe: 'larga bens',
      corpo: () => {
        const l = cs(); if (!l.includes(sel.bens)) sel.bens = l[0];
        if (!l.length) return h('p.vazio', null, id === eu ? 'Você ainda não tem propriedades. Pare em um terreno livre e compre a escritura.' : `${p().nome} ainda não tem propriedades.`);
        const grupos = [...BAIRROS.map(b => [b.nome, l.filter(i => CASAS[i].bairro === b.id), b]), ['Estações', l.filter(i => CASAS[i].tipo === 'estacao')], ['Companhias', l.filter(i => CASAS[i].tipo === 'companhia')]].filter(g => g[1].length);
        return h('div.dois', null, h('div.lista', null, grupos.map(([n, is, b]) => h('section', null, h('h3', null, b && A.adesivo(b.cidade), h('span', null, n), b && h('small', null, A.completo(E, b.id, id) ? 'completo' : `${is.length} de 3`)), is.map(i => {
          const s = E.casas[i];
          return opcao('b' + i, sel.bens === i, () => { sel.bens = i; janela('bens')?.pinta(); }, A.selo(i), h('span', null, h('b', null, CASAS[i].nome), h('small', null, s.penhor ? 'hipotecada' : CASAS[i].tipo === 'companhia' ? 'aluguel pelos dados' : `aluguel ${num(A.aluguel(E, i))}`)), CASAS[i].tipo === 'terreno' && !s.penhor && h('span.mini', { estilo: { '--c': A.corCasa(i) } }, fachada(s.nivel)), s.penhor && icone('penhor'));
        })))), h('div.detalhe', null, A.escritura(sel.bens, E, { eu }), id === eu ? h('div.obras', null, ['construir', 'vender', 'penhorar', 'resgatar'].map(t => obraOp(t, sel.bens))) : null));
      },
      pe: () => [h('span.caixa', null, 'Em caixa: ', h('b', null, contos(p().dinheiro)), h('small', null, `patrimônio ${num(A.patrimonio(E, id))}`)), id !== eu && op?.podeTrocar && !p().falido && bt('Propor troca', () => { fecha('bens'); abreTroca(id); }, { ico: 'troca' }), bt('Fechar', () => fecha('bens'))],
    });
  }
  function obraOp(t, i) {
    const c = CASAS[i], s = E.casas[i];
    if (c.tipo !== 'terreno' && (t === 'construir' || t === 'vender')) return null;
    if (t === 'resgatar' ? !s.penhor : s.penhor) return null;
    if (t === 'vender' && !s.nivel) return null;
    if (t === 'construir' && s.nivel >= 5) return h('p.nota', null, `${A.nomeNivel(i, 5)} já está de pé. Não há mais o que construir aqui.`);
    const pd = (op?.[t] || []).includes(i), r = simula({ t, j: eu, casa: i });
    const rot = { construir: `Construir ${s.nivel === 4 ? 'o marco' : NIVEIS[s.nivel + 1]?.toLowerCase()}`, vender: `Vender ${s.nivel === 5 ? 'o marco' : NIVEIS[s.nivel].toLowerCase()}`, penhorar: 'Hipotecar', resgatar: 'Pagar a hipoteca' }[t];
    let efeito;
    if (r.erro) efeito = r.erro;
    else { const d = r.p.dinheiro - meu().dinheiro, a0 = A.aluguel(E, i), a1 = A.aluguel(r.estado, i); efeito = [h('b', { classe: d < 0 ? 'menos' : 'mais' }, sinal(d)), ` e a caixa fica em ${num(r.p.dinheiro)}. `, c.tipo === 'companhia' ? t === 'penhorar' ? 'Para de cobrar aluguel.' : 'Volta a cobrar aluguel.' : `Aluguel de ${num(a0)} para ${num(a1)}.`]; }
    return h('div.obra-op', { classe: pd ? '' : 'nao' }, bt(rot, () => { S.toca('toque'); agir({ t, j: eu, casa: i }); }, { ico: { construir: 'obra', vender: 'demolir', penhorar: 'penhor', resgatar: 'resgatar' }[t], desab: !pd, k: 'o' + t }), h('p', null, efeito));
  }

  // ---------- troca ----------
  let mesa = null;
  function depoisDaTroca(de, para, dou, quero) {
    const N = structuredClone(E), a = A.jog(N, de), b = A.jog(N, para), D = dou.dinheiro - quero.dinheiro, P = dou.passes - quero.passes;
    a.dinheiro -= D; b.dinheiro += D; a.passes -= P; b.passes += P;
    dou.casas.forEach(i => { N.casas[i].dono = para; }); quero.casas.forEach(i => { N.casas[i].dono = de; });
    return N;
  }
  function mudancas(de, para, dou, quero) {
    const N = depoisDaTroca(de, para, dou, quero);
    return h('div.muda', null, h('h3', null, 'O que muda'), [de, para].map(id => {
      const d = A.patrimonio(N, id) - A.patrimonio(E, id);
      const fecha_ = BAIRROS.filter(b => !A.completo(E, b.id, id) && A.completo(N, b.id, id)), perde = BAIRROS.filter(b => A.completo(E, b.id, id) && !A.completo(N, b.id, id));
      return h('div.muda-de', null, medalha(jog(id)), h('div', null, h('b', null, jog(id).nome), h('p', null, 'Patrimônio ', h('b', { classe: d < 0 ? 'menos' : d > 0 ? 'mais' : '' }, d ? sinal(d) : 'igual'), `, caixa fica em ${num(A.jog(N, id).dinheiro)}`),
        fecha_.map(b => h('p.ganha', { estilo: { '--c': b.cor } }, icone(b.id), `Fecha ${b.nome}`, A.adesivo(b.cidade))), perde.map(b => h('p.perde', { estilo: { '--c': b.cor } }, icone(b.id), `Deixa de ter ${b.nome} completo`, A.adesivo(b.cidade)))));
    }));
  }
  function abreTroca(para, casa) {
    const outros = E ? E.jogadores.filter(p => p.id !== eu && !p.falido) : [];
    if (!meu() || !outros.length) return;
    if (!op?.podeTrocar) return erro('A troca abre na sua vez, antes de encerrar.');
    const novo = p => ({ para: p, dou: { dinheiro: 0, casas: [], passes: 0 }, quero: { dinheiro: 0, casas: casa != null ? [casa] : [], passes: 0 } });
    if (para || !mesa || !outros.some(p => p.id === mesa.para)) mesa = novo(para || outros[0].id);
    const pinta = () => janela('troca')?.pinta();
    const lado = (id, q, tit) => {
      const p = jog(id), poeDin = v => { q.dinheiro = Math.max(0, Math.min(p.dinheiro, Math.round(v) || 0)); pinta(); };
      const cs = A.casasDo(E, id); q.casas = q.casas.filter(i => cs.includes(i));
      return h('section.bilhete.lado', null, h('h3', null, medalha(p), tit),
        h('div.dinheiro', null, bt('−100', () => poeDin(q.dinheiro - 100), { k: id + 'm100', desab: !q.dinheiro }), bt('−10', () => poeDin(q.dinheiro - 10), { k: id + 'm10', desab: !q.dinheiro }),
          h('label', null, h('input', { inputmode: 'numeric', value: q.dinheiro, 'aria-label': `Contos de ${p.nome}`, 'data-k': id + 'din', onfocus: e => e.target.select(), onchange: e => poeDin(+e.target.value.replace(/\D/g, '')) }), h('small', null, `de ${num(p.dinheiro)}`)),
          bt('+10', () => poeDin(q.dinheiro + 10), { k: id + 'p10' }), bt('+100', () => poeDin(q.dinheiro + 100), { k: id + 'p100' })),
        h('div.fichas', null, cs.length || p.passes ? null : h('p.nota', null, 'Sem propriedades para trocar.'), cs.map(i => { const on = q.casas.includes(i), obras = CASAS[i].bairro && A.casasBairro(CASAS[i].bairro).some(k => E.casas[k].nivel && E.casas[k].dono === id); return opcao('t' + i, on, obras && !on ? null : () => { q.casas = on ? q.casas.filter(x => x !== i) : [...q.casas, i]; pinta(); }, A.selo(i), h('span', null, h('b', null, CASAS[i].nome), h('small', null, obras ? 'tem obra no bairro, venda antes' : E.casas[i].penhor ? 'hipotecada' : `vale ${num(CASAS[i].preco)}`)), A.adesivo(A.cidadeDe(i))); }),
          Array.from({ length: p.passes || 0 }, (_, k) => opcao(id + 'passe' + k, q.passes > k, () => { q.passes = q.passes > k ? k : k + 1; pinta(); }, h('span.selo', { estilo: { '--c': '#2347C5' } }, icone('passe')), h('span', null, h('b', null, 'Passe livre'), h('small', null, 'sai do Engarrafamento'))))));
    };
    const acao = () => ({ t: 'propor', j: eu, para: mesa.para, dou: structuredClone(mesa.dou), quero: structuredClone(mesa.quero) });
    const vazio = q => !q.dinheiro && !q.casas.length && !q.passes;
    abre({
      id: 'troca', titulo: 'Mesa de troca', classe: 'larga troca',
      corpo: () => [outros.length > 1 && h('div.parceiros', { role: 'group', 'aria-label': 'Trocar com' }, h('span', null, 'Trocar com'), outros.map(p => opcao('p' + p.id, mesa.para === p.id, () => { if (mesa.para !== p.id) mesa = { ...novo(p.id), dou: mesa.dou }; casa = null; pinta(); }, medalha(p), h('span', null, h('b', null, p.nome))))),
        h('div.lados', null, lado(eu, mesa.dou, 'Você dá'), lado(mesa.para, mesa.quero, `${jog(mesa.para).nome} dá`)), !(vazio(mesa.dou) && vazio(mesa.quero)) && mudancas(eu, mesa.para, mesa.dou, mesa.quero)],
      pe: () => {
        const nada = vazio(mesa.dou) && vazio(mesa.quero), r = nada ? { erro: 'Escolha o que cada lado põe na mesa.' } : simula(acao());
        return [h('p.motivo', null, r.erro || ''), bt('Cancelar', () => fecha('troca')), bt('Propor a troca', () => { const a = acao(); fecha('troca'); mesa = null; agir(a); }, { principal: 1, ico: 'troca', desab: !!r.erro || !op })];
      },
    });
  }
  function abreResposta() {
    const T = E.troca; if (!T) return;
    const lado = (id, q, t) => h('section.bilhete.lado', null, h('h3', null, medalha(jog(id)), t), h('ul.recebe', null, q.dinheiro ? h('li', null, h('b', null, contos(q.dinheiro))) : null, q.casas.map(i => h('li', null, A.selo(i), h('span', null, h('b', null, CASAS[i].nome), h('small', null, CASAS[i].bairro ? A.bairro(CASAS[i].bairro).nome : CASAS[i].tipo === 'estacao' ? 'Estação' : 'Companhia')), A.adesivo(A.cidadeDe(i)))), q.passes ? h('li', null, icone('passe'), h('b', null, `${q.passes} passe livre`)) : null, !q.dinheiro && !q.casas.length && !q.passes && h('li', null, 'Nada')));
    abre({ id: 'resposta', titulo: `Proposta de ${jog(T.de).nome}`, classe: 'larga troca', corpo: () => E.troca ? [h('div.lados', null, lado(T.de, T.dou, 'Você recebe'), lado(T.para, T.quero, 'Você dá')), mudancas(T.para, T.de, T.quero, T.dou)] : null, pe: () => [pode('negar') && bt('Recusar', () => { const a = pode('negar'); fecha('resposta'); agir(a); }), pode('aceitar') && bt('Aceitar a troca', () => { const a = pode('aceitar'); fecha('resposta'); agir(a); }, { principal: 1, ico: 'troca' })] });
  }

  // ---------- jornal ----------
  function abreJornal(ev, ms) {
    if (ms && document.hidden) return Promise.resolve(); // fica no registro, para ler depois
    return new Promise(ok => {
      const ate = E.cidade?.find(n => n.id === ev.id)?.ate, ord = E.jogadores.filter(p => !p.falido).map(p => [p, A.patrimonio(E, p.id)]).sort((a, b) => b[1] - a[1]);
      let feito = false, t; const fim = () => { if (!feito) { feito = true; clearTimeout(t); ok(); } };
      const some = () => { if (document.hidden && ms) fecha('jornal'); };
      abre({
        id: 'jornal', titulo: 'Jornal das Três Cidades', classe: 'jornal', semMoldura: true, aoFechar: () => { document.removeEventListener('visibilitychange', some); fim(); },
        corpo: () => [h('header.cabecalho', null, h('p.nome-jornal', null, 'Jornal das Três Cidades'), h('p.data', null, h('span', null, 'Rio, São Paulo, Curitiba'), h('span', null, `Edição da rodada ${E.rodada}`), h('span', null, 'Preço: 1 conto'))),
          h('h3.manchete', null, ev.titulo), h('div.pagina', null, h('div.materia', null, gravura(ev.id, CASAS[A.noticia(ev.id)?.vai]?.ponto), h('p.corpo-materia', null, ev.texto), h('p.alcance', null, ev.alcance === 'cidade' ? ['Vale para todo mundo', ate ? ` até a rodada ${ate}` : '', '.'] : ['Vale só para ', nome(ev.j), '.'])),
            h('aside.coluna', null, h('h4', null, 'As maiores fortunas'), h('ol', null, ord.map(([p, v]) => h('li', null, h('span', null, p.nome), h('b', null, num(v)))))))],
        pe: () => [ms && h('span.tempo', { estilo: { '--ms': ms + 'ms' } }), bt('Continuar', () => fecha('jornal'), { principal: 1 })],
      });
      S.toca('jornal');
      if (ms) { t = setTimeout(() => { fecha('jornal'); fim(); }, ms); document.addEventListener('visibilitychange', some); }
    });
  }

  // ---------- ajuda e ajustes ----------
  function abreAjuda() {
    abre({ id: 'ajuda', titulo: 'Como se joga', classe: 'larga ajuda', corpo: () => { const s = A.ajuda(); return h('div.manual', null, h('nav', null, s.map(x => h('button.liga', { onclick: () => x.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' }) }, x.querySelector('h3').textContent))), h('div.capitulos', null, s)); }, pe: () => bt('Fechar', () => fecha('ajuda'), { principal: 1 }) });
  }
  let qualidade = guarda.le('qualidade', 'auto');
  function controlesSom() {
    const s = S.estado() || { musica: .5, efeitos: .7, mudo: false };
    const faixa = (k, rot) => h('label.faixa', null, h('span', null, rot), h('input', { type: 'range', min: 0, max: 100, value: Math.round(s[k] * 100), 'data-k': 'som' + k, oninput: e => S.volume({ [k]: e.target.value / 100 }), onchange: () => k === 'efeitos' && S.toca('moedas') }));
    return h('div.campo', null, h('h3', null, 'Som'), faixa('musica', 'Música'), faixa('efeitos', 'Efeitos'), h('label.liga-des', null, h('input', { type: 'checkbox', checked: s.mudo, 'data-k': 'mudo', onchange: e => { S.mudo(e.target.checked); if (E && modo === 'jogo') pintaCidade(); } }), 'Desligar todo o som'));
  }
  const seg = (rot, ops, atual, f) => h('div.campo', null, h('h3', null, rot), h('div.seg', { role: 'group', 'aria-label': rot }, ops.map(([v, t]) => h('button', { 'aria-pressed': String(v === atual), 'data-k': rot + v, onclick: () => { f(v); pilha.forEach(j => j.pinta()); } }, t))));
  function abreAjustes() {
    abre({
      id: 'ajustes', titulo: 'Ajustes', classe: 'media', corpo: () => [controlesSom(),
        seg('Ritmo da partida', [[1, 'Normal'], [2, 'Rápido']], ritmo, mudaRitmo),
        seg('Qualidade da imagem', [['auto', 'Automática'], ['alta', 'Alta'], ['media', 'Média'], ['baixa', 'Baixa']], qualidade, v => { qualidade = v; guarda.poe('qualidade', v); pedirFn({ t: 'qualidade', valor: v }); }),
        h('div.campo', null, h('h3', null, 'Dicas'), bt('Mostrar as dicas de novo', () => { vistos.clear(); guarda.poe('dicas', []); fecha('ajustes'); if (op) dica(); }))],
      pe: () => [modo === 'jogo' && bt('Sair da partida', () => confirma('Sair da partida', sala ? 'O computador joga no seu lugar e a partida continua para os outros. Você pode voltar depois.' : 'A partida atual se perde. Quer voltar ao menu?', 'Sair da partida', () => { fecha('ajustes', true); pedirFn({ t: 'sair' }); }), { classe: 'grave', ico: 'sair' }), bt('Fechar', () => fecha('ajustes'), { principal: 1 })],
    });
  }

  // ---------- avisos, dicas, bilhetes voando ----------
  function anuncio(filhos, classe = '', ms = 1500) {
    hud.querySelector('.anuncio')?.remove();
    const a = h('div.anuncio', { classe, role: 'status' }, filhos); hud.append(a); setTimeout(() => a.remove(), ms / ritmo + 200);
  }
  function erro(texto) {
    avisos.querySelector('.erro')?.remove();
    const e = h('p.erro', { role: 'alert' }, String(texto ?? '')); avisos.append(e); setTimeout(() => e.remove(), 4200);
    S.toca('nao');
  }
  let dicaT;
  function tiraDica() { clearTimeout(dicaT); avisos.querySelector('.dica')?.remove(); }
  function dica() {
    tiraDica(); const p = meu(); if (!p || !op) return;
    const bairroMeu = BAIRROS.find(b => A.completo(E, b.id, eu));
    const cand = [[E.fase === 'rolar' && !p.preso, 'rolar', 'Clique em Rolar os dados ou aperte Espaço.'], [E.fase === 'compra', 'compra', 'Os desenhos mostram quanto o aluguel cresce a cada obra. Três terrenos da mesma cor fecham um bairro.'], [E.fase === 'leilao', 'leilao', 'Todos dão lances em rodízio. Quem sai não volta.'], [E.fase === 'livre' && bairroMeu, 'obra', 'Você fechou um bairro. Abra Meus bens para construir.'], [E.fase === 'voo', 'voo', 'Clique em uma casa do tabuleiro para escolher o destino.'], [E.fase === 'livre', 'livre', 'Clique em qualquer casa do tabuleiro para ler a escritura. Depois, encerre a vez.'], [E.fase === 'divida', 'divida', 'Hipoteque ou venda obras até juntar o valor. Dá para resgatar depois.'], [E.fase === 'rolar' && E.rodada > 2, 'troca', 'Falta um terreno para fechar o bairro? Proponha uma troca ao dono.']].find(c => c[0] && !vistos.has(c[1]));
    if (!cand) return;
    vistos.add(cand[1]); guarda.poe('dicas', [...vistos]);
    avisos.append(h('p.dica', null, h('span', null, cand[2]), h('button', { 'aria-label': 'Dispensar a dica', onclick: tiraDica }, icone('fechar'))));
    dicaT = setTimeout(tiraDica, 8000);
  }
  function voaNota(de, para) {
    if (calmo() || document.hidden) return;
    const r = id => (id && refs[id] ? refs[id].el.querySelector('.medalha') : cidade.querySelector('.placa-rua'))?.getBoundingClientRect(), a = r(de), b = r(para);
    if (!a || !b) return;
    for (let k = 0; k < 3; k++) {
      const n = h('i.nota-voa'); voos.append(n);
      const x = q => q.left + q.width / 2, y = q => q.top + q.height / 2, arco = Math.max(60, Math.abs(y(a) - y(b)) * .35);
      n.animate([{ transform: `translate(${x(a)}px,${y(a)}px) rotate(-8deg)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(${(x(a) + x(b)) / 2 + arco}px,${(y(a) + y(b)) / 2}px) rotate(14deg)`, offset: .5 }, { opacity: 1, offset: .85 }, { transform: `translate(${x(b)}px,${y(b)}px) rotate(4deg)`, opacity: 0 }], { duration: 620 / ritmo, delay: k * 70 / ritmo, easing: 'ease-in-out', fill: 'both' });
      setTimeout(() => n.remove(), 950);
    }
  }
  async function carimba(casa, texto, ms) {
    carimbando = A.escritura(casa, E, { carimbo: texto, eu }); fichaFixa = null; pintaBalcaoJa();
    await espera(ms); carimbando = null; pintaBalcao();
  }

  // ---------- eventos ----------
  const cen = {
    vez(ev) { escolha = {}; fichaFixa = null; pintaPlacas(); const p = jog(ev.j); if (camera === 'peao') pedirFn({ t: 'camera', modo: 'peao', alvo: ev.j }); fala([{ j: ev.j }, ehBot(p) ? ' vai jogar' : ' é a vez de jogar']); if (sala ? ev.j === eu : !ehBot(p) && pessoas().length > 1) { anuncio([medalha(p, 'grande'), h('strong', null, p.nome), h('span', null, 'é a sua vez')], 'da-vez', 1700); S.toca('vez'); return espera(700); } return espera(120); },
    rodada() { pintaCidade(); S.toca('rodada'); return espera(200); },
    async dados(ev) { S.toca('dados'); await (ev.pronto ?? espera(1050)); anuncio([face(ev.a), face(ev.b), h('strong', null, ev.a + ev.b), ev.dupla && h('span', null, 'dupla')], 'dos-dados', 1500); if (ev.dupla) S.toca('dupla'); await espera(250); },
    empate(ev) { S.toca('nao'); pintaPlacas(); anuncio([h('strong', null, 'Empate'), h('span', null, 'Quem empatou rola de novo')], '', 1800); return espera(1300); },
    ordem(ev) {
      criaPlacas(); pintaPlacas(); S.toca('vez');
      anuncio([h('strong', null, 'Quem joga primeiro'), h('ol', null, ev.lista.map(({ j, tiros }) => h('li', null, medalha(jog(j)), h('b', null, jog(j).nome), h('span', null, tiros.join(' e ')))))], 'da-ordem', 3400);
      return espera(3300);
    },
    async anda(ev) { const n = Math.min(40, Math.abs(ev.passos ?? 0)); for (let k = 0; k < n; k++) { S.toca('passo', { k }); await espera(190); } },
    voa() { S.toca('helicoptero'); return espera(1600); },
    repasse(ev) { mexe(ev.j, ev.valor); voaNota(null, ev.j); S.toca('moedas'); return espera(450); },
    paga(ev) { if (ev.de) mexe(ev.de, -ev.valor); if (ev.para) mexe(ev.para, ev.valor); voaNota(ev.de, ev.para); S.toca(ev.valor >= 100 ? 'notas' : 'moedas'); return espera(700); },
    compra(ev) { mexe(ev.j, -ev.valor); setTimeout(() => S.toca('carimbo'), 180 / ritmo); return carimba(ev.casa, 'Comprado', 1000); },
    leilao() { S.toca('martelo'); S.tensao('leilao'); balcaoFechado = ''; pintaBalcao(); return espera(500); },
    lance() { S.toca('lance'); pintaBalcao(); pintaPlacas(); return espera(380); },
    passa() { pintaBalcao(); pintaPlacas(); return espera(220); },
    arremata(ev) { mexe(ev.j, -ev.valor); S.toca('arremate'); S.tensao(null); return carimba(ev.casa, 'Arrematado', 1200); },
    encalha() { S.toca('martelo'); S.tensao(null); return espera(400); },
    obra(ev) { S.toca(ev.nivel === 5 ? 'marco' : 'obra'); if (ev.nivel === 5) anuncio([h('strong', null, A.nomeNivel(ev.casa, 5)), h('span', null, A.bairro(CASAS[ev.casa].bairro).nome)], 'marco', 2000); return espera(ev.nivel === 5 ? 1200 : 450); },
    demole() { S.toca('demole'); return espera(350); },
    penhora() { S.toca('carimbo'); return espera(350); },
    resgata() { S.toca('carimbo'); return espera(350); },
    noticia(ev) { pintaCidade(); return abreJornal(ev, (ehBot(jog(ev.j)) && ev.alcance === 'pessoa' ? 2600 : 4200 + (ev.texto || '').length * 38) / ritmo); },
    noticia_fim() { pintaCidade(); return espera(150); },
    preso(ev) { S.toca('buzinas'); anuncio([icone('engarrafamento'), h('strong', null, 'Engarrafamento'), h('span', null, `${jog(ev.j).nome} ficou preso`)], 'transito', 1500); return espera(900); },
    solto() { S.toca('solto'); return espera(300); },
    festa(ev) { pintaCidade(); S.toca('fogos'); anuncio([icone('festa'), h('strong', null, 'É festa!'), h('span', null, `${A.bairro(ev.bairro).nome} cobra em dobro`)], 'da-festa', 1900); return espera(1000); },
    proposta() { S.toca('papel'); return espera(300); },
    troca(ev) { [ev.de, ev.para].forEach(id => conta(id, jog(id).dinheiro)); S.toca('troca'); pintaPlacas(); voaNota(ev.de, ev.para); voaNota(ev.para, ev.de); anuncio([icone('troca'), h('strong', null, 'Negócio fechado')], '', 1400); return espera(800); },
    troca_nao() { S.toca('nao'); return espera(350); },
    divida() { S.tensao('divida'); S.toca('divida'); return espera(400); },
    falencia(ev) { S.toca('falencia'); S.tensao(null); pintaPlacas(); anuncio([medalha(jog(ev.j), 'grande'), h('strong', null, 'Faliu'), h('span', null, jog(ev.j).nome)], 'faliu', 2200); return espera(1500); },
    fim() { S.toca('vitoria'); S.tensao(null); return espera(600); },
  };
  async function anima(ev, estado) {
    try {
      if (!ev || !estado) return;
      E = estado; op = null; tiraDica();
      if (!Object.keys(refs).length) criaPlacas();
      const f = A.frase(ev, E);
      if (f) { const eco = ev.t === 'paga' && ['obra', 'venda', 'penhor', 'resgate'].includes(ev.motivo); if (!eco && !['dados', 'lance', 'passa'].includes(ev.t) || registro.classList.contains('aberto')) anota(f, ev.t === 'rodada' ? 'marca' : '', ev); if (!['dados', 'ordem'].includes(ev.t) && !eco) fala(f); }
      if (ev.t === 'paga' && ev.motivo === 'aluguel' && ev.para) { const s = stats(ev.para); s.recebeu += ev.valor; }
      if (ev.t === 'paga' && ev.de && !['obra', 'resgate', 'falencia'].includes(ev.motivo)) stats(ev.de).maior = Math.max(stats(ev.de).maior, ev.valor);
      if (ev.t === 'obra') stats(ev.j).obras++;
      pintaBarra();
      const p = cen[ev.t]?.(ev);
      if (p) await Promise.race([p, new Promise(r => setTimeout(r, 12000))]);
    } catch (e) { console.error('tela.anima', ev?.t, e); }
  }
  let numeros = {}; const stats = id => numeros[id] ||= { recebeu: 0, maior: 0, obras: 0 };

  // ---------- estado ----------
  function comeca(estado, quem) {
    E = estado; eu = quem; op = null; diario = []; historia = []; numeros = {}; assina = ''; fichaFixa = null; balcaoFechado = ''; escolha = {}; mesa = null; fimAberto = null; camera = 'mesa';
    while (pilha.length) fecha(null, true);
    modo = 'jogo'; mq.className = 'mq jogando'; mede(); menuEl.replaceChildren(); avisos.replaceChildren();
    hud.classList.toggle('lotada', E.jogadores.length > 4); criaPlacas(); abreRegistro(guarda.le('registro', innerWidth >= 1700)); S.tensao(null); S.musica(true);
    sincroniza(estado, quem);
  }
  function sincroniza(estado, quem) {
    E = estado; if (quem !== undefined) eu = quem;
    if (modo !== 'jogo') return;
    for (const p of E.jogadores) conta(p.id, p.dinheiro);
    const u = historia[historia.length - 1], pats = Object.fromEntries(E.jogadores.filter(p => !p.falido).map(p => [p.id, A.patrimonio(E, p.id)]));
    if (u?.rodada === E.rodada) u.pats = { ...u.pats, ...pats }; else historia.push({ rodada: E.rodada, pats });
    S.tensao(E.leilao ? 'leilao' : E.divida ? 'divida' : null);
    if (!E.troca) fecha('resposta', true);
    quando('tudo', () => { pintaPlacas(); pintaCidade(); }); pintaBalcao(); pintaBarra(); repinta();
  }
  let ultimoEu = null, ultimaFase = '';
  function mostraOpcoes(estado, quem, opcoes) {
    const trocou = ultimoEu !== quem; E = estado; eu = quem; op = opcoes; ultimoEu = quem;
    if (modo !== 'jogo') return;
    if (E.fase === 'voo' && escolha.voo != null && !podem('voar').some(a => a.casa === escolha.voo)) escolha.voo = null;
    if (E.fase === 'festa' && !bairrosFesta().includes(escolha.festa)) escolha.festa = bairrosFesta()[0];
    if (E.fase !== 'livre' && E.fase !== 'rolar') { fecha('troca', true); if (E.fase !== 'divida') fecha('bens', true); }
    if (trocou && !sala && pessoas().length > 1 && E.vez !== quem) { const p = meu(); anuncio([medalha(p, 'grande'), h('strong', null, p.nome), h('span', null, 'precisa decidir')], 'da-vez', 1700); }
    pintaPlacas(); pintaBalcao(); pintaBarra(); perguntaDaVez(); repinta();
    destacaFase();
    const f = E.fase + (E.troca ? E.troca.de : '') + quem;
    if (E.fase === 'troca' && pode('aceitar') && f !== ultimaFase) abreResposta();
    ultimaFase = f; dica();
  }
  function casa(i, estado) {
    if (estado) E = estado;
    if (modo !== 'jogo' || !E) return;
    if (i != null && op && E.fase === 'voo' && podem('voar').some(a => a.casa === i)) return escolheVoo(i);
    if (i != null && op && E.fase === 'festa' && bairrosFesta().includes(CASAS[i].bairro)) { escolha.festa = CASAS[i].bairro; pintaBalcao(); return pintaBarra(); }
    fichaFixa = i == null || fichaFixa === i ? null : i; if (fichaFixa != null) S.toca('papel'); pintaBalcao();
  }

  // ---------- fim ----------
  function abreFim() {
    const ord = lugares(), v = jog(E.vencedor) || ord[0];
    abre({
      id: 'fim', titulo: 'Fim da partida', classe: 'larga final', obrigatoria: true, corpo: () => [
        h('div.vencedor', null, medalha(v, 'enorme'), h('div', null, h('strong', null, v.nome), h('p', null, `é quem manda ${ONDE}`))),
        h('table.tabela', null, h('thead', null, h('tr', null, ['', 'Jogador', 'Patrimônio', 'Imóveis', 'Obras feitas', 'Aluguel recebido', 'Maior conta paga'].map(t => h('th', { scope: 'col' }, t)))), h('tbody', null, ord.map((p, i) => { const s = stats(p.id); return h('tr', { classe: i ? '' : 'primeiro' }, h('td', null, `${i + 1}º`), h('td.quem', null, medalha(p), h('span', null, p.nome)), h('td', null, p.falido ? 'faliu' : num(A.patrimonio(E, p.id))), h('td', null, A.casasDo(E, p.id).length), h('td', null, s.obras), h('td', null, num(s.recebeu)), h('td', null, num(s.maior))); }))),
        historia.length > 1 && h('section.campo', null, h('h3', null, 'Patrimônio ao longo da partida'), A.grafico(historia, E))],
      pe: () => sala && !sala.lider ? [h('p.motivo', null, `${sala.quem} escolhe se a turma joga de novo.`), bt('Ver o tabuleiro', () => fecha('fim'), { principal: 1 })] : [bt(sala ? 'Voltar à mesa' : 'Voltar ao menu', () => fimAberto?.('menu')), bt('Jogar de novo', () => fimAberto?.('de_novo'), { principal: 1 })],
    });
  }
  const lugares = () => [...E.jogadores].sort((a, b) => (a.lugar || 99) - (b.lugar || 99) || (a.falido ? 1 : 0) - (b.falido ? 1 : 0) || A.patrimonio(E, b.id) - A.patrimonio(E, a.id));
  function fim(estado) {
    E = estado; op = null; while (pilha.length) fecha(null, true); fichaFixa = null;
    return new Promise(ok => { fimAberto = r => { fimAberto = null; fecha('fim', true); assina = ''; ok(r); }; pintaPlacas(); pintaBalcao(); pintaBarra(); fala(['Fim da partida']); abreFim(); });
  }

  // ---------- menu ----------
  const sorteia = lugares => { const livres = PEOES.filter(p => !lugares.some(x => x?.peao === p.id)), poder = id => PEOES.find(p => p.id === id)?.poder?.nome, novos = livres.filter(p => !lugares.some(x => x?.peao && poder(x.peao) === p.poder?.nome)), l = novos.length ? novos : livres; return l[Math.floor(Math.random() * l.length)].id; };
  // Sempre 6 lugares. O que vier de uma versão antiga e não servir é trocado, sem perder o resto.
  function lerMesa() {
    const v = guarda.le('mesa', null) || {}, ls = Array.isArray(v.lugares) ? v.lugares : [{ bot: null }, { bot: 1 }, { bot: 1 }, { bot: 1 }], usados = new Set();
    const L = Array.from({ length: 6 }, (_, i) => { const l = ls[i]; return l && typeof l === 'object' ? { peao: l.peao, nome: typeof l.nome === 'string' ? l.nome.slice(0, 16) : '', bot: [0, 1, 2].includes(l.bot) ? l.bot : null, fixa: !!l.fixa } : null; });
    for (let i = 0; L.filter(Boolean).length < 2; i++) L[i] ||= { nome: '', bot: i ? 1 : null };
    // pessoas (e computadores com peça escolhida à mão) guardam a última; os outros computadores sorteiam a cada entrada
    for (const l of L) if (l) { if ((l.bot == null || l.fixa) && PEOES.some(p => p.id === l.peao) && !usados.has(l.peao)) usados.add(l.peao); else { l.peao = null; l.fixa = false; } }
    for (const l of L) if (l && !l.peao) l.peao = sorteia(L);
    return { lugares: L, rodadas: [12, 20, 30, 0].includes(v.rodadas) ? v.rodadas : 20, poderes: v.poderes !== false };
  }
  let mesaAberta = null; // mesa da sala à mostra: {mesa, lugar, olhando, pinta}
  function mostraMesa(m, { lugar, olhando }) {
    if (mesaAberta && modo === 'menu') { Object.assign(mesaAberta, { mesa: m, lugar, olhando }); return mesaAberta.pinta(); }
    fimAberto = null; mesaAberta = { mesa: m, lugar, olhando, pinta() {} }; menu({ daSala: mesaAberta });
  }
  function mudaGente(estado, quem) { E = estado; eu = quem; criaPlacas(); sincroniza(estado, quem); }
  function menu({ retratos: r, daSala } = {}) {
    if (r) retratos = r;
    while (pilha.length) fecha(null, true);
    modo = 'menu'; mq.className = 'mq no-menu'; mede(); S.tensao(null); S.hora(.45); S.musica(true); S.prepara(); E = null; op = null;
    const P = id => PEOES.find(p => p.id === id), cfg = daSala ? { get lugares() { return daSala.mesa.lugares; }, get rodadas() { return daSala.mesa.rodadas; }, get poderes() { return daSala.mesa.poderes; } } : lerMesa();
    const pede = m => { if (sala) sala.pede(m); }, chefe = () => !daSala || !!sala?.lider, mexo = i => !daSala || i === daSala.lugar || chefe() && !cfg.lugares[i]?.dono;
    return new Promise(ok => {
      const salva = () => { if (!daSala) guarda.poe('mesa', cfg); };
      const nomeLugar = l => l.dono?.nome || l.nome.trim() || P(l.peao).nome;
      const joga = () => {
        if (daSala) { S.inicia(); return pede({ t: 'comecar' }); }
        const js = cfg.lugares.map((l, i) => l && { nome: nomeLugar(l), peao: l.peao, cor: dados.CORES[i], bot: l.bot }).filter(Boolean).map((j, i) => ({ id: 'p' + (i + 1), ...j }));
        salva(); S.inicia(); S.toca('vez'); modo = 'nada'; ok({ jogadores: js, rodadas: cfg.rodadas, poderes: cfg.poderes });
      };
      const dono = id => cfg.lugares.findIndex(l => l?.peao === id);
      const poePeca = (i, id) => {
        if (daSala) return pede({ t: 'peca', i, peao: id });
        const k = dono(id); if (k >= 0 && k !== i) cfg.lugares[k].peao = cfg.lugares[i].peao; cfg.lugares[i].peao = id; cfg.lugares[i].fixa = true; pinta(); };
      const gira = (i, d) => { const n = PEOES.length; let q = PEOES.findIndex(p => p.id === cfg.lugares[i].peao); do q = (q + d + n) % n; while (dono(PEOES[q].id) >= 0 && dono(PEOES[q].id) !== i); poePeca(i, PEOES[q].id); };
      const lugar = (l, i) => {
        if (!l && !chefe()) return h('div.lugar.vago', null, h('span', null, 'Lugar livre'));
        if (!l) return h('button.lugar.vago', { onclick: () => { if (daSala) return pede({ t: 'lugar', i, bot: 1 }); cfg.lugares[i] = { peao: sorteia(cfg.lugares), nome: '', bot: 1 }; pinta(); }, 'data-k': 'vago' + i }, icone('mais'), h('span', null, daSala ? 'Pôr o computador aqui' : 'Pôr alguém aqui'));
        const p = P(l.peao);
        return h('div.lugar', { estilo: { '--cor': dados.CORES[i] } },
          cfg.lugares.filter(Boolean).length > 2 && chefe() && !l.dono && h('button.tirar', { 'aria-label': `Tirar ${nomeLugar(l)} da mesa`, title: 'Tirar da mesa', onclick: () => { if (daSala) return pede({ t: 'lugar', i, bot: null }); cfg.lugares[i] = null; pinta(); }, 'data-k': 'x' + i }, icone('fechar')),
          h('div.troca-bicho', null, mexo(i) && h('button', { 'aria-label': 'Peça anterior', title: 'Peça anterior', onclick: () => gira(i, -1), 'data-k': 'e' + i }, icone('esq')),
            h('button.retrato', { 'aria-label': `${p.nome}. Ver todas as peças`, title: 'Ver todas as peças', disabled: !mexo(i), onclick: () => galeria(i), 'data-k': 'm' + i }, medalha({ peao: l.peao, cor: dados.CORES[i] }, 'grande')),
            mexo(i) && h('button', { 'aria-label': 'Próxima peça', title: 'Próxima peça', onclick: () => gira(i, 1), 'data-k': 'd' + i }, icone('dir'))),
          daSala ? h('p.nome-sala', { classe: nomeLugar(l).length > 12 ? 'longo' : '' }, nomeLugar(l)) : h('input', { classe: (l.nome || p.nome).length > 12 ? 'longo' : '', value: l.nome, placeholder: p.nome, maxlength: 16, 'aria-label': `Nome do lugar ${i + 1}`, spellcheck: 'false', autocomplete: 'off', 'data-k': 'n' + i, oninput: e => { l.nome = e.target.value; e.target.classList.toggle('longo', (l.nome || p.nome).length > 12); salva(); } }),
          daSala && (l.dono || !chefe()) ? h('p.papel-sala', null, i === daSala.lugar ? 'Você' : l.dono ? 'Na sala' : `PC ${NIVEL_BOT[l.bot]}`) : h('select', { 'aria-label': daSala ? 'Nível do computador' : 'Quem joga', 'data-k': 's' + i, onchange: e => { if (daSala) return pede({ t: 'lugar', i, bot: +e.target.value }); l.bot = e.target.value === '' ? null : +e.target.value; salva(); } }, [['', 'Pessoa'], [0, 'PC fácil'], [1, 'PC normal'], [2, 'PC difícil']].filter(([v]) => !daSala || v !== '').map(([v, t]) => h('option', { value: v, selected: String(l.bot ?? '') === String(v) }, t))),
          cfg.poderes && p.poder?.nome && h('p.poder', { title: p.poder.texto }, h('b', null, p.poder.nome), h('span', null, p.poder.texto)));
      };
      // as 18 peças de uma vez; escolher uma ocupada troca as duas de lugar
      function galeria(i) {
        const peca = p => {
          const k = dono(p.id), minha = k === i, deOutro = daSala && k >= 0 && !minha && !!cfg.lugares[k].dono;
          return h('button.peca', { classe: minha ? 'minha' : k >= 0 ? 'ocupada' : '', estilo: { '--cor': k >= 0 ? dados.CORES[k] : p.cor }, 'aria-pressed': String(minha), disabled: deOutro, 'data-k': 'peca' + p.id,
            onclick: e => { poePeca(i, p.id); fecha('galeria'); if (e.detail === 0) menuEl.querySelector(`[data-k=m${i}]`)?.focus(); } },
            h('span.foto', null, retratos[p.id] ? h('img', { src: retratos[p.id], alt: '', draggable: 'false' }) : bicho(p.id)),
            h('b', null, p.nome), k >= 0 && h('span.de', null, minha ? 'neste lugar' : deOutro ? `com ${cfg.lugares[k].dono.nome}` : cfg.lugares[k].nome.trim() ? `com ${cfg.lugares[k].nome.trim()}` : `no lugar ${k + 1}`),
            cfg.poderes && p.poder?.nome && h('small', null, h('strong', null, p.poder.nome), p.poder.texto));
        };
        const j = abre({ id: 'galeria', titulo: `Peça do lugar ${i + 1}`, classe: 'larga galeria',
          corpo: () => [['bicho', 'Bichos'], ['lenda', 'Lendas'], ['veiculo', 'Veículos']].map(([t, rot]) => h('section', null, h('h3', null, rot), h('div.pecas', null, PEOES.filter(p => p.tipo === t).map(peca)))),
          pe: () => [h('p.motivo', null, daSala ? 'A peça de outra pessoa não dá para pegar. A do computador troca de lugar com a sua.' : 'Escolher uma peça ocupada troca as duas de lugar.'), bt('Voltar', () => fecha('galeria'))] });
        const bs = [...j.veu.querySelectorAll('.peca')]; bs.find(b => b.classList.contains('minha'))?.focus();
        j.veu.addEventListener('keydown', e => {
          const a = bs.indexOf(document.activeElement); if (a < 0 || !e.key.startsWith('Arrow')) return;
          e.preventDefault(); let b = a;
          if (e.key === 'ArrowRight') b = a + 1; else if (e.key === 'ArrowLeft') b = a - 1;
          else { // a mais próxima na linha de cima ou de baixo
            const r = bs[a].getBoundingClientRect(), s = e.key === 'ArrowDown' ? 1 : -1, x = q => q.left + q.width / 2;
            const c = bs.map((el, n) => ({ n, q: el.getBoundingClientRect() })).filter(o => (o.q.top - r.top) * s > 4).sort((u, v) => (u.q.top - v.q.top) * s || Math.abs(x(u.q) - x(r)) - Math.abs(x(v.q) - x(r)));
            b = c[0]?.n ?? a;
          }
          bs[b]?.focus();
        });
      }
      const pinta = () => {
        salva();
        const k = document.activeElement?.dataset?.k, palavras = dados.NOME.toUpperCase().split(' ');
        menuEl.replaceChildren(
          h('div.letreiro', null,
            h('div.vistas', null, [['cristo', 'rio'], ['masp', 'sp'], ['botanico', 'cwb']].map(([v, c]) => h('div', null, ponto(v), A.adesivo(c)))),
            h('h1', { 'aria-label': dados.NOME, estilo: { '--letras': Math.max(...palavras.map(x => x.length)) } }, palavras.map(x => h('span', { 'aria-hidden': 'true' }, x))),
            h('span.selo-postal', { 'aria-hidden': 'true' }, bicho('capivara'), h('b', null, '1 conto')),
            h('p', null, `Compre, construa e negocie ${ONDE}.`)),
          h('div.menu-ferrs', null, bt('Como se joga', abreAjuda, { ico: 'ajuda' }), bt('Som e ajustes', abreAjustes, { ico: 'ajustes' })),
          h('div.prateleira', null, h('div.lugares', null, cfg.lugares.map(lugar)),
            h('div.partida', null, h('div.seg', { role: 'group', 'aria-label': 'Rodadas' }, h('span', null, 'Rodadas'), [12, 20, 30, 0].map(n => h('button', { 'aria-pressed': String(cfg.rodadas === n), disabled: !chefe(), 'data-k': 'r' + n, onclick: () => { if (daSala) return pede({ t: 'regras', rodadas: n }); cfg.rodadas = n; pinta(); }, title: n ? `${n} rodadas` : 'Até sobrar um' }, n || 'Sem fim'))),
              h('label.liga-des', null, h('input', { type: 'checkbox', checked: cfg.poderes, disabled: !chefe(), 'data-k': 'pod', onchange: e => { if (daSala) return pede({ t: 'regras', poderes: e.target.checked }); cfg.poderes = e.target.checked; pinta(); } }), 'Poderes das peças'),
              daSala?.olhando.length > 0 && h('p.olhando', null, `Assistindo: ${daSala.olhando.join(', ')}`),
              chefe() ? bt('Jogar', joga, { principal: 1, classe: 'jogar', k: 'jogar' }) : h('p.aguarda', { role: 'status' }, `Esperando ${sala?.quem || 'quem abriu'} começar`))));
        if (k) [...menuEl.querySelectorAll('[data-k]')].find(x => x.dataset.k === k)?.focus({ preventScroll: true });
      };
      if (daSala) daSala.pinta = () => { pinta(); repinta(); };
      pinta();
    });
  }

  addEventListener('pointerdown', () => S.inicia(), { once: true, capture: true });
  addEventListener('keydown', () => S.inicia(), { once: true, capture: true });

  return { menu, mesa: mostraMesa, mudaGente, retratos: r => { retratos = r; }, emSala: s => { sala = s; if (modo === 'jogo' && E?.fase === 'fim') { assina = ''; pintaBarra(); repinta(); } }, comeca, sincroniza, aoAgir: f => { agirFn = f; }, aoPedir: f => { pedirFn = f; if (qualidade !== 'auto') f({ t: 'qualidade', valor: qualidade }); }, mostraOpcoes, anima, casa, fim, erro, abre: { bens: abreBens, troca: abreTroca, ajuda: abreAjuda, ajustes: abreAjustes, jornal: abreJornal, registro: abreRegistro } };
}
