// Monta docs/telao.html a partir de app/telao.src.html, com o PeerJS dentro. Uso: node app/montar.js [--conferir]
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), saida = path.join(raiz, 'docs', 'telao.html');
const fonte = fs.readFileSync(path.join(__dirname, 'telao.src.html'), 'utf8');
const peer = fs.readFileSync(path.join(raiz, 'testes', 'node_modules', 'peerjs', 'dist', 'peerjs.min.js'), 'utf8').replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n\n');
const pronto = fonte.replace('/*PEERJS*/', () => peer);
const versao = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).version;
if (!pronto.includes("const APP_VERSION='" + versao + "'")) { console.error('A versão de app/package.json (' + versao + ') não bate com APP_VERSION.'); process.exit(1); }
if (process.argv.includes('--conferir')) {
  if (fs.readFileSync(saida, 'utf8') !== pronto) { console.error('docs/telao.html está velho. Rode: node app/montar.js'); process.exit(1); }
  console.log('docs/telao.html confere com a fonte, versão ' + versao + '.');
} else { fs.writeFileSync(saida, pronto); console.log('docs/telao.html montado, versão ' + versao + '.'); }
