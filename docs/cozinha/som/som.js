// Som do jogo, ao vivo. Tudo sintetizado: nenhum arquivo gravado, nada baixado. Uso em STATUS.md.
//   const som = criaSom(); som.acorda() em qualquer toque; som.musica('feira'); som.evento(ev, estado, eu); som.quadro(estado, fase, eu) a cada quadro.
import { ambiente } from '../regras/ambiente.js';
import { criaMesa, amostra, tem, quantas, chavesFx, chavesVoz, chavesCompasso, FX, LACOS, MUSICAS } from './mesa.js';
import { abre } from './musicas.js';
import { BICHOS } from './efeitos.js';
const agora = () => performance.now(), prende = (v, a, b) => v < a ? a : v > b ? b : v;
const CHAO = { feira: 'pedra', rio: 'madeira', arraial: 'terra', trem: 'madeira', carnaval: 'madeira', mata: 'terra', circo: 'terra', serra: 'pedra' };
const DURO = ['mandioca', 'carne', 'coco'], FOLHA = ['couve'];
const curva = (v, padrao) => (v * v) / (padrao * padrao); // com o volume de fábrica da tela a mistura fica como foi medida

export function criaSom() {
  const cfg = { musica: .7, efeitos: .9, mudo: false };
  let M = null, tocado = false, quer = null, peca = null, espera = 0, morto = false, ultT = -1, ultMud = 0;
  let tExt = 0, tExtQd = -1e9, tAuto = 0, andamento = 1, fase = null, est = null, eus = null, W = 15, vistoT = -1, vistoEm = 0, parado = true, ultQuadro = 0;
  const passos = new Map(), boca = new Map(), cedo = new Map(); let vence = 0, custo = 0, geadaAntes = 0, gelou = false;

  // ---------- preparo: contas pesadas em fatias curtas, a música pedida na frente ----------
  const fila = [], naFila = new Set(), feitas = new Map(); let bomba = null;
  const poe = (chaves, frente) => { const n = []; for (const c of chaves) if (!tem(c) && (frente || !naFila.has(c))) { naFila.add(c); n.push(() => amostra(c)); } frente ? fila.unshift(...n) : fila.push(...n); if (n.length) puxa(); };
  function puxa() { if (bomba) return; bomba = setTimeout(function gira() { const t0 = agora(); while (fila.length && agora() - t0 < 5) { try { fila.shift()(); } catch (e) { console.warn('som: preparo', e); } } bomba = fila.length ? setTimeout(gira, 6) : null; }, 0); }
  // prepara(tema): devolve uma promessa que se cumpre quando a música está pronta para tocar
  function prepara(tema) {
    if (!MUSICAS[tema]) return Promise.resolve(); let p = feitas.get(tema); if (p) return p;
    p = new Promise(ok => { const n = abre(tema).compassos, t = []; for (let k = 0; k < n * 2; k++) t.push(() => { for (const c of chavesCompasso(tema, k)) if (!tem(c)) { extra.push(() => amostra(c)); } }); const extra = [], anda = () => { if (extra.length) { fila.unshift(...extra.splice(0), anda); } else ok(); }; fila.unshift(...t, anda); puxa(); });
    feitas.set(tema, p); p.then(() => { p.pronto = true; }); return p;
  }

  // ---------- acordar, dormir e voltar ----------
  function monta() {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return false;
    M = criaMesa(new C({ latencyHint: 'interactive' })); M.volume(curva(cfg.musica, .7), curva(cfg.efeitos, .9)); if (cfg.mudo) M.mudo(true); M.ctx.onstatechange = () => { ultMud = agora(); }; peca = null; espera = 0; ultMud = agora(); ultT = -1; return true;
  }
  function fecha() { if (M && M.ctx.state !== 'closed') M.ctx.close()?.catch?.(() => {}); M = null; }
  function acorda() {
    tocado = true; if (morto || M?.ctx.state === 'closed') { fecha(); morto = false; }
    if (!M && !monta()) return;
    if (M.ctx.state !== 'running') { const s = M.ctx.createBufferSource(); s.buffer = M.ctx.createBuffer(1, 1, 22050); s.connect(M.ctx.destination); s.start(0); } // o iPhone só libera o som se algo tocar dentro do gesto
    if (M.ctx.state !== 'running' && !document.hidden) M.ctx.resume()?.catch?.(() => {});
    tique();
  }
  const gesto = () => { if (!tocado || !M || morto || M.ctx.state !== 'running') acorda(); };
  for (const g of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) globalThis.addEventListener?.(g, gesto, { capture: true, passive: true });
  // Quem joga só com controle: botão de controle não é gesto para todo navegador, mas onde a página já tem licença (quadro com allow="autoplay",
  // site com som liberado, Firefox) basta pedir. Um botão apertado tenta acordar; se o navegador recusar, estado().precisaToque continua verdadeiro.
  let padAntes = false, padEm = -1e9; const pad = setInterval(() => { if (document.hidden || (M && tocado && !morto && M.ctx.state === 'running')) return; let on = false; try { for (const p of navigator.getGamepads?.() ?? []) if (p?.connected && p.buttons.some(b => b.pressed)) on = true; } catch { return; } if (on && !padAntes && agora() - padEm > 400) { padEm = agora(); acorda(); } padAntes = on; }, 60);
  const volta = () => { if (!M || !tocado) return; if (document.hidden) M.ctx.suspend()?.catch?.(() => {}); else { ultMud = agora(); M.ctx.resume()?.catch?.(() => {}); } };
  document.addEventListener('visibilitychange', volta); globalThis.addEventListener?.('pageshow', volta); globalThis.addEventListener?.('focus', volta);
  const vivo = () => M && tocado && M.ctx.state === 'running' && !morto;

  // ---------- relógio da música: 10 vezes por segundo, agenda 0,4 s à frente ----------
  function tique() {
    if (!M || !tocado || document.hidden) return; const c = M.ctx.currentTime, a = agora();
    if (M.ctx.state !== 'running') { if (M.ctx.state === 'interrupted') M.ctx.resume()?.catch?.(() => {}); return; }
    if (c !== ultT) { ultT = c; ultMud = a; } else if (a - ultMud > 2500) { morto = true; return; }  // dormiu e não voltou: o próximo toque abre outro
    if (!parado && a - vistoEm > 800) para(true);
    if (peca && peca.tema !== quer) { peca.para(c, .14); peca = null; espera = Math.max(espera, c + .25); }
    if (!peca && quer && c >= espera - .3) { const p = prepara(quer); if (p.pronto) { peca = M.peca(quer, Math.max(c + .08, espera)); M.afina(quer); } }
    if (peca) { const t0 = agora(); peca.alcanca(c); peca.avanca(c + .4, tensaoDe(), andamento); custo += agora() - t0; }
  }
  const relogio = setInterval(tique, 100);
  const tensaoDe = () => agora() - tExtQd < 6000 ? Math.max(tExt, tAuto * .8) : tAuto;
  function para(p) { if (p === parado) return; parado = p; if (M) { M.abafa(p && quer && quer !== 'menu' && quer !== 'fim'); if (p) M.calaLacos(); } }

  // ---------- quem é quem ----------
  const meu = id => !eus || eus.has(id), listaEu = eu => { const l = eu == null ? null : Array.isArray(eu) ? eu : typeof eu === 'string' ? [eu] : eu.meus; if (l) { if (!eus || eus.size !== l.length || l.some(x => !eus.has(x))) eus = new Set(l); } };
  const cozDe = (E, id) => E?.coz?.find(c => c.id === id), lado = x => x == null ? 0 : prende((x / W - .5) * 1.25, -.7, .7);
  function fala(E, id, gesto, x, chance = 1, folga = 900) { const c = cozDe(E, id); if (!c || !BICHOS[c.boneco] || Math.random() > chance) return; const a = agora(); if (a - (boca.get(id) ?? -1e9) < folga) return; boca.set(id, a); M.voz(c.boneco, gesto, { pan: lado(x), ganho: meu(id) ? 1 : .7 }); }
  const espacado = (k, ms) => { const a = agora(); if (a - (cedo.get(k) ?? -1e9) < ms) return false; cedo.set(k, a); return true; };
  const tipoMao = c => { const t = c?.mao?.t; return !t || t === 'ing' ? '' : t === 'prato' ? '_prato' : t === 'lenha' ? '_lenha' : '_vasilha'; };

  // ---------- eventos ----------
  const falhou = new Set();
  function evento(ev, estado, eu) { try { reage(ev, estado, eu); } catch (e) { if (!falhou.has(ev?.t)) { falhou.add(ev?.t); console.warn('som: evento', ev?.t, e); } } }
  function reage(ev, E, eu) {
    if (eu != null) listaEu(eu); if (E) { est = E; if (agora() - ultQuadro > 1000 && fase) segue(E); }
    if (ev.t === 'fim') { andamento = 1; } if (!vivo() || cfg.mudo) { if (ev.t === 'fim' && quer) { quer = 'fim'; } return; }
    const x = lado(ev.x), g = ev.c == null || meu(ev.c) ? 1 : .55, c = ev.c != null ? cozDe(E, ev.c) : null, s = ev.e != null ? E?.est?.find(q => q.id === ev.e) : null, fx = (n, o) => M.fx(n, { pan: x, ganho: g, ...o });
    switch (ev.t) {
      case 'pega': fx('pega' + tipoMao(c)); break;
      case 'larga': { const t = ev.fora ? '' : s?.item?.t; fx(t === 'prato' ? 'larga_prato' : t === 'lenha' ? 'larga_lenha' : t && t !== 'ing' ? 'larga_vasilha' : 'larga'); break; }
      case 'corta_passo': { const i = s?.item?.i; fx(DURO.includes(i) ? 'corta_duro' : FOLHA.includes(i) ? 'corta_folha' : 'corta'); break; }
      case 'soca_passo': fx('soca'); break;
      case 'passo_lava': fx('esfrega'); break;
      case 'alerta': fx('alerta', { ganho: prende(.72 + (ev.nivel ?? 3) * .06, .7, 1.1), sobe: (ev.nivel ?? 1) * .5 }); break;
      case 'queimou': fx('queimou', { ganho: 1 }); if (ev.c) fala(E, ev.c, 'susto', ev.x); break;
      case 'fogo': if (espacado('fogo', 700)) fx('fogo', { ganho: 1 }); break;
      case 'entrega': fx('entrega', { ganho: 1 }); if (ev.gorjeta > 0) M.fx('moeda', { t: M.ctx.currentTime + .34, pan: x }); if (ev.combo > 1) M.fx('combo', { t: M.ctx.currentTime + .2, pan: x, sobe: [0, 0, 2, 4, 7][Math.min(4, ev.combo - 1)] }); fala(E, ev.c, 'comemora', ev.x, .85); break;
      case 'errou': if (g === 1 && espacado('errou', 220)) fx('errou'); break;
      case 'pedido': fx('pedido', { pan: 0 }); break;
      case 'pedido_perdido': fx('pedido_perdido', { pan: 0 }); break;
      case 'esbarra': if (espacado('esbarra' + ev.c, 180)) { fx('esbarra'); fala(E, ev.o ?? ev.c, 'susto', ev.x, .35, 2500); } break;
      case 'caiu': fx(fase?.tema === 'rio' ? 'caiu_agua' : 'caiu'); fala(E, ev.c, 'susto', ev.x); break;
      case 'atropela': fx('atropela', { ganho: Math.max(g, .8) }); fala(E, ev.c, 'susto', ev.x); break;
      case 'tonto': M.fx('tonto', { t: M.ctx.currentTime + .3, pan: x, ganho: g }); break;
      case 'sinal': fx('sinal', { ganho: 1 }); fala(E, ev.c, 'sinal', ev.x, 1, 350); break;
      case 'jeito': fx('jeito_' + (FX['jeito_' + ev.j] ? ev.j : 'carisma'), { ganho: 1 }); fala(E, ev.c, 'jeito', ev.x, 1, 0); break;
      case 'jeito_cheio': if (g === 1) fx('jeito_cheio'); break;
      case 'aviso': fx(FX['aviso_' + ev.o] ? 'aviso_' + ev.o : 'aviso', { pan: 0 }); break;
      case 'tempo': if (ev.resta > 30) fx('tempo', { pan: 0 }); else if (ev.resta > 10) fx('tempo_final', { pan: 0 }); else fx('tique', { pan: 0, ganho: .8 + (10 - ev.resta) * .035, sobe: ev.resta <= 3 ? 3 : 0 }); break;
      case 'comeca': fx('comeca', { pan: 0 }); break;
      case 'contagem': fx('contagem', { pan: 0, sobe: 0 }); break;
      case 'fim': { const t = M.ctx.currentTime, n = prende(ev.estrelas | 0, 0, 3); peca?.fecha(t); peca = null; M.calaLacos(); parado = true; espera = t + [2.4, 3, 3.4, 4.2][n]; M.fx('fim' + n, { t: t + .35 }); if (quer) quer = 'fim'; prepara('fim'); if (n) for (const [i, z] of (E?.coz ?? []).slice(0, 4).entries()) if (BICHOS[z.boneco]) M.voz(z.boneco, 'comemora', { t: t + 1 + i * .22, pan: (i - 1.5) * .3, ganho: .8 }); break; }
      case 'redemoinho_pega': case 'redemoinho_solta': fx(ev.t, { ganho: 1 }); break;
      case 'pula': fx('pula', { ganho: ev.c == null ? .6 : g }); if (ev.c != null) fala(E, ev.c, 'comemora', ev.x, .25, 4000); break;
      case 'pousa': fx('pousa', { ganho: ev.c == null ? .6 : g }); break;
      case 'sem_lenha': if (espacado('lenha' + ev.e, 900)) fx('sem_lenha', { ganho: 1 }); break;
      case 'clique': fx('ui_toca'); break; case 'janela': fx(ev.on ? 'ui_escolhe' : 'ui_volta'); break;
      case 'estrela': fx('estrela', { sobe: ((ev.n ?? 1) - 1) * 2 }); break;
      default: if (FX[ev.t]) fx(ev.t); // cortou socou bateu poe troca junta pronto apagou lavou prato_volta corre arremessa pega_no_ar cai_item boia voltou
    }
  }

  // ---------- sons que seguem o estado ----------
  function quadro(E, f, eu, amb) { const a = agora(); if (!E || a - ultQuadro < 48) return; ultQuadro = a; if (f) fase = f; if (eu != null) listaEu(eu); est = E; try { segue(E, amb); } catch (e) { if (!falhou.has('quadro')) { falhou.add('quadro'); console.warn('som: quadro', e); } } custo += agora() - a; }
  function segue(E, amb) {
    const a = agora(); if (E.t !== vistoT) { vistoT = E.t; vistoEm = a; if (E.etapa !== 'fim') para(false); }
    if (fase?.mapa) W = fase.mapa[0].length;
    for (const c of E.coz ?? []) if (BICHOS[c.boneco] && !feitas.has('v' + c.boneco)) { feitas.set('v' + c.boneco, true); poe(chavesVoz(c.boneco)); }
    const semfim = E.modo === 'semfim', r = E.resta, jogando = E.etapa === 'jogando';
    andamento = !jogando ? 1 : semfim ? 1 + Math.min(.16, Math.floor(E.t / 90) * .03) : r <= 30 ? 1.17 : r <= 60 ? 1.08 : 1;
    // tensão calculada aqui; quem chamar tensao() manda
    let fogos = 0, somaF = 0, xF = 0; const L = {}; const poeL = (n, v, x) => { const l = L[n] ??= { v: 0, x: 0 }; l.v += v; l.x += v * x; };
    for (const s of E.est ?? []) {
      const it = s.item, apagado = s.lenha != null && s.lenha <= 0; if (s.lenha > 0) poeL('lenha', (it?.c?.length && it.q < 2 ? .45 : .2) + .5 * s.lenha, s.x); if (s.fogo > 0) { fogos++; somaF += .5 + s.fogo * .5; xF += (.5 + s.fogo * .5) * s.x; }
      if (it?.c?.length && it.q < 2 && !apagado) { if (s.e === 'fritadeira' && it.t === 'cesto') poeL('fritura', 1, s.x); else if (s.e === 'fogao') poeL(it.t === 'frigideira' ? 'fritura' : 'fervura', it.t === 'frigideira' ? .7 : .4 + .6 * Math.min(1, it.q), s.x); }
      if (s.e === 'liquidificador' && it?.t === 'ing' && it.p === 'cru') poeL('liquidificador', 1, s.x);
    }
    if (somaF) { L.fogo = { v: somaF, x: xF }; }
    let urg = 0, p1 = null; for (const p of E.pedidos ?? []) { const q = 1 - p.resta / p.total; if (q > urg) urg = q; if (!p1 || p.resta < p1.resta) p1 = p; }
    tAuto += (prende((jogando ? .08 : 0) + Math.max(0, urg - .55) * .9 + Math.min(4, E.pedidos?.length ?? 0) * .05 + Math.min(3, fogos) * .16 + (!semfim && jogando ? r <= 30 ? .55 : r <= 60 ? .32 : 0 : Math.min(.4, E.t / 600)) + Math.min(4, E.combo ?? 0) * .04, 0, 1) - tAuto) * .08;
    if (!vivo()) return; const t = M.ctx.currentTime;
    for (const c of E.coz ?? []) { if (c.acao === 'lava') poeL('agua', meu(c.id) ? 1 : .6, c.x); if (c.acao === 'apaga') poeL('extintor', meu(c.id) ? 1 : .6, c.x); }
    const A = amb ?? (fase ? ambiente(fase, E.t) : null);
    if (A) { if (A.mare > .02) poeL('mare', A.mare, W / 2); const v = Math.hypot(...(A.vento ?? [0, 0])); if (v > .05) poeL('vento', Math.min(1, .4 + v * .3) * Math.min(1, v * 2), W / 2 - (A.vento[0] || 0) * 2);
      for (const m of fase?.moveis ?? []) { const q = A.moveis?.[m.id]; if (!q) continue; const vel = Math.hypot(q.vx, q.vz) + Math.abs(q.va) * 1.5; if (vel > .08) poeL('bonde', Math.min(1.2, vel / 2.5) * (m.atropela ? 1.25 : .6), q.x + (m.mapa?.[0]?.length ?? 1) / 2); }
      for (const r of A.redemoinhos ?? []) if (r.f > .02) poeL('redemoinho', r.f, r.x);
      const ge = A.geada || 0; if (ge > .02) poeL('geada', ge, W / 2); if (jogando && ge > .05 && ge > geadaAntes && !gelou) { gelou = true; M.fx('geada'); } if (ge < .02) gelou = false; geadaAntes = ge; }
    if (LACOS['amb_' + fase?.tema]) poeL('amb_' + fase.tema, 1, W / 2);
    if (parado || !jogando) { M.calaLacos(t); } else { for (const n of Object.keys(LACOS)) { const l = L[n]; if (!l) M.laco(n, 0); else M.laco(n, Math.min(1.5, Math.sqrt(l.v)), lado(l.x / l.v), n === 'bonde' ? .8 + Math.min(.5, l.v * .3) : 1); } }
    // pedido vencendo: relógio de madeira que aperta
    if (jogando && p1 && p1.resta > 0 && p1.resta < Math.min(12, p1.total * .3) && a >= vence) { vence = a + (p1.resta < 5 ? 750 : 1600); M.fx('pedido_vence', { ganho: p1.resta < 5 ? 1 : .75, sobe: p1.resta < 5 ? 2 : 0 }); }
    // passos: pela distância andada
    const piso = CHAO[fase?.tema] ?? 'pedra';
    for (const c of E.coz ?? []) { let q = passos.get(c.id); if (!q) passos.set(c.id, q = { x: c.x, z: c.z, d: 0 }); const d = Math.hypot(c.x - q.x, c.z - q.z); q.x = c.x; q.z = c.z; if (d > 1.5 || c.caiu || c.voo) { q.d = 0; continue; } if (d < .012) { q.d = Math.min(q.d, .3); continue; } q.d += d;
      if (q.d > (c.corre ? .85 : .62) && jogando) { q.d = 0; const n = meu(c.id); if (n || espacado('passo', 90)) { const cel = c.mv == null ? fase?.mapa?.[Math.floor(c.z)]?.[Math.floor(c.x)] : null, alaga = A && A.mare > .3 && cel === ',', gelo = A && A.geada > .25 && cel != null && fase.legenda?.[cel]?.gelo; M.fx('passo_' + (alaga ? 'agua' : gelo ? 'gelo' : c.mv != null && fase?.tema !== 'rio' ? 'metal' : piso), { pan: lado(c.x), ganho: n ? 1 : .45 }); } } }
  }
  setTimeout(() => { poe(chavesFx()); }, 200);

  return {
    acorda, evento, quadro, prepara,
    musica(tema) { const q = tema && MUSICAS[tema] ? tema : null; if (tema && !q) console.warn('som: música desconhecida', tema); if (q === quer) return; quer = q; if (q) { prepara(q); if (q !== 'menu' && q !== 'fim') { tAuto = 0; andamento = 1; } } if (q === 'menu' || q === 'fim' || !q) { andamento = 1; tAuto = 0; tExtQd = -1e9; parado = false; para(true); if (M) M.abafa(false); passos.clear(); vence = 0; } tique(); },
    tensao(v) { tExt = prende(+v || 0, 0, 1); tExtQd = agora(); },
    toca(nome, o) { if (vivo() && !cfg.mudo) M.fx(nome, o); },
    voz(boneco, gesto = 'sinal', o) { if (vivo() && !cfg.mudo && BICHOS[boneco]) M.voz(boneco, gesto, o); },
    volume(v = {}) { for (const k of ['musica', 'efeitos']) if (Number.isFinite(v[k])) cfg[k] = prende(v[k], 0, 1); if (M) M.volume(curva(cfg.musica, .7), curva(cfg.efeitos, .9)); },
    mudo(v) { cfg.mudo = !!v; M?.mudo(cfg.mudo); },
    estado: () => ({ ...cfg, ativo: !!vivo(), precisaToque: !vivo() && !document.hidden, contexto: M?.ctx.state ?? 'nenhum', tema: quer, tocando: peca?.tema ?? null, compasso: peca?.n ?? 0, bpm: peca?.bpm ?? 0, andamento, tensao: tensaoDe(), vozes: M?.vozes.filter(v => v.fim > M.ctx.currentTime).length ?? 0, continuos: M?.lacosVivos() ?? [], amostras: quantas(), fila: fila.length, custoMs: custo }),
    larga() { clearInterval(relogio); clearInterval(pad); clearTimeout(bomba); fila.length = 0; for (const g of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) globalThis.removeEventListener?.(g, gesto, { capture: true }); document.removeEventListener('visibilitychange', volta); globalThis.removeEventListener?.('pageshow', volta); globalThis.removeEventListener?.('focus', volta); fecha(); tocado = false; },
  };
}
