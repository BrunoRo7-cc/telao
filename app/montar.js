// Monta docs/telao.html a partir de app/telao.src.html, com o PeerJS, o gerador de QR code, as marcas e as cenas dos jogos dentro. Uso: node app/montar.js [--conferir]
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), saida = path.join(raiz, 'docs', 'telao.html');
const fonte = fs.readFileSync(path.join(__dirname, 'telao.src.html'), 'utf8');
const peer = fs.readFileSync(path.join(raiz, 'testes', 'node_modules', 'peerjs', 'dist', 'peerjs.min.js'), 'utf8').replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n\n');
const qr = fs.readFileSync(path.join(raiz, 'testes', 'node_modules', 'qrcode-generator', 'dist', 'qrcode.js'), 'utf8'), marcas = fs.readFileSync(path.join(__dirname, 'marcas.js'), 'utf8');
// as cenas do menu de jogos (app/capas) entram na página, porque o app instalado abre um arquivo só
const pasta = path.join(__dirname, 'capas'), capas = fs.readdirSync(pasta).filter(f => f.endsWith('.webp')).sort().map(f => '.cp-' + path.basename(f, '.webp') + '{background-image:url(data:image/webp;base64,' + fs.readFileSync(path.join(pasta, f)).toString('base64') + ')}').join('\n');
const pronto = fonte.replace('/*PEERJS*/', () => peer).replace('/*CAPAS*/', () => capas).replace('/*QRCODE*/', () => qr).replace('/*MARCAS*/', () => marcas);
const versao = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).version;
if (!pronto.includes("const APP_VERSION='" + versao + "'")) { console.error('A versão de app/package.json (' + versao + ') não bate com APP_VERSION.'); process.exit(1); }
// uma página por jogo, para o convite mandado no WhatsApp ou no Discord mostrar o jogo; ela só leva para a sala
const SITE = 'https://brunoro7-cc.github.io/telao/', J = (nome, re) => { const m = re.exec(fonte); if (!m) { console.error('Não achei ' + nome); process.exit(1); } return new Function('return {' + m[1] + '}')(); };
const nomes = J('GAME_NAMES', /const GAME_NAMES=\{([^}]*)\}/), urls = J('JOGO_URL', /const JOGO_URL=\{([^}]*)\}/), paginas = Object.keys(nomes).map(v => [path.join(raiz, 'docs', 'j', urls[v] + '.html'), `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Bora jogar ${nomes[v]}?</title>
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Telão">
<meta property="og:title" content="Bora jogar ${nomes[v]}?"><meta property="og:description" content="A turma está te chamando no Telão. Abre no navegador, sem instalar nada.">
<meta property="og:image" content="${SITE}j/${urls[v]}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script>location.replace('../telao.html?jogo=${urls[v]}' + location.hash)</script>
<style>body{background:#2e0410;color:#f4e9dc;font:18px system-ui;text-align:center;padding:20vh 20px}a{color:#f5b041}</style></head>
<body><p>Abrindo o Telão…</p><p><a href="../telao.html">Abrir o Telão</a></p></body></html>
`]);
if (process.argv.includes('--conferir')) {
  for (const [f, t] of paginas) if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== t) { console.error(path.relative(raiz, f) + ' está velho. Rode: node app/montar.js'); process.exit(1); }
  if (fs.readFileSync(saida, 'utf8') !== pronto) { console.error('docs/telao.html está velho. Rode: node app/montar.js'); process.exit(1); }
  console.log('docs/telao.html confere com a fonte, versão ' + versao + '.');
} else { fs.mkdirSync(path.join(raiz, 'docs', 'j'), { recursive: true }); for (const [f, t] of paginas) fs.writeFileSync(f, t); fs.writeFileSync(saida, pronto); console.log('docs/telao.html montado, versão ' + versao + '.'); }
