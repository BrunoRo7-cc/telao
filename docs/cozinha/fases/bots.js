// Ajudantes do computador. pensa(estado, fase, idCoz, memoria, nivel) -> entrada, a cada passo.
// Como funciona: `analisa` olha a cozinha inteira e lista o que falta para cada pedido (tarefas) e para que serve cada item que já existe (papéis).
// Cada ajudante, umas quatro vezes por segundo, escolhe a tarefa que rende mais para ele (urgência menos tempo de chegar), reserva e anda.
// Nada de plano comprido guardado: se a pessoa faz antes, a tarefa some da lista e o ajudante escolhe outra.
import { FAZ, VASILHAS, PRATOS, BONECOS } from '../regras/dados.js';
import { ambiente, NUM, gruposDe } from '../regras/motor.js';
import { DT, rede, noDe, alcanca, trilha, voo, mundo, perigo, oQueHa, sopra } from './caminho.js';

const NIVEL = [
  { pensa: .55, pausa: .45, vel: .78, lanca: false, corre: 0, adianta: false, calma: 1.2 },
  { pensa: .28, pausa: .12, vel: .93, lanca: true, corre: 4.5, adianta: true, calma: 1.45 },
  { pensa: .18, pausa: .02, vel: 1, lanca: true, corre: 2.4, adianta: true, calma: 1.5 },
];
const JEITO = Object.fromEntries(BONECOS.map(b => [b.id, b.jeito])), PREPARA = Object.fromEntries(Object.entries(FAZ).map(([e, f]) => [f.p, e]));
const quadros = new WeakMap(), W = { x: 0, z: 0 }, V = { x: 0, z: 0 };
const comp = it => it.i + ':' + it.p, dentro = (c, d) => c.every(k => d.includes(k)), ehVas = it => !!it && it.t in VASILHAS;
const giro = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
const semente = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

// ---------------------------------------------------------------- a cozinha vista por todos
function quadro(E) { let q = quadros.get(E); if (!q) quadros.set(E, q = { res: new Map(), sinais: new Map(), t: -1, a: null }); if (E.t < q.t) { q.res.clear(); q.sinais.clear(); q.t = -1; } return q; }
const preso = (q, k, id, t) => { const r = q.res.get(k); return !!r && r.id !== id && r.ate > t; };

function analisa(E, fase, G, adianta, q) {
  const P = G.P, itens = [], usado = new Set(), papel = new Map(), tarefas = [], faltaVas = new Set(), cheias = new Set();
  for (const c of E.coz) if (c.mao) itens.push({ it: c.mao, c });
  E.est.forEach((s, k) => { if (s.item) itens.push({ it: s.item, s, k }); });
  for (const j of E.chao) if (!j.boia) itens.push({ it: j.item, j, ar: j.y > .3 || !!j.vy || !!j.giro || !!j.voo });
  const livres = {}; for (const e in FAZ) livres[e] = 0; for (const s of E.est) if (FAZ[s.e] && !s.item && !(s.fogo > 0)) livres[s.e]++;
  for (const c of E.coz) if (c.mao?.t === 'ing' && c.mao.p === 'cru') for (const e in FAZ) if (P.serve[e].has(c.mao.i)) { livres[e]--; break; }
  const emUso = s => E.coz.some(c => c.bot == null && c.alvo === s.id && (c.acao === 'corta' || c.acao === 'soca'));
  const tarefa = (t, key, pts, rank, o) => { tarefas.push({ t, key, pts, rank, ...o }); };
  const pega = (x, pts, rank) => { if (x.c || x.ar || x.s?.fogo > 0) return; tarefa('pega', 'i:' + x.it.id, pts, rank, { x }); };
  // caminho de um 'ingrediente:preparo' até existir solto. Devolve o item quando já está pronto.
  const precisa = (k, o, rank, destino, papelPronto) => {
    let m = null, mp = -1;
    for (const x of itens) if (x.it.t === 'ing' && !usado.has(x.it) && comp(x.it) === k) { const v = x.c ? 3 : x.s ? 2 : 1; if (v > mp) { mp = v; m = x; } }
    if (m) { usado.add(m.it); papel.set(m.it.id, { ...papelPronto, rank }); return m; }
    const [i, p] = k.split(':'), key = 'n:' + o.id + ':' + k;
    if (p === 'cru') { tarefa('caixa', key, 27, rank, { i, destino }); return null; }
    const e = PREPARA[p]; if (!e) return null; m = null; mp = -1;
    for (const x of itens) if (x.it.t === 'ing' && !usado.has(x.it) && x.it.i === i && x.it.p === 'cru') { const v = x.s?.e === e ? 3 : x.c ? 2 : 1; if (v > mp) { mp = v; m = x; } }
    if (m) {
      usado.add(m.it);
      if (m.s?.e === e) { if (e !== 'liquidificador' && !emUso(m.s)) tarefa('usa', 'e:' + m.s.id, 42, rank, { x: m }); }
      else { papel.set(m.it.id, { v: 'prepara', e, rank }); if (livres[e] > 0) { if (!m.c) livres[e]--; pega(m, 32, rank); } }
      return null;
    }
    if (livres[e] > 0) { livres[e]--; tarefa('caixa', key, destino?.vas ? 26 : 20, rank, { i, prep: e, destino }); } else cheias.add(e);
    return null;
  };
  const pedido = (o, rank, fant) => {
    const D = PRATOS[o.prato]; let pl = null, mp = 0;
    if (!fant) for (const x of itens) if (x.it.t === 'prato' && !x.it.sujo && x.it.c.length && !usado.has(x.it) && dentro(x.it.c, D.c)) { const v = x.it.c.length + (x.c ? .5 : 0); if (v > mp) { mp = v; pl = x; } }
    const tem = pl ? pl.it.c : []; if (pl) usado.add(pl.it);
    if (pl && tem.length === D.c.length) { papel.set(pl.it.id, { v: 'entrega', rank }); pega(pl, 62, rank); return; }
    const serve = [], quase = [], soltos = []; let total = 0;
    for (const g of gruposDe(o.prato)) {
      if (tem.includes(g.sai[0])) continue; total++; let v = null, m = -1;
      for (const x of itens) if (x.it.t === g.v && !usado.has(x.it) && !(x.it.q >= 2) && !(x.s?.fogo > 0) && dentro(x.it.c, g.in) && !(fant && x.it.c.length === g.in.length)) { const n = x.it.c.length * 10 + (x.s?.e === VASILHAS[g.v].em ? 4 : 0) + (x.c ? 1 : 0); if (n > m) { m = n; v = x; } }
      if (!v) { if (!fant) faltaVas.add(g.v); continue; }
      usado.add(v.it); const falta = g.in.filter(k => !v.it.c.includes(k)), noFogo = v.s?.e === VASILHAS[g.v].em;
      if (!falta.length) {
        if (v.it.q >= 1) { serve.push(v); papel.set(v.it.id, { v: 'serve', rank }); }
        else { papel.set(v.it.id, { v: 'fogo', rank }); if (!noFogo) pega(v, 40, rank); else if ((1 - v.it.q) * NUM.cozinha[v.it.t] < 3.5) quase.push(v); }
      } else { papel.set(v.it.id, { v: 'fogo', rank }); for (const k of falta) { const m = precisa(k, o, rank, { vas: v }, { v: 'poe', vas: v }); if (m && !v.c) pega(m, 36, rank); } }
    }
    for (const k of D.c) {
      if (tem.includes(k) || PREPARA[k.split(':')[1]] == null) continue; total++;
      const m = precisa(k, o, rank, { prato: pl }, { v: 'junta', prato: pl }); if (m) soltos.push(m);
    }
    if (fant) return; const prontos = serve.length + soltos.length; if (!prontos && !(quase.length && pl)) { if (quase.length && total === 1) prato(o, rank, 16, quase); return; }
    if (!pl) { pl = prato(o, rank, prontos === total ? 44 : serve.length ? 36 : 16, serve.concat(quase), soltos); if (!pl) return; } else papel.set(pl.it.id, { v: 'monta', vas: serve.concat(quase), itens: soltos, rank });
    if (pl.c) return;                                          // quem está com o prato na mão busca o resto
    for (const m of soltos) { papel.set(m.it.id, { v: 'junta', prato: pl, rank }); pega(m, 38, rank); }
    if (serve.length && (!soltos.length || serve.some(v => v.it.q > 1.3))) pega(pl, 48, rank);
  };
  // um prato vazio para este pedido: na mão de alguém, largado ou da pilha
  const prato = (o, rank, pts, vas, soltos = []) => {
    let m = null; for (const x of itens) if (x.it.t === 'prato' && !x.it.sujo && !x.it.c.length && !usado.has(x.it) && !(x.s?.fogo > 0) && (!m || x.c && !m.c)) m = x;
    if (m) { usado.add(m.it); papel.set(m.it.id, { v: 'monta', vas, itens: soltos, rank }); if (!m.c && !soltos.length) pega(m, pts, rank); return m; }
    tarefa('prato', 'p:' + o.id, pts, rank, { perto: vas[0] || soltos[0] }); return null;
  };
  // o que a pessoa pediu com o sinal vem na frente
  let sinal = null;
  for (const c of E.coz) if (c.bot == null) {      // o sinal some da tela em segundos; o pedido vale até ser atendido, ou 15 s
    if (c.sinal && q.sinais.get(c.id)?.fim !== c.sinal.ate) q.sinais.set(c.id, { o: c.sinal.o, fim: c.sinal.ate, ate: E.t + 15 });
    const s = q.sinais.get(c.id); if (!s || s.ate < E.t || c.caiu > 0) continue; sinal = s.o; if (!s.o.includes(':')) continue;
    if (c.mao?.t === 'ing' && comp(c.mao) === s.o) { s.ate = 0; continue; }
    const m = precisa(s.o, { id: 's' + c.id }, -3, { coz: c }, { v: 'gente', coz: c }); if (!m) continue; if (m.c) continue;
    const a = mundo(P, ambiente(fase, E.t), c.mv, c.x, c.z, {}), o = m.s || m.j, b = mundo(P, ambiente(fase, E.t), o.mv, o.x, o.z, {}); if (Math.hypot(a.x - b.x, a.z - b.z) < 2.3) { if (!s.perto) { s.perto = 1; s.ate = E.t + 5; } } else pega(m, 48, -3);
  }
  E.pedidos.forEach((o, k) => pedido(o, k + (o.resta < 7 ? 4 : 0) - (o.resta < 25 ? .5 : 0), false));
  if (adianta && itens.filter(x => x.it.t === 'ing').length < 9) fase.pratos.forEach((p, k) => { if (!E.pedidos.some(o => o.prato === p) && PRATOS[p]) pedido({ id: 'f' + p, prato: p }, 8 + k * .5, true); });
  // sobras, louça, fogo
  let limpos = 0, sujos = 0, balcoes = 0; const pilhas = [];
  E.est.forEach((s, k) => { if (s.e === 'pratos') limpos += s.n || 0; if (s.e === 'balcao' && !s.item && !(s.fogo > 0)) balcoes++; if (s.fogo > 0) return; if (s.e === 'devolve' && s.n > 0) { sujos += s.n; pilhas.push(['pega_sujo', s, k]); } if (s.e === 'pia' && s.n > 0) { sujos += s.n; if (!E.coz.some(c => c.bot == null && c.acao === 'lava' && c.alvo === s.id)) pilhas.push(['lava', s, k]); } });
  for (const x of itens) if (x.it.t === 'prato' && !x.it.sujo && !x.it.c.length && !usado.has(x.it)) limpos++;
  const pl = (limpos < 1 ? 60 : limpos < 3 ? 32 : 8) + (sinal === 'lava' || sinal === 'prato' ? 40 : 0);
  for (const [t, s, k] of pilhas) tarefa(t, 'e:' + s.id, pl + (t === 'lava' ? 5 : 0), 0, { k });
  const soltosN = itens.filter(x => x.it.t === 'ing' && !x.c && !usado.has(x.it)).length;
  for (const x of itens) {
    const it = x.it, pp = papel.get(it.id);
    if (it.t === 'ing') {
      if (it.p === 'queimado') { papel.set(it.id, { v: 'lixo' }); pega(x, 24, 0); }
      else if (x.s && FAZ[x.s.e] && cheias.has(x.s.e) && it.p !== 'cru') pega(x, 27, 1);      // tábua ocupada por coisa pronta
      else if (!usado.has(it) && (balcoes < 3 || soltosN > 8 || x.j && soltosN > 5)) { papel.set(it.id, { v: 'lixo' }); pega(x, 12, 3); }
      else if (x.s && FAZ[x.s.e] && cheias.has(x.s.e) && !usado.has(it)) { papel.set(it.id, { v: 'guarda' }); pega(x, 22, 1); }
    } else if (it.t === 'prato') {
      if (it.sujo) pega(x, pl, 0); else if (it.c.length && !usado.has(it) && (limpos + sujos === 0 || balcoes < 3)) { papel.set(it.id, { v: 'lixo' }); pega(x, 40, 0); } else if (!it.c.length && !usado.has(it) && x.j) pega(x, 14, 2);
    } else if (ehVas(it)) {
      const em = VASILHAS[it.t].em, noFogo = x.s?.e === em;
      if (it.q >= 2) { papel.set(it.id, { v: 'lixo' }); pega(x, 46, 0); }
      else if (it.c.length && !usado.has(it) && faltaVas.has(it.t)) { papel.set(it.id, { v: 'lixo' }); pega(x, 20, 1); }
      else if (!it.c.length && !noFogo && !x.c && E.est.some(s => s.e === em && !s.item && !(s.fogo > 0))) pega(x, 24, 1);
      if (noFogo && it.c.length && it.q >= 1 && it.q < 2) tarefa('salva', 'i:' + it.id, 95, 0, { x, pp });
    }
  }
  // lenha: cada fogão que precisa fica com UMA tora (na mão, na esteira, largada) ou vira UMA tarefa, para não correrem todos juntos
  if (G.lenha) {
    const toras = itens.filter(x => x.it.t === 'lenha' && !x.ar), quer = [], pos = o => mundo(P, ambiente(fase, E.t), o.mv, o.x, o.z, {});
    E.est.forEach((s, k) => {
      if (s.lenha == null || s.fogo > 0 || s.lenha >= NUM.lenhaCabe) return; const it = s.item, ativa = ehVas(it) && it.c.length > 0 && it.q < 1, resta = ativa ? (1 - it.q) * (NUM.cozinha[it.t] + NUM.cozinhaMais * (it.c.length - 1)) : 0, sobra = s.lenha * NUM.lenha;
      let pts = ativa && sobra < resta + 5 ? 58 : s.lenha < .2 ? 40 : adianta && s.lenha < .45 ? 20 : 0; if (sinal === 'lenha') pts += 45; if (pts) quer.push({ k, s, pts });
    });
    quer.sort((a, b) => b.pts - a.pts || a.s.lenha - b.s.lenha);
    for (const o of quer) {
      const a = pos(o.s); let m = null, mv = 1e9; for (const x of toras) { if (usado.has(x.it)) continue; const naBelt = x.s?.e === 'esteira'; if (naBelt && !G.alimenta[o.k]?.some(q => q[0] === x.k)) continue; const p = pos(x.c || x.s || x.j), v = Math.hypot(p.x - a.x, p.z - a.z) + (naBelt ? -20 : x.c ? -10 : 0); if (v < mv) { mv = v; m = x; } }
      if (!m) { tarefa('lenha', 'l:' + o.s.id, o.pts, 0, { k: o.k }); continue; }
      usado.add(m.it); if (m.s?.e === 'esteira') continue; papel.set(m.it.id, { v: 'lenha', k: o.k }); pega(m, o.pts + 4, 0);
    }
  }
  const fogos = []; E.est.forEach((s, k) => { if (s.fogo > 0) fogos.push(k); });
  if (fogos.length) for (const x of itens) if (x.it.t === 'extintor') pega(x, 130, 0);
  return { itens, papel, tarefas, fogos, sinal, balcoes, soltosN };
}

// ---------------------------------------------------------------- um ajudante
export function pensa(E, fase, id, mem, nivel = 1) {
  const N = NIVEL[nivel] || NIVEL[1], c = E.coz.find(o => o.id === id); mem.p ??= 0; mem.d ??= 0; mem.s ??= 0; mem.j ??= 0; mem.dx ??= 0; mem.dz ??= 0;
  const sai = (x, z, u = 0) => ({ x, z, u, p: mem.p, d: mem.d, s: mem.s, j: mem.j });
  if (!c || E.etapa !== 'jogando' || c.caiu > 0 || c.tonto > 0) { mem.meta = null; mem.dx = mem.dz = 0; mem.prox = 0; return sai(0, 0); }
  if (c.voo) { mem.meta = null; mem.trilha = []; mem.prox = 0; mem.perto = mem.lanca = 0; mem.dx = mem.dz = 0; return sai(0, 0); }   // no ar não há o que decidir; escolhe de novo ao pousar
  if (mem.t > E.t) { mem.meta = null; mem.prox = 0; mem.recusa = null; mem.parado = 0; mem.solta = 0; } mem.t = E.t;
  const G = rede(fase), amb = ambiente(fase, E.t), w = mundo(G.P, amb, c.mv, c.x, c.z, W), x = w.x, z = w.z, ma = c.mv != null && amb.moveis[c.mv] ? amb.moveis[c.mv].a : 0, ang = c.ang + ma, mao = c.mao?.id ?? null;
  if (mem.mao !== mao) { mem.mao = mao; mem.prox = Math.min(mem.prox || 0, E.t + N.pausa * (.6 + .8 * ((semente(id) + Math.floor(E.t * 10)) % 10) / 10)); mem.meta = null; mem.perto = 0; mem.lanca = 0; }
  jeitinho(E, c, mem, N);
  const usando = mem.meta?.a === 'u' && c.acao && c.acao !== 'mira', mirando = c.acao === 'mira';
  if (!mirando && !usando && E.t >= (mem.prox || 0) || !mirando && usando && E.t >= (mem.prox || 0) + 1.2) {
    mem.prox = E.t + N.pensa * (.9 + .2 * ((semente(id) % 7) / 7)); decide(E, fase, G, amb, c, mem, N, x, z);
  }
  const m = mem.meta; let vx = 0, vz = 0, u = 0, seco = false;
  const lado = (tx, tz, f = 1) => { const dx = tx - x, dz = tz - z, h = Math.hypot(dx, dz) || 1; vx = dx / h * f; vz = dz / h * f; return h; };
  const cancela = () => { if (E.t > (mem.solta || 0)) { mem.p++; mem.solta = E.t + .3; } mem.meta = null; mem.prox = E.t + .15; return sai(0, 0, 1); };   // desistiu da mira: larga aos pés, nunca arremessa à toa
  if (mirando && !(m && m.a === 'l')) return cancela();
  if (m) {
    const s = m.est != null ? E.est[m.est] : null, j = m.chao ? E.chao.find(o => o.id === m.chao) : null;
    if (m.chao && !j) { mem.meta = null; if (mirando) return cancela(); }
    else {
      const alvo = s || j, id2 = alvo?.id, tp = alvo ? mundo(G.P, amb, alvo.mv, alvo.x, alvo.z, V) : null, tx = m.cel ? m.cel[0] : tp?.x, tz = m.cel ? m.cel[1] : tp?.z, dist = m.cel ? Math.hypot(m.cel[0] - x, m.cel[1] - z) : tp ? Math.hypot(tx - x, tz - z) : 0; let chegou = !mem.trilha?.length;
      if (!chegou) {
        const q = mem.trilha[0], p = mundo(G.P, amb, q.mv, q.x, q.z, { x: 0, z: 0 }), ultimo = mem.trilha.length === 1, h = Math.hypot(p.x - x, p.z - z), segura = q.ate > E.t;
        if (h < (ultimo ? .3 : segura ? .12 : .34) && !segura) { mem.trilha.shift(); chegou = !mem.trilha.length; }
        if (!chegou) { if (h > .1) lado(p.x, p.z, segura ? Math.min(1, h * 3) : amb.geada > .2 && noGelo(G, c, p.x, p.z) ? Math.min(1, .3 + h * .5) : 1); }
      }
      if (m.a === 'l') {                                      // arremesso: parar, virar, carregar e soltar
        if (chegou || mirando) {
          const dy = giro(Math.atan2(tx - x, tz - z) - ang), carga = Math.min(1, Math.max(0, (dist * (m.cel ? .727 : 1) / (.487 * 1.35) - 6) / 6 + .06)); lado(tx, tz, .17); seco = true; mem.lanca ||= E.t; mem.prox = Math.max(mem.prox, E.t + .1);
          u = mirando && Math.abs(dy) < .05 && c.mira >= carga ? 0 : 1; if (!mirando && Math.abs(dy) > .5) u = 0; if (E.t - mem.lanca > 2) { mem.lanca = 0; recusa(mem, m.est ?? 'cama', E.t); if (mirando) return cancela(); u = 0; mem.meta = null; mem.prox = E.t; }
          if (dist > 6.7) { if (mirando) return cancela(); mem.meta = null; mem.prox = 0; u = 0; }
        }
      } else if (m.a === 'a') {                               // extintor
        const f = dist < 2.4 && Math.abs(giro(Math.atan2(tx - x, tz - z) - ang)) < .55; if (dist < 1.8 || chegou) { lado(tx, tz, dist > 1.4 ? .5 : .17); seco = true; } if (f) u = 1; if (!s || !(s.fogo > 0)) { mem.meta = null; mem.prox = 0; u = 0; }
      } else if (m.a === 'v') { if (chegou) { vx = vz = 0; } }      // só ir até ali
      else if (m.a === 'solta') { if (chegou || c.alvo == null && !mem.trilha.length) { if (E.t > (mem.solta || 0)) { mem.p++; mem.solta = E.t + .4; } } }
      else {
        const alcance = dist < 1.45;
        if (chegou && alcance) { lado(tx, tz, .9); seco = true; }
        else if (alcance && dist < 1.12 && mem.trilha.length <= 1 && !(mem.trilha[0]?.ate > E.t)) { lado(tx, tz, .9); seco = true; }
        if (m.a === 'u') { if (c.alvo === id2 || usando) { u = 1; vx = vz = 0; seco = true; mem.perto = 0; } if (!usavel(s)) { mem.meta = null; mem.prox = 0; u = 0; } }
        else if (c.alvo === id2 && dist < 1.6 && E.t > (mem.solta || 0) && (!m.so || m.so(s))) { mem.p++; mem.solta = E.t + .22; mem.prox = Math.max(mem.prox, E.t + .05); }
        if (chegou && c.alvo !== id2) { mem.perto = (mem.perto || 0) + 1 / 60; if (mem.perto > (m.espera ? 4 : .7)) { recusa(mem, m.est ?? m.chao, E.t); mem.perto = 0; mem.meta = null; mem.prox = 0; } } else if (chegou && m.a === 'p' && (mem.falhas = (mem.mult === id2 ? mem.falhas : 0) + 1 / 60) > 1.2) { recusa(mem, m.est ?? m.chao, E.t); mem.falhas = 0; mem.meta = null; } mem.mult = id2;
      }
    }
  }
  // gente no caminho: cada um desvia para a sua direita; parado, dá passagem
  if (!seco && !mirando) {
    const h = Math.hypot(vx, vz);
    for (const o of E.coz) {
      if (o === c || o.caiu > 0) continue; const p = mundo(G.P, amb, o.mv, o.x, o.z, V), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d > 1.25 || d < .01) continue;
      if (h > .3) { const fr = (dx * vx + dz * vz) / d; if (fr > .45) { const k = (1.25 - d) * 1.1 * (o.bot == null ? 1.3 : 1); vx += -vz * k; vz += vx * k; } }
      else if (d < .85) { const k = (o.bot == null ? 1 : .4); vx -= dx / d * k; vz -= dz / d * k; if (d < .7 && o.bot == null) { vx += -dz / d * .6; vz += dx / d * .6; } }
    }
    const n = Math.hypot(vx, vz); if (n > 1) { vx /= n; vz /= n; }
    // preso em quina: um empurrão de lado e outra decisão
    if (n > .5) { if (!mem.ref || Math.hypot(x - mem.ref.x, z - mem.ref.z) > .35) { mem.ref = { x, z }; mem.parado = 0; } else if ((mem.parado += 1 / 60) > .7) { mem.lat = E.t + .3; mem.sinalLat = semente(id) + Math.floor(E.t) & 1 ? 1 : -1; mem.parado = 0; mem.prox = 0; } } else mem.parado = 0;
    if (mem.lat > E.t) { const q = vx; vx = vx * .3 - vz * mem.sinalLat; vz = vz * .3 + q * mem.sinalLat; }
  }
  // o bonde vem vindo: larga tudo e sai de lado
  if (G.bonde && !mirando) {
    const fut = G.futT === E.t ? G.fut : (G.futT = E.t, G.fut = [.25, .6, .95].map(d => ambiente(fase, E.t + d).moveis));
    for (const q of G.P.moveis) if (q.atropela && c.mv !== q.id) for (const f of fut) {
      const b = f[q.id], v = Math.hypot(b.vx, b.vz); if (v < .6) continue; const dx = x - b.x - q.W / 2, dz = z - b.z - q.H / 2; if (Math.abs(dx) > q.W / 2 + .5 || Math.abs(dz) > q.H / 2 + .5) continue;
      if (Math.abs(b.vx) > Math.abs(b.vz)) { vz = dz > 0 ? 1 : -1; vx = 0; } else { vx = dx > 0 ? 1 : -1; vz = 0; } u = 0; seco = true; break;
    }
  }
  // sem tremer: a direção muda aos poucos
  const v = seco ? 1 : N.vel, k = seco ? .5 : .28; mem.dx += (vx * v - mem.dx) * k; mem.dz += (vz * v - mem.dz) * k;
  if (Math.hypot(mem.dx, mem.dz) < .15 && !vx && !vz) mem.dx = mem.dz = 0;
  // beira do vagão, do barco, da balsa: nunca pisa no vazio, e volta se o balanço estiver levando
  if (G.vazio) {
    const fx = amb.balanco[0] + amb.vento[0] * .35, fz = amb.balanco[1] + amb.vento[1] * .35; let pare = false;
    for (const [ex, ez] of LADOS) { if (oQueHa(G.P, amb, x + ex * .4, z + ez * .4) !== 0) continue; const v = mem.dx * ex + mem.dz * ez; if (v > 0) { mem.dx -= ex * v; mem.dz -= ez * v; pare = true; } if (fx * ex + fz * ez > .05 || oQueHa(G.P, amb, x + ex * .2, z + ez * .2) === 0) { mem.dx -= ex * .3; mem.dz -= ez * .3; } }
    if (pare && !(E.t < mem.beira)) { mem.beira = E.t + .3; mem.prox = Math.min(mem.prox, E.t + .1); }
  }
  // cama elástica só de propósito
  if (G.camas.length && !mem.trilha?.[0]?.pula) for (const [ex, ez] of LADOS) { if (mem.dx * ex + mem.dz * ez > 0 && G.P.cel[Math.floor(z + ez * .22)]?.[Math.floor(x + ex * .22)]?.pula && !G.P.cel[Math.floor(z)]?.[Math.floor(x)]?.pula) { if (ex) mem.dx = 0; else mem.dz = 0; } }
  // no gelo a direção do comando é a que falta à velocidade, não a do destino: freia antes e não patina de lado
  if (amb.geada > .2 && !mirando && noGelo(G, c, x, z)) { const g = 1.6 * amb.geada; let ox = mem.dx + (mem.dx - c.vx / 4.8) * g, oz = mem.dz + (mem.dz - c.vz / 4.8) * g; const h = Math.hypot(ox, oz); if (h > 1) { ox /= h; oz /= h; } return sai(h < .14 ? 0 : ox, h < .14 ? 0 : oz, u); }
  if (N.corre && !G.vazio && !seco && m && mem.trilha?.length && c.rec <= 0 && !mirando) { const q = mem.trilha[0], p = mundo(G.P, amb, q.mv, q.x, q.z, V), h = Math.hypot(p.x - x, p.z - z), a = Math.atan2(p.x - x, p.z - z); if (h > N.corre && !(q.ate > E.t) && Math.abs(giro(a - ang)) < .2 && !perto(E, G, amb, c, x, z)) mem.d++; }
  return sai(mem.dx, mem.dz, u);
}
const perto = (E, G, amb, c, x, z) => E.coz.some(o => { if (o === c) return false; const p = mundo(G.P, amb, o.mv, o.x, o.z, V); return Math.hypot(p.x - x, p.z - z) < 2.2; });
const LONGE = E => E.coz.length > 1 ? 6 : 11;
const noGelo = (G, c, x, z) => c.mv == null && !!G.P.cel[Math.floor(z)]?.[Math.floor(x)]?.gelo;
const usavel = s => !!s && !(s.fogo > 0) && (s.e === 'pia' ? s.n > 0 : s.item?.t === 'ing' && s.item.p === 'cru');
const recusa = (mem, q, t) => { (mem.recusa ||= {})[q] = t + 2.5; };

function jeitinho(E, c, mem, N) {
  if (c.jeito < 1 || E.t < (mem.jt || 0)) return; mem.jt = E.t + .5; const j = JEITO[c.boneco], nova = E.est.filter(s => ehVas(s.item) && s.item.c.length); let v = false;
  if (j === 'folego' || j === 'maos') v = E.pedidos.length >= 2; else if (j === 'brasa') v = nova.filter(s => s.item.q < .5).length >= 2 || nova.some(s => s.item.q < .3) && E.pedidos[0]?.resta < 40;
  else if (j === 'calma') v = E.est.some(s => s.fogo > 0) || nova.some(s => s.item.q > 1.6); else v = E.pedidos.length >= 3 || E.pedidos.some(p => p.resta < 15); if (v) mem.j++;
}

function decide(E, fase, G, amb, c, mem, N, x, z) {
  const q = quadro(E), t = E.t, P = G.P, id = c.id; for (const [k, r] of q.res) if (r.id === id || r.ate < t) q.res.delete(k); q.t = t;
  const reserva = (k, o) => q.res.set(k, { id, ate: t + 1.6, ...o });
  // gente parada custa caro para atravessar
  let custo = null; for (const o of E.coz) if (o !== c && !o.caiu && Math.hypot(o.vx, o.vz) < .6) { custo ||= new Uint8Array(G.nos.length); custo[noDe(G, amb, o)] = 2; }
  const ini = noDe(G, amb, c), A = alcanca(G, t, ini, custo), seg = k => A.est[k] ? A.est[k].k * DT : Infinity;
  const ruim = k => (mem.recusa?.[k] || 0) > t, ps = k => mundo(P, amb, E.est[k].mv, E.est[k].x, E.est[k].z, {}), onde = o => o.c ? mundo(P, amb, o.c.mv, o.c.x, o.c.z, {}) : o.s ? ps(o.k) : mundo(P, amb, o.j.mv, o.j.x, o.j.z, {});
  const humanoEm = s => E.coz.some(o => o.bot == null && o !== c && o.alvo === s.id && !o.mao);
  const an = analisa(E, fase, G, N.adianta, q), H = c.mao;
  const segJ = j => { const n = noDe(G, amb, j); return A.no[n] ? A.no[n].k * DT : Infinity; };
  const vai = (m, ch) => { const igual = mem.meta && mem.meta.est === m.est && mem.meta.chao === m.chao && mem.meta.a === m.a; if (!igual) { mem.perto = 0; mem.lanca = 0; } mem.meta = m; mem.trilha = ch ? trilha(G, amb, x, z, ch, A.k0) : []; };
  const aEst = (k, a = 'p', o) => { reserva('e:' + E.est[k].id, { seco: seg(k), em: t }); vai({ a, est: k, ...o }, A.est[k]); return true; };
  // estação mais perto que serve
  const melhorEst = (f, ref, peso = .2, onde2 = ps) => { let m = -1, mv = Infinity; E.est.forEach((s, k) => { if (s.fogo > 0 || !f(s, k) || ruim(k)) return; const d = seg(k); if (d === Infinity) return; let v = d; if (ref) { const p = onde2(k); v += Math.hypot(p.x - ref.x, p.z - ref.z) * peso + (p.mais || 0); } else if (onde2 !== ps) v += onde2(k).mais || 0; if (v < mv) { mv = v; m = k; } }); return m; };
  // balcão no caminho do redemoinho vale pelo lugar onde a comida vai parar: é frete quando ajuda e estorvo quando não
  const fica = k => { const s = H?.t === 'ing' && sopra(G, k, t); return s && s.falta < 13 ? { x: s.x, z: s.z, mais: s.falta * .12 } : ps(k); };
  // despacha pelo redemoinho: deixa no balcão por onde ele vai passar e fica livre para outra coisa
  const frete = (ref, anda) => {
    if (!G.sopro.size || H.t !== 'ing' || anda < 3.5) return false; const perto = E.coz.length === 1 ? 8 : E.coz.some(o => o !== c && !o.caiu && [...G.sopro.values()].some(s => { const w = mundo(P, amb, o.mv, o.x, o.z, V); return Math.hypot(w.x - s.x, w.z - s.z) < 6; })) ? 9 : 5;
    const k = melhorEst((s, k) => { const v = vaga(s) && sopra(G, k, t); return v && seg(k) + .4 < v.falta && v.falta < perto && seg(k) < anda - 2.5 && ajuda(v, ps(k), ref); }); return k >= 0 && aEst(k);
  };
  // atira na cama elástica quando há alguém do outro lado para receber
  const cama = (ref, anda) => {
    if (!G.camas.length || !N.lanca || H.t !== 'ing' && H.t !== 'lenha' || ruim('cama') || Math.abs(amb.vento[0]) + Math.abs(amb.vento[1]) >= .5) return false; let m = null, no = -1, q = null, mt = anda - .5;
    for (const g of G.camas) {
      const falta = Math.hypot(g.dx - ref.x, g.dz - ref.z); if (falta > 6 || falta > Math.hypot(x - ref.x, z - ref.z) - 1 && voo(P, amb, x, z, ref.x, ref.z)) continue;
      if (!E.coz.some(o => { if (o === c || o.caiu > 0 || o.voo) return false; const w = mundo(P, amb, o.mv, o.x, o.z, {}); return Math.hypot(w.x - g.dx, w.z - g.dz) < 7 && voo(P, amb, w.x, w.z, g.dx, g.dz); })) continue;
      for (const n of G.nos) { const ch = A.no[n.i]; if (!ch || n.pula) continue; const firme = mem.meta?.cel && mem.meta.no === n.i ? .6 : 0, tt = ch.k * DT + 1.3 + falta / 4.3 - firme; if (tt >= mt) continue; const w = ch.k === 0 ? { x, z } : mundo(P, amb, n.mv, n.x, n.z, V), nx = w.x, nz = w.z, d = Math.hypot(g.x - nx, g.z - nz); if (d < 1.95 || d > 6.3 || !voo(P, amb, nx, nz, g.x, g.z) || livreAte(P, nx, nz, g, d)) continue; mt = tt; m = ch; no = n.i; q = g; }
    }
    if (!m) return false; vai({ a: 'l', cel: [q.x, q.z], no }, m.k === 0 ? null : m); return true;
  };
  const ajuda = (v, p, ref) => Math.hypot(v.x - ref.x, v.z - ref.z) + 2 < Math.hypot(p.x - ref.x, p.z - ref.z);
  const vaga = s => !s.item && !preso(q, 'e:' + s.id, id, t);
  const balcao = ref => { q.res.set('i:' + c.mao.id, { id: '*', ate: t + 2.2 }); if (ref) { const n = noDe(G, amb, { x: ref.x, z: ref.z, mv: null }), a = A.no[n] ? A.no[n].k * DT : Infinity; if (a > 2.5 && cama(ref, a)) return true; }
    const k = melhorEst(s => s.e === 'balcao' && vaga(s) && !humanoEm(s) && !(s.mv != null && !fase.moveis.every(m => m.rota.every(r => r.x === m.rota[0].x && r.z === m.rota[0].z)) && P.idx && ref && !ref.mv && G.nos[ini].mv !== s.mv), ref, .3, G.sopro.size ? fica : ps); if (k >= 0) return aEst(k); const j = melhorEst(s => s.e === 'balcao' && vaga(s)); if (j >= 0) return aEst(j); vai({ a: 'solta' }, null); return true; };
  // levar o que está na mão até uma estação: a pé ou pelo ar
  const leva = k => {
    const anda = seg(k), s = E.est[k]; if (N.lanca && (H.t === 'ing' || H.t === 'lenha') && Math.abs(amb.vento[0]) + Math.abs(amb.vento[1]) < .5) {
      const b = s.mv != null && amb.moveis[s.mv], p = ps(k); let m = null, no = -1, mt = anda - .4;
      if (!(b && Math.abs(b.vx) + Math.abs(b.vz) + Math.abs(b.va) > .05)) for (const n of G.nos) {
        const ch = A.no[n.i]; if (!ch) continue; const tt = ch.k * DT + .55; if (tt - .6 >= mt) continue; const nw = ch.k === 0 ? { x, z } : mundo(P, amb, n.mv, n.x, n.z, V), nx = nw.x, nz = nw.z, d = Math.hypot(p.x - nx, p.z - nz); if (d < 1.75 || d > 6.3) continue; const firme = mem.meta?.a === 'l' && mem.meta.est === k && mem.meta.no === n.i, lx = (p.z - nz) / d * .28, lz = -(p.x - nx) / d * .28; if (tt - (firme ? .6 : 0) >= mt || !voo(P, amb, nx, nz, p.x, p.z) || !firme && !(voo(P, amb, nx + lx, nz + lz, p.x, p.z) && voo(P, amb, nx - lx, nz - lz, p.x, p.z))) continue;
        // alguém de mãos vazias bem na linha pegaria no lugar
        const an0 = Math.atan2(p.x - nx, p.z - nz); let pega = false; for (const o of E.coz) if (o !== c && !o.mao && !o.caiu) { const w = mundo(P, amb, o.mv, o.x, o.z, {}), h = Math.hypot(w.x - nx, w.z - nz); if (h < d + .5 && Math.abs(giro(Math.atan2(w.x - nx, w.z - nz) - an0)) < Math.max(.09, .6 / Math.max(h, .6))) { pega = true; break; } } if (pega) continue;
        mt = tt - (firme ? .6 : 0); m = ch; no = n.i;
      }
      if (m) { reserva('e:' + s.id); vai({ a: 'l', est: k, no }, m.k === 0 ? null : m); return true; }
    }
    if (anda > 2.5 && cama(ps(k), anda) || frete(ps(k), anda)) return true;
    if (anda === Infinity) return false; return aEst(k);
  };

  // ---------- com alguma coisa na mão
  if (H) {
    const pp = an.papel.get(H.id) || {};
    if (H.t === 'extintor') { let m = -1, mv = 1e9; for (const k of an.fogos) { const v = Math.min(seg(k), 60) + (preso(q, 'f:' + k, id, t) ? 4 : 0); if (v < mv) { mv = v; m = k; } } if (m >= 0) { reserva('f:' + m); vai({ a: 'a', est: m }, A.est[m]); return; } return balcao(); }
    if (H.t === 'lenha') {
      const k = pp.k ?? melhorEst(s => s.lenha != null && s.lenha < NUM.lenhaCabe && !(s.fogo > 0));
      if (k >= 0 && !ruim(k)) { let b = -1, bv = seg(k) - 1; for (const [e, n] of G.alimenta[k] || []) if (!E.est[e].item && seg(e) + n * .85 < bv && E.est[k].lenha * NUM.lenha > 0) { bv = seg(e) + n * .85; b = e; } if (b >= 0) return aEst(b); if (leva(k)) return; }
      const L = melhorEst(s => s.e === 'lenheiro'); if (L >= 0) return aEst(L); return balcao();
    }
    if (pp.v === 'lixo' || H.p === 'queimado' || H.q >= 2) { const k = melhorEst(s => s.e === 'lixo'); if (k >= 0 && leva(k)) return; return balcao(); }
    if (H.t === 'prato') {
      if (H.sujo) { const k = melhorEst(s => s.e === 'pia'); if (k >= 0) return aEst(k); return balcao(); }
      if (pp.v === 'entrega') { const k = melhorEst(s => s.e === 'entrega'); if (k >= 0) { if (seg(k) < 14) return aEst(k); } return balcao(ps(P.est.findIndex(s => s.e === 'entrega'))); }
      if (pp.v === 'monta') {
        let m = null, mv = 1e9; for (const o of [...pp.vas, ...pp.itens]) { if (o.c || o.ar) continue; const v = o.s ? seg(o.k) : segJ(o.j), f = o.it.c ? (1 - o.it.q) * NUM.cozinha[o.it.t] : 0; if (v === Infinity || ruim(o.s ? o.k : o.j.id) || f > v + 3) continue; if (Math.max(v, f) < mv) { mv = Math.max(v, f); m = o; } }
        if (m && mv < LONGE(E) + 1.5) { if (m.s) return aEst(m.k, 'p', { espera: 1, so: s => !s.item?.c || s.item.q >= 1 || !s.item.c.length }); vai({ a: 'p', chao: m.j.id }, A.no[noDe(G, amb, m.j)]); return; }
        const ref = pp.vas[0] || pp.itens[0]; return balcao(ref ? onde(ref) : null);
      }
      if (!H.c.length) { const k = melhorEst(s => s.e === 'pratos'); if (k >= 0 && seg(k) < 2.5) return aEst(k); return balcao(); }
      if (an.balcoes < 4) { const k = melhorEst(s => s.e === 'lixo'); if (k >= 0) return aEst(k); } return balcao();
    }
    if (ehVas(H)) {
      const em = VASILHAS[H.t].em; if (H.c.length && H.q >= 1) { // pronta: direto no prato que espera por ela, se houver um perto
        const pr = an.itens.find(o => o.it.t === 'prato' && o.s && an.papel.get(o.it.id)?.vas?.some(v => v.it === H)); if (pr && seg(pr.k) < 4) return aEst(pr.k); return balcao();
      }
      const k = melhorEst(s => s.e === em && vaga(s)); if (k >= 0) return aEst(k); return balcao();
    }
    // ingrediente
    if (pp.v === 'prepara') { const dest = null, k = melhorEst(s => s.e === pp.e && vaga(s) && !humanoEm(s), dest); if (k >= 0 && leva(k)) return; const outro = P.est.findIndex((s, k) => s.e === pp.e && vaga(E.est[k])); if (outro >= 0 && leva(outro)) return; return balcao(ps(P.est.findIndex(s => s.e === pp.e))); }
    if (pp.v === 'poe' && pp.vas.s && !ruim(pp.vas.k) && !(pp.vas.s.fogo > 0) && leva(pp.vas.k)) { if (seg(pp.vas.k) < 14 || mem.meta.a === 'l') return; return balcao(onde(pp.vas)); }
    if (pp.v === 'junta' && pp.prato?.s && !ruim(pp.prato.k) && leva(pp.prato.k)) { if (seg(pp.prato.k) < 14 || mem.meta.a === 'l') return; return balcao(onde(pp.prato)); }
    if (pp.v === 'gente') { const h = onde({ c: pp.coz }), k = melhorEst(s => s.e === 'balcao' && vaga(s), h, 3); if (k >= 0) return aEst(k); return balcao(h); }
    if (pp.v === 'poe' || pp.v === 'junta') return balcao(pp.vas ? onde(pp.vas) : pp.prato ? onde(pp.prato) : ps(Math.max(0, P.est.findIndex(s => s.e === 'pratos'))));
    if (H.p === 'cru') { const k = melhorEst(s => s.e === 'caixa' && s.i === H.i); if (k >= 0 && seg(k) < 2) return aEst(k); }
    if (an.soltosN > 5 || an.balcoes < 5) { const k = melhorEst(s => s.e === 'lixo'); if (k >= 0 && leva(k)) return; } return balcao();
  }

  // ---------- de mãos vazias: a tarefa que mais rende
  let M = null, mv = -1e9; const s2 = an.sinal;
  for (const T of an.tarefas) {
    const dono = preso(q, T.key, id, t) ? q.res.get(T.key) : null; if (dono && !(dono.seco > 2.5)) continue; let k = -1, seco = 0, j = null, extra = 0;
    if (T.x) { if (T.x.s) { k = T.x.k; if (ruim(k) || !dono && preso(q, 'e:' + T.x.s.id, id, t) || (T.t !== 'usa' && humanoEm(T.x.s))) continue; seco = seg(k); } else { j = T.x.j; if (ruim(j.id)) continue; seco = segJ(j); } }
    else if (T.t === 'caixa') {
      let d = null; if (T.prep) { let b = 1e9; E.est.forEach((s, i) => { if (s.e === T.prep && !s.item) { const p = ps(i), h = Math.hypot(p.x - x, p.z - z); if (h < b) { b = h; d = p; } } }); } else { const o = T.destino?.vas || T.destino?.prato; d = o ? onde(o) : null; }
      k = melhorEst(s => s.e === 'caixa' && s.i === T.i, d, .25); if (k < 0) continue; seco = seg(k); if (d) { const p = ps(k); extra = Math.hypot(p.x - d.x, p.z - d.z) / 4.3; }
    } else if (T.t === 'prato') { const d = T.perto ? onde(T.perto) : null; k = melhorEst(s => s.e === 'pratos' && s.n > 0, d, .25); if (k < 0) continue; seco = seg(k); if (d) { const p = ps(k); extra = Math.hypot(p.x - d.x, p.z - d.z) / 4.3; } }
    else if (T.t === 'lenha') { const d = ps(T.k); k = melhorEst(s => s.e === 'lenheiro', d, .25); if (k < 0) continue; seco = seg(k); const p = ps(k); extra = Math.hypot(p.x - d.x, p.z - d.z) / 4.3; }
    else { k = T.k; if (ruim(k)) continue; seco = seg(k); }
    // quem está bem mais perto toma a tarefa de quem ainda vem longe
    if (seco === Infinity || dono && dono.seco - (t - dono.em) < seco + 2.5) continue; let pts = T.pts;
    // comida no cais do redemoinho, já no rumo certo: deixa ir
    if (G.sopro.size && T.t === 'pega' && T.x.s && T.x.it.t === 'ing') { const v = sopra(G, k, t), pp = an.papel.get(T.x.it.id), d = pp?.vas || pp?.prato; if (v && d && !d.c && v.falta < 10 && ajuda(v, ps(k), onde(d))) continue; }
    // só pega o prato quem consegue levá-lo logo até a comida
    if (T.t === 'pega' && T.x.it.t === 'prato') { const pp = an.papel.get(T.x.it.id); if (pp?.v === 'monta' && ![...pp.vas, ...pp.itens].some(o => !o.c && (o.s ? seg(o.k) : segJ(o.j)) < LONGE(E))) continue; }
    if (T.t === 'salva') { if (T.x.s.lenha === 0) continue; const it = T.x.it, sobra = (2 - it.q) * NUM.folga[it.t]; if (it.q < N.calma && sobra > seco + 3.2) continue; }
    if (s2) { if (s2 === 'fogo' && T.x?.it.t === 'extintor') pts += 60; else if (s2 === 'entrega' && T.x && an.papel.get(T.x.it.id)?.v === 'entrega') pts += 40; else if (s2 in VASILHAS && T.x?.it.t === s2) pts += 25; else if (T.t === 'caixa' && s2.startsWith(T.i + ':')) pts += 30; }
    // sozinho: termina o que há deste lado antes de atravessar, e não abandona panela que queima antes da volta
    if (E.coz.length === 1 && seco > 2.5 && pts < 90) { pts -= (G.movel ? 22 : 0) + (seco - 2.5) * 3; const perto = T.x?.s?.item; if (E.est.some((s, i) => s.item !== perto && ehVas(s.item) && s.item.c.length && s.e === VASILHAS[s.item.t].em && s.item.q < 2 && seg(i) < 4 && (s.item.q < 1 ? (1 - s.item.q) * NUM.cozinha[s.item.t] + NUM.folga[s.item.t] : (2 - s.item.q) * NUM.folga[s.item.t]) < 2 * seco + (G.movel ? 13 : 4))) pts -= 45; }
    const v = pts - T.rank * 7 - seco * 5 - extra * 2.5 + (mem.key === T.key ? 9 : 0); if (v > mv) { mv = v; M = { T, k, j, seco }; }
  }
  if (M) { const { T, k, j, seco } = M; mem.key = T.key; reserva(T.key, { seco, em: t }); if (j) { vai({ a: 'p', chao: j.id }, A.no[noDe(G, amb, j)]); return; } return aEst(k, T.t === 'usa' || T.t === 'lava' ? 'u' : 'p'); }
  mem.key = null;
  // nada a fazer: sai dos trilhos e da frente das pessoas, e espera longe dos balcões
  const n0 = G.nos[ini], humano = E.coz.find(o => o !== c && o.bot == null && !o.caiu && Math.hypot(mundo(P, amb, o.mv, o.x, o.z, V).x - x, V.z - z) < 1.3);
  if (humano || n0.est.length || n0.pouso || perigo(G, t, ini)) {
    let m = null, mv = 1e9; const h = humano ? mundo(P, amb, humano.mv, humano.x, humano.z, {}) : null;
    for (const n of G.nos) { const ch = A.no[n.i]; if (!ch || ch.k > 14 || ch.k < 1 || perigo(G, t + ch.k * DT, n.i)) continue; const p = mundo(P, amb, n.mv, n.x, n.z, V); if (n.pula) continue; let v = ch.k * .4 + n.est.length * 3 + (n.pouso ? 3 : 0) + (n.gelo ? 1 : 0); if (h) v += Math.max(0, 2.6 - Math.hypot(p.x - h.x, p.z - h.z)) * 3; for (const o of E.coz) if (o !== c) { const w = mundo(P, amb, o.mv, o.x, o.z, W2); if (Math.hypot(w.x - p.x, w.z - p.z) < 1) v += 4; } if (v < mv) { mv = v; m = ch; } }
    if (m) { vai({ a: 'v' }, m); return; }
  }
  mem.meta = null; mem.trilha = [];
}
// a comida desce rente nos últimos passos antes da cama: um balcão ali a pegaria
const livreAte = (P, ax, az, g, d) => { for (let s = .5; s < d * .36; s += .2) { const c = P.cel[Math.floor(g.z + (az - g.z) * s / d)]?.[Math.floor(g.x + (ax - g.x) * s / d)]; if (c?.est) return true; } return false; };
const W2 = { x: 0, z: 0 }, LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
