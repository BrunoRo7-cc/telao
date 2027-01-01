// Dados do jogo: nome, bairros, casas, peões, notícias e números. O motor lê tudo daqui.
export const NOME = 'Metro Quadrado';
export const CIDADE = 'Rio, São Paulo e Curitiba';

// cor: usada no mundo e na tela. marco: a construção única do nível 5 (só uma por bairro).
// cidade de cada bairro: 'rio', 'sp' ou 'cwb'
export const CIDADES = { rio: 'Rio de Janeiro', sp: 'São Paulo', cwb: 'Curitiba' };
export const BAIRROS = [
  { id: 'vila',    cidade: 'cwb', nome: 'Curitiba Antiga', cor: '#2FA7A0', obra: 60,  marco: 'Feirinha do Largo' },
  { id: 'morro',   cidade: 'sp', nome: 'Centro de São Paulo',    cor: '#E8674A', obra: 75,  marco: 'Virada no Centro' },
  { id: 'centro',  cidade: 'rio', nome: 'Centro do Rio',        cor: '#D9A441', obra: 95,  marco: 'Noite da Lapa' },
  { id: 'galpoes', cidade: 'sp', nome: 'São Paulo Moderna',    cor: '#8A6BBE', obra: 120, marco: 'Domingo no Parque' },
  { id: 'boemio',  cidade: 'rio', nome: 'Rio de Praia e Bola',       cor: '#D6417E', obra: 145, marco: 'Réveillon na Areia' },
  { id: 'jardins', cidade: 'cwb', nome: 'Curitiba dos Parques',       cor: '#4E9F4F', obra: 170, marco: 'Festival das Araucárias' },
  { id: 'orla',    cidade: 'rio', nome: 'Rio Cartão-Postal',        cor: '#2E6FC4', obra: 200, marco: 'Noite do Redentor' },
];

// Cada obra custa mais que a anterior: `obra` do bairro vezes o DEGRAU (barraca, loja, pousada, hotel, marco).
export const DEGRAU = [1, 1.5, 2, 2.75, 3.5];
export const precoObra = (bairro, n) => Math.round(BAIRROS.find(b => b.id === bairro).obra * DEGRAU[n - 1] / 5) * 5;
// tudo o que foi gasto em obras para chegar ao nível n
export const obrasAte = (bairro, n) => DEGRAU.slice(0, n).reduce((t, _, k) => t + precoObra(bairro, k + 1), 0);

// Tabela de aluguéis. Cada nível cobra uma fração do que já foi investido no terreno (preço + obras até ali):
//   aluguel(n) = (preço + obras até n) x CURVA[n] x TEMPERO[bairro]
// Cada obra custa mais que a anterior e também aumenta mais o aluguel, inclusive por conto gasto: vale a pena subir.
// O TEMPERO compensa bairro barato (rende mais por conto investido) contra bairro caro (rende mais no total).
export const CURVA = [0.09, 0.28, 0.56, 0.92, 1.18, 1.5];
export const TEMPERO = { vila: 1.25, morro: 1.15, centro: 1.08, galpoes: 1.02, boemio: 1, jardins: 0.97, orla: 1 };
const redondo = v => (v < 40 ? Math.round(v) : Math.round(v / 5) * 5);
export const tabela = (bairro, preco) => CURVA.map((f, n) => redondo((preco + obrasAte(bairro, n)) * f * TEMPERO[bairro]));

const L = (nome, bairro, preco, ponto) => ({ tipo: 'terreno', nome, ponto, bairro, preco, alugueis: tabela(bairro, preco) }); // alugueis: nível 0 a 5
const E = (nome, ponto) => ({ tipo: 'estacao', nome, ponto, preco: 190, alugueis: [28, 60, 110, 190] });                        // por número de estações
const C = nome => ({ tipo: 'companhia', nome, preco: 140, fatores: [5, 11] });                                  // vezes a soma dos dados
const N = () => ({ tipo: 'noticia', nome: 'Notícia' });

export const CASAS = [
  { tipo: 'prefeitura', nome: 'Prefeitura' },
  L('Rua das Flores', 'vila', 80, 'flores'),
  L('Largo da Ordem', 'vila', 85, 'largo'),
  N(),
  L('Parque Barigui', 'vila', 95, 'barigui'),
  E('Estação-Tubo', 'tubo'),
  L('Mercadão', 'morro', 115, 'mercadao'),
  L('Catedral da Sé', 'morro', 120, 'se'),
  L('Theatro Municipal', 'morro', 135, 'municipal'),
  { tipo: 'engarrafamento', nome: 'Engarrafamento' },
  L('Escadaria Selarón', 'centro', 155, 'selaron'),
  C('Companhia de Luz'),
  L('Arcos da Lapa', 'centro', 160, 'lapa'),
  L('Museu do Amanhã', 'centro', 175, 'amanha'),
  E('Estação da Luz', 'luz'),
  L('Parque Ibirapuera', 'galpoes', 195, 'ibirapuera'),
  N(),
  L('Ponte Estaiada', 'galpoes', 205, 'estaiada'),
  { tipo: 'festa', nome: 'Praça do Carnaval' },
  L('MASP', 'galpoes', 215, 'masp'),
  L('Praia de Ipanema', 'boemio', 235, 'ipanema'),
  L('Maracanã', 'boemio', 245, 'maracana'),
  N(),
  L('Calçadão de Copacabana', 'boemio', 265, 'copacabana'),
  E('Bonde de Santa Teresa', 'santateresa'),
  L('Ópera de Arame', 'jardins', 285, 'opera'),
  C('Companhia de Águas'),
  { tipo: 'heliponto', nome: 'Heliponto' },
  L('Museu Oscar Niemeyer', 'jardins', 295, 'mon'),
  L('Jardim Botânico', 'jardins', 315, 'botanico'),
  { tipo: 'blitz', nome: 'Blitz' },
  L('Lagoa Rodrigo de Freitas', 'orla', 340, 'lagoa'),
  E('Central do Brasil', 'central'),
  L('Pão de Açúcar', 'orla', 365, 'paodeacucar'),
  N(),
  L('Cristo Redentor', 'orla', 410, 'cristo'),
];

// Números gerais. Porcentagens são inteiras.
export const REGRAS = {
  inicio: 1600,          // dinheiro de saída do primeiro a jogar
  compensa: 50,          // a mais para cada posição seguinte na ordem de saída
  // Prefeitura: `base` na primeira volta e `volta` a mais por volta já completada, até `teto`; parar em cima soma `emCima`
  repasse: { base: 500, volta: 100, teto: 1000, emCima: 100 },
  saida: 60,             // preço para sair do Engarrafamento
  voo: 120,
  // Hipoteca: o banco empresta metade do terreno e das obras. Para resgatar, paga-se isso mais os juros, em %:
  // `inicio` na rodada em que pegou, e `rodada` a mais por rodada que passar, até `teto`.
  juros: { inicio: 10, rodada: 5, teto: 50 },
  lanceMinimo: 10,       // primeiro lance e aumento mínimo no leilão
  propostasPorTurno: 3,
  // Cidade cara: só em partida sem limite. A partir da rodada `inicio`, a cada `cada` rodadas os aluguéis sobem
  // `aluguel`% sobre o degrau anterior (até `teto` degraus) e o repasse da Prefeitura cai `repasse`% do original, até zerar.
  cidadeCara: { inicio: 16, cada: 3, aluguel: 30, repasse: 25, teto: 20 },
};

// Peças. São 18, e cada poder serve a três delas; os números são os que o motor usa.
// tipo: 'bicho', 'lenda' ou 'veiculo'. A cor aqui é a do retrato; na mesa, a cor de quem joga vem de CORES, pelo lugar.
export const CORES = ['#F2602B', '#2E7DD1', '#3FA35B', '#F2B21B', '#8E5BC7', '#E2558F'];
const PODER = {
  repasse: { nome: 'Amizade na Prefeitura', repasse: 20, texto: 'Recebe 20 contos a mais em cada repasse da Prefeitura.' },
  territorio: { nome: 'Território marcado', semObra: 55, texto: 'Seus terrenos sem obra rendem 55% a mais.' },
  asas: { nome: 'Asas livres', noticia: 10, vooGratis: 1, texto: 'Recebe 10 contos ao parar em Notícia e voa de graça no Heliponto.' },
  couro: { nome: 'Couro grosso', desconto: 14, texto: 'Paga 14% a menos de aluguel.' },
  escape: { nome: 'Rota de fuga', saidaGratis: 1, semJuros: 1, multa: 50, texto: 'Sai do Engarrafamento sem pagar, resgata sem juros e paga metade das cobranças das notícias.' },
  obra: { nome: 'Bom de obra', obra: 10, texto: 'Recebe de volta 10% do preço de cada obra.' },
};
const P = (id, nome, tipo, cor, poder) => ({ id, nome, tipo, cor, poder: PODER[poder] });
export const PEOES = [
  P('capivara', 'Capivara', 'bicho', '#C98B4E', 'repasse'),
  P('onca', 'Onça', 'bicho', '#F2B21B', 'territorio'),
  P('tucano', 'Tucano', 'bicho', '#F2602B', 'asas'),
  P('jacare', 'Jacaré', 'bicho', '#3FA35B', 'couro'),
  P('tatu', 'Tatu', 'bicho', '#8E7CC3', 'escape'),
  P('mico', 'Mico', 'bicho', '#E2557B', 'obra'),
  P('preguica', 'Preguiça', 'bicho', '#A98F6B', 'repasse'),
  P('quati', 'Quati', 'bicho', '#B5673A', 'obra'),
  P('dragao', 'Dragão', 'lenda', '#D9413A', 'territorio'),
  P('unicornio', 'Unicórnio', 'lenda', '#B58BE0', 'couro'),
  P('fenix', 'Fênix', 'lenda', '#FF8A1F', 'asas'),
  P('boitata', 'Boitatá', 'lenda', '#2FA7A0', 'escape'),
  P('boto', 'Boto-cor-de-rosa', 'lenda', '#F08AAE', 'couro'),
  P('carro', 'Carro', 'veiculo', '#E8452F', 'territorio'),
  P('moto', 'Moto', 'veiculo', '#3C74D6', 'escape'),
  P('barco', 'Barco', 'veiculo', '#2E9CC4', 'repasse'),
  P('aviao', 'Avião', 'veiculo', '#F0B429', 'asas'),
  P('balao', 'Balão', 'veiculo', '#7BBF4A', 'obra'),
];

// Notícias do jornal da Baía. `alcance` pessoa: vale para quem parou; cidade: vale para todos.
// Efeitos de pessoa: valor (+/-), cadaUm (recebe de / paga a cada jogador), porObra, porTerreno (+/- por unidade),
//   vai (casa), proxima (tipo de casa), volta (n casas), preso, passe, bloco (escolhe o bairro da festa).
// Efeitos de cidade: todos (+/- na hora) ou, por `rodadas`: alvo + fator (aluguel), obra (fator do preço), embargo, repasse (fator).
const pessoa = (id, titulo, texto, efeito) => ({ id, titulo, texto, alcance: 'pessoa', ...efeito });
const cidade = (id, titulo, texto, efeito) => ({ id, titulo, texto, alcance: 'cidade', ...efeito });
export const NOTICIAS = [
  pessoa('selfie', 'Muro vira cenário de selfie', 'A fila dobrou a esquina e você cobrou pela sombra. Receba 60 contos.', { valor: 60 }),
  pessoa('gaivota', 'Gralha-azul foge com contrato assinado', 'O cartório cobra a segunda via. A gralha não quis comentar. Pague 40 contos.', { valor: -40 }),
  pessoa('garrafa', 'Garrafa na areia tinha mais que um bilhete', 'Dentro havia dinheiro seco e uma letra péssima. Receba 90 contos.', { valor: 90 }),
  pessoa('novela', 'Novela grava cena no seu quintal', 'Eram quinze minutos. Ficaram três semanas. Receba 120 contos.', { valor: 120 }),
  pessoa('drone', 'Drone da fiscalização flagra placa torta', 'Dois graus para a esquerda, segundo o laudo de 80 páginas. Pague 70 contos.', { valor: -70 }),
  pessoa('vistoria', 'Vistoria mede tudo duas vezes', 'E cobra pelas duas. Pague 20 contos por nível de obra que você tiver.', { porObra: -20 }),
  pessoa('sindico', 'Síndicos aprovam a mesma cor de portão', 'Foram só nove assembleias. Pague 10 contos por propriedade sua.', { porTerreno: -10 }),
  pessoa('turista', 'Turista perdido dá gorjeta a cada informação', 'Ele passou por tudo que é seu e segue perdido. Receba 12 contos por propriedade sua.', { porTerreno: 12 }),
  pessoa('coreto', 'Vaquinha do coreto termina com sobra', 'Você organizou, você guarda o troco. Receba 25 contos de cada jogador.', { cadaUm: 25 }),
  pessoa('regata', 'Barco favorito encalha na largada', 'Você apostou com a cidade inteira. Pague 20 contos a cada jogador.', { cadaUm: -20 }),
  pessoa('traineira', 'Capivara oferece carona', 'Anda devagar e para em todo gramado, mas chega. Siga até o Parque Barigui.', { vai: 4 }),
  pessoa('vagao', 'Vagão vazio anima passageiros', 'Você entrou sem perguntar para onde ia. Siga até a próxima estação.', { proxima: 'estacao' }),
  pessoa('baile', 'Baile procura quem corte a fita', 'Sobrou para você, que passava por perto. Siga até a Praça do Carnaval.', { vai: 18 }),
  pessoa('piloto', 'Piloto procura companhia para o fim de tarde', 'Ele fala muito, mas voa bem. Siga até o Heliponto.', { vai: 27 }),
  pessoa('desvio', 'Placa de desvio aponta para o próprio desvio', 'O trânsito dá a volta e volta. Recue 3 casas.', { volta: 3 }),
  pessoa('tunel', 'Trio elétrico entala na Marginal', 'O som está ótimo. O trânsito, nem tanto. Vá para o Engarrafamento.', { preso: true }),
  pessoa('atalho', 'Entregador revela atalho secreto', 'Agora já são dois que sabem. Ganhe um passe para sair do Engarrafamento.', { passe: 1 }),
  pessoa('bloco', 'Bloco perde o mapa do desfile', 'Alguém precisa decidir a rota. Escolha o bairro da festa entre os seus.', { bloco: true }),

  cidade('greve', 'Metrô para, bicicletas comemoram', 'As estações não cobram aluguel até a próxima rodada acabar.', { alvo: ['estacao'], fator: 0, rodadas: 1 }),
  cidade('temporada', 'Alta temporada lota até a sombra dos postes', 'Aluguéis de Rio Cartão-Postal e Curitiba Antiga 50% mais altos por 3 rodadas.', { alvo: ['orla', 'vila'], fator: 1.5, rodadas: 3 }),
  cidade('ressaca', 'Quatro estações no mesmo dia derrubam passeios', 'Aluguéis de Rio Cartão-Postal e Curitiba Antiga pela metade por 2 rodadas.', { alvo: ['orla', 'vila'], fator: 0.5, rodadas: 2 }),
  cidade('virada', 'Virada cultural esquece de acabar', 'Aluguéis de Rio de Praia e Bola e Centro do Rio 50% mais altos por 3 rodadas.', { alvo: ['boemio', 'centro'], fator: 1.5, rodadas: 3 }),
  cidade('neblina', 'Garoa e neblina escondem os cartões-postais', 'Aluguéis de Centro de São Paulo e Curitiba dos Parques pela metade por 2 rodadas.', { alvo: ['morro', 'jardins'], fator: 0.5, rodadas: 2 }),
  cidade('bienal', 'Bienal confunde andaime com escultura', 'Aluguéis de São Paulo Moderna e Centro de São Paulo 50% mais altos por 3 rodadas.', { alvo: ['galpoes', 'morro'], fator: 1.5, rodadas: 3 }),
  cidade('calor', 'Calorão põe ventilador na lista de espera', 'As companhias de luz e de águas cobram o dobro por 3 rodadas.', { alvo: ['companhia'], fator: 2, rodadas: 3 }),
  cidade('isencao', 'Prefeitura perde o carimbo da taxa de obra', 'Enquanto procuram, toda obra custa 30% menos por 2 rodadas.', { obra: 0.7, rodadas: 2 }),
  cidade('chuva', 'Chuva de lado desafia guarda-chuvas', 'Ninguém constrói até a próxima rodada acabar.', { embargo: true, rodadas: 1 }),
  cidade('superavit', 'Prefeitura acha dinheiro atrás do arquivo', 'O repasse fica 50% maior por 2 rodadas.', { repasse: 1.5, rodadas: 2 }),
  cidade('abono', 'Capivara ganha na loteria e divide', 'Todos recebem 50 contos.', { todos: 50 }),
  cidade('apito', 'Guarda-vidas pedem apitos novos', 'O som antigo atraía golfinhos. Todos pagam 40 contos.', { todos: -40 }),
];
