(() => {
 'use strict';
 const root=document.documentElement,key='jaden-portal-theme',countKey='jaden-portal-clicks';
 const toggle=document.getElementById('theme-toggle');if(!toggle)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const irisIcon='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M16 10 21.2 13 21.2 19 16 22 10.8 19 10.8 13Z M16 10 5 9 M21.2 13 16.6 3 M21.2 19 27.6 10 M16 22 27 23 M10.8 19 15.4 29 M10.8 13 4.4 22"/></svg>';
 const exit=document.createElement('button');exit.type='button';exit.className='portal-exit';exit.setAttribute('aria-label','Exit hidden portal theme');exit.title='Exit experiment';exit.innerHTML=irisIcon;toggle.after(exit);
 const note=document.createElement('span');note.className='portal-footer-note';note.textContent='Cake availability: unverified.';document.querySelector('footer')?.append(note);
 let clicks=[],overlay=null,paletteTimer=0,cleanupTimer=0,busy=false;
 // The grid is a document background layer, not a cursor replacement or interactive element.
 const grid=document.createElement('div');grid.className='portal-grid-overlay';grid.setAttribute('aria-hidden','true');document.body.append(grid);
 let gridFrame=0,gridX=0,gridY=0;
 const clearGridLight=()=>{if(gridFrame){cancelAnimationFrame(gridFrame);gridFrame=0;}delete grid.dataset.lit;};
 const moveGridLight=e=>{
   if(root.dataset.portal!=='on'||motion.matches||(e.pointerType!=='mouse'&&e.pointerType!=='pen'))return;
   gridX=e.clientX;gridY=e.clientY;
   if(!gridFrame)gridFrame=requestAnimationFrame(()=>{
     gridFrame=0;if(root.dataset.portal!=='on'||motion.matches)return;
     const rect=grid.getBoundingClientRect();
     grid.style.setProperty('--grid-x',(gridX-rect.left)+'px');grid.style.setProperty('--grid-y',(gridY-rect.top)+'px');grid.dataset.lit='true';
   });
 };
 window.addEventListener('pointermove',moveGridLight,{passive:true});
 window.addEventListener('scroll',()=>{if(grid.dataset.lit==='true')moveGridLight({pointerType:'mouse',clientX:gridX,clientY:gridY});},{passive:true});
 document.documentElement.addEventListener('pointerleave',clearGridLight,{passive:true});
 window.addEventListener('blur',clearGridLight);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearGridLight();});
 if(motion.addEventListener)motion.addEventListener('change',clearGridLight);else motion.addListener(clearGridLight);

 const paintActionLabels=()=>{
   document.querySelectorAll('.btn,.btn-link,.btn-submit,.nav-links a[aria-current],.gallery-index a').forEach(el=>{
     for(const child of [...el.childNodes]){
       if(child.nodeType===3&&child.textContent.trim()){
         const span=document.createElement('span');span.className='portal-action-label';span.textContent=child.textContent;child.replaceWith(span);
       }
     }
   });
 };
 document.addEventListener('gallery:ready',()=>{if(root.dataset.portal==='on')paintActionLabels();});
 const setPalette=enabled=>{
   if(enabled){root.dataset.portal='on';paintActionLabels();}else{delete root.dataset.portal;clearGridLight();}
   const meta=document.querySelector('meta[name="theme-color"]');
   if(meta)meta.content=enabled?(root.dataset.theme==='light'?'#f1f3f5':'#141c24'):(root.dataset.theme==='light'?'#eaf7ff':'#0a1a28');
 };
 const save=enabled=>{try{if(enabled)localStorage.setItem(key,'on');else localStorage.removeItem(key);}catch(_){}};
 const resetClicks=()=>{clicks=[];try{sessionStorage.removeItem(countKey);}catch(_){}};
 const makeOverlay=ending=>{
   const node=document.createElement('div');node.className='portal-transition'+(ending?' portal-ending':'');node.setAttribute('aria-hidden','true');
   const blades=Array.from({length:6},(_,i)=>'<g transform="rotate('+(i*60)+' 120 120)"><path class="iris-blade" d="M120 22 A98 98 0 0 1 205 71 L120 123 L35 71 Q78 22 120 22Z"/></g>').join('');
   node.innerHTML='<div class="portal-stage"><div class="portal-ring blue"></div><div class="portal-ring orange"></div><div class="portal-iris"><span class="portal-cube">♡</span><svg viewBox="0 0 240 240" aria-hidden="true"><defs><clipPath id="portal-iris-clip"><circle cx="120" cy="120" r="99"/></clipPath></defs><g clip-path="url(#portal-iris-clip)">'+blades+'</g><circle class="iris-rim" cx="120" cy="120" r="111"/><circle class="iris-rim-inner" cx="120" cy="120" r="102"/></svg></div><p class="portal-welcome">'+(ending?'Test complete.<span>Returning to normal operation.</span>':'Welcome, test subject.')+'</p></div>';
   document.body.append(node);return node;
 };
 const removeOverlay=()=>{clearTimeout(paletteTimer);clearTimeout(cleanupTimer);overlay?.remove();overlay=null;busy=false;};
 const transition=enabled=>{
   if(busy)return;
   busy=true;save(enabled);overlay=makeOverlay(!enabled);
   if(motion.matches){setPalette(enabled);cleanupTimer=setTimeout(removeOverlay,enabled?1000:1700);return;}
   paletteTimer=setTimeout(()=>setPalette(enabled),enabled?800:1000);
   cleanupTimer=setTimeout(removeOverlay,enabled?2920:2250);
 };
 exit.addEventListener('click',()=>{resetClicks();transition(false);toggle.focus({preventScroll:true});});
 window.JadenPortal={themeClick(){
   if(busy)return true;
   if(root.dataset.portal==='on')return false;
   const now=Date.now();try{const value=JSON.parse(sessionStorage.getItem(countKey)||'[]');if(Array.isArray(value))clicks=value.filter(Number.isFinite);}catch(_){}
   clicks=clicks.filter(t=>now-t>=0&&now-t<=30000);clicks.push(now);
   if(clicks.length>=10){resetClicks();transition(true);return true;}
   try{sessionStorage.setItem(countKey,JSON.stringify(clicks));}catch(_){}return false;
 }};
 addEventListener('storage',e=>{if(e.key===key||e.key===null){removeOverlay();resetClicks();setPalette(e.newValue==='on');}});
 setPalette(root.dataset.portal==='on');
})();
