// Hora e tempo de cada cena. Mesma mata, outra luz. Cores em sRGB; vetores multiplicam a cor da peça.
// ceu: do alto para o horizonte (6 paradas) | escuro/claro: silhueta e beira da mata pintada | astro: lua ou sol
const base={ceu:['#0A2A40','#104558','#1F6C76','#4E9F98','#5FAEA2','#1E5F69'],escuro:'#134854',claro:'#7FC9B8',nuvem:['#174F5E','#3F8F92','#E2F7DF'],nevoa:'#1A5563',nevoaLua:'#6FBDB2',vapor:'#8FD6C4',estrelas:170,
 sombra:[.15,.25,.40],meio:[.42,.66,.74],luz:[1.12,1.28,1.10],aro:[.30,.62,.56],agua:['#062A35','#0E4E58','#2FB3A6','#CFFFF0'],astro:{cor:'#F6FFEC',mancha:'#BFE3D2',halo:['#DDF7E4','#BFEBDD','#9FDCD0'],tam:17,y:8.9},halo:['#CFEFE6','#A5DDD0','#5FB8B0','#1C5C68'],
 raio:'#A9EBD6',vaga:['#E0FFAC','#FFE48F'],folha:['#CD8255','#70A052','#ACAA50'],sol:[.86,1,.94],solF:1.25,ceuF:.6,hemi:['#8FD6D0','#0F4A52'],grau:{s:[0,.014,.024],l:[.018,.010,-.012]}};
const C=o=>({...base,...o});
export const CLIMAS={
 noite:base,
 // fim de tarde, violeta com o horizonte em brasa
 crepusculo:C({ceu:['#2A1F57','#5A2F78','#B4527F','#F08A68','#FFC07A','#6A4A78'],escuro:'#3A2B5E',claro:'#F39A7C',nuvem:['#5E3A7C','#C2607F','#FFD9A0'],nevoa:'#6A4478',nevoaLua:'#E89478',vapor:'#F2B49C',estrelas:60,
  sombra:[.26,.19,.46],meio:[.72,.52,.74],luz:[1.34,1.08,.86],aro:[.95,.48,.34],agua:['#241C4C','#4B3376','#E0808A','#FFE6C4'],astro:{cor:'#FFE9B8',mancha:'#FFC98A',halo:['#FFD9A0','#FFB078','#F07A6A'],tam:24,y:8.2,forca:.84},halo:['#FFE0A8','#FFB47C','#E0706E','#6A3A78'],
  raio:'#FFC79C',vaga:['#FFE9A0','#FFB46A'],sol:[1,.86,.74],solF:1.3,ceuF:.6,hemi:['#D9A0C8','#4B3376'],grau:{s:[.014,0,.026],l:[.020,.006,-.014]}}),
 // antes do sol: azul-lavanda com faixa rosa
 madrugada:C({ceu:['#1C2A66','#34498C','#6F7FBE','#C6A3CC','#F6C3C4','#5A6FA8'],escuro:'#2F4482',claro:'#C9B4DC',nuvem:['#4A5FA4','#9A9AD0','#FFD6D2'],nevoa:'#5668A6',nevoaLua:'#D8A9C6',vapor:'#D6C3E2',estrelas:110,
  sombra:[.20,.26,.52],meio:[.60,.68,.92],luz:[1.20,1.10,1.14],aro:[.72,.56,.78],agua:['#1B2B62','#34508F','#8FB4E0','#FFF0F4'],astro:{cor:'#FFF6EE',mancha:'#E3D2E6',halo:['#FFE9E6','#E6C6E0','#A9A6DA'],tam:12,y:11},halo:['#FFE3DE','#EDB9CC','#A79AD2','#4A5BA0'],
  raio:'#E8CDE6',vaga:['#FFF3C0','#FFD0E0'],sol:[1,.94,.96],solF:1.25,ceuF:.68,hemi:['#BFC4F0','#34508F'],grau:{s:[.008,.006,.026],l:[.014,.004,.002]}}),
 // manhã: sol atravessando folha
 manha:C({ceu:['#3FA7A0','#62BFA6','#9ED9A8','#DDF0AE','#FFF4C2','#8CC49A'],escuro:'#2E7F72',claro:'#E3F2A0',nuvem:['#6FC4AC','#BDE6B4','#FFFBE0'],nevoa:'#79BFA0',nevoaLua:'#EFF3B4',vapor:'#F3F7C8',estrelas:0,
  sombra:[.24,.44,.52],meio:[.74,.90,.80],luz:[1.42,1.36,.98],aro:[.75,.80,.42],agua:['#145E62','#2A9488','#8EE0B4','#FFFFE4'],astro:{cor:'#FFFDE4',mancha:'#FFF6C4',halo:['#FFFAD0','#FBF3A8','#D6E8A0'],tam:20,y:13},halo:['#FFFBD8','#F4F2AE','#B9DE9C','#5FB49C'],
  raio:'#FFF6C0',vaga:['#FFFBD0','#F6FFB0'],folha:['#E8B34A','#8CC45A','#D8D25C'],sol:[1,.98,.86],solF:1.45,ceuF:.72,hemi:['#DDF0C8','#2A9488'],grau:{s:[.004,.012,.010],l:[.016,.014,-.016]}}),
 // amanhecer dourado
 aurora:C({ceu:['#2D6A8C','#5B93A0','#B9B892','#F6CF86','#FFE29C','#A8905E'],escuro:'#4F6A5E',claro:'#FFD98C',nuvem:['#7C9490','#E6BE88','#FFF1C0'],nevoa:'#B09A6C',nevoaLua:'#FFD98C',vapor:'#FFE6B0',estrelas:0,
  sombra:[.26,.32,.46],meio:[.80,.76,.68],luz:[1.46,1.24,.88],aro:[1,.72,.34],agua:['#1F5660','#3C8784','#D8C882','#FFF6D2'],astro:{cor:'#FFF6D0',mancha:'#FFE6A0',halo:['#FFF0B8','#FFD888','#F5B468'],tam:22,y:5,forca:.80},halo:['#FFF0BC','#FFD88C','#D9B47C','#5F8E94'],
  raio:'#FFE2A0',vaga:['#FFF1B0','#FFDC88'],folha:['#E08A3A','#A8B44A','#E2C24E'],sol:[1,.92,.74],solF:1.45,ceuF:.62,hemi:['#E6D8B0','#3C7A78'],grau:{s:[.010,.006,.012],l:[.020,.010,-.018]}}),
 // brejo abafado, verde-oliva e ocre
 brejo:C({ceu:['#2E3B2C','#4F5B38','#7F8A4C','#B9B468','#D6C982','#6B7046'],escuro:'#36452F',claro:'#C9C67A',nuvem:['#55613C','#8F955A','#E9E0A0'],nevoa:'#6C7448',nevoaLua:'#C8BF78',vapor:'#D8D098',estrelas:0,
  sombra:[.24,.28,.30],meio:[.70,.74,.56],luz:[1.32,1.26,.82],aro:[.62,.62,.30],agua:['#20301F','#465530','#A3A652','#F6F2C0'],astro:{cor:'#FFF9D2',mancha:'#F0E6A6',halo:['#F6EDB4','#DAD28A','#AFAE64'],tam:13,y:10},halo:['#F3EAB0','#D6CD86','#A3A45C','#55613A'],
  raio:'#EDE6A8',vaga:['#E8FF8A','#FFE07A'],folha:['#C98A3E','#8A9A3E','#B8A848'],sol:[1,.97,.80],solF:1.35,ceuF:.62,hemi:['#CFCB92','#465530'],grau:{s:[.010,.010,.004],l:[.012,.010,-.012]}}),
 // névoa fria, quase sem cor, com luz lilás
 bruma:C({ceu:['#39405E','#56607E','#8088A4','#B0B4C8','#CBC9D8','#7F86A0'],escuro:'#525C7A',claro:'#D9D6E6',nuvem:['#6C7492','#9CA2BC','#F2EFF8'],nevoa:'#7C84A0',nevoaLua:'#C9C6DA',vapor:'#DAD8E8',estrelas:0,nevoaD:[11,40],
  sombra:[.22,.24,.40],meio:[.58,.62,.78],luz:[1.10,1.12,1.18],aro:[.62,.62,.80],agua:['#262F4C','#46527A','#97A2C8','#F6F4FF'],astro:{cor:'#FBFAFF',mancha:'#DAD8EA',halo:['#EDEBFA','#CFCDE2','#A9ACC8'],tam:16,y:10},halo:['#EFEDF8','#CCCADE','#9CA0BC','#5A627E'],
  raio:'#DCDAF0',vaga:['#D8E6FF','#E8D0FF'],folha:['#8C7A9E','#6E8AA0','#A09AB8'],sol:[.94,.95,1],solF:1.15,ceuF:.78,hemi:['#C6C8DC','#46527A'],grau:{s:[.006,.006,.018],l:[.004,.004,.008]}}),
 // poente vermelho
 brasa:C({ceu:['#3C1638','#7A2340','#C43F3C','#F47A3C','#FFB04E','#7A3038'],escuro:'#4C1F3C',claro:'#FF9A4A',nuvem:['#6E2442','#D2503E','#FFD084'],nevoa:'#7C3444',nevoaLua:'#F2894C',vapor:'#FFB07A',estrelas:20,
  sombra:[.28,.16,.36],meio:[.78,.50,.58],luz:[1.44,1.02,.76],aro:[1,.44,.22],agua:['#321534','#6A2A48','#F07C4C','#FFE2AE'],astro:{cor:'#FFE3A0',mancha:'#FFB868',halo:['#FFCF80','#FF9A50','#E8553E'],tam:26,y:6,forca:.86},halo:['#FFD28A','#FF9A54','#D84C40','#5E1F40'],
  raio:'#FFB884',vaga:['#FFD070','#FF8A4A'],folha:['#FF9A3E','#E2583A','#FFC45A'],sol:[1,.82,.68],solF:1.35,ceuF:.6,hemi:['#E0A090','#6A2A48'],grau:{s:[.018,0,.016],l:[.018,.004,-.012]}}),
 // dentro da raiz: escuro quente, luz de lamparina
 lamparina:C({ceu:['#170F1C','#2A1826','#4A2A2C','#7C4A34','#A86A3E','#3A2228'],escuro:'#2A1826',claro:'#C98448',nuvem:['#2C1A28','#5C3630','#D89A58'],nevoa:'#3E2428',nevoaLua:'#A8683C',vapor:'#D89A60',estrelas:0,
  sombra:[.24,.17,.30],meio:[.70,.50,.48],luz:[1.42,1.10,.74],aro:[.92,.56,.26],agua:['#1C1220','#3E2630','#C0803E','#FFE8B0'],astro:null,halo:['#D99A54','#8A5434','#4A2A2C','#2A1826'],
  raio:'#FFC880',vaga:['#FFE08A','#FFB04A'],folha:['#C98A3E','#A8623A','#D8B050'],sol:[1,.86,.66],solF:1.3,ceuF:.55,hemi:['#D9A878','#3E2630'],grau:{s:[.014,.004,.012],l:[.018,.008,-.014]}}),
 // noite lilás de folha brilhante
 lilas:C({ceu:['#1E1548','#3A2470','#6A3F9C','#A86CC0','#CE96D0','#4C3480'],escuro:'#33246A',claro:'#D9A2E2',nuvem:['#46307E','#8656B0','#F6D4F2'],nevoa:'#4C3888',nevoaLua:'#B886CC',vapor:'#D2AEE4',estrelas:220,
  sombra:[.22,.17,.46],meio:[.62,.54,.90],luz:[1.16,1.08,1.22],aro:[.70,.46,.88],agua:['#1C1748','#3A2F80','#8E7CE0','#F2E8FF'],astro:{cor:'#FBF0FF',mancha:'#DCC0EC',halo:['#EED8FA','#C8A2E4','#8E6CC4'],tam:15,y:10},halo:['#E9CDF6','#B98AD6','#7A50AE','#38246C'],
  raio:'#D9B8F0',vaga:['#D0FFE8','#FFD0F4'],folha:['#C86AA8','#7A7AD0','#B89AE0'],sol:[.95,.92,1],solF:1.2,ceuF:.66,hemi:['#C0A8EA','#3A2F80'],grau:{s:[.008,.002,.026],l:[.010,.002,.004]}}),
 // chuva mansa: azul de chumbo, verde molhado
 chuva:C({ceu:['#1F3440','#33525E','#547682','#86A4A6','#A6BEB6','#4C6C74'],escuro:'#2C4A54',claro:'#B2CCC0',nuvem:['#2E4853','#5E7F88','#D0E0D8'],nevoa:'#547880',nevoaLua:'#A2BEB8',vapor:'#C2D6CE',estrelas:0,nevoaD:[12,48],
  sombra:[.20,.30,.42],meio:[.58,.76,.78],luz:[1.12,1.24,1.12],aro:[.50,.68,.66],agua:['#12303C','#27545F','#74AFAC','#E6FAF2'],astro:null,halo:['#B8D0C6','#8AACAC','#56797F','#2F4E58'],
  raio:'#C8DED6',vaga:['#D4F6E0','#D4F6E0'],sol:[.92,1,.97],solF:1.1,ceuF:.78,hemi:['#B4CCCA','#27545F'],grau:{s:[.002,.010,.014],l:[.002,.008,.006]}}),
 // noite aberta de lua dourada enorme
 luaOuro:C({ceu:['#0A1238','#16265C','#2C4A86','#5E78A2','#B49A84','#2A3E70'],escuro:'#16285A',claro:'#8FA4C4',nuvem:['#1E3268','#4C669A','#FFE2AC'],nevoa:'#22386C',nevoaLua:'#B89A86',vapor:'#9FB0D0',estrelas:320,
  sombra:[.14,.19,.44],meio:[.44,.56,.84],luz:[1.22,1.14,.96],aro:[.86,.68,.42],agua:['#081538','#14306A','#3E7AB8','#FFF2CC'],astro:{cor:'#FFE9B0',mancha:'#EFC27C',halo:['#FFDE98','#E8B67A','#8C88A6'],tam:28,y:9},halo:['#FFE0A0','#D6AE84','#5E6C9C','#16265C'],
  raio:'#F2DCB0',vaga:['#FFEFA0','#FFD070'],sol:[1,.95,.84],solF:1.25,ceuF:.62,hemi:['#A6B4E0','#14306A'],grau:{s:[.002,.004,.028],l:[.018,.008,-.010]}}),
 // clareira funda da noite: índigo, para o musgo brilhar
 clareira:C({ceu:['#0B1030','#141F4C','#243A6C','#3F6C86','#5C9A96','#1C2F58'],escuro:'#142448',claro:'#6FB6AC',nuvem:['#182858','#36588A','#CDEFE4'],nevoa:'#1C3058',nevoaLua:'#5C9AA0',vapor:'#7FB6C0',estrelas:260,
  sombra:[.15,.17,.40],meio:[.46,.54,.80],luz:[1.02,1.12,1.18],aro:[.36,.56,.74],agua:['#080F30','#152C5C','#3A8CB0','#D8F4FF'],astro:{cor:'#EEF8FF',mancha:'#BCD2E6',halo:['#D6ECFA','#A4CADC','#6E9CC0'],tam:14,y:10},halo:['#CFE8F2','#8CB8CC','#4A7C9C','#182C58'],
  raio:'#A8CCEA',vaga:['#B8FFD8','#FFF0A0'],sol:[.90,.96,1],solF:1.15,ceuF:.62,hemi:['#98B4E0','#152C5C'],grau:{s:[0,.004,.030],l:[.006,.008,0]}}),
};
// luz mais aberta em todas as cenas
for(const K of Object.values(CLIMAS)){K.sombra=K.sombra.map(v=>v*1.30);K.meio=K.meio.map(v=>v*1.22);K.luz=K.luz.map(v=>v*1.16);K.solF*=1.06;K.ceuF*=1.16}
