// Sobe a página do Telão, o servidor de salas local e quantas pessoas o teste pedir.
const http = require('http'), fs = require('fs'), path = require('path');
const { PeerServer } = require('peer');
const { chromium } = require('playwright');
const { Rede } = require('./rede');

const PAGINA = process.env.TELAO_HTML || path.join(__dirname, '..', '..', 'docs', 'telao.html');
const espera = ms => new Promise(r => setTimeout(r, ms));

async function ate(fn, quanto = 15000, oque = 'condição') {
  const t0 = Date.now(); let ult;
  for (;;) { try { ult = await fn(); if (ult) return ult; } catch (e) { ult = e; } if (Date.now() - t0 > quanto) throw new Error('Tempo esgotado esperando: ' + oque + ' (último valor: ' + (ult instanceof Error ? ult.message : JSON.stringify(ult)) + ')'); await espera(60); }
}

class Bancada {
  static async abre() {
    const b = new Bancada();
    b.web = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); const m = /teste=(\S+)/.exec(q.headers['user-agent'] || ''); if (!m) return fs.createReadStream(PAGINA).pipe(r);
      const [vs, pg] = JSON.parse(decodeURIComponent(m[1])); let h = fs.readFileSync(pg || PAGINA, 'utf8'); if (vs) h = h.replace(/const APP_VERSION='[\d.]+'/, "const APP_VERSION='" + vs + "'"); r.end(h); });
    await new Promise(r => b.web.listen(0, '127.0.0.1', r)); b.porta = b.web.address().port;
    b.portaPeer = await new Promise(r => { const s = http.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
    b.peer = PeerServer({ port: b.portaPeer, host: '127.0.0.1', path: '/t' });
    const args = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--disable-features=WebRtcHideLocalIpsWithMdns', '--autoplay-policy=no-user-gesture-required',
      '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'];
    b.nav = await chromium.launch({ args });
    b.redes = []; b.gente = [];
    return b;
  }
  // rede de uma sala: todos os pares passam por ela
  rede(perfil) { const r = new Rede(perfil); this.redes.push(r); return r; }
  async pessoa(nome, o = {}) {
    // versoes: {nome: '1.34.0'} faz a pessoa se apresentar com aquela versão; paginas: {nome: arquivo} abre outra página de verdade
    const vs = (o.versoes || {})[nome], pg = (o.paginas || {})[nome], marca = vs || pg ? { userAgent: 'Mozilla/5.0 Chrome/140.0 teste=' + encodeURIComponent(JSON.stringify([vs, pg])) } : {};
    const ctx = await this.nav.newContext({ viewport: o.viewport || { width: 1280, height: 800 }, permissions: ['microphone', 'clipboard-read', 'clipboard-write'], ...marca, ...(o.contexto || {}) });
    await ctx.route(u => u.protocol !== 'file:' && !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), r => r.abort());
    const p = await ctx.newPage(); p.nome = nome; p.erros = [];
    p.on('pageerror', e => /_initializeDataChannel|reading 'emitError'/.test(e.message) || p.erros.push(String(e.stack || e)));
    p.on('console', m => { if (m.type() === 'error' && !/net::ERR|Failed to load resource|PeerJS:/.test(m.text())) p.erros.push('console: ' + m.text()); });
    if (o.rede) { await p.exposeFunction('__porta', (ip, porta) => o.rede.mapeia(ip, porta)); await p.exposeFunction('__minha', porta => { o.rede.donos.set(porta, nome); }); }
    await p.addInitScript(({ nome, portaPeer, rede, guardado }) => {
      if (window !== top) return; // o quadro isolado de um jogo não tem localStorage nem sala
      if (!localStorage.getItem('teste-ok')) { // só na primeira abertura: recarregar a página mantém o que o app guardou
        localStorage.setItem('teste-ok', '1'); localStorage.setItem('telao-nick', nome);
        localStorage.setItem('telao-peer', JSON.stringify({ host: '127.0.0.1', port: portaPeer, path: '/t', secure: false }));
        for (const [k, v] of Object.entries(guardado || {})) localStorage.setItem(k, v);
      }
      window.__chegou = []; // hora de cada retrato de jogo que chega
      if (!rede) return;
      const P = RTCPeerConnection.prototype, add = P.addIceCandidate, set = P.setRemoteDescription, loc = P.setLocalDescription;
      P.setLocalDescription = function (...a) { if (!this.__v) { this.__v = 1; this.addEventListener('icecandidate', e => { const f = e.candidate && e.candidate.candidate.split(' '); if (f && f.length > 5) window.__minha(+f[5]); }); } return loc.apply(this, a); };
      P.addIceCandidate = async function (c) {
        const s = c && c.candidate; if (!s) return add.call(this, c);
        const f = s.split(' '); if (f[2].toLowerCase() !== 'udp' || f[4].includes(':') || f[4].endsWith('.local')) return;
        f[5] = String(await window.__porta(f[4], +f[5])); f[4] = '127.0.0.1';
        const i = f.indexOf('raddr'); if (i > 0) f.splice(i, 4);
        return add.call(this, new RTCIceCandidate({ candidate: f.join(' '), sdpMid: c.sdpMid, sdpMLineIndex: c.sdpMLineIndex, usernameFragment: c.usernameFragment }));
      };
      P.setRemoteDescription = function (d) { return set.call(this, { type: d.type, sdp: d.sdp.replace(/a=candidate:.*\r\n/g, '') }); };
    }, { nome, portaPeer: this.portaPeer, rede: !!o.rede, guardado: o.guardado });
    await p.goto(o.url || 'http://127.0.0.1:' + this.porta + '/' + (o.hash || ''));
    this.gente.push(p); return p;
  }
  async sala(nomes, o = {}) {
    const g = []; for (const n of nomes) g.push(await this.pessoa(n, o));
    await g[0].click('#create'); const codigo = await ate(() => g[0].evaluate(() => document.getElementById('code').dataset.v), 8000, 'código da sala');
    await ate(() => g[0].evaluate(() => document.getElementById('net').textContent === 'Conectado'), 8000, 'sala criada');
    for (const p of g.slice(1)) { await p.fill('#joinCode', codigo); await p.click('#join'); }
    await ate(async () => (await Promise.all(g.map(p => naSala(p)))).every(n => n === g.length), 40000, 'todo mundo na sala');
    g.codigo = codigo; return g;
  }
  async fecha() { try { await this.nav.close(); } catch {} for (const r of this.redes) r.fecha(); this.web.close(); this.web.closeAllConnections && this.web.closeAllConnections(); }
}
const naSala = p => p.evaluate(() => document.querySelectorAll('#people .pr').length);
module.exports = { Bancada, espera, ate, naSala, PAGINA };
