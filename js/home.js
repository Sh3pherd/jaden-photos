// Home page: staggered hero reveal + parallax on the hero columns.
import { reducedMotion, revealWhenLoaded } from './site.js';

document.querySelectorAll('.reel-img').forEach((el, i) => revealWhenLoaded(el, 300 + i * 180));

if (!reducedMotion) {
  const hero = document.getElementById('hero');
  const cols = [...document.querySelectorAll('.reel-col[data-speed]')];
  let heroVisible = true, queued = false;

  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

  const update = () => {
    queued = false;
    const y = scrollY;
    for (const col of cols) col.style.transform = `translate3d(0, ${y * col.dataset.speed}px, 0)`;
  };
  addEventListener('scroll', () => {
    if (heroVisible && !queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
}
