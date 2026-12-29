// Desenhos em SVG, todos nossos. Ícones de 24, obras de 40x60, peças de 100.
import { desenho } from './util.js';

const I = {
  dado: '<path fill-rule="evenodd" d="M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm2 3.4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm4 3.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm4 3.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z"/>',
  bens: '<path fill-rule="evenodd" d="M2 21v-9l5-4 5 4V3h9v18H2Zm4-7v3h2v-3H6Zm9-8v2h3V6h-3Zm0 4v2h3v-2h-3Zm0 4v2h3v-2h-3Z"/>',
  troca: '<path d="M3 8h12V4l6 5.5L15 15v-4H3V8Zm18 8H9v-3l-6 5 6 5v-4h12v-3Z"/>',
  encerrar: '<path d="M5 4l10 8-10 8zM16.500 4h3v16h-3z"/>',
  camera: '<path fill-rule="evenodd" d="M12 5c5 0 8.6 3.6 10 7-1.400 3.400-5 7-10 7S3.400 15.400 2 12c1.400-3.400 5-7 10-7Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 2.200a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600Z"/>',
  velocidade: '<path d="M3 5l9 7-9 7zM12 5l9 7-9 7z"/>',
  normal: '<path d="M7 5l11 7-11 7z"/>',
  som: '<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 8.500c2 2 2 5 0 7M18.500 6c3.300 3.300 3.300 8.700 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mudo: '<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  ajuda: '<path d="M8 8.500a4 4 0 1 1 6 3.500c-1.400.800-2 1.500-2 3" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><circle cx="12" cy="19" r="1.700"/>',
  ajustes: '<path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="7" r="2.800"/><circle cx="16" cy="12" r="2.800"/><circle cx="7" cy="17" r="2.800"/>',
  fechar: '<path d="M5.500 5.500l13 13M18.500 5.500l-13 13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  esq: '<path d="M15.500 4.500L8 12l7.500 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  dir: '<path d="M8.500 4.500L16 12l-7.500 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  mais: '<path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  menos: '<path d="M4 12h16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  passe: '<path fill-rule="evenodd" d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4V6Zm13 2v2h1.500V8H15Zm0 3v2h1.500v-2H15Zm0 3v2h1.500v-2H15Z"/>',
  engarrafamento: '<path fill-rule="evenodd" d="M4.500 5h9l2 4H20a2 2 0 0 1 2 2v5h-2.200a2.800 2.800 0 0 1-5.600 0H9.800a2.800 2.800 0 0 1-5.600 0H2v-6l2.500-5ZM6 7l-1.200 2.500H8V7H6Zm4 0v2.500h3L12 7h-2Z"/>',
  heliponto: '<path fill-rule="evenodd" d="M3 3h18v2h-8v2c4.500.200 7 3 7 7 0 1-1 2-2 2h-7l-3-4H4L2 8h3l1.500 1.500H9C9.800 8 10.500 7.200 11 7V5H3V3Zm11 6v3h4c-.500-1.800-2-3-4-3ZM8 19h12v2H8z"/>',
  festa: '<path d="M2 4c6 3.500 14 3.500 20 0" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M3.200 5.500l4 1.600-1 6.400-1.700-2-2.300 1zM9.500 7.200h5V14L12 12l-2.500 2zM20.800 5.500l-4 1.600 1 6.400 1.700-2 2.300 1z"/><path d="M4 20h16v2H4zM11 16h2v4h-2z"/>',
  leilao: '<path d="M9.500 2.500l8 8-2 2-1-1-3 3 7 7-2.500 2.500-7-7-1 1 1 1-2 2-6-6 2-2 1 1 6-6-1-1z" transform="translate(1 -1)"/>',
  noticia: '<path fill-rule="evenodd" d="M2 4h16v14a2 2 0 0 0 4 0V8h-2.500v10H18V4M2 4v14a3 3 0 0 0 3 3h15M2 4h16v14c0 1 .200 2 1 3H5a3 3 0 0 1-3-3V4Zm3 3v3h10V7H5Zm0 5v1.500h10V12H5Zm0 3.500V17h10v-1.500H5Z"/>',
  penhor: '<path fill-rule="evenodd" d="M7 10V8a5 5 0 0 1 10 0v2h2v11H5V10h2Zm2.500 0h5V8a2.500 2.500 0 0 0-5 0v2Zm2.500 3a1.700 1.700 0 0 0-1 3.100V18h2v-1.900a1.700 1.700 0 0 0-1-3.100Z"/>',
  estacao: '<path fill-rule="evenodd" d="M7 2h10v2h-4v1h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2l2 3h-2.500l-2-3h-7l-2 3H4l2-3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5V4H7V2Zm-1 6v5h5V8H6Zm7 0v5h5V8h-5ZM7.500 15a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400Zm9 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400Z"/>',
  luz: '<path d="M13.500 2L5 13.500h5.500L9 22l9.500-12.500H12.800z"/>',
  agua: '<path fill-rule="evenodd" d="M12 2c4 5 7 8.500 7 12.500a7 7 0 0 1-14 0C5 10.500 8 7 12 2Zm-3.800 12c0 2.200 1.500 4 3.800 4.200v-1.700c-1.200-.200-2-1.200-2.100-2.500H8.200Z"/>',
  prefeitura: '<path d="M12 2l10 6v2H2V8zM4 11h3v7H4zM10.500 11h3v7h-3zM17 11h3v7h-3zM2 19.500h20V22H2z"/>',
  blitz: '<path fill-rule="evenodd" d="M12 2l9 3v7c0 5-4 8.500-9 10-5-1.500-9-5-9-10V5l9-3Zm-5 8v3h10v-3H7Z"/>',
  registro: '<path d="M4 5h3v3H4zM9 5h11v3H9zM4 10.500h3v3H4zM9 10.500h11v3H9zM4 16h3v3H4zM9 16h11v3H9z"/>',
  estrela: '<path d="M12 2l3 6.700 7.200.800-5.400 4.900 1.500 7.200L12 18l-6.300 3.600 1.500-7.200L1.800 9.500 9 8.700z"/>',
  pc: '<path fill-rule="evenodd" d="M3 4h18v12h-7.500l.800 3H17v2H7v-2h2.700l.800-3H3V4Zm2.500 2.500v7h13v-7h-13Z"/>',
  sair: '<path d="M4 3h9v3H7v12h6v3H4zM12 10.500h4V6l6 6-6 6v-4.500h-4z"/>',
  obra: '<path d="M3 20h18v2H3zM5 11h14v7H5zM8 6l4-4 4 4v4H8z"/>',
  demolir: '<path d="M3 20h18v2H3zM5 12h5l2 3 2-4 5 2v6H5zM12 1v6l3-2.500L12 9.500 9 4.500 12 7z"/>',
  resgatar: '<path fill-rule="evenodd" d="M7 10V8a5 5 0 0 1 9.700-1.700l-2.300.900A2.500 2.500 0 0 0 9.500 8v2H19v11H5V10h2Zm3.500 7.800l5-5-1.400-1.400-3.600 3.600-1.400-1.400L7.700 15z"/>',
  // um sinal por bairro, para não depender só da cor
  vila: '<path fill-rule="evenodd" d="M9 1h6v2h2.500L16 11.500h-3V20h3.500v2h-9v-2H11v-8.500H8L6.500 3H9V1Zm0 4 .800 4.500h4.400L15 5H9Z"/>',
  morro: '<path fill-rule="evenodd" d="M2.500 21.500V9l3.300-7L9 9v2.500l3-2.300 3 2.300V9l3.200-7 3.300 7v12.500h-7V17a2.500 2.500 0 0 0-5 0v4.500h-7Z"/>',
  centro: '<path d="M1 4h22v17h-3v-6a3 3 0 0 0-6 0v6h-4v-6a3 3 0 0 0-6 0v6H1z"/>',
  galpoes: '<path d="M8 2l9 20M16 2L7 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M1 15.500h22M9 4L1.500 15M15 4l7.500 11M10 9l-4 6M14 9l4 6" fill="none" stroke="currentColor" stroke-width="1.800"/>',
  boemio: '<path d="M1.500 12.500C2 6.500 6.500 3 12 3s10 3.500 10.500 9.500c-1.700-1.700-3.700-1.700-5.200 0-1.500-1.700-3.800-1.700-5.300 0-1.500-1.700-3.800-1.700-5.300 0-1.500-1.700-3.500-1.700-5.200 0z"/><path d="M10.900 11h2.200v11h-2.200z"/>',
  jardins: '<path d="M10.800 22V12h2.400v10zM1.500 6.500C5 10.500 19 10.500 22.500 6.500 23 11.500 18 14 12 14S1 11.500 1.500 6.500zM5 1.500c2.500 2.800 11.500 2.800 14 0 .500 3.500-3 5.300-7 5.300S4.500 5 5 1.500z"/>',
  orla: '<circle cx="12" cy="3.300" r="2.300"/><path d="M1 6.800h22v2.400l-7.500 2.300V18h-7v-6.500L1 9.200zM5 22.500c1-3 3.500-4 7-4s6 1 7 4z"/>',
};
export const icone = (nome, classe = 'ico') => desenho(`<svg viewBox="0 0 24 24" fill="currentColor">${I[nome] || I.estrela}</svg>`, classe);
export const sinalCasa = c => c.tipo === 'terreno' ? c.bairro : c.tipo === 'companhia' ? (/gua/i.test(c.nome) ? 'agua' : 'luz') : c.tipo;

// As obras, da barraca ao marco. var(--c) é a cor do bairro.
const K = '#1d1b3a', PP = '#fffaf0', LUZ = '#ffd95e';
const jj = (x, y, w = 4, a = 5, f = LUZ) => `<rect x="${x}" y="${y}" width="${w}" height="${a}" rx="1" fill="${f}" stroke-width="1.200"/>`;
const toldo = (x, y, w, q) => Array.from({ length: q }, (_, i) => `<path d="M${x + i * w} ${y}h${w}v5a${w / 2} ${w / 2} 0 0 1-${w} 0z" fill="${i % 2 ? PP : 'var(--c)'}"/>`).join('');
const F = [
  '<path d="M20 57V40" stroke-width="3"/><rect x="8" y="29" width="24" height="14" rx="3" fill="var(--c)"/><path d="M13 34h14M13 38.500h9" stroke="#fffaf0"/><path d="M5 57q1-5 4-6M9 57q0-4-3-7M31 57q0-5 4-7M35 57q0-3-3-5" stroke="#2f8b4b"/>',
  `<path d="M8 42v15M32 42v15" stroke-width="2.600"/><rect x="6" y="47" width="28" height="10" rx="2" fill="#d99a5b"/><circle cx="14" cy="45" r="3" fill="#ffc52e"/><circle cx="20" cy="45" r="3" fill="#e5483a"/><circle cx="26" cy="45" r="3" fill="#55b95f"/>${toldo(4, 33, 6.4, 5)}`,
  `<rect x="6" y="27" width="28" height="30" rx="2" fill="${PP}"/><rect x="6" y="22" width="28" height="9" rx="2" fill="var(--c)"/>${toldo(5, 32, 6, 5)}<rect x="10" y="43" width="9" height="9" rx="1" fill="${LUZ}"/><rect x="23" y="42" width="8" height="15" rx="1" fill="#a8663b"/>`,
  `<rect x="7" y="24" width="26" height="33" rx="2" fill="${PP}"/><path d="M3 26L20 10l17 16z" fill="var(--c)"/>${jj(12, 29, 5, 6)}${jj(23, 29, 5, 6)}<path d="M9 40h22" stroke="var(--c)" stroke-width="3"/>${jj(11, 45, 5, 6)}<path d="M21 57V48a4 4 0 0 1 8 0v9z" fill="#a8663b"/><circle cx="20" cy="19" r="2.500" fill="${LUZ}"/>`,
  `<rect x="8" y="9" width="24" height="48" rx="3" fill="var(--c)"/><rect x="6" y="6" width="28" height="6" rx="2" fill="${PP}"/>${[16, 24, 32, 40].map(y => jj(12, y) + jj(18, y) + jj(24, y)).join('')}<path d="M15 57v-7h10v7z" fill="${PP}"/><path d="M11 50h18l2 3H9z" fill="${LUZ}"/>`,
  `<path d="M4 57V42h32v15z" fill="var(--c)"/><path d="M8 42V24h24v18z" fill="${PP}"/><path d="M6 24q14-14 28 0z" fill="var(--c)"/><path d="M20 1l2.300 4.900 5.300.700-3.900 3.600 1 5.300L20 12.900l-4.700 2.600 1-5.300-3.900-3.600 5.300-.700z" fill="#ffc52e"/><path d="M12 42V33a3 3 0 0 1 6 0v9zM22 42V33a3 3 0 0 1 6 0v9z" fill="${LUZ}"/><path d="M4 43q8 6 16 0 8 6 16 0"/><path d="M8 45l2 5 2-4zM15 45.500l2 4 1-5zM22 44.500l2 5 2-4zM29 46l2 4 2-5z" fill="#ffc52e" stroke-width="1"/>`,
];
export const fachada = n => desenho(`<svg viewBox="0 0 40 60" fill="none" stroke="${K}" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round">${F[n] || F[0]}<path d="M2 58h36" stroke-width="2.400"/></svg>`, 'fachada');

// Roseta de papel de segurança.
export function roseta(voltas = 9, linhas = 7) {
  let d = '';
  for (let k = 0; k < linhas; k++) {
    for (let i = 0; i <= 240; i++) {
      const a = i / 240 * Math.PI * 2;
      const r = 62 - k * 5 + 20 * Math.sin(voltas * a + k * .45) * (1 - k * .07) + 8 * Math.cos(voltas * 2 * a - k * .3);
      d += (i ? 'L' : 'M') + (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 + r * Math.sin(a)).toFixed(1);
    }
    d += 'Z';
  }
  return desenho(`<svg viewBox="0 0 200 200"><path d="${d}" fill="none" stroke="currentColor" stroke-width=".700"/></svg>`, 'roseta');
}

// Peças: usadas só enquanto o mundo não manda o retrato da miniatura.
const olho = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1c1410"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .32}" fill="#fff"/>`;
const B = {
  capivara: `<path d="M22 100c0-20 10-26 28-26s28 6 28 26z" fill="#8a5a30"/><circle cx="31" cy="29" r="7" fill="#7b4e28"/><circle cx="69" cy="29" r="7" fill="#7b4e28"/><path d="M27 45c0-16 10-23 23-23s23 7 23 23v20c0 13-10 18-23 18S27 78 27 65z" fill="#b87a43"/><path d="M33 58c0-8 34-8 34 0v9c0 9-8 13-17 13s-17-4-17-13z" fill="#8a5a30"/>${olho(36, 44)}${olho(64, 44)}<path d="M44 61q6 4 12 0M50 64v8" stroke="#3a2415" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M28 22q22-14 44 0l-3 6q-19-8-38 0z" fill="#e9dcb4"/>`,
  onca: `<path d="M20 100c0-20 12-26 30-26s30 6 30 26z" fill="#c98a14"/><circle cx="28" cy="27" r="10" fill="#d99a1b"/><circle cx="72" cy="27" r="10" fill="#d99a1b"/><circle cx="28" cy="27" r="5" fill="#4a2b10"/><circle cx="72" cy="27" r="5" fill="#4a2b10"/><ellipse cx="50" cy="50" rx="30" ry="29" fill="#f2b21b"/><ellipse cx="50" cy="63" rx="16" ry="12" fill="#fbeecb"/>${olho(38, 46, 4.500)}${olho(62, 46, 4.500)}<path d="M44 56h12l-6 6z" fill="#4a2b10"/><path d="M50 62v4M43 69q7 4 14 0" stroke="#4a2b10" stroke-width="2.500" fill="none"/><g fill="#4a2b10"><circle cx="50" cy="28" r="3"/><circle cx="41" cy="31" r="2.500"/><circle cx="59" cy="31" r="2.500"/><circle cx="26" cy="54" r="3"/><circle cx="74" cy="54" r="3"/><circle cx="28" cy="64" r="2.500"/><circle cx="72" cy="64" r="2.500"/></g>`,
  tucano: `<path d="M20 100c0-24 10-34 26-34s26 12 26 34z" fill="#1f2328"/><circle cx="40" cy="44" r="25" fill="#1f2328"/><path d="M28 62c0-14 6-22 16-22s15 8 15 20-6 20-15 20-16-6-16-18z" fill="#f7f2df"/><path d="M50 32c22-8 42 2 44 26 0 6-3 9-6 5-5-9-18-12-38-11z" fill="#f2602b"/><path d="M94 58c0 6-3 9-6 5l-4-6c2-6 4-10 5-15 3 4 5 9 5 16z" fill="#1f2328"/><path d="M50 43q22-5 38 6" stroke="#f9b233" stroke-width="3" fill="none"/><circle cx="43" cy="38" r="9" fill="#3a9bd1"/>${olho(43, 38, 5)}`,
  jacare: `<path d="M20 100c0-20 12-24 30-24s30 4 30 24z" fill="#2c7a43"/><circle cx="33" cy="28" r="11" fill="#3fa35b"/><circle cx="67" cy="28" r="11" fill="#3fa35b"/><path d="M24 40c0-10 52-10 52 0l6 28c2 12-14 18-32 18s-34-6-32-18z" fill="#3fa35b"/><path d="M20 67q30 12 60 0" stroke="#1d5a30" stroke-width="3" fill="none"/><path d="M27 69l3 7 4-6zM40 72l3 7 4-7zM53 72l4 7 3-7zM66 70l4 6 3-7z" fill="#fff"/><circle cx="33" cy="27" r="6.500" fill="#f4e58a"/><circle cx="67" cy="27" r="6.500" fill="#f4e58a"/>${olho(33, 27, 3.500)}${olho(67, 27, 3.500)}<circle cx="43" cy="56" r="2.500" fill="#1d5a30"/><circle cx="57" cy="56" r="2.500" fill="#1d5a30"/>`,
  tatu: `<path d="M12 100c0-34 14-48 38-48s38 14 38 48z" fill="#6b5a9c"/><path d="M20 80q30-14 60 0M16 92q34-14 68 0" stroke="#b9acdf" stroke-width="3" fill="none"/><path d="M33 24l-6-18q-9 8-3 24zM67 24l6-18q9 8 3 24z" fill="#a797d6"/><path d="M27 38c0-13 10-19 23-19s23 6 23 19c0 18-12 40-23 42-11-2-23-24-23-42z" fill="#c9bfe4"/><path d="M29 32c4-10 11-13 21-13s17 3 21 13q-21-8-42 0z" fill="#8e7cc3"/>${olho(39, 44)}${olho(61, 44)}<ellipse cx="50" cy="74" rx="6" ry="5" fill="#4b3d75"/>`,
  mico: `<path d="M24 100c0-20 10-24 26-24s26 4 26 24z" fill="#7a4a2a"/><path d="M50 12c26 0 38 18 34 40-3 20-18 34-34 34S19 72 16 52C12 30 24 12 50 12z" fill="#d97b33"/><path d="M24 20l-8-8 4 16zM76 20l8-8-4 16zM16 44l-10 2 10 8zM84 44l10 2-10 8z" fill="#d97b33"/><path d="M50 32c14 0 20 8 20 19 0 14-9 25-20 25S30 65 30 51c0-11 6-19 20-19z" fill="#f3cda5"/>${olho(41, 49, 4.500)}${olho(59, 49, 4.500)}<path d="M47 58h2M51 58h2" stroke="#5a3218" stroke-width="2.500" stroke-linecap="round"/><path d="M41 65q9 7 18 0" stroke="#5a3218" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  // provisórios do elenco novo: só aparecem enquanto não houver retrato
  preguica: `<path d="M18 100c0-22 14-28 32-28s32 6 32 28z" fill="#8d7450"/><ellipse cx="50" cy="48" rx="34" ry="31" fill="#a98f6b"/><ellipse cx="50" cy="52" rx="26" ry="22" fill="#f1e2c4"/><path d="M28 46q8-10 16 2-6 10-16 12zM72 46q-8-10-16 2 6 10 16 12z" fill="#6f5638"/>${olho(38, 50, 4)}${olho(62, 50, 4)}<ellipse cx="50" cy="58" rx="6" ry="4.500" fill="#3a2a1a"/><path d="M40 65q10 8 20 0" stroke="#3a2a1a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  quati: `<path d="M20 100c0-22 12-28 30-28s30 6 30 28z" fill="#8f4d29"/><circle cx="26" cy="26" r="9" fill="#8f4d29"/><circle cx="74" cy="26" r="9" fill="#8f4d29"/><ellipse cx="50" cy="46" rx="30" ry="28" fill="#b5673a"/><path d="M25 42q10-10 20 2 5 8 5 14 0-6 5-14 10-12 20-2-2 14-14 16l-11 6-11-6q-12-2-14-16z" fill="#4a2a18"/><ellipse cx="50" cy="66" rx="12" ry="14" fill="#f3dfc4"/>${olho(37, 45, 5)}${olho(63, 45, 5)}<ellipse cx="50" cy="60" rx="7" ry="5" fill="#1d1b3a"/><path d="M43 72q7 5 14 0" stroke="#4a2a18" stroke-width="2.500" fill="none"/>`,
  dragao: `<path d="M18 100c0-22 14-28 32-28s32 6 32 28z" fill="#b8302a"/><path d="M30 26L22 4l20 14zM70 26L78 4 58 18z" fill="#ffd27a"/><ellipse cx="50" cy="48" rx="32" ry="30" fill="#e2524a"/><path d="M44 18l6-12 6 12z" fill="#ffb03a"/><ellipse cx="50" cy="63" rx="21" ry="13" fill="#ffd9a0"/>${olho(37, 42, 6)}${olho(63, 42, 6)}<circle cx="43" cy="59" r="2.300" fill="#7a1f1a"/><circle cx="57" cy="59" r="2.300" fill="#7a1f1a"/><path d="M39 67q11 8 22 0" stroke="#7a1f1a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  unicornio: `<path d="M20 100c0-22 12-28 30-28s30 6 30 28z" fill="#efe6fb"/><path d="M44 22L50 0l6 22z" fill="#ffc52e"/><path d="M26 34L22 12l16 12zM74 34l4-22-16 12z" fill="#fff"/><ellipse cx="50" cy="48" rx="28" ry="29" fill="#fff"/><path d="M30 24q20-12 36 2-8 2-10 12-12-10-26 4-8 14-4 30-16-26 4-48z" fill="#b58be0"/><path d="M28 30q-10 20-6 44-14-20-2-42z" fill="#ff8fc0"/><ellipse cx="50" cy="66" rx="17" ry="12" fill="#fbd9ea"/>${olho(40, 48, 5)}${olho(62, 48, 5)}<path d="M43 69q7 5 14 0" stroke="#8a5aa8" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  fenix: `<path d="M20 100c0-22 12-30 30-30s30 8 30 30z" fill="#e8452f"/><path d="M34 26q-8-14 4-24 0 10 8 12 0-10 8-14 0 10 6 12 8-4 8-10 6 14-4 24z" fill="#ffc52e"/><circle cx="50" cy="48" r="29" fill="#ff8a1f"/><path d="M28 60q22-14 44 0-4 17-22 17T28 60z" fill="#ffe2a3"/>${olho(38, 45, 6)}${olho(62, 45, 6)}<path d="M42 55h16l-8 12z" fill="#d9413a"/>`,
  boitata: `<path d="M14 100q-4-22 20-22 24-2 34 2 22 4 18 20z" fill="#1f8078"/><path d="M30 24q-10-10 0-22 2 10 10 10 0-10 10-12-2 10 6 12 8-2 8-10 12 10 4 22z" fill="#ffb03a"/><ellipse cx="50" cy="48" rx="31" ry="27" fill="#2fa7a0"/><ellipse cx="50" cy="62" rx="22" ry="12" fill="#c9f0d8"/>${olho(36, 43, 7)}${olho(64, 43, 7)}<path d="M37 63q13 9 26 0" stroke="#14504b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M50 68v8l-4 5M50 76l4 5" stroke="#e5483a" stroke-width="3" fill="none"/>`,
  boto: `<path d="M20 100c0-24 12-30 30-30s30 6 30 30z" fill="#dd6d95"/><path d="M50 8q34 2 34 40-2 28-34 30-32-2-34-30Q16 10 50 8z" fill="#f08aae"/><path d="M30 62q20-12 40 0 2 18-20 20-22-2-20-20z" fill="#ffd3e1"/><path d="M36 12q12-14 26-10-6 6-6 12z" fill="#dd6d95"/>${olho(35, 45, 6)}${olho(65, 45, 6)}<path d="M36 66q14 9 28 0" stroke="#9a3a60" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  carro: `<path d="M26 50q4-24 24-24t24 24z" fill="#8fd0ee" stroke="#1d1b3a" stroke-width="4"/><rect x="10" y="46" width="80" height="30" rx="13" fill="#e8452f" stroke="#1d1b3a" stroke-width="4"/><path d="M50 27v20" stroke="#1d1b3a" stroke-width="3"/><circle cx="29" cy="77" r="11" fill="#1d1b3a"/><circle cx="71" cy="77" r="11" fill="#1d1b3a"/><circle cx="29" cy="77" r="4" fill="#fff"/><circle cx="71" cy="77" r="4" fill="#fff"/><circle cx="82" cy="57" r="4" fill="#ffe27a"/>`,
  moto: `<path d="M24 70l16-24h22l14 24M40 46l14 24h-14" fill="none" stroke="#1d1b3a" stroke-width="5"/><path d="M36 44q14-14 32 2l-6 12H42z" fill="#3c74d6" stroke="#1d1b3a" stroke-width="4"/><path d="M20 44h18v7H22z" fill="#7a4a2a" stroke="#1d1b3a" stroke-width="3"/><path d="M66 46l-4-18h-10" fill="none" stroke="#1d1b3a" stroke-width="4"/><circle cx="24" cy="72" r="14" fill="#1d1b3a"/><circle cx="76" cy="72" r="14" fill="#1d1b3a"/><circle cx="24" cy="72" r="6" fill="#ffc52e"/><circle cx="76" cy="72" r="6" fill="#ffc52e"/><circle cx="72" cy="42" r="5" fill="#ffe27a" stroke="#1d1b3a" stroke-width="3"/>`,
  barco: `<path d="M48 12v44" stroke="#1d1b3a" stroke-width="4"/><path d="M52 14l26 38H52zM44 22v30H24z" fill="#fff" stroke="#1d1b3a" stroke-width="4" stroke-linejoin="round"/><path d="M10 58h80q-4 24-20 24H30Q14 82 10 58z" fill="#2e9cc4" stroke="#1d1b3a" stroke-width="4"/><path d="M14 67h72" stroke="#fff" stroke-width="5"/><path d="M4 86q8-6 16 0t16 0 16 0 16 0 16 0 12 0" stroke="#fff" stroke-width="4" fill="none"/>`,
  aviao: `<path d="M12 40L6 24h12l12 18z" fill="#e5483a" stroke="#1d1b3a" stroke-width="4"/><path d="M10 48q30-18 62-10 18 4 18 14t-18 14Q34 72 10 48z" fill="#f0b429" stroke="#1d1b3a" stroke-width="4"/><path d="M40 52h26L46 80H34z" fill="#e5483a" stroke="#1d1b3a" stroke-width="4" stroke-linejoin="round"/><path d="M66 38q12 0 16 8H66z" fill="#8fd0ee" stroke="#1d1b3a" stroke-width="3"/><path d="M92 36v32" stroke="#1d1b3a" stroke-width="5" stroke-linecap="round"/>`,
  balao: `<path d="M50 6c22 0 32 16 32 30 0 18-18 28-24 36H42C36 64 18 54 18 36 18 22 28 6 50 6z" fill="#7bbf4a" stroke="#1d1b3a" stroke-width="4"/><path d="M50 7c-14 8-14 48-5 64h10c9-16 9-56-5-64z" fill="#fff4d0" stroke="#1d1b3a" stroke-width="3"/><path d="M42 72l2 8M58 72l-2 8" stroke="#1d1b3a" stroke-width="3"/><rect x="39" y="80" width="22" height="14" rx="4" fill="#b9793f" stroke="#1d1b3a" stroke-width="4"/>`,
};
export const bicho = id => desenho(`<svg viewBox="0 0 100 100">${B[id] || B.capivara}</svg>`, 'bicho');

// Dado de duas dimensões para o resultado.
const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
export const face = n => desenho(`<svg viewBox="0 0 30 30"><rect x="1" y="1" width="28" height="28" rx="6" fill="#fffaf0" stroke="#1d1b3a" stroke-width="2"/>${(P[n] || []).map(k => `<circle cx="${8 + (k % 3) * 7}" cy="${8 + (k / 3 | 0) * 7}" r="2.800" fill="#1d1b3a"/>`).join('')}</svg>`, 'face');
