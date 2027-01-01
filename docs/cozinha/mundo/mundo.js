// Motor gráfico de Corre que Queima: junta cenário, objetos e bonecos, e é o único que toca no renderizador.
// Coordenadas: o grupo `raiz` já tira W/2 e H/2, então tudo dentro dele usa as medidas do MAPA.
import * as THREE from 'three';
import { INGREDIENTES, VASILHAS, BONECOS, CORES, FAZ } from '../regras/dados.js';
import { monta } from '../regras/monta.js';
import { ambiente } from '../regras/ambiente.js';
import { NUM } from '../regras/motor.js';
import { U, heroi } from './materiais.js';
import { posProcesso } from './pos.js';
import { forno } from './forno.js';
import { criaLuz } from './luz.js';
import { criaCamera } from './camera.js';
import { criaEfeitos, P } from './efeitos.js';
import { reacoes } from './reacoes.js';
import { criaTime } from './time.js';
import { ergue, contorna, traco } from './carga.js';
import { criaClima } from './clima.js';
import { protege } from './pinta.js';
import * as PROV from './provisorio.js';

const QUAL = { alta: { som: 4096, cada: 1 / 100, det: 1, fx: 1 }, media: { som: 2048, cada: 1 / 60, det: 1, fx: .7 }, baixa: { som: 1024, cada: 1 / 32, det: 0, fx: .45 } }, NIVEIS = ['alta', 'media', 'baixa'];
const HEROI = { rio: 1.2, carnaval: 1.2, mata: 1.5, circo: .5, serra: .8 }; // reforço de luz só nos bonecos
const ALTURA = NUM.vooAlto; const canal = new MessageChannel(), fila = []; canal.port1.onmessage = () => fila.shift()?.(); const pausa = () => new Promise(r => { fila.push(r); canal.port2.postMessage(0); });
const lim = (x, a, b) => x < a ? a : x > b ? b : x, dorme = ms => new Promise(r => setTimeout(r, ms));
// peças sem fundo deixam fresta na sombra: a sombra olha os dois lados
const fechaSombra = g => { g.traverse(o => { if (o.isMesh && o.castShadow && !Array.isArray(o.material) && o.material.shadowSide == null) o.material.shadowSide = THREE.DoubleSide; }); return g; };

// módulos dos colegas: o verdadeiro quando existe, o provisório enquanto não
const MOD = {}, FALTA = new Set(); let carregando = null;
async function pega(chave, url, nomes) { if (MOD[chave]) return; try { const m = await import(url); for (const n of nomes) if (typeof m[n] !== 'function' && typeof m[n] !== 'object') throw new Error('falta ' + n); MOD[chave] = m; FALTA.delete(chave); } catch (e) { if (!FALTA.has(chave)) console.warn(`mundo: ${url} ainda não serve (${e.message}); usando provisório`); FALTA.add(chave); } }
const modulos = () => carregando ||= Promise.all([pega('bonecos', '../bonecos/bonecos.js', ['criaBoneco']), pega('itens', '../objetos/itens.js', ['criaItem']), pega('estacoes', '../objetos/estacoes.js', ['criaEstacao']), pega('cenarios', '../cenarios/cenarios.js', ['criaCenario']), pega('icones', '../objetos/icones.js', ['ICONES']), pega('tinta', '../objetos/tinta.js', ['U']), pega('fases', '../fases/fases.js', ['FASES'])]).then(() => { carregando = null; });
const reclamou = new Set(), tenta = (nome, fn, senao) => { try { const r = fn(); if (r) return r; throw new Error('devolveu vazio'); } catch (e) { if (!reclamou.has(nome)) { reclamou.add(nome); console.warn('mundo: ' + nome + ' falhou, usando provisório.', e?.stack || e); } return senao(); } };

export async function criaMundo({ canvas, qualidade = 'auto', placas = false }) {
  const rend = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); rend.outputEncoding = THREE.LinearEncoding; rend.toneMapping = THREE.NoToneMapping; rend.shadowMap.enabled = true; rend.shadowMap.type = THREE.PCFSoftShadowMap; rend.shadowMap.autoUpdate = false; rend.info.autoReset = false; rend.setPixelRatio(1);
  const cena = new THREE.Scene(), raiz = new THREE.Group(), palco = new THREE.Group(); cena.add(raiz, palco); palco.visible = false; const luz = criaLuz(rend, cena), pos = posProcesso(rend), cam = criaCamera(), fxG = new THREE.Group(); raiz.add(fxG); const ef = criaEfeitos(fxG), clima = criaClima(fxG, ef);
  luz.poe('feira', null);
  // ---------- estado interno ----------
  let vivo = true, perdido = false, pronto = false, W = 1280, H = 720, dpr = 1, planta = null, fase = null, cen = null, T = 0, sombraT = 0, sombraJa = 3, quadroN = 0, modoQ = qualidade, nivel = 'alta', etapa = '', alvoEu = null, vez = 0, ultimaFase = null, menuE = null;
  const FUND = [], EST = new Map(), COZ = new Map(), ITENS = new Map(), POCO = new Map(), MV = new Map(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), vm = new THREE.Vector3(), PT = { x: 0, z: 0, a: 0 }, AMB0 = { moveis: {}, mare: 0, vento: [0, 0], escuro: 0, balanco: [0, 0], geada: 0, redemoinhos: [], avisos: [] }; let amb = AMB0;

  // ---------- qualidade ----------
  const fraco = () => { const gl = rend.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info'), n = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|basic render/i.test(n)) return 'baixa'; if (/RTX|Radeon RX|Radeon Pro|M\d (Pro|Max|Ultra)|GTX 1[06-9]/i.test(n)) return 'alta'; if (/Intel|UHD|Iris|Mali|Adreno|PowerVR|Vega|Radeon\(TM\) Graphics/i.test(n)) return 'baixa'; if (/Apple/i.test(n)) return matchMedia?.('(pointer:coarse)').matches ? 'baixa' : 'media'; return 'media'; };
  const poeNivel = n => { nivel = n; pos.qualidade(n); luz.sombra(QUAL[n].som); U.uDet.value = QUAL[n].det; ef.nivel = QUAL[n].fx; sombraJa = 3; };
  poeNivel(modoQ === 'auto' ? fraco() : modoQ);
  // automática: só corta quando o corte adianta. Mede em janelas de 0,7 s; a meta é a taxa da própria tela, com piso de 60
  const AU = { n: 0, s: 0, rapido: 1, hz: 60, fps: 60, espera: 0, antes: 0, veio: 1, bom: 0, trava: 0, lento: 0 };
  function mede(dt) {
    if (dt <= 0 || dt > .25) return; AU.n++; AU.s += dt; if (dt < AU.rapido && dt > .003) AU.rapido = AU.rapido * .7 + dt * .3; if (AU.s < .7) return; const fps = AU.n / AU.s; AU.fps = fps; if (AU.rapido < .5) AU.hz = Math.max(AU.hz * .995, Math.min(170, 1 / AU.rapido)); AU.n = 0; AU.s = 0; AU.rapido = 1; if (modoQ !== 'auto' || !pronto || cam.modo === 'vitrine') return;
    AU.trava = Math.max(0, AU.trava - .7); if (AU.espera > 0) { AU.espera -= .7; if (AU.espera <= 0 && AU.antes) { if (fps < AU.antes * 1.05) { pos.escala(AU.veio); AU.trava = 25; } AU.antes = 0; } return; }
    const meta = Math.max(58, AU.hz * .84), e = pos.escala(); if (fps < meta) { AU.bom = 0; if (AU.trava <= 0 && e > .6) { AU.veio = e; AU.antes = fps; AU.espera = 1.4; pos.escala(e - .1); } else if (fps < 48 && ++AU.lento > 4) { const i = NIVEIS.indexOf(nivel); AU.lento = 0; if (i < 2) { poeNivel(NIVEIS[i + 1]); pos.escala(.9); AU.espera = 1.4; AU.antes = 0; AU.trava = 0; } } } else { AU.lento = 0; if (++AU.bom > 14 && e < 1 && AU.trava <= 0) { AU.bom = 0; pos.escala(e + .05); } }
  }

  // ---------- lugar das coisas: as que estão sobre um móvel têm x,z locais a ele ----------
  function onde(o, p = PT) { const m = o.mv != null && amb.moveis[o.mv], q = m && MV.get(o.mv); if (!q) { p.x = o.x; p.z = o.z; p.a = 0; return p; } const x = o.x - q.W / 2, z = o.z - q.H / 2, c = Math.cos(m.a || 0), s = Math.sin(m.a || 0); p.x = m.x + q.W / 2 + x * c + z * s; p.z = m.z + q.H / 2 - x * s + z * c; p.a = m.a || 0; return p; }

  // ---------- itens: vivem num poço por tipo; mudar de mão é um deslize curto, não um salto ----------
  const chaveI = it => it.t === 'ing' ? 'ing:' + it.i : it.t;
  function novoItem(it) { const k = chaveI(it), l = POCO.get(k); let o = l?.pop(); if (!o) { const r = MOD.itens ? tenta('criaItem ' + k, () => MOD.itens.criaItem(it), () => PROV.criaItem(it)) : PROV.criaItem(it), g = new THREE.Group(); g.add(fechaSombra(r.grupo)); o = { r, g, k, id: '', pai: null, ox: 0, oy: 0, oz: 0, pop: -9, visto: 0, ry: 0 }; } o.id = it.id; o.pai = null; o.ox = o.oy = o.oz = 0; o.pop = -9; o.ry = 0; o.g.rotation.set(0, 0, 0); o.g.visible = true; ITENS.set(it.id, o); return o; }
  function guardaItem(o) { o.g.parent?.remove(o.g); o.pai = null; let l = POCO.get(o.k); if (!l) POCO.set(o.k, l = []); if (l.length < 24) l.push(o); else o.r.larga(); }
  function poeItem(it, pai, dt, t, bx = 0, by = 0, bz = 0) {
    let o = ITENS.get(it.id); if (o && o.k !== chaveI(it)) { ITENS.delete(it.id); guardaItem(o); o = null; } const nasceu = !o; if (nasceu) o = novoItem(it); o.visto = quadroN;
    if (o.contorno) contorna(o, false); if (o.pai !== pai) { if (!nasceu && o.pai) { v.setFromMatrixPosition(o.g.matrixWorld); pai.updateWorldMatrix(true, false); pai.worldToLocal(v); v.x -= bx; v.y -= by; v.z -= bz; if (v.lengthSq() < 9) { o.ox = v.x; o.oy = v.y; o.oz = v.z; } } pai.add(o.g); o.pai = pai; o.pop = T; o.g.rotation.set(0, 0, 0); }
    const e = Math.exp(-dt * 19); o.ox *= e; o.oy *= e; o.oz *= e; const d = Math.abs(o.ox) + Math.abs(o.oz); o.g.position.set(bx + o.ox, by + o.oy + d * .22, bz + o.oz); const q = T - o.pop, k = q < .4 ? Math.exp(-q * 9) * Math.sin(q * 26) * .22 : 0; o.g.scale.set(1 - k * .6, 1 + k, 1 - k * .6); try { o.r.sincroniza(it, t); } catch (x) { if (!reclamou.has('sinc')) { reclamou.add('sinc'); console.warn('mundo: sincroniza de item', x); } } return o;
  }

  // ---------- bonecos ----------
  const argB = () => ({ vel: 0, corre: false, acao: '', carrega: null, mira: 0, tonto: 0, caiu: 0, humor: 0 }), CARGA = { ing: 'ing', prato: 'prato', extintor: 'extintor' };
  async function novoCoz(c) {
    const o = { id: c.id, boneco: c.boneco, cor: c.cor, g: new THREE.Group(), r: null, arg: argB(), pop: T, poeira: 0, passo: 0, px: c.x, pz: c.z, y: 0, some: 0, novo: true, brilho: 0, em: 0 }; COZ.set(c.id, o); raiz.add(o.g); let r = null; const de = { cor: c.cor, qualidade: nivel, ferramentas: ferro };
    if (MOD.bonecos) try { r = await MOD.bonecos.criaBoneco(c.boneco, de); if (!r?.grupo || !r.mao) throw new Error('sem grupo ou mao'); } catch (e) { r = null; if (!reclamou.has('b' + c.boneco)) { reclamou.add('b' + c.boneco); console.warn('mundo: boneco ' + c.boneco + ' falhou', e?.stack || e); } } if (!r) r = await PROV.criaBoneco(c.boneco, de);
    if (COZ.get(c.id) !== o) { r.larga?.(); return null; } o.r = r; heroi(r); o.g.rotation.order = 'YXZ'; o.g.add(r.grupo); o.pop = T; return o;
  }
  // faca e pilão na mão do boneco: a peça da estação some enquanto alguém a usa, e o golpe cai junto do evento.
  let ferro = true; const semPeca = q => { const e = q.r.pecas, m = q.tipo === 'tabua' ? e?.faca || q.r.grupo.children[2] : q.tipo === 'pilao' ? e?.mao || q.r.grupo.children[2] : null; if (m) m.visible = quadroN - (q.usa ?? -9) > 1; };
  // encostado e virado para uma bancada: a comida na mão sobe acima do tampo
  const encosta = c => { if (c.alvo && EST.has(c.alvo)) return true; if (c.mv != null) return false; const x = c.x + Math.sin(c.ang || 0) * .62, z = c.z + Math.cos(c.ang || 0) * .62; return !!planta.cel[Math.floor(z)]?.[Math.floor(x)]?.est; };
  const tiraCoz = o => { for (const i of ITENS.values()) if (o.r && i.pai === o.r.mao) { ITENS.delete(i.id); guardaItem(i); } raiz.remove(o.g); COZ.delete(o.id); try { o.r?.larga?.(); } catch { } };

  // ---------- montagem da fase, sempre em pedaços curtos ----------
  const LADO = [THREE.BackSide, THREE.FrontSide, THREE.DoubleSide]; let tempos = {}, tM = 0; const marcaT = n => { const a = performance.now(); tempos[n] = Math.round(a - tM); tM = a; };
  let seguraS = null; void (() => seguraS); let relogio = performance.now(); const maior = { v: 0, onde: '' }, folego = async nome => { const d = performance.now() - relogio; if (d > maior.v) { maior.v = d; maior.onde = nome; } if (d > 9) { await pausa(); relogio = performance.now(); } };
  function desmonta() {
    pronto = false; for (const f of FUND) f.larga(); FUND.length = 0; for (const o of [...COZ.values()]) tiraCoz(o); for (const o of ITENS.values()) { o.g.parent?.remove(o.g); o.r.larga(); } ITENS.clear(); for (const l of POCO.values()) for (const o of l) o.r.larga(); POCO.clear(); for (const e of EST.values()) { e.g.parent?.remove(e.g); e.r.larga?.(); } EST.clear(); for (const m of MV.values()) raiz.remove(m.g); MV.clear(); if (cen) { cena.remove(cen.grupo); try { cen.larga?.(); } catch (e) { console.warn('mundo: larga do cenário', e); } cen = null; } ef.limpa(); clima.limpa(); alvoEu = null;
  }
  const VIZ = (pl, e) => { const x = e.x - .5 | 0, z = e.z - .5 | 0, L = pl.est || planta.est, q = (a, b) => { const id = pl.cel[b]?.[a]?.est; return id ? planta.est.find(k => k.id === id)?.e || null : null; }; return { n: q(x, z - 1), s: q(x, z + 1), l: q(x + 1, z), o: q(x - 1, z), L: undefined && L }; };
  let filaP = Promise.resolve();
  function prepara(f, estado, progresso) { const minha = ++vez, p = filaP.catch(() => { }).then(() => minha === vez && vivo ? montaFase(f, estado, progresso, minha) : false); filaP = p; return p; }
  async function montaFase(f, estado, progresso, minha) {
    const diz = (k, t) => { try { progresso?.(k, t); } catch (e) { console.error(e); } }, velha = () => minha !== vez || !vivo; const t0 = performance.now(); maior.v = 0; relogio = t0; tempos = {}; tM = t0; diz(.02, 'Acendendo o fogo'); await modulos(); marcaT('módulos'); relogio = performance.now(); if (velha()) return false;
    const ids = [...new Set((estado?.coz || []).map(c => c.boneco))]; if (ids.length) MOD.bonecos?.preparaBonecos?.(ids, nivel)?.catch?.(() => { }); // esculpe em paralelo com o cenário
    desmonta(); fase = f; planta = monta(f); amb = seguroAmb(f, estado?.t || 0); raiz.position.set(-planta.W / 2, 0, -planta.H / 2); palco.visible = false; raiz.visible = true; diz(.06, 'Armando a cozinha'); await folego('desmonta');
    const o = { fase: f, planta, qualidade: nivel }; relogio = performance.now(); if (MOD.cenarios) try { cen = await MOD.cenarios.criaCenario(f.tema, o); if (!cen?.grupo) throw new Error('sem grupo'); } catch (e) { console.warn('mundo: cenário ' + f.tema + ' falhou, usando provisório.', e?.stack || e); cen = null; } if (!cen) cen = await PROV.criaCenario(f.tema, o); if (velha()) { cen.larga?.(); cen = null; return false; } relogio = performance.now(); marcaT('cenário'); cena.add(cen.grupo); diz(.4, 'Pondo os caixotes no lugar');
    U.uHeroi.value = HEROI[f.tema] || 0; luz.area(planta.W, planta.H); luz.poe(f.tema, cen.luz); await folego('luz'); if (MOD.itens?.preparaObjetos || MOD.estacoes?.preparaObjetos) try { await (MOD.itens.preparaObjetos || MOD.estacoes.preparaObjetos)(nivel); } catch (e) { console.warn('mundo: preparaObjetos', e); } try { await protege(rend, MOD.tinta?.U.uAtlas?.value, pausa); } catch (e) { console.warn('mundo: textura', e); } marcaT('objetos'); relogio = performance.now(); if (velha()) return false; diz(.55, 'Pondo os caixotes no lugar');
    clima.comeca(f, planta); for (const m of planta.moveis) { const g = new THREE.Group(); raiz.add(g); MV.set(m.id, { g, W: m.W, H: m.H, m }); }
    for (const e of estado?.est || planta.est) { const pl = e.mv != null ? MV.get(e.mv)?.m : planta, viz = VIZ(pl || planta, e), op = { tema: f.tema, vizinhos: viz }, r = MOD.estacoes ? tenta('criaEstacao ' + e.e, () => MOD.estacoes.criaEstacao(e, op), () => PROV.criaEstacao(e)) : PROV.criaEstacao(e), g = new THREE.Group(); g.add(fechaSombra(r.grupo)); if (e.mv != null && MV.has(e.mv)) { const q = MV.get(e.mv); g.position.set(e.x - q.W / 2, 0, e.z - q.H / 2); q.g.add(g); } else { g.position.set(e.x, 0, e.z); raiz.add(g); } const so = !(viz.l || viz.o) || e.e === 'lixo' || e.e === 'caixa'; EST.set(e.id, { so, id: e.id, tipo: e.e, r, g, bate: -9, forca: 0, em: 0, em2: 0, mem: {}, ay: 0 }); await folego('estacao ' + e.e); if (velha()) return false; }
    await junta(); if (velha()) return false; marcaT('estações'); diz(.68, 'Chamando a Trupe'); for (const c of estado?.coz || []) { await novoCoz(c); relogio = performance.now(); if (velha()) return false; }
    marcaT('bonecos'); // cada comida que pode aparecer nesta fase nasce agora, para o jogo não engasgar no primeiro prato
    const amostra = amostras(f); for (let i = 0; i < amostra.length; i++) { novoItem({ id: '_' + i, ...amostra[i] }); await folego('item ' + chaveI(amostra[i])); }
    if (velha()) return false; diz(.78, 'Esquentando as panelas'); cam.caixa(-planta.W / 2, planta.W / 2, -planta.H / 2, planta.H / 2); cam.vai('jogo'); cam.corta(); await aquece(k => diz(.78 + .2 * k, 'Esquentando as panelas')); if (velha()) return false;
    for (const [id, i] of [...ITENS]) if (id[0] === '_') { ITENS.delete(id); guardaItem(i); } etapa = ''; pronto = true; sombraJa = 4; AU.n = AU.s = 0; AU.espera = 2; AU.antes = 0; ultimaFase = f; if (cam.modo === 'jogo') cam.abre(); luz.grau(pos.grau); api.carga = { ms: Math.round(performance.now() - t0), maiorPedaco: Math.round(maior.v), onde: maior.onde, tempos }; diz(1, 'Pronto'); return true;
  }
  // Funde o corpo parado das estações fixas em média e baixa (64 desenhos a menos); ali balança só o tampo.
  // Em alta a economia não apareceu no tempo de quadro, então cada estação fica solta e balança por inteiro.
  async function junta() {
    const J = MOD.estacoes?.juntaEstacoes, modoJ =juntar ?? (nivel === 'alta' ? 0 : 2); if (!J || !modoJ) return; for (const mv of [null, ...MV.keys()]) { const L = [], Q = [], casa = mv == null ? raiz : MV.get(mv).g; /* cada móvel funde as suas, no grupo dele, para andarem juntas */ for (const e of planta.est) { const q = EST.get(e.id); if (!q || (MV.has(e.mv) ? e.mv : null) !== mv || !q.r.corpo || modoJ === 1 && q.so) continue; q.g.updateMatrix(); q.r.grupo.updateMatrix(); L.push({ corpo: q.r.corpo, grupo: { matrix: q.g.matrix.clone().multiply(q.r.grupo.matrix), updateMatrix() { } } }); Q.push(q); }
    for (let i = 0; i < L.length; i += 24) { const p = L.slice(i, i + 24); if (p.length < 2) continue; try { const f = J(p); casa.add(fechaSombra(f.malha)); FUND.push(f); for (const q of Q.slice(i, i + 24)) q.so = false; } catch (e) { console.warn('mundo: juntaEstacoes', e); for (const s of p) s.corpo.visible = true; } await folego('junta estações'); } }
  }
  function amostras(f) { const l = [], ja = new Set(), junta = i => { if (!i || ja.has(i) || !INGREDIENTES[i]) return; ja.add(i); l.push({ t: 'ing', i, p: 'cru' }); for (const k in FAZ) if (FAZ[k].i.includes(i)) l.push({ t: 'ing', i, p: FAZ[k].p }); }; for (const e of planta.est) if (e.e === 'caixa') junta(e.i); l.push({ t: 'prato', c: [] }, { t: 'prato', c: [], sujo: true }, { t: 'extintor' }); for (const k in VASILHAS) l.push({ t: k, c: [], q: 0 }); if (planta.est.some(e => e.e === 'lenheiro' || e.lenha != null)) l.push({ t: 'lenha' }); void f; return l; }
  // compila tudo em paralelo e depois sobe as malhas para a placa aos poucos
  async function aquece(diz) {
    const alvo = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType }), c = cam.cam, escond = [], sombras = new THREE.Scene(), jaS = new Set(); raiz.updateMatrixWorld(true); for (const o of ITENS.values()) if (!o.g.parent) raiz.add(o.g); ef.fecha(); cena.updateMatrixWorld(); cena.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) escond.push([o, o.layers.mask, o.frustumCulled]); });
    for (const e of planta.est) { const q = EST.get(e.id); try { q?.r.sincroniza(e, 0, 0); } catch { } } cena.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine) && !escond.some(q => q[0] === o)) escond.push([o, o.layers.mask, o.frustumCulled]); });
    // a sombra usa um material próprio que o compile() não vê: ponho na cena um exemplar de cada variante, só para o forno
    for (const [o] of escond) { if (!o.castShadow || Array.isArray(o.material)) continue; const cd = o.customDepthMaterial, k = [cd?.uuid, !!o.isInstancedMesh, !!o.isSkinnedMesh, !!o.geometry.morphAttributes.position, o.material.shadowSide ?? 'l' + o.material.side, !!o.material.alphaTest].join(); if (jaS.has(k)) continue; jaS.add(k); if (cd) cd.side = o.material.shadowSide ?? LADO[o.material.side]; const x = o.clone(false); x.material = cd || new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: o.material.shadowSide ?? LADO[o.material.side] }); x.castShadow = false; sombras.add(x); }
    const mt = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), traco); cena.add(mt); /* na cena de verdade: com neblina o programa é outro, e compilava no meio da partida */ cena.traverse(o => { if (o.isLight) sombras.add(o.clone(false)); }); seguraS = sombras; const p0 = rend.info.programs.length; marcaT('antes do forno'); await forno(rend, [[cena, c], [sombras, c], pos.lote()], k => diz(k * .7)); cena.remove(mt); mt.geometry.dispose(); marcaT('forno'); const p1 = rend.info.programs.length; relogio = performance.now(); if (perdido) { alvo.dispose(); return; }
    for (const [o] of escond) { o.layers.mask = 0; o.frustumCulled = false; } let i = 0, passo = 6; while (i < escond.length && vivo && !perdido) { const a = performance.now(), fim = Math.min(escond.length, i + passo), i0 = i; for (; i < fim; i++) escond[i][0].layers.mask = escond[i][1]; rend.setRenderTarget(alvo); rend.render(cena, c); for (let k = i0; k < fim; k++) escond[k][0].layers.mask = 0; const d = performance.now() - a; if (d > maior.v) { maior.v = d; maior.onde = 'sobe malhas ' + i; } passo = d < 6 ? Math.min(60, passo * 2) : d > 14 ? Math.max(1, passo >> 1) : passo; diz(.7 + .2 * i / escond.length); await pausa(); }
    for (const [o, m, q] of escond) { o.layers.mask = m; o.frustumCulled = q; } rend.setRenderTarget(null); alvo.dispose(); if (perdido) return; await pausa(); pos.tamanho(W * dpr, H * dpr); rend.shadowMap.needsUpdate = true; const a = performance.now(); pos.render(cena, c); const d = performance.now() - a; if (d > maior.v) { maior.v = d; maior.onde = 'primeiro quadro'; } marcaT('malhas e quadro'); const p2 = rend.info.programs.length; tempos.programas = [p0, p1, p2]; await pausa(); relogio = performance.now();
  }
  const seguroAmb = (f, t) => { try { return ambiente(f, t) || AMB0; } catch (e) { if (!reclamou.has('amb')) { reclamou.add('amb'); console.warn('mundo: ambiente', e); } return AMB0; } };

  // ---------- eventos ----------
  const R = reacoes({ ef, cam, luz, EST, COZ, onde, tempo: () => T, amb: () => amb, icone: o => iconeDe(o), placas: () => placas, planta: () => planta, susto: f => { susto = Math.max(susto, f); }, clarao: f => { clar = Math.max(clar, f); }, item: id => ITENS.get(id), clima }); let susto = 0, clar = 0;
  function iconeDe(o) { if (o == null) return ef.icone('!', null, '#c0281c', '!'); if (typeof o === 'object') o = o.i || o.prato || o.e || o.t || o.o || '!'; const s = String(o), [a, b] = s.split(':'), SI = { ajuda: ['!', '#c0281c'], fogo: ['!', '#ff5a12'], lava: ['~', '#1f8fe0'], entrega: ['$', '#d99a10'] }[a]; if (SI) return ef.icone(s, null, SI[1], SI[0]); const I = MOD.icones?.ICONES, u = I && (I.ingredientes?.[a]?.[b || 'cru'] || I.ingredientes?.[a]?.cru || I.pratos?.[a] || I.vasilhas?.[a] || I.itens?.[a] || I.estacoes?.[a]); return ef.icone(s, u || null, INGREDIENTES[a]?.cor || '#c0281c', INGREDIENTES[a] ? '●' : '!'); }

  // ---------- quadro ----------
  const semEu = []; let msCpu = 0;
  function quadro(estado, f, dt, eu) {
    if (!vivo || perdido || !pronto) return; const ini = performance.now(); mede(dt); dt = lim(dt || 0, 0, .1); T += dt; quadroN++; eu = eu || semEu; if (!estado || !f || f !== fase && f.id !== fase.id) { estado = menuE || (menuE = { t: 0, etapa: 'menu', coz: [], est: planta.est, chao: [], pedidos: [] }); f = fase; menuE.est = planta.est; menuE.t = T; }
    const t = estado.t || 0; amb = seguroAmb(f, t); U.uT.value = T; const vx = amb.vento[0], vz = amb.vento[1]; U.uVento.value.set(vx, vz); ef.u.vento.value.set(vx * .9, vz * .9);
    if (estado.etapa !== etapa) mudaEtapa(estado, eu); const jogando = estado.etapa !== 'fim';
    for (const [id, m] of MV) { const a = amb.moveis[id]; if (a) { m.g.position.set(a.x + m.W / 2, 0, a.z + m.H / 2); m.g.rotation.y = a.a || 0; } }
    // estações
    const L = estado.est; R.comeca(dt, t, estado.etapa); for (let i = 0; i < L.length; i++) { const e = L[i], q = EST.get(e.id); if (!q) continue; const b = T - q.bate; if (b < .5) { const k = Math.exp(-b * 8) * Math.sin(b * 34) * q.forca, s = q.so ? k * .8 : 0, i = q.so ? 0 : k * 1.5, tp = q.r.tampo; q.g.scale.set(1 - s * .5, 1 + s, 1 - s * .5); if (q.so && q.treme) q.g.rotation.z = k * .25; if (tp) tp.scale.set(1 - i * .5, 1 + i, 1 - i * .5); } else if (q.bate > 0) { q.g.scale.set(1, 1, 1); q.g.rotation.z = 0; q.r.tampo?.scale.set(1, 1, 1); q.bate = -9; q.treme = 0; } try { q.r.sincroniza(e, T, dt); } catch (x) { if (!reclamou.has('se' + e.e)) { reclamou.add('se' + e.e); console.warn('mundo: sincroniza de ' + e.e, x); } } if (e.item) { if (e.e === 'esteira' && e.prog > 0) { const a = e.a || 0, c = Math.cos(a), s = Math.sin(a), dx = (e.dx || 0) * e.prog, dz = (e.dz || 0) * e.prog; poeItem(e.item, q.r.tampo || q.g, dt, T, dx * c - dz * s, 0, dx * s + dz * c); } else poeItem(e.item, q.r.tampo || q.g, dt, T); } if (ferro) semPeca(q); R.estacao(e, q, dt, t); }
    // soltos no chão, boiando ou voando
    let agua = -.05; if (cen.nivelAgua) try { const y = cen.nivelAgua(); if (Number.isFinite(y)) agua = y; } catch { } const S = estado.chao; for (let i = 0; i < S.length; i++) { const s = S[i], p = onde(s), o = poeItem(s.item, raiz, dt, T, p.x, s.boia ? agua + .04 * Math.sin(T * 2.3 + p.x) : s.y || 0, p.z), vel = Math.hypot(s.vx || 0, s.vz || 0); if (s.giro) { o.ry += dt * 8; o.g.rotation.set(.35 * Math.sin(T * 5 + p.x), o.ry, .35 * Math.cos(T * 4.3)); } else if (s.voo) { const u = s.voo.t, e = Math.abs(Math.cos(Math.PI * u)); o.g.scale.set(1 - .10 * e, 1 + .22 * e, 1 - .10 * e); if (s.item.t === 'ing') o.g.rotation.set(u * 6.283, 0, 0); else o.g.rotation.set(.16 * Math.sin(u * 12.57), 0, .16 * Math.sin(u * 9.4)); } else if (s.y > .05 && vel > 1) { o.ry += dt * 9; o.g.rotation.set(o.ry * .9, o.ry, 0); } else { o.g.rotation.x *= Math.exp(-dt * 14); } R.solto(s, p, vel, dt, o); }
    // cozinheiros
    let cx = 0, cz = 0, cn = 0, np = 0; const Z = estado.coz, pe = pos.grau.pe.value; for (let i = 0; i < Z.length; i++) {
      const c = Z[i]; let o = COZ.get(c.id); if (o && (o.boneco !== c.boneco || o.cor !== c.cor)) { tiraCoz(o); o = null; } if (!o) { novoCoz(c).catch(e => console.error(e)); o = COZ.get(c.id); } o.visto = quadroN; const p = onde(c), meu = eu.includes(c.id); let ang = (c.ang || 0) + p.a; if (!jogando) { o.vira = (o.vira ?? 0) + (1 - (o.vira ?? 0)) * (1 - Math.exp(-dt * 5)); ang = Math.atan2(Math.sin(ang), Math.cos(ang)) * (1 - o.vira); } else o.vira = 0;
      const vo = c.voo, sobe = vo ? Math.sin(Math.PI * vo.t) * ALTURA : c.y || 0; o.g.position.set(p.x, sobe, p.z); o.g.rotation.set(0, ang, 0); const b = T - o.pop; if (b < .5) { const k = b < .22 ? 1 - (1 - b / .22) ** 3 : 1 + Math.exp(-(b - .22) * 12) * Math.sin((b - .22) * 30) * .12; o.g.scale.set(1 / Math.sqrt(Math.max(.2, k)), Math.max(.02, k), 1 / Math.sqrt(Math.max(.2, k))); } else if (o.pop > 0) { o.g.scale.set(1, 1, 1); o.pop = -9; } else if (vo) { const e = Math.abs(Math.cos(Math.PI * vo.t)), k = vo.t < .08 ? -.22 * (1 - vo.t / .08) : .20 * e * e - .07 * (1 - e); o.g.scale.set(1 - k * .5, 1 + k, 1 - k * .5); o.voava = true; } else if (o.voava) { o.voava = false; o.pouso = T; } if (!vo && o.pouso > 0 && b >= .5) { const q = T - o.pouso; if (q > .5) { o.pouso = 0; o.g.scale.set(1, 1, 1); } else { const k = -.30 * Math.exp(-q * 8) * Math.cos(q * 22); o.g.scale.set(1 - k * .6, 1 + k, 1 - k * .6); } }
      const a = o.arg; a.vel = Math.hypot(c.vx || 0, c.vz || 0); a.corre = c.corre > 0 || c.corre === true; a.acao = c.acao || ''; a.carrega = c.mao ? CARGA[c.mao.t] || 'vasilha' : null; a.mira = c.mira || 0; a.perto = !!c.mao && encosta(c); a.golpe = undefined; const gp = ferro && MOD.bonecos?.GOLPES?.[c.acao]; if (gp) { const L = estado.est; for (let k = 0; k < L.length; k++) if (L[k].id === c.alvo) { a.golpe = (L[k].prog || 0) * gp; const q = EST.get(c.alvo); if (q) q.usa = quadroN; break; } } if (vo) { a.vel = 0; a.corre = false; a.acao = ''; } a.tonto = +c.tonto || 0; a.caiu = +c.caiu || 0; a.humor = o.humor || 0; if (o.r) { try { o.r.atualiza(dt, a); } catch (x) { if (!reclamou.has('ab' + c.boneco)) { reclamou.add('ab' + c.boneco); console.warn('mundo: atualiza de ' + c.boneco, x); } } if (c.mao) { ergue(o.r.mao, cam.cam, a.carrega, vm); contorna(poeItem(c.mao, o.r.mao, dt, T, vm.x, vm.y, vm.z), true); } } if (vo) { /* de mãos vazias dá uma cambalhota pelo meio do corpo; com carga só se inclina. Depois do boneco, para não confundir a inércia dele */ const u = vo.t, g = c.mao ? .30 * Math.sin((u - .5) * Math.PI) : 6.2832 * lim((u - .12) / .76, 0, 1) ** 1 , M = .72; o.g.rotation.x = g; o.g.position.y += M * (1 - Math.cos(g)); o.g.position.x -= Math.sin(ang) * Math.sin(g) * M; o.g.position.z -= Math.cos(ang) * Math.sin(g) * M; } o.g.visible = !(c.caiu > 0); R.cozinheiro(c, o, p, ang, meu, dt, t, estado); if (c.alvo && meu && jogando) R.alvo(c, estado);
      if (!c.caiu) { const pz = meu || eu.length === 0 ? 2.2 : 1; cx += p.x * pz; cz += p.z * pz; cn += pz; } if (np < 6) { const q = pe[np++]; q.set(p.x - planta.W / 2, .9, p.z - planta.H / 2, c.caiu ? 0 : 1); }
    } for (; np < 6; np++) pe[np].w = 0; for (const o of COZ.values()) if (o.visto !== quadroN && o.visto) tiraCoz(o); for (const [id, o] of ITENS) if (o.visto !== quadroN) { ITENS.delete(id); guardaItem(o); }
    R.ambiente(amb, dt, planta, estado); clima.passo(amb, dt, T, estado.etapa === 'jogando'); try { cen.atualiza?.(T, dt, amb, estado); } catch (x) { if (!reclamou.has('cen')) { reclamou.add('cen'); console.warn('mundo: atualiza do cenário', x?.stack || x); } }
    // móvel parado que vai sair: treme cada vez mais, casco e estações juntos (o cenário repõe a posição do casco a cada quadro)
    for (let i = 0; i < amb.avisos.length; i++) { const w = amb.avisos[i]; if (w.t !== 'movel' || estado.etapa !== 'jogando') continue; const m = MV.get(w.id), k = 1 - w.falta / 1.5, y = Math.abs(Math.sin(T * 31)) * .028 * k, g = Math.sin(T * 43) * .011 * k; for (const o of [m?.g, cen.moveis?.[w.id]]) if (o) { o.position.y += y; o.rotation.y += g; } }
    // câmera, luz e correção de cor
    if (cn) cam.respira(cx / cn - planta.W / 2, cz / cn - planta.H / 2); const mesa = estado === menuE && time.tem; cam.time = mesa; cam.inclina(-(amb.balanco[0] || 0) * .012); cam.passo(dt); time.g.visible = mesa; const longe = mesa ? time.quadro(dt, cam.cam, W, H) : 0; luz.forca(1 - .8 * amb.escuro); const F = pos.grau; F.esc.value = amb.escuro * .88; const final = estado.etapa === 'jogando' && estado.resta <= 10 && estado.resta > 0 && estado.modo !== 'semfim'; susto = Math.max(susto - dt * 1.6, 0); F.susto.value = Math.max(susto, final ? .16 + .12 * Math.cos(estado.resta * Math.PI * 2) : 0); clar = Math.max(0, clar - dt * 3); F.clar.value = clar * .16;
    const fo = pos.foco; fo.x = cam.C.d + planta.H / 2 + 1.5; fo.y = 1.5; fo.z = cam.modo === 'jogo' ? .9 : cam.modo === 'fim' ? 1.6 : .7; if (cam.modo === 'fim') { fo.x = cam.C.d + 1.6; fo.y = .6; } if (mesa) { fo.x = longe + 1.2; fo.y = 5; fo.z = 1.5; }
    pinta(dt); msCpu += (performance.now() - ini - msCpu) * .06;
  }
  function pinta(dt) {
    const E = luz.E; ef.u.amb.value.copy(E.ceu).multiplyScalar(.62).addScalar(.22 * E.noite).lerp(E.sol, .12); ef.u.sol.value.copy(E.sol).multiplyScalar(Math.min(1, E.fs * .30)); ef.u.lz.value.set(E.dir[0], E.dir[1], E.dir[2]); ef.passo(T, H * dpr / Math.tan(cam.cam.fov * Math.PI / 360) * .5); ef.fecha();
    sombraT += dt; if (sombraJa > 0 || sombraT >= QUAL[nivel].cada) { rend.shadowMap.needsUpdate = true; sombraT = 0; if (sombraJa > 0) sombraJa--; } rend.info.reset(); pos.render(cena, cam.cam);
  }
  function mudaEtapa(e, eu) {
    const de = etapa; etapa = e.etapa; if (etapa === 'menu') { if (cam.modo !== 'menu') cam.vai('menu'); return; } if (etapa === 'fim') { let x = 0, z = 0, n = 0, r = 0; for (const c of e.coz) { const p = onde(c); x += p.x; z += p.z; n++; } if (n) { x /= n; z /= n; for (const c of e.coz) { const p = onde(c); r = Math.max(r, Math.hypot(p.x - x, p.z - z)); } } else { x = planta.W / 2; z = planta.H / 2; } cam.vai('fim', { x: x - planta.W / 2, z: z - planta.H / 2, d: lim(5.4 + r * 2.1 * Math.max(1, 1.78 / (W / H)), 6.5, cam.base.d * .92) }); return; }
    if (cam.modo !== 'jogo') { cam.vai('jogo'); if (de === 'fim' || de === 'menu') cam.abre(); } void eu;
  }

  // ---------- mesa: o time de pé na frente da cozinha escolhida (time.js) ----------
  const time = criaTime({
    arg: argB, nasce: async (id, cor) => { await modulos(); let r = null; try { r = MOD.bonecos && await MOD.bonecos.criaBoneco(id, { cor, qualidade: nivel, ferramentas: false }); } catch (e) { console.warn('mundo: time', e); } r ||= await PROV.criaBoneco(id, { cor }); heroi(r); return r; },
    esquenta: async () => { while (vivo && !(pronto && !perdido)) await dorme(50); if (vivo) await forno(rend, [[cena, cam.cam]]); },
  }); cena.add(time.g);

  // ---------- vitrine: a Trupe em pé, em cima de caixotes pintados ----------
  let juntar; const VIT = [], VITLUZ = { sol: { cor: '#FFEBCB', forca: 3.0, dir: [-.45, .72, .62] }, ceu: '#F6C98A', chao: '#B4607A', exposicao: 1, grau: { vinheta: 1.5 } }; let vitN = 0;
  async function vitrine(l) {
    const minha = ++vitN; l = (l || []).filter(Boolean).map((b, i) => typeof b === 'string' ? { id: b, cor: CORES[i % 6] } : { id: b.boneco || b.id, cor: b.cor || CORES[i % 6] }); if (!l.length) { if (palco.visible && fase) { U.uHeroi.value = HEROI[fase.tema] || 0; luz.poe(fase.tema, cen?.luz); luz.area(planta.W, planta.H); luz.grau(pos.grau); sombraJa = 3; } palco.visible = false; if (cen) cen.grupo.visible = true; raiz.visible = true; for (const q of VIT.splice(0)) { palco.remove(q.g); q.r.larga?.(); } if (cam.modo === 'vitrine') cam.vai(etapa === 'menu' || !etapa ? 'menu' : 'jogo'); return; }
    await modulos(); for (let i = 0; i < l.length; i++) { const q = VIT[i]; if (q && q.id === l[i].id && q.cor === l[i].cor) continue; let r = null; try { r = MOD.bonecos && await MOD.bonecos.criaBoneco(l[i].id, { cor: l[i].cor, qualidade: nivel }); } catch (e) { console.warn('mundo: vitrine', e); } if (!r) r = await PROV.criaBoneco(l[i].id, { cor: l[i].cor }); if (minha !== vitN) { r.larga?.(); return; } heroi(r); if (q) { palco.remove(q.g); q.r.larga?.(); } const g = new THREE.Group(), cx = PROV.criaEstacao({ e: 'balcao', a: 0 }).grupo; cx.scale.set(.9, .42, .9); r.grupo.position.y = .42 * .9; g.add(cx, r.grupo); palco.add(g); VIT[i] = { ...l[i], g, r, arg: argB(), t: T }; try { r.gesto?.('comemora'); } catch { } }
    for (const q of VIT.splice(l.length)) { palco.remove(q.g); q.r.larga?.(); } const n = VIT.length; VIT.forEach((q, i) => { const k = i - (n - 1) / 2; q.g.position.set(k * 1.35, 0, -Math.abs(k) * .22); q.g.rotation.y = -k * .10; }); palco.visible = true; raiz.visible = false; if (cen) cen.grupo.visible = false; U.uHeroi.value = 0; luz.poe('feira', VITLUZ); cena.background = new THREE.Color(1.5, .78, .26); luz.area(9, 4); luz.grau(pos.grau); sombraJa = 3; cam.vai('vitrine', { d: Math.max(5.2, (n * 1.35 + .8) / 2 / Math.tan(12 * Math.PI / 180) / Math.min(2, W / H)), y: .95 }); cam.corta();
  }
  function quadroVitrine(dt) { mede(dt); dt = lim(dt || 0, 0, .1); T += dt; U.uT.value = T; for (const q of VIT) try { q.r.atualiza(dt, q.arg); } catch { } cam.passo(dt); pos.foco.z = 0; pinta(dt); }

  // ---------- queda e volta da placa ----------
  const caiuGL = e => { e.preventDefault(); perdido = true; console.warn('mundo: a placa de vídeo caiu; esperando voltar'); }, voltouGL = async () => { await dorme(0); perdido = false; rend.shadowMap.enabled = true; rend.shadowMap.autoUpdate = false; luz.renasce(); ef.renasce(); try { await protege(rend, MOD.tinta?.U.uAtlas?.value, pausa); } catch (e) { console.warn(e); } const q = pos.q; pos.qualidade(q === 'baixa' ? 'media' : 'baixa'); pos.qualidade(q); if (pronto) { pronto = false; cena.updateMatrixWorld(); try { await forno(rend, [[cena, cam.cam], pos.lote()]); } catch (e) { console.warn(e); } pronto = true; } sombraJa = 4; api.voltas++; };
  canvas.addEventListener('webglcontextlost', caiuGL); canvas.addEventListener('webglcontextrestored', voltouGL);

  const api = {
    carga: null, voltas: 0, prepara,
    quadro(estado, f, dt, eu) { if (palco.visible) { if (vivo && !perdido) quadroVitrine(dt); return; } quadro(estado, f, dt, eu); },
    evento(ev, estado) { if (!pronto || perdido || !ev) return; try { R.evento(ev, estado); } catch (e) { if (!reclamou.has('ev' + ev.t)) { reclamou.add('ev' + ev.t); console.warn('mundo: evento ' + ev.t, e?.stack || e); } } },
    projeta(x, y, z, saida) { const o = saida || [0, 0, true]; v2.set(x - (planta ? planta.W / 2 : 0), y, z - (planta ? planta.H / 2 : 0)).project(cam.cam); o[0] = (v2.x * .5 + .5) * W; o[1] = (.5 - v2.y * .5) * H; o[2] = v2.z < 1 && Math.abs(v2.x) < 1.05 && Math.abs(v2.y) < 1.05; return o; },
    /* o contrário de projeta: onde o raio que sai do ponto da tela cruza a altura y da cozinha; null se não cruza */
    ponto(px, py, y = 0) { const nx = px / W * 2 - 1, ny = 1 - py / H * 2; v2.set(nx, ny, -1).unproject(cam.cam); const ax = v2.x, ay = v2.y, az = v2.z; v2.set(nx, ny, .9).unproject(cam.cam); const k = (y - ay) / (v2.y - ay); return k > 0 && Number.isFinite(k) ? [ax + (v2.x - ax) * k + (planta ? planta.W / 2 : 0), az + (v2.z - az) * k + (planta ? planta.H / 2 : 0)] : null; },
    async menu(tema) { if (palco.visible) await vitrine(null); if (!tema) { if (cam.modo === 'menu') cam.vai('jogo'); return; } await modulos(); if (!pronto || fase?.tema !== tema) { const f = MOD.fases?.FASES.find(q => q.tema === tema) || (await import('../regras/exemplo.js')).FASE_EXEMPLO, ok = await prepara(f.tema === tema ? f : { ...f, tema }, null, null); if (!ok) return; } etapa = 'menu'; menuE = null; cam.vai('menu'); cam.corta(); },
    // vitrine(lugares, vao): com vao ({esq,dir,topo,base} em px, ou {} para a reserva padrão) é o time da mesa, na frente da cozinha do menu. Pode chamar a cada cena: só refaz quem mudou
    vitrine: (l, vao) => vao ? time.poe(l, vao).catch(e => console.warn('mundo: time', e)) : vitrine(l), tamanho(w, h, d) { W = Math.max(2, w); H = Math.max(2, h); dpr = lim(d || 1, .5, 2.5); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); rend.setSize(canvas.width, canvas.height, false); pos.tamanho(canvas.width, canvas.height); cam.tamanho(W, H); },
    qualidade(q) { if (q === undefined) return modoQ; if (q !== 'auto' && !QUAL[q]) return modoQ; modoQ = q; pos.escala(1); poeNivel(q === 'auto' ? fraco() : q); AU.trava = 0; AU.antes = 0; AU.espera = 1.4; return q; },
    margens(m) { cam.margens(m); }, tremor(on) { cam.liga(on); }, placas(on) { placas = !!on; },
    medidas() { const i = rend.info; return { fps: Math.round(AU.fps), desenhos: i.render.calls, triangulos: i.render.triangles, escala: pos.escala(), nivel, interna: pos.interna, ms: +msCpu.toFixed(2), programas: i.programs?.length || 0, geometrias: i.memory.geometries, texturas: i.memory.textures, faltam: [...FALTA], carga: api.carga, hz: Math.round(AU.hz) }; },
    larga() { vivo = false; vez++; canvas.removeEventListener('webglcontextlost', caiuGL); canvas.removeEventListener('webglcontextrestored', voltouGL); time.larga(); desmonta(); clima.larga(); ef.larga(); luz.larga(); pos.larga(); rend.dispose(); },
    _: { set juntar(v) { juntar = v; }, set ferro(v) { ferro = v; }, rend, cena, cam, pos, luz, ef, clima, COZ, EST, ITENS, get cen() { return cen; }, get fase() { return ultimaFase; }, P, BONECOS },
  };
  api.tamanho(canvas.clientWidth || 1280, canvas.clientHeight || 720, Math.min(2, globalThis.devicePixelRatio || 1)); return api;
}
