// Lendalua, animação: ponto de entrada (contrato em ../CONTRATO.md).
//
//   renderer.outputEncoding = THREE.sRGBEncoding; sem tone mapping, ou um leve, para as faixas não lavarem.
//   const p = await criaPersonagem('curupira', arrayBufferDoGLB);  cena.add(p.obj);
//   p.toca('corre');  p.toca('pula', {dur: .7, antecipa: false});  p.toca('vitoria', {volta: true});
//   p.olha(ponto | null);  p.expressao('feliz' | null);  p.atualiza(dt)  // a cada quadro
//   p.ritmo(velocidadeEmMetrosPorSegundo)  // durante 'corre', a cada quadro
//   const fx = efeitos(cena);
//   p.aoEvento((nome, ponto) => { if (nome === 'passo') fx.poeira(ponto, {forca: .3}); if (nome === 'golpe') fx.impacto(ponto); });
//
// Os movimentos não deslocam o personagem: quem anda, sobe e gira `obj` é o jogo. A pose é contínua, refeita a cada quadro: chame p.atualiza(dt)
// uma vez por quadro de tela, com o dt real (1/144 a 1/30 dão o mesmo resultado). Velocidade em que o pé não patina: p.passada (m/s), ou chame p.ritmo(v).
// Se a física do jogo anda a passo fixo, interpole a posição de `obj` entre dois passos em telas acima de 60 Hz.
//
// Movimentos dos oito: parado corre pula cai tonto vitoria derrota provoca bate, e os dos minijogos: puxa (cipó) martela pesca sopra
// esconde empurra aponta. puxa, pesca e empurra repetem até outro toca; esconde e derrota seguram a pose final sozinhos (esconde_fica, derrota_fica).
// Eventos: passo salto pouso baque golpe puxao empurrao sopro aponta grito brilho toque tambor (cada um com o ponto no mundo onde acontece).
// Nos minijogos a arma do personagem some das mãos; p.arma(true) mostra sempre, p.arma(false) guarda sempre, p.arma(null) volta ao automático.
// const solta = p.segura(objeto3D, {mao: 'd'});  // punho na origem, cabo para +Y (martelo, vara, carretel). solta() devolve.
// Em 'pesca' a vara aparece sozinha na mão esquerda (menos na mula, ou se p.segura já pôs algo na mão); ponta em p.ponto('vara_ponta'). Em 'sopra' o ar sai desenhado da boca.
// Modelo leve: criaPersonagem('kappa_leve', buffer) usa as mesmas poses.
// p.expressao('piscadela') pisca um olho só. Depois de mudar pose ou modelo: bash teste/assa_piso.sh (altura do corpo sobre o chão) e node teste/prova.js 'estalo()' 'pes()' 'passoDt()' 'chao()'.
// Personagem novo: escreva poses/<id>.js, acrescente em ELENCO (ou registra(id, poses)) e um estilo de olho em olhos.js.
export { materialAnime, contorno, cor, CHAMAS } from './material.js';
export { criaPersonagem, registra, ELENCO } from './personagem.js';
export { efeitos } from './efeitos.js';
export { EXPR as EXPRESSOES, ESTILO as ESTILO_OLHOS } from './olhos.js';
