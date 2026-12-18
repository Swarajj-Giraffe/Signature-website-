import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

/* GSAP motion for the page's components: each plays once, explains something, and rests under reduced motion.
   One ease and three durations across the page. */
gsap.registerPlugin(ScrollTrigger);
const EASE = 'power3.out';
const D = {short: 0.5, mid: 0.9, long: 1.6};

const fmt = (n: number, target: number) => (target >= 10000 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n)));

const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  /* hero: the line's photographs open from the bottom edge, the stat card follows */
  const heroBits = gsap.utils.toArray<HTMLElement>('.hero [data-gs="reveal"]');
  gsap.from(heroBits, {clipPath: 'inset(100% 0 0 0 round 16px)', duration: D.mid, ease: EASE, stagger: 0.12, delay: 0.15, clearProps: 'clipPath'});
  gsap.from('.hero .lm-main img', {scale: 1.08, duration: D.long, ease: EASE, delay: 0.15, clearProps: 'transform'});

  /* figures count up to their value the first time they are seen */
  for (const el of gsap.utils.toArray<HTMLElement>('[data-gs-count]')) {
    const target = Number(el.dataset.gsCount);
    const from = Number(el.dataset.gsFrom ?? 0);
    const o = {v: from};
    el.textContent = fmt(from, target);
    gsap.to(o, {v: target, duration: D.long, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(o.v, target); },
      scrollTrigger: {trigger: el, start: 'top 90%', once: true}});
  }

  /* the 3D render rises into its frame */
  gsap.from('.render-frame', {y: 24, opacity: 0, duration: D.mid, ease: EASE, scrollTrigger: {trigger: '.render-frame', start: 'top 85%', once: true}});

  /* spec items: the words settle, then each line figure draws its strokes */
  const items = gsap.utils.toArray<HTMLElement>('[data-gs="spec"]');
  if (items.length) {
    const tl = gsap.timeline({scrollTrigger: {trigger: items[0], start: 'top 85%', once: true}});
    tl.from(items, {y: 12, opacity: 0, duration: D.short, ease: EASE, stagger: 0.1});
    items.forEach((item, i) => {
      const strokes = Array.from(item.querySelectorAll<SVGGeometryElement>('svg path, svg line, svg polyline, svg circle, svg rect, svg ellipse'))
        .filter((s) => typeof s.getTotalLength === 'function');
      for (const s of strokes) { const len = s.getTotalLength() || 1; gsap.set(s, {strokeDasharray: len, strokeDashoffset: len}); }
      tl.to(strokes, {strokeDashoffset: 0, duration: D.long, ease: 'power2.inOut', stagger: 0.01,
        onComplete: () => { gsap.set(strokes, {clearProps: 'strokeDasharray,strokeDashoffset'}); }}, 0.15 + i * 0.12);
    });
  }
});
