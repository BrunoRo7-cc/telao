import { CRIATURAS, CRIATURAS1B, CRIATURAS2, CRIATURAS3 } from './criaturas.js';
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
};
const junta = (r, col) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { ...v, col }]));
export const LUGARES = { ...junta(REINOS1, 1), ...(SEGUNDA ? junta(REINOS2, 2) : {}), ...(TERCEIRA ? junta(REINOS3, 3) : {}) };
export const COLECOES = [{ id: 1, nome: 'Primeira coleção' }, ...(SEGUNDA ? [{ id: 2, nome: 'Segunda coleção' }] : []), ...(TERCEIRA ? [{ id: 3, nome: 'Coleção fofa' }] : [])];
// criatura nova entra sempre no fim: o álbum que viaja entre as pessoas usa a posição
export const CARTAS = [...CRIATURAS, ...(SEGUNDA ? CRIATURAS2 : []), ...(TERCEIRA ? CRIATURAS3 : []), ...CRIATURAS1B].map((c, i) => ({ ...c, lugarNome: LUGARES[c.lugar].nome, i })), TOTAL = CARTAS.length;
export const CARTA = Object.fromEntries(CARTAS.map(c => [c.id, c]));
// lado 0 normal, 1 mutante
export const PONTOS = [[1, 2, 5, 12], [5, 8, 15, 30]], PONTOS_LUGAR = Object.fromEntries(Object.entries(LUGARES).map(([g, l]) => [g, l.col === 3 || CARTAS.filter(c => c.lugar === g).length < 48 ? 50 : 100])); // por reino completo: o reino de 48 criaturas vale o dobro do de 24, menos na coleção fofa
export const VALOR = [[1, 3, 14, 60], [18, 30, 70, 220]];
/* Acabamento: sorteado à parte da raridade da criatura, em escada: tenta Full Art, depois EX, Ouro, Prata e 1ª edição; quem não passa em nada é Base.
   Cada chance vale sobre o que sobrou do degrau de cima, e cada carta sai com um degrau só. foil é sorteio separado, com seis tipos; os dois Ghost juntos dão 1/500.
   Dá a tabela do Bruno, em 10 mil cartas: Full Art 25, EX 99,75, Ouro 395, Prata 758, 1ª edição 1744, Base 6977, sempre com 5% delas em foil.
   pts = pontos a mais na coleção. Preço: vale multiplica o da criatura, e soma é o que o acabamento vale por si só. Sem a soma, um Ghost de criatura comum custava R$ 10. */
export const NIVEIS = [{ nome: '', chance: 0, pts: 0, vale: 1, soma: 0 }, { nome: 'Prata', chance: 1 / 12.5, pts: 2, vale: 2, soma: 2 }, { nome: 'Ouro', chance: 1 / 25, pts: 4, vale: 4, soma: 6 }, { nome: 'EX', chance: 1 / 100, pts: 12, vale: 12, soma: 50 }, { nome: 'Full Art', chance: 1 / 400, pts: 30, vale: 40, soma: 300 }];
export const EDICAO = { nome: '1ª edição', chance: 1 / 5, pts: 1, vale: 1.25 };
// 1 em 20 cartas é foil (e a última do pacote, sempre). parte = quanto cada tipo ocupa entre os foils; brilho = festa na abertura (0 a 3)
export const FOIL_CHANCE = 1 / 20;
export const FOILS = [{ nome: '', parte: 0, pts: 0, vale: 1, soma: 0, brilho: 0 }, { nome: 'Foil Brilhante', parte: .50, pts: 4, vale: 3, soma: 3, brilho: 2 }, { nome: 'Ghost White', parte: .02, pts: 15, vale: 10, soma: 400, brilho: 3 }, { nome: 'Ghost Black', parte: .02, pts: 15, vale: 10, soma: 400, brilho: 3 },
  { nome: 'Foil Cósmica', parte: .22, pts: 5, vale: 3.5, soma: 6, brilho: 2 }, { nome: 'Foil Cristal', parte: .15, pts: 6, vale: 4, soma: 10, brilho: 2 }, { nome: 'Rainbow Foil', parte: .09, pts: 8, vale: 6, soma: 25, brilho: 3 }];
/* Na segunda e na terceira coleção o Ghost só existe em criaturas de 3 e 4 estrelas (rar 2 e 3). Como elas saem menos, nelas o Ghost ocupa 19% dos foils: dá os mesmos 1 em 19 pacotes da primeira.
   parteFoil = quanto o tipo i ocupa entre os foils da criatura c */
export const GHOST2 = .19, ehGhost = i => i === 2 || i === 3;
export const parteFoil = (i, c) => { if (!(c?.col >= 2)) return FOILS[i].parte; const g = c.rar >= 2 ? GHOST2 : 0; return ehGhost(i) ? g / 2 : FOILS[i].parte / .96 * (1 - g); };
// chance real de cada degrau, já descontados os de cima
export const DEGRAUS = (() => { let resta = 1; const s = [...NIVEIS.slice(1).reverse(), EDICAO].map(x => { const c = resta * x.chance; resta -= c; return { nome: x.nome, chance: c, pts: x.pts }; }); return [...s, { nome: 'Base', chance: resta, pts: 0 }]; })();
// a versão da carta num número só: lado + 2 * (nivel + 5 * edicao + 10 * foil)
export const versao = (lado, nivel = 0, ed = 0, foil = 0) => lado + 2 * (nivel + 5 * ed + 10 * foil);
export const partes = v => { const f = v >> 1; return { lado: v & 1, nivel: f % 5, ed: Math.floor(f / 5) % 2, foil: Math.floor(f / 10) }; };
// o outro lado da carta: mutação assustadora nas duas primeiras coleções, fantasia na terceira
export const terror = (id, v) => !!(v & 1) && CARTA[id].col !== 3, nomeLado = id => CARTA[id].col === 3 ? 'Fantasia' : 'Mutante';
export const extra = v => { const p = partes(v); return NIVEIS[p.nivel].pts + (p.ed ? EDICAO.pts : 0) + FOILS[p.foil].pts; };
export const vezes = v => { const p = partes(v); return NIVEIS[p.nivel].vale * (p.ed ? EDICAO.vale : 1) * FOILS[p.foil].vale; };
// preço da carta antes do sobe e desce do mercado; c = criatura, v = versão
export const precoBase = (c, v) => { const p = partes(v); return VALOR[p.lado][c.rar] * vezes(v) + NIVEIS[p.nivel].soma + FOILS[p.foil].soma; };
export const selos = v => { const p = partes(v); return [NIVEIS[p.nivel].nome, p.ed ? EDICAO.nome : '', FOILS[p.foil].nome].filter(Boolean); };
export const nomeCarta = (id, v) => { const p = partes(v); return (p.lado ? CARTA[id].mNome : CARTA[id].nome) + (p.nivel === 3 ? ' EX' : ''); };

/* Um pacote por coleção: qualquer criatura dela pode sair. O id é o de um reino da coleção, o mesmo de quando havia um pacote por reino: assim um jogo antigo ainda entende a loja guardada.
   pacoteDe diz em que pacote um reino está; serve também para converter o estoque antigo */
const CAPA_COL = { 1: ['mata', 'Cinco Reinos', 'primeira', '#f0c22e', '#1a1a4d'], 2: ['gelo', 'Mundos Perdidos', 'segunda', '#26e0c0', '#3a1470'], 3: ['doce', 'Festa Fofa', 'fofa', '#ff9ecb', '#4a68b8'] };
export const PACOTES = COLECOES.map(c => { const [id, nome, capa, cor, cor2] = CAPA_COL[c.id]; return { id, nome, capa, cor, cor2, col: c.id, quantas: CARTAS.filter(k => k.col === c.id).length }; });
export const PACOTE = Object.fromEntries(PACOTES.map(p => [p.id, p])), pacoteDe = lugar => PACOTES.find(p => p.col === LUGARES[lugar]?.col)?.id;
export const NA_MODA = 1.25; // quanto a mais se paga no pacote que tem o reino da moda
export const PRODUTOS = [
  ...PACOTES.map(p => ({ id: p.id, nome: 'Pacote ' + p.nome, tipo: 'pacote', custo: 6, ref: 10, caixa: 12 })),
  { id: 'capinha', nome: 'Capinhas', tipo: 'extra', custo: 4, ref: 8, caixa: 10 },
  { id: 'fichario', nome: 'Fichário', tipo: 'extra', custo: 12, ref: 21, caixa: 6 },
];
export const PRODUTO = Object.fromEntries(PRODUTOS.map(p => [p.id, p]));
// a folha com as capas dos pacotes: 4 colunas, na ordem dos produtos, e no fim a do Pacote da Meia-Noite, que não se vende na loja, e as três caixas de capinhas, uma por coleção
export const CAPAS = [...PRODUTOS.map(p => p.id), 'meianoite', 'capinha1', 'capinha2', 'capinha3'], LINHAS_CAPA = Math.ceil(CAPAS.length / 4);
export const CARTAS_PACOTE = 7;
// mesa de trocas: quanto a loja paga e por quanto revende, em % do valor do dia. lim = até onde a pessoa pode mexer; minimo = carta que vale menos não é oferecida; minimoEsp = o mesmo, com especialistas na loja
export const TROCA = { paga: 70, revende: 95, limPaga: [40, 90], limRevende: [70, 130], minimo: 12, minimoEsp: 3, espera: 40 };
export const MEIANOITE = { preco: 45, porDia: 2, cols: [1, 2] }; // as fofas não saem nele
/* a chance de cada carta de um pacote comum ser do outro lado. Na coleção fofa é maior, porque as fantasias só saem no pacote dela: cerca de uma a cada 4 pacotes */
export const LADO_CHANCE = col => col === 3 ? .042 : .014;
export const MELHORIAS = [
  { id: 'prat3', nome: 'Terceira prateleira', texto: 'Mais 6 espaços para produtos.', preco: 140 },
  { id: 'prat4', nome: 'Quarta prateleira', texto: 'Mais 6 espaços para produtos.', preco: 220, pede: 'prat3' },
  { id: 'prat5', nome: 'Quinta prateleira', texto: 'Mais 6 espaços para produtos.', preco: 260, pede: 'prat4' },
  { id: 'prat6', nome: 'Sexta prateleira', texto: 'Mais 6 espaços para produtos.', preco: 300, pede: 'prat5' },
  { id: 'prat7', nome: 'Sétima prateleira', texto: 'Mais 6 espaços para produtos.', preco: 340, pede: 'prat6' },
  { id: 'prat8', nome: 'Oitava prateleira', texto: 'Mais 6 espaços para produtos.', preco: 380, pede: 'prat7' },
  { id: 'balcao2', nome: 'Segundo balcão', texto: 'Já vem com vendedor e com o móvel de capinhas e fichários dele. A fila se divide.', preco: 360 },
  { id: 'balcao3', nome: 'Terceiro balcão', texto: 'Mais um balcão, com vendedor e móvel próprios.', preco: 560, pede: 'balcao2' },
  { id: 'vitrine', nome: 'Vitrine grande', texto: 'De 6 para 12 cartas à venda.', preco: 160 },
  { id: 'estoque2', nome: 'Mais uma estante no estoque', texto: 'Cabem mais 20 caixas na sala de estoque.', preco: 260 },
  { id: 'estoque3', nome: 'Estantes até o teto', texto: 'Mais um andar em todas as estantes do estoque: 14 caixas a mais.', preco: 380, pede: 'estoque2' },
  { id: 'vitrine2', nome: 'Segunda vitrine', texto: 'Mais 12 cartas à venda. Quem coleciona passa por mais de uma vitrine.', preco: 240, pede: 'vitrine' },
  { id: 'letreiro', nome: 'Letreiro de neon', texto: 'Entra 25% mais gente.', preco: 170 },
  { id: 'camera', nome: 'Câmera de segurança', texto: 'Marca o espertinho assim que ele entra.', preco: 90 },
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
/* Quem trabalha na loja. quem = cada pessoa: a chave do boneco no mundo.js, o nome, a função que vai na plaquinha e que bicho é. niveis[0] contrata; os outros são melhorias da mesma pessoa. Cada balcão comprado traz o vendedor dele, então com o segundo balcão o nível 1 já está pago */
export const EQUIPE = [
  { id: 'ajudante', nome: 'Repositores', quem: [['aj', 'Tico', 'Repositor', 'mico'], ['aj2', 'Teco', 'Repositor', 'mico']], niveis: [{ preco: 320, texto: 'Tico busca as caixas na sala de estoque, repõe as prateleiras e os móveis dos balcões, organiza os produtos e limpa o chão. Ele não vende.' }, { preco: 380, texto: 'Anda mais rápido e faz tudo em metade do tempo.' }, { preco: 520, texto: 'Chega o Teco: dois repositores trabalhando juntos.' }] },
  { id: 'almoxarife', nome: 'Almoxarife', quem: [['alm', 'Jurema', 'Almoxarife', 'mula']], niveis: [{ preco: 300, texto: 'Cuida da sala de estoque: pede sozinha o que está acabando, deixa caixas de sobra e junta as que estão abertas.' }, { preco: 380, texto: 'Consegue 10% de desconto em cada caixa, e a entrega chega na metade do tempo.' }] },
  { id: 'gerente', nome: 'Gerente de preços', quem: [['ger', 'Tamara', 'Gerente de preços', 'tamanduá']], niveis: [{ preco: 340, texto: 'Trabalha na sala de estoque. Pede as caixas do que está na moda e do que acabou, e toda manhã põe o preço que rende mais: cobra um pouco mais pelo que está em alta e baixa o que sai pouco, sempre com lucro. Preço trancado ele não mexe.' }, { preco: 380, texto: 'Cuida também do preço das cartas na vitrine.' }, { preco: 560, texto: 'Revê tudo durante o dia, reage às outras lojas na hora e responde a pechincha que você deixar passar.' }] },
  { id: 'vendedor', nome: 'Vendedores', quem: [['v0', 'Filó', 'Vendedora', 'capivara'], ['v1', 'Capitu', 'Vendedora', 'capivara'], ['v2', 'Tuca', 'Vendedor', 'tucano']], niveis: [{ preco: 220, texto: 'Cada balcão tem o seu. Atendem sozinhos e oferecem capinha ou fichário a mais da metade dos clientes. Se você for ao primeiro balcão, ele passa a vez.' }, { preco: 300, texto: 'Atendem mais rápido e quase sempre oferecem algo a mais.' }, { preco: 480, texto: 'Voam no caixa, oferecem a todo mundo e convencem mais gente.' }] },
  { id: 'comprador', nome: 'Especialistas em cartas', quem: [['comp0', 'Baltazar', 'Especialista', 'dragão'], ['comp1', 'Zuleica', 'Especialista', 'onça'], ['comp2', 'Iracema', 'Especialista', 'tucano'], ['comp3', 'Otto', 'Especialista', 'lobo'], ['comp4', 'Nair', 'Especialista', 'tamanduá']], niveis: [{ preco: 300, texto: 'Três especialistas. Compram toda carta que oferecem nas mesas: a que falta e a cara, pelo preço pedido; a repetida, pechinchando. Fecham a pechincha de quem olha as vitrines. Cuidam do álbum: guardam a melhor de cada e põem as repetidas à venda.' }, { preco: 380, texto: 'Andam mais rápido, atendem em quase metade do tempo e conseguem mais desconto nas repetidas.' }, { preco: 560, texto: 'Mais dois especialistas: são cinco, um para cada mesa de trocas.' }] },
  { id: 'seguranca', nome: 'Segurança', quem: [['seg', 'Lobato', 'Segurança', 'lobo']], niveis: [{ preco: 240, texto: 'Fica na porta e pega mais da metade dos espertinhos.' }, { preco: 320, texto: 'Quase ninguém passa por ele.' }] },
  { id: 'divulgador', nome: 'Divulgador', quem: [['div', 'Juma', 'Divulgadora', 'onça']], niveis: [{ preco: 260, texto: 'Chama gente na calçada: 12% mais clientes.' }, { preco: 360, texto: 'Passa para 22% mais clientes.' }, { preco: 520, texto: 'Passa para 35% mais clientes.' }] },
];
export const FASES = [{ id: 'manha', nome: 'Manhã', seg: 150 }, { id: 'aberta', nome: 'Loja aberta', seg: 270 }, { id: 'noite', nome: 'Noite', seg: 100 }];
export const DINHEIRO = 180, VAGAS = 6;
export const CORES = ['#ff5a3c', '#2f9bff', '#ffc22e', '#3ecf7a', '#b56cff', '#ff6fb5'];
export const RIVAIS = ['Banca do Tonho', 'Cartas da Dona Cida', 'Toca do Colecionador', 'Baú da Neide', 'Esquina do Zeca'];
export const NOTICIAS = { mata: 'O campeonato mirim foi vencido com um baralho todo de Selva.', rio: 'Temporal na cidade inteira, e ninguém fala de outra coisa além de Tempestade.', mar: 'Acharam um navio antigo no fundo do mar. A procura por Abismo disparou.', cerrado: 'O dia mais quente do ano deixou todo mundo com vontade de Brasa.', noite: 'Hoje tem eclipse, e as cartas do reino Eclipse viraram febre.', gelo: 'Nevou onde nunca neva, e as prateleiras de Geada esvaziaram.', duna: 'Abriram uma tumba lacrada, e todo mundo quer cartas de Duna.', neon: 'Um apagão deixou a cidade no escuro. A turma do Circuito jura que não foi ela.', gema: 'Um mineiro achou uma pedra do tamanho de um carro. Cristal está em alta.', medo: 'Ouviram passos no casarão vazio. As cartas de Assombro sumiram das lojas.', doce: 'A confeitaria da praça deu bolo de graça, e todo mundo quer cartas da Confeitaria.', flor: 'A primavera chegou mais cedo, e as cartas do Jardim floresceram nas lojas.', ceu: 'O céu amanheceu cor-de-rosa. A procura pelas cartas de Nuvem subiu junto.', brinq: 'Acharam um baú de brinquedos antigos, e as cartas de Brinquedo viraram febre.', ninho: 'Dia frio e chuvoso: ninguém larga a coberta nem as cartas de Aconchego.' };
