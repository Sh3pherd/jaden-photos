(() => {
  const containers = document.querySelectorAll('[data-upload-gallery]');
  if (!containers.length) return;
  const humanName = name => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase());
  fetch('./gallery-uploads.json').then(r => { if (!r.ok) throw Error('Gallery manifest unavailable'); return r.json(); }).then(files => {
    for (const section of containers) {
      const grid = section.querySelector('.photo-grid, .service-portfolio');
      const photos = files.filter(f => f.gallery === section.dataset.uploadGallery);
      for (const photo of photos) {
        const title = humanName(photo.name);
        const link = document.createElement('a'); link.className = 'photo-card'; link.href = photo.path; link.target = '_blank'; link.rel = 'noopener';
        const img = document.createElement('img'); img.className = 'photo-card-img'; img.src = photo.path; img.alt = title; img.loading = 'lazy'; img.decoding = 'async';
        const caption = document.createElement('div'); caption.className = 'photo-card-overlay';
        const heading = document.createElement('div'); heading.className = 'photo-card-title'; heading.textContent = title;
        caption.append(heading); link.append(img, caption); grid.append(link);
      }
      if (photos.length) section.querySelector('.gallery-empty')?.remove();
    }
  }).catch(err => console.warn(err.message));
})();
