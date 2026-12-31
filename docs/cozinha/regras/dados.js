// Tabelas do jogo. Só dados: nada de DOM, three ou relógio. Todos os módulos leem os ids daqui.
export const NOME = 'Corre que Queima';
export const PASSO = 1 / 60, MAX_COZ = 6;

// ---------- cozinheiros ----------
export const JEITOS = {
  folego: { nome: 'Fôlego', texto: 'Corre muito mais rápido por alguns segundos.', dura: 8 },
  maos: { nome: 'Mãos de fada', texto: 'Corta, soca e lava quase na hora.', dura: 8 },
  brasa: { nome: 'Brasa viva', texto: 'Tudo que está no fogo por perto cozinha no dobro da velocidade.', dura: 10 },
  calma: { nome: 'Calma, gente', texto: 'Nada queima por um tempo, e o fogo que já pegou se apaga.', dura: 10 },
  carisma: { nome: 'Lábia', texto: 'Os pedidos param de ter pressa e pagam gorjeta em dobro.', dura: 12 },
};
export const BONECOS = [
  { id: 'capivara', nome: 'Capi', bicho: 'Capivara', jeito: 'calma' },
  { id: 'onca', nome: 'Pintada', bicho: 'Onça-pintada', jeito: 'folego' },
  { id: 'tucano', nome: 'Bicão', bicho: 'Tucano', jeito: 'carisma' },
  { id: 'tamandua', nome: 'Bandeira', bicho: 'Tamanduá', jeito: 'maos' },
  { id: 'mico', nome: 'Dourado', bicho: 'Mico-leão', jeito: 'maos' },
  { id: 'lobo', nome: 'Guará', bicho: 'Lobo-guará', jeito: 'folego' },
  { id: 'boto', nome: 'Rosado', bicho: 'Boto', jeito: 'carisma' },
  { id: 'boitata', nome: 'Tatá', bicho: 'Boitatá', jeito: 'brasa' },
  { id: 'mula', nome: 'Labareda', bicho: 'Mula sem cabeça', jeito: 'brasa' },
  { id: 'dragao', nome: 'Pimenta', bicho: 'Dragãozinho', jeito: 'calma' },
];
// a cor vem do LUGAR, não do boneco: seis cores sempre distintas
export const CORES = ['#e8452c', '#1f8fe0', '#f5b51b', '#2fae5b', '#9a4fd6', '#ff7fb0'];

// ---------- ingredientes e preparos ----------
export const PREPAROS = { cru: 'cru', cortado: 'cortado', socado: 'socado', batido: 'batido', cozido: 'cozido', chapeado: 'na chapa', frito: 'frito', assado: 'assado', queimado: 'queimado' };
export const INGREDIENTES = {
  tomate: { nome: 'Tomate', cor: '#e03a2a' }, couve: { nome: 'Couve', cor: '#3f9a3a' }, queijo: { nome: 'Queijo coalho', cor: '#f6e2a0' },
  goma: { nome: 'Goma de tapioca', cor: '#f7f3ea' }, banana: { nome: 'Banana', cor: '#f7cf3c' }, acai: { nome: 'Açaí', cor: '#4a1f5c' },
  massa: { nome: 'Massa de pastel', cor: '#ecd3a0' }, carne: { nome: 'Carne', cor: '#b8433a' }, peixe: { nome: 'Peixe', cor: '#8fb7c9' },
  mandioca: { nome: 'Mandioca', cor: '#8a5a3a' }, coco: { nome: 'Coco', cor: '#6d4526' }, arroz: { nome: 'Arroz', cor: '#fbfaf3' },
  feijao: { nome: 'Feijão-preto', cor: '#2c2226' }, milho: { nome: 'Milho', cor: '#f9c22b' }, amendoim: { nome: 'Amendoim', cor: '#c98a4b' },
  polvilho: { nome: 'Polvilho', cor: '#f4efe2' }, chocolate: { nome: 'Chocolate', cor: '#5b321d' }, leite: { nome: 'Leite condensado', cor: '#f3e6c4' },
  abobora: { nome: 'Abóbora', cor: '#e8862a' }, castanha: { nome: 'Castanha', cor: '#7a4a2c' }, cupuacu: { nome: 'Cupuaçu', cor: '#f1e4bd' },
  pipoca: { nome: 'Milho de pipoca', cor: '#f2b632' }, maca: { nome: 'Maçã', cor: '#cf2c35' }, acucar: { nome: 'Açúcar', cor: '#ffffff' }, churro: { nome: 'Massa de churros', cor: '#e2b777' },
  pinhao: { nome: 'Pinhão', cor: '#8c4a24' }, fuba: { nome: 'Fubá', cor: '#f3c53f' }, farinha: { nome: 'Farinha', cor: '#f0e6d2' },
};
// o que cada estação de mão faz com cada ingrediente (cru -> preparo). Fora daqui a estação não aceita.
export const FAZ = {
  tabua: { p: 'cortado', i: ['tomate', 'couve', 'queijo', 'banana', 'carne', 'peixe', 'mandioca', 'abobora'] },
  pilao: { p: 'socado', i: ['amendoim', 'mandioca', 'castanha'] },
  liquidificador: { p: 'batido', i: ['acai', 'coco', 'cupuacu'], sozinho: true }, // trabalha sozinho depois de carregado
};
// vasilhas: onde esquentam, quanto cabe, o que aceitam ('ingrediente:preparo') e no que viram
export const VASILHAS = {
  panela: { nome: 'Panela', em: 'fogao', cabe: 3, vira: 'cozido', aceita: ['arroz:cru', 'feijao:cru', 'carne:cortado', 'peixe:cortado', 'tomate:cortado', 'coco:batido', 'milho:cru', 'leite:cru', 'chocolate:cru', 'abobora:cortado', 'pipoca:cru', 'maca:cru', 'acucar:cru', 'pinhao:cru', 'fuba:cru'] },
  frigideira: { nome: 'Frigideira', em: 'fogao', cabe: 1, vira: 'chapeado', aceita: ['goma:cru', 'carne:cortado'] },
  cesto: { nome: 'Cesto de fritura', em: 'fritadeira', cabe: 2, vira: 'frito', aceita: ['massa:cru', 'carne:cortado', 'queijo:cortado', 'peixe:cortado', 'mandioca:cortado', 'churro:cru'] },
  assadeira: { nome: 'Assadeira', em: 'forno', cabe: 2, vira: 'assado', aceita: ['polvilho:cru', 'queijo:cortado', 'farinha:cru', 'banana:cortado'] },
};

// ---------- pratos ----------
// c: componentes exatos no prato, em qualquer ordem. junto: componentes que precisam cozinhar na mesma vasilha.
export const PRATOS = {
  salada: { nome: 'Salada da feira', preco: 20, c: ['tomate:cortado', 'couve:cortado'] },
  tapioca: { nome: 'Tapioca de queijo', preco: 30, c: ['goma:chapeado', 'queijo:cortado'] },
  pastel_carne: { nome: 'Pastel de carne', preco: 35, c: ['massa:frito', 'carne:frito'], junto: [['massa', 'carne']] },
  pastel_queijo: { nome: 'Pastel de queijo', preco: 35, c: ['massa:frito', 'queijo:frito'], junto: [['massa', 'queijo']] },
  acai: { nome: 'Açaí na tigela', preco: 30, c: ['acai:batido', 'banana:cortado'] },
  acai_turbo: { nome: 'Açaí turbinado', preco: 40, c: ['acai:batido', 'banana:cortado', 'amendoim:socado'] },
  peixe_frito: { nome: 'Peixe com mandioca', preco: 40, c: ['peixe:frito', 'mandioca:frito'], junto: [['peixe', 'mandioca']] },
  moqueca: { nome: 'Moqueca com arroz', preco: 60, c: ['peixe:cozido', 'tomate:cozido', 'coco:cozido', 'arroz:cozido'], junto: [['peixe', 'tomate', 'coco'], ['arroz']] },
  milho: { nome: 'Milho cozido', preco: 20, c: ['milho:cozido'] },
  canjica: { nome: 'Canjica com paçoca', preco: 45, c: ['milho:cozido', 'leite:cozido', 'amendoim:socado'], junto: [['milho', 'leite']] },
  espetinho: { nome: 'Espetinho com farofa', preco: 40, c: ['carne:chapeado', 'mandioca:socado'] },
  pao_queijo: { nome: 'Pão de queijo', preco: 35, c: ['polvilho:assado', 'queijo:assado'], junto: [['polvilho', 'queijo']] },
  feijoada: { nome: 'Feijoada', preco: 65, c: ['feijao:cozido', 'carne:cozido', 'arroz:cozido', 'couve:cortado'], junto: [['feijao', 'carne'], ['arroz']] },
  brigadeiro: { nome: 'Brigadeiro', preco: 30, c: ['chocolate:cozido', 'leite:cozido'], junto: [['chocolate', 'leite']] },
  caldo_abobora: { nome: 'Caldo de abóbora', preco: 30, c: ['abobora:cozido', 'couve:cortado'] },
  beiju: { nome: 'Beiju de castanha', preco: 40, c: ['goma:chapeado', 'castanha:socado'] },
  cupuacu: { nome: 'Creme de cupuaçu', preco: 35, c: ['cupuacu:batido', 'castanha:socado'] },
  pipoca: { nome: 'Pipoca', preco: 20, c: ['pipoca:cozido'] },
  maca_amor: { nome: 'Maçã do amor', preco: 35, c: ['maca:cozido', 'acucar:cozido'], junto: [['maca', 'acucar']] },
  churros: { nome: 'Churros com doce de leite', preco: 45, c: ['churro:frito', 'leite:cozido'] },
  pinhao: { nome: 'Pinhão cozido', preco: 20, c: ['pinhao:cozido'] },
  polenta: { nome: 'Polenta com queijo', preco: 35, c: ['fuba:cozido', 'queijo:cortado'] },
  cuca: { nome: 'Cuca de banana', preco: 45, c: ['farinha:assado', 'banana:assado'], junto: [['farinha', 'banana']] },
};

// ---------- estações ----------
export const ESTACOES = {
  balcao: 'Balcão', caixa: 'Caixote', tabua: 'Tábua', pilao: 'Pilão', liquidificador: 'Liquidificador', fogao: 'Fogão', fritadeira: 'Fritadeira', forno: 'Forno',
  pratos: 'Pratos limpos', pia: 'Pia', devolve: 'Louça suja', entrega: 'Balcão de entrega', lixo: 'Lixeira', esteira: 'Esteira', lenheiro: 'Pilha de lenha',
};
export const TEMAS = {
  feira: { nome: 'Feira da Ladeira', texto: 'Barracas coloridas, manhã de sol e um bonde que não freia por ninguém.' },
  rio: { nome: 'Barco Gaiola', texto: 'A cozinha balança no rio e a água sobe quando quer.' },
  arraial: { nome: 'Arraial da Fogueira', texto: 'Noite de festa junina, bandeirinhas, ventania e fogo que se espalha.' },
  trem: { nome: 'Trem da Serra', texto: 'Vagões que se separam, curvas e túneis no escuro.' },
  carnaval: { nome: 'Carro Alegórico', texto: 'A cozinha gira no meio da avenida, e a avenida inteira está com fome.' },
  mata: { nome: 'Mata do Saci', texto: 'Noite de vaga-lumes. O redemoinho passa e leva o que ficou no balcão.' },
  circo: { nome: 'Circo da Lona', texto: 'Camas elásticas no picadeiro: aqui o cozinheiro também voa.' },
  serra: { nome: 'Festa do Frio', texto: 'Fogão a lenha, chão com geada e muita fome de inverno.' },
};
