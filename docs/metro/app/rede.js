// Partida em grupo dentro do Telão. O Telão abre o jogo num quadro e serve só de carteiro.
// Uma pessoa conduz: roda as regras e manda a cena inteira a cada jogada. Os outros mandam a jogada e mostram a cena.
// Como cada cena vale sozinha, quem entra no meio, volta ou assume a condução continua do ponto certo.
// Aqui não há tela: quem desenha é online.js.
export const LENTO = 120000, LENTO2 = 15000; // demora até o computador jogar pela pessoa; a segunda vale depois da primeira falta

// só o id não basta: quem assume o comando da sala herda o id de quem comandava antes
const mesmaPessoa = (d, p) => !!d && !!p && d.id === p.id && (!d.k || !p.k || d.k === p.k);
/* donos: lista de {id,k,nome}|null. Devolve quem de `gente` está em cada lugar (o id muda quando a sala troca de comando; k não muda) */
export function acomoda(donos, gente) {
  const sobra = gente.slice(), em = donos.map(() => null);
  const acha = (i, f) => { const q = sobra.findIndex(f); if (q >= 0) em[i] = sobra.splice(q, 1)[0]; };
  donos.forEach((d, i) => d && acha(i, p => mesmaPessoa(d, p)));
  donos.forEach((d, i) => d && !em[i] && d.k && acha(i, p => p.k === d.k && p.nome === d.nome)); // duas janelas do mesmo computador têm a mesma chave
  donos.forEach((d, i) => d && !em[i] && d.k && acha(i, p => p.k === d.k));
  return { em, sobra };
}
const limpa = (s, n = 16) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, n);
const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v);

export class Sala {
  /* manda(m): recado para o Telão; mostra(cena): entrega à tela; exibido(): promessa de que a tela terminou de mostrar; nao(erro): jogada recusada */
  constructor({ dados, motor, decide, manda, mostra, exibido, nao, ritmo = () => 1, muda = () => {}, sorte = () => crypto.getRandomValues(new Uint32Array(1))[0] }) {
    Object.assign(this, { dados, motor, decide, manda, mostra, exibido, nao, ritmo, muda, sorte });
    this.eu = null; this.lider = null; this.gente = []; this.cena = null;
    this.posse = 0; this.juntando = false; this.vez = 0; this.lentos = new Set(); this.contou = '';
  }
  get conduz() { return this.lider != null && this.lider === this.eu; }
  pessoa(id) { return this.gente.find(p => p.id === id) || null; }

  // ---------- recados do Telão ----------
  papel(d) {
    const antes = this.lider, era = this.eu;
    this.eu = String(d.eu); this.lider = String(d.lider);
    this.gente = (Array.isArray(d.gente) ? d.gente : []).map(p => ({ id: String(p.id), k: String(p.k || ''), nome: limpa(p.name) || 'Alguém' }));
    if (this.conduz) { if (antes !== this.lider || era !== this.eu) this.assume(); else if (!this.juntando) this.arruma(); }
    else { this.posse++; this.vez++; this.juntando = false; this.para('lider', { t: 'oi', tem: antes !== this.lider ? this.leve(this.cena) : null }); }
    this.muda();
  }
  recado(de, m) {
    if (!objeto(m)) return;
    if (this.conduz) return this.atende(String(de), m);
    if (String(de) !== this.lider) return;
    if (m.t === 'cena' && this.vale(m.c)) { this.cena = m.c; this.mostra(m.c); }
    else if (m.t === 'nao') this.nao(limpa(m.erro, 200));
  }
  para(p, m) { this.manda({ k: 'para', p, m }); }
  leve(c, eventos) { // o sorteio não viaja: ninguém consegue ver os próximos dados
    if (!c) return null;
    const { eventos: _, ...r } = c;
    if (r.estado) { r.estado = { ...r.estado }; delete r.estado.rng; }
    return eventos ? { ...r, eventos } : r;
  }
  vale(c) {
    if (!objeto(c) || !Number.isFinite(c.s) || !objeto(c.mesa) || !Array.isArray(c.mesa.lugares)) return false;
    if (c.modo === 'mesa') return true;
    const e = c.estado;
    return c.modo === 'jogo' && objeto(e) && Array.isArray(c.donos) && Array.isArray(e.jogadores) && e.jogadores.length > 1 && e.jogadores.length < 7 && Array.isArray(e.casas) && e.casas.length === this.dados.CASAS.length;
  }

  // ---------- quem conduz ----------
  assume() { // espera um instante para receber a cena mais nova de quem já estava jogando
    const t = ++this.posse; this.juntando = true; this.vez++;
    setTimeout(() => {
      if (t !== this.posse || !this.conduz) return;
      this.juntando = false; this.cena ||= { s: 0, modo: 'mesa', partida: '', n: 0, mesa: this.mesaNova(), estado: null, donos: null };
      if (this.cena.estado && this.cena.estado.rng == null) this.cena = { ...this.cena, estado: { ...this.cena.estado, rng: this.sorte() } };
      this.arruma();
    }, this.gente.length > 1 ? 1200 : 0);
  }
  atende(de, m) {
    if (m.t === 'oi') {
      if (this.juntando) { if (this.vale(m.tem) && m.tem.s > (this.cena?.s ?? -1)) this.cena = this.leve(m.tem); }
      else if (this.cena) this.para(de, { t: 'cena', c: this.leve(this.cena) });
      return;
    }
    if (this.juntando || !this.cena || !this.pessoa(de)) return;
    const c = this.cena, chefe = de === this.eu;
    if (m.t === 'acao') {
      if (c.modo !== 'jogo' || m.partida !== c.partida || m.n !== c.n || !objeto(m.a)) return; // chegou tarde: a cena nova já está a caminho
      if (this.lugarDe(de) !== m.a.j) return;
      const r = this.aplica(m.a);
      if (r.ok) this.lentos.delete(m.a.j); else if (chefe) this.nao(r.erro); else this.para(de, { t: 'nao', erro: r.erro });
      return;
    }
    if (m.t === 'peca') return this.peca(de, m, chefe);
    if (!chefe) return;
    if (c.modo === 'mesa') {
      const L = c.mesa.lugares.slice(), i = m.i | 0;
      if (m.t === 'lugar' && i >= 0 && i < 6 && !L[i]?.dono) {
        if (m.bot == null) { if (L.filter(Boolean).length <= 2) return; L[i] = null; }
        else if ([0, 1, 2].includes(m.bot)) L[i] = L[i] ? { ...L[i], bot: m.bot } : { peao: this.livre(L), nome: '', bot: m.bot, dono: null };
        this.poe({ mesa: { ...c.mesa, lugares: L } });
      }
      else if (m.t === 'regras') this.poe({ mesa: { ...c.mesa, rodadas: [12, 20, 30, 0].includes(m.rodadas) ? m.rodadas : c.mesa.rodadas, poderes: typeof m.poderes === 'boolean' ? m.poderes : c.mesa.poderes } });
      else if (m.t === 'comecar') this.comeca(c.mesa);
    } else if (c.estado.fase === 'fim') {
      if (m.t === 'voltar') { this.poe({ modo: 'mesa', mesa: this.mesaDe(c), estado: null, donos: null, partida: '' }); this.arruma(); }
      else if (m.t === 'denovo') this.comeca(this.mesaDe(c));
    }
  }
  peca(de, m, chefe) {
    const c = this.cena; if (c.modo !== 'mesa' || !this.dados.PEOES.some(p => p.id === m.peao)) return;
    const L = c.mesa.lugares.slice(), meu = L.findIndex(l => mesmaPessoa(l?.dono, this.pessoa(de))), i = chefe && L[m.i] && !L[m.i].dono ? m.i : meu;
    if (i < 0) return;
    const k = L.findIndex(l => l?.peao === m.peao); if (k === i) return;
    if (k >= 0) { if (L[k].dono) return chefe ? this.nao('Essa peça já é de outra pessoa.') : this.para(de, { t: 'nao', erro: 'Essa peça já é de outra pessoa.' }); L[k] = { ...L[k], peao: L[i].peao }; }
    L[i] = { ...L[i], peao: m.peao }; this.poe({ mesa: { ...c.mesa, lugares: L } });
  }
  livre(L) { const q = this.dados.PEOES.filter(p => !L.some(l => l?.peao === p.id)), poder = id => this.dados.PEOES.find(p => p.id === id)?.poder?.nome, n = q.filter(p => !L.some(l => l && poder(l.peao) === p.poder?.nome)), v = n.length ? n : q; return v[this.sorte() % v.length].id; }
  mesaNova() { const L = [null, null, null, null, null, null]; for (let i = 0; i < 4; i++) L[i] = { peao: this.livre(L), nome: '', bot: 1, dono: null }; return { lugares: L, rodadas: 20, poderes: true }; }
  mesaDe(c) { const L = c.estado.jogadores.map((j, i) => ({ id: j.id, peao: j.peao, nome: '', bot: c.donos[i] ? null : j.bot ?? 1, dono: c.donos[i] })).sort((a, b) => a.id < b.id ? -1 : 1).map(({ id, ...l }) => l); while (L.length < 6) L.push(null); return { ...c.mesa, lugares: L }; }
  nomePeca(id) { return this.dados.PEOES.find(p => p.id === id).nome; }
  comeca(mesa) {
    const { em } = acomoda(mesa.lugares.map(l => l?.dono || null), this.gente), L = mesa.lugares.map((l, i) => l && { ...l, dono: em[i], cor: this.dados.CORES[i] }).filter(Boolean);
    const estado = this.motor.criaPartida({ semente: this.sorte(), rodadas: mesa.rodadas, poderes: mesa.poderes, jogadores: L.map((l, i) => ({ id: 'p' + (i + 1), nome: l.dono?.nome || this.nomePeca(l.peao), peao: l.peao, cor: l.cor, bot: l.dono ? null : l.bot ?? 1 })) });
    this.lentos.clear(); this.poe({ modo: 'jogo', partida: this.sorte().toString(36) + this.sorte().toString(36), n: 0, mesa, estado, donos: L.map(l => l.dono) });
  }
  /* põe cada pessoa num lugar: quem voltou retoma o seu, quem chegou assume um do computador, e quem saiu deixa o computador no lugar */
  arruma() {
    const c = this.cena; if (!c) return;
    if (c.modo === 'mesa') {
      const L = c.mesa.lugares.slice(), { em, sobra } = acomoda(L.map(l => l?.dono || null), this.gente);
      L.forEach((l, i) => { if (l) L[i] = em[i] ? { ...l, bot: null, dono: em[i] } : l.dono ? { ...l, bot: 1, dono: null } : l; });
      for (const p of sobra) { let i = L.findIndex(l => l && !l.dono); if (i < 0) i = L.indexOf(null); if (i < 0) break; L[i] = { peao: L[i]?.peao || this.livre(L), nome: '', bot: null, dono: p }; }
      return this.poe({ mesa: { ...c.mesa, lugares: L } });
    }
    const js = c.estado.jogadores.map(j => ({ ...j })), donos = c.donos.slice(), { em, sobra } = acomoda(donos, this.gente), acabou = c.estado.fase === 'fim';
    js.forEach((j, i) => { if (em[i]) { donos[i] = em[i]; j.bot = null; j.nome = em[i].nome; } else if (donos[i]) j.bot = 1; });
    if (!acabou) for (const p of sobra) { const i = js.findIndex((j, i) => !donos[i] && !j.falido); if (i < 0) break; donos[i] = p; js[i].bot = null; js[i].nome = p.nome; this.lentos.delete(js[i].id); }
    this.poe({ estado: { ...c.estado, jogadores: js }, donos });
  }
  poe(novo, eventos) {
    this.cena = { ...this.cena, ...novo, s: this.cena.s + 1 };
    this.para('*', { t: 'cena', c: this.leve(this.cena, eventos) });
    this.mostra(eventos ? { ...this.cena, eventos } : this.cena);
    this.agenda();
  }
  aplica(a) {
    const r = this.motor.aplica(this.cena.estado, a);
    if (r.ok) { // os dados do começo trocam a ordem dos lugares: cada dono acompanha o seu
      const c = this.cena, donos = r.estado.jogadores.map(j => c.donos[c.estado.jogadores.findIndex(k => k.id === j.id)]);
      this.poe({ estado: r.estado, donos, n: c.n + 1 }, r.eventos);
    }
    return r;
  }
  presente(id) { const i = this.cena.estado.jogadores.findIndex(j => j.id === id), d = this.cena.donos[i]; return !!d && this.gente.some(p => mesmaPessoa(d, p)); }
  /* o que acontece se ninguém mandar nada: o computador joga por quem é dele, ou por quem demorou demais */
  agenda() {
    const vez = ++this.vez, c = this.cena; if (c.modo !== 'jogo') return;
    if (c.estado.fase === 'fim') return this.resultado();
    const id = this.motor.quemAge(c.estado)[0], gente = this.presente(id), ordem = c.estado.fase === 'ordem';
    this.exibido().then(() => {
      if (vez !== this.vez) return;
      const joga = () => {
        if (vez !== this.vez || !this.conduz) return;
        if (gente) { if (this.gente.length < 2) return; if (!ordem) this.lentos.add(id); }
        const r = this.aplica(this.decide(this.cena.estado, id)); if (!r.ok) console.error('Computador tentou jogada inválida', r.erro);
      };
      setTimeout(joga, gente ? ordem || this.lentos.has(id) ? LENTO2 : LENTO : 450 / this.ritmo());
    });
  }
  resultado() {
    const c = this.cena; if (this.contou === c.partida) return; this.contou = c.partida;
    this.manda({ k: 'fim', r: c.estado.jogadores.map((j, i) => { const p = c.donos[i] && this.gente.find(p => mesmaPessoa(c.donos[i], p)); return { id: p ? p.id : '', name: j.nome, pos: j.lugar || 6, bot: !p }; }) });
  }

  // ---------- pedidos desta pessoa ----------
  pede(m) { if (this.conduz) this.atende(this.eu, m); else this.para('lider', m); }
  lugarDe(id, c = this.cena) { if (c?.modo !== 'jogo') return null; const p = this.pessoa(id) || { id }, i = c.donos.findIndex(d => mesmaPessoa(d, p)); return i < 0 ? null : c.estado.jogadores[i].id; }
}
