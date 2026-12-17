/**
 * GSAP "Standard" tier. Progressive enhancement only: every element is visible in the HTML,
 * nothing animates under prefers-reduced-motion, and spec tables are never animated.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: never hide it
    gsap.from(el, { opacity: 0, y: 12, duration: 0.35, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' } });
  });

  gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((grid) => {
    if (grid.closest('table') || grid.getBoundingClientRect().top < innerHeight) return;
    gsap.from(grid.children, { opacity: 0, y: 16, duration: 0.4, ease: 'back.out(1.4)', stagger: 0.06, scrollTrigger: { trigger: grid, start: 'top 88%', toggleActions: 'play none none reverse' } });
  });
});
