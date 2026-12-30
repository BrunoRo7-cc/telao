// aviso de versão nova no navegador e no ícone do celular
const roda = require('./lib/teste'), assert = require('assert'), fs = require('fs'); const { espera, PAGINA } = require('./lib/sala');
const html = fs.readFileSync(PAGINA, 'utf8'), nova = html.replace(/const APP_VERSION='[\d.]+'/, "const APP_VERSION='99.0.0'");
const CEL = { viewport: { width: 390, height: 664 }, contexto: { hasTouch: true, isMobile: true } };
// "publica" outra versão no mesmo endereço, com a página já aberta
const publica = (p, corpo) => p.route(u => u.pathname === '/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: corpo }));
const versao = p => p.evaluate(() => { document.getElementById('aboutDlg').open || document.querySelector('[data-ab]').onclick(); const v = document.getElementById('abVer').textContent; document.getElementById('aboutDlg').close(); return v; });
const volta = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

roda('versao', {
  'versão nova: avisa na entrada do celular, atualiza e guarda o convite': async b => {
    const p = await b.pessoa('Ana', { ...CEL, hash: '#sala-ABC234' }); await publica(p, nova);
    await p.waitForSelector('#updBar:visible', { timeout: 8000 }); assert.match(await p.textContent('#updBar'), /^Saiu a versão 99\.0\.0 do Telão\.AtualizarDepois$/);
    const q = await p.locator('#updBar').boundingBox(); assert(q.x >= 0 && q.x + q.width <= 390, 'aviso fora da tela'); if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '-versao.png' });
    await Promise.all([p.waitForEvent('load'), p.click('#updBar .main')]); assert.equal(await versao(p), '99.0.0'); assert.equal(await p.inputValue('#joinCode'), 'ABC234'); assert.equal(await p.inputValue('#nick'), 'Ana');
    await espera(4000); assert(!await p.isVisible('#updBar'), 'avisou de novo depois de atualizar');
  },
  'versão nova: não incomoda na sala, respeita Depois e fica quieto sem novidade ou sem internet': async b => {
    const p = await b.pessoa('Ana', CEL); await espera(4000); assert(!await p.isVisible('#updBar'), 'avisou a mesma versão');
    const s = await b.pessoa('Beto', CEL); await publica(s, nova); await s.waitForSelector('#updBar:visible', { timeout: 8000 }); await s.click('#create'); await s.waitForSelector('#room:visible'); assert(!await s.isVisible('#updBar'), 'aviso dentro da sala');
    await Promise.all([s.waitForEvent('load'), s.evaluate(() => document.getElementById('leave').click())]); assert.equal(await versao(s), '99.0.0');
    const d = await b.pessoa('Caio', CEL); await publica(d, nova); await d.waitForSelector('#updBar:visible', { timeout: 8000 }); await d.click('#updBar .ghost'); assert(!await d.isVisible('#updBar'));
    await d.evaluate(() => { const n = Date.now; Date.now = () => n() + 6e5; }); await volta(d); await espera(1000); assert(!await d.isVisible('#updBar'), 'insistiu depois do Depois');
    // sem internet na primeira olhada: avisa quando a pessoa volta para o Telão
    const o = await b.pessoa('Duda', CEL); await o.context().setOffline(true); await espera(4000); assert(!await o.isVisible('#updBar')); await o.context().setOffline(false); await publica(o, nova); await volta(o); await o.waitForSelector('#updBar:visible', { timeout: 5000 });
  },
});
