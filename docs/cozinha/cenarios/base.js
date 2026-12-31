// Ergue a cozinha de qualquer mapa: piso célula a célula, borda, saia/casco, paredes baixas, móveis, trilho e a água da maré.
import * as THREE from 'three';
import { Massa, PAD, MOV, PI, TAU, lin, corL, mix, lim, suave } from './util.js';
import { matPiso, matAgua, usa } from './materiais.js';
export const N4 = [[0, -1, 'n'], [0, 1, 's'], [1, 0, 'l'], [-1, 0, 'o']];
const BRANCO = new THREE.Color(1, 1, 1); // toda instância tem cor: o three 0.149 não troca de programa quando só umas têm
export const cheia = c => !!c && (c.chao || c.parede || !!c.est);

// tudo que o cenário precisa saber da planta, em coordenadas da cena
export function contexto(fase, planta, q, U, mats, ritmo, grupo) {
  const { W, H, cel } = planta, ex = W / 2, ez = H / 2, baixa = q === 'baixa';
  // faixa de linhas realmente usada pelo mapa fixo (há mapas com linhas vazias no fim)
  let l0 = H, l1 = -1, c0 = W, c1 = -1; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (cheia(cel[z][x]) || cel[z][x].agua) { l0 = Math.min(l0, z); l1 = Math.max(l1, z); c0 = Math.min(c0, x); c1 = Math.max(c1, x); } if (l1 < 0) { l0 = c0 = 0; l1 = H - 1; c1 = W - 1; }
  const varre = [], giros = {};
  for (const m of fase.moveis || []) { const p = planta.moveis.find(k => k.id === m.id), r = m.rota?.length ? m.rota : [{ x: m.x || 0, z: m.z || 0, a: 0 }], gira = r.some(k => Math.abs((k.a || 0) - (r[0].a || 0)) > .01); let rr = 0; for (let z = 0; z < p.H; z++) for (let x = 0; x < p.W; x++) if (cheia(p.cel[z][x])) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) rr = Math.max(rr, Math.hypot(x + i - p.W / 2, z + j - p.H / 2)); const xs = r.map(k => k.x), zs = r.map(k => k.z), o = { id: m.id, m, p, rota: r, gira, raio: rr, x0: Math.min(...xs) - ex, x1: Math.max(...xs) + p.W - ex, z0: Math.min(...zs) - ez, z1: Math.max(...zs) + p.H - ez }; if (gira) { const cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2; o.x0 = Math.min(o.x0, cx - rr); o.x1 = Math.max(o.x1, cx + rr); o.z0 = Math.min(o.z0, cz - rr); o.z1 = Math.max(o.z1, cz + rr); } varre.push(o); giros[m.id] = gira; }
  const anim = [], geos = [];
  const C = {
    fase, planta, q, baixa, U, mats, ritmo, grupo, W, H, ex, ez, varre, anim, x0: c0 - ex, x1: c1 + 1 - ex, z0: l0 - ez, z1: l1 + 1 - ez, l0, l1, moveis: {},
    cel: (x, z) => cel[z]?.[x], massa: s => new Massa(baixa, s),
    // o lugar (x,z) da cena está livre do mapa e do caminho dos móveis, com folga r?
    livre(x, z, r = .3) { if (x > -ex - r && x < ex + r && z > -ez - r && z < ez + r) return false; return !varre.some(v => x > v.x0 - r && x < v.x1 + r && z > v.z0 - r && z < v.z1 + r); },
    // publica uma malha; sombra: 0 nada, 1 recebe, 2 recebe e projeta
    poe(m, mat = mats.geral, sombra = 1, pai = grupo) { if (m instanceof Massa) { if (!m.ni) return null; m = m.pronta(); } geos.push(m); usa(mat, m); const x = new THREE.Mesh(m, mat); x.receiveShadow = sombra > 0; x.castShadow = sombra > 1; pai.add(x); return x; },
    // instâncias: lista de {x,y,z,ry,s,cor,rx,rz}
    inst(m, lista, mat = mats.geral, sombra = 1, pai = grupo) {
      if (!lista.length) return null; const g = m instanceof Massa ? m.pronta() : m; geos.push(g); usa(mat, g); const x = new THREE.InstancedMesh(g, mat, lista.length), d = new THREE.Object3D(); lista.forEach((p, k) => { d.position.set(p.x, p.y || 0, p.z); d.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ'); Array.isArray(p.s) ? d.scale.set(...p.s) : d.scale.setScalar(p.s ?? 1); d.updateMatrix(); x.setMatrixAt(k, d.matrix); x.setColorAt(k, p.cor || BRANCO); });
      x.frustumCulled = false; x.receiveShadow = sombra > 0; x.castShadow = sombra > 1; pai.add(x); return x;
    },
    // instâncias que correm em x (trem, avenida, margem): cada uma com velocidade própria e volta de comprimento `volta`
    rola(m, lista, volta, vel = 1, sombra = 1) { const g = m instanceof Massa ? m.pronta() : m, a = new Float32Array(lista.length * 2); lista.forEach((p, k) => { a[k * 2] = p.vel ?? vel; a[k * 2 + 1] = volta; }); g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 2)); return C.inst(g, lista, mats.rola, sombra); },
    bota(o, pai = grupo) { pai.add(o); if (o.geometry) geos.push(o.geometry); return o; }, geos,
  }; return C;
}

const texPlanta = (W, H, cel) => { const d = new Uint8Array(W * H * 4); for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const c = cel[z][x], k = (z * W + x) * 4; d[k] = c.parede || c.est ? 255 : 0; d[k + 1] = c.baixo ? 255 : 0; d[k + 3] = 255; } const t = new THREE.DataTexture(d, W, H); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };

/* estilo: { piso(m,x,z,c), baixo(m,x,z), borda(m) cor da borda, saia(m) cor da saia, fundo: y do pé da saia, aba: largura do convés externo, pisoAba(m),
   parede(m, info), casco(m, info), giro(m, raio) tampo redondo do móvel que gira } */
function piso(C, P, est, mv, dy, vazio) {
  const m = C.massa(3), { W, H, cel } = P, ex = W / 2, ez = H / 2;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const c = cel[z][x]; if (!cheia(c)) continue; const y = c.baixo ? -.045 : dy, X = x - ex, Z = z - ez; if (c.pula && !mv) { fosso(m, X, Z); continue; } c.baixo ? est.baixo(m, x, z, C) : est.piso(m, x, z, c, mv); if (c.gelo) m.cor(est.corGelo || '#8593a3', .6).pad(PAD.gelo); m.quad([X, y, Z + 1], [X + 1, y, Z + 1], [X + 1, y, Z], [X, y, Z]); }
  return m;
}
// fundo dos vazios de dentro do mapa: quem pisa cai, então lê diferente do chão em volta
export function vazios(C, m, y, pinta) { for (let z = C.l0; z <= C.l1; z++) for (let x = 0; x < C.W; x++) if (!cheia(C.cel(x, z)) && !C.cel(x, z).agua) { pinta(m); const X = x - C.ex, Z = z - C.ez; m.quad([X, y, Z + 1], [X + 1, y, Z + 1], [X + 1, y, Z], [X, y, Z]); } return m; }
// buraco raso debaixo da cama elástica
function fosso(m, X, Z) { const f = -.46; m.cor('#3a3040', .9).quad([X, f, Z + 1], [X + 1, f, Z + 1], [X + 1, f, Z], [X, f, Z]); m.cor('#5a4a58', .9).quad([X, f, Z], [X + 1, f, Z], [X + 1, 0, Z], [X, 0, Z]).quad([X, f, Z + 1], [X, f, Z], [X, 0, Z], [X, 0, Z + 1]).quad([X + 1, f, Z], [X + 1, f, Z + 1], [X + 1, 0, Z + 1], [X + 1, 0, Z]); }
function bordas(C, P, est, mv) {
  const m = C.massa(5), { W, H, cel } = P, ex = W / 2, ez = H / 2, s = (x, z) => cheia(cel[z]?.[x]), fora = (x, z) => x < 0 || z < 0 || x >= W || z >= H, f = est.fundo, y0 = mv ? .012 : 0;
  const abaDe = (x, z, dx, dz) => { if (mv) return .1; if (!fora(x + dx, z + dz)) return .07; const X = x + .5 + dx * .9 - ex, Z = z + .5 + dz * .9 - ez; return C.varre.some(v => X > v.x0 - .2 && X < v.x1 + .2 && Z > v.z0 - .2 && Z < v.z1 + .2) ? .07 : est.aba; };
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (s(x, z)) for (const [dx, dz] of N4) {
    if (s(x + dx, z + dz)) { // degrau entre chão alto e baixo: friso
      if (!cel[z][x].baixo && cel[z + dz][x + dx].baixo) { est.borda(m); m.caixa(dx ? .09 : 1.0, .06, dz ? .09 : 1.0, x + .5 + dx * .47 - ex, -.052, z + .5 + dz * .47 - ez, .015); } continue; }
    const a = abaDe(x, z, dx, dz), X = x + .5 - ex, Z = z + .5 - ez, tx = dz ? 1 : 0, tz = dx ? 1 : 0, px = X + dx * .5, pz = Z + dz * .5;
    // quina convexa: a aba se estende no sentido da tangente quando o vizinho de lado também é vazio
    const lado = q => { const nx = x + tx * q, nz = z + tz * q; return s(nx, nz) ? (s(nx + dx, nz + dz) ? 0 : 0) : abaDe(x, z, tx * q, tz * q); }, e0 = lado(-1), e1 = lado(1), L = 1 + e0 + e1, mx = px + dx * a / 2 + tx * (e1 - e0) / 2, mz = pz + dz * a / 2 + tz * (e1 - e0) / 2, yy = a > .2 ? -.01 : y0 - .004;
    if (a > .2) { est.pisoAba ? est.pisoAba(m) : est.saia(m); m.caixa(dx ? a : L, .1, dz ? a : L, mx, yy - .1, mz, .0); est.borda(m); const o = .07; m.caixa(dx ? o * 2 : L + o, .16, dz ? o * 2 : L + o, mx + dx * a / 2, yy - .11, mz + dz * a / 2, .04); }
    else { est.borda(m); m.caixa(dx ? a : L, .12, dz ? a : L, mx, yy - .12, mz, .018); }
    if (f < -.12) { est.saia(m); const q = a * .5 + a / 2 - .02, sx = px + dx * (a - .03), sz = pz + dz * (a - .03), h = L / 2 - .03, cx = mx + dx * 0, A = dx ? [sx, f, mz + (dx > 0 ? h : -h)] : [cx + (dz > 0 ? -h : h), f, sz], B = dx ? [sx, f, mz - (dx > 0 ? h : -h)] : [cx - (dz > 0 ? -h : h), f, sz]; m.quad(A, B, [B[0], yy - .06, B[2]], [A[0], yy - .06, A[2]]); }
  } return m;
}
async function paredes(C, P, est, mv, info) {
  const m = C.massa(11), { W, H, cel } = P, ex = W / 2, ez = H / 2, p = (x, z) => !!cel[z]?.[x]?.parede, ocup = (x, z) => p(x, z) || !!cel[z]?.[x]?.est, feito = new Set();
  // blocos retangulares de parede (2 x 2 ou mais) viram uma peça só
  const blocos = []; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { if (!p(x, z) || feito.has(z * W + x)) continue; let w = 1; while (p(x + w, z) && !feito.has(z * W + x + w)) w++; let h = 1; fora: while (z + h < H) { for (let i = 0; i < w; i++) if (!p(x + i, z + h) || feito.has((z + h) * W + x + i)) break fora; h++; } if (w < 2 || h < 2) { if (h > 1) h = 1; if (w > 1) w = 1; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) feito.add((z + j) * W + x + i); blocos.push([x, z, w, h]); }
  for (const [x, z, w, h] of blocos) { await C.ritmo.folga(); est.parede(m, { x: x + w / 2 - ex, z: z + h / 2 - ez, w, h, cx: x, cz: z, mv, norte: !mv && z === C.l0, sul: !mv && z + h - 1 === C.l1, canto: !mv && (x === 0 || x === W - 1), viz: { n: p(x, z - 1), s: p(x, z + h), l: p(x + w, z), o: p(x - 1, z) }, estL: ocup(x + w, z), estO: ocup(x - 1, z), sorte: m.rnd(), C, info }); }
  return m;
}
// trilho embutido no piso (ou no chão de fora) ao longo da rota de um móvel que anda
export function trilhos(C, est) {
  const m = C.massa(17); for (const v of C.varre) {
    if (v.gira) { const cx = (v.x0 + v.x1) / 2, cz = (v.z0 + v.z1) / 2; est.anel?.(m, cx, cz, v.raio); continue; }
    const dx = Math.max(...v.rota.map(r => r.x)) - Math.min(...v.rota.map(r => r.x)), dz = Math.max(...v.rota.map(r => r.z)) - Math.min(...v.rota.map(r => r.z)); if (dx + dz < .1 || !est.trilho) continue; est.trilho(m, v, dx >= dz);
  } return m;
}

// quanto falta para o móvel arrancar e se está andando
function hora(v, t) { const r = v.rota; if (r.length < 2) return [9e9, 0]; const c = v.m.ciclo || r[r.length - 1].t + 1, p = ((t % c) + c) % c; let f = 9e9, anda = 0; for (let k = 0; k < r.length; k++) { const A = r[k], B = r[(k + 1) % r.length]; if (Math.abs(A.x - B.x) + Math.abs(A.z - B.z) + Math.abs((A.a || 0) - (B.a || 0)) < .01) continue; const d = ((B.t - A.t) % c + c) % c || c, e = ((p - A.t) % c + c) % c; if (k < r.length - 1 || Math.abs(((A.a || 0) - (B.a || 0)) % TAU) > .01 || Math.abs(A.x - B.x) + Math.abs(A.z - B.z) > .01) { if (e < d) anda = 1; f = Math.min(f, (c - e) % c || c); } } return [f, anda]; }
// setas acesas no caminho de quem atropela
function perigo(v) { const w = v.x1 - v.x0, h = v.z1 - v.z0, ao = w - v.p.W > h - v.p.H, g = new THREE.PlaneGeometry(w, h).rotateX(-PI / 2).translate((v.x0 + v.x1) / 2, .022, (v.z0 + v.z1) / 2), u = { uT: { value: 0 }, k: { value: 0 }, s: { value: 1 }, t: { value: new THREE.Vector2(w, h) } }; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vU;uniform float uT,k,s;uniform vec2 t;void main(){vec2 p=(vU-.5)*t;${ao ? '' : 'p=vec2(-p.y,p.x);'}float m=${ao ? 't.y' : 't.x'}*.5;float a=abs(p.y)/m;float c=fract((p.x*s-abs(p.y)*.55*-1.)/1.1-uT*1.5);float f=smoothstep(.0,.05,c)*smoothstep(.42,.37,c)*smoothstep(.80,.74,a)*.55+smoothstep(.90,.92,a)*.8*step(.35,fract(p.x/.5));gl_FragColor=vec4(vec3(1.,.50,.06)*1.5,f*k);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}` }); const x = new THREE.Mesh(g, m); x.renderOrder = 1; x.visible = false; x.userData = { u, ao }; return x; }
function contorno(C, v) { const m = C.massa(1), { W, H, cel } = v.p, s = (x, z) => cheia(cel[z]?.[x]); m.cor('#fff'); if (v.gira) { const n = 40, r = v.raio + .10; for (let k = 0; k < n; k += 2) { const a = (k + .5) / n * TAU; m.caixa(.32, .03, .07, Math.cos(a) * r, .02, -Math.sin(a) * r, 0, a + PI / 2); } } else for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (s(x, z)) for (const [dx, dz] of N4) if (!s(x + dx, z + dz)) m.caixa(dx ? .07 : .62, .03, dz ? .07 : .62, x + .5 + dx * .53 - W / 2, .015, z + .5 + dz * .53 - H / 2, 0); const k = new THREE.Mesh(m.pronta(), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); k.material.color.setRGB(3, 1.2, .12); k.visible = false; return k; }

export async function ergue(C, est) {
  const { planta, fase, grupo } = C, tex = texPlanta(C.W, C.H, planta.cel), mats = [], texs = [tex], mp = piso(C, planta, est, null, 0); await C.ritmo.folga(); const g0 = C.poe(mp, matPiso(C.U, C.q, planta, tex), 1); mats.push(g0.material); g0.name = 'piso'; await C.ritmo.folga();
  const mbo = bordas(C, planta, est, null); await C.ritmo.folga(); C.poe(mbo, C.mats.geral, 1); await C.ritmo.folga(); const mpa = await paredes(C, planta, est, null); await C.ritmo.folga(); C.poe(mpa, C.mats.geral, 2); await C.ritmo.folga(); const tr = trilhos(C, est); if (tr.ni) C.poe(tr, C.mats.geral, 1);
  for (const v of C.varre) {
    const P = v.p, g = new THREE.Group(); g.name = 'movel:' + v.id; grupo.add(g); C.moveis[v.id] = g; const so = !P.cel.some(l => l.some(c => c.chao || c.est)), info = { ...v, W: P.W, H: P.H, veiculo: so, ex: P.W / 2, ez: P.H / 2, C, longoX: P.W >= P.H, atropela: !!v.m.atropela };
    if (!so) { const t2 = texPlanta(P.W, P.H, P.cel); texs.push(t2); const m = piso(C, P, est, v, .014); if (v.gira && est.giro) est.giro(m, v.raio, info); const k = matPiso(C.U, C.q, P, t2); mats.push(k); C.poe(m, k, 1, g); await C.ritmo.folga(); C.poe(bordas(C, P, { ...est, fundo: est.fundoMovel ?? est.fundo }, v), C.mats.geral, 1, g); await C.ritmo.folga(); const pa = await paredes(C, P, est, v, info); if (pa.ni) C.poe(pa, C.mats.geral, 2, g); }
    if (info.atropela) { v.per = perigo(v); C.bota(v.per); } if (v.rota.length > 1) { v.con = contorno(C, v); C.bota(v.con, g); }
    await C.ritmo.folga(); const c = C.massa(23); est.casco(c, info); if (c.ni) C.poe(c, C.mats.geral, 2, g); est.cascoVivo?.(g, info); await C.ritmo.folga();
  }
  // água da maré sobre o chão baixo
  let mare = null; const mb = C.massa(2); for (let z = 0; z < C.H; z++) for (let x = 0; x < C.W; x++) if (planta.cel[z][x].baixo) { mb.cor('#fff'); const X = x - C.ex, Z = z - C.ez; mb.quad([X, 0, Z + 1], [X + 1, 0, Z + 1], [X + 1, 0, Z], [X, 0, Z]); }
  if (mb.ni) { const k = matAgua(C.U, { transparente: true, onda: .8, corrente: [.35, .1], crista: '1.6', ...(est.mare || {}) }); mats.push(k); mare = C.poe(mb, k, 1); mare.renderOrder = 2; mare.visible = false; }
  return {
    atualiza(t, dt, amb) {
      for (const v of C.varre) { const p = amb?.moveis?.[v.id] || v.rota[0], g = C.moveis[v.id]; g.position.set(p.x + v.p.W / 2 - C.ex, 0, p.z + v.p.H / 2 - C.ez); g.rotation.y = p.a || 0; const [f, anda] = hora(v, t), pisca = Math.sin(t * 15) > -.1; if (v.con) v.con.visible = anda ? true : f < 2.5 && pisca; if (v.per) { const D = v.per.userData, V = D.ao ? p.vx : p.vz, k = anda ? .55 : f < 2.5 ? (pisca ? 1 : .35) : 0; v.per.visible = k > 0; D.u.k.value = k; D.u.uT.value = t; if (Math.abs(V || 0) > .01) D.u.s.value = Math.sign(V); else if (f < 2.5) { const mx = D.ao ? p.x - v.rota.reduce((a, r) => a + r.x, 0) / v.rota.length : p.z - v.rota.reduce((a, r) => a + r.z, 0) / v.rota.length; D.u.s.value = mx > 0 ? -1 : 1; } } }
      if (mare) { const k = amb?.mare || 0; mare.visible = k > .005; mare.position.y = mix(-.05, .095, suave(0, 1, k)) + Math.sin(t * 1.9) * .008 * k; mare.material.userData.u.uAlf.value = .84 * suave(0, .5, k); }
    },
    larga() { for (const k of mats) k.dispose(); for (const k of texs) k.dispose(); },
  };
}

// Fora da qualidade alta: tudo que é parado vira uma malha por grupo e tipo de sombra, plateia e mata inclusive.
// Quem o cenário mexe sozinho leva userData.solto; quem anda junto fica num Group próprio.
export async function junta(C) {
  const { geral, rola, liso } = C.mats, lotes = new Map(), N3 = new THREE.Matrix3(), M = new THREE.Matrix4(), I4 = new THREE.Matrix4(), cor = new THREE.Color();
  const anda = (o, movel) => { for (const x of o.children) { if (x.userData.solto) continue; if (!x.isMesh) { anda(x, movel || x.name.startsWith('movel:')); continue; } const mt = C.baixa && x.material === liso ? geral : x.material; if (mt !== geral && mt !== rola && mt !== liso) continue; const cast = movel || x.castShadow, ch = o.uuid + mt.uuid + cast; if (!lotes.has(ch)) lotes.set(ch, { pai: o, mt, cast, l: [] }); lotes.get(ch).l.push(x); } }; anda(C.grupo, false);
  for (const { pai, mt, cast, l } of lotes.values()) {
    if (l.length < 2 && !l[0].isInstancedMesh) continue; let V = 0, K = 0; for (const x of l) { const q = x.isInstancedMesh ? x.count : 1; V += x.geometry.attributes.position.count * q; K += x.geometry.index.count * q; }
    const p = new Float32Array(V * 3), n = new Int8Array(V * 4), c = new Uint8Array(V * 4), a = new Uint8Array(V * 4), w = new Uint8Array(V * 4), ix = V > 65535 ? new Uint32Array(K) : new Uint16Array(K), rol = mt === rola, aR = rol && new Float32Array(V * 2), aX = rol && new Float32Array(V); let v = 0, i = 0, rec = false;
    for (const x of l) {
      const g = x.geometry, A = g.attributes, gp = A.position.array, gn = A.normal.data.array, gc = A.aC.array, ga = A.aM.array, gw = A.aV.array, gi = g.index.array, nv = A.position.count; rec ||= x.receiveShadow;
      for (let q = 0, Q = x.isInstancedMesh ? x.count : 1; q < Q; q++) {
        if (x.isInstancedMesh) { x.getMatrixAt(q, M); x.instanceColor ? x.getColorAt(q, cor) : cor.setRGB(1, 1, 1); } else M.copy(I4); const e = M.elements, r = N3.getNormalMatrix(M).elements, fa = x.isInstancedMesh ? (e[12] * 1.7 + e[14] * 2.3) / TAU : 0, v0 = v;
        for (let k = 0; k < nv; k++, v++) {
          if ((k & 2047) === 2047) await C.ritmo.folga(); const X = gp[k * 3], Y = gp[k * 3 + 1], Z = gp[k * 3 + 2], b = v * 4, s = k * 4, nx = gn[s], ny = gn[s + 1], nz = gn[s + 2], f = r[0] * nx + r[3] * ny + r[6] * nz, h = r[1] * nx + r[4] * ny + r[7] * nz, j = r[2] * nx + r[5] * ny + r[8] * nz, t = 127 / (Math.sqrt(f * f + h * h + j * j) || 1);
          p[v * 3] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; p[v * 3 + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; p[v * 3 + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14]; n[b] = f * t; n[b + 1] = h * t; n[b + 2] = j * t;
          if (ga[s + 2] >= 200) { c[b] = Math.min(255, gc[s] * Math.sqrt(cor.r * 2)); c[b + 1] = Math.min(255, gc[s + 1] * Math.sqrt(cor.g * 2)); c[b + 2] = Math.min(255, gc[s + 2] * Math.sqrt(cor.b * 2)); a[b + 2] = ga[s + 2] === 201 ? 30 : 0; } else { c[b] = gc[s]; c[b + 1] = gc[s + 1]; c[b + 2] = gc[s + 2]; a[b + 2] = ga[s + 2]; } c[b + 3] = gc[s + 3]; a[b] = ga[s]; a[b + 1] = ga[s + 1]; a[b + 3] = ga[s + 3];
          w[b] = gw[s]; w[b + 1] = gw[s + 1]; w[b + 2] = ((gw[s + 2] / 255 + fa) % 1 + 1) % 1 * 255; if (rol) { aR[v * 2] = A.aR.array[q * 2]; aR[v * 2 + 1] = A.aR.array[q * 2 + 1]; aX[v] = e[12]; }
        } for (let k = 0; k < gi.length; k++) { if ((k & 16383) === 16383) await C.ritmo.folga(); ix[i++] = gi[k] + v0; } await C.ritmo.folga();
      }
    }
    const g = new THREE.BufferGeometry(), B = (o, k, nm) => new THREE.BufferAttribute(o, k, nm); g.setAttribute('position', B(p, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(n, 4), 3, 0, true)); g.setAttribute('aC', B(c, 4, true)); g.setAttribute('aM', B(a, 4)); g.setAttribute('aV', B(w, 4)); if (rol) { g.setAttribute('aR', B(aR, 2)); g.setAttribute('aX', B(aX, 1)); } g.setIndex(B(ix, 1)); g.computeBoundingSphere();
    const j = new THREE.Mesh(g, mt); j.receiveShadow = rec; j.castShadow = cast; j.frustumCulled = !rol; j.name = 'junto'; for (const x of l) { pai.remove(x); x.geometry.dispose(); if (x.isInstancedMesh) x.dispose(); } pai.add(j); await C.ritmo.folga();
  }
}

// malha de uma célula só de piso, para quem quiser destacar (pisoDe do contrato)
export function celula(C, est, cel, x, z, mv) { const m = C.massa(3); cel.baixo ? est.baixo(m, x, z, C) : est.piso(m, x, z, cel, mv); m.quad([-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [-.5, 0, -.5]); const g = m.pronta(); usa(C.mats.geral, g); const k = new THREE.Mesh(g, C.mats.geral); k.receiveShadow = true; C.geos.push(k.geometry); return [k]; }
export { Massa, PAD, MOV, PI, TAU, lin, corL, mix, lim, suave };
