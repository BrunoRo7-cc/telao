// 1.28.0: apontar e rabiscar, reações, sala fixa, convite com QR code e teclas com outro programa na frente (com um app do Windows de mentira).
const roda = require('./lib/teste'), assert = require('assert'); const { ate, espera, naSala, PAGINA } = require('./lib/sala'); const { PERFIS } = require('./lib/rede');
const manda = (p, m) => p.evaluate(m => window.__telao.T.toHost(m), m);
const foto = async (p, n) => { if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '-' + n + '.png' }); };
const transmite = p => p.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = '#28' + (Date.now() % 90 + 10) + '40'; x.fillRect(0, 0, 640, 360); }, 50); return c.captureStream(20); }; document.getElementById('share').click(); });
const riscos = (p, dono) => p.evaluate(d => { const i = window.__telao.telas.get(d); return i ? i.ap.m.riscos : -1; }, dono), eu = p => p.evaluate(() => window.__telao.me.id);
// pontos pintados na camada de marcas, e o centro deles em fração da imagem
const tinta = (p, dono) => p.evaluate(d => { const s = window.__telao.telas.get(d), c = s.ap.cv, k = devicePixelRatio, a = s.ap.area(c.clientWidth, c.clientHeight), D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, X = 0, Y = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 200) { const q = (i - 3) / 4; n++; X += q % c.width; Y += q / c.width | 0; } return { n, x: (X / n / k - a.x) / a.w, y: (Y / n / k - a.y) / a.h }; }, dono);
const NATIVO = () => { window.__n = { teclas: [], marcas: [], fim: 0 }; const nada = () => {}; window.telaoNative = { platform: 'win32', version: async () => '1.28.0', sources: async () => [{ id: 'screen:0:0', name: 'Tela 1', kind: 'screen', display: '77', thumb: '', icon: null }], startAudio: async () => ({ ok: false, error: 'teste' }), stopAudio: async () => {}, onPcm: nada, onAudioEnded: nada, onUpdate: nada, onFault: nada, checkUpdate: async () => null,
  teclas: async l => { __n.teclas.push(l); }, onTecla: f => { __n.tecla = f; }, marca: (t, m) => __n.marcas.push([t, m]), marcaFim: () => { __n.fim++; } }; };

roda('novidades', {
  'apontar: todo mundo vê no lugar certo, o risco some e quem transmite pode proibir': async b => {
    const g = await b.sala(['Ana', 'Beto', 'Caio'], { rede: b.rede(PERFIS.comum) }), [a, c, d] = g; await transmite(c); const dono = await eu(c);
    for (const p of [a, d]) await p.waitForSelector('#mainBox .scrap:not(.hidden)', { state: 'attached', timeout: 20000 }); assert(await c.evaluate(() => document.querySelector('.scrap').classList.contains('hidden')), 'quem transmite não aponta na própria tela');
    await d.hover('#mainBox .scr'); await d.click('#mainBox .scrap'); const r = await d.locator('#mainBox .marcas').boundingBox(), w = Math.min(r.width, r.height * 16 / 9), h = w * 9 / 16, X = f => r.x + r.width / 2 + (f - .5) * w, Y = f => r.y + r.height / 2 + (f - .5) * h;
    await d.mouse.move(X(.2), Y(.6)); await d.mouse.down(); await d.mouse.move(X(.4), Y(.6), { steps: 12 }); await d.mouse.up();
    for (const p of g) { await ate(async () => await riscos(p, dono) === 1, 8000, 'risco em ' + p.nome); }
    await ate(async () => { for (const p of g) { const t = await tinta(p, dono); if (!(t.n > 100 && Math.abs(t.x - .31) < .05 && Math.abs(t.y - .61) < .05)) throw new Error(p.nome + JSON.stringify(t)); } return true; }, 6000, 'risco no lugar');
    await foto(a, 'apontar'); assert.equal(await d.evaluate(() => document.fullscreenElement), null, 'o clique para rabiscar não pode trocar de tela');
    await d.keyboard.press('Escape'); assert.equal(await d.evaluate(() => window.__telao.aponta.ativo), null, 'Esc'); for (const p of g) await ate(async () => await riscos(p, dono) === 0 && !(await tinta(p, dono)).n, 14000, 'sumir em ' + p.nome);
    await d.hover('#mainBox .scr'); await d.click('#mainBox .scrap'); await c.click('#shareOptBtn'); await c.click('#deixaRab'); await ate(() => d.evaluate(() => !window.__telao.aponta.ativo && document.querySelector('.scrap').classList.contains('hidden')), 8000, 'proibir');
    await d.evaluate(s => window.__telao.T.toHost({ t: 'ap', s, p: [1, 1, 9, 9], d: 1, i: 9 }), dono); await d.evaluate(s => window.__telao.T.toHost({ t: 'ap', s: window.__telao.roster[0].id, p: [1, 1], d: 1, i: 9 }), dono); await espera(700); for (const p of g) assert.equal(await riscos(p, dono), 0, 'passou por cima da proibição em ' + p.nome);
    await c.click('#deixaRab'); await d.waitForSelector('#mainBox .scrap:not(.hidden)', { state: 'attached', timeout: 8000 }); await c.keyboard.press('Escape'); await c.click('#stop'); await ate(() => d.evaluate(() => !document.querySelector('.scr')), 8000, 'fim');
  },
  'reações: chegam com o nome, por cima do jogo, e têm limite': async b => {
    const [a, c] = await b.sala(['Ana', 'Beto']); await a.evaluate(() => document.querySelector('#gamesDlg [data-game=stopView]').onclick());
    await c.click('#rxBtn'); await c.click('#rxOpts button:nth-child(2)'); await a.waitForSelector('.rx', { timeout: 5000 }); assert.equal(await a.textContent('.rx'), '😂Beto'); assert.equal(await c.textContent('.rx'), '😂Você'); await espera(500); await foto(a, 'reacao'); await foto(c, 'reacao-menu');
    assert(await a.evaluate(() => +getComputedStyle(document.getElementById('rxLayer')).zIndex > +getComputedStyle(document.getElementById('stopView')).zIndex));
    await c.evaluate(() => { for (let i = 0; i < 40; i++) window.__telao.T.toHost({ t: 'rx', e: 0 }); window.__telao.T.toHost({ t: 'rx', e: 99 }); }); await espera(900); assert(await a.evaluate(() => document.querySelectorAll('.rx').length) <= 7, 'sem limite'); await ate(() => a.evaluate(() => !document.querySelector('.rx')), 6000, 'sumir');
  },
  'sala fixa: convite leva o nome, fica na entrada e quem chega primeiro abre': async b => {
    const [a] = await b.sala(['Ana']), cod = await a.evaluate(() => document.getElementById('code').dataset.v); await a.click('#fixBtn'); await a.fill('#fixNome', 'Turma de sexta & cia'); await foto(a, 'fixar'); await a.click('#fixForm .main'); assert.equal(await a.textContent('#fixBtn'), 'Sala fixa: Turma de sexta & cia');
    await a.click('#copyCode'); const txt = await a.evaluate(() => navigator.clipboard.readText()); assert(txt.includes('#turma-' + cod + '-Turma%20de%20sexta%20%26%20cia'), txt); await foto(a, 'sala');
    await a.click('#leave'); await a.waitForSelector('#fixas .fxgo:visible'); assert(!await a.isVisible('#lastRoom'), 'a mesma sala apareceu duas vezes'); assert.equal(await a.textContent('.fxgo'), 'Entrar em Turma de sexta & cia'); await foto(a, 'entrada');
    // ninguém na sala: o Beto chega pelo convite, a sala abre e fica salva para ele
    const c = await b.pessoa('Beto', { hash: '#turma-' + cod + '-Turma%20de%20sexta%20%26%20cia' }); await c.click('#join'); await ate(() => c.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 20000, 'abrir'); assert.equal(await c.textContent('#fixBtn'), 'Sala fixa: Turma de sexta & cia');
    await a.click('.fxgo'); await ate(async () => await naSala(a) === 2 && await naSala(c) === 2, 20000, 'os dois na sala'); await a.click('#fixBtn'); await a.click('#fixTira'); assert.equal(await a.textContent('#fixBtn'), 'Fixar sala');
    await c.click('#leave'); await c.waitForSelector('#fixas .linkbtn:visible'); await c.click('#fixas .linkbtn'); assert(!await c.isVisible('#fixas')); assert(await c.isVisible('#lastRoom'));
  },
  'convite: o QR code leva o link certo, some com o código escondido, e o app do Windows também tem link': async b => {
    const [a] = await b.sala(['Ana']), cod = await a.evaluate(() => document.getElementById('code').dataset.v); await a.click('#qrBtn'); const l = await a.textContent('#convLink'); assert.equal(l, 'http://127.0.0.1:' + b.porta + '/#sala-' + cod); await foto(a, 'qr');
    const lido = await a.evaluate(async () => { if (!('BarcodeDetector' in window)) return null; try { return (await new BarcodeDetector({ formats: ['qr_code'] }).detect(document.getElementById('qrCv')))[0]?.rawValue; } catch { return null; } }); if (lido) assert.equal(lido, l); assert(await a.evaluate(() => document.getElementById('qrCv').width > 200));
    if (process.env.FOTO) require('fs').writeFileSync(process.env.FOTO + '-qr.txt', l);
    await a.click('#convClose'); await a.click('#codeEye'); await a.click('#qrBtn'); assert(!await a.isVisible('#qrBox')); assert.equal(await a.textContent('#convLink'), ''); await a.click('#convMostra'); assert(await a.isVisible('#qrBox')); await a.click('#convClose');
    const n = await b.pessoa('Lia', { url: require('url').pathToFileURL(PAGINA).href }); await n.click('#create'); await n.waitForSelector('#qrBtn:visible'); assert.match(await n.evaluate(() => window.__telao.linkSala()), /^https:\/\/brunoro7-cc\.github\.io\/telao\/telao\.html#sala-[A-Z0-9]{6}$/);
  },
  'app do Windows: falar e mudo com outro programa na frente, e o rabisco sobre a tela transmitida': async b => {
    const [a] = await b.sala(['Ana']), cod = await a.evaluate(() => document.getElementById('code').dataset.v), p = await b.pessoa('Beto'); await p.addInitScript(NATIVO); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('telao-set') || '{}'); s.mode = 'ptt'; localStorage.setItem('telao-set', JSON.stringify(s)); }); await p.reload();
    await espera(700); assert.deepEqual(await p.evaluate(() => __n.teclas), [[]], 'olhou o teclado fora da sala'); await p.fill('#joinCode', cod); await p.click('#join'); await ate(async () => await naSala(p) === 2, 20000, 'entrar');
    await ate(() => p.evaluate(() => __n.teclas.at(-1).length === 3), 3000, 'pedir teclas'); assert.deepEqual(await p.evaluate(() => __n.teclas.at(-1)), [{ id: 'ptt', c: 'KeyV' }, { id: 'mic', c: 'Ctrl+Shift+KeyM' }, { id: 'deaf', c: 'Ctrl+Shift+KeyD' }]);
    const fala = () => p.evaluate(() => window.__telao.pttDown), foco = v => p.evaluate(v => { document.hasFocus = () => v; if (!v) dispatchEvent(new Event('blur')); }, v), t = (id, on) => p.evaluate(x => __n.tecla(x), { id, on });
    await foco(true); await t('ptt', true); assert(!await fala(), 'na frente quem cuida é a página'); await t('ptt', false); await foco(false); await t('ptt', true); assert(await fala()); await t('ptt', false); await ate(async () => !await fala(), 2000, 'soltar');
    await foco(true); await p.keyboard.down('KeyV'); await t('ptt', true); assert(await fala()); await foco(false); assert(await fala(), 'trocar de janela segurando a tecla cortou a fala'); await t('ptt', false); await ate(async () => !await fala(), 2000, 'soltar fora'); await p.keyboard.up('KeyV');
    const mudo = () => p.evaluate(() => window.__telao.me.muted); await t('mic', true); assert(await mudo()); await t('mic', false); assert(await mudo()); await t('mic', true); assert(!await mudo()); await foco(true); await t('mic', true); assert(!await mudo(), 'contou duas vezes');
    // atalho sem Ctrl ou Alt não vale fora, para não atrapalhar quem digita; e dá para desligar tudo
    await p.click('#setBtn'); await p.click('[data-atalho=mic]'); await p.keyboard.press('KeyB'); await ate(() => p.evaluate(() => __n.teclas.at(-1).map(x => x.id).join() === 'ptt,deaf'), 3000, 'tecla solta'); await p.locator('#fora').scrollIntoViewIfNeeded(); await foto(p, 'teclas'); await p.click('#fora'); await ate(() => p.evaluate(() => !__n.teclas.at(-1).length), 3000, 'desligar'); await p.click('#setClose');
    await p.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); setInterval(() => x.fillRect(0, 0, Math.random() * 640, 360), 50); return c.captureStream(20); }; document.getElementById('sysAudio').checked = false; });
    await p.click('#share'); await p.click('#pkScr'); await p.click('#pkList button'); await a.waitForSelector('#mainBox .scrap:not(.hidden)', { state: 'attached', timeout: 15000 }); await a.hover('#mainBox .scr'); await a.click('#mainBox .scrap'); const r = await a.locator('#mainBox .marcas').boundingBox(); await a.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await a.mouse.down(); await a.mouse.move(r.x + r.width / 2 + 40, r.y + r.height / 2, { steps: 5 }); await a.mouse.up();
    await ate(() => p.evaluate(() => __n.marcas.some(([t, m]) => t === '77' && m.d && m.name === 'Ana' && /^#|hsl|rgb/.test(m.cor))), 5000, 'marca na tela'); const f = await p.evaluate(() => __n.fim); await p.click('#stop'); assert(await p.evaluate(() => __n.fim) > f);
  },
  'celular: em pé e deitado a sala cabe na janela, o chat abre por cima e girar não perde nada': async b => {
    const pc = await b.pessoa('Ana'); await pc.click('#create'); const cod = await ate(() => pc.evaluate(() => document.getElementById('code').dataset.v), 8000, 'código'); await ate(() => pc.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala');
    const p = await b.pessoa('Beto', { viewport: { width: 390, height: 664 }, contexto: { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' } });
    await p.fill('#joinCode', cod); await p.tap('#join'); await ate(() => p.evaluate(() => document.querySelectorAll('#people .pr').length === 2), 20000, 'entrar');
    const mede = () => p.evaluate(() => { const v = document.querySelector('#view').getBoundingClientRect(), fora = [...document.querySelectorAll('#room button')].filter(e => { const r = e.getBoundingClientRect(); return r.width && e.checkVisibility() && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).map(e => e.id || e.textContent); return { alto: v.height / innerHeight, largo: v.width / innerWidth, rola: document.documentElement.scrollHeight - innerHeight, fora }; });
    const gira = async (width, height) => { await p.setViewportSize({ width, height }); await espera(200); };
    for (const [w, h] of [[390, 664], [360, 560], [844, 342], [667, 325]]) { await gira(w, h); const m = await mede(); assert(m.alto > (w > h ? .8 : .6) && m.largo > (w > h ? .75 : .99), w + ': ' + JSON.stringify(m)); assert(m.rola <= 0 && !m.fora.length, w + ': ' + JSON.stringify(m)); assert.equal(await p.isVisible('#share'), false, 'o celular não transmite'); }
    // a barra tem seis botões do mesmo tamanho; o resto mora em Mais e volta para a barra quando a janela cresce
    for (const [w, h] of [[430, 775], [390, 664], [375, 667], [360, 560], [320, 568], [844, 342]]) {
      await gira(w, h); const bt = await p.evaluate(() => [...document.querySelectorAll('#bar button.icon')].filter(e => e.checkVisibility()).map(e => { const r = e.getBoundingClientRect(); return { id: e.id, w: r.width, h: r.height, sobra: e.scrollWidth - e.clientWidth }; }));
      assert.deepEqual(bt.map(x => x.id).sort(), ['chatCel', 'deafBtn', 'full', 'maisBtn', 'micBtn', 'rxBtn']); assert(bt.every(x => x.w >= 44 && x.h >= 44 && x.sobra <= 0), w + ': ' + JSON.stringify(bt));
      await p.tap('#maisBtn'); for (const id of ['fxBtn', 'fixBtn', 'codeEye', 'setBtn']) assert(await p.isVisible('#maisDlg #' + id), w + ': falta ' + id); await foto(p, 'mais-' + w); await p.tap('#maisDlg #setBtn'); assert(await p.evaluate(() => document.getElementById('setDlg').open && !document.getElementById('maisDlg').open), w + ': configurações'); await p.evaluate(() => document.getElementById('setDlg').close());
    }
    await gira(1280, 800); assert(await p.isVisible('#bar #setBtn') && await p.isVisible('header #fixBtn') && !await p.isVisible('#maisBtn'), 'os botões não voltaram'); await gira(844, 342);
    await p.tap('#chatCel'); await p.fill('#chatIn', 'oi'); await gira(390, 664); assert.equal(await p.inputValue('#chatIn'), 'oi', 'girar apagou a mensagem'); await p.tap('#sendBtn'); await ate(() => pc.evaluate(() => /oi/.test(document.getElementById('msgs').textContent)), 5000, 'mensagem'); await p.tap('#chatClose');
    // todo jogo abre pelo menu com a tela de opções à vista: em pé, a do Rabisco ficava com altura zero
    for (const [w, h] of [[430, 775], [390, 664], [844, 342]]) { await gira(w, h);
      for (const v of ['gameView', 'stopView', 'cardView', 'pokerView', 'pavioView', 'tijoloView', 'quizView', 'buracoView']) {
        if (await p.isVisible('.gback:visible')) await p.tap('.gback:visible'); await p.tap('#gameBtn'); if (!await p.evaluate(v => document.querySelector('#gamesDlg [data-game=' + v + ']').getAttribute('aria-pressed') === 'true', v)) await p.tap('#gamesDlg [data-game=' + v + ']'); if (await p.evaluate(() => document.getElementById('gamesDlg').open)) await p.tap('#gmAbre');
        const go = p.locator('#' + v + ' .su-go').first(); if (v !== 'quizView' && v !== 'buracoView') await go.tap({ trial: true, timeout: 3000 }).catch(() => { throw new Error(v + ' não abriu em ' + w); });
        assert(await p.evaluate(v => { const e = document.querySelector('#' + v), a = [...e.querySelectorAll('.gwrap,.gpanel,.pkbody,.bvbody,#tjLobby,#qzLobby,#bqLobby')][0].getBoundingClientRect(); return a.height > 150 && a.right <= innerWidth + 1; }, v), v + ' sem altura em ' + w); if (v === 'gameView') await foto(p, 'rabisco-' + w);
      } }
    await gira(390, 664);
    // Rabisco: a lousa e o palpite aparecem juntos, sem abrir o chat
    await p.evaluate(() => document.querySelector('#gamesDlg [data-game=gameView]').onclick()); await pc.evaluate(() => document.querySelector('#gamesDlg [data-game=gameView]').onclick()); await manda(pc, { t: 'g-start' });
    await ate(async () => { for (const x of [pc, p]) await x.evaluate(() => { const e = document.querySelector('#gOverlay .row button'); if (e && !document.getElementById('gOverlay').classList.contains('hidden')) e.click(); }); return p.evaluate(() => document.getElementById('gOverlay').classList.contains('hidden')); }, 20000, 'desenhar');
    for (const [w, h] of [[390, 664], [844, 342]]) { await gira(w, h); const r = await p.evaluate(() => { const c = document.querySelector('#gameView .gwrap').getBoundingClientRect(), o = document.querySelector('#gPalpite:not(.hidden), #gTools:not(.hidden)').getBoundingClientRect(); return { w: c.width, h: c.height, livre: o.top >= c.bottom - 6 || o.left >= c.right - 6, dentro: o.top < innerHeight - 60 && o.left < innerWidth - 60 }; }); assert(r.w > 300 && r.h > 180 && r.livre && r.dentro, w + ': ' + JSON.stringify(r)); }
    if (await p.isVisible('#gPalpite')) { await p.fill('#gPalpite input', 'girafa'); await p.tap('#gPalpite button'); await ate(() => pc.evaluate(() => /girafa/.test(document.getElementById('msgs').textContent)), 5000, 'palpite'); }
  },
  'celular: iPhone com iOS 27 transmite a própria tela, e quem não pode vê o motivo': async b => {
    const iph = v => ({ viewport: { width: 390, height: 664 }, contexto: { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/' + v + ' Mobile/15E148 Safari/604.1' } });
    const pc = await b.pessoa('Ana'); await pc.click('#create'); const cod = await ate(() => pc.evaluate(() => document.getElementById('code').dataset.v), 8000, 'código'); await ate(() => pc.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala');
    const p = await b.pessoa('Beto', iph('27.1')); await p.fill('#joinCode', cod); await p.tap('#join'); await ate(async () => await naSala(p) === 2, 20000, 'entrar');
    // Desenhar mora em Mais e, sem ninguém transmitindo, diz o que falta
    await p.tap('#maisBtn'); assert(!await p.isVisible('#shareCel')); await foto(p, 'mais-desenhar'); await p.tap('#maisDlg #desBtn'); assert(/outra pessoa/.test(await p.textContent('#toast')));
    // tela em pé, como a do aparelho
    await p.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async o => { window.__pedido = o; const c = document.createElement('canvas'); c.width = 390; c.height = 844; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = '#28' + (Date.now() % 90 + 10) + '40'; x.fillRect(0, 0, 390, 844); }, 50); return window.__fluxo = c.captureStream(20); }; });
    for (const [w, h] of [[430, 775], [390, 664], [320, 568], [844, 342], [667, 325]]) { await p.setViewportSize({ width: w, height: h }); await espera(200); assert(await p.isVisible('#share'), w + ': sem Compartilhar'); await foto(p, 'iphone-' + w); const m = await p.evaluate(() => { const v = document.getElementById('view').getBoundingClientRect(); return { alto: v.height / innerHeight, sobra: [...document.querySelectorAll('#bar button[id]')].filter(e => e.checkVisibility()).filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 1; }).map(e => e.id) }; }); assert(m.alto > .5 && !m.sobra.length, w + ': ' + JSON.stringify(m)); }
    await p.setViewportSize({ width: 390, height: 664 }); await p.tap('#share'); await pc.waitForSelector('#mainBox .scr video', { timeout: 15000 });
    assert.deepEqual(await p.evaluate(() => window.__pedido), { video: true, audio: false }); await ate(() => pc.evaluate(() => { const v = document.querySelector('#mainBox video'); return v.videoHeight > v.videoWidth && v.videoWidth > 0; }), 15000, 'imagem em pé no computador');
    assert(await p.isVisible('.minhaTela') && await p.evaluate(() => getComputedStyle(document.querySelector('.scr video')).visibility === 'hidden'), 'espelho'); await foto(p, 'iphone-transmitindo');
    await p.tap('#shareOptBtn'); await p.selectOption('#quality', 'eco'); assert(!await p.isVisible('#sysAudio') && await p.isVisible('#deixaRab')); await foto(p, 'iphone-opcoes'); await p.evaluate(() => document.getElementById('shareOpts').hidePopover());
    await p.tap('#stop'); await ate(() => pc.evaluate(() => !document.querySelector('.scr')), 8000, 'parar'); assert(await p.isVisible('#share'));
    // o computador transmite: o botão Desenhar fica à vista na imagem, e o da folha Mais liga o mesmo desenho, mesmo com um jogo na frente
    await transmite(pc); const dono = await eu(pc); await p.waitForSelector('#mainBox .scrap:visible', { timeout: 20000 });
    for (const [w, h] of [[390, 664], [320, 568], [844, 342]]) { await p.setViewportSize({ width: w, height: h }); await espera(200); const r = await p.locator('#mainBox .scrap').boundingBox(); assert(r.height >= 44 && r.x >= 0 && r.x + r.width <= w, w + ': ' + JSON.stringify(r)); await foto(p, 'desenhar-' + w); }
    await p.setViewportSize({ width: 390, height: 664 }); await p.evaluate(() => document.querySelector('#gamesDlg [data-game=stopView]').onclick()); await p.waitForSelector('#stopView:visible');
    await p.tap('#maisBtn'); await p.tap('#maisDlg #desBtn'); assert.equal(await p.evaluate(() => window.__telao.aponta.ativo), dono); assert(await p.isVisible('#mainBox .marcas'));
    const r = await p.locator('#mainBox .marcas').boundingBox(); await p.mouse.move(r.x + r.width * .4, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + r.width * .6, r.y + r.height / 2, { steps: 8 }); await p.mouse.up(); await ate(async () => await riscos(pc, dono) === 1, 8000, 'risco no computador'); await foto(p, 'desenhando');
    await p.tap('#mainBox .scrap'); assert.equal(await p.evaluate(() => window.__telao.aponta.ativo), null);
    // quem não pode transmitir encontra o motivo em Mais
    const semTela = () => { delete MediaDevices.prototype.getDisplayMedia; };
    for (const [n, o, diz] of [['Caio', iph('26.4'), /iOS 27/], ['Duda', { ...iph('1'), contexto: { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36' } }, /Android/]]) {
      const q = await b.pessoa(n, o); await q.addInitScript(semTela); await q.reload(); await q.fill('#joinCode', cod); await q.tap('#join'); await q.waitForSelector('#maisBtn:visible', { timeout: 20000 }); assert(!await q.isVisible('#share')); await q.tap('#maisBtn'); await q.tap('#maisDlg #shareCel'); assert(diz.test(await q.textContent('#semShareTxt')) && await q.isVisible('#semShareDlg')); await foto(q, 'sem-' + n);
    }
  },
  'celular: o Pavio Curto anda e solta bomba com os controles de toque, nas duas posições': async b => {
    const p = await b.pessoa('Ana', { viewport: { width: 390, height: 664 }, contexto: { hasTouch: true, isMobile: true } }); await p.tap('#create'); await ate(() => p.evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala');
    await p.evaluate(() => document.querySelector('#gamesDlg [data-game=pavioView]').onclick()); await manda(p, { t: 'b-start' }); await ate(() => p.isVisible('#bvPad'), 8000, 'controles'); await espera(3500);
    const eu = () => p.evaluate(() => { const S = window.__pavio._test.S, q = S.players.find(x => x.name === 'Ana'); return { x: q.x, y: q.y, bombas: S.bombs.length }; });
    const dedo = (n, x, y) => p.evaluate(([n, x, y]) => { const e = document.getElementById('bvPad'), r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent(n, { pointerId: 5, bubbles: true, cancelable: true, buttons: 1, clientX: r.x + r.width * x, clientY: r.y + r.height * y })); }, [n, x, y]);
    for (const [w, h] of [[390, 664], [844, 342]]) {
      await p.setViewportSize({ width: w, height: h }); await espera(200); const c = await p.evaluate(() => { const a = document.getElementById('bvCv').getBoundingClientRect(), q = document.getElementById('bvPad').getBoundingClientRect(); return { alto: a.height, junto: a.left < q.right && a.right > q.left && a.top < q.bottom && a.bottom > q.top }; }); assert(c.alto > 230 && !c.junto, w + ': ' + JSON.stringify(c));
      const a = await eu(); await dedo('pointerdown', .95, .5); await espera(350); await dedo('pointerup', .5, .5); const d = await eu(); assert(d.x > a.x + .5, w + ': não andou ' + JSON.stringify([a, d])); await espera(300); const s1 = await eu(); await espera(300); assert.equal((await eu()).x, s1.x, 'soltou e não parou'); await dedo('pointerdown', .05, .5); await espera(450); await dedo('pointerup', .5, .5);
    }
    await p.tap('#bvBomba'); await ate(async () => (await eu()).bombas > 0, 1500, 'bomba');
  },
  'celular: o ícone da Tela de Início acompanha o tema claro ou escuro do aparelho': async b => {
    const p = await b.pessoa('Ana', { contexto: { colorScheme: 'dark' } });
    // o servidor dos testes só entrega a página, então o arquivo é conferido no disco (largura e altura no cabeçalho do PNG)
    const icone = async () => { const l = await p.evaluate(() => [...document.querySelectorAll('link[rel=apple-touch-icon]')].map(e => e.getAttribute('href'))); assert.equal(l.length, 1); const f = require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', l[0])); assert.deepEqual([f.readUInt32BE(16), f.readUInt32BE(20)], [180, 180]); return l[0]; };
    assert.equal(await icone(), 'icones/telao-escuro-180.png');
    await p.emulateMedia({ colorScheme: 'light' }); await ate(async () => await icone() === 'icones/telao-180.png', 3000, 'ícone claro');
  },
  'celular: instalar aparece no iPhone e a barra da sala cabe na tela': async b => {
    const p = await b.pessoa('Ana', { viewport: { width: 390, height: 760 }, contexto: { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' } });
    await p.tap('#instala'); assert(await p.isVisible('#instDlg')); await foto(p, 'instalar'); await p.tap('#instClose'); assert.equal(await p.evaluate(() => document.querySelector('link[rel=manifest]').getAttribute('href')), 'telao.webmanifest');
    await p.tap('#create'); await p.waitForSelector('#qrBtn:visible'); await espera(500); await foto(p, 'celular'); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sobra de lado'); await p.tap('#rxBtn'); assert(await p.isVisible('#rxOpts button')); await foto(p, 'celular-reacao');
  },
});
