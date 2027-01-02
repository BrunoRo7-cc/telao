/* Torneios da loja, no segundo andar. A conta nunca fica no vermelho: a inscrição de quem joga paga os pacotes e o prêmio, e o menor valor que a tela deixa escolher já cobre os dois.
   Nada sai nem entra no caixa antes do fim. Os pacotes só saem do estoque quando o torneio começa, e voltam se ele não terminar. Importa o motor de volta: use as constantes dele só dentro das funções */
import { CARTA, PACOTE, PACOTES, PRODUTO } from './dados.js';
import { R, ri, pega, lim, valor, sorteia, estoque, precoCaixa, CAPAC, PLANTA, NJOGOS, lugarJogo, mesaJogo, vai, vira, vemParaTorneio, guarda, fama, entra, separaPacotes, guardaPacotes } from './motor.js';
import { nivel, TRAZ, compraSo, resCartas, folhaFalta } from './equipe.js';
export const TORNEIOS = [
  { id: 'booster', nome: 'Booster battle', texto: 'Cada jogador recebe pacotes lacrados, abre na hora e joga com o que tirou. No fim, cada um escolhe: vende as cartas para a loja ou fica com elas.' },
  { id: 'copa', nome: 'Copa da casa', texto: 'Cada um traz o próprio baralho. Não gasta pacote nenhum, e quem é mais forte costuma ir mais longe.' },
], TORNEIO = Object.fromEntries(TORNEIOS.map(t => [t.id, t]));
export const POR_DIA = 2, TEMPO_MIN = 120, INSCRICOES = 60, PREMIO_MAX = 400, TAXA_MAX = 200, VENDE = .8; // VENDE = quanto do valor do dia outros colecionadores pagam pelas cartas que você tirou e não quis
const NOMES = ['Bia', 'Caio', 'Duda', 'Enzo', 'Fátima', 'Guto', 'Heloísa', 'Ivo', 'Jana', 'Kleber', 'Lia', 'Murilo', 'Nina', 'Otávio', 'Paula', 'Quim', 'Rita', 'Samuel', 'Tainá', 'Ulisses', 'Vera', 'Wagner', 'Yara', 'Zeca'];
// a escolha da pessoa, sempre dentro do que vale
export function ajusta(l, c = {}) {
  const tipo = TORNEIO[c.tipo] ? c.tipo : 'booster', n = +c.n === 8 ? 8 : 4, eu = c.eu ? 1 : 0, pac = PACOTE[c.pac] ? c.pac : PACOTES[0].id, pk = lim(c.pk | 0 || 2, 1, 4), premio = lim(Math.round(+c.premio || 0), 0, PREMIO_MAX), r = { tipo, n, eu, pac, pk, premio }, m = taxaMin(l, r);
  return { ...r, taxa: lim(Math.round(c.taxa ?? justo(r)) || 0, m, Math.max(m, TAXA_MAX)) };
}
export const pagantes = c => c.n - (c.eu ? 1 : 0), pacotesDe = c => c.tipo === 'booster' ? c.n * c.pk : 0;
// quanto a loja gasta para repor os pacotes que o torneio usa. Sem desconto: o que foi comprado na promoção não pode virar prejuízo na hora de repor
export const custo = (l, c) => Math.ceil(pacotesDe(c) * Math.max(PRODUTO[c.pac].custo, precoCaixa(l, c.pac) / CAPAC(c.pac)));
export const taxaMin = (l, c) => Math.ceil((custo(l, c) + c.premio) / pagantes(c)), sobra = (l, c) => c.taxa * pagantes(c) - c.premio - custo(l, c);
// o que o público acha um preço justo: os pacotes pelo preço de venda, a chance de ganhar o prêmio e a diversão
export const justo = c => Math.round((c.tipo === 'booster' ? c.pk * PRODUTO[c.pac].ref * 1.05 : 6) + c.premio / c.n + 3);
// de 0 a 1: quanto o público se interessa
export const procura = (l, c) => lim((1.75 - c.taxa / justo(c)) / .75, 0, 1) * (.65 + .35 * l.fama / 100);
// por que não dá para começar agora, ou nada
export function impede(l, c, ctx) {
  if (!l.mel?.andar2) return 'Os torneios acontecem no segundo andar.'; if (l.torn) return 'Já há um torneio acontecendo.'; if ((l.hoje.torneios | 0) >= POR_DIA) return `Já foram ${POR_DIA} torneios hoje. Amanhã tem mais.`;
  if (ctx.fase !== 'aberta') return 'Os torneios começam com a loja aberta.'; if (ctx.resta < TEMPO_MIN) return 'Não dá mais tempo hoje: a loja fecha daqui a pouco.'; const q = pacotesDe(c); if (q && estoque(l, c.pac) < q) return `Faltam pacotes: são ${q}, e há ${estoque(l, c.pac)}.`; return '';
}
export function ageTorneio(l, a, ctx) {
  const ev = [], ok = x => ({ ok: true, ev, ...x }), erro = m => ({ ok: false, erro: m, ev: [] });
  switch (a.t) {
    case 'torneio': { const c = ajusta(l, a.c), nao = impede(l, c, ctx); (l.ord ||= {}).torneio = c; if (nao) return erro(nao); comeca(l, c, ev); return ok(); }
    case 'torneioGuarda': (l.ord ||= {}).torneio = ajusta(l, a.c); return ok(); // só guarda a escolha
    case 'torneioTodoDia': (l.ord ||= {}).torneioAuto = a.on ? 1 : 0; return ok();
    case 'torneioCancela': { if (l.torn?.est !== 'inscricao') return erro('O torneio já começou.'); cancela(l); ev.push({ t: 'torneioCancelado', so: 1 }); return ok(); }
    // no fim do booster battle: as cartas que os jogadores querem vender
    case 'torneioCompra': { const f = l.fimTorn, o = f?.ofertas.find(o => o.k === a.k); if (!o) return erro('Essa carta já foi.'); if (l.din < o.pede) return erro('Falta dinheiro.'); l.din -= o.pede; l.hoje.gasto += o.pede; l.hoje.gCartas = (l.hoje.gCartas | 0) + o.pede; l.hoje.compradas = (l.hoje.compradas | 0) + 1; f.ofertas = f.ofertas.filter(x => x !== o); f.comprou = (f.comprou | 0) + 1; return ok(guarda(l, o.id, o.v)); }
    // as que você tirou: fica ou vende
    case 'torneioMinhas': { const f = l.fimTorn; if (!f?.minhas?.length) return erro('Nada para decidir.'); const fica = new Set(a.fica || []); let v = 0, n = 0; f.minhas.forEach((c, i) => { if (fica.has(i)) { guarda(l, c.id, c.v); n++; } else v += precoMinha(l, c); }); f.minhas = []; if (v) { entra(l, v); l.hoje.outros = (l.hoje.outros | 0) + v; } return ok({ v, n }); }
    case 'torneioFecha': { const f = l.fimTorn; if (f?.minhas?.length) return erro('Escolha primeiro o que fazer com as suas cartas.'); l.fimTorn = null; return ok(); }
  }
}
export const precoMinha = (l, c) => Math.max(1, Math.round(valor(l.semente, l.dia, c.id, c.v) * VENDE));
function comeca(l, c, ev) {
  if (l.fimTorn?.minhas?.length) { for (const m of l.fimTorn.minhas) guarda(l, m.id, m.v); } l.fimTorn = null; // o que ficou sem resposta vai para o álbum
  l.hoje.torneios = (l.hoje.torneios | 0) + 1; l.torn = { ...c, est: 'inscricao', t: 0, px: 1, jog: c.eu ? [{ eu: 1, nome: 'Você', vivo: 1, x: PLANTA.alto.pe[0], z: 0 }] : [], rodadas: [] }; ev.push({ t: 'torneioAbre', tipo: c.tipo });
}
// para tudo sem custo: ninguém pagou ainda, e os pacotes voltam
export function cancela(l) { const T = l.torn; if (!T) return; if (T.pegou) guardaPacotes(l, T.pac, T.pegou); for (const c of l.cli) if (c.est === 'torneio') { c.est = 'sai'; c.alvo = null; c.torn = 0; } l.torn = null; }
const clienteDe = (l, j) => j.eu ? null : l.cli.find(c => c.id === j.id);
// onde cada um fica: na mesa da partida dele, ou na plateia
function lugarDe(l, T, j) { const k = T.jog.indexOf(j), r = T.rodadas.at(-1), i = r?.findIndex(p => p.a === k || p.b === k) ?? -1; if (T.est === 'inscricao' || T.est === 'abre') { const m = NJOGOS + (k >> 1); return [lugarJogo(m, k & 1, l), mesaJogo(l, m)]; } if (i >= 0) { const m = NJOGOS + i; return [lugarJogo(m, r[i].b === k ? 1 : 0, l), mesaJogo(l, m)]; } return [PLANTA.alto.plateia[k], PLANTA.alto.premio]; }
const naMesa = (l, j) => { const c = clienteDe(l, j); return !c || !c.rota?.length && !!c.noLugar; };
// um cliente do torneio, a cada passo
export function jogaTorneio(l, c, dt) { const T = l.torn, j = T?.jog.find(j => j.id === c.id); if (!j) { c.est = 'sai'; c.torn = 0; c.alvo = null; return; } const [p, m] = lugarDe(l, T, j); c.noLugar = vai(c, p[0], p[1], l); if (c.noLugar) vira(c, m[0], m[1], dt); }
const forcaDe = (l, T, cs) => 2 + [...cs].map(c => Math.sqrt(valor(l.semente, l.dia, c.id, c.v)) + (c.v >= 2 ? .6 : 0)).sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0);
// na copa, o seu baralho são as melhores cartas que você tem na mão
const meuBaralho = l => lim(6 + .35 * forcaDe(l, null, Object.entries(l.tem).flatMap(([id, t]) => Object.keys(t).map(v => ({ id, v: +v })))), 8, 24);
function rodada(l, T) { const vivos = T.jog.map((j, k) => k).filter(k => T.jog[k].vivo), ps = []; for (let i = 0; i < vivos.length; i += 2) ps.push({ a: vivos[i], b: vivos[i + 1], g: -1, pa: 0, pb: 0 }); T.rodadas.push(ps); T.est = 'rodada'; T.t = 0; T.dura = 0; for (const c of l.cli) if (c.est === 'torneio') c.noLugar = false; }
export const nomeRodada = n => ({ 1: 'Final', 2: 'Semifinal' })[n] || 'Quartas de final';
export function torneio(l, dt, ctx, ev) {
  const T = l.torn; if (!T) { const c = l.ord?.torneioAuto && l.ord.torneio; if (c && ctx.fase === 'aberta' && !l.hoje.torneios && ctx.resta < 235 && l.mel?.andar2) { const k = ajusta(l, c); if (!impede(l, k, ctx)) comeca(l, k, ev); } esperaVenda(l, dt, ctx, ev); return; }
  T.t += dt;
  if (T.est === 'inscricao') {
    if (ctx.fase !== 'aberta' || T.t > INSCRICOES) { const faltou = T.n - T.jog.length; cancela(l); ev.push({ t: 'torneioVazio', faltou }); return; }
    if (T.jog.length < T.n && (T.px -= dt) <= 0) { const q = procura(l, T); T.px = q > .04 ? 2.6 / q / TRAZ[nivel(l, 'divulgador')] * (.7 + .6 * R(l)) : 3; if (q > .04) { const c = vemParaTorneio(l); let nome = pega(l, NOMES); while (T.jog.some(j => j.nome === nome)) nome = pega(l, NOMES); T.jog.push({ id: c.id, nome, vivo: 1 }); ev.push({ t: 'torneioEntrou', n: T.jog.length, de: T.n, so: 1 }); } }
    if (T.jog.length === T.n && T.jog.every(j => naMesa(l, j))) {
      const q = pacotesDe(T); if (q) { if (estoque(l, T.pac) < q) { cancela(l); ev.push({ t: 'torneioSemPacote' }); return; } separaPacotes(l, T.pac, q); T.pegou = q; }
      for (const j of T.jog) { j.cartas = q ? Array.from({ length: T.pk }, () => sorteia(l, T.pac)).flat() : []; j.f = q ? forcaDe(l, T, j.cartas) : j.eu ? meuBaralho(l) : 8 + 14 * R(l); } T.est = 'abre'; T.t = 0; ev.push({ t: 'torneioComeca' });
    } return;
  }
  if (T.est === 'abre') { if (T.t > (T.pegou ? 6 : 2)) rodada(l, T); return; }
  const ps = T.rodadas.at(-1), pronto = ps.every(p => [p.a, p.b].every(k => naMesa(l, T.jog[k]))); if (!pronto && T.t < 14) return; T.dura += ctx.fase === 'aberta' ? dt : dt * 2;
  // melhor de três: cada ponto cai numa hora diferente em cada mesa
  ps.forEach((p, i) => { if (p.g >= 0) return; const n = p.pa + p.pb; if (T.dura < 2.6 + n * 2.6 + i * .5) return; const a = T.jog[p.a], b = T.jog[p.b]; if (R(l) < a.f ** 1.5 / (a.f ** 1.5 + b.f ** 1.5)) p.pa++; else p.pb++; if (p.pa > 1 || p.pb > 1) { p.g = p.pa > 1 ? p.a : p.b; const perdeu = T.jog[p.g === p.a ? p.b : p.a]; perdeu.vivo = 0; const g = clienteDe(l, T.jog[p.g]), q = clienteDe(l, perdeu); if (g) g.humor = 'feliz'; if (q) q.humor = 'triste'; ev.push({ t: 'torneioPonto', nome: T.jog[p.g].nome, so: 1 }); } });
  if (ps.every(p => p.g >= 0) && T.dura > 2.6 * 3 + 2) { if (ps.length > 1) rodada(l, T); else acaba(l, T, ev); }
}
/* o fim: só aqui o dinheiro anda. Entram as inscrições e sai o prêmio; se quem ganhou foi você, ele fica na loja. Os pacotes já tinham sido pagos quando a caixa foi comprada */
function acaba(l, T, ev) {
  const k = T.rodadas.at(-1)[0].g, C = T.jog[k], bruto = T.taxa * pagantes(T), premio = C.eu ? 0 : T.premio, entrou = bruto - premio; entra(l, entrou); l.hoje.torneio = (l.hoje.torneio | 0) + entrou; l.hoje.outros = (l.hoje.outros | 0) + entrou; fama(l, 1.5 + T.n / 4); l.campeoes = [{ nome: C.nome, dia: l.dia, tipo: T.tipo }, ...l.campeoes || []].slice(0, 8);
  const ofertas = [], eu = T.jog.find(j => j.eu); let n = 0;
  for (const j of T.jog) {
    const c = clienteDe(l, j); if (c) { c.est = 'segue'; c.torn = 0; c.alvo = null; c.humor = j === C ? 'feliz' : null; c.planos = compras(l); c.jogou = 1; }
    if (j.eu || !j.cartas.length) continue; if (R(l) < .3) continue; /* este prefere ficar com tudo */ for (const x of j.cartas.map(x => ({ ...x, val: valor(l.semente, l.dia, x.id, x.v) })).filter(x => x.val >= 4).sort((a, b) => b.val - a.val).slice(0, 2)) ofertas.push({ k: n++, nome: j.nome, id: x.id, v: x.v, val: x.val, pede: Math.max(1, Math.round(x.val * lim(l.paga / 100, .5, .85))) });
  }
  l.fimTorn = { tipo: T.tipo, campeao: C.nome, eu: C.eu ? 1 : 0, n: T.n, entrou: bruto, premio, custo: custo(l, T), sobrou: bruto - premio - custo(l, T), ofertas: ofertas.sort((a, b) => b.val - a.val), minhas: eu?.cartas || [], t: 0, rodadas: T.rodadas, jog: T.jog.map(j => j.nome) }; l.torn = null; ev.push({ t: 'torneioFim', nome: C.nome, eu: C.eu, premio, sobrou: l.fimTorn.sobrou, ofertas: ofertas.length, minhas: l.fimTorn.minhas.length });
}
// quem veio jogar aproveita a viagem e olha uma ou duas prateleiras antes de ir
const compras = l => { const v = l.slots.map((s, i) => i).filter(i => l.slots[i]?.q); return v.length ? Array.from({ length: ri(l, 1, 2) }, () => ({ s: pega(l, v) })) : []; };
// as ofertas esperam um minuto; com especialista na loja, ele compra o que faltar no álbum e o que der para revender, sem encostar na reserva
const ESPERA_OFERTA = 60;
function esperaVenda(l, dt, ctx, ev) { const f = l.fimTorn; if (!f?.ofertas.length) return; f.t += dt; if (f.t > ESPERA_OFERTA) { f.ofertas = []; return; } if (!compraSo(l) || f.t < 25 || (f.ja = (f.ja || 0) - dt) > 0) return; f.ja = 1.2; const livre = l.din - resCartas(l) - folhaFalta(l), o = f.ofertas.find(o => o.pede <= livre); if (o) { const r = ageTorneio(l, { t: 'torneioCompra', k: o.k }, ctx); if (r.ok) ev.push({ t: 'compradorFez', id: o.id, v: o.v, pagou: o.pede, album: r.ganho > 0, val: o.val }); } }
// o que é guardado: um torneio no meio não fica pela metade
export const fechaTorneio = l => cancela(l);
export function reabreTorneio(r, s) { r.torn = null; const f = s.fimTorn, carta = c => !!c && !!CARTA[c.id] && c.v >= 0; r.fimTorn = f && typeof f === 'object' ? { ...f, ofertas: [], minhas: (Array.isArray(f.minhas) ? f.minhas : []).filter(carta) } : null; if (r.fimTorn && !r.fimTorn.minhas.length) r.fimTorn = null; if (r.ord?.torneio) r.ord.torneio = ajusta(r, r.ord.torneio); r.campeoes = Array.isArray(s.campeoes) ? s.campeoes.slice(0, 8) : []; }
