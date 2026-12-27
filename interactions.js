(() => {
 'use strict';
 const year = new Date().getFullYear();
 document.querySelectorAll('[data-copyright-year]').forEach(el => el.textContent = year);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const seen = new WeakSet();
 function prepPhotos(){
  document.querySelectorAll('main img').forEach(img=>{
   if(seen.has(img))return;seen.add(img);
   if(!img.complete)img.addEventListener('load',()=>{if(!reduced.matches)img.classList.add('photo-appeared')},{once:true});
  });
 }
 prepPhotos();
 document.addEventListener('gallery:ready',prepPhotos);
 // The original image link remains a usable fallback if JavaScript is disabled.
 const gallerySelector='.photo-card';
 let dialog, image, caption, previous, next, close, photos=[], position=0, opener, swipeX, isReel=false, isWork=false;
 const button=(cls,label,content)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.textContent=content;return b};
 function createLightbox(){
  dialog=document.createElement('dialog');dialog.className='lightbox';dialog.setAttribute('aria-label','Photo viewer');
  close=button('lightbox-close','Close photo viewer','×');previous=button('lightbox-previous','Previous photo','‹');next=button('lightbox-next','Next photo','›');
  const figure=document.createElement('figure');image=document.createElement('img');image.alt='';figure.append(image);
  caption=document.createElement('p');caption.className='lightbox-caption';caption.setAttribute('role','status');caption.setAttribute('aria-live','polite');
  dialog.append(close,previous,figure,next,caption);document.body.append(dialog);
  close.addEventListener('click',()=>dialog.close());previous.addEventListener('click',()=>show(position-1));next.addEventListener('click',()=>show(position+1));
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(position-1)}if(e.key==='ArrowRight'){e.preventDefault();show(position+1)}});
  dialog.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus({preventScroll:true});document.dispatchEvent(new Event('photo-viewer:close'));});
  figure.addEventListener('touchstart',e=>{swipeX=e.changedTouches[0].clientX},{passive:true});
  figure.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-swipeX;if(Math.abs(delta)>50)show(position+(delta>0?-1:1));swipeX=undefined},{passive:true});
 }
 function show(i){
  if(!photos.length)return;
  if(isReel)i=(i%photos.length+photos.length)%photos.length;
  if(i<0||i>=photos.length)return;position=i;const photo=photos[i];const img=isReel?photo:photo.querySelector('img');
  image.src=(isReel||isWork)?(img.currentSrc||img.src):photo.href;image.alt=img?.alt||'Photograph';
  const title=isReel?image.alt:(photo.querySelector(isWork?'.work-title':'.photo-card-title')?.textContent||image.alt),description=isReel?'':photo.querySelector(isWork?'.work-cat':'.photo-card-meta')?.textContent;
  caption.textContent=title+(description?' — '+description:'')+' · '+(i+1)+' of '+photos.length;
  if(isWork){const collection=document.createElement('a');collection.href=photo.href;collection.textContent='View collection';caption.append(document.createTextNode(' · '),collection);}
  previous.disabled=photos.length<2||(!isReel&&i===0);next.disabled=photos.length<2||(!isReel&&i===photos.length-1);
 }
 document.addEventListener('click',e=>{
  const reelImage=e.target.closest('.reel-img'),link=e.target.closest(gallerySelector),work=e.target.closest('.works-grid .work-item');
  if((!reelImage&&!link&&!work)||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!('HTMLDialogElement' in window))return;
  let i=-1;
  if(reelImage){
   const reel=reelImage.closest('.reel');if(!reel)return;
   photos=[...reel.querySelectorAll('.reel-img:not([data-reel-copy])')];
   i=reelImage.hasAttribute('data-reel-copy')?Number(reelImage.dataset.reelIndex):photos.indexOf(reelImage);
   if(!Number.isInteger(i)||i<0||i>=photos.length)return;
   isReel=true;isWork=false;opener=reelImage.hasAttribute('data-reel-copy')?reel:reelImage;
  }else if(work){
   const group=work.closest('.works-grid');if(!group)return;
   photos=[...group.querySelectorAll('.work-item')];i=photos.indexOf(work);if(i<0)return;
   isReel=false;isWork=true;opener=work;
  }else{
   const group=link.closest('.project-layout')||link.closest('.photo-grid,.service-portfolio');if(!group)return;
   photos=[...group.querySelectorAll(gallerySelector)];i=photos.indexOf(link);if(i<0)return;
   isReel=false;isWork=false;opener=link;
  }
  e.preventDefault();if(!dialog)createLightbox();show(i);dialog.showModal();document.dispatchEvent(new Event('photo-viewer:open'));close.focus();
 });
 // Keep the current collection easy to locate on long gallery pages.
 const gallery=document.getElementById('gallery');
 if(gallery){
  const top=button('to-top','Back to top','↑');top.hidden=true;document.body.append(top);
  top.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'}));
  let pending=false;
  const update=()=>{pending=false;top.hidden=scrollY<650;const sections=[...gallery.querySelectorAll('.gallery-section')];const links=[...gallery.querySelectorAll('.gallery-index a')];let current=sections[0];
   for(const section of sections)if(section.getBoundingClientRect().top<=Math.min(180,innerHeight*.3))current=section;
   links.forEach(a=>{if(a.hash==='#'+encodeURIComponent(current?.id||''))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  };
  const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(update)}};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});document.addEventListener('gallery:ready',schedule);schedule();
 }
 // Use Formspree's JSON response, never claim a message was sent before success.
 document.querySelectorAll('.contact-form').forEach(form=>{
  const status=form.querySelector('.form-status'),submit=form.querySelector('button[type=submit]');if(!status||!submit||!window.fetch)return;
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(!form.reportValidity()||submit.disabled)return;
   submit.disabled=true;status.dataset.state='pending';status.textContent='Sending your message…';
   try{
    const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
    if(!response.ok){throw new Error('Submission failed')}
    form.reset();status.dataset.state='success';status.textContent='Thanks! Your message has been sent.';
   }catch(_){status.dataset.state='error';status.textContent='Your message could not be sent. Your details are still here; please try again or contact me on Instagram.'}
   finally{submit.disabled=false}
  });
 });
 if(location.pathname.endsWith('/contact.html')&&new URLSearchParams(location.search).get('inquiry')==='licensing'){
  const select=document.querySelector('#project');if(select)select.value='Image licensing';
 }
})();
