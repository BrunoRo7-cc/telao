// Lê o mapa em texto de uma fase e devolve a cozinha montada. Usado pelo motor, pelo mundo e pelas provas.
// 1 letra = 1 célula de 1 m. x cresce para a direita, z cresce para baixo (perto da câmera). Centro da célula (c,l) = (c+0.5, l+0.5).
import { FAZ, VASILHAS } from './dados.js';
export const LEGENDA = {
  '.': { chao: 1 }, ',': { chao: 1, baixo: 1 },      // chão; chão baixo (alaga com a maré)
  ' ': {}, '~': { agua: 1 },                         // vazio: quem pisa cai; água: idem, e o que cai nela boia com a correnteza
  '#': { parede: 1 },                                // bloqueia, sem estação; o cenário decora
  '=': { e: 'balcao' }, 'T': { e: 'tabua' }, 'O': { e: 'pilao' }, 'Q': { e: 'liquidificador' },
  'F': { e: 'fogao', com: 'panela' }, 'f': { e: 'fogao', com: 'frigideira' }, 'g': { e: 'fogao' }, 'R': { e: 'fritadeira', com: 'cesto' }, 'A': { e: 'forno', com: 'assadeira' },
  'P': { e: 'pratos', n: 4 }, 'S': { e: 'pia' }, 'D': { e: 'devolve' }, 'E': { e: 'entrega' }, 'X': { e: 'lixo' }, 'K': { e: 'balcao', com: 'extintor' },
  '>': { e: 'esteira', dx: 1, dz: 0 }, '<': { e: 'esteira', dx: -1, dz: 0 }, '^': { e: 'esteira', dx: 0, dz: -1 }, 'v': { e: 'esteira', dx: 0, dz: 1 },
  1: { chao: 1, nasce: 0 }, 2: { chao: 1, nasce: 1 }, 3: { chao: 1, nasce: 2 }, 4: { chao: 1, nasce: 3 }, 5: { chao: 1, nasce: 4 }, 6: { chao: 1, nasce: 5 },
};
/* fase.legenda acrescenta letras: {a:{e:'caixa',i:'tomate'}}. Caixotes sempre entram por aí.
   Também por aí: cama elástica {chao:1,pula:[dx,dz]}, chão de geada {chao:1,gelo:1}, fogão a lenha {e:'fogao',com:'panela',lenha:1} e {e:'lenheiro'}.
   Devolve {W,H, cel:[[{chao,baixo,agua,parede,est}]], est:[...], nasce:[[x,z]], moveis:[{id,W,H,cel}], prox}. prox = próximo id de item. */
export function monta(fase) {
  const L = { ...LEGENDA, ...fase.legenda }, est = [], nasce = []; let id = 1, item = 1;
  const le = (mapa, mv) => {
    const H = mapa.length, W = Math.max(...mapa.map(l => l.length));
    const cel = mapa.map((l, z) => Array.from({ length: W }, (_, x) => {
      const k = l[x] ?? ' ', d = L[k]; if (!d) throw new Error(`Fase ${fase.id}: letra desconhecida "${k}" em ${x},${z}`);
      const c = { chao: !!d.chao, baixo: !!d.baixo, agua: !!d.agua, parede: !!d.parede, est: null };
      if (d.pula) c.pula = d.pula; if (d.gelo) c.gelo = true;   // cama elástica [dx,dz] e chão que a geada deixa liso
      if (d.nasce != null) nasce[d.nasce] = [x + .5, z + .5, mv];
      if (d.e) {
        const e = { id: 'e' + id++, e: d.e, x: x + .5, z: z + .5, a: 0, mv, item: null, prog: 0, fogo: 0 };
        for (const q of ['i', 'n', 'dx', 'dz']) if (d[q] != null) e[q] = d[q];
        if (d.lenha) e.lenha = 1;   // fogão ou forno a lenha: 0..1
        if (d.com) e.item = d.com === 'extintor' ? { id: 'i' + item++, t: 'extintor' } : { id: 'i' + item++, t: d.com, c: [], q: 0 };
        if (d.item) e.item = { id: 'i' + item++, ...structuredClone(d.item) };
        est.push(e); c.est = e.id;
      }
      return c;
    }));
    // cada estação olha para o chão mais próximo do meio da cozinha: a = 0 olha para +z (câmera), PI/2 para +x
    for (const e of est) if (e.mv === mv) {
      const x = e.x - .5, z = e.z - .5, viz = [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]].filter(([dx, dz]) => cel[z + dz]?.[x + dx]?.chao);
      viz.sort((p, q) => Math.hypot(e.x + p[0] - W / 2, e.z + p[1] - H / 2) - Math.hypot(e.x + q[0] - W / 2, e.z + q[1] - H / 2)); if (viz[0]) e.a = viz[0][2];
    }
    return { W, H, cel };
  };
  const base = le(fase.mapa, null), moveis = (fase.moveis || []).map(m => ({ id: m.id, ...le(m.mapa, m.id) }));
  return { ...base, est, nasce, moveis, prox: item };
}
export { FAZ, VASILHAS };
