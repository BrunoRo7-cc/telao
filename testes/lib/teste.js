// Corredor de testes bem pequeno: cada arquivo abre a própria bancada e roda os casos em ordem.
const { Bancada } = require('./sala');
module.exports = function roda(nome, casos) {
  (async () => {
    const filtro = process.env.CASO; let ruins = 0;
    for (const [titulo, fn] of Object.entries(casos)) {
      if (filtro && !titulo.includes(filtro)) continue;
      const t0 = Date.now(), b = await Bancada.abre();
      try {
        await fn(b);
        const erros = b.gente.flatMap(p => p.erros.map(e => p.nome + ': ' + e)); if (erros.length) throw new Error('erros na página:\n' + erros.slice(0, 4).join('\n'));
        console.log('ok     ' + nome + ' · ' + titulo + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
      } catch (e) {
        ruins++; console.log('FALHOU ' + nome + ' · ' + titulo + '\n' + String(e.stack || e).split('\n').slice(0, 8).join('\n'));
        for (const p of b.gente) if (p.erros.length) console.log('  ' + p.nome + ': ' + p.erros.slice(0, 3).join(' | '));
      }
      await b.fecha();
    }
    process.exit(ruins ? 1 : 0);
  })().catch(e => { console.error(e); process.exit(1); });
};
