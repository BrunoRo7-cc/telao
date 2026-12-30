// Material anime e contorno do Furdunço (three r149).
// Cores em texto ou número são lidas como sRGB; THREE.Color é usada como está (linear).
// Saída linear, com tonemapping_fragment e encodings_fragment do three: use renderer.outputEncoding = sRGBEncoding.
import * as THREE from 'three';

const lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
export function cor(c) {
  if (c && c.isColor) return c.clone();
  const n = typeof c === 'number' ? c : parseInt(String(c).replace('#', ''), 16);
  const k = new THREE.Color(); k.r = lin((n >> 16 & 255) / 255); k.g = lin((n >> 8 & 255) / 255); k.b = lin((n & 255) / 255); return k;
}

// Receitas por nome de material. sombra1/sombra2 multiplicam a cor base (faixa média e faixa funda).
const RECEITAS = {
  pele:    { sombra1: '#c98f9c', sombra2: '#7d5a92', limites: [0.52, 0.27], borda: 0.9, brilho: 0.10, modo: 1 },
  pelo:    { sombra1: '#9d8fb8', sombra2: '#5a5a96', limites: [0.55, 0.28], borda: 1.0, brilho: 0, modo: 0 },
  cabelo:  { sombra1: '#d0707c', sombra2: '#8c4580', limites: [0.50, 0.24], borda: 1.0, brilho: 0.55, modo: 2 },
  roupa:   { sombra1: '#7fa3b4', sombra2: '#46688f', limites: [0.55, 0.30], borda: 0.7, brilho: 0, modo: 0 },
  palha:   { sombra1: '#a88fa8', sombra2: '#665a96', limites: [0.56, 0.32], borda: 0.8, brilho: 0, modo: 0 },
  papel:   { sombra1: '#ffcf9a', sombra2: '#f0a070', limites: [0.50, 0.20], borda: 0.3, brilho: 0, modo: 3, brasa: 1 },
  osso:    { sombra1: '#b3a3c4', sombra2: '#6f6a9f', limites: [0.50, 0.25], borda: 0.8, brilho: 0.35, modo: 1 },
  metal:   { sombra1: '#8a86b0', sombra2: '#3f4478', limites: [0.58, 0.34], borda: 1.0, brilho: 1.0, modo: 1 },
  boca:    { sombra1: '#b06a8c', sombra2: '#6d3a70', limites: [0.50, 0.25], borda: 0.3, brilho: 0.4, modo: 1 },
  escama:  { sombra1: '#8a86b0', sombra2: '#4d4f8c', limites: [0.55, 0.30], borda: 1.0, brilho: 0.5, modo: 1 },
  capelo:  { sombra1: '#a07a9c', sombra2: '#5c3f78', limites: [0.50, 0.24], borda: 0.8, brilho: 0, modo: 0 },
  madeira: { sombra1: '#9d8aa8', sombra2: '#5c5688', limites: [0.55, 0.30], borda: 0.7, brilho: 0, modo: 0 },
  pedra:   { sombra1: '#7ea6b4', sombra2: '#426a88', limites: [0.55, 0.30], borda: 0.5, brilho: 0, modo: 0 },
  folha:   { sombra1: '#6fa3a4', sombra2: '#376a82', limites: [0.55, 0.30], borda: 0.5, brilho: 0, modo: 0 },
  la:      { sombra1: '#b87090', sombra2: '#74407c', limites: [0.56, 0.32], borda: 0.8, brilho: 0, modo: 0 },
  pena:    { sombra1: '#7f8fc0', sombra2: '#424a8c', limites: [0.54, 0.28], borda: 1.0, brilho: 0.30, modo: 1 },
  musgo:   { sombra1: '#6fa3a4', sombra2: '#376a82', limites: [0.55, 0.30], borda: 0.6, brilho: 0, modo: 0 },
  nevoa:   { sombra1: '#a99cd0', sombra2: '#6a68b0', limites: [0.50, 0.24], borda: 1.0, brilho: 0, modo: 0 },
  barriga: { sombra1: '#d9b3b0', sombra2: '#a487b8', limites: [0.48, 0.20], borda: 0.7, brilho: 0.25, modo: 1, emissao: 1 },
  luz:     { sombra1: '#ffc27a', sombra2: '#e08a50', limites: [0.42, 0.16], borda: 0.4, brilho: 0.8, modo: 1, emissao: 1.6 },
  agua:    { sombra1: '#6fc3d8', sombra2: '#3a86b8', limites: [0.46, 0.18], borda: 1.1, brilho: 1.0, modo: 1, emissao: .5, agua: 1 },
  cenario: { sombra1: '#7ea6b4', sombra2: '#426a88', limites: [0.55, 0.30], borda: 0.25, brilho: 0, modo: 0 },
};
// acabamento: [aspereza, reflexo, felpa (luz que pega na beirada do pelo e do pano), calor (luz que atravessa a pele)]
const TOQUE = {
  pele: [.46, .045, .22, .55], pelo: [.72, .03, .75, .16], cabelo: [.38, .06, .45, .10], roupa: [.78, .03, .50, .06], palha: [.74, .03, .35, .05], papel: [.60, .04, .20, .30],
  osso: [.32, .06, .10, .20], metal: [.24, .62, 0, 0], boca: [.28, .06, .05, .40], escama: [.30, .055, .04, .06], capelo: [.52, .04, .18, .22], madeira: [.50, .05, .12, .04],
  pedra: [.62, .05, .10, 0], folha: [.42, .06, .25, .30], la: [.86, .02, .80, .10], pena: [.44, .07, .50, .05], musgo: [.70, .04, .50, .06], nevoa: [.8, .02, .8, .1],
  barriga: [.40, .05, .30, .40], luz: [.22, .08, .10, .30], agua: [.10, .16, 0, .10], cenario: [.66, .04, .15, .04],
};
const APELIDOS = { tecido: 'roupa', manto: 'roupa', pano: 'roupa', gorro: 'la', penas: 'pena', bico: 'osso', chifre: 'osso', garra: 'osso', ferro: 'metal', ouro: 'metal', sino: 'metal', casca: 'madeira', folhas: 'folha', cogumelo: 'pele', fio: 'metal', couro: 'madeira' };
export const CHAMAS = {
  brasa: ['#FFF3B8', '#FFC24A', '#FF6A1A', '#D42A22'],
  mula: ['#FFB43C', '#FF8420', '#E64214', '#9C1A22'],
  fatuo: ['#F2FFF0', '#8FF5D2', '#25C7B0', '#0E7C8E'],
};

const RUIDO = /* glsl */`
float hA(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ruidoA(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hA(i),hA(i+vec3(1,0,0)),f.x),mix(hA(i+vec3(0,1,0)),hA(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hA(i+vec3(0,0,1)),hA(i+vec3(1,0,1)),f.x),mix(hA(i+vec3(0,1,1)),hA(i+vec3(1,1,1)),f.x),f.y),f.z);}
float degrau(float l,float x,float s){float w=max(s,fwidth(x)*.75);return smoothstep(l-w,l+w,x);}
`;

const LUZ = /* glsl */`
  vec3 V = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
  vec3 corChave = vec3(1.), dirChave = normalize(vec3(.35,.8,.45)), extra = vec3(0.); float dK = dot(normal,dirChave), sK = 1.;
  GeometricContext geometry; geometry.position = -vViewPosition; geometry.normal = normal; geometry.viewDir = V;
  IncidentLight luzI;
  #if NUM_DIR_LIGHTS > 0
    DirectionalLight dl; float nl, sb;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      DirectionalLightShadow dls;
    #endif
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
      dl = directionalLights[ i ];
      nl = dot(normal, dl.direction); sb = 1.;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
        dls = directionalLightShadows[ i ];
        if(receiveShadow && nl>-.1) sb = getShadow( directionalShadowMap[ i ], dls.shadowMapSize, dls.shadowBias, 2.2, vDirectionalShadowCoord[ i ] );
      #endif
      #if ( UNROLLED_LOOP_INDEX == 0 )
        dirChave = dl.direction; corChave = dl.color / PI; dK = nl; sK = sb;
      #else
        extra += dl.color / PI * smoothstep(-.3,1.,nl) * sb * .6;
      #endif
    }
    #pragma unroll_loop_end
  #endif
  #if NUM_POINT_LIGHTS > 0
    PointLight pl; float qp;
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
      pl = pointLights[ i ]; getPointLightInfo( pl, geometry, luzI ); qp = dot(normal,luzI.direction)*.5+.5; extra += luzI.color/PI*qp*qp;
    }
    #pragma unroll_loop_end
  #endif
  #if NUM_SPOT_LIGHTS > 0
    SpotLight sl;
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
      sl = spotLights[ i ]; getSpotLightInfo( sl, geometry, luzI ); extra += luzI.color / PI * smoothstep(-.3,1.,dot(normal,luzI.direction)) * .6;
    }
    #pragma unroll_loop_end
  #endif
  vec3 amb = getAmbientLightIrradiance( ambientLightColor ), ceuA = vec3(.55,.62,.70), chaoA = vec3(.20,.24,.26);
  #if NUM_HEMI_LIGHTS > 0
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) { amb += getHemisphereLightIrradiance( hemisphereLights[ i ], normal ); ceuA = hemisphereLights[ i ].skyColor; chaoA = hemisphereLights[ i ].groundColor; }
    #pragma unroll_loop_end
  #endif
  amb /= PI;
  #ifdef ANIME_LUZFOGO
    { vec3 lf0 = (viewMatrix*vec4(uFogo.xyz,1.)).xyz+vViewPosition; float df = length(lf0); extra += vec3(1.,.42,.12)*uFogo.w*pow(dot(normal,lf0/df)*.5+.5,1.6)/(1.+df*df*5.); }
  #endif
  vec3 base = diffuseColor.rgb;
  float nv = clamp(dot(normal,V),0.,1.), raso = 1.-nv; vec3 cima = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
  #ifdef ANIME_FOGO
    // cabelo de fogo esculpido: as mechas pintadas mandam; uma onda de calor sobe por elas e acende as pontas
    float hf = clamp((vPosA.y-uFaixaFogo.x)/(uFaixaFogo.y-uFaixaFogo.x),0.,1.); vec3 pf = vPosA*vec3(9.,4.2,9.)-vec3(0.,uTempo*2.6,uTempo*.3);
    float nf = ruidoA(pf); nf = nf*.65+ruidoA(pf*2.1+nf*1.5)*.35;
    float qf = smoothstep(.50,.86,nf+hf*.16); base = mix(base*vec3(.96,.86,.80), base*vec3(1.10,1.34,1.05)+vec3(.05,.03,0.), qf*.62);
  #endif
  #ifdef ANIME_FELPA
    { float fz = clamp(1.-fwidth(vPosA.y)*46.,0.,1.); base *= 1.+(ruidoA(vPosA*vec3(74.,30.,74.))-.5)*.26*fz; } // fio curto, some de longe antes de tremer
  #endif
  float lumB = dot(base, vec3(.2126,.7152,.0722));
  vec3 viva = max(mix(vec3(lumB), base, 1.25), 0.);
  // luz contínua: passa macia da sombra colorida para o claro
  float claro = smoothstep(0.,1.,(dK+.32)/1.22)*mix(.16,1.,sK), meio = dK*.5+.5;
  vec3 penumbra = viva*mix(uS2,uS1,smoothstep(.05,.85,meio*.6+dot(normal,cima)*.2+.2));
  vec3 saida = mix(penumbra*.92, base*1.06, claro)*(corChave + amb*uAmbiente) + base*extra;
  // calor: a luz atravessa pele e folha na virada para a sombra
  saida += viva*vec3(1.,.36,.24)*uToque.w*.34*exp(-pow((dK-.02)*3.1,2.))*corChave*mix(.4,1.,sK);
  // rebatida do chão nas partes viradas para baixo
  saida += viva*chaoA*.16*clamp(-dot(normal,cima)*.7+.3,0.,1.);
  // brilho da luz principal (GGX) e reflexo do céu
  { vec3 H = normalize(dirChave+V); float nh = max(dot(normal,H),0.), vh = max(dot(V,H),0.), a2 = pow(uToque.x,4.), dn = nh*nh*(a2-1.)+1.;
    float D = a2/(PI*dn*dn), k = uToque.x*uToque.x*.5, G = 1./max(4.*mix(nv,1.,k)*mix(max(dK,0.),1.,k),.05), Fr = uToque.y+(1.-uToque.y)*pow(1.-vh,5.);
    vec3 corF = mix(vec3(1.), base*1.7+.08, step(.4,uToque.y));
    saida += corF*min(D*G*Fr,1.7)*max(dK,0.)*sK*corChave*2.1;
    vec3 Rv = reflect(-V,normal); float rc = dot(Rv,cima), lisa = 1.-uToque.x, Fa = uToque.y+(max(lisa,uToque.y)-uToque.y)*pow(raso,4.);
    vec3 amb2 = mix(chaoA*.55, ceuA*1.15, smoothstep(-.12-uToque.x*.8,.18+uToque.x*.8,rc)) + corChave*.85*smoothstep(.62,.98,dot(Rv,normalize(dirChave+cima*.35)))*lisa;
    saida = mix(saida, saida*.35+amb2*corF, clamp(Fa*1.15,0.,.9));
    // felpa: a beirada do pelo e do pano acende macia
    saida += (viva*.85+.05)*uToque.z*pow(raso,2.6)*(corChave*mix(.35,1.,claro)+amb*.7);
  }
  // contraluz larga e macia, do lado da luz e de cima: separa a figura do fundo
  float lado = clamp(dot(normal, normalize(dirChave*vec3(1.,1.,.2)+cima*.6))*.7+.42, 0., 1.);
  saida += uBorda*pow(raso,3.4)*lado*(.10+min(lumB*1.1,.34)+base*.65);
  #ifdef ANIME_ANEL
    { float an = dot(normal,normalize(cima*.8+V*.55+dirChave*.2)), on = ruidoA(vec3(vPosA.x*26.,vPosA.y*3.,vPosA.z*26.))*.10;
      saida += uBrilho*.55*exp(-pow((an-.80-on)*9.,2.))*mix(.35,1.,claro)*(base*.9+.10); }
  #endif
  { float mx = max(saida.r,max(saida.g,saida.b)), ex = max(mx-.62,0.); saida *= (min(mx,.62)+ex/(1.+ex/.62))/max(mx,1e-4); }
  #ifdef ANIME_BRASA
    vec3 aceso = mix(base*vec3(1.,.50,.24), base*vec3(1.2,1.0,.72)+.05, smoothstep(.12,.95,nv)); saida = mix(saida, aceso*1.12, uBrasa*.92);
  #endif
  #ifdef ANIME_FOGO
    saida = mix(saida, base*.84, .42);
  #endif
  #ifdef ANIME_EMISSAO
    // brasa por baixo: o miolo quente clareia, a beirada fica na cor do mapa, e uma onda lenta passa pelo corpo
    vec3 em = totalEmissiveRadiance; float le = max(em.r,max(em.g,em.b)), sopro = .86+.14*sin(uTempo*2.1-vPosA.y*3.5+vPosA.z*2.2);
    float fo = uPulso*uEmissao*sopro; saida = mix(saida, em*(.75+.55*fo), smoothstep(.02,.5,le)*min(1.,fo)*.85) + em*fo*(.35+.9*le*le);
  #else
    saida += totalEmissiveRadiance;
  #endif
  #ifdef ANIME_EMISSAO
  { float mx = max(saida.r,max(saida.g,saida.b)), ex = max(mx-.72,0.); saida *= (min(mx,.72)+ex/(1.+ex/.45))/max(mx,1e-4); }
  #endif
  #ifdef ANIME_BATIDA
    { float rb = distance(vPosA,uBat.xyz), id = uBat.w, k = max(0.,1.-id*1.5); // anéis da batida no tambor
      float r0 = id*.62, on = 0.; for(int i=0;i<3;i++){ float ri = r0-float(i)*.055; on = max(on, step(.004,ri)*(1.-smoothstep(.006,.012,abs(rb-ri)))*(1.-float(i)*.25)); }
      saida = mix(saida, vec3(1.,.46,.09), on*k); saida += vec3(.55,.42,.16)*max(0.,1.-id*4.)*smoothstep(.34,.0,rb); }
  #endif
  #ifdef ANIME_AGUA
    { vec2 pa = vPosA.xz*(ANIME_AGUA > 1 ? 34. : 22.); float w1 = sin(pa.x+sin(pa.y*.8+uTempo*1.7)*1.4+uTempo*1.1), w2 = sin(pa.y*1.2+sin(pa.x*.9-uTempo*1.3)*1.5-uTempo*.9);
      float cau = smoothstep(1.05,1.95,w1+w2); saida = mix(saida, vec3(.86,1.,1.), cau*.75); saida += vec3(.10,.34,.40)*pow(1.-nv,2.)*uPulso; }
  #endif
`;

/** Material anime. opcoes: tipo (nome da receita; 'chama' é animada e sem luz), cor, map, vertexColors, limites[2],
 *  sombra1, sombra2, borda (0..1), corBorda, larguraBorda, brilho, brasa, suave, ambiente, emissive, transparent, side, alphaTest.
 *  Para 'chama': cores[4] (miolo -> ponta) ou 'brasa'|'fatuo', tempo {value} compartilhável, balanco (m). */
export function materialAnime(op = {}) {
  if (op.tipo === 'chama') return materialChama(op);
  const r = { ...(RECEITAS[APELIDOS[op.tipo] || op.tipo] || RECEITAS.cenario), ...op };
  const m = new THREE.MeshLambertMaterial({
    map: r.map || null, vertexColors: !!r.vertexColors, side: r.side ?? THREE.FrontSide, transparent: !!r.transparent,
    opacity: r.opacity ?? 1, alphaTest: r.alphaTest || 0, fog: r.fog ?? true,
  });
  m.color.copy(cor(r.cor ?? r.color ?? '#ffffff')); if (r.emissive) m.emissive.copy(cor(r.emissive)); if (r.emissiveMap) { m.emissiveMap = r.emissiveMap; m.emissive.setRGB(1, 1, 1); }
  const u = m.userData.u = {
    uS1: { value: cor(r.sombra1) }, uS2: { value: cor(r.sombra2) }, uLim: { value: new THREE.Vector2(...r.limites) },
    uToque: { value: new THREE.Vector4(...(r.toque || TOQUE[APELIDOS[r.tipo] || r.tipo] || TOQUE.cenario)) }, uSuave: { value: r.suave ?? 0.006 }, uAmbiente: { value: r.ambiente ?? 0.8 },
    uBorda: { value: cor(r.corBorda ?? '#E4F2FF').multiplyScalar(r.borda * .85) }, uLargBorda: { value: r.larguraBorda ?? 0.34 },
    uBrilho: { value: r.brilho }, uBrasa: { value: r.brasa ?? 0 }, uTempo: r.tempo || { value: 0 },
    uFogo: r.luzFogo || { value: new THREE.Vector4() }, uFaixaFogo: { value: new THREE.Vector2(...(r.faixaFogo || [0, 1])) }, uPulso: r.pulso || { value: 1 }, uEmissao: { value: r.emissao ?? 1 }, uBat: r.batida || { value: new THREE.Vector4(0, 0, 0, 9) },
  };
  const d = m.defines = m.defines || {};
  if (r.brilho > 0) d[r.modo === 2 ? 'ANIME_ANEL' : 'ANIME_BRILHO'] = '';
  if (r.fogo) d.ANIME_FOGO = ''; if (r.tipo === 'pelo' || r.tipo === 'la') d.ANIME_FELPA = '';
  if (r.luzFogo) d.ANIME_LUZFOGO = ''; if (r.brasa) d.ANIME_BRASA = '';
  if (r.emissiveMap) d.ANIME_EMISSAO = ''; if (r.agua) d.ANIME_AGUA = r.agua; if (r.batida) d.ANIME_BATIDA = '';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('varying vec3 vViewPosition;', 'varying vec3 vViewPosition;varying vec3 vPosA;uniform float uTempo;uniform vec2 uFaixaFogo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosA=position;\n#ifdef ANIME_FOGO\n{ float kf=clamp((position.y-uFaixaFogo.x)/(uFaixaFogo.y-uFaixaFogo.x),0.,1.); kf*=kf; transformed+=kf*vec3(.055*sin(uTempo*8.+position.y*19.+position.x*23.),.050*sin(uTempo*11.+position.x*31.+position.z*17.),.055*cos(uTempo*9.+position.y*17.+position.z*21.)); }\n#endif\n#if defined(ANIME_AGUA)\n#if ANIME_AGUA > 1\ntransformed+=objectNormal*(.006*sin(uTempo*3.1+position.y*46.+position.x*30.)+.005*sin(uTempo*4.3-position.z*52.));\n#endif\n#endif');
    let f = s.fragmentShader;
    f = f.replace('uniform vec3 diffuse;', `uniform vec3 diffuse;uniform vec3 uS1,uS2,uBorda;uniform vec2 uLim;uniform vec4 uBat,uToque,uFogo;uniform vec2 uFaixaFogo;uniform float uSuave,uAmbiente,uLargBorda,uBrilho,uBrasa,uTempo,uPulso,uEmissao;varying vec3 vPosA;`)
      .replace('#include <normalmap_pars_fragment>', '#include <normalmap_pars_fragment>\n' + RUIDO);
    const a = f.indexOf('#include <lights_lambert_fragment>'), b = f.indexOf('#include <envmap_fragment>');
    s.fragmentShader = f.slice(0, a) + LUZ + 'vec3 outgoingLight = saida;\n' + f.slice(b);
  };
  m.customProgramCacheKey = () => 'volume1' + JSON.stringify(d);
  m.userData.anime = r.tipo || 'cenario';
  return m;
}

function materialChama(op) {
  const cs = (Array.isArray(op.cores) ? op.cores : CHAMAS[op.cores] || CHAMAS.brasa).map(cor);
  const m = new THREE.MeshBasicMaterial({ side: THREE.FrontSide, fog: false, transparent: true, depthWrite: false });
  const u = m.userData.u = { uTempo: op.tempo || { value: 0 }, uC: { value: cs }, uBal: { value: op.balanco ?? 0.03 }, uEsc: { value: op.escala ?? 7 }, uMasc: { value: new THREE.Vector4(0, 0, 0, 0) }, uCheia: { value: op.cores === 'mula' ? .42 : .16 } };
  m.defines = { USE_UV: '' };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform float uTempo,uBal;varying vec3 vPosA,vNA,vMA;varying vec2 vUvA;\n#ifndef USE_UV\nattribute vec2 uv;\n#endif\n' + s.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPosA=position; vUvA=uv; { float q=uTempo, k=uv.y*uv.y;
        transformed += uBal*k*vec3(sin(q*9.+position.y*19.+position.x*27.),.9*sin(q*8.+position.x*34.),cos(q*10.+position.z*31.)); }`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vMA=-mvPosition.xyz;
        #ifdef USE_SKINNING
          vNA=transformedNormal;
        #else
          vNA=normalMatrix*normal;
        #endif`);
    s.fragmentShader = 'uniform float uTempo,uEsc,uCheia;uniform vec3 uC[4];uniform vec4 uMasc;varying vec3 vPosA,vNA,vMA;varying vec2 vUvA;\n' + s.fragmentShader
      .replace('void main() {', RUIDO + 'void main() {')
      .replace('vec3 outgoingLight = reflectedLight.indirectDiffuse;', `
        float q = uTempo, nv = abs(dot(normalize(vNA),normalize(vMA))), hh = vUvA.y;
        vec3 pf = vPosA*uEsc*vec3(1.5,.62,1.5)-vec3(0.,q*3.,q*.4); float n = ruidoA(pf); n = n*.6+ruidoA(pf*2.3+n*1.8)*.4;
        float dens = nv*1.15-hh*hh*.70+(n-.5)*1.05+uCheia; diffuseColor.a = smoothstep(.04,.52,dens);
        float calor = clamp(.30+nv*.42-hh*.52+(n-.5)*1.05,0.,1.);
        vec3 outgoingLight = mix(uC[3]*.55,uC[3],smoothstep(0.,.14,calor));
        outgoingLight = mix(outgoingLight,uC[2],smoothstep(.10,.36,calor)); outgoingLight = mix(outgoingLight,uC[1],smoothstep(.36,.66,calor)); outgoingLight = mix(outgoingLight,uC[0],smoothstep(.70,1.,calor)*.9);
        if(uMasc.w > 0.){ vec3 dm = (vPosA-uMasc.xyz)/uMasc.w; float mk = smoothstep(1.25,.35,length(dm*vec3(.80,1.15,.55))); outgoingLight = mix(outgoingLight,vec3(.10,.008,.012)+uC[3]*.35*n,mk*.94); diffuseColor.a = max(diffuseColor.a,smoothstep(.15,.5,mk)); }
        outgoingLight *= 1.08; if(diffuseColor.a < .01) discard;`);
  };
  m.customProgramCacheKey = () => 'chama3';
  m.userData.anime = 'chama';
  return m;
}

// ---------- contorno ----------
const cacheGeo = new WeakMap();
/** Normais médias por posição: sem isso a casca abre fendas onde a malha tem costura de UV ou canto vivo. */
export function normaisSoldadas(g) {
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, out = new Float32Array(N * 3), mapa = new Map(), id = new Int32Array(N);
  let k = 0;
  for (let i = 0; i < N; i++) {
    const c = Math.round(p.getX(i) * 5000) + '_' + Math.round(p.getY(i) * 5000) + '_' + Math.round(p.getZ(i) * 5000);
    let j = mapa.get(c); if (j === undefined) mapa.set(c, j = k++); id[i] = j;
  }
  const s = new Float32Array(k * 3);
  for (let i = 0; i < N; i++) { const j = id[i] * 3; s[j] += n.getX(i); s[j + 1] += n.getY(i); s[j + 2] += n.getZ(i); }
  for (let i = 0; i < N; i++) {
    const j = id[i] * 3; let x = s[j], y = s[j + 1], z = s[j + 2], l = Math.hypot(x, y, z);
    if (l < 1e-4) { x = n.getX(i); y = n.getY(i); z = n.getZ(i); l = Math.hypot(x, y, z) || 1; }
    out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l;
  }
  return out;
}
const imgs = new WeakMap();
function pixels(tex) {
  const im = tex && tex.image; if (!im || !im.width || typeof document === 'undefined') return null;
  if (im.data) return { d: im.data, w: im.width, h: im.height, flip: false }; // textura pintada: já são bytes
  if (imgs.has(im)) return imgs.get(im);
  const c = document.createElement('canvas'), w = c.width = Math.min(256, im.width), h = c.height = Math.min(256, im.height);
  const x = c.getContext('2d', { willReadFrequently: true }); let r = null;
  try { x.drawImage(im, 0, 0, w, h); r = { d: x.getImageData(0, 0, w, h).data, w, h, flip: tex.flipY }; } catch (e) { /* imagem sem leitura: usa a cor lisa */ }
  imgs.set(im, r); return r;
}
/** Cor do traço por vértice: a cor local do desenho, escurecida e puxada para tinta azul-vinho. */
export function coresTraco(g, mat, tinta, mistura = 0.3) {
  const N = g.attributes.position.count, o = new Uint8Array(N * 4), uv = g.attributes.uv, vc = g.attributes.color, px = pixels(mat && mat.map);
  const b = mat && mat.color ? mat.color : new THREE.Color(1, 1, 1), t = cor(tinta), S = v => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, v))));
  for (let i = 0; i < N; i++) {
    let r = b.r, gg = b.g, bb = b.b;
    if (px && uv) {
      const u = uv.getX(i), v = uv.getY(i), x = Math.min(px.w - 1, (u - Math.floor(u)) * px.w | 0), fv = v - Math.floor(v);
      const y = Math.min(px.h - 1, (px.flip ? 1 - fv : fv) * px.h | 0), j = (y * px.w + x) * 4;
      r *= lin(px.d[j] / 255); gg *= lin(px.d[j + 1] / 255); bb *= lin(px.d[j + 2] / 255);
    }
    if (vc && mat && mat.vertexColors) { r *= vc.getX(i); gg *= vc.getY(i); bb *= vc.getZ(i); }
    const e = 0.16; // quanto da cor local sobra no traço
    o[i * 4] = S(r * e * (1 - mistura) + t.r * mistura); o[i * 4 + 1] = S(gg * e * .7 * (1 - mistura) + t.g * mistura);
    o[i * 4 + 2] = S(bb * e * (1 - mistura) + t.b * mistura); o[i * 4 + 3] = 255;
  }
  return o;
}
const mats = new Map();
// O traço preto saiu: a mesma malha continua existindo só para projetar a sombra, sem pintar nada na tela.
const soSombra = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.FrontSide, shadowSide: THREE.BackSide });
export function materialContorno() { return soSombra; }
export function materialTraco({ espessura = 2.6, referencia = 7, fog = true } = {}) {
  const ch = [espessura, referencia, fog].join(); if (mats.has(ch)) return mats.get(ch);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, fog, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uE: { value: espessura }, uRef: { value: referencia } }]),
    vertexShader: /* glsl */`
      attribute vec3 normalC; attribute vec4 corT; uniform float uE,uRef; varying vec3 vC;
      #include <common>
      #include <fog_pars_vertex>
      #include <skinning_pars_vertex>
      #include <clipping_planes_pars_vertex>
      void main(){
        vec3 objectNormal = normalC;
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        // o three inverte a normal em BackSide; aqui ela tem de continuar apontando para fora
        #ifdef FLIP_SIDED
          transformedNormal = -transformedNormal;
        #endif
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        #include <clipping_planes_vertex>
        vec3 nv = normalize(transformedNormal);
        float a = projectionMatrix[1][1]/projectionMatrix[0][0];
        vec2 d = nv.xy; float l = length(d); d /= max(l,.15);
        float w = uE*(2./1080.)*clamp(uRef/gl_Position.w,.4,1.15)*(1.-.28*nv.y);
        gl_Position.xy += vec2(d.x/a,d.y)*w*gl_Position.w;
        gl_Position.z += .00012*gl_Position.w;
        vC = corT.rgb*corT.rgb;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vC;
      #include <common>
      #include <fog_pars_fragment>
      #include <clipping_planes_pars_fragment>
      void main(){
        #include <clipping_planes_fragment>
        gl_FragColor=vec4(vC,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
        #include <fog_fragment>
      }`,
  });
  mats.set(ch, m); return m;
}
/** Contorno por casca invertida. Serve para Mesh, InstancedMesh e SkinnedMesh; devolve a malha do traço, já filha de `mesh`.
 *  opcoes: espessura (px numa tela de 1080 de altura), cor (tinta), mistura 0..1 (1 = só a tinta), referencia (m: além disso o traço afina), sombra. */
export function contorno(mesh, op = {}) {
  const g = mesh.geometry, tinta = op.cor ?? '#1A1030', ch = tinta + (op.mistura ?? '') + (mesh.material.uuid || '');
  let c = cacheGeo.get(g); if (!c) cacheGeo.set(g, c = new Map());
  let gc = c.get(ch);
  if (!gc) {
    gc = new THREE.BufferGeometry(); gc.index = g.index;
    for (const k of ['position', 'skinIndex', 'skinWeight']) if (g.attributes[k]) gc.setAttribute(k, g.attributes[k]);
    if (!g.attributes.normal) g.computeVertexNormals();
    gc.setAttribute('normalC', new THREE.BufferAttribute(normaisSoldadas(g), 3));
    gc.setAttribute('corT', new THREE.BufferAttribute(coresTraco(g, Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, tinta, op.mistura), 4, true));
    if (!g.boundingSphere) g.computeBoundingSphere(); gc.boundingSphere = g.boundingSphere; c.set(ch, gc);
  }
  const mat = materialContorno(op); let o;
  if (mesh.isSkinnedMesh) { o = new THREE.SkinnedMesh(gc, mat); o.bind(mesh.skeleton, mesh.bindMatrix); }
  else if (mesh.isInstancedMesh) { o = new THREE.InstancedMesh(gc, mat, mesh.count); o.instanceMatrix = mesh.instanceMatrix; }
  else o = new THREE.Mesh(gc, mat);
  o.name = (mesh.name || 'malha') + '_traco'; o.frustumCulled = mesh.frustumCulled; o.castShadow = !!op.sombra; o.userData.traco = true;
  o.raycast = () => {}; mesh.add(o); return o;
}
