// 1.70.0: a transmissão em outra janela, para jogar e assistir ao mesmo tempo.
const roda = require('./lib/teste'), assert = require('assert'); const { ate } = require('./lib/sala');
const transmite = (p, cor) => p.evaluate(cor => { navigator.mediaDevices.getDisplayMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); let n = 0; setInterval(() => { x.fillStyle = cor; x.fillRect(0, 0, 640, 360); x.fillStyle = '#fff'; x.fillRect(n++ % 600, 170, 40, 20); }, 50); return c.captureStream(20); }; document.getElementById('share').click(); }, cor);
const eu = p => p.evaluate(() => window.__telao.me.id);
// o que está na outra janela: cor no canto da imagem, botões e aviso
const ve = p => p.evaluate(() => { const w = window.__telao.Janela.w; if (!w || w.closed) return null; const d = w.document, v = d.querySelector('video'); let cor = ''; if (v && v.videoWidth) { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(v, 0, 0, 20, 20, 0, 0, 1, 1); const q = x.getImageData(0, 0, 1, 1).data; cor = q[0] > 120 ? 'vermelho' : q[2] > 120 ? 'azul' : '?'; } return { cor, t: v && v.currentTime, mudo: v && v.muted, quem: [...d.querySelectorAll('#quem button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')), aviso: d.getElementById('aviso').textContent, titulo: d.title }; });
const pedido = (p, de) => p.evaluate(id => window.__telao.pedi.get(id) && window.__telao.pedi.get(id).v, de);
const caso = comum => async b => {
  const [a, c, d] = await b.sala(['Ana', 'Beto', 'Caio']); if (comum) await a.evaluate(() => { delete window.documentPictureInPicture; });
  await a.evaluate(() => abreJogo('tijoloView')); assert(!await a.isVisible('#tijoloView .gtransm'), 'botão sem ninguém transmitindo');
  await transmite(c, '#d02020'); const bt = a.locator('#tijoloView .gtransm'); await bt.waitFor({ state: 'visible', timeout: 20000 });
  const B = await eu(c), C = await eu(d); await ate(async () => await pedido(a, B) === 'p', 8000, 'com o jogo por cima, imagem pequena');
  await bt.click(); await ate(async () => { const v = await ve(a); return v && v.cor === 'vermelho'; }, 10000, 'imagem na outra janela'); assert(await a.isVisible('#tijoloView'), 'o jogo saiu da tela');
  const t0 = (await ve(a)).t; await ate(async () => (await ve(a)).t > t0 + .3, 5000, 'imagem andando'); assert((await ve(a)).mudo, 'som em dobro');
  await ate(async () => await pedido(a, B) === 'g', 4000, 'imagem grande para a janela'); assert.match((await ve(a)).titulo, /Beto/); assert.equal(await bt.textContent(), 'Fechar transmissão');
  // segunda pessoa transmitindo: escolhe na janela, e o som acompanha
  await transmite(d, '#2020d0'); await ate(async () => (await ve(a)).quem.length === 2, 20000, 'os dois nomes'); assert.deepEqual((await ve(a)).quem, ['Beto*', 'Caio']);
  await a.evaluate(() => [...window.__telao.Janela.w.document.querySelectorAll('#quem button')].find(x => x.textContent === 'Caio').click()); await ate(async () => (await ve(a)).cor === 'azul', 10000, 'trocar para Caio');
  assert.deepEqual(await a.evaluate(l => l.map(i => window.__telao.telas.get(i).el.muted), [B, C]), [true, false]); await ate(async () => await pedido(a, B) === 'p' && await pedido(a, C) === 'g', 4000, 'tamanhos trocados');
  // as teclas apertadas na janela chegam ao jogo; o volume dela é o mesmo do Telão
  const r = await a.evaluate(() => { const w = window.__telao.Janela.w, l = []; addEventListener('keydown', e => l.push(e.code)); w.document.body.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'ArrowLeft', key: 'ArrowLeft', bubbles: true })); const v = w.document.querySelector('input'); v.value = 30; v.dispatchEvent(new w.Event('input')); return [l, window.__telao.S.streamVol, document.getElementById('streamVolBar').value]; }); assert.deepEqual(r, [['ArrowLeft'], 30, '30']);
  // quem está na janela para: passa para o outro; sem ninguém, avisa; quando alguém volta, a imagem volta
  await d.click('#stop'); await ate(async () => (await ve(a)).cor === 'vermelho', 10000, 'voltar para Beto'); await c.click('#stop'); await ate(async () => /Ninguém está transmitindo/.test((await ve(a)).aviso), 10000, 'aviso'); assert(await bt.isVisible(), 'sem botão para fechar');
  await c.click('#share'); await ate(async () => { const v = await ve(a); return v.cor === 'vermelho' && !v.aviso; }, 20000, 'a imagem voltar');
  await bt.click(); await ate(async () => !await ve(a), 4000, 'fechar'); await ate(async () => await bt.textContent() === 'Ver transmissão' && await pedido(a, B) === 'p', 4000, 'voltar ao normal');
  // fechada pelo X da própria janela, e sair da sala leva a janela junto
  await bt.click(); await ate(async () => { const v = await ve(a); return v && v.cor; }, 10000, 'abrir de novo'); await a.evaluate(() => window.__telao.Janela.w.close()); await ate(async () => await bt.textContent() === 'Ver transmissão', 4000, 'perceber o X');
  if (comum) { await bt.click(); await ate(() => a.context().pages().length === 2, 5000, 'janela comum'); await a.reload(); await ate(() => a.context().pages().length === 1, 5000, 'a janela fechar junto'); }
};
roda('janela', {
  'joga e assiste: a transmissão abre em outra janela, troca de pessoa e volta sozinha': caso(false),
  'sem a janela que fica na frente, usa uma janela comum e ela fecha junto com o Telão': caso(true),
  'celular: o botão do jogo fica atrás dos três pontinhos e usa o vídeo flutuante do aparelho': async b => {
    const ios = { viewport: { width: 390, height: 780 }, contexto: { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' } };
    const [a, p] = await b.sala(['Ana', 'Beto'], ios); await p.evaluate(() => { HTMLVideoElement.prototype.requestPictureInPicture = async function () { window.__flutua = this; return {}; }; });
    await a.evaluate(() => { const s = document.getElementById('share'); s.classList.remove('hidden'); s.disabled = false; }); await transmite(a, '#d02020'); await ate(() => p.evaluate(() => window.__telao.telas.size), 20000, 'transmissão'); await p.evaluate(() => abreJogo('tijoloView'));
    await p.tap('#tijoloView .gmenu'); await p.tap('#tijoloView .gtransm'); assert(await p.evaluate(() => window.__flutua === [...window.__telao.telas.values()][0].el));
  },
});
