// As 24 fases (3 por parada) e o turno sem fim. Só dados: formato no CONTRATO.md, letras em regras/monta.js.
// Cada fase tem uma ideia só (comentário em cima do mapa). Metas: calibradas por fases/teste.html, para 1 cozinheiro.
const c = i => ({ e: 'caixa', i });
const CAIXAS = {
  t: c('tomate'), c: c('couve'), q: c('queijo'), o: c('goma'), b: c('banana'), a: c('acai'), m: c('massa'), n: c('carne'), p: c('peixe'),
  d: c('mandioca'), k: c('coco'), r: c('arroz'), j: c('feijao'), y: c('milho'), e: c('amendoim'), h: c('polvilho'), u: c('chocolate'), l: c('leite'),
};
// letras das três paradas novas, à parte para não mexer nas antigas
const NOVAS = {
  ...CAIXAS, G: c('abobora'), H: c('castanha'), C: c('cupuacu'), I: c('pipoca'), M: c('maca'), Z: c('acucar'), U: c('churro'), N: c('pinhao'), B: c('fuba'), Y: c('farinha'),
  L: { e: 'lenheiro' }, W: { e: 'fogao', com: 'panela', lenha: 1 }, V: { e: 'forno', com: 'assadeira', lenha: 1 }, i: { chao: 1, gelo: 1 },
};
const Q = Math.PI / 2;
const largo = (W, linhas) => linhas.map(l => l.padEnd(W, ' '));   // completa com vazio à direita
// plataforma que dá um quarto de volta de cada vez: para `para` segundos, gira em `gira`
const quartos = (x, z, para, gira, s = 1) => {
  const r = []; let t = 0;
  for (let k = 0; k < 4; k++) { r.push({ t, x, z, a: s * k * Q }); t += para; r.push({ t, x, z, a: s * k * Q }); t += gira; }
  r.push({ t, x, z, a: s * 4 * Q }); return { rota: r, ciclo: t };
};
const F = o => ({ tempo: 180, eventos: [], moveis: [], legenda: CAIXAS, metas: [40, 90, 150], pedidos: { max: 4, cada: 18, paciencia: 75 }, ...o });

export const FASES = [
  // ================= FEIRA =================
  // O balcão do meio: passar por cima é mais rápido do que dar a volta. Quem corta fica de um lado, quem entrega do outro.
  F({
    id: 'feira1', tema: 'feira', nome: 'Primeira barraca', dica: 'Passe a comida por cima do balcão do meio.', tempo: 150,
    pratos: ['salada', 'milho'],
    mapa: [
      '#=tt=y#=FF=EE#',
      '=.....=......P',
      'c.1.2.T.3.4..P',
      'c.....T......D',
      '=.....=......S',
      '=.5.......6..S',
      '=............=',
      '#=TT=X==K==X=#',
    ],
    metas: [140, 270, 375], pedidos: { max: 3, cada: 14, paciencia: 80 },
  }),
  // O bonde vai e volta entre as duas metades: dá para andar no trilho, pegar carona ou mandar comida no balcão dele.
  F({
    id: 'feira2', tema: 'feira', nome: 'Carona no bonde', dica: 'O bonde leva você e leva a comida. Só não fique na frente.',
    pratos: ['salada', 'tapioca'],
    mapa: [
      '#=oo=q####ff=EE==#',
      '=.....####.......P',
      't.1.2.####..3.4..P',
      't................D',
      'c................S',
      'c.5...####..6....S',
      '=.....####.......=',
      '#=TT=X####==TT=K=#',
    ],
    moveis: [{ id: 'bonde', atropela: true, mapa: ['=..=', '=..='], z: 3, x: 1, ciclo: 24, rota: [{ t: 0, x: 1, z: 3 }, { t: 8, x: 1, z: 3 }, { t: 12, x: 12, z: 3 }, { t: 20, x: 12, z: 3 }, { t: 24, x: 1, z: 3 }] }],
    metas: [110, 240, 390], pedidos: { max: 4, cada: 18, paciencia: 85 },
  }),
  // O bonde estaciona e parte a cozinha em duas. Enquanto isso só a esteira de cima liga os lados.
  F({
    id: 'feira3', tema: 'feira', nome: 'Ponto final', dica: 'Bonde parado, cozinha dividida: use a esteira.',
    pratos: ['pastel_carne', 'pastel_queijo'],
    mapa: [
      '#mm=>>>>>>=RR=EE#',
      'n......##.......P',
      'n.1.2.....3.4...P',
      '=...............D',
      'q...............=',
      'q.5.........6...S',
      '=...............S',
      '=...............X',
      '#=TTX==..=TTK=R=#',
    ],
    moveis: [{ id: 'bonde', atropela: true, mapa: ['##', '##', '##', '##', '##', '##', '##'], x: 7, z: 10, ciclo: 30, rota: [{ t: 0, x: 7, z: 10 }, { t: 14, x: 7, z: 10 }, { t: 17, x: 7, z: 2 }, { t: 24, x: 7, z: 2 }, { t: 27, x: 7, z: 10 }, { t: 30, x: 7, z: 10 }] }],
    metas: [120, 380, 510], pedidos: { max: 4, cada: 18, paciencia: 90 },
  }),

  // ================= RIO =================
  // O chão baixo do meio alaga; a passarela de cima fica sempre seca.
  F({
    id: 'rio1', tema: 'rio', nome: 'Maré mansa', dica: 'Quando a água subir, vá pela passarela de cima.',
    pratos: ['acai', 'acai_turbo'],
    mapa: [
      '#=aa=bb===QQ=Q=#',
      '=..............P',
      '=.1.2......3.4.P',
      'a....,,,,,.....E',
      'b....,,,,,.....E',
      '=.5..,,,,,..6..D',
      'e....,,,,,.....S',
      '#=TT=OO=X==TT=S#',
    ],
    eventos: [{ t: 'mare', cada: 30, dura: 10, aviso: 4 }],
    metas: [180, 450, 660], pedidos: { max: 4, cada: 15, paciencia: 80 },
  }),
  // Canal no meio: duas balsas desencontradas atravessam gente, e o arremesso atravessa comida.
  F({
    id: 'rio2', tema: 'rio', nome: 'Duas margens', dica: 'Arremesse a comida; as balsas levam a gente.',
    pratos: ['peixe_frito', 'salada'],
    mapa: [
      '#pdp=~~~~RRR==#',
      'p....~~~~.....X',
      't.1.2~~~~.3.4.P',
      't....~~~~.....E',
      'c....~~~~.....E',
      'c.5..~~~~.6...D',
      '=....~~~~.....S',
      '=....~~~~.....S',
      '#=X==~~~~TTTTK#',
    ],
    moveis: [
      { id: 'balsa', mapa: ['..', '..', '..'], x: 5, z: 1, ciclo: 9, rota: [{ t: 0, x: 5, z: 1 }, { t: 3, x: 5, z: 1 }, { t: 4.5, x: 7, z: 1 }, { t: 7.5, x: 7, z: 1 }, { t: 9, x: 5, z: 1 }] },
      { id: 'balsa2', mapa: ['..', '..', '..'], x: 7, z: 5, ciclo: 9, rota: [{ t: 0, x: 7, z: 5 }, { t: 3, x: 7, z: 5 }, { t: 4.5, x: 5, z: 5 }, { t: 7.5, x: 5, z: 5 }, { t: 9, x: 7, z: 5 }] },
    ],
    eventos: [{ t: 'balanco', cada: 12, forca: .5 }],
    metas: [75, 150, 270], pedidos: { max: 4, cada: 21, paciencia: 115 },
  }),
  // Três conveses altos com chão baixo entre eles: na cheia cada um cuida do seu e a comida vai pelo ar.
  F({
    id: 'rio3', tema: 'rio', nome: 'Noite de cheia', dica: 'Na cheia, atravessar é lento: cada um cuida de um convés e a comida vai pelo ar.', tempo: 210,
    pratos: ['moqueca', 'peixe_frito'],
    mapa: [
      '#pp=t==#FFFF#==E#',
      'k....,,....,,...E',
      'k.1.2,,.3..,,.4.P',
      'r....,,....,,...P',
      'd....,,=TT=,,...D',
      'd.5..,,....,,.6.S',
      '=....,,....,,...S',
      '=....,,....,,...X',
      '#=TT=K=#QQRR#===#',
    ],
    eventos: [{ t: 'mare', cada: 34, dura: 10, aviso: 5 }, { t: 'balanco', cada: 17, forca: .5 }],
    metas: [210, 465, 650], pedidos: { max: 4, cada: 25, paciencia: 125 },
  }),

  // ================= ARRAIAL =================
  // Os fogões ficam em fila na direção do vento: um que pega fogo acende o vizinho.
  F({
    id: 'arraial1', tema: 'arraial', nome: 'Vento na fogueira', dica: 'Tire a panela antes da ventania: o fogo pula de um fogão para o outro.',
    pratos: ['milho', 'espetinho'],
    mapa: [
      '#yy==nn==EE==P#',
      '=.............P',
      'd.1.2.....3.4.D',
      'd...=FFff=....S',
      '=...=K==K=....S',
      '=.............=',
      '=.5.........6.X',
      '#=TT==OO==TT==#',
    ],
    eventos: [{ t: 'vento', cada: 26, dura: 7, dx: 1, dz: 0 }],
    metas: [225, 390, 560], pedidos: { max: 4, cada: 15, paciencia: 80 },
  }),
  // Duas esteiras em sentidos opostos furam a parede: comida vai por uma, louça e troco voltam pela outra.
  F({
    id: 'arraial2', tema: 'arraial', nome: 'Correio elegante', dica: 'A esteira de cima leva, a de baixo traz.',
    pratos: ['canjica', 'milho'],
    mapa: [
      '#yy=ll==#==FF=EE#',
      '=.......#.......P',
      'e.1.2...#..3.4..F',
      'e....=>>>>>=....=',
      '=.......#.......D',
      'S....=<<<<<=....=',
      'S.......#.......O',
      '=.5...........6.=',
      'P...............=',
      '#=OO=K==O=====X=#',
    ],
    eventos: [{ t: 'vento', cada: 32, dura: 7, dx: -1, dz: 0 }],
    metas: [110, 280, 440], pedidos: { max: 4, cada: 18, paciencia: 95 },
  }),
  // As duas barracas de rodinha trocam de lugar: o forno e a tábua vão embora com o que estiver neles.
  F({
    id: 'arraial3', tema: 'arraial', nome: 'Troca de par', dica: 'As barracas trocam de lado e levam o que você deixou nelas.',
    pratos: ['pao_queijo', 'espetinho'],
    mapa: [
      '#hh=qq=n=d=ff=EE#',
      '=...............P',
      '=.1..2....3..4..P',
      'K...............=',
      '=...............=',
      '=...............=',
      'O...............D',
      'O.5...........6.S',
      '=...............S',
      '#==X=TT=====TT==#',
    ],
    moveis: [
      { id: 'fornos', mapa: ['=AA=', '===='], x: 2, z: 3, ciclo: 36, rota: [{ t: 0, x: 2, z: 3 }, { t: 13, x: 2, z: 3 }, { t: 18, x: 11, z: 3 }, { t: 31, x: 11, z: 3 }, { t: 36, x: 2, z: 3 }] },
      { id: 'tabuas', mapa: ['====', '=TT='], x: 11, z: 5, ciclo: 36, rota: [{ t: 0, x: 11, z: 5 }, { t: 13, x: 11, z: 5 }, { t: 18, x: 2, z: 5 }, { t: 31, x: 2, z: 5 }, { t: 36, x: 11, z: 5 }] },
    ],
    eventos: [{ t: 'vento', cada: 29, dura: 6, dx: 1, dz: 0 }],
    metas: [230, 400, 570], pedidos: { max: 4, cada: 18, paciencia: 95 },
  }),

  // ================= TREM =================
  // O vagão da direita desengata: comida ainda passa pelo ar, gente e prato só quando ele volta.
  F({
    id: 'trem1', tema: 'trem', nome: 'Engata, desengata', dica: 'Vagão solto: arremesse. Vagão junto: atravesse.',
    pratos: ['peixe_frito', 'salada'],
    mapa: largo(18, [
      '#pp=dd#',
      'T......',
      'T.1.2..',
      '=......',
      '=.3....',
      'T......',
      '=......',
      '#=tt=c#',
    ]),
    moveis: [{
      id: 'vagao', x: 7, z: 0, ciclo: 30, rota: [{ t: 0, x: 7, z: 0 }, { t: 16, x: 7, z: 0 }, { t: 18.5, x: 10, z: 0 }, { t: 27, x: 10, z: 0 }, { t: 30, x: 7, z: 0 }],
      mapa: ['#RRR=EE#', '.......P', '..4.5..P', '.......=', '.......D', '..6....S', '.......S', '#K=TT=X#'],
    }],
    metas: [150, 240, 350], pedidos: { max: 4, cada: 21, paciencia: 95 },
  }),
  // A janela de entrega está no trem do lado, que emparelha e vai embora: deixe pratos prontos esperando.
  F({
    id: 'trem2', tema: 'trem', nome: 'O trem do lado', dica: 'A entrega é no outro trem. Monte antes e espere ele emparelhar.',
    pratos: ['brigadeiro', 'tapioca'],
    mapa: largo(18, [
      '#uu=ll=FFff=oo=qq#',
      'P................T',
      'P.1.2.......3.4..T',
      '=....===X=K==....=',
      'S................D',
      'S.5...........6..=',
      '=................=',
      '',
      '',
    ]),
    moveis: [{
      id: 'vizinho', mapa: ['=EE==EE=', '########'], x: 18, z: 7, ciclo: 56,
      rota: [{ t: 0, x: 18, z: 7 }, { t: 6, x: 18, z: 7 }, { t: 10, x: 5, z: 7 }, { t: 24, x: 5, z: 7 }, { t: 28, x: -9, z: 7 }, { t: 34, x: -9, z: 7 }, { t: 38, x: 5, z: 7 }, { t: 52, x: 5, z: 7 }, { t: 56, x: 18, z: 7 }],
    }],
    eventos: [{ t: 'escuro', cada: 45, dura: 9 }],
    metas: [215, 370, 510], pedidos: { max: 4, cada: 17, paciencia: 105 },
  }),
  // Três vagões que se soltam um de cada vez, com túnel no meio da subida.
  F({
    id: 'trem3', tema: 'trem', nome: 'Subida da serra', dica: 'Primeiro solta o vagão da despensa, depois o da entrega.', tempo: 210,
    pratos: ['feijoada', 'salada'],
    mapa: largo(18, [
      '       FFFF',
      '       ....',
      '       .3..',
      '       ....',
      '       ....',
      '       ..4.',
      '       ....',
      '       ....',
      '       =TTK',
    ]),
    moveis: [
      { id: 'despensa', x: 2, z: 0, ciclo: 48, rota: [{ t: 0, x: 2, z: 0 }, { t: 12, x: 2, z: 0 }, { t: 14, x: 0, z: 0 }, { t: 22, x: 0, z: 0 }, { t: 24, x: 2, z: 0 }, { t: 48, x: 2, z: 0 }],
        mapa: ['#jj=#', 'r....', 'r.1..', 'n....', 'n.2..', '=....', 'c....', 'c....', '#tTT#'] },
      { id: 'salao', x: 11, z: 0, ciclo: 48, rota: [{ t: 0, x: 11, z: 0 }, { t: 34, x: 11, z: 0 }, { t: 36, x: 13, z: 0 }, { t: 45, x: 13, z: 0 }, { t: 48, x: 11, z: 0 }],
        mapa: ['#=EE#', '....P', '..5.P', '....=', '....D', '..6.S', '....S', '....=', '#X==#'] },
    ],
    eventos: [{ t: 'escuro', cada: 60, dura: 9 }],
    metas: [170, 365, 520], pedidos: { max: 4, cada: 25, paciencia: 125 },
  }),

  // ================= CARNAVAL =================
  // O fogo fica na plataforma do meio, que dá um quarto de volta: a panela que você deixou aparece na frente de outra pessoa.
  F({
    id: 'carnaval1', tema: 'carnaval', nome: 'Abre-alas', dica: 'O carro gira e leva as panelas. Olhe onde a sua foi parar.',
    pratos: ['tapioca', 'brigadeiro'],
    mapa: [
      '#oo=qq===uu=ll#',
      '=.............=',
      '=.1...2..3..4.=',
      'T.............T',
      'K.............X',
      'P.............P',
      '=.............=',
      '=.............=',
      '=.5.........6.=',
      '=.............=',
      '#EE==S=D=S=EE=#',
    ],
    moveis: [{ id: 'carro', mapa: [' fFf ', '=###=', '=###=', '=###=', ' FfF '], x: 5, z: 3, ...quartos(5, 3, 9, 3) }],
    metas: [235, 445, 620], pedidos: { max: 4, cada: 15, paciencia: 85 },
  }),
  // Porta giratória: a divisória fecha a passagem, abre, e gira com quem estiver em cima.
  F({
    id: 'carnaval2', tema: 'carnaval', nome: 'Porta-bandeira', dica: 'O balcão do meio gira: ora fecha, ora abre a passagem.',
    pratos: ['pastel_carne', 'pastel_queijo', 'pao_queijo'],
    mapa: [
      '#hh=qqm==RR=AA===#',
      'm.......=........=',
      'n.1.2...=...3.4..P',
      'n................P',
      '=................=',
      'T................E',
      'T................E',
      '=................=',
      '=.5.....=.....6..D',
      '=.......=........S',
      '#=TT=K====XTT=SS=#',
    ],
    moveis: [{ id: 'porta', mapa: [' .=. ', '..=..', '..=..', '..=..', ' .=. '], x: 6, z: 3, ...quartos(6, 3, 4, 2) }],
    metas: [120, 330, 470], pedidos: { max: 4, cada: 20, paciencia: 115 },
  }),
  // Tudo junto: fogões girando no meio, entrega desfilando na frente e um apagão de efeito.
  F({
    id: 'carnaval3', tema: 'carnaval', nome: 'Apoteose', dica: 'O fogo gira, a entrega desfila. É a última: capriche.', tempo: 240,
    pratos: ['feijoada', 'brigadeiro', 'salada'],
    mapa: largo(18, [
      '#jj=rr=cc=nn=uu=l#',
      't................l',
      '=.1..2......3..4.=',
      'T................T',
      'T................T',
      'P................P',
      'K................X',
      'D................D',
      'S.5...........6..S',
      '=................=',
      '',
    ]),
    moveis: [
      { id: 'carro', mapa: [' FFF ', '=###=', '=###=', '=###=', ' FFF '], x: 6.5, z: 3, ...quartos(6.5, 3, 11, 3) },
      { id: 'desfile', mapa: ['=EEE='], x: 1, z: 10, ciclo: 40, rota: [{ t: 0, x: 1, z: 10 }, { t: 12, x: 1, z: 10 }, { t: 20, x: 12, z: 10 }, { t: 32, x: 12, z: 10 }, { t: 40, x: 1, z: 10 }] },
    ],
    eventos: [{ t: 'escuro', cada: 70, dura: 6 }],
    metas: [225, 440, 700], pedidos: { max: 5, cada: 18, paciencia: 125 },
  }),

  // ================= MATA =================
  // O redemoinho varre a ilha do meio e larga tudo na ponta direita: o que fica na ilha muda de lugar.
  F({
    id: 'mata1', tema: 'mata', nome: 'Assobio na mata', dica: 'O redemoinho leva a comida do balcão do meio para a outra ponta.',
    pratos: ['cupuacu', 'caldo_abobora'], legenda: NOVAS,
    mapa: [
      '#=GG=cc==CC=HH#',
      '=.............P',
      '=.1.2.....3.4.P',
      '=.............D',
      'T...=======...S',
      'T.............E',
      '=.5.........6.E',
      '=.............=',
      '#OO=QQ==FF=K=X#',
    ],
    eventos: [{ t: 'redemoinho', id: 'saci', cada: 24, dura: 7, aviso: 4, rota: [[3, 2.5], [3.6, 4.5], [11.6, 4.5]] }],
    metas: [125, 305, 500], pedidos: { max: 4, cada: 16, paciencia: 85 },
  }),
  // A parede de raízes barra arremesso e a volta a pé é longa. O redemoinho passa por cima: deixar comida no cais é despachar frete.
  F({
    id: 'mata2', tema: 'mata', nome: 'Frete do vento', dica: 'Deixe a comida no balcão da raiz: o redemoinho entrega do outro lado.', tempo: 210,
    pratos: ['beiju', 'caldo_abobora'], legenda: NOVAS,
    mapa: [
      '#TT=OO=#ff=FFK#',
      '=......#......P',
      '=.1.2..#..3.4.P',
      '=...==.#.==...E',
      '=......#......E',
      'G......#......=',
      'G......#......D',
      'H......#......S',
      'o.5.........6.S',
      'o.............=',
      '#=cc==X=X=====#',
    ],
    eventos: [{ t: 'redemoinho', id: 'saci', cada: 12, dura: 4.5, aviso: 3.5, rota: [[3.4, 1.8], [4.4, 3.5], [10.4, 3.5]] }],
    metas: [105, 250, 450], pedidos: { max: 4, cada: 19, paciencia: 115 },
  }),
  // Duas casas na copa. A ponte de cipó desliza e muda a passagem de lugar; pelo vão do meio só o vento atravessa.
  F({
    id: 'mata3', tema: 'mata', nome: 'Ponte de cipó', dica: 'A ponte muda de lugar. Pelo vão, a comida vai de redemoinho ou de arremesso.', tempo: 210,
    pratos: ['cupuacu', 'beiju', 'caldo_abobora'], legenda: NOVAS,
    mapa: [
      '#oo=cc#   #ff=FF#',
      'G......   ......P',
      'G.1.2..   ..3.4.P',
      '=......   ......E',
      'H..==..   ..==..E',
      'H..==..   ..==..D',
      '=......   ......S',
      'C......   ......S',
      'C.5....   ....6.X',
      '#TT=OO#   #QQ=TK#',
    ],
    moveis: [{ id: 'ponte', mapa: ['...', '...'], x: 7, z: 1, ciclo: 30, rota: [{ t: 0, x: 7, z: 1 }, { t: 11, x: 7, z: 1 }, { t: 15, x: 7, z: 7 }, { t: 26, x: 7, z: 7 }, { t: 30, x: 7, z: 1 }] }],
    eventos: [{ t: 'redemoinho', id: 'saci', cada: 20, dura: 6, aviso: 4, rota: [[2.6, 3.4], [3.6, 5], [12.8, 5]] }],
    metas: [130, 260, 400], pedidos: { max: 4, cada: 20, paciencia: 110 },
  }),

  // ================= CIRCO =================
  // A arquibancada corta a cozinha e só abre lá na ponta. As camas pulam por cima, para baixo e para cima.
  F({
    id: 'circo1', tema: 'circo', nome: 'Respeitável público', dica: 'Suba na cama elástica: ela joga você por cima da arquibancada.',
    pratos: ['pipoca', 'maca_amor'], legenda: { ...NOVAS, x: { chao: 1, pula: [0, 4] }, y: { chao: 1, pula: [0, -3] } },
    mapa: [
      '#II==MM==ZZ==K#',
      '=.............=',
      '=1.x..2.3..x.4=',
      '=.............=',
      '############..#',
      '=....y...y....P',
      'D.5.........6.P',
      'S.............E',
      '#S=FF==X==FF=E#',
    ],
    metas: [165, 430, 640], pedidos: { max: 4, cada: 14, paciencia: 80 },
  }),
  // Lona fechada no meio: a ida fica perto dos caixotes e a volta no canto oposto. Quem fica na despensa lança a comida na cama e ela voa sozinha.
  F({
    id: 'circo2', tema: 'circo', nome: 'Ida sem volta', dica: 'Arremesse a comida na cama elástica: ela voa sozinha para o outro lado.',
    pratos: ['churros', 'pipoca'], legenda: { ...NOVAS, x: { chao: 1, pula: [5, 0] }, y: { chao: 1, pula: [-4, 0] } },
    mapa: [
      '#UU=ll=#=RR=FF=#',
      '=......#.......P',
      'I.1....#...3...P',
      'I....x.#.......=',
      'l......#...4...E',
      'l......#.......E',
      'U......#.......D',
      'U.2....#y......S',
      '=.5....#.....6.S',
      '#=K==X=#=X=K=FF#',
    ],
    metas: [220, 470, 640], pedidos: { max: 4, cada: 18, paciencia: 100 },
  }),
  // O carro do desfile estaciona no corredor e parte a cozinha; aí só se passa voando por cima dele.
  F({
    id: 'circo3', tema: 'circo', nome: 'Lá vem o desfile', dica: 'Carro parado no meio? Voe por cima dele.', tempo: 210,
    pratos: ['churros', 'maca_amor', 'pipoca'], legenda: { ...NOVAS, x: { chao: 1, pula: [6, 0] }, y: { chao: 1, pula: [-6, 0] } },
    mapa: [
      '#II=UU=##=FF=RR=#',
      '=...............P',
      'M.1.2......3.4..P',
      'M....x..........D',
      'Z...............S',
      'Z...............S',
      '=.........y.....E',
      'l.5...........6.E',
      '=...............=',
      '#=l=K==..==X=FF=#',
    ],
    moveis: [{ id: 'desfile', atropela: true, mapa: ['##', '##', '##', '##', '##', '##', '##', '##'], x: 7, z: 10, ciclo: 34, rota: [{ t: 0, x: 7, z: 10 }, { t: 13, x: 7, z: 10 }, { t: 16, x: 7, z: 1 }, { t: 28, x: 7, z: 1 }, { t: 31, x: 7, z: 10 }, { t: 34, x: 7, z: 10 }] }],
    metas: [290, 580, 760], pedidos: { max: 4, cada: 18, paciencia: 105 },
  }),

  // ================= SERRA =================
  // Só a lenha: três fogões que se apagam sozinhos e duas pilhas do lado oposto.
  F({
    id: 'serra1', tema: 'serra', nome: 'Fogo de chão', dica: 'Fogão a lenha apaga: leve uma tora antes que a panela esfrie.',
    pratos: ['pinhao', 'polenta'], legenda: NOVAS,
    mapa: [
      '#NN=BB==WWW==q#',
      '=.............q',
      '=.1.2.....3.4.=',
      'P.............=',
      'P...==KX==....T',
      '=.............T',
      'S.5.........6.E',
      'S.............E',
      '#D=LL======LL=#',
    ],
    metas: [215, 460, 640], pedidos: { max: 4, cada: 15, paciencia: 85 },
  }),
  // Lenha e caixotes de um lado, fornos do outro, e no meio um pátio que congela: um vira lenhador e arremessa por cima do gelo.
  F({
    id: 'serra2', tema: 'serra', nome: 'Pátio de gelo', dica: 'Com geada o pátio escorrega. Arremesse a lenha por cima dele.',
    pratos: ['cuca', 'pinhao'], legenda: NOVAS,
    mapa: [
      '#YY=bb==NN==WW=K#',
      '=......iii......P',
      'L.1.2..iii..3.4.P',
      'L......iii......V',
      '=......iii......V',
      'L......iii......=',
      'L......iii......E',
      'T.5....iii....6.E',
      'T......iii......=',
      '#=X=TT=====SDS==#',
    ],
    eventos: [{ t: 'geada', cada: 28, dura: 11, aviso: 4 }],
    metas: [225, 430, 570], pedidos: { max: 4, cada: 18, paciencia: 100 },
  }),
  // Duas esteiras furam a parede e terminam dentro do fogão e do forno: a mesma esteira leva lenha e comida. A passagem a pé congela.
  F({
    id: 'serra3', tema: 'serra', nome: 'Noite mais fria', dica: 'A esteira alimenta o fogo: ponha nela a lenha e a comida.', tempo: 240,
    pratos: ['cuca', 'polenta', 'pinhao'], legenda: NOVAS,
    mapa: [
      '#YY=bb=#=NN==BB=#',
      '=......#........P',
      'L.1.2..#...3.4..P',
      'L...>>>>>W......T',
      'L......#........T',
      'L...>>>>>V......q',
      '=......#........q',
      '=...iiiiiiii....E',
      '=.5.iiiiiiii..6.E',
      '=......#........D',
      '#=X=TT=#=WVK=SS=#',
    ],
    eventos: [{ t: 'geada', cada: 30, dura: 11, aviso: 4 }],
    metas: [290, 600, 790], pedidos: { max: 4, cada: 19, paciencia: 115 },
  }),

  // ================= SEM FIM =================
  // Cozinha completa e parada: quem aperta é o relógio.
  F({
    id: 'semfim', tema: 'feira', nome: 'Turno sem fim', dica: 'Aguente o quanto der.', semfim: true, tempo: 180,
    pratos: ['salada', 'milho', 'tapioca', 'pastel_queijo', 'acai', 'brigadeiro'],
    mapa: [
      '#tt=cc=yy=FFff=RR#',
      'o................=',
      'o.1..2......3..4.P',
      'q................P',
      'q...=TT====TT=...E',
      'm...=TT=KX=TT=...E',
      '=................D',
      'b.5...........6..S',
      'a................S',
      '#aa=QQ==uu=ll=XX=#',
    ],
    metas: [50, 400, 1300], pedidos: { max: 4, cada: 13, paciencia: 52 },
  }),
];
export const fase = id => FASES.find(f => f.id === id) || null;
