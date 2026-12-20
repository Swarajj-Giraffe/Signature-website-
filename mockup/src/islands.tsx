import '@astryxdesign/core/astryx.css';
import './theme/fresh2go.css';
import './site';

/* Astryx islands are prerendered, so they show at once; React loads only when the reader comes near. */
function island(name: string, load: () => Promise<{mount: (el: HTMLElement) => void}>) {
  const el = document.querySelector<HTMLElement>(`[data-island="${name}"]`);
  if (!el || name === 'sample-form') return;
  let started = false;
  const start = () => { if (started) return; started = true; io.disconnect(); load().then(({mount}) => mount(el)); };
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) start(); }, {rootMargin: '100% 0px'});
  io.observe(el);
  for (const t of ['pointerover', 'focusin', 'touchstart']) el.addEventListener(t, start, {once: true, passive: true});
}
island('capabilities', () => import('./caps-island'));

/* The sample form is prerendered, so it shows at once; React and Astryx load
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
