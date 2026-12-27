(() => {
  'use strict';
  const sections = [...document.querySelectorAll('[data-upload-gallery]')];
  if (!sections.length && !document.querySelector('#gallery')) return;
  const human = name => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase());
  const safePath = path => {
    if (typeof path !== 'string') return '';
    try {
      const clean = decodeURIComponent(path).replace(/^\/+/, '');
      if (!clean || clean.split('/').some(x => !x || x === '.' || x === '..') || /[\\:#?\x00-\x1f]/.test(clean) || !/\.(jpe?g|png|webp|gif|avif)$/i.test(clean)) return '';
      return clean;
    } catch (_) { return ''; }
  };
  const urlFor = path => './' + path.split('/').map(encodeURIComponent).join('/');
  const el = (tag, cls, text) => {
    const node = document.createElement(tag); if (cls) node.className = cls; if (text != null) node.textContent = text; return node;
  };
  function card(photo) {
    const path = safePath(photo.path); if (!path) return null;
    const title = photo.title || human(path.split('/').pop());
    const link = el('a','photo-card'); link.href=urlFor(path); link.target='_blank'; link.rel='noopener';
    const img=el('img','photo-card-img'); img.src=urlFor(path); img.alt=photo.meta||title; img.loading='lazy'; img.decoding='async';
    const caption=el('div','photo-card-overlay'); caption.append(el('div','photo-card-title',title));
    if(photo.meta) caption.append(el('div','photo-card-meta',photo.meta));
    link.append(img,caption); return link;
  }
  function fillPortrait(slot,photos){
    const photo=photos.find(p=>safePath(p.path));if(!photo)return;
    const img=el('img','about-me-photo');img.alt=photo.meta||photo.title||'Portrait of the photographer';img.decoding='async';
    img.addEventListener('load',()=>slot.replaceChildren(img),{once:true});img.src=urlFor(safePath(photo.path));
  }
  function fill(grid, photos) { grid.replaceChildren(...photos.map(card).filter(Boolean)); }
  function renderSection(g, i) {
    const s=el('section','gallery-section');s.id=g.slug;s.dataset.uploadGallery=g.slug;
    const label=el('div','shoot-label');label.append(el('div','shoot-label-num',String(i+1).padStart(2,'0')));
    const labelText=el('div','shoot-label-text');labelText.append(el('h3','',g.name),el('p','',g.subtitle||''));label.append(labelText);
    s.append(label,el('p','shoot-desc',g.description||''));
    if(g.project&&window.JadenProjects){s.classList.add('project-section');const body=el('div');body.innerHTML=JadenProjects.html(g);s.append(...body.children);return s;}
    if(!g.photos.length)s.append(el('p','gallery-empty','Photos coming soon.'));
    const grid=el('div','photo-grid');fill(grid,g.photos);s.append(grid);return s;
  }
  async function readJSON(path) {const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error('Gallery data unavailable');return r.json();}
  Promise.all([readJSON('./gallery-catalog.json').catch(()=>null),readJSON('./gallery-uploads.json').catch(()=>[])])
    .then(([catalog, uploads])=>{
      if(!Array.isArray(uploads))uploads=[];
      // Keep the original HTML as a safe fallback if the editable catalog is unavailable.
      if(!catalog || !Array.isArray(catalog.galleries) || !Array.isArray(catalog.services)){
        for(const s of sections){
          const grid=s.querySelector('.photo-grid,.service-portfolio');if(!grid)continue;
          const photos=uploads.filter(f=>f.gallery===s.dataset.uploadGallery).map(f=>({path:f.path,title:human(f.name)}));
          const existing=new Set([...grid.querySelectorAll('img')].map(img=>safePath(img.getAttribute('src')?.replace(/^\.\//,''))));
          for(const p of photos){const key=safePath(p.path);if(existing.has(key))continue;const a=card(p);if(a){grid.append(a);existing.add(key);}}
          if(photos.length)s.querySelector('.gallery-empty')?.remove();
        }
        return;
      }
      const groups=[...catalog.galleries,...catalog.services];
      const used=new Set(groups.flatMap(g=>(g.photos||[]).map(p=>safePath(p.path))));
      const hidden=new Set((catalog.hidden||[]).map(safePath));
      const displayed=new Set();
      for(const g of groups) g.photos=(g.photos||[]).filter(p=>{const path=safePath(p.path);if(!path||hidden.has(path)||displayed.has(path))return false;displayed.add(path);return true;});
      for(const f of uploads){
        const p=safePath(f.path); const g=groups.find(g=>g.slug===f.gallery);
        if(p&&g&&!used.has(p)&&!hidden.has(p)&&g.photos.length<(window.JadenProjects?.limit(g)??Infinity)){g.photos.push({path:p,title:human(f.name),meta:''});used.add(p);}
      }
      const main=document.querySelector('#gallery');
      if(main){
        const oldHash=location.hash; const title=el('h2','label','Explore the collections');const nav=el('div','gallery-index');
        for(const g of catalog.galleries){const a=el('a','',g.name);a.href='#'+encodeURIComponent(g.slug);nav.append(a);}
        const body=[title,nav];catalog.galleries.forEach((g,i)=>{if(i)body.push(el('div','shoot-divider'));body.push(renderSection(g,i));});
        main.replaceChildren(...body);
        if(oldHash){try{document.getElementById(decodeURIComponent(oldHash.slice(1)))?.scrollIntoView({block:'start'});}catch(_){}}
      }else{
        for(const s of sections){
          const g=catalog.services.find(g=>g.slug===s.dataset.uploadGallery); if(!g)continue;
          if(s.hasAttribute('data-portrait-slot')){fillPortrait(s,g.photos);continue;}
          if(g.project&&window.JadenProjects){const body=s.querySelector('[data-project-content]');if(body)body.innerHTML=JadenProjects.html(g);continue;}
          const grid=s.querySelector('.service-portfolio'); if(!grid)continue;
          fill(grid,g.photos);const empty=s.querySelector('.gallery-empty');
          if(g.photos.length)empty?.remove();else if(!empty)grid.before(el('p','gallery-empty','Examples coming soon.'));
        }
      }
    }).catch(err=>console.warn('Gallery update unavailable.')).finally(()=>document.dispatchEvent(new Event('gallery:ready')));
})();
