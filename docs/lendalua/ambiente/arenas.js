// criaArena(id, rend, g): cada arena devolve {cena,camera,luzes,atualiza(dt,t,g),larga}. g é o objeto da regra (app/minijogos.js), só lido.
// Do g, na criação, só interessam os jogadores (g.ps[].id), para pôr a cor certa em cada lugar. Sem g: quatro jogadores, 0 a 3.
import * as A1 from './arenas1.js';
import * as A2 from './arenas2.js';
import * as A3 from './arenas3.js';
export const ARENAS={sumo:A1.sumo,biscoito:A1.biscoito,cobertura:A1.cobertura,corrida:A1.corrida,martelo:A2.martelo,penetra:A2.penetra,canhao:A2.canhao,copos:A2.copos,cabo:A3.cabo,corte:A3.corte,esteira:A3.esteira,pesca:A3.pesca};
export function criaArena(id,rend,g){const f=ARENAS[id];if(!f)throw new Error('Arena desconhecida: '+id);const ids=g?.ids||g?.ps?.map(p=>p.id)||[0,1,2,3];return f(rend,{ids,n:ids.length})}
