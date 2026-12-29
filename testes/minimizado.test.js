// A chamada com o navegador minimizado. O Chromium não imita o iPhone nem segura os timers por aqui, então cada caso recria a regra que derrubava a chamada.
const roda = require('./lib/teste'), assert = require('assert'); const { espera, ate, naSala } = require('./lib/sala');
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.3.1 Mobile/15E148 Safari/604.1';
// recarrega a página com o script posto antes de tudo
const prepara = async (p, fn, arg) => { await p.addInitScript(fn, arg); await p.reload(); };
const entra = async (p, cod) => { await p.fill('#joinCode', cod); await p.click('#join'); };

roda('minimizado', {
  'iPhone: a voz sai por um elemento de áudio, que o Safari não cala em segundo plano': async b => {
    // o Safari interrompe o AudioContext ligado em ctx.destination quando o app vai para segundo plano
    const [ana] = await b.sala(['Ana']), cod = await ana.evaluate(() => document.getElementById('code').dataset.v);
    const p = await b.pessoa('Beto', { contexto: { userAgent: IPHONE } });
    await prepara(p, () => {
      window.__direto = 0; window.__tocando = [];
      const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode) window.__direto++; return c.call(this, d, ...a); };
      const t = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (!window.__tocando.includes(this)) window.__tocando.push(this); return t.call(this); };
    });
    await entra(p, cod); await ate(async () => await naSala(p) === 2 && await p.evaluate(() => window.__telao.voices.size === 1), 20000, 'voz de Ana');
    assert.equal(await p.evaluate(() => window.__direto), 0, 'algo ainda toca direto em ctx.destination');
    // a voz de Ana (o apito do microfone de mentira) chega ao elemento que toca com som
    await ate(() => p.evaluate(async () => {
      const el = window.__tocando.find(e => !e.muted && !e.paused && e.srcObject); if (!el) return false;
      const c = window.__m || (window.__m = new AudioContext()); const an = window.__an || (window.__an = (() => { const a = c.createAnalyser(); c.createMediaStreamSource(el.srcObject).connect(a); return a; })());
      const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); return d.some(x => Math.abs(x) > .01);
    }), 15000, 'som de Ana no elemento de áudio');
    // o sistema pausou o som (uma ligação, por exemplo): ele volta sozinho
    await p.evaluate(() => window.__tocando.find(e => !e.muted && e.srcObject).pause());
    await ate(() => p.evaluate(() => window.__tocando.some(e => !e.muted && e.srcObject && !e.paused)), 5000, 'som voltar depois da pausa');
  },
  'timers presos: o microfone segue abrindo na hora e ninguém cai da sala': async b => {
    const [ana] = await b.sala(['Ana']), cod = await ana.evaluate(() => document.getElementById('code').dataset.v);
    const p = await b.pessoa('Beto');
    await prepara(p, () => { // navegador minimizado: os timers da página quase param, os de um worker não
      const si = window.setInterval; window.setInterval = (f, ms, ...a) => si(f, Math.max(ms || 0, 30000), ...a);
      window.__leituras = 0; const g = AnalyserNode.prototype.getFloatTimeDomainData; AnalyserNode.prototype.getFloatTimeDomainData = function (d) { if (this.fftSize === 1024) window.__leituras++; return g.call(this, d); };
    });
    await entra(p, cod); await ate(async () => await naSala(p) === 2, 20000, 'Beto na sala');
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    const n = await p.evaluate(() => window.__leituras); await espera(2000); const m = await p.evaluate(() => window.__leituras);
    assert(m - n > 20, 'o microfone só foi conferido ' + (m - n) + ' vezes em 2 s');
    await espera(12000);
    assert.equal(await naSala(ana), 2, 'Beto caiu da sala');
    assert(!(await ana.evaluate(() => document.getElementById('msgs').textContent)).includes('caiu'), 'Beto caiu e voltou');
  }
});
