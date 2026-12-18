import '@astryxdesign/core/astryx.css';
import './theme/fresh2go.css';
import './site';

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
