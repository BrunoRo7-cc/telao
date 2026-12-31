// Item na mão sempre legível: sobe, vem para a frente do corpo e da bancada e ganha contorno claro.
// Vir para a frente é andar na direção da câmera: na tela ele quase não muda de lugar, só deixa de ser tapado.
import * as THREE from 'three';
const SOBE = { ing: .20, prato: .16, vasilha: .14, extintor: .26 }, FRENTE = { ing: .62, prato: .62, vasilha: .62, extintor: .55 }, q = new THREE.Quaternion(), d = new THREE.Vector3(), p = new THREE.Vector3();
const TRACO = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { cor: { value: new THREE.Color(2.6, 2.35, 1.8) } }, vertexShader: `void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);m.xyz+=n*clamp(-m.z*.0022,.016,.045);gl_Position=projectionMatrix*m;m.z-=.30;vec4 f=projectionMatrix*m;gl_Position.z=f.z/f.w*gl_Position.w;}`,
  fragmentShader: 'uniform vec3 cor;void main(){gl_FragColor=vec4(cor,1.);}',
});
export const traco = TRACO;
// a casca é desenhada 30 cm atrás do item: só a silhueta aparece, nunca riscos entre folhas ou alças
// deslocamento do item no espaço da mão (somado à posição); saida = Vector3
export function ergue(mao, cam, tipo, saida) {
  mao.getWorldQuaternion(q); mao.getWorldPosition(p); const sul = Math.max(0, 1 - 2 * (q.x * q.x + q.y * q.y)); q.invert(); /* de frente para a câmera quase não sobe: o rosto fica livre */ d.copy(cam.position).sub(p).normalize().multiplyScalar(FRENTE[tipo] ?? .5); d.y += (SOBE[tipo] ?? .15) * (1 - 1.5 * sul); return saida.copy(d.applyQuaternion(q));
}
// liga ou desliga o contorno. As malhas do item mudam com o estado (cru, picado, cheio): cada uma leva a sua casca, com a mesma geometria
export function contorna(o, on) {
  const l = o.cascas || (o.cascas = []); if (!on) { if (o.contorno) for (const c of l) { c.visible = false; if (c.parent) c.parent.castShadow = c.userData.sombra; } o.contorno = false; return; } o.contorno = true;
  const M = o.malhas || (o.malhas = []); M.length = 0; o.g.traverse(m => { if (m.isMesh && !m.userData.casca && !m.material.transparent) M.push(m); });
  for (let i = 0; i < M.length; i++) { const m = M[i]; let c = l[i]; if (!c) { c = l[i] = new THREE.Mesh(m.geometry, TRACO); c.userData.casca = true; c.castShadow = c.receiveShadow = false; } if (c.parent !== m) { if (c.parent) c.parent.castShadow = c.userData.sombra; c.userData.sombra = m.castShadow; m.add(c); } m.castShadow = false; /* erguido, a sombra dele cairia solta no chão */ c.geometry = m.geometry; c.visible = true; }
  for (let i = M.length; i < l.length; i++) l[i].visible = false;
}
