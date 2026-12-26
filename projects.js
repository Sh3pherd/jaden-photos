/* Shared project layout for the public site and GitHub-key editor. */
(() => {
 const html=function(g){
 const p=g.project, n=p.kind==="nadir", count=n?5:2;
 const e=s=>String(s??'').replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
 const path=s=>typeof s==="string"&&/^[^\\:#?\x00-\x1f]+\.(jpe?g|png|webp|gif|avif)$/i.test(s)&&s.split('/').every(x=>x&&x!=='.'&&x!=='..')?'./'+s.split('/').map(encodeURIComponent).join('/'):'';
 const value=(key,prompt)=>p[key]?.trim()?`<p>${e(p[key])}</p>`:`<p class="project-prompt">${e(prompt)}</p>`;
 const block=(title,key,prompt)=>`<div class="project-detail"><h4>${e(title)}</h4>${value(key,prompt)}</div>`;
 const field=(label,key,prompt)=>`<div><dt>${e(label)}</dt><dd>${p[key]?.trim()?e(p[key]):`<span class="project-prompt">${e(prompt)}</span>`}</dd></div>`;
 const slot=(i,label)=>{
  const photo=g.photos?.[i],src=path(photo?.path);
  if(!src)return `<div class="project-placeholder" role="img" aria-label="${e(label)} — photo not yet added"><span>${e(label)}</span></div>`;
  const title=photo.title||label;
  return `<a class="photo-card project-photo" href="${e(src)}" target="_blank" rel="noopener"><img class="photo-card-img" src="${e(src)}" alt="${e(photo.meta||title)}" loading="lazy" decoding="async"><div class="photo-card-overlay"><div class="photo-card-title">${e(title)}</div>${photo.meta?`<div class="photo-card-meta">${e(photo.meta)}</div>`:''}</div></a>`;
 };
 const overview=block("Project Overview","overview","Add a short overview of the subject and what you wanted to capture.");
 const techniques=n?`<div class="project-detail"><h4>Photography Techniques</h4><dl>${field("Camera angle","angle","Add camera angle.")}${field("Composition technique","composition","Add composition technique.")}${field("Lighting conditions","lighting","Add lighting details.")}${field("Subject","subject","Add the subject.")}</dl></div>`:"";
 const flight=`<div class="project-detail"><h4>Flight Information</h4><dl>${field("Aircraft","aircraft","Add aircraft.")}${field("Date","date","Add date.")}${field("Location","location","Add general location.")}${field("Flight duration","duration","Add duration.")}${field("Approximate altitude","altitude","Add altitude or N/A.")}</dl></div>`;
 const closing=`<div class="project-notes">${block("What Makes My Photograph Interesting?","interest","Explain your creative choices and what you want viewers to notice.")}${block("My Reflection","reflection","Describe what you learned and what you would change next time.")}</div>`;
 return n?`<div class="project-layout"><div class="project-feature">${slot(0,"Featured photograph")}<div class="project-details">${overview}${techniques}${flight}</div></div><div class="project-photo-grid project-other">${Array.from({length:count-1},(_,i)=>slot(i+1,"Photograph "+(i+2))).join("")}</div>${closing}</div>`:`<div class="project-layout"><div class="project-photo-grid project-pair">${[0,1].map(i=>`<div>${slot(i,"Photograph "+(i+1))}${block("Photography Techniques — Photograph "+(i+1),"techniques"+(i+1),"Add shutter speed, camera settings and how motion appears.")}</div>`).join("")}</div><div class="project-notes">${overview}${flight}</div>${closing}</div>`;
};
 const fields=g=>g.project.kind==="nadir"?[["overview","Project overview"],["angle","Camera angle"],["composition","Composition technique"],["lighting","Lighting conditions"],["subject","Subject"]]:[["overview","Project overview"],["techniques1","Photograph 1 — photography techniques / shutter speed"],["techniques2","Photograph 2 — photography techniques / shutter speed"]];
 const allFields=g=>[...fields(g),["aircraft","Aircraft"],["date","Date"],["location","Location"],["duration","Flight duration"],["altitude","Approximate altitude"],["interest","What makes my photograph interesting?"],["reflection","My reflection"]];
 window.JadenProjects={html,fields:allFields,limit:g=>g.project?.kind==="nadir"?5:g.project?.kind==="time"?2:Infinity};
})();
