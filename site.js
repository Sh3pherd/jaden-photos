(() => {
  const root = document.documentElement, theme = document.getElementById('theme-toggle');
  const system=matchMedia('(prefers-color-scheme: dark)'), key='jaden-theme-preference';
  let override=null;try{const saved=localStorage.getItem(key);if(saved==='light'||saved==='dark')override=saved;}catch(_){}
  const device=()=>system.matches?'dark':'light';
  const apply=()=>{
    const mode=override||device(), next=mode==='light'?'dark':'light';root.dataset.theme=mode;
    const label='Switch to '+next+' mode'+(override&&next===device()?' (follow device setting)':'');
    if(theme){theme.setAttribute('aria-label',label);theme.title=label;}
    const color=document.querySelector('meta[name="theme-color"]');if(color)color.content=root.dataset.portal==='on'?(mode==='light'?'#f1f3f5':'#141c24'):(mode==='light'?'#f7f6f2':'#141a1e');
  };
  apply();const change=()=>apply();if(system.addEventListener)system.addEventListener('change',change);else system.addListener(change);
  theme?.addEventListener('click',()=>{if(window.JadenPortal?.themeClick())return;const next=root.dataset.theme==='light'?'dark':'light';override=next===device()?null:next;try{if(override)localStorage.setItem(key,override);else localStorage.removeItem(key);}catch(_){}apply();});
  addEventListener('storage',e=>{if(e.key===key||e.key===null){override=e.newValue==='dark'||e.newValue==='light'?e.newValue:null;apply();}});
  const button = document.getElementById('mb'), links = document.getElementById('nl');
  const services = document.getElementById('services-menu');
  const setMenu = (open) => { links.classList.toggle('active', open); button.setAttribute('aria-expanded', String(open)); if(!open && services)services.open=false; };
  button.addEventListener('click', () => setMenu(!links.classList.contains('active')));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if(e.key!=='Escape')return; if(services?.open){services.open=false;services.querySelector('summary').focus();}else if(links.classList.contains('active')){setMenu(false);button.focus();} });
  document.addEventListener('click', e => { if(!e.target.closest('nav'))setMenu(false);else if(services && !services.contains(e.target))services.open=false; });
})();
