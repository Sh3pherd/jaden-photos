(() => {
 let mode=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
 try { const saved=localStorage.getItem('jaden-theme-preference'); if(saved==='light'||saved==='dark')mode=saved; } catch (_) {}
 document.documentElement.dataset.theme=mode;
 try { if(localStorage.getItem('jaden-portal-theme')==='on')document.documentElement.dataset.portal='on'; } catch (_) {}
})();
