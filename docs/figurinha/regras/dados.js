import { CRIATURAS, CRIATURAS1B, CRIATURAS2, CRIATURAS3, CRIATURAS4 } from './criaturas.js';
// Tudo que é número, nome e texto do jogo. Dinheiro é de mentira.
export const NOME = 'Figurinha Rara';
// a segunda coleção está ligada; com ?c1 no endereço o jogo volta a ter só a primeira, para comparar
export const SEGUNDA = !/[?&]c1/.test(globalThis.location?.search || '');
// a terceira coleção (cartas fofas) está ligada; com ?c2 no endereço ela sai, para comparar
export const TERCEIRA = SEGUNDA && !/[?&]c2/.test(globalThis.location?.search || '');
const REINOS1 = {
  mata: { nome: 'Selva', cor: '#3fae5a', cor2: '#0f4a2c' }, rio: { nome: 'Tempestade', cor: '#f0c22e', cor2: '#1c3f8f' }, mar: { nome: 'Abismo', cor: '#2bb9d6', cor2: '#0b3b66' },
  cerrado: { nome: 'Brasa', cor: '#f0642e', cor2: '#6e1410' }, noite: { nome: 'Eclipse', cor: '#8d78f0', cor2: '#1a1a4d' },
}, REINOS2 = {
  gelo: { nome: 'Geada', cor: '#a9e6ff', cor2: '#1f5f9a' }, duna: { nome: 'Duna', cor: '#f2b63c', cor2: '#7a3410' }, neon: { nome: 'Circuito', cor: '#26e0c0', cor2: '#3a1470' },
  gema: { nome: 'Cristal', cor: '#ff7bd0', cor2: '#4a1470' }, medo: { nome: 'Assombro', cor: '#a4d65a', cor2: '#2c1840' },
}, REINOS3 = {
  doce: { nome: 'Confeitaria', cor: '#ff9ecb', cor2: '#a8437a' }, flor: { nome: 'Jardim', cor: '#9be08a', cor2: '#3c7a4e' }, ceu: { nome: 'Nuvem', cor: '#a9d4ff', cor2: '#4a68b8' },
  brinq: { nome: 'Brinquedo', cor: '#ffcf5a', cor2: '#c2553a' }, ninho: { nome: 'Aconchego', cor: '#f2b48a', cor2: '#7a4a38' },
}, REINOS4 = {
  praia: { nome: 'Praia', cor: '#ffd98a', cor2: '#2a8fa8' }, roca: { nome: 'Fazendinha', cor: '#f6c667', cor2: '#6b8f3a' }, camp: { nome: 'Acampamento', cor: '#9ccf8f', cor2: '#35594a' },
  parque: { nome: 'Parque', cor: '#ff9f8a', cor2: '#5b4bb5' }, cidade: { nome: 'Cidadezinha', cor: '#f5a3b5', cor2: '#3f5f8a' },
};
// as coleções fofas: o outro lado da carta é uma fantasia, e não um mutante
export const ehFofa = col => col >= 3;
const junta = (r, col) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { ...v, col }]));
export const LUGARES = { ...junta(REINOS1, 1), ...(SEGUNDA ? junta(REINOS2, 2) : {}), ...(TERCEIRA ? { ...junta(REINOS3, 3), ...junta(REINOS4, 4) } : {}) };
export const COLECOES = [{ id: 1, nome: 'Primeira coleção' }, ...(SEGUNDA ? [{ id: 2, nome: 'Segunda coleção' }] : []), ...(TERCEIRA ? [{ id: 3, nome: 'Coleção fofa' }, { id: 4, nome: 'Coleção de férias' }] : [])];
// criatura nova entra sempre no fim: o álbum que viaja entre as pessoas usa a posição
export const CARTAS = [...CRIATURAS, ...(SEGUNDA ? CRIATURAS2 : []), ...(TERCEIRA ? CRIATURAS3 : []), ...CRIATURAS1B, ...(TERCEIRA ? CRIATURAS4 : [])].map((c, i) => ({ ...c, lugarNome: LUGARES[c.lugar].nome, i })), TOTAL = CARTAS.length;
export const CARTA = Object.fromEntries(CARTAS.map(c => [c.id, c]));
// lado 0 normal, 1 mutante
export const PONTOS = [[1, 2, 5, 12], [5, 8, 15, 30]], PONTOS_LUGAR = Object.fromEntries(Object.entries(LUGARES).map(([g, l]) => [g, ehFofa(l.col) || CARTAS.filter(c => c.lugar === g).length < 48 ? 50 : 100])); // por reino completo: o reino de 48 criaturas vale o dobro do de 24, menos nas coleções fofas
export const PRECO_MAX = 99999; // o mais que se pode pedir por uma carta na vitrine
/* Até a 1.66.0 um pacote custava R$ 6 e trazia uns R$ 70 em cartas: abrir nunca dava prejuízo. Agora ele custa R$ 12, a carta comum vale centavos, e um em cada três pacotes traz menos do que custou. Ghost, Full Art e EX continuam valendo muito. */
export const VALOR = [[.3, .7, 3, 20], [8, 13, 30, 110]];
/* Acabamento: sorteado à parte da raridade da criatura, em escada: tenta Full Art, depois EX, Ouro e Prata; quem não passa em nada é Base. Cada chance vale sobre o que sobrou do degrau de cima.
   A 1ª edição e o foil são sorteios separados e saem em qualquer degrau. A Full Art puxa o resto (CADEIA): vem também EX, foil e Ghost com chance bem maior.
   pts = pontos a mais na coleção. Preço: vale multiplica o da criatura, e soma é o que o acabamento vale por si só. Sem a soma, um Ghost de criatura comum custava R$ 10. */
export const NIVEIS = [{ nome: '', chance: 0, pts: 0, vale: 1, soma: 0 }, { nome: 'Prata', chance: 1 / 12.5, pts: 2, vale: 1.4, soma: .5 }, { nome: 'Ouro', chance: 1 / 25, pts: 4, vale: 2.5, soma: 2 }, { nome: 'EX', chance: 1 / 100, pts: 12, vale: 8, soma: 30 }, { nome: 'Full Art', chance: 1 / 400, pts: 30, vale: 30, soma: 220 }];
// o que uma Full Art traz junto: chance de ser também EX, de ser foil e, sendo foil, de ser Ghost (metade White, metade Black, em qualquer criatura)
export const CADEIA = { ex: 1 / 4, foil: 1 / 2, ghost: 1 / 5 };
export const EDICAO = { nome: '1ª edição', chance: 1 / 5, pts: 1, vale: 1.2 };
// 1 em 20 cartas é foil (e a última do pacote, sempre). parte = quanto cada tipo ocupa entre os foils; brilho = festa na abertura (0 a 3)
export const FOIL_CHANCE = 1 / 20;
export const FOILS = [{ nome: '', parte: 0, pts: 0, vale: 1, soma: 0, brilho: 0 }, { nome: 'Foil Brilhante', parte: .50, pts: 4, vale: 1.2, soma: .3, brilho: 2 }, { nome: 'Ghost White', parte: .02, pts: 15, vale: 10, soma: 400, brilho: 3 }, { nome: 'Ghost Black', parte: .02, pts: 15, vale: 10, soma: 400, brilho: 3 },
  { nome: 'Foil Cósmica', parte: .22, pts: 5, vale: 1.5, soma: 1, brilho: 2 }, { nome: 'Foil Cristal', parte: .15, pts: 6, vale: 2, soma: 3, brilho: 2 }, { nome: 'Rainbow Foil', parte: .09, pts: 8, vale: 4, soma: 14, brilho: 3 }];
/* Da segunda coleção em diante o Ghost só existe em criaturas de 3 e 4 estrelas (rar 2 e 3). Como elas saem menos, nelas o Ghost ocupa 19% dos foils: dá os mesmos 1 em 19 pacotes da primeira.
   parteFoil = quanto o tipo i ocupa entre os foils da criatura c */
export const GHOST2 = .19, ehGhost = i => i === 2 || i === 3;
export const parteFoil = (i, c, cadeia = false) => { if (cadeia) return ehGhost(i) ? CADEIA.ghost / 2 : FOILS[i].parte / .96 * (1 - CADEIA.ghost); if (!(c?.col >= 2)) return FOILS[i].parte; const g = c.rar >= 2 ? GHOST2 : 0; return ehGhost(i) ? g / 2 : FOILS[i].parte / .96 * (1 - g); };
// chance real de cada degrau, já descontados os de cima
export const DEGRAUS = (() => { let resta = 1; const s = NIVEIS.slice(1).reverse().map(x => { const c = resta * x.chance; resta -= c; return { nome: x.nome, chance: c, pts: x.pts }; }); return [...s, { nome: 'Base', chance: resta, pts: 0 }]; })();
// as combinações da Full Art, com a chance por carta e por pacote (a última carta é sempre foil), para a tabela do jogo
export const COMBINA = (() => { const f = NIVEIS[4].chance, { ex, foil, ghost } = CADEIA; return [['Full Art', f * (1 - ex) * (1 - foil)], ['Full Art + foil', f * (1 - ex) * foil * (1 - ghost)], ['Full Art + Ghost', f * (1 - ex) * foil * ghost], ['Full Art EX', f * ex * (1 - foil)], ['Full Art EX + foil', f * ex * foil * (1 - ghost)], ['Full Art EX + Ghost', f * ex * foil * ghost]].map(([nome, chance], i) => ({ nome, chance, pacote: 6 * chance + (i % 3 ? chance / foil : 0) })); })();
// a versão da carta num número só: lado + 2 * (nivel + 5 * edicao + 10 * foil). A Full Art EX vem depois de todas, para os números já guardados continuarem valendo: lado + 2 * (SEM_EX + edicao + 2 * foil)
const SEM_EX = NIVEIS.length * 2 * FOILS.length;
export const VERSOES = 2 * (SEM_EX + 2 * FOILS.length);
export const versao = (lado, nivel = 0, ed = 0, foil = 0, ex = 0) => lado + 2 * (ex && nivel === 4 ? SEM_EX + ed + 2 * foil : nivel + 5 * ed + 10 * foil);
export const semEx = v => { const p = partes(v); return p.ex && p.nivel === 4 ? versao(p.lado, 4, p.ed, p.foil) : v; }; // como um Telão de antes da cadeia vê a carta
export const partes = v => { let f = v >> 1; if (f >= SEM_EX) { f -= SEM_EX; return { lado: v & 1, nivel: 4, ex: true, ed: f % 2, foil: f >> 1 }; } return { ex: f % 5 === 3, lado: v & 1, nivel: f % 5, ed: Math.floor(f / 5) % 2, foil: Math.floor(f / 10) }; };
// o outro lado da carta: mutação assustadora nas duas primeiras coleções, fantasia nas fofas
export const terror = (id, v) => !!(v & 1) && !ehFofa(CARTA[id].col), nomeLado = id => ehFofa(CARTA[id].col) ? 'Fantasia' : 'Mutante';
export const extra = v => { const p = partes(v); return NIVEIS[p.nivel].pts + (p.ex && p.nivel === 4 ? NIVEIS[3].pts : 0) + (p.ed ? EDICAO.pts : 0) + FOILS[p.foil].pts; };
// sozinhas, a Ghost vale sempre mais que a Full Art da mesma criatura (pedido do Bruno); juntas, ou com EX e foil, cada uma multiplica com a força toda
const SO_GHOST = 21, SO_FULL = 19;
export const vezes = v => { const p = partes(v); if (p.nivel === 4 && !p.ex && !p.foil) return SO_FULL * (p.ed ? EDICAO.vale : 1); if (p.nivel !== 4 && ehGhost(p.foil)) return NIVEIS[p.nivel].vale * (p.ed ? EDICAO.vale : 1) * SO_GHOST; return NIVEIS[p.nivel].vale * (p.ex && p.nivel === 4 ? NIVEIS[3].vale : 1) * (p.ed ? EDICAO.vale : 1) * FOILS[p.foil].vale; };
// nenhuma carta vale mais que isto. Perto do teto o preço sobe cada vez menos, para a mais rara continuar sendo a mais cara
export const CARTA_MAX = 50000, JOELHO = 48700, comTeto = p => p <= JOELHO ? p : JOELHO + (CARTA_MAX - JOELHO) * (1 - Math.exp((JOELHO - p) / 100000));
// preço da carta antes do sobe e desce do mercado; c = criatura, v = versão
export const precoBase = (c, v) => { const p = partes(v); return comTeto(VALOR[p.lado][c.rar] * vezes(v) + NIVEIS[p.nivel].soma + (p.ex && p.nivel === 4 ? NIVEIS[3].soma : 0) + FOILS[p.foil].soma); };
// os preços de antes, para converter a vitrine de uma loja guardada: pv 1 = até a 1.50.0, sem a soma do acabamento; pv 2 = até a 1.66.0; pv 3 = até a 1.69.0, quando a Full Art valia mais que a Ghost
const ANTES = { valor: [[1, 3, 14, 60], [18, 30, 70, 220]], nivel: [[1, 0], [2, 2], [4, 6], [12, 50], [40, 300]], foil: [[1, 0], [3, 3], [10, 400], [10, 400], [3.5, 6], [4, 10], [6, 25]] };
export const precoAntigo = (c, v, pv) => { const p = partes(v); if (pv === 3) return VALOR[p.lado][c.rar] * NIVEIS[p.nivel].vale * (p.ed ? EDICAO.vale : 1) * FOILS[p.foil].vale + NIVEIS[p.nivel].soma + FOILS[p.foil].soma; const s = pv === 2 ? 1 : 0, [a, b] = ANTES.nivel[p.nivel], [d, e] = ANTES.foil[p.foil]; return ANTES.valor[p.lado][c.rar] * a * (p.ed ? 1.25 : 1) * d + s * (b + e); };
export const PACOTE_SUBIU = 1.7; // quanto o preço do pacote lacrado subiu na 1.67.0: de 10 para 17
export const selos = v => { const p = partes(v); return [NIVEIS[p.nivel].nome, p.ex && p.nivel === 4 ? NIVEIS[3].nome : '', p.ed ? EDICAO.nome : '', FOILS[p.foil].nome].filter(Boolean); };
export const nomeCarta = (id, v) => { const p = partes(v); return (p.lado ? CARTA[id].mNome : CARTA[id].nome) + (p.ex ? ' EX' : ''); };

/* Um pacote por coleção: qualquer criatura dela pode sair. O id é o de um reino da coleção, o mesmo de quando havia um pacote por reino: assim um jogo antigo ainda entende a loja guardada.
   pacoteDe diz em que pacote um reino está; serve também para converter o estoque antigo */
const CAPA_COL = { 1: ['mata', 'Cinco Reinos', 'primeira', '#f0c22e', '#1a1a4d'], 2: ['gelo', 'Mundos Perdidos', 'segunda', '#26e0c0', '#3a1470'], 3: ['doce', 'Festa Fofa', 'fofa', '#ff9ecb', '#4a68b8'], 4: ['praia', 'Férias', 'ferias', '#ffd98a', '#2a8fa8'] };
export const PACOTES = COLECOES.map(c => { const [id, nome, capa, cor, cor2] = CAPA_COL[c.id]; return { id, nome, capa, cor, cor2, col: c.id, quantas: CARTAS.filter(k => k.col === c.id).length }; });
export const PACOTE = Object.fromEntries(PACOTES.map(p => [p.id, p])), pacoteDe = lugar => PACOTES.find(p => p.col === LUGARES[lugar]?.col)?.id;
export const NA_MODA = 1.25; // quanto a mais se paga no pacote que tem o reino da moda
export const PRODUTOS = [
  ...PACOTES.map(p => ({ id: p.id, nome: 'Pacote ' + p.nome, tipo: 'pacote', custo: 12, ref: 17, caixa: 12 })),
  { id: 'capinha', nome: 'Capinhas', tipo: 'extra', custo: 4, ref: 8, caixa: 10 },
  { id: 'fichario', nome: 'Fichário', tipo: 'extra', custo: 12, ref: 21, caixa: 6 },
  { id: 'protetor', nome: 'Protetor rígido', tipo: 'extra', custo: 15, ref: 25, caixa: 6 },
  /* acessórios: ficam na prateleira. quer = a chance de um cliente procurar: [quem vem comprar pacote, quem coleciona]. joga = é coisa de jogador, e sai muito mais em dia de torneio. Novos entram no fim da lista */
  { id: 'dados', nome: 'Dados e marcadores', tipo: 'acessorio', custo: 9, ref: 15, caixa: 8, quer: [.12, .04], joga: 1 },
  { id: 'tapete', nome: 'Tapete de jogo', tipo: 'acessorio', custo: 29, ref: 45, caixa: 4, quer: [.05, .05], joga: 1, capas: 3 },
  { id: 'caixinha', nome: 'Caixinha de baralho', tipo: 'acessorio', custo: 11, ref: 18, caixa: 8, quer: [.11, .05], joga: 1, capas: 3 },
  { id: 'moldura', nome: 'Moldura de carta', tipo: 'acessorio', custo: 39, ref: 60, caixa: 4, quer: [.02, .11] },
  { id: 'poster', nome: 'Pôster da coleção', tipo: 'acessorio', custo: 19, ref: 30, caixa: 6, quer: [.05, .11], capas: 3 },
];
export const ACESSORIOS = PRODUTOS.filter(p => p.tipo === 'acessorio'), TORNEIO_VENDE = 2.5; // quanto a mais o jogador compra em dia de torneio
export const PRODUTO = Object.fromEntries(PRODUTOS.map(p => [p.id, p]));
// a folha com as capas dos pacotes: 4 colunas, na ordem dos produtos, e no fim a do Pacote da Meia-Noite, que não se vende na loja, e o que tem uma capa por coleção: capinhas, tapetes, caixinhas e pôsteres
export const CAPAS = [...PRODUTOS.map(p => p.id), 'meianoite', ...['capinha', 'tapete', 'caixinha', 'poster'].flatMap(p => [1, 2, 3].map(k => p + k))], LINHAS_CAPA = Math.ceil(CAPAS.length / 4);
export const CARTAS_PACOTE = 7;
// mesa de trocas: quanto a loja paga e por quanto revende, em % do valor do dia. lim = até onde a pessoa pode mexer; minimo = carta que vale menos não é oferecida; minimoEsp = o mesmo, com especialistas na loja
export const TROCA = { paga: 70, revende: 95, limPaga: [40, 90], limRevende: [70, 130], minimo: 5, minimoEsp: 2, espera: 40 };
export const MEIANOITE = { preco: 45, porDia: 36, cols: [1, 2] }; // as fofas não saem nele
/* a chance de cada carta de um pacote comum ser do outro lado. Nas coleções fofas é maior, porque as fantasias só saem nos pacotes delas: cerca de uma a cada 4 pacotes */
export const LADO_CHANCE = col => ehFofa(col) ? .042 : .014;
export const MELHORIAS = [
  // a loja começa com uma prateleira para cada pacote; cada uma destas abre lugar para mais um produto. Produto novo no jogo = mais uma linha aqui e mais um lugar em PLANTAS
  { id: 'prat4', nome: 'Prateleira das caixinhas', texto: 'Cada produto tem a sua prateleira. Esta é das caixinhas de baralho.', preco: 220 },
  { id: 'prat5', nome: 'Prateleira dos dados', texto: 'Um lugar para dados e marcadores.', preco: 260, pede: 'prat4' },
  { id: 'prat6', nome: 'Prateleira dos pôsteres', texto: 'Um lugar para os pôsteres da coleção.', preco: 300, pede: 'prat5' },
  { id: 'prat7', nome: 'Prateleira dos tapetes', texto: 'Um lugar para os tapetes de jogo.', preco: 340, pede: 'prat6' },
  { id: 'prat8', nome: 'Prateleira das molduras', texto: 'Um lugar para as molduras de carta.', preco: 380, pede: 'prat7' },
  { id: 'balcao2', nome: 'Segundo balcão', texto: 'Vem com vendedor e com o móvel de capinhas, protetores e fichários dele. A fila se divide.', preco: 360 },
  { id: 'balcao3', nome: 'Terceiro balcão', texto: 'Mais um balcão, com vendedor e móvel próprios.', preco: 560, pede: 'balcao2' },
  { id: 'vitrine', nome: 'Vitrine grande', texto: 'De 6 para 12 cartas à venda.', preco: 160 },
  { id: 'estoque2', nome: 'Mais uma estante no estoque', texto: 'Cabem mais 20 caixas na sala de estoque.', preco: 260 },
  { id: 'estoque3', nome: 'Estantes até o teto', texto: 'Mais um andar em todas as estantes do estoque: 14 caixas a mais.', preco: 380, pede: 'estoque2' },
  { id: 'porao', nome: 'Porão', texto: 'Uma escada na sala de estoque leva a um porão onde cabem mais 70 caixas. A equipe desce sozinha quando precisa.', preco: 520, pede: 'estoque2' },
  { id: 'porao2', nome: 'Porão completo', texto: 'Mais duas estantes no porão: outras 70 caixas.', preco: 680, pede: 'porao' },
  { id: 'escritorio', nome: 'Mesa da gerência', texto: 'Um lugar na sala de estoque para quem cuida dos preços.', preco: 240 },
  { id: 'vitrine2', nome: 'Segunda vitrine', texto: 'Mais 12 cartas à venda. Quem coleciona passa por mais de uma vitrine.', preco: 240, pede: 'vitrine' },
  { id: 'letreiro', nome: 'Letreiro de neon', texto: 'Entra 25% mais gente.', preco: 170 },
  { id: 'camera', nome: 'Câmera de segurança', texto: 'Marca o espertinho assim que ele entra.', preco: 90 },
  { id: 'antifurto', nome: 'Antenas antifurto', texto: 'Ficam na porta e apitam: metade dos espertinhos larga tudo antes de sair.', preco: 210, pede: 'camera' },
  { id: 'toldo', nome: 'Toldo na calçada', texto: 'Sombra na porta: entra 10% mais gente.', preco: 230, pede: 'letreiro' },
  { id: 'maquininha', nome: 'Maquininha por aproximação', texto: 'Os vendedores atendem 20% mais rápido.', preco: 250, pede: 'balcao2' },
  { id: 'ar', nome: 'Ar-condicionado', texto: 'Com a loja fresca, a clientela espera 35% mais na fila.', preco: 260 },
  { id: 'som', nome: 'Som ambiente', texto: 'Com música, os clientes ficam mais tempo, e um em cada três olha mais um produto.', preco: 290 },
  { id: 'mesa', nome: 'Mesa de jogo', texto: 'Quem comprou senta para jogar cartas com outro cliente. A clientela espera mais na fila e a fama sobe mais rápido.', preco: 200 },
  // as salas abrem para a esquerda; as mesas que pedem uma sala ficam nela (os lugares estão em PLANTA)
  { id: 'sala1', nome: 'Loja maior', texto: 'Abre uma sala ao lado. A loja é rearrumada: as prateleiras se espalham e as mesas de trocas ficam juntas na sala nova. Entram 10% mais clientes.', preco: 450 },
  { id: 'sala2', nome: 'Loja ainda maior', texto: 'Mais uma sala, e a loja é rearrumada de novo. Entram mais 10% de clientes e há lugar para mais mesas.', preco: 680, pede: 'sala1' },
  { id: 'vitrine3', nome: 'Terceira vitrine', texto: 'Mais 12 cartas à venda, na sala ao lado.', preco: 320, pede: 'vitrine2', sala: 'sala1' },
  { id: 'vitrine4', nome: 'Quarta vitrine', texto: 'Mais 12 cartas à venda, na última sala.', preco: 400, pede: 'vitrine3', sala: 'sala2' },
  { id: 'troca2', nome: 'Segunda mesa de trocas', texto: 'Mais dois clientes abrem pacotes e oferecem cartas ao mesmo tempo.', preco: 180, pede: 'sala1' },
  { id: 'troca3', nome: 'Terceira mesa de trocas', texto: 'Mais dois lugares para trocas.', preco: 240, pede: 'troca2' },
  { id: 'troca4', nome: 'Quarta mesa de trocas', texto: 'Mais dois lugares para trocas, na segunda sala.', preco: 300, pede: 'sala2' },
  { id: 'troca5', nome: 'Quinta mesa de trocas', texto: 'Mais dois lugares para trocas, na segunda sala.', preco: 360, pede: 'troca4' },
  { id: 'jogo2', nome: 'Segunda mesa de jogo', texto: 'Mais uma dupla jogando, e mais fama a cada partida.', preco: 220, pede: 'sala1' },
  { id: 'jogo3', nome: 'Terceira mesa de jogo', texto: 'Mais uma dupla jogando, e mais fama a cada partida.', preco: 280, pede: 'sala2' },
];
/* Quem trabalha na loja. quem = cada pessoa: a chave do boneco no mundo.js, o nome, a função que vai na plaquinha e que bicho é. Ninguém é contratado à parte: cada melhoria de vem que a loja tem vale um nível, em qualquer ordem. diaria = o salário de um dia, por pessoa, neste nível */
export const EQUIPE = [
  { id: 'ajudante', nome: 'Repositores', quem: [['aj', 'Tico', 'Repositor', 'mico'], ['aj2', 'Teco', 'Repositor', 'mico']], vem: ['prat4', 'prat6', 'prat8'], niveis: [{ diaria: 18, texto: 'Tico busca as caixas na sala de estoque, repõe as prateleiras e os móveis dos balcões, organiza os produtos e limpa o chão. Ele não vende.' }, { diaria: 30, texto: 'Anda mais rápido e faz tudo em metade do tempo.' }, { diaria: 45, texto: 'Chega o Teco: dois repositores trabalhando juntos.' }] },
  { id: 'almoxarife', nome: 'Almoxarife', quem: [['alm', 'Jurema', 'Almoxarife', 'mula']], vem: ['estoque2', 'estoque3'], niveis: [{ diaria: 20, texto: 'Cuida da sala de estoque: pede sozinha o que está acabando, deixa caixas de sobra e junta as que estão abertas.' }, { diaria: 40, texto: 'Consegue 10% de desconto em cada caixa, e a entrega chega na metade do tempo.' }] },
  { id: 'gerente', nome: 'Gerente de preços', quem: [['ger', 'Tamara', 'Gerente de preços', 'tamanduá']], vem: ['escritorio', 'vitrine2', 'sala2'], niveis: [{ diaria: 22, texto: 'Trabalha na sala de estoque. Pede as caixas do que está na moda e do que acabou, e toda manhã põe o preço que rende mais: cobra um pouco mais pelo que está em alta e baixa o que sai pouco, sempre com lucro. Preço trancado ele não mexe.' }, { diaria: 36, texto: 'Cuida também do preço das cartas na vitrine.' }, { diaria: 55, texto: 'Revê tudo durante o dia, reage às outras lojas na hora e responde a pechincha que você deixar passar.' }] },
  { id: 'vendedor', nome: 'Vendedores', quem: [['v0', 'Filó', 'Vendedora', 'capivara'], ['v1', 'Capitu', 'Vendedora', 'capivara'], ['v2', 'Tuca', 'Vendedor', 'tucano']], vem: ['balcao2', 'maquininha', 'balcao3'], niveis: [{ diaria: 15, texto: 'Cada balcão tem o seu. Atendem sozinhos e oferecem capinha, fichário ou protetor a mais da metade dos clientes. Se você for ao primeiro balcão, ele passa a vez.' }, { diaria: 25, texto: 'Atendem mais rápido e quase sempre oferecem algo a mais.' }, { diaria: 36, texto: 'Voam no caixa, oferecem a todo mundo e convencem mais gente.' }] },
  { id: 'comprador', nome: 'Especialistas em cartas', quem: [['comp0', 'Baltazar', 'Especialista', 'dragão'], ['comp1', 'Zuleica', 'Especialista', 'onça'], ['comp2', 'Iracema', 'Especialista', 'tucano']], vem: ['vitrine', 'troca2', 'troca4'], niveis: [{ diaria: 22, texto: 'Baltazar compra as cartas que oferecem nas mesas: a que falta e a cara, pelo preço pedido; a repetida, pechinchando. Fecha a pechincha de quem olha as vitrines. Cuida do álbum: guarda a melhor de cada e põe as repetidas à venda.' }, { diaria: 32, texto: 'Chega a Zuleica: dois especialistas, mais rápidos e com mais desconto nas repetidas.' }, { diaria: 42, texto: 'Chega a Iracema: três especialistas trabalhando juntos.' }] },
  { id: 'seguranca', nome: 'Segurança', quem: [['seg', 'Lobato', 'Segurança', 'lobo']], vem: ['camera', 'antifurto'], niveis: [{ diaria: 16, texto: 'Fica na porta e pega mais da metade dos espertinhos.' }, { diaria: 30, texto: 'Quase ninguém passa por ele.' }] },
  { id: 'divulgador', nome: 'Divulgador', quem: [['div', 'Juma', 'Divulgadora', 'onça']], vem: ['letreiro', 'toldo', 'jogo2'], niveis: [{ diaria: 16, texto: 'Chama gente na calçada: 12% mais clientes.' }, { diaria: 28, texto: 'Passa para 22% mais clientes.' }, { diaria: 45, texto: 'Passa para 35% mais clientes.' }] },
];
export const FASES = [{ id: 'manha', nome: 'Manhã', seg: 150 }, { id: 'aberta', nome: 'Loja aberta', seg: 270 }, { id: 'noite', nome: 'Noite', seg: 100 }];
export const DINHEIRO = 260, VAGAS = 6;
export const CORES = ['#ff5a3c', '#2f9bff', '#ffc22e', '#3ecf7a', '#b56cff', '#ff6fb5'];
export const RIVAIS = ['Banca do Tonho', 'Cartas da Dona Cida', 'Toca do Colecionador', 'Baú da Neide', 'Esquina do Zeca'];
export const NOTICIAS = { mata: 'O campeonato mirim foi vencido com um baralho todo de Selva.', rio: 'Temporal na cidade inteira, e ninguém fala de outra coisa além de Tempestade.', mar: 'Acharam um navio antigo no fundo do mar. A procura por Abismo disparou.', cerrado: 'O dia mais quente do ano deixou todo mundo com vontade de Brasa.', noite: 'Hoje tem eclipse, e as cartas do reino Eclipse viraram febre.', gelo: 'Nevou onde nunca neva, e as prateleiras de Geada esvaziaram.', duna: 'Abriram uma tumba lacrada, e todo mundo quer cartas de Duna.', neon: 'Um apagão deixou a cidade no escuro. A turma do Circuito jura que não foi ela.', gema: 'Um mineiro achou uma pedra do tamanho de um carro. Cristal está em alta.', medo: 'Ouviram passos no casarão vazio. As cartas de Assombro sumiram das lojas.', doce: 'A confeitaria da praça deu bolo de graça, e todo mundo quer cartas da Confeitaria.', flor: 'A primavera chegou mais cedo, e as cartas do Jardim floresceram nas lojas.', ceu: 'O céu amanheceu cor-de-rosa. A procura pelas cartas de Nuvem subiu junto.', brinq: 'Acharam um baú de brinquedos antigos, e as cartas de Brinquedo viraram febre.', ninho: 'Dia frio e chuvoso: ninguém larga a coberta nem as cartas de Aconchego.' };


// ---- a semana. O dia 1 é uma segunda; cada loja conta os próprios dias
export const SEMANA = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'], diaDaSemana = dia => SEMANA[(dia - 1) % 7];
export const EVENTOS = {
  promo: { dia: 1, nome: 'Promoção da distribuidora', texto: 'Toda caixa que você pedir hoje sai 20% mais barata.' },
  rico: { dia: 3, nome: 'Visita do colecionador', texto: 'Um colecionador rico passa à tarde e leva até 3 cartas das suas vitrines, começando pelas mais caras. Ele paga até 40% acima do valor.' },
  torneio: { dia: 5, nome: 'Dia de torneio', texto: 'Vem mais gente, e cada partida nas suas mesas de jogo rende R$ 10 de inscrição e mais fama. Dados, tapetes e caixinhas saem muito mais.' },
};
export const evento = dia => Object.keys(EVENTOS).find(k => EVENTOS[k].dia === (dia - 1) % 7) || '';
export const PROMO = .8, INSCRICAO = 10;

// ---- metas: o nível da loja, as conquistas e as filiais
export const NIVEL_MAX = 30, xpDoNivel = n => 35 * n * (n - 1), premioNivel = n => 20 * n;
export const TITULOS = [[1, 'Banquinha'], [3, 'Lojinha de bairro'], [6, 'Loja conhecida'], [10, 'Ponto de encontro'], [15, 'Casa dos colecionadores'], [20, 'Referência na cidade'], [25, 'Templo das figurinhas'], [30, 'Lenda viva']];
export const FILIAIS = [
  { id: 'praia', nome: 'Filial da Praia', preco: 3000, nivel: 6, rende: 160 },
  { id: 'shopping', nome: 'Filial do Shopping', preco: 8000, nivel: 12, rende: 400 },
  { id: 'aeroporto', nome: 'Filial do Aeroporto', preco: 20000, nivel: 18, rende: 950 },
], FILIAL_MAX = 5;

// ---- encomendas
export const QUEM_PEDE = ['Dona Cida', 'Seu Nelson', 'Rafa', 'Bia', 'Professor Otávio', 'Larissa', 'Tio Beto', 'Manu', 'Dr. Paulo', 'Jade', 'Seu Arlindo', 'Nina'], ENCOMENDAS_MAX = 3;

// ---- decoração
export const DECOR = {
  piso: [{ id: 'ladrilho', nome: 'Ladrilho hidráulico', preco: 0, cores: ['#efe3c8', '#1f6f6b', '#c9542f', '#e0a63a'] }, { id: 'noturno', nome: 'Ladrilho noturno', preco: 150, cores: ['#d9d3ee', '#3a2c63', '#8d78f0', '#ffc63d'] }, { id: 'xadrez', nome: 'Xadrez', preco: 220, cores: ['#f1ead9', '#2b2730'] }, { id: 'doce', nome: 'Ladrilho de confeitaria', preco: 260, cores: ['#fff0f4', '#e57fae', '#8fd0c4', '#ffd27a'] }, { id: 'madeira', nome: 'Tábuas de madeira', preco: 380, cores: ['#b57a45', '#8f5a2e'] }, { id: 'marmore', nome: 'Mármore', preco: 900, cores: ['#f2efe9', '#b9b2a8'] }],
  parede: [{ id: 'azulejo', nome: 'Azulejo verde', preco: 0, cores: ['#e9c98f', '#f3dfb4', '#2a8f8a', '#23807d'] }, { id: 'vinho', nome: 'Azulejo vinho', preco: 150, cores: ['#ecd0b4', '#f5e4cf', '#8c2f45', '#79263b'] }, { id: 'noite', nome: 'Azul da meia-noite', preco: 240, cores: ['#5f6bb0', '#8b95cf', '#2c2f66', '#242755'] }, { id: 'menta', nome: 'Menta com creme', preco: 240, cores: ['#cfe9d6', '#e9f6e6', '#e9a24e', '#d98f3b'] }, { id: 'rosa', nome: 'Rosa de festa', preco: 320, cores: ['#f7c6d6', '#fde2ea', '#c2578a', '#ad4779'] }, { id: 'grafite', nome: 'Grafite e ouro', preco: 800, cores: ['#4a4650', '#5d5866', '#c9982f', '#b58623'] }],
  neon: [{ id: 'rosaNeon', nome: 'Rosa', preco: 0, cor: '#ff4f8b' }, { id: 'azulNeon', nome: 'Azul', preco: 120, cor: '#38b6ff' }, { id: 'verdeNeon', nome: 'Verde', preco: 120, cor: '#3cf08a' }, { id: 'ouroNeon', nome: 'Dourado', preco: 200, cor: '#ffb52e' }, { id: 'roxoNeon', nome: 'Roxo', preco: 200, cor: '#b56cff' }],
}, POSTERES = [2, 5, 8], PRECO_POSTER = 30; // quantos quadros há com nenhuma, uma e duas salas compradas
