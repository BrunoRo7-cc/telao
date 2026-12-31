// Forno: compila todos os programas de uma vez, em paralelo, sem prender a página.
// O three pergunta os uniformes logo após ligar cada programa, e a pergunta trava até ele ficar pronto. Aqui a pergunta
// recebe "zero" na primeira passada; quando o vídeo avisa que tudo terminou, as listas verdadeiras são postas no lugar.
export async function forno(rend, lotes, avisa, limite = 60000) {
  const gl = rend.getContext(), par = gl.getExtension('KHR_parallel_shader_compile'), velhos = new Set(rend.info.programs), dbg = rend.debug.checkShaderErrors, orig = gl.getProgramParameter, mats = new Set(), dorme = ms => new Promise(r => setTimeout(r, ms));
  rend.debug.checkShaderErrors = false; gl.getProgramParameter = function (p, n) { return n === gl.ACTIVE_UNIFORMS || n === gl.ACTIVE_ATTRIBUTES ? 0 : orig.call(gl, p, n) };
  try { for (const [cena, cam] of lotes) { rend.compile(cena, cam); cena.traverse(o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) mats.add(m) }) } } finally { delete gl.getProgramParameter; if (gl.getProgramParameter !== orig) gl.getProgramParameter = orig; rend.debug.checkShaderErrors = dbg }
  const novos = rend.info.programs.filter(p => !velhos.has(p)), t0 = performance.now(); gl.flush(); let falta = novos.slice();
  while (falta.length && performance.now() - t0 < limite) {
    if (gl.isContextLost()) return 0;
    if (par) falta = falta.filter(p => !gl.getProgramParameter(p.program, par.COMPLETION_STATUS_KHR)); else gl.getProgramParameter(falta.shift().program, gl.LINK_STATUS);
    avisa?.(1 - falta.length / novos.length, novos.length); if (falta.length) await dorme(par ? 25 : 0)
  }
  for (const p of novos) { if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) console.error('mundo: programa não ligou', p.name, gl.getProgramInfoLog(p.program), gl.getShaderInfoLog(p.fragmentShader)?.slice(0, 600)); const u = p.getUniforms(), v = new u.constructor(gl, p.program); u.seq = v.seq; u.map = v.map }
  for (const m of mats) { const q = rend.properties.get(m); if (q.currentProgram && q.uniforms) { const u = q.currentProgram.getUniforms(); q.uniformsList = u.constructor.seqWithValue(u.seq, q.uniforms) } }
  return novos.length
}
