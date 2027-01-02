// Roda os casos três de cada vez, cada um no próprio processo. Os de tempo real rodam sozinhos no fim, porque máquina cheia atrapalha a medida.
// Quem falha tem uma segunda chance, sozinho; se passar, aparece em "passou na segunda". Uso: npm test [-- pedaço-do-nome]
const SOZINHO = /Pavio Curto: sem travas|Tijolada: raquete|Buraqueira: a mesma partida/; // medem atraso e travadas
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const so = process.argv[2] || '', fila = [];
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort())
  for (const m of fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/^  '([^']+)': async/gm)) if ((f + ' ' + m[1]).includes(so)) fila.push([f, m[1]]);
// PARTE=2/5 roda só a segunda de cinco partes. Reparte por ordem, então cada teste cai em uma parte e só uma, e teste novo entra sozinho.
if (process.env.PARTE) {
  const [k, n] = process.env.PARTE.split('/').map(Number), todos = fila.length;
  if (!(Number.isInteger(k) && Number.isInteger(n) && k >= 1 && k <= n)) { console.error('PARTE inválida: ' + process.env.PARTE); process.exit(1); }
  const em = [...fila.filter(x => !SOZINHO.test(x[1])), ...fila.filter(x => SOZINHO.test(x[1]))];
  fila.length = 0; fila.push(...em.filter((_, i) => i % n === k - 1));
  console.log('Parte ' + k + ' de ' + n + ': ' + fila.length + ' dos ' + todos + ' testes');
}
if (process.env.LISTAR) { for (const x of fila) console.log(x.join(' · ')); process.exit(0); }
const total = fila.length, ruins = [], segunda = [], t0 = Date.now();
if (!total) { console.error('Nenhum teste encontrado.'); process.exit(1); }
const roda = x => new Promise(res => {
  const p = spawn(process.execPath, [path.join(__dirname, x[0])], { env: { ...process.env, CASO: x[1] } }); let s = '';
  const h = setTimeout(() => { s += 'FALHOU ' + x[1] + ': passou de 3 minutos\n'; p.kill('SIGKILL'); }, 180000);
  p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d);
  p.on('close', c => { clearTimeout(h); process.stdout.write(s); res(!c && /^ok /m.test(s)); });
});
const leva = async (l, juntos) => { const f = [...l], mal = []; await Promise.all(Array.from({ length: juntos }, async () => { for (let x; (x = f.shift());) if (!await roda(x)) mal.push(x); })); return mal; };
(async () => {
  const mal = [...await leva(fila.filter(x => !SOZINHO.test(x[1])), +process.env.JUNTOS || 3), ...await leva(fila.filter(x => SOZINHO.test(x[1])), 1)];
  if (mal.length && mal.length <= total / 5 + 1 && !process.env.SEM_SEGUNDA) { console.log('\nSegunda chance, um de cada vez:'); for (const x of mal) (await roda(x) ? segunda : ruins).push(x[1]); } else ruins.push(...mal.map(x => x[1]));
  console.log('\n' + (total - ruins.length) + ' de ' + total + ' passaram em ' + Math.round((Date.now() - t0) / 1000) + ' s');
  if (segunda.length) { console.log('Passou na segunda (vale olhar se repetir):\n- ' + segunda.join('\n- ')); if (process.env.GITHUB_ACTIONS) for (const x of segunda) console.log('::warning::Passou na segunda: ' + x); }
  if (ruins.length) { console.log('Falharam:\n- ' + ruins.join('\n- ')); process.exit(1); }
})();
