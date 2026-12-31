// Porta de entrada dos cenários (API no CONTRATO.md). Cada tema tem o seu módulo: LUZ, estilo(C) e arredores(C).
import * as THREE from 'three';
import { Ritmo, lim, mix, suave } from './util.js';
import { uniformes, criaMats, criaPart } from './materiais.js';
import { contexto, ergue, celula, junta } from './base.js';
import { camas } from './camas.js';
const MOD = { feira: () => import('./feira.js'), rio: () => import('./rio.js'), arraial: () => import('./arraial.js'), trem: () => import('./trem.js'), carnaval: () => import('./carnaval.js'), mata: () => import('./mata.js'), circo: () => import('./circo.js'), serra: () => import('./serra.js') };
const PARADO = { moveis: {}, mare: 0, vento: [0, 0], escuro: 0, balanco: [0, 0], geada: 0, avisos: [] };
// a planta traz pula e gelo de regras/monta.js; se ainda não trouxer, a legenda da fase diz
const completa = (fase, planta) => { const L = fase.legenda || {}, um = (mapa, cel) => mapa.forEach((l, z) => { for (let x = 0; x < l.length; x++) { const d = L[l[x]], c = cel[z]?.[x]; if (!d || !c) continue; if (d.pula && !c.pula) c.pula = d.pula; if (d.gelo && !c.gelo) c.gelo = true; } }); um(fase.mapa, planta.cel); for (const m of fase.moveis || []) { const p = planta.moveis.find(k => k.id === m.id); if (p) um(m.mapa, p.cel); } };

export async function criaCenario(tema, { fase, planta, qualidade = 'alta' }) {
  const T = await (MOD[tema] || MOD.feira)(), q = qualidade === 'auto' ? 'alta' : qualidade, U = uniformes(), mats = criaMats(U, q), ritmo = new Ritmo(), grupo = new THREE.Group(); grupo.name = 'cenario:' + tema; await ritmo.ja();
  U.uNoite.value = T.LUZ.noite || 0; completa(fase, planta); U.uMeio.value.set(planta.W / 2 % 1, planta.H / 2 % 1); const C = contexto(fase, planta, q, U, mats, ritmo, grupo), est = T.estilo(C), t0 = performance.now(), extras = [];
  // sempre duas luzes pontuais, para o número de luzes (e os programas da placa) não mudar entre os temas
  C.lumes = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 12, 1.5); l.position.set(0, 3, -20); grupo.add(l); return l; });
  const base = await ergue(C, est); await ritmo.ja(); const vive = await T.arredores(C, est); await ritmo.ja();
  // riscos de vento e folhas por cima da cozinha: aparecem fracos no aviso e fortes na rajada
  let raj = null; if (fase.eventos?.some(e => e.t === 'vento')) { const cx = [C.ex * 2 + 8, 1.3, C.ez * 2 + 3]; raj = [C.bota(criaPart(U, C.baixa ? 16 : 34, { tipo: 'rajada', caixa: cx, centro: [0, 1.0, 0], tam: 1.15, cor: new THREE.Color(1, 1, 1), alfa: .9 })), C.bota(criaPart(U, C.baixa ? 26 : 60, { tipo: 'folha', caixa: cx, centro: [0, 1.1, 0], tam: .2, cor: new THREE.Color(.28, .5, .07), cor2: new THREE.Color(.85, .4, .05) }))]; for (const r of raj) r.visible = false; } const cama = camas(C); await ritmo.ja(); if (q !== 'alta') { await junta(C); await ritmo.ja(); }
  const luz = { ...T.LUZ, sol: { ...T.LUZ.sol } };
  // suavizados: nada salta quando a pessoa entra no meio ou a fase recomeça
  let festa = .35, alerta = 0, avVento = 0, avEsc = 0, ultPontos = null, pulso = 0, avGe = 0; const V = [0, 0], B = [0, 0];
  const api = {
    grupo, luz, moveis: C.moveis, ms: 0, nivelAgua: () => C.nivelAgua?.() ?? -.4, maiorPedaco: 0,
    atualiza(t, dt, amb = PARADO, estado = null) {
      amb ||= PARADO; dt = lim(dt || 0, 0, .1); U.uT.value = t % 3600; const k = 1 - Math.exp(-dt * 5), av = n => { const a = (amb.avisos || []).find(x => x.t === n); return a ? a.falta : null; };
      V[0] = mix(V[0], amb.vento[0], k); V[1] = mix(V[1], amb.vento[1], k); const fv = av('vento'); avVento = mix(avVento, fv == null ? 0 : .34 + .1 * Math.sin(t * 9), k); const dv = C.dirVento || [1, 0]; U.uVento.value.set(V[0] + dv[0] * avVento, V[1] + dv[1] * avVento); if (raj) for (const r of raj) r.visible = U.uVento.value.length() > .05;
      B[0] = amb.balanco[0]; B[1] = amb.balanco[1]; U.uBal.value.set(B[0] * .6, B[1] * .6); const fm = av('mare'); alerta = mix(alerta, Math.max(fm == null ? 0 : lim(1 - fm / 5, .3, 1), amb.mare), k); U.uAlerta.value = alerta; U.uMare.value = amb.mare; const fe = av('escuro'); avEsc = mix(avEsc, fe == null ? 0 : 1, k); U.uEsc.value = Math.max(amb.escuro, avEsc * .55);
      const pts = estado?.pontos ?? null; if (pts != null && ultPontos != null && pts > ultPontos) pulso = 1; ultPontos = pts; pulso = Math.max(0, pulso - dt * .45); festa = mix(festa, estado?.etapa === 'fim' ? 1 : .32 + .10 * Math.min(4, estado?.combo || 0) * .5 + pulso * .6, k); U.uFesta.value = festa;
      const fg = av('geada'); avGe = mix(avGe, fg == null ? 0 : .30, k * .5); U.uGeada.value = Math.max(amb.geada || 0, avGe); cama?.(t, dt, estado); base.atualiza(t, dt, amb); vive?.(t, dt, amb, estado, { alerta, pulso, festa, vento: U.uVento.value, avisoVento: fv, avisoMare: fm, avisoEscuro: fe, avisoGeada: fg, avisoGiro: av('redemoinho'), giros: amb.redemoinhos || [] });
    },
    pisoDe: (cel, x, z, mv = null) => celula(C, est, cel, x, z, mv), extras,
    larga() { base.larga(); const vistos = new Set(); grupo.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) if (!vistos.has(m)) { vistos.add(m); m.dispose(); } }); for (const k of ['geral', 'rola', 'liso']) mats[k].dispose(); grupo.removeFromParent(); },
  };
  api.atualiza(0, 0, PARADO); api.ms = Math.round(performance.now() - t0); api.maiorPedaco = Math.round(ritmo.maior); return api;
}
export { suave };
