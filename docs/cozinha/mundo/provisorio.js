// Provisórios com a mesma API dos módulos dos colegas. Só aparecem quando o módulo verdadeiro falta ou falha.
import * as THREE from 'three';
import { INGREDIENTES } from '../regras/dados.js';
import { Massa, PI, redondo } from './util.js';
import { comum, esmaltado, PAD, lin } from './materiais.js';
let mF, mE; const fosco = () => mF ||= comum(), verniz = () => mE ||= esmaltado(), geos = new Map();
const malha = (chave, faz, mat = fosco()) => { let g = geos.get(chave); if (!g) { const m = new Massa(7); faz(m); g = m.pronta(); geos.set(chave, g); } const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; return o; };
const CORPO = { capivara: '#a8703f', onca: '#eda63a', tucano: '#2b2f3a', tamandua: '#7d7468', mico: '#ea8a25', lobo: '#cf6a35', boto: '#ee9bb0', boitata: '#3f9a5a', mula: '#6b4030', dragao: '#d8452e' };

export async function criaBoneco(id, { cor }) {
  const c = CORPO[id] || '#b08050', grupo = new THREE.Group(), gira = new THREE.Group(), mao = new THREE.Object3D(); grupo.add(gira);
  const corpo = malha('b' + id + cor, m => { m.cor(c, .85).torno([[0, .16], [.16, .17], [.27, .30], [.27, .46], [.17, .66], [0, .70]], 24); m.bola(.27, 0, .88, 0, .92, 26); for (const s of [-1, 1]) { m.bola(.085, s * .19, 1.10, 0, 1, 12); m.bola(.065, s * .12, .10, .03, 1, 12); m.cor('#1b1210', .2).bola(.040, s * .105, .92, .235, 1.2, 12); m.cor(c, .85); } m.cor('#f3dfc0', .85).bola(.12, 0, .81, .19, .75, 16); m.cor('#2a1a14', .3).bola(.036, 0, .85, .305, .8, 10); m.cor(cor, .7).torno([[.275, .33], [.285, .46], [.19, .63], [.165, .66]], 24, 0, 0, .006); m.cor(cor, .8).torno([[.262, .98], [.25, 1.06], [.17, 1.15], [0, 1.185]], 24).bola(.05, .1, 1.02, -.27, 1, 10); });
  const bE = malha('br' + id, m => { m.cor(c, .85).barra([0, 0, 0], [0, -.05, .22], .058, 10, .066); m.bola(.075, 0, -.05, .24, 1, 12); }), bD = bE.clone(); bE.position.set(.24, .56, .02); bD.position.set(-.24, .56, .02); gira.add(corpo, bE, bD); mao.position.set(0, .56, .40); gira.add(mao);
  let t = 0, anda = 0, g = 0; return {
    grupo, mao, atualiza(dt, e) {
      const v = Math.min(1, (e.vel || 0) / 4); anda += dt * (6 + 9 * v) * (v > .05 ? 1 : 0); t += dt; g = Math.max(0, g - dt * 3); const q = Math.sin(anda * 2), age = e.acao === 'corta' || e.acao === 'soca' || e.acao === 'lava'; corpo.position.y = Math.abs(q) * .05 * v + g * .12 * Math.sin(g * PI); corpo.rotation.z = Math.sin(anda) * .09 * v; corpo.rotation.x = v * .10 + (e.corre ? .25 : 0); corpo.scale.y = 1 + Math.sin(t * 2.6) * .012;
      const alto = e.carrega || age ? 0 : 1.05; bE.rotation.x = alto + Math.sin(anda) * .7 * v; bD.rotation.x = alto - Math.sin(anda) * .7 * v; if (age) bE.rotation.x = -.5 + Math.sin(t * 22) * .5; if (e.mira) { bE.rotation.x = bD.rotation.x = -1.2 * e.mira; } gira.rotation.y = e.tonto > 0 ? t * 6 : 0; gira.rotation.z = e.tonto > 0 ? Math.sin(t * 9) * .16 : 0; gira.scale.setScalar(e.caiu > 0 ? .001 : 1);
    }, gesto() { g = 1; }, larga() { },
  };
}
export async function preparaObjetos() { }
const corIng = c => { const [i, p] = c.split(':'), k = lin(INGREDIENTES[i]?.cor || '#888'); if (p === 'queimado') k.multiplyScalar(.12); return k; };
export function criaItem(item) {
  const grupo = new THREE.Group(); let antes = ''; const pedaco = (c, x, y, z, s, cru) => { const o = malha((cru ? 'cr' : 'pc') + c, m => { m.cor(corIng(c), .5); if (cru) m.bola(.17, 0, .16, 0, .95, 20); else for (let k = 0; k < 6; k++) m.caixa(.075, .05, .075, Math.cos(k * 1.05) * .09, .002 * k, Math.sin(k * 1.05) * .09, .014, k); }, verniz()); o.position.set(x, y, z); o.scale.setScalar(s); grupo.add(o); };
  const sincroniza = it => {
    const k = it.t + (it.i || '') + (it.p || '') + (it.c || '').toString() + (it.sujo ? 1 : 0) + (it.q >= 2 ? 'Q' : ''); if (k === antes) return; antes = k; grupo.clear();
    if (it.t === 'ing') pedaco(it.i + ':' + it.p, 0, 0, 0, 1, it.p === 'cru'); else if (it.t === 'extintor') grupo.add(malha('ext', m => { m.cor('#d9261c', .3).torno([[0, 0], [.10, 0], [.11, .02], [.11, .30], [.05, .38], [.04, .42], [0, .42]], 20); m.cor('#20242a', .5).caixa(.13, .04, .04, .02, .42, 0, .01).barra([.05, .43, 0], [.13, .20, .06], .015); }, verniz()));
    else if (it.t === 'prato') { grupo.add(malha(it.sujo ? 'ps' : 'p', m => m.cor(it.sujo ? '#b09a78' : '#fbf8f0', .3).torno([[0, .008], [.12, .008], [.23, .042], [.235, .05], [.225, .052], [.12, .022], [0, .02]], 30), verniz())); it.c.forEach((c, n) => pedaco(c, (n % 2 - .5) * (it.c.length > 1 ? .16 : 0), .025, ((n >> 1) - .5) * (it.c.length > 2 ? .14 : 0), .75)); }
    else { grupo.add(malha('v' + it.t, m => { const r = .21, h = it.t === 'panela' ? .2 : it.t === 'cesto' ? .15 : .06; m.cor(it.t === 'panela' ? '#c4672f' : '#565b62', .3, it.t === 'panela' ? .9 : .6).torno([[0, 0], [r - .02, 0], [r, .02], [r, h], [r + .012, h + .008], [r - .012, h + .006], [r - .016, .02], [0, .018]], 28); m.cor('#2a1c16', .6); if (it.t === 'panela') for (const s of [-1, 1]) m.barra([s * r, h * .75, -.05], [s * (r + .06), h * .75, .05], .014); else m.barra([r, h * .8, 0], [r + .22, h, 0], .018); }, verniz())); it.c.forEach((c, n) => pedaco(it.q >= 2 ? c.replace(/:.*/, ':queimado') : c, Math.cos(n * 2.1) * .08, it.t === 'panela' ? .10 : .025, Math.sin(n * 2.1) * .08, .7)); }
  };
  sincroniza(item); return { grupo, sincroniza, larga() { grupo.clear(); } };
}
const EST = { balcao: '#d99a55', caixa: '#c98a48', tabua: '#e6b070', pilao: '#a5693a', liquidificador: '#58b7a5', fogao: '#e4e6e2', fritadeira: '#c9ced0', forno: '#b5553a', pratos: '#5a9bd0', pia: '#8fc6cf', devolve: '#c07a86', entrega: '#eab53c', lixo: '#58695f', esteira: '#4b5058' };
export function criaEstacao(est) {
  const grupo = new THREE.Group(), tampo = new THREE.Object3D(); tampo.position.y = .9; grupo.rotation.y = est.a || 0;
  grupo.add(malha('e' + est.e + (est.i || ''), m => {
    m.cor(EST[est.e] || '#cc9', .6).pad(est.e === 'fogao' || est.e === 'pia' ? 0 : PAD.pintada).caixa(.96, .80, .92, 0, 0, 0, .035); m.cor('#f0d6a8', .6).pad(PAD.madeira).caixa(1, .1, 1, 0, .8, 0, .03);
    if (est.e === 'caixa') { m.cor(INGREDIENTES[est.i]?.cor || '#fff', .5); for (let k = 0; k < 9; k++) m.bola(.15, (k % 3 - 1) * .25, .92, ((k / 3 | 0) - 1) * .25, .9, 14); } if (est.e === 'tabua') m.cor('#f7dba6', .6).pad(PAD.madeira).caixa(.72, .04, .52, 0, .9, 0, .012); if (est.e === 'fogao') m.cor('#25262b', .4, .5).torno([[.17, 0], [.26, 0], [.26, .03], [.17, .03]], 28, 0, .9, 0);
    if (est.e === 'entrega') m.cor('#fff3d0', .5).caixa(.7, .03, .7, 0, .9, 0, .01); if (est.e === 'lixo') m.cor('#1b211e', .8).caixa(.66, .012, .66, 0, .9, 0, .004); if (est.e === 'pia') m.cor('#2f8fa4', .1).caixa(.7, .012, .6, 0, .9, 0, .004); if (est.e === 'forno') m.cor('#1f1512', .5).caixa(.6, .4, .03, 0, .25, .46, .01); if (est.e === 'pilao') m.cor('#7c4a26', .7).torno([[.16, 0], [.24, .3], [.20, .3], [.1, .1], [0, .1]], 24, 0, .9, 0); if (est.e === 'liquidificador') m.cor('#dff4f0', .1).torno([[.11, .1], [.17, .4], [.15, .4], [.1, .12]], 22, 0, .9, 0);
  })); grupo.add(tampo); const topo = { caixa: .98, tabua: .94, fogao: .93, pilao: 1.05, liquidificador: 1.0 }[est.e]; if (topo) tampo.position.y = topo;
  let pratos = []; return { grupo, tampo, sincroniza(e) { const n = Math.min(6, e.n || 0); while (pratos.length < n) { const p = criaItem({ t: 'prato', c: [], sujo: e.e !== 'pratos' }); p.grupo.position.y = pratos.length * .035; tampo.add(p.grupo); pratos.push(p); } for (let k = 0; k < pratos.length; k++) pratos[k].grupo.visible = k < n; }, larga() { } };
}
const PISO = { feira: ['#d8c3a0', '#c9b08a', '#86a05c'], rio: ['#b98a58', '#a97a4a', '#3c9c96'], arraial: ['#c08f5e', '#b18050', '#4c6b3c'], trem: ['#a86f45', '#98613a', '#6d8450'], carnaval: ['#e9c7dd', '#d6abd0', '#5b4a7c'] };
export async function criaCenario(tema, { planta }) {
  const grupo = new THREE.Group(), [a, b, c] = PISO[tema] || PISO.feira, { W, H } = planta; const parte = (pl, ox, oz) => { const m = new Massa(3); for (let z = 0; z < pl.H; z++) for (let x = 0; x < pl.W; x++) { const q = pl.cel[z][x]; if (q.chao || q.est || q.parede) m.cor((x + z) % 2 ? a : b, .8).pad(PAD.concreto).caixa(1, .2, 1, x + .5 + ox, -.2, z + .5 + oz, .01); if (q.parede) m.cor('#e8743a', .6).pad(PAD.pintada).caixa(1, 1.1, 1, x + .5 + ox, 0, z + .5 + oz, .05); } const o = new THREE.Mesh(m.pronta(), fosco()); o.castShadow = o.receiveShadow = true; return o; };
  grupo.add(parte(planta, -W / 2, -H / 2)); { const m = new Massa(2); m.cor(c, .95).pad(PAD.grama).caixa(90, .4, 90, 0, -.95, 0, .01); for (let k = 0; k < 26; k++) { const g = k / 25 * PI * 2, r = 15 + (k * 7 % 5) * 1.6; if (Math.sin(g) > .45) continue; m.cor(c, .9).pad(PAD.folha).bola(1.5 + (k % 3) * .4, Math.cos(g) * r, .8, Math.sin(g) * r * .8, 1.1, 16); } const o = new THREE.Mesh(m.pronta(), fosco()); o.receiveShadow = true; grupo.add(o); }
  const mv = planta.moveis.map(p => { const g = new THREE.Group(); g.add(parte(p, -p.W / 2, -p.H / 2)); grupo.add(g); return { p, g }; }); void redondo;
  return { grupo, luz: null, atualiza(t, dt, amb) { for (const { p, g } of mv) { const m = amb.moveis[p.id]; if (m) { g.position.set(m.x + p.W / 2 - W / 2, .01, m.z + p.H / 2 - H / 2); g.rotation.y = m.a || 0; } } }, larga() { grupo.traverse(o => o.geometry?.dispose()); } };
}
