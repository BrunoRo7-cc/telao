/* Marcas sobre uma transmissão: o ponto de quem aponta e os riscos, que somem sozinhos.
   Usado na página e na janela transparente do app para Windows. As posições vão de 0 a 10000 na imagem transmitida. */
function Marcas(cv,area){
  const DURA=7000, SOME=1500, PONTO=2500, gente=new Map(), riscos=new Map(), x=cv.getContext('2d'); let raf=0;
  function poe(m){
    const t=performance.now(), p=m.p||[];
    if(p.length>1) gente.set(m.from,{x:p[p.length-2],y:p[p.length-1],t,nome:m.name,cor:m.cor});
    if(m.f) gente.delete(m.from);
    if(m.d&&p.length>1){
      const k=m.from+'/'+m.i; let r=riscos.get(k); if(!r){ if(riscos.size>200) riscos.delete(riscos.keys().next().value); r={cor:m.cor,p:[]}; riscos.set(k,r) }
      if(r.p.length<6000) r.p.push(...p); r.t=t;
    }
    if(!raf) raf=requestAnimationFrame(pinta);
  }
  function limpa(){ gente.clear(); riscos.clear(); if(!raf) raf=requestAnimationFrame(pinta) }
  function pinta(){
    raf=0; const t=performance.now(), dpr=window.devicePixelRatio||1, W=cv.clientWidth, H=cv.clientHeight, w=Math.round(W*dpr), h=Math.round(H*dpr);
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h }
    x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,W,H); if(!W||!H) return;
    const a=area(W,H), X=v=>a.x+v/10000*a.w, Y=v=>a.y+v/10000*a.h, g=Math.max(3,Math.min(7,a.w/220)); x.lineCap=x.lineJoin='round';
    for(const [k,r] of riscos){
      const passou=t-r.t; if(passou>DURA+SOME){ riscos.delete(k); continue }
      x.globalAlpha=passou>DURA?1-(passou-DURA)/SOME:1; x.beginPath(); x.moveTo(X(r.p[0]),Y(r.p[1])); if(r.p.length<4) x.lineTo(X(r.p[0])+.1,Y(r.p[1]));
      for(let i=2;i<r.p.length;i+=2) x.lineTo(X(r.p[i]),Y(r.p[i+1]));
      x.lineWidth=g+3; x.strokeStyle='#000a'; x.stroke(); x.lineWidth=g; x.strokeStyle=r.cor; x.stroke();
    }
    x.font='600 13px "DM Sans",system-ui,sans-serif'; x.textBaseline='middle';
    for(const [k,q] of gente){
      if(t-q.t>PONTO){ gente.delete(k); continue }
      x.globalAlpha=Math.min(1,(PONTO-(t-q.t))/500); const px=X(q.x), py=Y(q.y);
      x.beginPath(); x.arc(px,py,8,0,7); x.fillStyle=q.cor; x.fill(); x.lineWidth=2.5; x.strokeStyle='#fff'; x.stroke();
      if(q.nome){ const l=x.measureText(q.nome).width+14, bx=Math.max(2,Math.min(W-l-2,px+13)), by=Math.max(2,Math.min(H-24,py+10)); x.fillStyle='#000c'; x.beginPath(); x.roundRect(bx,by,l,22,11); x.fill(); x.fillStyle='#fff'; x.fillText(q.nome,bx+7,by+11.5) }
    }
    x.globalAlpha=1; if(gente.size||riscos.size) raf=requestAnimationFrame(pinta);
  }
  return {poe,limpa,get vazio(){ return !gente.size&&!riscos.size },get riscos(){ return riscos.size }};
}
