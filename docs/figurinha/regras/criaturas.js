import { REINOS1B } from './criaturas1b.js';
import { REINOS2 } from './criaturas2.js';
import { REINOS3 } from './criaturas3.js';
import { REINOS3B } from './criaturas3b.js';
import { REINOS4 } from './criaturas4.js';
// As primeiras 120 criaturas da primeira coleção: 24 por reino. As outras estão em criaturas1b.js. A segunda está em criaturas2.js. Tudo inventado para este jogo.
// linhas: cada linha evolui da esquerda para a direita (comum, incomum, rara). soltos: comuns sem evolução. lendas: uma de cada, sem evolução.
// cada criatura: 'Nome|frase|epíteto da mutante|frase da mutante'
const REINOS = {
  mata: {
    linhas: {
      'Besouro de musgo': ['Musgolim|Dorme embaixo de folha e acorda achando que virou folha.|Bolorento|O musgo cresceu para dentro.', 'Musgardo|Empurra tronco caído só para ver o que tem embaixo.|Casca Aberta|Tem outro bicho usando a casca dele.', 'Musgotauro|Quando ele abaixa os chifres, a clareira aumenta.|Mil Patas|Ele parou de contar as patas. Você devia contar.'],
      'Raposa de folha': ['Ramisco|Some no outono e jura que não foi ele.|Murcho|Caíram as folhas. Depois, o resto.', 'Ramagor|Cada passo dele deixa uma muda plantada.|Enxertado|Costuraram outra raposa na primeira.', 'Ramaltiro|A cauda é uma floresta inteira em miniatura.|Raiz Faminta|A floresta da cauda está com fome.'],
      'Lutador de cogumelo': ['Cogumirim|Pequeno, redondo e sempre pronto para a briga.|Esporado|Não respire perto dele.', 'Cogubruto|Treina dando soco em pedra. A pedra desistiu.|Inchado|Alguma coisa empurra o chapéu por baixo.', 'Cogumarreta|Campeão invicto do torneio que ele mesmo inventou.|Colônia|São trezentos. Eles votam em quem atacar.'],
      'Serpente de cipó': ['Cipolho|Finge que é galho. O galho finge que é ele.|Dois Nós|Ele se amarrou e gostou.', 'Ciposnaga|Abraça primeiro, pergunta depois.|Estrangulada|O abraço agora é nela mesma.', 'Cipodraco|Desce da copa em silêncio, coroado de flores.|Novelo|Ninguém achou a ponta. Todos acharam a boca.'],
      'Felino de espinho': ['Espinhau|Quer carinho. Ninguém tem coragem.|Do Avesso|Os espinhos viraram para dentro.', 'Espinarro|Arranha o tronco e o tronco agradece.|Costelas|Eram espinhos. Agora são costelas.', 'Espinocrata|Senhor do matagal. Todo caminho passa pela pata dele.|Coroa de Ossos|A coroa cresce um dedo a cada visita.'],
      'Pássaro semente': ['Sementico|Planta uma árvore toda vez que espirra.|Germinado|Brotou alguma coisa no olho esquerdo.', 'Sementário|Carrega nas asas o jardim de amanhã.|Colheita|Ele voltou para buscar o que plantou.'],
      'Sapo de orvalho': ['Orvalhapo|A primeira gota da manhã é sempre dele.|Pegajoso|O orvalho não era água.', 'Orvalhudo|Guarda um lago inteiro na barriga.|Transbordado|O lago subiu até os olhos.'],
    },
    soltos: ['Pedrusgo|Pedra com musgo, opinião e duas pernas curtas.|Rachado|A pedra era um ovo.', 'Florbulha|Fala sem parar. Flores também cansam.|Boca de Pétala|Ela parou de falar. Está mastigando.'],
    lendas: ['Raizarca|O primeiro trono da floresta levantou e saiu andando.|Oco|Bata no tronco. Alguém bate de volta.|Colosso da selva', 'Lamiflora|Desabrocha uma vez por século, sempre em guarda.|Carniça|O perfume mudou. As moscas perceberam antes.|Lâmina em flor', 'Selvagrom|O rugido dele faz a mata inteira mudar de lugar.|Sem Fim|O rugido continua, mas a boca está fechada.|Fera ancestral'],
  },
  rio: {
    linhas: {
      'Dragão de tempestade': ['Trovisco|Espirra faíscas e pede desculpa com um trovão.|Curto-circuito|Ele pisca. O corpo dele também.', 'Trovardo|Aprendeu a lutar com o próprio relâmpago.|Queimado|O raio entrou e não achou a saída.', 'Trovante|Primeiro vem o clarão. Depois, a manopla.|Aberto|A mão dele olha para você.'],
      'Ave de nuvem': ['Nuvico|Um algodão com bico e muita vontade de voar.|Encharcado|Chove dentro dele faz uma semana.', 'Nuvarém|Junta amigos e vira frente fria.|Sem Olhos|O vento levou a cara e deixou o canto.', 'Nuvorgal|As asas cobrem uma cidade e meia.|Olho do Furacão|O centro é calmo porque está olhando.'],
      'Lobo de estática': ['Chispito|Todo mundo que faz carinho leva choque e volta.|Arrepiado|O pelo aponta para onde você está.', 'Chispardo|Corre no fio de luz como quem passeia.|Fio Solto|Os nervos dele ficaram do lado de fora.', 'Chispavor|A matilha uiva e o bairro fica sem luz.|Três Uivos|Três uivos. Um focinho só.'],
      'Golem de granizo': ['Granizim|Caiu do céu, gostou do chão e ficou.|Trincado|Tem um dedo congelado no meio.', 'Granizardo|Mastiga gelo e cospe inverno.|Estilhaçado|Os cacos lembram a ordem errada.', 'Granizuron|Uma muralha branca que anda contra o vento.|Câmara Fria|Dá para ver gente parada lá dentro.'],
      'Enguia de raio': ['Enguilim|Acende sozinha quando fica contente.|Apagada|A luz acabou. Os dentes não.', 'Enguivolt|Dá nó em para-raios por diversão.|Descascada|Isolamento é para os fracos.', 'Enguitron|A usina inteira cabe na cauda dela.|Rede|Está em todas as tomadas da casa.'],
      'Ouriço para-raios': ['Ouriraio|Cada espinho é uma antena. Ele ouve rádio.|Estação Morta|A rádio que ele pega saiu do ar em 1958.', 'Ouriclar|Chama o raio pelo nome, e o raio vem.|Alfinetado|Os espinhos são de outra pessoa.'],
      'Espírito do vento': ['Brisote|Abre janela, fecha porta e ri baixinho.|Sussurro|Ele repete o que você disse ontem à noite.', 'Brisarca|Carrega folhas, pipas e um guarda-chuva perdido.|Sopro Final|É o último ar de alguém.'],
    },
    soltos: ['Pingotão|A maior gota de chuva que já teve orgulho disso.|Turvo|Tem algo nadando nele.', 'Ventuíra|Gira tão rápido que chega antes de sair.|Desparafusada|Parou de girar. A cabeça, não.'],
    lendas: ['Estrondar|Quando ele corre, o trovão chega atrasado.|Fendido|O crânio abriu e a segunda boca sorriu.|Titã do trovão', 'Vitralux|A luz passa por ele e aprende a ter cor.|Estilhaço|Cada caco guardou um olho aberto.|Guardião de vitral', 'Ciclomante|Rege as tempestades como quem rege uma orquestra.|Maestro Surdo|A música parou. Os músicos ainda se mexem.|Regente do ciclone'],
  },
  mar: {
    linhas: {
      'Peixe-lanterna': ['Lampeixe|Tem medo do escuro, então trouxe a própria luz.|Isca|A luz é bonita. Não olhe atrás dela.', 'Lampargo|Guia navio perdido e cobra em sardinha.|Farol Cego|Ilumina tudo. Não enxerga nada. Sente você.', 'Lampantera|Um clarão, um bote e o mar fecha de novo.|Boca de Lobo|A lanterna fica no fundo da garganta.'],
      'Caranguejo blindado': ['Pinçalim|Belisca primeiro para saber se é amigo.|Caveirinha|A casa nova dele tinha dono.', 'Pinçardo|A pinça direita tem nome. A esquerda tem ciúme.|Mão Trocada|A pinça tem cinco dedos agora.', 'Pinçolosso|Carrega um navio nas costas e chama de chapéu.|Naufrágio|A tripulação ainda bate no casco.'],
      'Cavaleiro de coral': ['Coralito|Escudeiro de um palmo com coragem de um metro.|Branqueado|A cor foi embora primeiro.', 'Coraldino|Jurou proteger o recife, polvo por polvo.|Incrustado|A armadura cresceu sobre os olhos.', 'Coralança|A lança dele cresce um galho a cada vitória.|Recife Vivo|Tem mil bocas pequenas. Todas rezam.'],
      'Água-viva': ['Gelumim|Transparente até nos sentimentos.|Turva|Dá para ver o que ela comeu.', 'Gelâmina|Dança devagar e corta depressa.|Nervos Soltos|É só o sistema nervoso. Ele veio sozinho.', 'Gelumbra|Um lustre vivo pendurado no meio do oceano.|Véu Fundo|Embaixo do véu tem um rosto. Não é dela.'],
      'Tubarão de batalha': ['Dentubinho|Sorri com todos os dentes, e são muitos.|Banguela|Os dentes caíram. Nasceram nas costas.', 'Dentubarco|Já foi confundido com submarino e gostou.|Rasgado|O sorriso deu a volta na cabeça.', 'Dentubaroz|O mar abre caminho antes de ele pedir.|Do Avesso|A boca virou do lado errado e continuou.'],
      'Bolha viva': ['Bolhudo|Estoura de rir. Literalmente.|Membrana|Tem um olho crescendo no meio da bolha.', 'Bolhastro|Leva um aquário inteiro para passear.|Aquário Morto|Os peixes boiam, mas acompanham você.'],
      'Molusco espião': ['Conchilo|Ouve segredos e guarda todos na concha.|Vazio|A concha está vazia. O barulho não é do mar.', 'Conchadur|Fecha a porta e nem o oceano entra.|Trancado|Ele quer sair. Não abra.'],
    },
    soltos: ['Salgote|Um punhado de sal com sede de aventura.|Ressecado|Ele bebe o que chega perto.', 'Estrelodo|Caiu do céu errado e adotou a lama.|Cinco Línguas|Cada ponta aprendeu a lamber.'],
    lendas: ['Abissauro|Uma cidade afundou, e ele levou a cidade nas costas.|Afogado|Metade dele morreu. A outra metade não foi avisada.|Leviatã do abismo', 'Nautilarca|Nenhuma onda passa sem mostrar o brasão.|Vazante|O elmo quebrou, e o cavaleiro nunca esteve ali.|Cavaleiro das marés', 'Maregorna|Puxa a lua para mais perto quando sente saudade.|Maré Vermelha|A água subiu porque tinha pressa de fugir.|Rainha das correntes'],
  },
  cerrado: {
    linhas: {
      'Lagarto de brasa': ['Brasilho|Dorme na fogueira e reclama do frio.|Cinza|Apagou faz tempo. Continua andando.', 'Brasardo|A cauda acende o churrasco e a briga.|Escaldado|A pele ficou para trás na última curva.', 'Brasaurion|O chão racha para ele passar mais confortável.|Garganta Acesa|O fogo tem um rosto e chama por você.'],
      'Javali de forja': ['Forjico|Nasceu com capacete e testa dura.|Prego Torto|Martelaram coisa demais nele.', 'Forjavali|Bate o casco na bigorna até sair música.|Fundido|Eram dois javalis. O molde era um.', 'Forjatroz|As presas foram temperadas em vulcão.|Sucata Viva|Ele se conserta com o que encontra. E com quem.'],
      'Ave de cinza': ['Cinzito|Uma fagulha com penas e zero paciência.|Fuligem|Deixa marcas de mão, mas não tem mão.', 'Cinzardal|Atravessa a fumaça e volta mais bonita.|Asa de Osso|As penas queimaram. Ela não notou.', 'Cinzavante|Cai em chamas e pousa em glória.|Que Não Renasce|Desta vez, o que voltou não era ela.'],
      'Golem de lava': ['Lavito|Quentinho por fora, quentíssimo por dentro.|Escorrido|Os olhos escorreram até o joelho.', 'Lavamuro|Quando esfria, vira parede. Quando irrita, vira rio.|Mão na Parede|A parede está empurrando de volta.', 'Lavacrata|Governa a cratera sentado no próprio trono derretido.|Trono Cheio|O trono é feito dos últimos reis.'],
      'Macaco de pólvora': ['Polvorim|Guarda bombinha no bolso e desculpa na ponta da língua.|Pavio|O pavio sai da boca. Está curto.', 'Polvoraco|Faz malabarismo com barris acesos.|Sem Mandíbula|Riu alto demais.', 'Polvorrei|Todo dia é festa, e toda festa acaba em estouro.|Riso Fixo|A coroa dele sorri mais que ele.'],
      'Espírito de vela': ['Velume|Ilumina o corredor e finge que não tem medo.|Derretida|A cera guardou a forma de um grito.', 'Velardente|Cem velas, um pedido só.|Velório|Ninguém acendeu essas velas.'],
      'Formiga de ferro': ['Ferrumiga|Carrega cem vezes o próprio peso e a sua marmita.|Ferrugem|Está comendo o próprio casco.', 'Ferrumante|Um exército de uma formiga só.|Rainha Dentro|A cabeça abre. A rainha espia.'],
    },
    soltos: ['Fagulho|Dura pouco, mas aparece.|Que Não Apaga|Você já soprou três vezes.', 'Carvoto|Sonha em ser diamante. Falta pressão.|Esmagado|A pressão veio.'],
    lendas: ['Fornalho|Cada martelada dele acende uma estrela no chão.|Derretido|A grade da fornalha aprendeu a morder.|Forjador da brasa', 'Escorsol|Carrega o meio-dia na ponta da cauda.|Apagado|O sol dele esfriou e abriu o olho.|Escorpião solar', 'Vulcanira|Dorme há mil anos, e a montanha respira com ela.|Erupção|A montanha parou de respirar. Ela não.|Senhora do vulcão'],
  },
  noite: {
    linhas: {
      'Cadete cósmico': ['Cometim|Caiu do céu de cabeça. Levantou querendo briga.|Cratera|Alguma coisa veio junto na pedra.', 'Cometardo|Dá a volta na lua antes do café.|Órbita|A cabeça gira em volta do corpo.', 'Cometauro|Quando ele chega, os dinossauros ficam nervosos.|Impacto|Ele caiu faz séculos e ainda está caindo.'],
      'Morcego lunar': ['Luneco|Dorme de cabeça para baixo e sonha de cabeça para cima.|Sem Pele|As asas ficaram penduradas no galho.', 'Lunardo|Recorta a lua cheia com a ponta das asas.|Eco|O grito volta antes de ele gritar.', 'Lunavor|A noite só começa quando ele abre a capa.|Capa Viva|A capa tem dedos por dentro.'],
      'Gato de sombra': ['Sombichano|É a sombra do gato. O gato saiu.|Sem Dono|Ele procura um corpo do seu tamanho.', 'Sombrelino|Passa por baixo da porta e senta no seu lugar.|Nove Vidas|Todas as nove estão olhando ao mesmo tempo.', 'Sombrátega|Venceu mil batalhas sem que ninguém o visse chegar.|Silhueta|Acenda a luz. Ele continua ali.'],
      'Boneco de relógio': ['Tiquetim|Atrasado desde que foi montado.|Corda Partida|A corda acabou ontem. Ele ainda anda.', 'Tiquetor|Conta os segundos em voz alta para irritar.|Hora Errada|Ele sabe a sua hora.', 'Tiquetempo|Parou o tempo uma vez para terminar um lanche.|Treze Badaladas|A décima terceira é o seu nome.'],
      'Armadura vazia': ['Oquito|Um elmo pequeno com um eco enorme.|Habitado|Agora tem alguém. Ele não cabe.', 'Oquelmo|Procura o cavaleiro que devia estar dentro dele.|Encaixe|Encontrou um. Não perguntou se servia.', 'Oquestre|Cavalga sem corpo e nunca perdeu um duelo.|Legião|A armadura é uma. As vozes são cem.'],
      'Comedor de estrelas': ['Estrelume|Mastiga poeira de estrela e soluça luz.|Indigesto|A estrela ainda está acesa na barriga.', 'Estrelívoro|Se falta uma estrela no céu, foi ele.|Barriga do Céu|Todas as que faltam piscam lá dentro.'],
      'Espírito do espelho': ['Espelhico|Imita você com um segundo de atraso.|Adiantado|Agora ele faz antes.', 'Espelhardo|Mostra o que você seria se fosse mais corajoso.|Outro Lado|Ele saiu. Adivinha quem ficou.'],
    },
    soltos: ['Cochilo|Boceja, e a cidade inteira boceja junto.|Insônia|Faz onze anos que não fecha os olhos. Nenhum deles.', 'Poeirim|Mora embaixo da cama e paga aluguel em meias.|Embaixo da Cama|Ele cresceu. A cama não.'],
    lendas: ['Eclipsar|Quando ele ergue a lua, o dia pede licença.|Vigília|A máscara caiu. Embaixo só tinha um olho.|Arcanjo do eclipse', 'Cronarca|Chega sempre ontem, com notícias de amanhã.|Parado|As cabeças dele chegam uma de cada vez.|Senhor do tempo', 'Nulivor|Onde ele pisa, sobra só o contorno das coisas.|Faminto|O vazio ganhou dentes e aprendeu a mastigar.|Fera do vazio'],
  },
};
const simples = t => t.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const abre = (t, lugar, rar, tipo, de) => { const [nome, frase, ep, mFrase, tp] = t.split('|'); return { id: simples(nome), rar, nome, frase, mNome: nome + ' ' + ep, mFrase, tipo: tp || tipo, de: de ? de.split('|')[0] : '', lugar }; };
// na ordem do álbum: cada linha de evolução junta, depois os soltos e as lendas
const lista = (R, col) => Object.entries(R).flatMap(([g, r]) => [...Object.entries(r.linhas).flatMap(([tipo, l]) => l.map((t, i) => abre(t, g, i, tipo, l[i - 1]))), ...r.soltos.map(t => abre(t, g, 0, 'Criatura curiosa')), ...r.lendas.map(t => abre(t, g, 3, ''))]).map((c, i, v) => ({ ...c, col, num: i + 1, total: v.length }));
const soma = (...v) => v.flat().map((c, i, t) => ({ ...c, num: i + 1, total: t.length })), C1 = soma(lista(REINOS, 1), lista(REINOS1B, 1)); // 001 a 120 e de 121 em diante
export const CRIATURAS = C1.slice(0, 120), CRIATURAS1B = C1.slice(120), CRIATURAS2 = lista(REINOS2, 2), CRIATURAS3 = soma(lista(REINOS3, 3), lista(REINOS3B, 3)), CRIATURAS4 = lista(REINOS4, 4);
