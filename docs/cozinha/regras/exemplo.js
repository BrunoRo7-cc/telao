// Uma fase e um estado parados, para arte, tela e som trabalharem antes do motor ficar pronto. O jogo de verdade não usa.
import { BONECOS, CORES } from './dados.js';
import { monta } from './monta.js';
export const FASE_EXEMPLO = {
  id: 'exemplo', tema: 'feira', nome: 'Cozinha de prova', dica: 'Uma de cada coisa.', tempo: 180, pratos: ['salada', 'tapioca', 'pastel_carne', 'moqueca'],
  legenda: { a: { e: 'caixa', i: 'tomate' }, b: { e: 'caixa', i: 'couve' }, c: { e: 'caixa', i: 'queijo' }, d: { e: 'caixa', i: 'carne' }, h: { e: 'caixa', i: 'goma' }, m: { e: 'caixa', i: 'massa' }, p: { e: 'caixa', i: 'peixe' }, r: { e: 'caixa', i: 'arroz' }, k: { e: 'caixa', i: 'coco' } },
  mapa: [
    '#==FFfR=A==K==#',
    'a......=......E',
    'b.1.2..=.3.4..E',
    'c......T......D',
    'd..==..T..>>>>=',
    'h..==..O......S',
    'm......Q......S',
    'p.5...........P',
    '#=r=k===X=T=T=#',
  ],
  moveis: [{ id: 'm1', mapa: ['=.='], x: 9, z: 6, rota: [{ t: 0, x: 9, z: 6 }, { t: 5, x: 9, z: 6 }, { t: 7, x: 11, z: 6 }, { t: 12, x: 11, z: 6 }], ciclo: 14 }],
};
export function estadoExemplo(fase = FASE_EXEMPLO, n = 4) {
  const M = monta(fase), it = (o => ({ id: 'x' + Math.random().toString(36).slice(2, 7), ...o })), ing = (i, p = 'cru') => it({ t: 'ing', i, p }), prato = (...c) => it({ t: 'prato', c });
  const maos = [ing('tomate'), prato('goma:chapeado', 'queijo:cortado'), null, it({ t: 'extintor' }), ing('peixe', 'cortado'), null];
  const E = {
    v: 1, fase: fase.id, t: 12, rng: 1, etapa: 'jogando', resta: 143, pontos: 285, metas: [200, 400, 600], combo: 3, entregues: 6, perdidos: 1, dificuldade: 'normal', modo: 'campanha',
    coz: BONECOS.slice(0, n).map((b, k) => ({ id: 'c' + k, nome: b.nome, boneco: b.id, cor: CORES[k], bot: k ? 1 : null, x: M.nasce[k]?.[0] ?? 3 + k, z: M.nasce[k]?.[1] ?? 3, vx: 0, vz: 0, ang: 0, mao: maos[k], alvo: null, acao: '', mira: 0, corre: 0, tonto: 0, caiu: 0, jeito: k / 3, jeitoAte: 0, mv: null })),
    est: M.est, chao: [{ id: 'j1', item: ing('queijo'), x: 5.5, y: 0, z: 6.5, vx: 0, vy: 0, vz: 0 }],
    pedidos: ['tapioca', 'moqueca', 'pastel_carne', 'salada'].map((p, k) => ({ id: 'p' + k, prato: p, resta: 60 - k * 14, total: 70 })),
  };
  const pe = (tipo, k = 0) => E.est.filter(e => e.e === tipo)[k], bota = (e, item, o = {}) => e && Object.assign(e, { item, ...o });
  if (fase === FASE_EXEMPLO) {
    Object.assign(pe('fogao', 0).item, { c: ['peixe:cortado', 'tomate:cortado', 'coco:batido'], q: .6 }); Object.assign(pe('fogao', 1).item, { c: ['arroz:cru'], q: 1.5 }); pe('fogao', 2).fogo = .8;
    Object.assign(pe('fritadeira').item, { c: ['massa:cru', 'carne:cortado'], q: .3 }); bota(pe('tabua'), ing('queijo'), { prog: .5 }); bota(pe('balcao', 1), prato('tomate:cortado', 'couve:cortado')); bota(pe('balcao', 3), ing('banana', 'cortado'));
    pe('devolve').n = 2; pe('pia').n = 1;
  }
  return E;
}
