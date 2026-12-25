// Rede ruim de mentira: um repassador UDP entre os navegadores.
// A página troca o endereço de cada candidato ICE pelo de um repassador daqui, então todo o tráfego
// WebRTC (voz, tela e dados) passa de verdade por atraso, oscilação, perda e limite de banda.
const dgram = require('dgram');

class Rede {
  constructor(perfil) { this.portas = new Map(); this.donos = new Map(); this.fora = new Set(); this.socks = []; this.cont = { enviados: 0, perdidos: 0 }; this.muda(perfil || {}); }
  // atraso: ms em cada sentido; oscila: ms a mais, sorteados; perda: 0 a 1; kbps: teto por sentido; caiu: nada passa
  muda(p) { this.p = { atraso: 0, oscila: 0, perda: 0, kbps: 0, caiu: false, ...p }; }
  abre(aoReceber) {
    return new Promise((res, rej) => {
      const s = dgram.createSocket('udp4'); this.socks.push(s);
      s.on('message', aoReceber); s.on('error', () => {});
      s.once('error', rej); s.bind(0, '0.0.0.0', () => res(s));
    });
  }
  // tira só uma pessoa do ar (corta) ou devolve (volta): vale para o que ela manda e para o que mandam a ela
  corta(nome) { this.fora.add(nome); } volta(nome) { this.fora.delete(nome); }
  passa(estado, envia, tam, a, b) {
    this.cont.enviados++;
    if (this.fora.has(this.donos.get(a)) || this.fora.has(this.donos.get(b)) || this.p.caiu || Math.random() < this.p.perda) { this.cont.perdidos++; return; }
    const agora = performance.now(); let sai = agora;
    if (this.p.kbps) { // fila com teto de banda; mais de 300 ms de fila é descarte, como num roteador
      sai = Math.max(agora, estado.livre || 0) + tam * 8 / this.p.kbps;
      if (sai - agora > 300) { this.cont.perdidos++; return; }
      estado.livre = sai;
    }
    const espera = sai - agora + this.p.atraso + Math.random() * this.p.oscila;
    if (espera < 1) envia(); else setTimeout(envia, espera);
  }
  // devolve a porta local que leva até ip:porta
  async mapeia(ip, porta) {
    const chave = ip + ':' + porta;
    if (!this.portas.has(chave)) this.portas.set(chave, this._cria(ip, porta));
    return this.portas.get(chave);
  }
  async _cria(ip, porta) {
    const fontes = new Map(), ida = {};
    const frente = await this.abre(async (msg, de) => {
      const k = de.address + ':' + de.port;
      if (!fontes.has(k)) { const volta = {}; fontes.set(k, this.abre(m2 => this.passa(volta, () => { try { frente.send(m2, de.port, de.address, () => {}); } catch {} }, m2.length, porta, de.port))); }
      const costas = await fontes.get(k);
      this.passa(ida, () => { try { costas.send(msg, porta, ip, () => {}); } catch {} }, msg.length, porta, de.port);
    });
    return frente.address().port;
  }
  fecha() { for (const s of this.socks) try { s.close(); } catch {} this.socks = []; this.portas.clear(); }
}

const PERFIS = {
  boa: { atraso: 10, oscila: 5, perda: 0 },
  comum: { atraso: 40, oscila: 20, perda: 0.01 },   // ~100 ms de ida e volta
  ruim: { atraso: 75, oscila: 40, perda: 0.05 },    // ~190 ms, 5% de perda por sentido
  pessima: { atraso: 125, oscila: 80, perda: 0.10 } // ~330 ms, 10% de perda por sentido
};
module.exports = { Rede, PERFIS };
