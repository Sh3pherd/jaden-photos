// Shared behaviour for every page: scroll reveals, image curtains, custom cursor.

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fade sections in as they scroll into view.
const revealObserver = new IntersectionObserver((entries, obs) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      obs.unobserve(e.target);
    }
  }
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Lift a .curtain once its image has loaded (and not before `delay` ms).
export function revealWhenLoaded(curtain, delay = 0) {
  const img = curtain.querySelector('img');
  const start = performance.now();
  const lift = () => {
    const wait = Math.max(0, delay - (performance.now() - start));
    setTimeout(() => curtain.classList.add('revealed'), wait);
  };
  if (!img || img.complete) lift();
  else {
    img.addEventListener('load', lift, { once: true });
    img.addEventListener('error', lift, { once: true });
  }
}

// Gallery/work images: no stagger, just reveal on load.
document.querySelectorAll('.curtain[data-reveal="load"]').forEach(c => revealWhenLoaded(c));

// Custom cursor: only for a real mouse, and not when motion is reduced.
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
  const dot = Object.assign(document.createElement('div'), { className: 'cursor-dot' });
  const ring = Object.assign(document.createElement('div'), { className: 'cursor-ring' });
  dot.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(dot, ring);
  document.documentElement.classList.add('has-cursor');

  let mx = -100, my = -100, rx = mx, ry = my, running = false;
  const follow = () => {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    // Stop the loop once the ring has caught up; mousemove restarts it.
    running = Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1;
    if (running) requestAnimationFrame(follow);
  };
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    if (!running) { running = true; requestAnimationFrame(follow); }
  }, { passive: true });
}
