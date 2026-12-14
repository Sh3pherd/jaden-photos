// Gallery page: endless auto-scrolling carousel.
import { reducedMotion, revealWhenLoaded } from './site.js';

const track = document.getElementById('carouselTrack');
const slides = [...track.children];
slides.forEach((s, i) => revealWhenLoaded(s, 200 + i * 100));

if (!reducedMotion) {
  // Duplicate the slides once so the loop is seamless.
  for (const s of slides) {
    const clone = s.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelector('img').alt = '';
    track.append(clone);
    revealWhenLoaded(clone);
  }

  const SPEED = 0.03; // px per ms (≈ 30px/s, same on 60Hz and 120Hz screens)
  let loopWidth = 0, pos = 0, last = 0, hovered = false, onScreen = true, raf = 0;

  // Width of one full set of slides (start of first slide → start of its clone).
  const measure = () => { loopWidth = track.children[slides.length].offsetLeft - slides[0].offsetLeft; };
  new ResizeObserver(measure).observe(track);

  const tick = now => {
    const dt = last ? Math.min(now - last, 64) : 0;
    last = now;
    if (!hovered && loopWidth) {
      pos = (pos + dt * SPEED) % loopWidth;
      track.style.transform = `translate3d(${-pos}px, 0, 0)`;
    }
    raf = requestAnimationFrame(tick);
  };
  const start = () => { if (!raf && onScreen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  // Only animate while the carousel is on screen and the tab is visible.
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? start() : stop(); })
    .observe(track);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  track.addEventListener('mouseenter', () => { hovered = true; });
  track.addEventListener('mouseleave', () => { hovered = false; });
  start();
}
