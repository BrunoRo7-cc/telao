const roda = require('./lib/teste'), assert = require('assert'); const { ate, naSala, espera } = require('./lib/sala');
const mudo = p => p.evaluate(() => document.getElementById('micBtn').getAttribute('aria-pressed') === 'true');
const txt = (p, id) => p.evaluate(id => document.querySelector('[data-atalho="' + id + '"]').textContent, id);

roda('conforto', {
  'atalhos: originais, troca, repetido, tirar, texto e volta ao original': async b => {
    const [p] = await b.sala(['Ana']); await ate(() => p.evaluate(() => !document.getElementById('meMode').textContent.includes('Sem microfone')), 5000, 'microfone');
    await p.keyboard.press('Control+Shift+KeyM'); assert(await mudo(p), 'Ctrl+Shift+M'); await p.keyboard.press('Control+Shift+KeyM'); assert(!await mudo(p));
    await p.keyboard.press('KeyH'); assert(await p.evaluate(() => document.getElementById('stage').classList.contains('nobar'))); await p.keyboard.press('KeyH');
    await p.click('#maisBtn'); await p.click('#maisDlg #setBtn'); await p.click('[data-atalho=mic]'); await p.keyboard.press('F8'); assert.equal(await txt(p, 'mic'), 'F8');
    await p.click('[data-atalho=chat]'); await p.keyboard.press('KeyT'); await p.click('[data-atalho=games]'); await p.keyboard.press('KeyT'); assert.equal(await txt(p, 'games'), 'T'); assert.equal(await txt(p, 'chat'), 'Sem atalho');
    await p.click('[data-atalho=bar]'); await p.keyboard.press('Escape'); assert(await p.isVisible('#setDlg'), 'Esc fechou a janela'); assert.equal(await txt(p, 'bar'), 'H');
    await p.click('#setClose'); await p.keyboard.press('F8'); assert(await mudo(p), 'F8 não silenciou'); await p.keyboard.press('Control+Shift+KeyM'); assert(await mudo(p), 'o atalho antigo ainda funciona');
    await p.click('#chatCel'); assert(await p.evaluate(() => document.activeElement.id === 'chatIn'), 'o chat abre pronto para escrever'); await p.fill('#chatIn', ''); await p.type('#chatIn', 'that'); assert.equal(await p.inputValue('#chatIn'), 'that'); assert(!await p.isVisible('#gamesDlg'), 'abriu jogos enquanto digitava');
    await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('KeyT'); assert(await p.isVisible('#gamesDlg')); await p.click('#gamesClose');
    await p.reload(); await p.click('#create'); await p.waitForSelector('#maisBtn:visible'); await p.click('#maisBtn'); await p.click('#maisDlg #setBtn'); assert.equal(await txt(p, 'mic'), 'F8', 'não lembrou'); await p.click('#atlReset'); assert.equal(await txt(p, 'mic'), 'Ctrl+Shift+M');
  },
  'tema: claro, escuro, o do aparelho e todas as cores, com contraste de leitura': async b => {
    const p = await b.pessoa('Ana', { contexto: { colorScheme: 'light' } }); const tema = () => p.evaluate(() => document.documentElement.dataset.tema), fundo = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const usa = (n, v) => p.check('input[name=' + n + '][value=' + v + ']', { force: true });
    assert.equal(await tema(), 'escuro'); assert.equal(await fundo(), 'rgb(46, 4, 16)', 'o vinho original mudou'); await p.click('#lobTema'); await usa('tema', 'claro'); assert.equal(await tema(), 'claro'); await p.reload(); assert.equal(await tema(), 'claro', 'não lembrou');
    // contraste das cores de texto do tema (WCAG AA: 4,5), nos temas prontos e em escolhas difíceis de fundo e botões
    await p.click('#lobTema'); const ids = await p.evaluate(() => [...document.querySelectorAll('input[name=cor]')].map(r => r.value)); assert.equal(ids.length, 9); const fundos = new Set();
    const poe = (id, v) => p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.oninput(); }, [id, v]);
    const casos = ids.slice(0, -1).map(c => [c]); for (const x of [['#ffff00', '#ffff00'], ['#0000ff', '#0000ff'], ['#ffffff', '#ffffff'], ['#000000', '#000000'], ['#00ff00', '#ff00ff'], ['#ff0000', '#00ffff']]) casos.push(['minha', ...x]);
    for (const [c, f, d] of casos) for (const t of ['claro', 'escuro']) {
      await usa('cor', c); if (f) { await poe('corF', f); await poe('corD', d); } await usa('tema', t); if (!f) fundos.add(await fundo());
      const ruins = await p.evaluate(() => {
        const lum = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
        const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); }, o = [];
        for (const el of [document.documentElement, document.getElementById('view')]) { const st = getComputedStyle(el), v = n => st.getPropertyValue('--' + n).trim();
          for (const f of ['bg', 'panel', 'panel2', 'field', 'seat']) for (const c of ['ink', 'mute', 'acc', 'dim']) if (!(c === 'dim' && f === 'seat')) { const r = razao(v(c), v(f)); if (!(r >= 4.5)) o.push(c + ' em ' + f + ': ' + r.toFixed(2)); }
          for (const [c, f] of [['onacc', 'acc'], ['ink', 'line'], ['ink', 'sel'], ['ok', 'bg'], ['bad', 'panel'], ['sub', 'panel']]) { const r = razao(v(c), v(f)); if (!(r >= 4.5)) o.push(c + ' em ' + f + ': ' + r.toFixed(2)); } } return o;
      }); assert.deepEqual(ruins, [], [c, f, d, t].join(' '));
    }
    assert.equal(fundos.size, 16, 'dois temas com o mesmo fundo');
    // a cor própria volta ao abrir de novo, e entra antes de o corpo da página existir
    await poe('corF', '#1144cc'); await poe('corD', '#33ddaa'); const f = await fundo(); await p.addInitScript(() => { new MutationObserver((_, o) => { if (document.body) { window.__cedo = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); o.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
    await p.reload(); assert.equal(await fundo(), f, 'não lembrou a cor'); const [cedo, bg, meta] = await p.evaluate(() => [window.__cedo, getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(), document.querySelector('meta[name=theme-color]').content]); assert.equal(cedo, bg, 'piscou o vinho'); assert.equal(meta, bg, 'barra do celular');
    await p.click('#lobTema'); assert.equal(await p.inputValue('#corF'), '#1144cc'); await usa('cor', 'vinho'); await usa('tema', 'escuro'); assert.equal(await fundo(), 'rgb(46, 4, 16)'); await p.click('#temaClose');
    // dentro da sala, por Configurações, seguindo o aparelho
    await p.click('#create'); await p.waitForSelector('#maisBtn:visible'); await p.click('#maisBtn'); await p.click('#maisDlg #setBtn'); await p.click('#setTema'); await usa('tema', 'sistema'); assert.equal(await tema(), 'claro'); await p.emulateMedia({ colorScheme: 'dark' }); await ate(async () => await tema() === 'escuro', 3000, 'seguir o aparelho');
  },
  'falha: aviso, relatório sem dados pessoais e sem repetir': async b => {
    const g = await b.sala(['Anastácia', 'Bernardo']); const [p] = g; assert(!await p.isVisible('#errBar'));
    await p.evaluate(() => { setTimeout(() => { throw new Error('quebrou com Bernardo em C:\\Users\\Fulano\\telao.html e fulano@exemplo.com'); }, 0); }); await p.waitForSelector('#errBar:visible');
    await p.evaluate(() => { for (let i = 0; i < 5; i++) Promise.reject(Object.assign(new Error('promessa ruim'), { stack: 'Error: promessa ruim' })); }); await espera(200);
    await p.click('#errCopy'); const r = await p.evaluate(() => navigator.clipboard.readText());
    assert(r.includes('quebrou com')); assert(r.includes('repetiu 5 vezes')); assert(/Versão: \d+\.\d+\.\d+/.test(r)); assert(r.includes('comanda, 2 pessoas'));
    for (const x of ['Anastácia', 'Bernardo', 'Fulano', 'fulano@', g.codigo]) assert(!r.includes(x), 'vazou ' + x + ' no relatório:\n' + r);
    await p.click('#errClose'); await p.evaluate(() => { Promise.reject(Object.assign(new Error('promessa ruim'), { stack: 'Error: promessa ruim' })); }); await espera(200); assert(!await p.isVisible('#errBar'), 'o aviso voltou para a mesma falha');
    await p.evaluate(() => { Promise.reject(new DOMException('x', 'AbortError')); }); await espera(100); assert(!await p.isVisible('#errBar'), 'avisou por um cancelamento comum');
    assert.equal(await naSala(p), 2); p.erros.length = 0;
  },
  'menu de jogos: mouse, teclado e toque mostram a cena e abrem o jogo certo, sem rolagem de lado': async b => {
    const p = await b.pessoa('Ana', { url: require('url').pathToFileURL(require('./lib/sala').PAGINA).href }); await p.click('#create'); await p.waitForSelector('#gameBtn:visible');
    const nome = () => p.textContent('#gmNome'), aberto = v => p.evaluate(v => !document.getElementById('gamesDlg').open && !document.getElementById(v).classList.contains('hidden'), v);
    const jogos = await p.evaluate(() => [...document.querySelectorAll('#gmFila [data-game]')].map(x => [x.dataset.game, x.textContent])); assert.equal(jogos.length, 11);
    for (const [v, n] of jogos) {
      await p.click('#gameBtn'); await p.hover('[data-game=' + v + ']'); assert.equal(await nome(), n); assert.match(await p.evaluate(() => getComputedStyle(document.getElementById('gmCena')).backgroundImage), /^url\("data:image\/webp/, 'cena de ' + n);
      if (v === 'stopView') await p.click('[data-game=' + v + ']'); else await p.click('#gmAbre'); assert(await aberto(v), n + ' não abriu');
    }
    // recarregar é conferido por http: em file:, o Chromium do Playwright às vezes perde o localStorage no reload, até numa página vazia
    const l = await b.pessoa('Lia'); await l.click('#create'); await l.waitForSelector('#gameBtn:visible'); await l.click('#gameBtn'); await l.hover('[data-game=metroView]'); await l.click('#gmAbre');
    await l.reload(); await l.click('#create'); await l.waitForSelector('#gameBtn:visible'); await l.mouse.move(5, 5); await l.click('#gameBtn'); assert.equal(await l.textContent('#gmNome'), 'Metro Quadrado', 'lembrar o último');
    await p.mouse.move(5, 5); await p.click('#gameBtn');
    await p.focus('[data-game=metroView]'); await p.keyboard.press('ArrowRight'); assert.equal(await nome(), 'Quem disse isso?'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); assert.equal(await nome(), 'Lendalua'); await p.keyboard.press('Enter'); assert(await aberto('lendaView'));
    for (const [width, height] of [[1920, 1040], [1366, 700], [1024, 600], [900, 1000], [390, 800]]) { await p.setViewportSize({ width, height }); await p.evaluate(() => document.getElementById('gameBtn').onclick());
      for (const [v, n] of jogos) { await p.focus('[data-game=' + v + ']');
        const m = await p.evaluate(() => { const d = document.getElementById('gamesDlg'), i = document.querySelector('.gminfo'); return [d.scrollWidth - d.clientWidth, i.scrollWidth - i.clientWidth, d.scrollHeight - d.clientHeight]; }); assert(m[0] <= 0 && m[1] <= 0, n + ' sobra de lado em ' + width + ': ' + m); if (width >= 1024) assert(m[2] <= 0, n + ' com rolagem em ' + width + ': ' + m[2]); }
      await p.click('#gamesClose'); }
    const t = await b.pessoa('Beto', { viewport: { width: 390, height: 800 }, contexto: { hasTouch: true, isMobile: true } }); await t.click('#create'); await t.waitForSelector('#gameBtn', { state: 'attached' }); await t.evaluate(() => document.getElementById('gameBtn').onclick());
    await t.tap('[data-game=cardView]'); assert.equal(await t.textContent('#gmNome'), 'Cartada'); assert(await t.evaluate(() => document.getElementById('gamesDlg').open), 'abriu no primeiro toque'); await t.tap('[data-game=cardView]'); assert(await t.evaluate(() => !document.getElementById('gamesDlg').open), 'segundo toque não abriu');
  },
  'iPhone: tela cheia sem a função do navegador, sem erro na página': async b => {
    const [a] = await b.sala(['Ana']), codigo = await a.evaluate(() => document.getElementById('code').dataset.v);
    const p = await b.pessoa('Beto', { viewport: { width: 430, height: 775 }, contexto: { hasTouch: true, isMobile: true } });
    // o Safari do iPhone não tem tela cheia fora de vídeo
    await p.addInitScript(() => { for (const k of ['requestFullscreen', 'webkitRequestFullscreen', 'webkitRequestFullScreen']) delete Element.prototype[k]; for (const k of ['fullscreenElement', 'exitFullscreen']) delete Document.prototype[k]; delete HTMLVideoElement.prototype.requestPictureInPicture; });
    await p.reload(); assert(await p.evaluate(() => !document.body.requestFullscreen && document.fullscreenElement === undefined));
    await p.fill('#joinCode', codigo); await p.click('#join'); await ate(async () => await naSala(p) === 2, 20000, 'entrar na sala');
    const cobre = s => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(innerWidth / 2, 3)) && r.top === 0 && r.left === 0 && r.width === innerWidth && r.height === innerHeight; }, s);
    await p.tap('#full'); await ate(() => p.erros.length || cobre('#stage'), 3000, 'palco na janela toda'); assert.deepEqual(p.erros, []);
    if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '-palco.png' });
    assert.equal(await p.getAttribute('#full', 'aria-label'), 'Sair da tela cheia'); assert(await p.isVisible('#micBtn'), 'os controles sumiram');
    await p.tap('#full'); assert(!await cobre('#stage'), 'não saiu'); assert.equal(await p.getAttribute('#full', 'aria-label'), 'Tela cheia');
    // só a transmissão, e a transmissão que acaba no meio
    await a.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = '#28' + (Date.now() % 90 + 10); x.fillRect(0, 0, 640, 360); }, 50); return c.captureStream(20); }; });
    await a.click('#share'); await p.waitForSelector('#mainBox .scr', { timeout: 15000 });
    
    // com uma transmissão só, o botão da barra leva à tela cheia; a saída fica escrita e ao alcance, em pé e deitado
    assert(!await p.isVisible('#mainBox .scrfs:not(.scrap)'), 'dois botões de tela cheia');
    for (const [width, height] of [[430, 775], [320, 568], [844, 342], [667, 325]]) {
      await p.setViewportSize({ width, height }); await p.tap('#full'); await ate(() => cobre('#stage'), 3000, 'palco ' + width);
      const s = await p.evaluate(() => { const f = document.getElementById('full'), r = f.getBoundingClientRect(), v = document.querySelector('#mainBox video').getBoundingClientRect(); return { nome: getComputedStyle(f, '::after').content, w: r.width, h: r.height, dentro: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, naFrente: f.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)), tapa: r.left < v.right && r.top < v.bottom }; });
      assert(/Sair da tela cheia/.test(s.nome) && s.w >= 70 && s.h >= 48 && s.dentro && s.naFrente && !s.tapa, width + ': ' + JSON.stringify(s));
      await p.tap('#full'); assert(!await cobre('#stage'), 'não saiu ' + width);
    }
    await p.setViewportSize({ width: 430, height: 775 });
    const solo = () => p.dispatchEvent('#mainBox .scr', 'dblclick');
    await solo(); await ate(() => cobre('.scr'), 3000, 'transmissão na janela toda'); assert.equal((await p.textContent('.scrfs span')).trim(), 'Sair da tela cheia');
    if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '-tela.png' });
    await p.tap('#mainBox .scrfs'); assert(!await cobre('.scr'), 'a transmissão não saiu da tela cheia');
    await p.tap('#maisBtn'); await p.tap('#maisDlg #pip'); assert(!await p.evaluate(() => document.getElementById('maisDlg').open), 'a folha ficou aberta'); await ate(() => p.evaluate(() => document.getElementById('toast').textContent.includes('janela flutuante')), 3000, 'aviso da janela flutuante');
    await solo(); await a.click('#stop'); await ate(() => p.evaluate(() => !document.querySelector('.scr')), 10000, 'fim da transmissão');
    await p.tap('#full'); await ate(() => cobre('#stage'), 3000, 'palco depois da transmissão'); await p.tap('#full'); assert(!await cobre('#stage'));
  },
  'computador: tela cheia de verdade continua entrando e saindo': async b => {
    const [p] = await b.sala(['Ana']), cheio = () => p.evaluate(() => document.fullscreenElement && document.fullscreenElement.id);
    await p.click('#full'); await ate(async () => await cheio() === 'stage', 4000, 'entrar'); assert(!await p.evaluate(() => document.querySelector('.cheia')));
    await p.evaluate(() => document.getElementById('full').click()); await ate(async () => !await cheio(), 4000, 'sair');
  },
  'computador: barra com nomes em uma linha só, Mais guarda o resto e a saída da tela cheia fica à vista': async b => {
    const foto = async n => { if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '-' + n + '.png' }); };
    const [p, c] = await b.sala(['Ana', 'Beto', 'Caio', 'Duda']);
    await c.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = '#28' + (Date.now() % 90 + 10); x.fillRect(0, 0, 640, 360); }, 50); return c.captureStream(20); }; });
    await c.click('#share'); await p.waitForSelector('#mainBox .scr', { timeout: 15000 });
    for (const [width, height] of [[1920, 1000], [1440, 860], [1200, 760], [1024, 700], [900, 600], [830, 600]]) for (const chat of [false, true]) {
      await p.setViewportSize({ width, height }); if (await p.isVisible('aside') !== chat) await p.click('#chatCel'); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
      const m = await p.evaluate(() => { const bar = document.getElementById('bar').getBoundingClientRect(), bs = [...document.querySelectorAll('#bar button[id]')].filter(e => e.checkVisibility()).map(e => { const r = e.getBoundingClientRect(); return { id: e.id, y: r.y + r.height / 2, h: r.height, l: r.left, r: r.right, sobra: e.scrollWidth - e.clientWidth, nome: e.classList.contains('icon') ? getComputedStyle(e, '::after').content : e.textContent }; }); return { alto: bar.height, fim: bar.right, bs }; });
      const onde = width + (chat ? ' com chat: ' : ': ') + JSON.stringify(m); assert(m.alto < 80, onde);
      for (const id of ['micBtn', 'deafBtn', 'share', 'shareOptBtn', 'chatCel', 'rxBtn', 'full', 'maisBtn']) assert(m.bs.some(x => x.id === id), 'falta ' + id + ' em ' + onde);
      const o = [...m.bs].sort((a, b) => a.l - b.l); assert(o.every((x, i) => Math.abs(x.y - o[0].y) < 2 && x.h >= 44 && x.r - x.l >= 48 && x.sobra <= 0 && x.nome.length > 4 && x.nome !== 'none' && x.r <= m.fim && (!i || x.l >= o[i - 1].r)), onde);
      const cab = await p.evaluate(() => { const h = document.querySelector('header'); return { alto: h.clientHeight, sobra: h.scrollWidth - h.clientWidth }; }); assert(cab.alto < 70 && cab.sobra <= 0, 'topo ' + onde + JSON.stringify(cab)); await foto('pc-' + width + (chat ? '-chat' : ''));
    }
    // Mais: tudo o que saiu da barra está lá, dentro da janela, e o volume da tela continua funcionando
    await p.click('#maisBtn'); for (const id of ['streamMute', 'streamVolBar', 'fxBtn', 'pip', 'qrBtn', 'fixBtn', 'hideBar', 'setBtn']) assert(await p.isVisible('#maisDlg #' + id), 'falta ' + id + ' em Mais');
    const d = await p.locator('#maisDlg').boundingBox(); assert(d.x >= 0 && d.y >= 0 && d.x + d.width <= 830 && d.y + d.height <= 600, JSON.stringify(d)); await foto('pc-mais');
    await p.click('#maisDlg #hideBar'); assert(!await p.isVisible('#bar') && !await p.isVisible('#maisDlg')); await p.click('#showBar'); assert(await p.isVisible('#bar'));
    for (const [bt, e] of [['#rxBtn', '#rxOpts'], ['#shareOptBtn', '#shareOpts']]) { await p.click(bt); const r = await p.locator(e).boundingBox(); assert(r.x >= 0 && r.x + r.width <= 830 && r.y >= 0, e + JSON.stringify(r)); await p.keyboard.press('Escape'); }
    await p.setViewportSize({ width: 1440, height: 860 }); if (await p.isVisible('aside')) await p.click('#chatClose'); await ate(() => p.isVisible('#bar #streamVolBar'), 3000, 'o volume volta para a barra');
    await c.click('#chatCel'); await c.fill('#chatIn', 'oi'); await c.press('#chatIn', 'Enter'); await ate(async () => (await p.textContent('#chatCel b')) === '1' && await p.isVisible('#chatCel b'), 5000, 'contador do chat');
    // tela cheia: a saída aparece ao mexer o mouse, some com ele parado e funciona
    const cheio = () => p.evaluate(() => document.fullscreenElement && document.fullscreenElement.id), op = () => p.evaluate(() => +getComputedStyle(document.getElementById('sairCheia')).opacity);
    await p.click('#full'); await ate(async () => await cheio() === 'stage', 4000, 'entrar'); await p.mouse.move(700, 400); await ate(async () => await op() === 1, 3000, 'saída à vista'); assert(!await p.isVisible('#bar #chatCel'), 'o chat não abre na tela cheia'); await foto('pc-cheia');
    await ate(async () => await op() === 0, 9000, 'some com o mouse parado'); await p.mouse.move(720, 420); await ate(async () => await op() === 1, 3000, 'volta ao mexer');
    await p.click('#sairCheia'); await ate(async () => !await cheio(), 4000, 'sair'); assert(!await p.isVisible('#sairCheia'));
    // com um jogo aberto ela não tapa a partida: só perto da borda de cima
    await p.evaluate(() => document.querySelector('#gamesDlg [data-game=stopView]').onclick()); await p.click('#full'); await ate(async () => await cheio() === 'stage' && await p.isVisible('#sairCheia'), 4000, 'entrar no jogo'); await ate(async () => await op() === 1, 3500, 'aparece ao entrar no jogo'); await foto('pc-cheia-jogo'); await p.mouse.move(700, 400); await ate(async () => await op() === 0, 7000, 'some no jogo'); await p.mouse.move(700, 20, { steps: 3 }); await ate(async () => await op() === 1, 3000, 'borda de cima'); await p.click('#sairCheia'); await ate(async () => !await cheio(), 4000, 'sair do jogo');
  },
  'falha do Safari: o relatório traz o texto do erro': async b => {
    const p = await b.pessoa('Ana'); // no Safari a pilha não repete a mensagem
    const r = await p.evaluate(() => { const e = new TypeError('s.requestFullscreen is not a function'); e.stack = '@telao.html:2173:133'; window.__falhas.add(e); return window.__falhas.relatorio(); });
    assert(r.includes('TypeError: s.requestFullscreen is not a function\n@telao.html:2173:133'), r);
    p.erros.length = 0;
  }
});
