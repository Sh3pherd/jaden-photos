(() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mod = (n, d) => ((n % d) + d) % d;
  document.querySelectorAll('.reel').forEach(reel => {
    const track = reel.querySelector('.reel-track');
    const originals = track ? [...track.children] : [];
    if (!originals.length) return;
    const makeCopy = img => {
      const copy = img.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.alt = '';
      copy.removeAttribute('tabindex');
      copy.removeAttribute('role');
      copy.removeAttribute('aria-label');
      copy.draggable = false;
      copy.dataset.reelCopy = 'true';
      return copy;
    };
    originals.forEach((img,i) => {
      img.draggable = false;img.dataset.reelIndex=String(i);img.tabIndex=0;
      img.setAttribute('role','button');img.setAttribute('aria-label','View photo: '+(img.alt||'Photograph '+(i+1)));
    });
    let cycle = 0, base = 0, after = 0, lastWritten = 0;
    let paused = motion.matches, hovered = false, focused = false, onscreen = true;
    let holdUntil = 0, lastFrame = 0, fraction = 0, arrow = null;
    let pointer = null, dragging = false, suppressClick = false, viewerOpen = false;
    reel.classList.add('reel-loop');
    reel.tabIndex = 0;
    reel.setAttribute('role', 'region');
    const controls = document.createElement('div');
    controls.className = 'reel-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Featured photographs controls');
    const control = (symbol, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = symbol;
      b.setAttribute('aria-label', label);
      b.title = label;
      return b;
    };
    const previous = control('‹', 'Previous photograph');
    const toggle = control('Ⅱ', 'Pause automatic scrolling');
    const next = control('›', 'Next photograph');
    controls.append(previous, toggle, next);
    reel.after(controls);
    function syncToggle() {
      const label = paused ? 'Play automatic scrolling' : 'Pause automatic scrolling';
      toggle.textContent = paused ? '▶' : 'Ⅱ';
      toggle.title = label;
      toggle.setAttribute('aria-label', label);
    }
    syncToggle();
    function write(x) {
      if (!cycle) return;
      reel.scrollLeft = base + mod(x - base, cycle);
      lastWritten = reel.scrollLeft;
    }
    function rebuild() {
      const old = cycle ? mod(reel.scrollLeft - base, cycle) / cycle : 0;
      const w = originals.reduce((total, img) => {
        const style = getComputedStyle(img);
        return total + img.getBoundingClientRect().width + parseFloat(style.marginLeft || 0) + parseFloat(style.marginRight || 0);
      }, 0);
      if (!w || !reel.clientWidth) return;
      const trailing = Math.max(2, Math.ceil(reel.clientWidth / w) + 1);
      if (!track.querySelector('[data-reel-copy]') || trailing !== after) {
        track.querySelectorAll('[data-reel-copy]').forEach(n => n.remove());
        const before = document.createDocumentFragment(), end = document.createDocumentFragment();
        for (let c = 0; c < 2; c++) originals.forEach(img => before.append(makeCopy(img)));
        for (let c = 0; c < trailing; c++) originals.forEach(img => end.append(makeCopy(img)));
        track.prepend(before);
        track.append(end);
        after = trailing;
      }
      const nextGroup = originals[originals.length - 1].nextElementSibling;
      cycle = nextGroup ? nextGroup.offsetLeft - originals[0].offsetLeft : w;
      if (cycle <= 0) cycle = w;
      base = originals[0].offsetLeft - track.firstElementChild.offsetLeft;
      write(base + old * cycle);
      arrow = null;
      fraction = 0;
    }
    rebuild();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(rebuild);
      observer.observe(reel);
      observer.observe(originals[0]);
    } else addEventListener('resize', rebuild, {passive:true});
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => { onscreen = entries[0].isIntersecting; });
      observer.observe(reel);
    }
    const hold = () => { holdUntil = performance.now() + 4000; };
    function step(direction) {
      if (!cycle) return;
      hold();
      const distance = cycle / originals.length * direction;
      if (motion.matches) { write(reel.scrollLeft + distance); arrow = null; return; }
      arrow = {start: performance.now(), from: reel.scrollLeft, distance};
    }
    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    toggle.addEventListener('click', () => {
      paused = !paused;
      holdUntil = 0;
      syncToggle();
    });
    const motionChange = e => { if (e.matches) { paused = true; arrow = null; syncToggle(); } };
    if (motion.addEventListener) motion.addEventListener('change', motionChange);
    else if (motion.addListener) motion.addListener(motionChange);
    reel.addEventListener('mouseenter', () => { hovered = true; });
    reel.addEventListener('mouseleave', () => { hovered = false; });
    reel.addEventListener('focusin', e => { focused = e.target.matches(':focus-visible'); });
    reel.addEventListener('focusout', e => { focused = !!e.relatedTarget && reel.contains(e.relatedTarget) && e.relatedTarget.matches(':focus-visible'); });
    document.addEventListener('photo-viewer:open',()=>{viewerOpen=true;arrow=null;});
    document.addEventListener('photo-viewer:close',()=>{viewerOpen=false;holdUntil=performance.now()+500;});
    reel.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.reel-img[role="button"]')) {e.preventDefault();e.target.click();return;}
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    reel.addEventListener('wheel', e => {
      if (!e.deltaX && !e.shiftKey) return;
      hold();
      arrow = null;
    }, {passive:true});
    reel.addEventListener('scroll', () => {
      if (!cycle || Math.abs(reel.scrollLeft - lastWritten) <= 1) return;
      hold();
      arrow = null;
      const max = reel.scrollWidth - reel.clientWidth;
      if (reel.scrollLeft < cycle / 2 || reel.scrollLeft > max - cycle / 2) write(reel.scrollLeft);
    }, {passive:true});
    // Do not capture a simple click or tap. Only capture actual mouse drags.
    reel.addEventListener('pointerdown', e => {
      hold();arrow=null;suppressClick=false;
      if(e.button!==0||e.isPrimary===false)return;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,left:reel.scrollLeft,type:e.pointerType,moved:false};
    });
    reel.addEventListener('pointermove', e => {
      if(pointer?.id!==e.pointerId)return;
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!pointer.moved&&Math.hypot(dx,dy)<8)return;
      pointer.moved=true;suppressClick=true;hold();
      if(pointer.type==='touch')return; // Native touch scrolling stays intact.
      if(!dragging){dragging=true;reel.classList.add('is-dragging');reel.setPointerCapture(e.pointerId);}
      write(pointer.left-dx);e.preventDefault();
    });
    const release=e=>{
      if(pointer?.id!==e.pointerId)return;
      suppressClick=pointer.moved||e.type==='pointercancel';
      pointer=null;dragging=false;reel.classList.remove('is-dragging');hold();
    };
    reel.addEventListener('pointerup',release);
    reel.addEventListener('pointercancel',release);
    reel.addEventListener('lostpointercapture',release);
    reel.addEventListener('click',e=>{
      if(suppressClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}
      suppressClick=false;
    },true);
    function frame(now) {
      const elapsed = lastFrame ? Math.min(now - lastFrame, 50) : 0;
      lastFrame = now;
      if (viewerOpen) {arrow=null;}
      else if (arrow) {
        const t = Math.min((now - arrow.start) / 320, 1);
        write(arrow.from + arrow.distance * (1 - Math.pow(1 - t, 3)));
        if (t === 1) arrow = null;
      } else if (cycle && !paused && !hovered && !focused && !dragging && !pointer && onscreen && !document.hidden && now >= holdUntil) {
        fraction += elapsed * 0.035;
        const pixels = Math.floor(fraction);
        fraction -= pixels;
        if (pixels) write(reel.scrollLeft + pixels);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
})();
