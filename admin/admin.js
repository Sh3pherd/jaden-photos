(() => {
'use strict';
const REPO='Sh3pherd/jaden-photos', OWNER_ID=9621646, BRANCH='main';
const API='https://api.github.com', PREFIX='/repos/'+REPO;
const $=id=>document.getElementById(id);
const nodes={login:$('login'),dashboard:$('dashboard'),status:$('status'),workspace:$('workspace')};
const pages=['index.html','works.html','photography.html','videography.html','photogrammetry.html','flight-operations.html','contact.html'];
const names={'index.html':'Homepage','works.html':'Gallery introduction','photography.html':'Photography','videography.html':'Videography','photogrammetry.html':'Photogrammetry','flight-operations.html':'Flight operations','contact.html':'Contact & pricing'};
const imageExt=/\.(jpe?g|png|webp|gif|avif)$/i;
const maxFile=8*1024*1024, maxTotal=40*1024*1024;
let token='',base=null,catalog=null,docs=new Map(),originalPaths=new Set(),pending=new Map(),dirtyPages=new Set(),catalogDirty=false,activeTab='galleries',selected='',textPage='index.html',busy=false,session=0;
function elem(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}
function button(txt,fn,cls='neutral'){const b=elem('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;}
function status(msg='',kind=''){nodes.status.textContent=msg;nodes.status.className=kind;}
function groups(){return [...catalog.galleries,...catalog.services];}
function photoLimit(g){return g.slug==='about-me-portrait'?1:JadenProjects.limit(g);}
function group(slug){return groups().find(g=>g.slug===slug);}
function dirty(){return catalogDirty||dirtyPages.size||pending.size;}
function pathURL(path){return '../'+path.split('/').map(encodeURIComponent).join('/');}
function thumbnail(path){return pending.get(path)?.url||pathURL(path);}
function titleFor(path){return path.split('/').pop().replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').replace(/^./,c=>c.toUpperCase());}
function safeImagePath(path){return typeof path==='string'&&imageExt.test(path)&&!/[\\:#?\x00-\x1f]/.test(path)&&path.split('/').every(x=>x&&x!=='.'&&x!=='..');}
function b64bytes(buffer){const data=new Uint8Array(buffer);let binary='';for(let i=0;i<data.length;i+=0x8000)binary+=String.fromCharCode(...data.subarray(i,i+0x8000));return btoa(binary);}
function decodeText(b64){const raw=atob(b64.replace(/\s/g,''));return new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));}
function pathParam(path){return path.split('/').map(encodeURIComponent).join('/');}
async function api(path,method='GET',body){
 if(!token)throw Error('Sign in first.');
 if(!path.startsWith('/'))throw Error('Invalid GitHub request.');
 const res=await fetch(API+path,{method,headers:{'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error',credentials:'omit'});
 if(!res.ok){if(res.status===401)throw Error('Invalid or expired GitHub key. Sign in again.');if(res.status===403)throw Error('GitHub denied this action. Check repository access and Contents: Read and write.');if(res.status===409||res.status===422)throw Error('GitHub rejected the change. The branch may have changed or be protected.');throw Error('GitHub request failed ('+res.status+').');}
 return res.json();
}
async function read(path,sha){const f=await api(PREFIX+'/contents/'+pathParam(path)+'?ref='+encodeURIComponent(sha));if(f.encoding!=='base64'||typeof f.content!=='string')throw Error('Unable to read '+path);return decodeText(f.content);}
async function getHead(){const ref=await api(PREFIX+'/git/ref/heads/'+BRANCH);return ref.object.sha;}
function markCatalog(){catalogDirty=true;updateReview();}
function markPage(p){dirtyPages.add(p);updateReview();}
function updateReview(){$('review').disabled=busy||!dirty();$('review').textContent=dirty()?'Review & publish':'No unpublished changes';}
function releasePending(){for(const p of pending.values())URL.revokeObjectURL(p.url);pending.clear();}
function reset(){
 session++;token='';base=null;catalog=null;docs.clear();originalPaths.clear();releasePending();dirtyPages.clear();catalogDirty=false;selected='';busy=false;$('key').value='';nodes.workspace.replaceChildren();nodes.dashboard.hidden=true;nodes.login.hidden=false;$('login-button').disabled=false;updateReview();
}
function report(e){status(e instanceof Error?e.message:'Operation failed.','error');}
function mergeFolderUploads(){
 const used=new Set(groups().flatMap(g=>g.photos.map(p=>p.path))), hidden=new Set(catalog.hidden||[]);
 for(const path of [...originalPaths].sort()){
  const parts=path.split('/');if(parts[0]!=='galleries'||parts.length<3||!safeImagePath(path)||used.has(path)||hidden.has(path))continue;
  const g=group(parts[1]);if(g&&g.photos.length<photoLimit(g)){g.photos.push({path,title:titleFor(path),meta:''});used.add(path);}
 }
}
$('login-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;const local=$('key').value.trim();$('key').value='';
 if(!local.startsWith('github_pat_')){status('Use a fine-grained GitHub personal access token (github_pat_…).','error');return;}
 busy=true;$('login-button').disabled=true;token=local;const attempt=++session;status('Checking GitHub identity and loading the site…');
 try{
  const user=await api('/user');if(user.id!==OWNER_ID||String(user.login).toLowerCase()!=='sh3pherd')throw Error('This dashboard is available only to the authorized Sh3pherd GitHub account.');
  const repo=await api(PREFIX);if(!repo.permissions?.push)throw Error('Your GitHub account does not have write access to this repository.');
  const sha=await getHead();const commit=await api(PREFIX+'/git/commits/'+sha);base={sha,tree:commit.tree.sha};
  const [tree,raw,...html]=await Promise.all([api(PREFIX+'/git/trees/'+base.tree+'?recursive=1'),read('gallery-catalog.json',sha),...pages.map(p=>read(p,sha))]);
  if(attempt!==session)return;
  if(tree.truncated)throw Error('The repository inventory is too large to edit safely.');
  originalPaths=new Set(tree.tree.filter(f=>f.type==='blob').map(f=>f.path));
  catalog=JSON.parse(raw);if(catalog.version!==1||!Array.isArray(catalog.galleries)||!Array.isArray(catalog.services)||!Array.isArray(catalog.hidden))throw Error('Gallery catalog format is invalid.');
  docs=new Map(pages.map((p,i)=>[p,new DOMParser().parseFromString(html[i],'text/html')]));
  mergeFolderUploads();selected=catalog.galleries[0]?.slug||catalog.services[0]?.slug;activeTab='galleries';textPage='index.html';
  nodes.login.hidden=true;nodes.dashboard.hidden=false;$('who').textContent='Signed in as '+user.login;busy=false;render();status('Signed in. Changes remain private until you publish.','ok');
 }catch(err){reset();report(err);}
 finally{busy=false;$('login-button').disabled=false;updateReview();}
});
$('logout').addEventListener('click',()=>{if(busy)return;if(dirty()&&!confirm('Discard unpublished edits and sign out?'))return;reset();status('Signed out. Your access key has been cleared.','ok');});
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue='';}});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{activeTab=b.dataset.tab;render();}));
function field(label,value,update,options={}){
 const box=elem('div');const id='editor-'+(++field.counter);const lab=elem('label','',label);lab.htmlFor=id;
 let input;
 if(options.choices){input=elem('select');for(const opt of options.choices){const n=elem('option','',opt.label);n.value=opt.value;input.append(n);}input.value=value;}
 else{input=elem(options.long?'textarea':'input');if(!options.long)input.type='text';input.value=value||'';if(options.long)input.rows=3;}
 input.id=id;input.addEventListener(options.choices?'change':'input',()=>update(input.value));box.append(lab,input);return box;
}
field.counter=0;
function render(){
 if(!catalog)return;field.counter=0;
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===activeTab)));
 if(activeTab==='galleries')renderGalleries();else if(activeTab==='text')renderText();else renderFeatured();updateReview();
}
function listChoose(g){selected=g.slug;render();}
function groupButton(g){return button(g.name,()=>listChoose(g),selected===g.slug?'selected':'neutral');}
function renderGalleries(){
 const layout=elem('div','layout'),side=elem('aside','panel sidebar');side.append(elem('h2','','Gallery collections'));
 for(const g of catalog.galleries)side.append(groupButton(g));
 side.append(elem('h2','','Service portfolios'));for(const g of catalog.services)side.append(groupButton(g));
 const newName=elem('input');newName.placeholder='New collection name';newName.setAttribute('aria-label','New collection name');
 side.append(newName,button('Add gallery',()=>{
  const name=newName.value.trim();if(!name){status('Enter a gallery name.','error');return;}
  let slug=name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'collection';
  let baseSlug=slug,i=2;while(group(slug)||['gallery','intro','hero','reel-wrap','nl'].includes(slug))slug=baseSlug+'-'+i++;
  catalog.galleries.push({slug,name,subtitle:'',description:'',photos:[]});selected=slug;markCatalog();render();
 }));
 const g=group(selected)||groups()[0];const content=elem('div','panel');if(!g){content.append(elem('p','','Create a collection to get started.'));layout.append(side,content);nodes.workspace.replaceChildren(layout);return;}
 selected=g.slug;content.append(elem('h2','',g.name),elem('p','hint','Changes are staged until you publish. Removing a photo hides it from the gallery without deleting the source file.'));
 if(g.slug==='about-me-portrait')content.append(elem('p','hint','The first photo is displayed on the Contact page. Remove it before uploading a replacement. The old file stays in GitHub.'));
 if(catalog.galleries.includes(g)){
  content.append(field('Gallery name',g.name,v=>{g.name=v;markCatalog();}),field('Category / subtitle',g.subtitle,v=>{g.subtitle=v;markCatalog();}),field('Description',g.description,v=>{g.description=v;markCatalog();},{long:true}));
  const ops=elem('div','actions');const i=catalog.galleries.indexOf(g);
  const up=button('Gallery ↑',()=>{[catalog.galleries[i-1],catalog.galleries[i]]=[g,catalog.galleries[i-1]];markCatalog();render();});up.disabled=i===0;
  const down=button('Gallery ↓',()=>{[catalog.galleries[i+1],catalog.galleries[i]]=[g,catalog.galleries[i+1]];markCatalog();render();});down.disabled=i===catalog.galleries.length-1;
  ops.append(up,down,button('Remove gallery',()=>{if(!confirm('Hide this collection and its photos? Original photo files will remain in GitHub.'))return;for(const p of [...g.photos])removePhoto(g,p,false);catalog.galleries.splice(i,1);selected=groups()[0]?.slug;markCatalog();render();},'danger'));content.append(ops);
 }
 if(g.project){
  const project=elem('div','edit-block');project.append(elem('h3','','Project write-up'),elem('p','hint',g.project.kind==='nadir'?'Upload five photographs; the first is featured. Reorder them as needed.':'Upload two photographs of the same subject at different shutter speeds.'));
  for(const [key,label] of JadenProjects.fields(g))project.append(field(label,g.project[key],v=>{g.project[key]=v;markCatalog();},{long:!['aircraft','date','location','duration','altitude','angle','composition','lighting','subject'].includes(key)}));
  content.append(project);
 }
 const upload=elem('div','upload'),label=elem('label','','Add photos to '+g.name);label.htmlFor='photo-upload';
 const picker=elem('input');picker.id='photo-upload';picker.type='file';picker.multiple=true;picker.disabled=g.photos.length>=photoLimit(g);picker.accept='image/jpeg,image/png,image/webp,image/gif,image/avif';picker.addEventListener('change',()=>{addPhotos(g,[...picker.files]);picker.value='';});
 upload.append(label,picker,elem('p','hint','JPEG, PNG and WebP are resized (max 2000 px) and stripped of source metadata. JPEGs receive copyright information. GIF/AVIF are kept as supplied; use a prepared JPEG for privacy. Up to 8 MB each; keep originals separately.'));content.append(upload);
 if(!g.photos.length)content.append(elem('p','empty','No photos in this collection yet.'));
 const grid=elem('div','grid');
 g.photos.forEach((photo,i)=>{
  const card=elem('article','photo'),img=elem('img');img.src=thumbnail(photo.path);img.alt=photo.meta||photo.title||titleFor(photo.path);img.loading='lazy';
  const inner=elem('div','photo-body');inner.append(elem('p','file',photo.path),field('Caption / alt text',photo.title,v=>{photo.title=v;img.alt=v;markCatalog();}),field('Description',photo.meta,v=>{photo.meta=v;markCatalog();},{long:true}));
  const move=field('Move to gallery',g.slug,v=>{if(v===g.slug)return;const target=group(v);if(!target)return;if(target.photos.length>=photoLimit(target)){status('That project already has its required number of photos.','error');render();return;}g.photos.splice(i,1);target.photos.push(photo);markCatalog();render();},{choices:groups().map(x=>({value:x.slug,label:x.name}))});inner.append(move);
  const row=elem('div','actions');
  const up=button('↑',()=>{[g.photos[i-1],g.photos[i]]=[photo,g.photos[i-1]];markCatalog();render();});up.disabled=i===0;up.setAttribute('aria-label','Move photo earlier');
  const down=button('↓',()=>{[g.photos[i+1],g.photos[i]]=[photo,g.photos[i+1]];markCatalog();render();});down.disabled=i===g.photos.length-1;down.setAttribute('aria-label','Move photo later');
  row.append(up,down,button('Remove',()=>{if(confirm('Remove this photo from the gallery? The original file is not deleted.'))removePhoto(g,photo);},'danger'));inner.append(row);card.append(img,inner);grid.append(card);
 });content.append(grid);
 const restorable=catalog.hidden.filter(p=>originalPaths.has(p)&&safeImagePath(p));
 if(restorable.length){const select=elem('select');select.setAttribute('aria-label','Hidden photo to restore');for(const p of restorable){const opt=elem('option','',p);opt.value=p;select.append(opt);}const wrap=elem('div','edit-block');wrap.append(elem('h3','','Restore a hidden photo'),select,button('Restore to this gallery',()=>{if(g.photos.length>=photoLimit(g)){status('This project already has its required number of photos.','error');return;}const path=select.value;catalog.hidden=catalog.hidden.filter(p=>p!==path);g.photos.push({path,title:titleFor(path),meta:''});markCatalog();render();}));content.append(wrap);}
 layout.append(side,content);nodes.workspace.replaceChildren(layout);
}
function removePhoto(g,photo,rerender=true){
 g.photos=g.photos.filter(p=>p!==photo);
 if(pending.has(photo.path)){
  // A pending photo may already be selected on the homepage. Keep it staged if used there.
  const featured=[...docs.get('index.html').querySelectorAll('.work-thumb')].some(img=>img.getAttribute('src')===photo.path);
  if(!featured){URL.revokeObjectURL(pending.get(photo.path).url);pending.delete(photo.path);}else catalog.hidden.push(photo.path);
 }else if(!groups().some(x=>x.photos.some(p=>p.path===photo.path))&&!catalog.hidden.includes(photo.path))catalog.hidden.push(photo.path);
 markCatalog();if(rerender)render();
}
// Make web-sized JPEG/PNG/WebP copies in the browser; no original files are modified.
async function prepareUpload(file){
 if(!/\.(jpe?g|png|webp)$/i.test(file.name))return file; // Keep GIF/AVIF fidelity; export a JPEG first for metadata stripping.
 const type=/\.jpe?g$/i.test(file.name)?'image/jpeg':/\.png$/i.test(file.name)?'image/png':'image/webp';
 const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
 try{
  const scale=Math.min(1,2000/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext('2d',{alpha:type!=='image/jpeg'});if(!ctx)throw Error('Image processing unavailable');
  if(type==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)}
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  let blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not export image')),type,.84));
  if(blob.type!==type)throw Error('Browser cannot export '+type);
  if(type==='image/jpeg'){
   // Minimal EXIF TIFF directory with only Artist and Copyright (no GPS).
   const values=['Jaden Gorrilla\0','Copyright Jaden Gorrilla. All rights reserved.\0'].map(s=>new TextEncoder().encode(s));
   const tiff=new Uint8Array(38+values[0].length+values[1].length),v=new DataView(tiff.buffer);
   tiff.set([73,73]);v.setUint16(2,42,true);v.setUint32(4,8,true);v.setUint16(8,2,true);
   let off=38;[315,33432].forEach((tag,i)=>{const at=10+i*12;v.setUint16(at,tag,true);v.setUint16(at+2,2,true);v.setUint32(at+4,values[i].length,true);v.setUint32(at+8,off,true);tiff.set(values[i],off);off+=values[i].length});
   const bytes=new Uint8Array(await blob.arrayBuffer()),length=2+6+tiff.length;
   blob=new Blob([bytes.slice(0,2),Uint8Array.of(255,225,length>>8,length&255,69,120,105,102,0,0),tiff,bytes.slice(2)],{type});
  }
  return new File([blob],file.name,{type,lastModified:file.lastModified});
 }finally{bitmap.close()}
}
async function addPhotos(g,files){
 if(busy)return;busy=true;updateReview();status('Preparing web-sized photos…');
 const used=new Set([...originalPaths,...pending.keys()]);let total=[...pending.values()].reduce((n,p)=>n+p.file.size,0),added=0,skipped=[];
 try{for(const input of files){
  let file=input;
  if(g.photos.length>=photoLimit(g)){skipped.push(file.name);continue;}
  if(!imageExt.test(file.name)||!file.type.startsWith('image/')||!file.size||file.size>maxFile ){skipped.push(file.name);continue;}
  try{file=await prepareUpload(file)}catch(_){skipped.push(file.name);continue;}
  if(file.size>maxFile||total+file.size>maxTotal){skipped.push(file.name);continue;}
  let name=file.name.replace(/[\\/:#?\x00-\x1f]/g,'-').replace(/^\.+/,'');if(!name||!imageExt.test(name)){skipped.push(file.name);continue;}
  const ext=name.slice(name.lastIndexOf('.')),stem=name.slice(0,-ext.length);let path='galleries/'+g.slug+'/'+name,i=2;
  while(used.has(path))path='galleries/'+g.slug+'/'+stem+'-'+i+++ext;
  used.add(path);pending.set(path,{file,url:URL.createObjectURL(file)});g.photos.push({path,title:titleFor(path),meta:''});total+=file.size;added++;
 }
 if(added){markCatalog();}
 }finally{busy=false;render();updateReview();}
 status((added?added+' photo(s) staged. ':'')+(skipped.length?'Skipped unsupported/oversized files: '+skipped.join(', '):''),skipped.length?'error':'ok');
}
function serialize(doc){return '<!DOCTYPE html>\n'+doc.documentElement.outerHTML+'\n';}
function bindText(container,page,selector,label,long=false){
 const doc=docs.get(page),matches=[...doc.querySelectorAll(selector)];
 matches.forEach((node,i)=>container.append(field(label+(matches.length>1?' '+(i+1):''),node.textContent,v=>{node.textContent=v;markPage(page);},{long})));
}
function bindHeading(container,page,selector,label){
 const node=docs.get(page).querySelector(selector);if(!node)return;
 const em=node.querySelector('em');
 if(em){const before=[...node.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();container.append(field(label+' — first part',before,v=>{for(const n of [...node.childNodes])if(n.nodeType===3)n.remove();node.prepend(node.ownerDocument.createTextNode(v+' '));markPage(page);}),field(label+' — emphasized part',em.textContent,v=>{em.textContent=v;markPage(page);}));}
 else container.append(field(label,node.textContent,v=>{node.textContent=v;markPage(page);}));
}
function renderText(){
 const box=elem('div','panel');box.append(elem('h2','','Page text & pricing'));
 box.append(field('Page',textPage,v=>{textPage=v;render();},{choices:pages.map(p=>({value:p,label:names[p]}))}));
 const p=textPage;
 if(p==='index.html'){
  bindText(box,p,'.hero-bg .eyebrow','Homepage eyebrow');bindHeading(box,p,'.hero-title','Hero headline');bindText(box,p,'.hero-sub','Homepage introduction',true);bindHeading(box,p,'.about-text h2','About heading');bindText(box,p,'.about-text p','Biography',true);
  bindText(box,p,'#services .service-name','Service name');bindText(box,p,'#services .service-desc','Service description',true);bindHeading(box,p,'#contact .contact-title','Contact heading');bindText(box,p,'#contact .contact-sub','Contact information',true);
 }else if(p==='works.html'){bindHeading(box,p,'.intro-title','Gallery headline');bindText(box,p,'.intro-text','Gallery introduction',true);}
 else if(p==='contact.html'){
  bindHeading(box,p,'.hero-title','Contact headline');bindText(box,p,'.hero-sub','Contact introduction',true);bindText(box,p,'#about-me h2','About me heading');bindText(box,p,'#about-me .about-me-copy','About me paragraph',true);
  for(const [i,card] of [...docs.get(p).querySelectorAll('#pricing .service-card')].entries()){
   const sub=elem('div','edit-block');sub.append(elem('h3','','Pricing card '+(i+1)));
   for(const [sel,label,long] of [['.service-name','Service title',false],['.price-label','Price / quote label',false],['.service-desc','Pricing description',true]]){const node=card.querySelector(sel);if(node)sub.append(field(label,node.textContent,v=>{node.textContent=v;markPage(p);},{long}));}box.append(sub);
  }
  bindText(box,p,'#booking .service-name','Booking step');bindText(box,p,'#booking .service-desc','Booking details',true);bindHeading(box,p,'#contact .contact-title','Form heading');
 }else{
  bindText(box,p,'.eyebrow','Page eyebrow');bindHeading(box,p,'#hero h1','Headline');bindText(box,p,'#hero .sub','Introduction',true);bindHeading(box,p,'.intro h2','Main heading');bindText(box,p,'.intro p','Main description',true);bindText(box,p,'.card h3','Service name');bindText(box,p,'.card p','Service description',true);
 }
 nodes.workspace.replaceChildren(box);
}
function renderFeatured(){
 const d=docs.get('index.html'),box=elem('div','panel');box.append(elem('h2','','Homepage featured photos'),elem('p','hint','Choose a photograph, edit its caption, and choose a gallery destination. The preview updates as you edit.'));
 const all=[...new Set([...originalPaths,...pending.keys()])].filter(safeImagePath).sort();
 for(const [i,card] of [...d.querySelectorAll('.works-grid .work-item')].entries()){
  const img=card.querySelector('img'),title=card.querySelector('.work-title'),cat=card.querySelector('.work-cat');
  if(!img||!title||!cat)continue;const row=elem('div','edit-block featured-row'),thumb=elem('img'),f=elem('div');thumb.src=thumbnail(img.getAttribute('src'));thumb.alt=img.alt;
  f.append(elem('h3','','Featured photo '+(i+1)),field('Image',img.getAttribute('src'),v=>{img.setAttribute('src',v);thumb.src=thumbnail(v);markPage('index.html');},{choices:all.map(p=>({value:p,label:p}))}),field('Title / alt text',title.textContent,v=>{title.textContent=v;img.alt=v;thumb.alt=v;markPage('index.html');}),field('Category',cat.textContent,v=>{cat.textContent=v;markPage('index.html');}),field('Gallery link',(card.getAttribute('href')||'').split('#')[1]||'',v=>{card.setAttribute('href','./works.html'+(v?'#'+v:''));markPage('index.html');},{choices:[{value:'',label:'Gallery overview'},...catalog.galleries.map(g=>({value:g.slug,label:g.name}))]}));
  row.append(thumb,f);box.append(row);
 }nodes.workspace.replaceChildren(box);
}
function syncStaticGallery(){
 const d=docs.get('works.html'), main=d.querySelector('#gallery');
 const node=(tag,cls,value)=>{const x=d.createElement(tag);if(cls)x.className=cls;if(value!=null)x.textContent=value;return x;};
 const photoCard=photo=>{
  const a=node('a','photo-card'), img=node('img','photo-card-img'), cap=node('div','photo-card-overlay');
  a.href=photo.path.split('/').map(encodeURIComponent).join('/');a.target='_blank';a.rel='noopener';
  img.setAttribute('src',a.getAttribute('href'));img.alt=photo.title||titleFor(photo.path);img.loading='lazy';img.decoding='async';
  cap.append(node('div','photo-card-title',photo.title||titleFor(photo.path)));if(photo.meta)cap.append(node('div','photo-card-meta',photo.meta));a.append(img,cap);return a;
 };
 const nav=node('div','gallery-index');main.replaceChildren(node('h2','label','Explore the collections'),nav);
 catalog.galleries.forEach((g,i)=>{
  const link=node('a','',g.name);link.href='#'+g.slug;nav.append(link);
  if(i)main.append(node('div','shoot-divider'));
  const sect=node('section','gallery-section');sect.id=g.slug;sect.dataset.uploadGallery=g.slug;
  const label=node('div','shoot-label'),txt=node('div','shoot-label-text');txt.append(node('h3','',g.name),node('p','',g.subtitle));label.append(node('div','shoot-label-num',String(i+1).padStart(2,'0')),txt);
  sect.append(label,node('p','shoot-desc',g.description));if(g.project){sect.classList.add('project-section');const body=node('div');body.innerHTML=JadenProjects.html(g);sect.append(...body.children);main.append(sect);return;}if(!g.photos.length)sect.append(node('p','gallery-empty','Photos coming soon.'));
  const grid=node('div','photo-grid');grid.append(...g.photos.filter(p=>safeImagePath(p.path)).map(photoCard));sect.append(grid);main.append(sect);
 });
 dirtyPages.add('works.html');
 const aerial=catalog.services.find(g=>g.slug==='the-world-from-above'&&g.project);const target=docs.get('photography.html').querySelector('[data-upload-gallery="the-world-from-above"] [data-project-content]');if(aerial&&target){target.innerHTML=JadenProjects.html(aerial);dirtyPages.add('photography.html');}
}
function changedFiles(){
 const result=new Map();
 if(catalogDirty){
  syncStaticGallery();
  result.set('gallery-catalog.json',JSON.stringify(catalog,null,2)+'\n');
  const count=docs.get('index.html').querySelector('.about-stats>div:last-child .stat-val');if(count&&count.textContent!==String(catalog.galleries.length)){count.textContent=String(catalog.galleries.length);dirtyPages.add('index.html');}
  // A removed gallery must not leave dead links in the updated homepage.
  const valid=new Set(catalog.galleries.map(g=>g.slug));for(const a of docs.get('index.html').querySelectorAll('.works-grid a')){const href=a.getAttribute('href')||'';if(href.includes('#')&&!valid.has(href.split('#')[1])){a.setAttribute('href','./works.html');dirtyPages.add('index.html');}}
 }
 for(const p of dirtyPages)result.set(p,serialize(docs.get(p)));
 for(const [p,v] of pending)result.set(p,v.file);
 return result;
}
$('review').addEventListener('click',()=>{
 if(busy||!dirty())return;
 if(groups().some(g=>!g.name.trim())){status('Every gallery needs a name before publishing.','error');return;}
 const changes=changedFiles(),list=$('summary');list.replaceChildren(...[...changes.keys()].map(p=>elem('li','',p)));
 $('publish-dialog').showModal();
});
$('cancel-publish').addEventListener('click',()=>$('publish-dialog').close());
$('publish').addEventListener('click',async()=>{
 if(busy||!dirty())return;busy=true;$('publish').disabled=true;$('cancel-publish').disabled=true;updateReview();const activeSession=session;
 try{
  const changes=changedFiles();status('Checking that no one else has changed the website…');
  if(await getHead()!==base.sha)throw Error('The repository changed since sign-in. Your edits have not been published. Sign out and reload before making changes again.');
  const entries=[];let i=0;
  for(const [path,value] of changes){
   status('Preparing '+(++i)+' of '+changes.size+': '+path);
   const body=typeof value==='string'?{content:value,encoding:'utf-8'}:{content:b64bytes(await value.arrayBuffer()),encoding:'base64'};
   const blob=await api(PREFIX+'/git/blobs','POST',body);entries.push({path,mode:'100644',type:'blob',sha:blob.sha});
  }
  status('Creating one website update…');
  const tree=await api(PREFIX+'/git/trees','POST',{base_tree:base.tree,tree:entries});
  const commit=await api(PREFIX+'/git/commits','POST',{message:'Update Jaden Photos from site admin',tree:tree.sha,parents:[base.sha]});
  if(await getHead()!==base.sha)throw Error('The branch changed before publishing. No branch update was made; reload and try again.');
  await api(PREFIX+'/git/refs/heads/'+BRANCH,'PATCH',{sha:commit.sha,force:false});
  if(activeSession!==session)return;
  base={sha:commit.sha,tree:tree.sha};for(const p of pending.keys())originalPaths.add(p);releasePending();dirtyPages.clear();catalogDirty=false;
  $('publish-dialog').close();render();status('Published to GitHub. GitHub Pages will rebuild the website shortly.','ok');
 }catch(e){$('publish-dialog').close();report(e);}
 finally{busy=false;$('publish').disabled=false;$('cancel-publish').disabled=false;updateReview();}
});
$('publish-dialog').addEventListener('cancel',e=>{if(busy)e.preventDefault();});
})();
