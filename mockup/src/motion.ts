/* GSAP components for the About and Contact pages. Everything is visible without scripts;
   GSAP only animates it in, and under reduced motion nothing moves. */
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export function initMotion() {
  /* headline words rise into place once, on load */
  for (const h of $$('[data-split]')) {
    const text = h.textContent || '';
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(' ').map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
    if (!reduce) gsap.from($$('.w > span', h), {yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.06, delay: 0.1});
  }

  /* groups whose children arrive together the first time they are seen */
  if (!reduce) {
    const play = (g: Element) => gsap.fromTo(g.children, {y: 36, opacity: 0}, {y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.09, clearProps: 'transform,opacity'});
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }), {rootMargin: '0px 0px -12% 0px'});
    for (const g of $$('[data-reveal]')) {
      // groups already on screen play at once; the rest wait, hidden only once scripts are running
      if (g.getBoundingClientRect().top < innerHeight * 0.9) play(g);
      else { gsap.set(g.children, {opacity: 0, y: 36}); io.observe(g); }
    }
  }

  /* the story timeline: the line draws with the scroll, each step lights as it is reached */
  for (const tl of $$('[data-timeline]')) {
    const bar = tl.querySelector<HTMLElement>('.tl__fill');
    const steps = $$('.tl__step', tl);
    if (reduce) { steps.forEach((s) => s.classList.add('on')); if (bar) bar.style.transform = 'scaleY(1)'; continue; }
    if (bar) gsap.fromTo(bar, {scaleY: 0}, {scaleY: 1, ease: 'none', scrollTrigger: {trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.4}});
    steps.forEach((s) => ScrollTrigger.create({trigger: s, start: 'top 62%', onEnter: () => s.classList.add('on'), onLeaveBack: () => s.classList.remove('on')}));
  }

  /* photographs drift a little slower than the page */
  if (!reduce) for (const img of $$('[data-parallax] img')) {
    gsap.fromTo(img, {yPercent: -6}, {yPercent: 6, ease: 'none', scrollTrigger: {trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true}});
  }

  /* buttons lean toward the pointer, then settle */
  if (!reduce && matchMedia('(hover: hover)').matches) for (const b of $$('[data-magnetic]')) {
    // made on the first move, so it never cuts short the reveal that brought the button in
    let x: ((v: number) => void) | null = null, y: ((v: number) => void) | null = null;
    b.addEventListener('pointermove', (e) => {
      if (!x) { x = gsap.quickTo(b, 'x', {duration: 0.4, ease: 'power3.out'}); y = gsap.quickTo(b, 'y', {duration: 0.4, ease: 'power3.out'}); }
      const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y!((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => { x?.(0); y?.(0); });
  }

  /* route cards: the arrow and the photo answer the pointer */
  for (const c of $$('.route')) {
    const ph = c.querySelector('img');
    if (reduce || !ph) continue;
    c.addEventListener('pointerenter', () => gsap.to(ph, {scale: 1.06, duration: 0.8, ease: 'power3.out'}));
    c.addEventListener('pointerleave', () => gsap.to(ph, {scale: 1, duration: 0.8, ease: 'power3.out'}));
  }

  /* copy buttons: copy the address or number and say so */
  for (const b of $$<HTMLButtonElement>('[data-copy]')) {
    const label = b.querySelector('span');
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy!); } catch { return; }
      if (label) { const was = label.textContent; label.textContent = 'Copied'; setTimeout(() => (label.textContent = was), 1800); }
      if (!reduce) gsap.fromTo(b, {scale: 0.92}, {scale: 1, duration: 0.5, ease: 'back.out(3)'});
    });
  }
}
