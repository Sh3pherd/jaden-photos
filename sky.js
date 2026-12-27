/* Decorative, non-interactive night sky; no photos or site content are changed. */
(() => {
 'use strict';
 const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const sky=document.createElement('div');sky.className='sky-background';sky.setAttribute('aria-hidden','true');
 document.body.prepend(sky);
 const bands=new Map();
 let w=0,h=0,frame=0,last=0,ctx=null,stars=[],start=performance.now();
 const TAU=Math.PI*2;
 let seed=34787;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 // Recognizable constellation/asterism diagrams, intentionally not a dated sky map.
 const constellations=[
  {"name":"Orion","points":[[-0.3,-0.8],[0.62,-0.68],[-0.03,-0.12],[0.2,-0.06],[0.43,0],[-0.42,0.85],[0.58,0.94],[-0.55,-1.15]],"links":[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[0,7],[0,1]]},
  {"name":"Ursa Major","points":[[-0.98,-0.34],[-0.62,-0.47],[-0.26,-0.36],[0.1,-0.02],[0.55,-0.18],[0.82,0.38],[0.25,0.49]],"links":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]},
  {"name":"Cassiopeia","points":[[-0.92,-0.32],[-0.51,0.31],[-0.08,-0.24],[0.38,0.31],[0.9,-0.4]],"links":[[0,1],[1,2],[2,3],[3,4]]},
  {"name":"Cygnus","points":[[-0.67,-0.74],[-0.29,-0.28],[0.03,0.05],[0.47,0.44],[0.82,0.76],[-0.69,0.39],[0.77,-0.32]],"links":[[0,1],[1,2],[2,3],[3,4],[5,2],[2,6]]},
  {"name":"Ursa Minor","points":[[-0.91,-0.65],[-0.48,-0.45],[-0.15,-0.15],[0.2,0.15],[0.79,0.05],[0.89,0.63],[0.32,0.74]],"links":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]},
  {"name":"Leo","points":[[-0.91,0.64],[-0.65,0.05],[-0.18,0.12],[0.43,0.38],[0.75,-0.05],[0.51,-0.58],[0.09,-0.75],[-0.02,-0.38]],"links":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,2],[2,1]]},
  {"name":"Taurus","points":[[-0.9,-0.78],[-0.39,-0.25],[0.04,0.07],[0.36,-0.24],[0.86,-0.77],[-0.13,0.34],[0.37,0.46],[0.77,0.86]],"links":[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7]]},
  {"name":"Scorpius","points":[[-0.81,-0.69],[-0.58,-0.39],[-0.33,-0.59],[-0.24,0.01],[-0.05,0.43],[0.26,0.74],[0.61,0.62],[0.76,0.23],[0.63,-0.02],[0.45,0.08]],"links":[[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]]},
  {"name":"Lyra","points":[[-0.64,-0.73],[-0.21,-0.3],[0.34,-0.49],[0.68,0.42],[0.13,0.64]],"links":[[0,1],[1,2],[2,3],[3,4],[4,1]]},
  {"name":"Gemini","points":[[-0.65,-0.78],[0.37,-0.82],[-0.48,-0.27],[0.49,-0.24],[-0.65,0.21],[0.56,0.25],[-0.9,0.69],[-0.18,0.73],[0.31,0.75],[0.88,0.66]],"links":[[0,2],[1,3],[2,3],[2,4],[3,5],[4,6],[4,7],[5,8],[5,9]]},
  {"name":"Pegasus","points":[[-0.65,-0.55],[0.36,-0.67],[0.65,0.43],[-0.43,0.69],[-0.97,0.26],[0.84,-0.84]],"links":[[0,1],[1,2],[2,3],[3,0],[0,4],[1,5]]},
  {"name":"Aquila","points":[[-0.53,-0.62],[0,-0.3],[0.53,0.01],[-0.08,0.31],[0.14,0.78],[-0.77,0.3],[0.82,-0.55]],"links":[[0,1],[1,2],[1,3],[3,4],[3,5],[2,6]]}
 ];
 // Each document band has a different selection and position, stable when revisited.
 function patternsFor(index){
  const positions=w>=800?[[.17,.23],[.50,.30],[.83,.20],[.22,.72],[.53,.77],[.82,.66]]:[[.23,.23],[.77,.31],[.21,.72],[.76,.76]];
  return positions.map(([x,y],slot)=>{
   const pattern=constellations[(index*5+slot)%constellations.length];
   const shift=index?Math.sin(index*2.1+slot*1.9)*.035:0;
   return {...pattern,x:x+shift,y:y+shift*.8,scale:.88+((index+slot)%3)*.10};
  });
 }
 function resize(){
  w=sky.clientWidth;h=Math.max(1,window.innerHeight);
  for(const band of bands.values())band.element.remove();
  bands.clear();updateBands();
 }
 function bandAt(index){
  const element=document.createElement('div');element.className='sky-band';
  element.style.top=(index*h)+'px';element.style.height=h+'px';
  const day=document.createElement('div');day.className='sky-day';
  for(let i=0;i<6;i++){
   const cloud=document.createElement('div');cloud.className='sky-cloud';
   day.append(cloud);
  }
  element.append(day);sky.append(element);
  seed=(34787+Math.imul(index,98731))>>>0;
  const points=Array.from({length:Math.min(220,Math.max(70,Math.round(w*h/8500)))},()=>({x:random(),y:random(),r:.45+random()*.95,a:.16+random()*.45,p:random()*TAU,s:.35+random()*.9}));
  return {element,points,index,patterns:patternsFor(index),context:null};
 }
 function nightCanvas(band){
  if(band.context)return band.context;
  const canvas=document.createElement('canvas');canvas.className='sky-night';
  const dpr=Math.min(window.devicePixelRatio||1,w<650?1.25:1.6);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);band.element.append(canvas);
  const context=canvas.getContext('2d');if(context)context.setTransform(dpr,0,0,dpr,0,0);
  band.context=context;return context;
 }
 function visibleRange(){
  const y=Math.max(0,-sky.getBoundingClientRect().top);
  return [Math.floor(y/h),Math.floor((y+h-1)/h)];
 }
 function updateBands(){
  if(!w||!h)return false;
  let changed=false;
  const [first,last]=visibleRange(),max=Math.max(0,Math.ceil(sky.clientHeight/h)-1);
  const lo=Math.max(0,Math.min(max,first-1)),hi=Math.min(max,last+1);
  for(const [index,band] of bands)if(index<lo||index>hi){band.element.remove();bands.delete(index);changed=true;}
  for(let i=lo;i<=hi;i++)if(!bands.has(i)){bands.set(i,bandAt(i));changed=true;}
  return changed;
 }
 function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
 function drawStars(t,patterns){
  for(const s of stars){const a=s.a*(.83+.17*Math.sin(t*s.s+s.p));dot(s.x*w,s.y*h,s.r,'rgba(225,241,255,'+a+')');}
  const scale=Math.min(w,h)*.078;
  patterns.forEach((c,i)=>{
   const x=c.x*w+Math.sin(t*.035+i)*9,y=c.y*h+Math.cos(t*.028+i)*8;
   const p=c.points.map(([a,b])=>[x+a*scale*c.scale,y+b*scale*c.scale]);
   ctx.strokeStyle='rgba(155,201,240,'+(.14+.055*Math.sin(t*.15+i))+')';ctx.lineWidth=.9;
   ctx.beginPath();for(const [a,b] of c.links){ctx.moveTo(...p[a]);ctx.lineTo(...p[b]);}ctx.stroke();
   p.forEach(([a,b],j)=>{dot(a,b,3,'rgba(181,216,255,.10)');dot(a,b,j%3===0?1.8:1.25,'rgba(232,246,255,.76)');});
  });
 }
 function plane(t,offset,alt,reverse){
  const p=((t+offset)%91)/27;if(p>1)return;
  const x=reverse?w+55-(w+110)*p:-55+(w+110)*p,y=h*alt+Math.sin(p*Math.PI)*h*.045;
  ctx.save();ctx.translate(x,y);ctx.rotate(reverse?Math.PI-.09:.09);const s=w<600?.76:1;ctx.scale(s,s);
  ctx.fillStyle='rgba(171,205,230,.50)';ctx.beginPath();
  ctx.moveTo(18,0);ctx.quadraticCurveTo(11,-2,3,-2);ctx.lineTo(-5,-13);ctx.lineTo(-8,-13);ctx.lineTo(-4,-2);
  ctx.lineTo(-13,-2);ctx.lineTo(-17,-6);ctx.lineTo(-20,-6);ctx.lineTo(-18,0);
  ctx.lineTo(-20,6);ctx.lineTo(-17,6);ctx.lineTo(-13,2);ctx.lineTo(-4,2);ctx.lineTo(-8,13);ctx.lineTo(-5,13);ctx.lineTo(3,2);ctx.quadraticCurveTo(11,2,18,0);ctx.fill();
  dot(-6,-12,1.3,'rgba(255,120,120,.74)');dot(-6,12,1.3,'rgba(117,255,188,.74)');
  dot(-17,0,1.5,'rgba(235,247,255,'+(.22+.38*Math.pow((1+Math.sin(t*2.3))/2,5))+')');ctx.restore();
 }
 function drone(t,phase,cx,cy){
  const x=w*(cx+.055*Math.sin(t*.10+phase)),y=h*(cy+.032*Math.cos(t*.17+phase));
  ctx.save();ctx.translate(x,y);ctx.rotate(.25*Math.sin(t*.13+phase));const s=w<600?.65:.88;ctx.scale(s,s);
  ctx.strokeStyle='rgba(190,220,241,.42)';ctx.lineWidth=1.3;
  for(const [a,b] of [[-10,-8],[10,-8],[-10,8],[10,8]]){
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(a,b);ctx.stroke();ctx.beginPath();ctx.arc(a,b,4.5,0,TAU);ctx.stroke();
   dot(a,b,1.15,b<0?'rgba(138,230,255,.68)':'rgba(255,145,126,.62)');
  }
  ctx.fillStyle='rgba(186,215,234,.55)';ctx.fillRect(-4,-5,8,10);ctx.restore();
 }
 function shootingStar(t){
  const p=(t+51)%73;if(p>1.15)return;
  const x=w*(.56+p*.22),y=h*(.19+p*.10),a=Math.sin(p/1.15*Math.PI)*.55;
  const g=ctx.createLinearGradient(x-45,y-21,x,y);g.addColorStop(0,'rgba(205,235,255,0)');g.addColorStop(1,'rgba(205,235,255,'+a+')');
  ctx.strokeStyle=g;ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(x-45,y-21);ctx.lineTo(x,y);ctx.stroke();
 }
 function draw(t,animated,includeNearby=false){
  if(!w||!h)return;
  const [first,last]=visibleRange();
  for(const band of bands.values()){
   if(!includeNearby&&(band.index<first||band.index>last))continue;
   ctx=nightCanvas(band);if(!ctx)continue;
   stars=band.points;const phase=band.index*19;
   ctx.clearRect(0,0,w,h);drawStars(t+phase,band.patterns);
   if(animated){plane(t+phase,7,.39,false);if(w>=800)plane(t+phase,54,.78,true);drone(t+phase,1,.64,.56);if(w>=800)drone(t+phase,4,.32,.84);shootingStar(t+phase);}
  }
 }
 function isDark(){return root.dataset.theme==='dark'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);}
 function tick(now){frame=0;if(document.hidden||reduced.matches||!isDark())return;
  if(now-last>=32){last=now;draw((now-start)/1000,true);}frame=requestAnimationFrame(tick);
 }
 function sync(){
  if(frame){cancelAnimationFrame(frame);frame=0;}
  sky.toggleAttribute('data-paused',document.hidden);
  if(document.hidden||!isDark())return;
  if(!w||!h)resize();
  updateBands();
  if(reduced.matches)draw(0,false,true);
  else{last=0;start=performance.now();draw(0,true,true);frame=requestAnimationFrame(tick);}
 }
 function refreshScroll(force=false){
  const changed=updateBands();if((changed||force)&&isDark()&&!document.hidden)draw(reduced.matches?0:(performance.now()-start)/1000,!reduced.matches,true);
 }
 window.addEventListener('scroll',()=>refreshScroll(),{passive:true});
 window.addEventListener('resize',()=>{resize();refreshScroll(true);},{passive:true});
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>refreshScroll()).observe(document.body);
 document.addEventListener('visibilitychange',sync);
 if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener(sync);
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
 resize();sync();
})();
