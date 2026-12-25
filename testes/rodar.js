// Roda todos os casos, três de cada vez, cada um no próprio processo. Uso: npm test [-- pedaço-do-nome]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const so = process.argv[2] || '', fila = [];
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort())
  for (const m of fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/^  '([^']+)': async/gm)) if ((f + ' ' + m[1]).includes(so)) fila.push([f, m[1]]);
const total = fila.length, ruins = [], t0 = Date.now();
if (!total) { console.error('Nenhum teste encontrado.'); process.exit(1); }
function proximo() {
  const x = fila.shift(); if (!x) return Promise.resolve();
  return new Promise(res => {
    const p = spawn(process.execPath, [path.join(__dirname, x[0])], { env: { ...process.env, CASO: x[1] } }); let s = '';
    const h = setTimeout(() => { s += 'FALHOU ' + x[1] + ': passou de 3 minutos\n'; p.kill('SIGKILL'); }, 180000);
    p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d);
    p.on('close', c => { clearTimeout(h); process.stdout.write(s); if (c || !/^ok /m.test(s)) ruins.push(x[1]); res(proximo()); });
  });
}
const juntos = +process.env.JUNTOS || 3;
Promise.all(Array.from({ length: juntos }, proximo)).then(() => { console.log('\n' + (total - ruins.length) + ' de ' + total + ' passaram em ' + Math.round((Date.now() - t0) / 1000) + ' s'); if (ruins.length) { console.log('Falharam:\n- ' + ruins.join('\n- ')); process.exit(1); } });
