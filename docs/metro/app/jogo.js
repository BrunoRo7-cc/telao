// Junta as três partes: o motor decide, o mundo e a tela mostram. Nenhuma regra mora aqui.
import * as dados from '../regras/dados.js';
import * as motor from '../regras/motor.js';
import { decide } from '../regras/bots.js';
import { criaMundo } from '../mundo/mundo.js';
import { criaTela } from '../tela/tela.js';
import * as som from '../tela/som.js';
import { naSala, entraNaSala } from './online.js';

const $ = id => document.getElementById(id);
const espera = ms => new Promise(r => setTimeout(r, ms));
const LIMITE = 15000; // nenhuma animação pode prender a partida
const comLimite = (p, nome) => Promise.race([
  Promise.resolve(p).catch(e => console.error('animação', nome, e)),
  espera(LIMITE).then(() => 'tarde'),
]);

let mundo, tela, sala = null, estado = null, partida = 0, ritmo = 1, acorda = null;
const fila = []; // decisões das pessoas; clique durante animação espera aqui

const pessoas = () => estado.jogadores.filter(p => !p.bot && p.bot !== 0 && !p.falido).map(p => p.id);
const ehBot = id => { const b = estado.jogadores.find(p => p.id === id)?.bot; return b === 0 || !!b; };

function chega(acao) { fila.push(acao); acorda?.(); }
const proxima = () => fila.length ? Promise.resolve() : new Promise(r => { acorda = () => { acorda = null; r(); }; });

async function mostra(eventos, eu) {
  for (const ev of eventos) {
    const pronto = comLimite(mundo.anima(ev, estado), ev.t);
    // a tela só anuncia a soma quando os dados param na mesa
    await Promise.all([pronto, comLimite(tela.anima(ev.t === 'dados' ? { ...ev, pronto } : ev, estado), ev.t)]);
  }
  mundo.sincroniza(estado);
  tela.sincroniza(estado, eu);
}

async function joga(cfg) {
  const minha = ++partida;
  fila.length = 0;
  estado = motor.criaPartida({ semente: crypto.getRandomValues(new Uint32Array(1))[0], ...cfg });
  let eu = pessoas()[0] ?? null;
  await mundo.prepara?.(estado.jogadores.map(p => p.peao));
  if (minha !== partida) return null;
  mundo.sincroniza(estado);
  tela.comeca(estado, eu);
  mundo.camera('mesa');
  while (estado.fase !== 'fim' && minha === partida) {
    const agem = motor.quemAge(estado);
    if (!agem.length) throw new Error('Ninguém pode agir na fase ' + estado.fase);
    const pessoa = agem.find(id => !ehBot(id));
    let acao;
    if (pessoa) {
      eu = pessoa;
      tela.sincroniza(estado, eu);
      tela.mostraOpcoes(estado, eu, motor.opcoes(estado, eu));
      await proxima();
      if (minha !== partida) return null;
      acao = fila.shift();
    } else {
      await espera(450 / ritmo);
      if (minha !== partida) return null;
      acao = decide(estado, agem[0]);
    }
    const r = motor.aplica(estado, acao);
    if (!r.ok) {
      if (!pessoa) throw new Error('Computador tentou jogada inválida: ' + r.erro);
      tela.erro(r.erro);
      continue;
    }
    estado = r.estado;
    await mostra(r.eventos, eu);
    // o que foi clicado antes de a situação mudar já não vale
    fila.length = 0;
  }
  return minha === partida ? cfg : null;
}

function falha(e) {
  console.error(e);
  $('erro').textContent = 'O jogo parou por um erro: ' + (e?.message || e) + '. Recarregue a página para tentar de novo.';
  $('erro').hidden = false;
}

async function abre() {
  await document.fonts?.ready;
  const progresso = (fracao, texto) => { $('barra').style.transform = `scaleX(${fracao})`; if (texto) $('etapa').textContent = texto; };
  // o mundo de verdade fica atrás deste atalho, para poder ser remontado se a placa de vídeo cair e não voltar
  let real = await criaMundo({ canvas: $('mundo'), dados, qualidade: 'auto', progresso }), remontando = false, modoQ = 'auto';
  // enquanto o tabuleiro não volta, quem chama o mundo recebe uma resposta vazia e a partida segue
  const vazio = k => k === 'retrato' ? () => '' : k === 'anima' || k === 'prepara' ? async () => {} : () => 0;
  mundo = new Proxy({}, { get: (_, k) => remontando ? vazio(k) : real[k] });
  const liga = () => { real.aoClicar(i => estado && tela.casa(i, estado)); real.aoPassar(i => { $('mundo').style.cursor = i == null ? '' : 'pointer'; }); };
  const remonta = async () => {
    remontando = true;
    try { real.larga(); } catch (e) { console.warn(e); }
    $('mundo').style.visibility = 'hidden';
    const aviso = document.createElement('div'); aviso.setAttribute('role', 'status');
    aviso.style.cssText = 'position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:5;max-width:26rem;padding:1rem 1.4rem;border-radius:1rem;background:#fff6e0;color:#20160f;font:600 1.1rem/1.4 "Baloo 2",sans-serif;text-align:center;pointer-events:none';
    aviso.textContent = 'A placa de vídeo parou. O tabuleiro volta sozinho em até 2 minutos, e a partida está guardada.'; document.body.append(aviso);
    // depois de duas quedas seguidas o navegador recusa o 3D por cerca de dois minutos: pergunta de tempos em tempos
    const pode = () => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const ok = !g.isContextLost(); g.getExtension('WEBGL_lose_context')?.loseContext(); return ok; };
    for (;;) {
      if (pode()) try {
        const novo = $('mundo').cloneNode(false); novo.style.visibility = ''; $('mundo').replaceWith(novo);
        const m = await criaMundo({ canvas: novo, dados, qualidade: modoQ });
        if (m.fora()) { m.larga(); throw new Error('o vídeo caiu de novo'); }
        real = m; liga(); real.tamanho(innerWidth, innerHeight); real.velocidade(ritmo);
        if (estado) await real.prepara(estado.jogadores.map(p => p.peao));
        remontando = false;
        if (estado) { real.sincroniza(estado); real.camera('mesa'); } else real.camera('menu');
        break;
      } catch (e) { console.warn('jogo: o tabuleiro ainda não voltou', e); }
      await espera(8000);
    }
    aviso.remove();
  };
  tela = criaTela({ raiz: $('tela'), dados, regras: motor, som });
  const ajusta = () => mundo.tamanho(innerWidth, innerHeight);
  addEventListener('resize', ajusta);
  ajusta();

  tela.aoAgir(chega);
  tela.aoPedir(p => {
    if (p.t === 'camera') mundo.camera(p.modo, p.alvo);
    else if (p.t === 'qualidade') mundo.qualidade(modoQ = p.valor);
    else if (p.t === 'velocidade') velocidade(p.valor);
    else if (p.t === 'destaca') mundo.destaca(p.casas);
    else if (p.t === 'sair') { if (sala) sala.sai(); else { partida++; acorda?.(); } }
  });
  liga();

  let antes = performance.now();
  const quadro = agora => {
    // com o vídeo ainda ocupado, este quadro é pulado e o tempo dele entra no próximo
    if (remontando) antes = agora;
    else if (!mundo.ocupado()) { const dt = Math.min(2, (agora - antes) / 1000); antes = agora; mundo.atualiza(dt); }
    if (!remontando && mundo.fora() > 6) remonta();
    if (!remontando && mundo.arrasta()) requestAnimationFrame(() => setTimeout(() => requestAnimationFrame(quadro), 90));
    else requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);

  const prontos = await import('../mundo/retratos.js').then(m => m.RETRATOS, () => ({}));
  const retratos = Object.fromEntries(dados.PEOES.map(p => [p.id, prontos[p.id] || (() => { try { return mundo.retrato(p.id, 256); } catch { return ''; } })()]));
  $('carga').classList.add('some');
  if (naSala) { // aberto pelo Telão: a mesa e a partida são da sala
    mundo.camera('menu'); tela.retratos(retratos);
    sala = entraNaSala({ dados, motor, decide, mundo, tela, som, ritmo: () => ritmo, aoMudar: e => { estado = e; }, mostra: (eventos, e, eu) => { estado = e; return mostra(eventos, eu); } });
    return;
  }

  let cfg = null;
  for (;;) {
    if (!cfg) { estado = null; mundo.camera('menu'); cfg = await tela.menu({ retratos }); }
    const terminou = await joga(cfg);
    if (!terminou) { cfg = null; continue; }
    if (await tela.fim(estado) !== 'de_novo') cfg = null;
  }
}

function velocidade(v) { ritmo = v; mundo.velocidade(v); }

window.MQ = { velocidade, get estado() { return estado; }, get mundo() { return mundo; }, get tela() { return tela; }, get sala() { return sala; }, age: chega }; // para testes
abre().catch(falha);
