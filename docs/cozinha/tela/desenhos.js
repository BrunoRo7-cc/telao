// Todo o desenho da interface, em SVG feito à mão. Nada de rede: serve também de reserva enquanto os ícones fotografados não chegam.
import { INGREDIENTES } from '../regras/dados.js';
export const T = '#1c1250'; // tinta de contorno (anil quase preto)
const S = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (d, cx = '', vb = '0 0 64 64') => `<svg class="ds ${cx}" viewBox="${vb}" aria-hidden="true" focusable="false">${d}</svg>`;
const g = (t, d) => `<g transform="${t}">${d}</g>`;
const p = (d, f, x = S) => `<path d="${d}" fill="${f}" ${x}/>`;
const c = (x, y, r, f, k = S) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${k}/>`;
const e = (x, y, a, b, f, k = S) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${k}/>`;
const r = (x, y, w, h, q, f, k = S) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${k}/>`;
const L = (d, cor = T, w = 3) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const N = ''; // sem contorno

// ---------- ferramentas e sinais ----------
const F = {
  faca: p('M8 38 C22 34 40 22 54 8 C58 22 50 36 34 44 Z', '#eef4fb') + L('M18 38 C30 33 42 25 51 15', '#fff', 3) + p('M8 38 L34 44 L28 52 C22 58 14 58 9 54 C4 50 4 42 8 38Z', '#d92b1c') + c(15, 47, 2, '#ffcf24', N) + c(23, 49, 2, '#ffcf24', N),
  pilao: p('M36 4 C42 2 47 6 45 12 L36 34 L26 31 Z', '#d99a4e') + p('M10 26 H54 C54 38 48 43 41 46 L46 58 H18 L23 46 C16 43 10 38 10 26Z', '#a8622c') + L('M17 32 C20 38 24 40 28 42', '#e2a566', 3),
  liquidificador: p('M16 8 H46 L42 40 H20 Z', '#cfefff') + p('M18 22 C26 17 35 27 44 21 L42 40 H20Z', '#8a3fae') + r(14, 4, 34, 7, 3, '#d92b1c') + p('M18 40 H44 L49 59 H13Z', '#ffcf24') + c(31, 50, 4, '#d92b1c'),
  panela: L('M22 6 C18 11 26 13 22 18 M34 4 C30 10 38 12 34 18', T, 4) + p('M10 30 H54 V46 C54 54 48 58 42 58 H22 C16 58 10 54 10 46Z', '#e8452c') + L('M17 38 V46', '#ff9b7c', 4) + r(6, 23, 52, 9, 4, '#ffcf24') + L('M4 38 H9 M55 38 H60', T, 6),
  frigideira: r(38, 34, 25, 9, 4, '#a8622c') + e(24, 36, 21, 18, '#4c4a72') + e(24, 33, 16, 12, '#2f2b57', N) + L('M14 28 C17 24 22 23 26 23', '#9e9bd0', 3),
  cesto: L('M40 22 L58 8', T, 6) + p('M8 22 H48 L43 54 H13Z', '#ffcf24') + L('M20 24 L22 52 M30 24 V52 M40 24 L36 52 M10 33 H46 M12 43 H44', T, 2.4) + r(5, 18, 46, 8, 4, '#eef4fb'),
  assadeira: r(6, 14, 52, 42, 7, '#2a57c4') + r(13, 27, 38, 22, 4, '#ff9a2b') + L('M20 44 C18 37 25 37 24 31 C31 35 29 39 28 44 M36 44 C34 37 41 37 40 31 C47 35 45 39 44 44', '#d92b1c', 3.4) + c(17, 21, 2.6, '#ffcf24', N) + c(26, 21, 2.6, '#ffcf24', N) + L('M36 21 H49', '#fff', 3),
  pia: p('M12 26 C12 14 22 8 32 12 L32 22 C26 18 22 20 22 28 V30 H12Z', '#cfd9ea') + r(28, 9, 26, 14, 5, '#eef4fb') + r(38, 3, 8, 8, 3, '#d92b1c') + p('M17 36 C24 45 26 49 26 52 A9 9 0 0 1 8 52 C8 49 10 45 17 36Z', '#35a7f2') + c(40, 44, 7, '#e3f5ff') + c(51, 54, 5, '#e3f5ff'),
  extintor: p('M24 16 H42 V54 C42 58 39 60 36 60 H30 C27 60 24 58 24 54Z', '#e8452c') + r(27, 8, 12, 9, 3, '#4c4a72') + L('M39 9 H50 M26 12 C12 12 11 24 12 36', T, 4) + p('M7 34 H17 L19 45 H5Z', '#4c4a72') + r(24, 28, 18, 12, 0, '#fff'),
  mao: p('M18 34 V16 C18 11 25 11 25 16 V11 C25 6 32 6 32 11 V10 C32 5 39 5 39 10 V14 C39 10 46 10 46 15 V38 C46 50 40 58 30 58 C22 58 18 54 14 47 L7 36 C5 31 11 28 14 32Z', '#ffd9a8') + L('M25 16 V30 M32 12 V30 M39 14 V30', T, 2.6),
  largar: L('M32 4 V26', T, 9) + L('M32 4 V26', '#ffcf24', 4) + p('M18 24 H46 L32 40Z', '#ffcf24') + p('M6 42 H58 V52 H6Z', '#a8622c') + L('M12 52 V60 M52 52 V60', T, 5),
  prato: e(32, 34, 27, 20, '#fff') + e(32, 33, 17, 11, '#dcecff'),
  sujo: e(32, 34, 27, 20, '#efe6d2') + e(32, 33, 17, 11, '#dccaa4') + p('M24 31 C27 26 33 28 32 32 C31 36 24 36 24 31Z', '#a8622c', N) + c(39, 35, 3, '#7a4a20', N),
  entrega: p('M10 46 A22 22 0 0 1 54 46Z', '#ffcf24') + r(5, 46, 54, 9, 4, '#d92b1c') + c(32, 20, 5, '#d92b1c') + L('M18 41 C19 35 23 31 28 29', '#fff', 3.5),
  lixo: p('M14 22 H50 L46 58 H18Z', '#2f9e6b') + r(9, 13, 46, 9, 4, '#5dd39b') + L('M26 12 C26 5 38 5 38 12 M26 30 L27 50 M38 30 L37 50', T, 3.4),
  corre: p('M36 3 L12 36 H28 L22 61 L52 25 H35Z', '#ffcf24'),
  sinal: p('M6 26 H20 L46 9 V53 L20 38 H6Z', '#ffcf24') + p('M12 38 H22 L26 56 H16Z', '#d92b1c') + L('M53 22 C57 28 57 34 53 40', T, 4),
  arremessa: c(48, 16, 10, '#e8452c') + L('M6 56 C10 38 20 26 34 20', T, 9) + L('M6 56 C10 38 20 26 34 20', '#ffcf24', 4) + L('M22 58 C24 48 30 40 38 34', T, 5),
  jeito: p('M32 4 C36 20 44 28 60 32 C44 36 36 44 32 60 C28 44 20 36 4 32 C20 28 28 20 32 4Z', '#ffcf24') + c(32, 32, 6, '#d92b1c'),
  chama: p('M33 3 C36 16 52 22 52 40 C52 53 43 61 32 61 C20 61 12 52 12 41 C12 32 18 27 20 19 C25 23 27 26 27 30 C32 24 35 15 33 3Z', '#ff7a1c') + p('M33 32 C36 39 42 41 42 48 C42 54 38 58 32 58 C26 58 22 54 22 48 C22 43 26 41 27 37 C30 39 31 40 31 42 C33 39 34 36 33 32Z', '#ffe14d', N),
  relogio: c(32, 34, 25, '#fff') + L('M32 18 V35 L43 41', T, 5) + r(26, 2, 12, 7, 2, '#d92b1c'),
  certo: L('M10 34 L26 50 L55 14', T, 15) + L('M10 34 L26 50 L55 14', '#5fd35a', 8),
  perigo: p('M32 5 L61 56 H3Z', '#ffcf24') + L('M32 23 V38', T, 7) + c(32, 48, 4, T, N),
  fechar: L('M14 14 L50 50 M50 14 L14 50', T, 16) + L('M14 14 L50 50 M50 14 L14 50', '#fff', 8),
  ajuda: L('M20 22 C20 6 46 8 44 24 C43 33 32 33 32 43', T, 15) + c(32, 56, 7.5, T, N) + L('M20 22 C20 6 46 8 44 24 C43 33 32 33 32 43', '#fff', 7) + c(32, 56, 4, '#fff', N),
  ajustes: L('M8 16 H56 M8 32 H56 M8 48 H56', T, 11) + L('M8 16 H56 M8 32 H56 M8 48 H56', '#fff', 5) + c(22, 16, 7, '#ffcf24') + c(43, 32, 7, '#d92b1c') + c(17, 48, 7, '#5fd35a'),
  pausa: r(12, 9, 15, 46, 4, '#fff') + r(37, 9, 15, 46, 4, '#fff'),
  sair: p('M8 6 H36 V58 H8Z', '#a8622c') + c(29, 33, 3, '#ffcf24', N) + p('M40 25 H48 V16 L62 32 L48 48 V39 H40Z', '#fff'),
  gente: c(32, 19, 12, '#ffd9a8') + p('M8 60 C8 42 18 35 32 35 C46 35 56 42 56 60Z', '#ffcf24'),
  ajudante: L('M32 14 V6', T, 4) + c(32, 6, 4, '#d92b1c') + r(12, 14, 40, 32, 11, '#a9dcef') + c(24, 29, 4.5, T, N) + c(40, 29, 4.5, T, N) + L('M26 38 H38', T, 3.4) + r(20, 48, 24, 13, 4, '#ffcf24'),
  mare: p('M3 34 C10 22 18 22 24 32 C30 42 36 42 42 32 C48 22 55 23 61 33 V60 H3Z', '#35a7f2') + L('M8 46 C14 40 19 40 24 46 C29 52 35 52 40 46 C45 40 51 40 56 46', '#fff', 4),
  vento: L('M4 24 H40 C52 24 52 8 40 8 C34 8 32 13 33 17 M4 36 H52 C64 36 62 54 50 53 C45 52 44 48 45 45 M4 48 H30', T, 10) + L('M4 24 H40 C52 24 52 8 40 8 C34 8 32 13 33 17 M4 36 H52 C64 36 62 54 50 53 C45 52 44 48 45 45 M4 48 H30', '#cfefff', 4.5),
  escuro: p('M42 5 C22 6 9 20 9 36 C9 50 20 60 34 60 C44 60 52 55 57 47 C40 50 28 40 28 26 C28 17 34 9 42 5Z', '#ffe14d'),
  balanco: p('M5 36 H59 C56 50 48 57 40 57 H22 C14 57 8 50 5 36Z', '#d92b1c') + p('M30 4 V32 H12Z', '#fff') + p('M36 10 V32 H52Z', '#ffcf24'),
  movel: p('M6 22 H40 V10 L61 32 L40 54 V42 H6Z', '#ffcf24'),
  virar: r(20, 6, 24, 42, 5, '#fff') + L('M8 40 C10 54 24 60 38 58 M31 51 L39 58 L31 64', T, 4),
  redemoinho: L('M8 14 C22 6 48 6 57 14 C50 24 18 22 14 28 C22 36 48 32 48 40 C42 48 26 44 26 50 C28 55 34 55 36 60', T, 12) + L('M8 14 C22 6 48 6 57 14 C50 24 18 22 14 28 C22 36 48 32 48 40 C42 48 26 44 26 50 C28 55 34 55 36 60', '#e6d2ff', 5.5) + p('M50 28 C54 24 60 26 60 32 C55 34 51 33 50 28Z', '#5aad3c') + p('M4 36 C8 32 14 35 13 41 C8 42 4 41 4 36Z', '#e8452c'),
  geada: L('M32 4 V60 M8 18 L56 46 M56 18 L8 46 M24 8 L32 15 L40 8 M24 56 L32 49 L40 56 M7 28 L16 23 L15 13 M57 36 L48 41 L49 51 M57 28 L48 23 L49 13 M7 36 L16 41 L15 51', T, 9) + L('M32 4 V60 M8 18 L56 46 M56 18 L8 46 M24 8 L32 15 L40 8 M24 56 L32 49 L40 56 M7 28 L16 23 L15 13 M57 36 L48 41 L49 51 M57 28 L48 23 L49 13 M7 36 L16 41 L15 51', '#d8f3ff', 4),
  lenha: g('rotate(-14 32 40)', p('M10 32 H50 V50 H10Z', '#a8622c') + e(50, 41, 6, 9, '#ffd9a8') + e(50, 41, 2.4, 4, '#c98a4b', N) + L('M14 38 H36 M20 44 H40', '#6d3a18', 2.6)) + g('rotate(16 32 24)', p('M12 12 H50 V28 H12Z', '#c07a3a') + e(12, 20, 6, 8, '#ffd9a8') + e(12, 20, 2.4, 3.6, '#c98a4b', N) + L('M24 17 H44 M28 23 H40', '#6d3a18', 2.6)),
  semlenha: e(32, 50, 26, 9, '#8b8799') + p('M14 40 H50 V52 H14Z', '#5a4a55') + e(50, 46, 5, 6, '#8b8799') + L('M24 32 C18 26 30 22 24 14 M38 32 C32 26 44 22 38 14', T, 8) + L('M24 32 C18 26 30 22 24 14 M38 32 C32 26 44 22 38 14', '#fff', 3.4),
  cama: L('M14 44 V58 M50 44 V58 M32 50 V62', T, 6) + e(32, 42, 28, 12, '#e8452c') + e(32, 41, 19, 7, '#1f3fae') + p('M32 2 L46 18 H38 V34 H26 V18 H18Z', '#ffcf24'),
  mapa: p('M4 14 L22 6 L42 14 L60 6 V50 L42 58 L22 50 L4 58Z', '#ffe489') + L('M22 6 V50 M42 14 V58', T, 2.6) + L('M12 44 C18 30 28 44 33 32 C37 22 46 30 50 20', '#d92b1c', 4) + c(51, 19, 5, '#d92b1c'),
  antes: L('M42 10 L20 32 L42 54', T, 17) + L('M42 10 L20 32 L42 54', '#fff', 8), depois: L('M22 10 L44 32 L22 54', T, 17) + L('M22 10 L44 32 L22 54', '#fff', 8),
  caminhao: r(3, 18, 36, 26, 3, '#ffcf24') + L('M9 26 H33 M9 34 H33', '#d92b1c', 4) + p('M39 24 H51 L60 35 V46 H39Z', '#e8452c') + p('M44 28 H50 L55 35 H44Z', '#cfefff') + c(14, 48, 7, '#4c4a72') + c(49, 48, 7, '#4c4a72') + c(14, 48, 2, '#fff', N) + c(49, 48, 2, '#fff', N),
  musica: L('M24 48 V12 L52 6 V42', T, 6) + e(17, 49, 9, 7, '#ffcf24') + e(45, 43, 9, 7, '#d92b1c'),
  som: p('M6 24 H18 L34 10 V54 L18 40 H6Z', '#ffcf24') + L('M43 22 C48 28 48 36 43 42 M51 15 C60 26 60 38 51 49', T, 5),
};
F.lava = F.pia; F.fogo = F.chama; F.ajuda_ = F.sinal; F.tabua = F.faca; F.fogao = F.panela; F.fritadeira = F.cesto; F.forno = F.assadeira; F.pratos = F.prato; F.devolve = F.sujo; F.balcao = F.largar; F.esteira = F.movel; F.caixa = F.mao; F.lenheiro = F.lenha; F.pula = F.cama;
const DE_PREPARO = { cortado: 'faca', socado: 'pilao', batido: 'liquidificador', cozido: 'panela', chapeado: 'frigideira', frito: 'cesto', assado: 'assadeira', queimado: 'chama' };
export const sinal = (id, cx) => svg(F[id] || F.jeito, cx);
export const temSinal = id => !!F[id];
export const ferramenta = prep => svg(F[DE_PREPARO[prep]] || F.mao, 'fer');

// estrela facetada, pintada como em lameira de caminhão
export const estrela = (cheia = true) => {
  let a = ''; const P = i => { const q = i % 2 ? 12.5 : 29, t = -Math.PI / 2 + i * Math.PI / 5; return [(32 + q * Math.cos(t)).toFixed(1), (33 + q * Math.sin(t)).toFixed(1)]; };
  const pts = Array.from({ length: 10 }, (_, i) => P(i)); a = p('M' + pts.map(q => q.join(' ')).join('L') + 'Z', cheia ? '#ffcf24' : '#33409a', `stroke="${T}" stroke-width="5" stroke-linejoin="round"`);
  for (let i = 0; i < 10; i += 2) a += `<path d="M32 33L${pts[i].join(' ')}L${pts[i + 1].join(' ')}Z" fill="${cheia ? '#f0921a' : '#25307f'}"/>`;
  return svg(a, 'est ' + (cheia ? 'cheia' : 'vaga'));
};

// ---------- ingredientes ----------
const I0 = { milho: p('M32 4 C46 10 46 42 32 54 C18 42 18 10 32 4Z', '#f9a21b') + p('M10 26 C12 44 20 58 32 60 C28 48 24 36 10 26Z M54 26 C52 44 44 58 32 60 C36 48 40 36 54 26Z', '#3f9a3a') };
const I = {
  tomate: c(32, 36, 23, '#e03a2a') + p('M32 18 L20 12 L29 12 L32 4 L36 12 L46 12 Z', '#2f9a3a') + L('M17 32 C18 26 22 23 25 22', '#ff9b85', 4),
  couve: p('M32 60 C30 50 12 52 8 38 C4 26 14 20 16 14 C22 4 42 4 48 14 C52 20 60 26 56 38 C52 52 34 50 32 60Z', '#3f9a3a') + L('M32 58 V18 M32 44 L18 34 M32 44 L46 34 M32 30 L23 22 M32 30 L41 22', '#c5ec9b', 3.4),
  queijo: p('M6 26 L40 10 L58 24 V46 L22 56 L6 44Z', '#f6e2a0') + L('M6 26 L22 36 V56 M22 36 L58 24', T, 3) + c(40, 40, 3.5, '#dcb857', N) + c(49, 34, 2.5, '#dcb857', N),
  goma: p('M14 22 C6 30 6 58 16 59 H48 C58 58 58 30 50 22 L44 16 H20Z', '#fdfbf4') + p('M18 6 L32 11 L46 6 L43 18 H21Z', '#fff') + L('M20 18 H44', '#e8452c', 5) + L('M22 38 C27 33 32 43 42 37', '#c9bda0', 3.4),
  banana: p('M12 8 C10 36 26 54 56 52 C60 50 60 45 56 44 C38 42 26 30 22 8 C20 4 13 4 12 8Z', '#f7cf3c') + L('M17 18 C20 34 32 46 48 48', '#d79a1c', 3) + p('M12 8 C13 4 20 4 22 8 L21 12 H12Z', '#6d4526'),
  acai: [[20, 26], [40, 22], [30, 40], [48, 40], [16, 46], [36, 54]].map(([x, y]) => c(x, y, 10, '#5b2478') + L(`M${x - 5} ${y - 2} q1 -4 4 -5`, '#c592e0', 2.6)).join('') + L('M32 16 C32 8 38 4 46 4', '#2f9a3a', 4),
  massa: r(6, 18, 52, 32, 7, '#ecd3a0') + L('M12 26 H52 M12 34 H52 M12 42 H52', '#c99f5a', 2.6) + p('M40 12 H54 V56 H40Z', '#ffe9bd'),
  carne: p('M8 34 C6 18 24 8 42 12 C58 16 62 32 52 44 C42 56 10 56 8 34Z', '#c9473c') + L('M16 40 C24 48 40 46 48 36', '#ffd4c4', 5) + L('M20 26 C26 20 34 19 40 22 M27 32 C32 28 38 28 42 31', '#ff9b85', 3.4),
  peixe: p('M4 34 C14 16 34 14 46 30 L60 18 V50 L46 38 C34 54 14 52 4 34Z', '#74b6d6') + c(15, 31, 3, T, N) + L('M24 24 C29 30 29 38 24 45 M34 26 C37 31 37 37 34 42', '#2c6f95', 3),
  mandioca: p('M6 50 C12 32 30 12 54 6 C62 6 60 16 56 22 C46 40 28 56 12 60 C6 61 4 56 6 50Z', '#8a5a3a') + e(53, 13, 6, 8, '#fff7e2') + L('M18 42 L24 47 M30 29 L36 34', '#5d3820', 3),
  coco: c(32, 34, 25, '#6d4526') + p('M12 24 A25 25 0 0 1 52 24 C46 34 18 34 12 24Z', '#fffdf5') + L('M18 44 L23 50 M42 50 L47 43 M32 46 V54', '#a77746', 3),
  arroz: p('M12 24 C6 34 8 58 16 59 H48 C56 58 58 34 52 24 L46 16 H18Z', '#dfeafc') + p('M16 24 C24 14 40 14 48 24 C40 30 24 30 16 24Z', '#fff') + [[24, 40], [34, 36], [40, 46], [28, 50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.4" fill="#fff" stroke="#8fa4cc" stroke-width="1.8" transform="rotate(-30 ${x} ${y})"/>`).join(''),
  feijao: [[22, 24, -20], [42, 34, 30], [22, 46, 10]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">` + p('M-13 0 C-14 -12 12 -13 13 0 C13 9 6 9 1 4 C-4 9 -13 9 -13 0Z', '#392a3a') + L('M-7 -4 C-4 -7 0 -7 3 -6', '#b9a4c4', 2.6) + '</g>').join(''),
  milho: p('M32 4 C46 10 46 42 32 54 C18 42 18 10 32 4Z', '#f9c22b') + L('M26 14 V42 M32 9 V48 M38 14 V42 M21 22 H43 M20 31 H44 M23 40 H41', '#c9810f', 2) + p('M10 26 C12 44 20 58 32 60 C28 48 24 36 10 26Z', '#5aad3c') + p('M54 26 C52 44 44 58 32 60 C36 48 40 36 54 26Z', '#3f9a3a'),
  amendoim: p('M14 14 C22 2 36 8 34 22 C34 30 38 30 46 32 C62 38 58 60 42 58 C28 58 30 44 24 38 C16 32 8 26 14 14Z', '#d99a55') + L('M18 18 L24 24 M27 14 L20 26 M38 40 L46 50 M48 40 L38 50', '#96602a', 2.6),
  polvilho: r(14, 8, 36, 52, 6, '#fdfaf0') + p('M14 24 H50 V44 H14Z', '#1f8fe0') + p('M20 34 C24 26 30 42 34 34 C38 28 42 36 44 32', 'none', `stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"`) + L('M14 15 H50', T, 2.4),
  chocolate: g('rotate(12 32 32)', r(13, 8, 38, 48, 5, '#6b3a20') + L('M32 9 V55 M14 24 H50 M14 40 H50', '#3a1c0e', 3) + p('M13 36 H51 V52 C51 55 49 56 46 56 H18 C15 56 13 55 13 52Z', '#d92b1c')),
  leite: r(12, 12, 40, 46, 5, '#eef4fb') + r(12, 24, 40, 22, 0, '#35a7f2') + p('M32 28 C38 34 38 42 32 42 C26 42 26 34 32 28Z', '#fff') + e(32, 12, 20, 6, '#cfd9ea') + e(32, 12, 9, 2.6, '#f8edc9', N),
  abobora: e(32, 38, 27, 21, '#e8862a') + e(32, 38, 11, 21, '#f5a045') + L('M14 28 C10 36 11 44 15 50 M50 28 C54 36 53 44 49 50', '#a9560f', 3) + p('M28 18 C28 10 32 6 40 5 L41 11 C37 12 36 15 36 19Z', '#3f9a3a'),
  castanha: [[22, 26, -20], [43, 30, 25], [30, 47, 5]].map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, p('M-13 5 C-14 -8 2 -14 12 -7 C15 2 6 11 -3 11 C-9 11 -13 9 -13 5Z', '#8f5a34') + L('M-7 1 C-4 -4 2 -6 6 -5', '#d9a878', 3))).join(''),
  cupuacu: e(32, 34, 27, 20, '#7a4a2c') + p('M32 14 A27 20 0 0 1 32 54 C24 44 24 24 32 14Z', '#f6ecca') + e(41, 28, 4, 5, '#a8622c') + e(42, 41, 4, 5, '#a8622c'),
  pipoca: p('M14 22 C6 30 6 58 16 59 H48 C58 58 58 30 50 22 L44 14 H20Z', '#e8452c') + [[22, 36], [33, 32], [42, 38], [28, 46], [39, 49]].map(([x, y]) => c(x, y, 5, '#f2b632')).join('') + L('M20 15 H44', '#fff', 5),
  maca: p('M32 18 C22 8 6 16 8 34 C10 50 22 60 32 55 C42 60 54 50 56 34 C58 16 42 8 32 18Z', '#cf2c35') + L('M32 18 C32 10 35 6 40 4', T, 5) + p('M36 12 C42 4 52 6 54 10 C48 16 40 16 36 12Z', '#3f9a3a') + L('M15 30 C16 24 20 21 24 21', '#ff9b9b', 4),
  acucar: r(12, 12, 40, 48, 6, '#ffffff') + r(12, 26, 40, 20, 0, '#ff8fbd') + p('M12 14 L20 5 H44 L52 14Z', '#ffd3e2') + [[22, 36], [32, 36], [42, 36]].map(([x, y]) => r(x - 3.5, y - 3.5, 7, 7, 1, '#fff')).join(''),
  churro: g('rotate(-35 32 32)', r(4, 20, 56, 9, 4, '#e2b777') + r(4, 34, 56, 9, 4, '#e2b777') + L('M10 24 H54 M10 38 H54', '#a9743a', 2.4)),
  pinhao: [[20, 28, -25], [44, 28, 20], [32, 44, 0]].map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, p('M0 -18 C8 -8 9 6 5 14 C2 17 -2 17 -5 14 C-9 6 -8 -8 0 -18Z', '#8c4a24') + p('M-5 12 C-2 9 2 9 5 12 L4 15 C2 17 -2 17 -4 15Z', '#f3d7a0', N))).join(''),
  fuba: r(13, 10, 38, 50, 6, '#fdf3cf') + r(13, 24, 38, 24, 0, '#f3c53f') + g('translate(20 24) scale(.37)', I0.milho) + L('M13 17 H51', T, 2.4),
  farinha: r(13, 10, 38, 50, 6, '#f0e6d2') + r(13, 24, 38, 22, 0, '#d92b1c') + L('M32 28 V43 M32 33 L25 29 M32 33 L39 29 M32 39 L25 35 M32 39 L39 35', '#ffe489', 3.4) + L('M13 17 H51', T, 2.4),
};
const pedaco = (cor, brilho) => [[20, 24, -14], [42, 27, 12], [30, 45, 4]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">` + r(-14, -9, 28, 18, 6, cor) + L('M-7 -3 H5', brilho, 3) + '</g>').join('');
const fumaca = L('M20 12 C16 7 24 6 20 1 M34 12 C30 7 38 6 34 1', T, 3.4);
export function ingrediente(id, prep = 'cru') {
  const cor = INGREDIENTES[id]?.cor || '#ccc', b = I[id] || c(32, 34, 22, cor); let d;
  if (prep === 'cru') d = b;
  else if (prep === 'cortado') d = pedaco(cor, '#ffffff99');
  else if (prep === 'socado') d = p('M4 54 C14 48 18 22 32 20 C46 22 50 48 60 54Z', cor === '#8a5a3a' ? '#f3d78a' : cor) + [[26, 40], [36, 34], [40, 46], [30, 48]].map(([x, y]) => c(x, y, 2.4, '#fff9', N)).join('');
  else if (prep === 'batido') d = p('M6 28 H58 C57 48 46 58 32 58 C18 58 7 48 6 28Z', '#fff') + e(32, 28, 26, 11, cor) + L('M20 28 C24 22 40 22 42 28 C42 32 32 33 31 28', '#fff9', 3);
  else if (prep === 'queimado') d = p('M10 50 C6 34 16 20 32 20 C48 20 58 34 54 50Z', '#2b2433') + fumaca;
  else d = g('translate(0 8) scale(1 .9)', pedaco(prep === 'frito' || prep === 'assado' ? '#e8a13a' : cor, '#ffffff99')) + fumaca;
  return svg(d, 'ing');
}

// ---------- pratos ----------
const barro = (corpo, cima) => p('M6 30 H58 C58 48 48 58 32 58 C16 58 6 48 6 30Z', corpo) + e(32, 30, 27, 11, cima) + L('M3 32 H7 M57 32 H61', T, 7);
const louca = (d, y = 40) => e(32, y, 29, 17, '#fff') + e(32, y - 1, 21, 11, '#d5e6fb', N) + d;
const pastel = rec => louca(p('M7 40 C8 18 22 9 34 9 C48 9 57 22 57 40Z', '#f0b144') + L('M12 36 L16 38 M17 27 L21 30 M26 19 L28 24 M37 18 L36 23 M46 24 L42 28 M52 33 L47 35', '#a9660f', 3) + rec, 42);
const P = {
  salada: louca(p('M10 38 C8 24 20 14 30 20 C38 10 56 22 54 38 C44 48 20 48 10 38Z', '#4fae3f') + c(24, 33, 8, '#e8452c') + c(41, 32, 8, '#e8452c') + c(33, 41, 6, '#ff8b6e')),
  tapioca: louca(p('M6 40 A26 25 0 0 1 58 40Z', '#fffdf4') + p('M8 40 C16 32 22 44 30 36 C38 44 46 32 56 40 L52 45 H12Z', '#f6d667') + L('M18 26 L21 28 M34 20 L36 23 M44 28 L46 30', '#c99f5a', 3)),
  pastel_carne: pastel(p('M44 40 C40 34 44 28 50 27 C55 31 57 35 57 40Z', '#a8402f')), pastel_queijo: pastel(p('M44 40 C40 34 44 28 50 27 C55 31 57 35 57 40Z', '#fff3bd') + L('M47 38 V46 M52 38 V44', '#fff3bd', 4)),
  acai: barro('#d99a4e', '#5b2478') + c(24, 26, 6, '#f7e08a') + c(36, 24, 6, '#f7e08a') + c(43, 31, 6, '#f7e08a'),
  acai_turbo: barro('#d99a4e', '#5b2478') + c(22, 27, 6, '#f7e08a') + c(33, 23, 6, '#f7e08a') + [[41, 25], [46, 30], [38, 33], [31, 32]].map(([x, y]) => c(x, y, 3.2, '#d99a55')).join('') + p('M44 20 L56 4 L60 8 L50 22Z', '#ffcf24'),
  peixe_frito: louca(g('translate(2 6) scale(.78)', p('M4 34 C14 16 34 14 46 30 L60 18 V50 L46 38 C34 54 14 52 4 34Z', '#e8a13a') + c(15, 31, 3, T, N) + L('M26 24 L22 44 M36 26 L33 42', '#9a5a10', 3)) + r(36, 42, 20, 7, 3, '#ffe08a') + r(30, 48, 20, 7, 3, '#ffe08a')),
  moqueca: barro('#4a3036', '#f58a2c') + g('translate(15 14) scale(.36)', I.peixe) + c(42, 27, 5, '#e03a2a') + L('M44 36 l5 -3 M20 37 l5 2', '#3f9a3a', 4),
  milho: louca(g('translate(4 4) rotate(38 32 32) scale(.92)', I.milho)),
  canjica: barro('#2a57c4', '#fff8e4') + [[22, 28], [32, 25], [42, 29], [30, 34]].map(([x, y]) => c(x, y, 3.4, '#ffe08a')).join('') + p('M24 22 C28 15 38 15 40 22Z', '#d99a55'),
  espetinho: louca(p('M12 48 C20 34 48 34 54 48Z', '#f3d78a') + L('M6 50 L58 8', T, 6) + L('M6 50 L58 8', '#e2b36a', 2.6) + [[22, 37], [33, 28], [44, 19]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(-39)">` + r(-7, -8, 13, 16, 4, '#9b3a2a') + '</g>').join('')),
  pao_queijo: louca(c(20, 34, 12, '#f7cf6b') + c(44, 34, 12, '#f7cf6b') + c(32, 24, 13, '#ffdf85') + L('M26 21 C28 17 32 16 35 17', '#fff', 3) + L('M16 38 l4 2 M43 38 l4 -2', '#c98a1c', 3)),
  feijoada: barro('#a8502c', '#392a3a') + c(22, 28, 5, '#c9473c') + c(34, 25, 5, '#c9473c') + p('M40 24 C46 18 56 24 52 32 C46 36 40 32 40 24Z', '#fff') + L('M26 35 l7 0', '#5aad3c', 5),
  brigadeiro: louca([[20, 36], [44, 36], [32, 25]].map(([x, y]) => p(`M${x - 11} ${y + 4} L${x - 8} ${y + 14} H${x + 8} L${x + 11} ${y + 4}Z`, '#ff7fb0') + c(x, y, 10.5, '#5b321d') + L(`M${x - 5} ${y - 4} l3 -2 M${x + 2} ${y - 5} l3 2 M${x - 2} ${y + 1} l4 0`, '#ffcf24', 2.6)).join('')),
  caldo_abobora: barro('#a8502c', '#f08a24') + p('M22 26 C28 20 38 22 42 28 C38 33 26 33 22 26Z', '#3f9a3a') + L('M18 31 C22 34 26 35 30 35', '#ffc27a', 3),
  beiju: louca(p('M6 40 A26 25 0 0 1 58 40Z', '#fffdf4') + [[18, 36], [27, 33], [37, 35], [46, 36], [32, 39]].map(([x, y]) => c(x, y, 4, '#8f5a34')).join('') + L('M20 26 L23 28 M36 20 L38 23', '#c99f5a', 3)),
  cupuacu: barro('#1f8fe0', '#fff6d8') + p('M18 28 C22 12 42 12 46 28 C38 34 26 34 18 28Z', '#fffdf0') + [[27, 20], [35, 17], [38, 25]].map(([x, y]) => c(x, y, 3.2, '#8f5a34')).join(''),
  pipoca: p('M12 26 H52 L46 60 H18Z', '#fff') + p('M20 26 H28 L29 60 H22Z M36 26 H44 L42 60 H35Z', '#d92b1c', N) + [[16, 22], [27, 16], [38, 16], [48, 22], [32, 24], [22, 26], [42, 26]].map(([x, y]) => c(x, y, 7, '#fff3c0')).join(''),
  maca_amor: L('M32 34 V62', T, 8) + L('M32 34 V62', '#f3d7a0', 3.5) + c(32, 26, 21, '#d3122a') + L('M18 24 C19 17 23 13 28 12', '#ffb3b3', 5) + p('M20 42 C26 48 38 48 44 42 C42 50 36 47 33 52 C30 47 23 50 20 42Z', '#a00d1f'),
  churros: louca(g('rotate(-24 32 32)', r(10, 18, 42, 9, 4, '#d9924a') + r(10, 30, 42, 9, 4, '#d9924a') + L('M15 22 H47 M15 34 H47', '#8f5320', 2.4)) + e(46, 46, 10, 6, '#a8622c') + e(46, 45, 6, 3, '#e2a566', N)),
  pinhao: barro('#6b3a2a', '#4a2a20') + g('translate(10 0) scale(.68)', I.pinhao),
  polenta: louca(p('M10 36 L34 24 L54 34 V42 L30 54 L10 44Z', '#f3c53f') + L('M10 36 L30 46 L54 34 M30 46 V54', T, 2.6) + r(24, 27, 14, 9, 2, '#fff3bd')),
  cuca: louca(p('M10 30 C10 18 54 18 54 30 V46 H10Z', '#d9964a') + p('M10 30 C16 22 24 26 32 24 C42 22 50 24 54 30 C46 36 18 36 10 30Z', '#ffe7ae') + [[22, 41], [34, 42], [45, 40]].map(([x, y]) => c(x, y, 4, '#f7e08a')).join('')),
};
export const prato = id => svg(P[id] || louca(''), 'pra');

// ---------- bonecos (reserva para os retratos) ----------
const olhos = (x = 12, y = 32, q = 5) => [-x, x].map(d => c(32 + d, y, q, T, N) + c(33.6 + d, y - 1.8, q / 2.8, '#fff', N)).join('');
const orelha = (x, y, a, f, d) => [[-1, 32 - x], [1, 32 + x]].map(([k, q]) => c(q, y, a, f) + (d ? c(q, y, a / 2, d, N) : '')).join('');
const B = {
  capivara: orelha(18, 15, 6, '#8a5228') + p('M10 32 C10 14 54 14 54 32 V46 C54 62 10 62 10 46Z', '#b9763d') + r(19, 36, 26, 20, 10, '#8a5228') + olhos(14, 29) + L('M27 42 v3 M37 42 v3', T, 4),
  onca: orelha(19, 14, 8, '#f3a52c', '#ffe3b0') + c(32, 34, 24, '#f7b53a') + [[17, 22], [47, 22], [32, 15], [13, 38], [51, 38]].map(([x, y]) => c(x, y, 3.2, '#5b321d', N)).join('') + e(32, 44, 12, 9, '#fff3d6') + olhos(11, 31) + p('M28 39 H36 L32 44Z', T),
  tucano: c(28, 32, 23, '#2b2450') + e(26, 40, 13, 13, '#fff', N) + p('M30 24 C48 16 64 26 62 44 C54 38 44 40 32 38Z', '#ff9a2b') + L('M36 31 C46 28 54 31 60 38', '#d92b1c', 3) + c(24, 25, 8, '#35a7f2') + c(25, 25, 4, T, N),
  tamandua: orelha(17, 15, 6, '#6b4a3a') + p('M13 28 C13 8 51 8 51 28 C51 38 42 40 40 58 C38 64 26 64 24 58 C22 40 13 38 13 28Z', '#8d6750') + p('M24 12 H40 L36 40 H28Z', '#f3e3cc', N) + olhos(13, 27) + e(32, 58, 5, 3.4, T, N),
  mico: p('M32 2 C50 0 64 18 60 38 C58 54 46 62 32 62 C18 62 6 54 4 38 C0 18 14 0 32 2Z', '#f08a1e') + e(32, 37, 18, 17, '#ffd9a8') + olhos(8, 34) + L('M27 46 C30 49 34 49 37 46', T, 3),
  lobo: p('M8 4 L26 16 H38 L56 4 L54 34 C52 50 40 60 32 60 C24 60 12 50 10 34Z', '#e0672a') + p('M12 36 C20 34 28 40 32 48 C36 40 44 34 52 36 C48 52 40 60 32 60 C24 60 16 52 12 36Z', '#fff3d6', N) + olhos(12, 32) + e(32, 53, 5, 4, T, N),
  boto: p('M10 34 C10 12 54 12 54 34 C54 46 46 48 44 54 C40 62 24 62 20 54 C18 48 10 46 10 34Z', '#ff9ec0') + p('M22 40 C28 36 36 36 42 40 C44 52 38 60 32 60 C26 60 20 52 22 40Z', '#ffd3e2') + olhos(14, 31) + L('M25 50 C30 54 34 54 39 50', T, 3) + p('M12 18 C20 4 44 4 52 18Z', '#fff'),
  boitata: p('M32 1 C36 10 46 10 48 18 C62 26 58 60 32 60 C6 60 2 26 16 18 C18 10 28 10 32 1Z', '#ff7a1c') + p('M32 14 C48 16 54 54 32 54 C10 54 16 16 32 14Z', '#2f9e6b') + olhos(10, 33, 6.5) + L('M24 45 C30 49 34 49 40 45', T, 3),
  mula: p('M30 2 C40 12 56 14 54 34 C52 44 46 46 46 46 H18 C10 42 8 30 14 20 C18 24 20 24 21 26 C26 18 30 12 30 2Z', '#ff7a1c') + p('M32 18 C40 26 46 28 44 40 H22 C18 34 22 28 26 26 C28 24 32 22 32 18Z', '#ffe14d', N) + p('M16 44 H48 L52 62 H12Z', '#6b3a2a') + r(14, 42, 36, 8, 4, '#ffcf24'),
  dragao: p('M14 4 L24 16 H40 L50 4 L52 24Z', '#ffcf24') + p('M10 32 C10 12 54 12 54 32 C54 46 48 60 32 60 C16 60 10 46 10 32Z', '#e8452c') + e(32, 47, 15, 10, '#ff8b6e') + c(26, 45, 2, T, N) + c(38, 45, 2, T, N) + olhos(12, 30, 5.6),
};
export const rosto = id => svg(B[id] || c(32, 32, 24, '#ccc'), 'ros');

// ---------- paradas da viagem ----------
const listras = (y, h, a, b) => [0, 1, 2, 3, 4, 5].map(i => `<path d="M${6 + i * 8.7} ${y} h8.7 v${h} a4.35 5 0 0 1 -8.7 0Z" fill="${i % 2 ? b : a}" ${S}/>`).join('');
const PARADA = {
  feira: L('M12 26 V58 M52 26 V58', T, 5) + r(8, 42, 48, 16, 3, '#a8622c') + c(20, 41, 6, '#e8452c') + c(32, 39, 6, '#f7cf3c') + c(44, 41, 6, '#5aad3c') + listras(10, 14, '#e8452c', '#fff'),
  rio: r(14, 22, 34, 18, 2, '#fff') + r(20, 9, 24, 14, 2, '#ffcf24') + L('M20 30 h4 M30 30 h4 M40 30 h4', '#1f8fe0', 5) + p('M3 38 H61 C58 50 53 55 48 55 H14 C9 55 5 48 3 38Z', '#e8452c') + L('M4 59 C12 53 18 65 26 59 C34 53 40 65 48 59 C53 55 57 58 61 60', '#35a7f2', 5),
  arraial: L('M2 8 C20 18 44 18 62 8', T, 2.6) + p('M8 11 h11 v14 l-5.5 -5 l-5.5 5Z', '#e8452c') + p('M26 15 h11 v14 l-5.5 -5 l-5.5 5Z', '#35a7f2') + p('M45 11 h11 v14 l-5.5 -5 l-5.5 5Z', '#5aad3c') + p('M33 28 C35 36 45 40 44 49 C43 56 38 58 32 58 C25 58 20 55 20 48 C20 42 25 41 26 36 C30 38 32 34 33 28Z', '#ff9a2b') + L('M12 60 L52 54 M12 54 L52 60', '#8a5228', 6),
  trem: r(6, 16, 24, 30, 3, '#1f8fe0') + r(11, 21, 13, 11, 2, '#fff') + r(28, 26, 30, 20, 8, '#e8452c') + p('M42 12 H56 L52 27 H46Z', '#ffcf24') + r(3, 11, 30, 7, 3, '#ffcf24') + c(16, 50, 8, '#ffcf24') + c(36, 51, 7, '#ffcf24') + c(52, 51, 7, '#ffcf24'),
  carnaval: p('M32 30 C30 14 22 6 14 4 C16 14 20 22 26 30Z M32 30 C34 14 42 6 50 4 C48 14 44 22 38 30Z', '#5aad3c') + p('M32 30 C26 18 28 8 32 2 C36 8 38 18 32 30Z', '#ff7fb0') + p('M4 28 C16 22 26 30 32 32 C38 30 48 22 60 28 C62 46 52 56 42 52 C36 50 34 46 32 46 C30 46 28 50 22 52 C12 56 2 46 4 28Z', '#9a4fd6') + e(20, 39, 7, 5, '#fff') + e(44, 39, 7, 5, '#fff'),
  mata: p('M32 4 C50 6 60 18 56 30 C54 38 44 38 40 36 H24 C18 39 9 36 7 28 C5 14 18 4 32 4Z', '#2f9e55') + p('M27 34 H37 L41 58 H23Z', '#8a5228') + L('M20 18 C24 13 30 12 34 14 M40 24 C44 22 48 24 49 27', '#a6e07a', 3.4) + p('M44 46 C45 38 60 38 61 46Z', '#e8452c') + r(50, 46, 6, 12, 2, '#fff') + c(12, 46, 3.4, '#ffe14d') + c(17, 56, 2.6, '#ffe14d'),
  circo: p('M32 12 C36 22 48 28 60 32 L54 38 V58 H10 V38 L4 32 C16 28 28 22 32 12Z', '#fff') + p('M32 12 C35 22 40 28 44 34 V58 H20 V34 C24 28 29 22 32 12Z', '#e8452c') + p('M32 38 C38 42 39 50 39 58 H25 C25 50 26 42 32 38Z', T, N) + L('M4 32 C16 38 24 34 32 36 C40 34 48 38 60 32', T, 3) + L('M32 12 V3', T, 4) + p('M32 2 L44 6 L32 11Z', '#ffcf24'),
  serra: p('M2 58 L20 22 L31 42 L44 14 L62 58Z', '#7fa6de') + p('M20 22 L26 33 L20 31 L15 34Z M44 14 L51 31 L44 28 L38 32Z', '#fff') + r(22, 44, 22, 14, 1, '#a8622c') + p('M18 45 L33 32 L48 45Z', '#d92b1c') + r(29, 48, 8, 7, 1, '#ffcf24') + L('M12 58 V42 M4 42 C8 47 16 47 20 42 M6 36 C9 40 15 40 18 36', '#12854f', 4),
  semfim: p('M42 5 C22 6 9 20 9 36 C9 50 20 60 34 60 C44 60 52 55 57 47 C40 50 28 40 28 26 C28 17 34 9 42 5Z', '#ffe14d') + g('translate(38 8) scale(.36)', p('M32 4 C36 20 44 28 60 32 C44 36 36 44 32 60 C28 44 20 36 4 32 C20 28 28 20 32 4Z', '#fff')),
};
// a rota, costurada como colcha de retalhos: um pano por parada, três por fileira, ida e volta. Devolve o fundo e o lugar de cada parada (em %)
const PANO = { feira: '#ffb45e', rio: '#7fcdf0', arraial: '#ff9478', trem: '#b5dc78', carnaval: '#cfa2f2', mata: '#58b26c', circo: '#ff9fc4', serra: '#cfe4fa', semfim: '#3a48a8' };
const MIUDO = {
  feira: k => c(0, 0, 9, k % 2 ? '#e8452c' : '#5aad3c'), rio: () => L('M-20 0 C-13 -9 -7 -9 0 0 C7 9 13 9 20 0', '#fff', 6), arraial: k => p('M-9 -12 H9 V12 L0 5 L-9 12Z', ['#ffcf24', '#35a7f2', '#5aad3c'][k % 3]),
  trem: () => p('M-26 12 C-18 -14 -4 -12 2 2 C8 -8 20 -8 26 12Z', '#6fae45'), carnaval: k => p('M0 -11 L4 -3 L12 0 L4 3 L0 11 L-4 3 L-12 0 L-4 -3Z', k % 2 ? '#ffcf24' : '#fff'), mata: () => r(-4, 4, 8, 14, 2, '#8a5228') + c(0, -4, 14, '#2f8a4a'),
  circo: k => p('M-12 12 L0 -13 L12 12Z', k % 2 ? '#fff' : '#e8452c'), serra: () => L('M0 16 V-14 M-15 -14 C-9 -4 9 -4 15 -14 M-11 -3 C-6 4 6 4 11 -3', T, 7) + L('M0 16 V-14 M-15 -14 C-9 -4 9 -4 15 -14 M-11 -3 C-6 4 6 4 11 -3', '#12854f', 3.4), semfim: k => c(0, 0, k % 2 ? 3 : 5, '#ffe14d', N),
};
export function rota(ids) {
  const W = 900, linhas = Math.ceil(ids.length / 3), h = 180, H = linhas * h, J = (i, j) => [i * 300 + (i % 3 ? [0, 22, -20, 14][j % 4] : 0), j * h + (j % linhas ? [0, -9, 10, -7][i % 4] : 0)];
  const borda = (a, b, k) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, deitada = Math.abs(a[1] - b[1]) < 60, f = deitada ? (a[1] <= 0 || a[1] >= H) : (a[0] <= 0 || a[0] >= W); return f ? `L${b[0]} ${b[1]}` : deitada ? `Q${mx} ${my + k} ${b[0]} ${b[1]}` : `Q${mx + k} ${my} ${b[0]} ${b[1]}`; };
  const lugar = i => { const z = i / 3 | 0, x = z % 2 ? 2 - i % 3 : i % 3; return [x, z]; }, pos = ids.map((_, i) => { const [x, z] = lugar(i); return [x * 300 + 150 + [0, -8, 6][(i * 2) % 3], z * h + 78 + (x === 1 ? -10 : 6)]; });
  const panos = ids.map((id, i) => { const [x, z] = lugar(i), a = J(x, z), b = J(x + 1, z), d = J(x + 1, z + 1), f = J(x, z + 1), kx = 12, forma = `M${a[0]} ${a[1]}${borda(a, b, kx)}${borda(b, d, kx)}${borda(d, f, kx)}${borda(f, a, kx)}Z`;
    return `<path d="${forma}" fill="${PANO[id] || '#ffe489'}" stroke="${T}" stroke-width="3"/><path d="${forma}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" stroke-dasharray="9 8" transform="translate(${x * 300 + 150} ${z * h + h / 2}) scale(.95 .92) translate(${-x * 300 - 150} ${-z * h - h / 2})"/>` + [[40, 34], [262, 40], [34, 138], [268, 134]].map(([u, v], k) => g(`translate(${x * 300 + u} ${z * h + v})`, (MIUDO[id] || (() => ''))(k))).join(''); }).join('');
  const via = pos.reduce((d, q, i) => { if (!i) return `M${q[0]} ${q[1]}`; const o = pos[i - 1], mesma = lugar(i)[1] === lugar(i - 1)[1], s = i % 2 ? 1 : -1, lado = q[0] > W / 2 ? 118 : -118; return d + (mesma ? `C${o[0] + (q[0] - o[0]) * .35} ${o[1] + 34 * s} ${o[0] + (q[0] - o[0]) * .65} ${q[1] - 34 * s} ${q[0]} ${q[1]}` : `C${o[0] + lado} ${o[1] + 30} ${q[0] + lado} ${q[1] - 30} ${q[0]} ${q[1]}`); }, '');
  return { pos: pos.map(q => [q[0] / W * 100, q[1] / H * 100]), svg: `<svg class="chao-rota" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${panos}<path class="beira" d="${via}"/><path class="asfalto" d="${via}"/><path class="risca" d="${via}"/></svg>` };
}
export const parada = id => svg(PARADA[id] || PARADA.semfim, 'par');

// ---------- filetes e texturas ----------
const voluta = `<path d="M4 58 C4 22 20 5 56 5 C80 5 84 30 66 32 C52 33 52 17 63 17" fill="none" stroke="#ffcf24" stroke-width="4" stroke-linecap="round"/><path d="M12 60 C13 34 26 16 46 14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M22 58 C22 46 28 38 40 37 C36 48 32 54 22 58Z" fill="#e8452c"/><path d="M84 8 C96 3 108 5 118 10 C106 14 94 15 84 8Z" fill="#ffcf24"/><circle cx="126" cy="11" r="3" fill="#fff"/><path d="M6 66 C2 78 3 88 8 98 C12 88 13 76 6 66Z" fill="#ffcf24"/><circle cx="8" cy="106" r="3" fill="#fff"/>`;
export const filetes = () => ['', 'd', 'b', 'bd'].map(k => `<svg class="filete ${k}" viewBox="0 0 132 112" aria-hidden="true">${voluta}</svg>`).join('');
export const florao = () => `<svg class="florao" viewBox="0 0 240 40" aria-hidden="true">${['', 'translate(240 0) scale(-1 1)'].map(t => g(t, `<path d="M106 20 C90 2 66 4 62 18 C60 30 78 32 78 21" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M58 22 C40 12 20 14 4 20 C22 27 42 28 58 22Z" fill="currentColor"/>`)).join('')}<path d="M120 4 L131 20 L120 36 L109 20Z" fill="#ffcf24"/></svg>`;
const url = (s, w, h) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)}")`;
const flor = (x, y, k, a, b) => g(`translate(${x} ${y}) scale(${k})`, [0, 72, 144, 216, 288].map(t => `<path d="M0 -4 C-16 -14 -15 -34 0 -36 C15 -34 16 -14 0 -4Z" transform="rotate(${t})" fill="${a}" stroke="${T}" stroke-width="2"/><path d="M0 -8 V-24" stroke="${b}" stroke-width="3.4" stroke-linecap="round" transform="rotate(${t})"/>`).join('') + `<circle r="8" fill="#ffcf24" stroke="${T}" stroke-width="2"/>`);
const folha = (x, y, t, k = 1) => `<path d="M0 0 C8 -14 26 -16 38 -8 C30 6 12 10 0 0Z" fill="#159a5a" stroke="${T}" stroke-width="2" transform="translate(${x} ${y}) rotate(${t}) scale(${k})"/>`;
export const TEXTURAS = {
  '--lenha': url(F.lenha, 64, 64),
  '--madeira': url(`<filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .11" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .07 0 0 0 0 .04 0 0 0 0 .25 0 0 0 -1.9 1.12"/></filter><rect width="480" height="192" filter="url(#f)" opacity=".55"/><path d="M0 1.5H480M0 65.5H480M0 129.5H480" stroke="#0b0733" stroke-opacity=".5" stroke-width="3"/><path d="M0 4.5H480M0 68.5H480M0 132.5H480" stroke="#fff" stroke-opacity=".2" stroke-width="2"/>`, 480, 192),
  '--papel': url(`<filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .1 0 0 0 0 .2 0 0 0 -1.6 .98"/></filter><rect width="160" height="160" filter="url(#f)" opacity=".12"/>`, 160, 160),
  '--chita': url(`<rect width="200" height="150" fill="#cf1f3f"/>` + folha(52, 42, -20) + folha(30, 60, 130) + folha(150, 108, 10) + folha(118, 130, 170) + folha(160, 30, 60, .7) + folha(70, 120, -70, .7) + flor(42, 42, 1, '#ff8fbd', '#cf1f3f') + flor(140, 112, 1.05, '#ffb52e', '#e8452c') + flor(140, 30, .55, '#fff', '#35a7f2') + flor(60, 124, .5, '#8fd4ff', '#1d3f9e') + '<g fill="#ffcf24"><circle cx="96" cy="70" r="3.5"/><circle cx="104" cy="80" r="3.5"/><circle cx="92" cy="82" r="3.5"/><circle cx="188" cy="66" r="3.5"/><circle cx="10" cy="104" r="3.5"/></g>', 200, 150),
  '--azulejo': url(`<rect width="80" height="80" fill="#f7fbff"/><g fill="none" stroke="#1d3f9e" stroke-width="3"><circle cx="0" cy="0" r="26"/><circle cx="80" cy="0" r="26"/><circle cx="0" cy="80" r="26"/><circle cx="80" cy="80" r="26"/></g><g fill="#1d3f9e"><circle cx="0" cy="0" r="15"/><circle cx="80" cy="0" r="15"/><circle cx="0" cy="80" r="15"/><circle cx="80" cy="80" r="15"/>${[0, 90, 180, 270].map(t => `<path d="M40 40 C30 30 32 16 40 10 C48 16 50 30 40 40Z" transform="rotate(${t} 40 40)"/><path d="M40 40 C36 34 37 26 40 22 C43 26 44 34 40 40Z" fill="#6fb4f2" transform="rotate(${t} 40 40)"/>`).join('')}</g><circle cx="40" cy="40" r="5" fill="#ffcf24"/><path d="M0 .8H80M.8 0V80" stroke="#b9cbe4" stroke-width="1.6"/>`, 80, 80),
};
