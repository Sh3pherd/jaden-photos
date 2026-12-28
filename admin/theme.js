(() => {
 'use strict';
 const root=document.documentElement, system=matchMedia('(prefers-color-scheme: dark)'), key='jaden-theme-preference';
 let override=null;
 const read=()=>{try{const saved=localStorage.getItem(key);return saved==='dark'||saved==='light'?saved:null}catch(_){return null}};
 override=read();
 const device=()=>system.matches?'dark':'light';
 const apply=()=>{const mode=override||device(),next=mode==='dark'?'light':'dark';root.dataset.theme=mode;const toggle=document.getElementById('admin-theme-toggle');if(toggle){const label='Switch to '+next+' mode';toggle.setAttribute('aria-label',label);toggle.title=label;}};
 apply();
 const bind=()=>{apply();document.getElementById('admin-theme-toggle')?.addEventListener('click',()=>{const next=root.dataset.theme==='dark'?'light':'dark';override=next===device()?null:next;try{if(override)localStorage.setItem(key,override);else localStorage.removeItem(key)}catch(_){}apply();});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
 if(system.addEventListener)system.addEventListener('change',apply);else system.addListener(apply);
 addEventListener('storage',e=>{if(e.key===key||e.key===null){override=read();apply();}});
})();