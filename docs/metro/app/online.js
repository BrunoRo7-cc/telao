// Liga a partida em grupo (rede.js) ao mundo e à tela. Só roda quando o Telão abre o jogo com ?sala=1.
import { Sala } from './rede.js';

const pai = new URLSearchParams(location.search).has('sala') && window.parent !== window ? window.parent : null;
export const naSala = !!pai;
const manda = m => pai.postMessage({ metro: 1, ...m }, '*');
const PRESSA = 2; // mais cenas que isso esperando: esta tela ficou para trás e pula as animações

export function entraNaSala({ dados, motor, decide, mundo, tela, som, mostra, ritmo, aoMudar }) {
  const cenas = []; let vista = null, mostrando = false, esperas = [], mudoAntes = null;
  const exibido = () => mostrando || cenas.length ? new Promise(r => esperas.push(r)) : Promise.resolve();
  const sala = new Sala({
    dados, motor, decide, manda, exibido, ritmo,
    mostra: c => { cenas.push(c); anda(); },
    nao: erro => { tela.erro(erro); if (!mostrando && !cenas.length) opcoes(); },
    muda: () => papeis(),
  });
  const nomeLider = () => sala.pessoa(sala.lider)?.nome || 'quem abriu';
  const eu = () => sala.lugarDe(sala.eu, vista) ?? ''; // vazio: está só assistindo
  function papeis() { tela.emSala({ lider: sala.conduz, quem: nomeLider(), pede: m => sala.pede(m) }); if (vista?.modo === 'mesa') mesa(vista); else if (vista) tela.sincroniza(vista.estado, eu()); }
  function mesa(c) {
    const L = c.mesa.lugares;
    tela.mesa(c.mesa, { lugar: L.findIndex(l => l?.dono?.id === sala.eu), olhando: sala.gente.filter(p => !L.some(l => l?.dono?.id === p.id)).map(p => p.nome) });
  }
  function opcoes() {
    const e = vista?.estado, id = eu();
    if (e && id && e.fase !== 'fim' && motor.quemAge(e).includes(id)) tela.mostraOpcoes(e, id, motor.opcoes(e, id));
  }
  async function anda() {
    if (mostrando) return; mostrando = true;
    while (cenas.length) { const c = cenas.shift(); try { await passa(c, cenas.length >= PRESSA); } catch (e) { console.error('cena', e); } }
    mostrando = false; opcoes(); esperas.splice(0).forEach(r => r());
  }
  async function passa(c, pressa) {
    const antes = vista; vista = c; aoMudar(c.modo === 'jogo' ? c.estado : null);
    if (c.modo === 'mesa') { if (antes?.modo !== 'mesa') mundo.camera('menu'); return mesa(c); }
    const e = c.estado, id = eu();
    if (antes?.modo !== 'jogo' || antes.partida !== c.partida) {
      await mundo.prepara?.(e.jogadores.map(p => p.peao));
      mundo.sincroniza(e); tela.comeca(e, id); mundo.camera('mesa');
    } else if (c.eventos && c.n === antes.n + 1 && !pressa) await mostra(c.eventos, e, id);
    else {
      mundo.sincroniza(e); tela.sincroniza(e, id);
      const nomes = x => JSON.stringify(x.estado.jogadores.map(j => [j.nome, j.bot])); if (nomes(antes) !== nomes(c)) tela.mudaGente(e, id);
    }
    if (e.fase === 'fim') tela.fim(e).then(r => sala.pede({ t: r === 'de_novo' ? 'denovo' : 'voltar' }));
  }

  addEventListener('message', ev => {
    const d = ev.data; if (ev.source !== pai || !d || d.metro !== 1) return;
    if (d.k === 'papel') sala.papel(d);
    else if (d.k === 'de') sala.recado(d.id, d.m);
    else if (d.k === 'vista') { // fora da tela o jogo continua, sem som
      if (!d.on && mudoAntes == null) { mudoAntes = !!som.estado().mudo; som.mudo(true); }
      else if (d.on && mudoAntes != null) { som.mudo(mudoAntes); mudoAntes = null; }
    }
  });
  // teclas que o jogo não usa seguem para o Telão, para os atalhos dele continuarem valendo
  const minhas = /^(Space|Enter|NumpadEnter|Escape|Tab|Arrow\w+|Key[BTHRC]|Shift\w*)$/;
  for (const n of ['keydown', 'keyup']) addEventListener(n, e => { if (!e.repeat && !e.target?.matches?.('input,select,textarea') && (e.ctrlKey || e.altKey || !minhas.test(e.code))) manda({ k: 'tecla', n, code: e.code, key: e.key, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey }); });
  addEventListener('blur', () => manda({ k: 'solta' }));

  tela.aoAgir(a => sala.pede({ t: 'acao', partida: vista.partida, n: vista.n, a }));
  papeis(); manda({ k: 'pronto' });
  return { sala, sai: () => manda({ k: 'sai' }), get vista() { return vista; } };
}
