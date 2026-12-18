import '@astryxdesign/core/astryx.css';
import './theme/fresh2go.css';
import {padlock, cabinet, sieve} from '@lucasmarkes/hairline';

/* The sample form is prerendered, so it shows at once; React and Astryx (most of the page's script) load
   only when the reader comes within a screen and a half of it, or reaches into it first. */
const formEl = document.querySelector<HTMLElement>('[data-island="sample-form"]');
if (formEl) {
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    io.disconnect();
    import('./form-island').then(({mount}) => mount(formEl));
  };
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) start(); }, {rootMargin: '150% 0px'});
  io.observe(formEl);
  for (const t of ['pointerover', 'focusin', 'touchstart']) formEl.addEventListener(t, start, {once: true, passive: true});
}

/* hairline line figures, drawn on the page's own ground */
const figures = {padlock, cabinet, sieve} as const;
type Name = keyof typeof figures;
for (const el of document.querySelectorAll<HTMLElement>('[data-hairline-mount]')) {
  const name = el.dataset.hairlineMount as Name;
  const make = figures[name];
  if (!make) continue;
  const opts = {theme: 'light' as const, intensity: 0.6, label: el.closest('figure')?.dataset.label};
  // the mount is the labelled role="img"; its drawing is a presentational child of it, so it need not be aria-hidden too
  const show = () => el.querySelector('svg')?.removeAttribute('aria-hidden');
  let fig = make(el, opts);
  show();
  const pause = el.closest('figure')?.querySelector<HTMLButtonElement>('.loop-pause');
  if (!pause) continue;
  let still: Element | null = null;
  pause.addEventListener('click', () => {
    const paused = pause.getAttribute('aria-pressed') === 'true';
    if (!paused) {
      // keep the drawing as it stands, stop the clock
      still = el.querySelector('svg')?.cloneNode(true) as Element | null;
      fig.destroy();
      if (still) el.append(still);
      pause.setAttribute('aria-pressed', 'true');
      pause.setAttribute('aria-label', 'Play the line');
    } else {
      still?.remove();
      fig = make(el, opts);
      show();
      pause.setAttribute('aria-pressed', 'false');
      pause.setAttribute('aria-label', 'Pause the line');
    }
  });
}

/* GSAP: the hero's line photographs, counting figures, the render and the line figures drawing in */
import('./gsap-motion');

/* the product render draws its still as an <img> with no alt: give it the frame's own description */
for (const frame of document.querySelectorAll<HTMLElement>('[data-product][aria-label]')) {
  const label = frame.getAttribute('aria-label')!;
  const fix = () => frame.querySelectorAll('img:not([alt]), img[alt=""]').forEach((i) => i.setAttribute('alt', label));
  fix();
  new MutationObserver(fix).observe(frame, {childList: true, subtree: true});
}
