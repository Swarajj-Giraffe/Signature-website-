/* Page behaviour shared by the home page and the product pages. Everything rests under reduced motion. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s) as NodeListOf<T>);

/* header: solid once the page leaves the hero; the phone menu */
const top = document.querySelector<HTMLElement>('.top');
if (top) {
  const onScroll = () => top.classList.toggle('solid', scrollY > 40);
  onScroll(); addEventListener('scroll', onScroll, {passive: true});
  const btn = top.querySelector<HTMLButtonElement>('.menu-btn');
  btn?.addEventListener('click', () => {
    const open = top.classList.toggle('open');
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('.links a', top).forEach((a) => a.addEventListener('click', () => { top.classList.remove('open'); document.body.classList.remove('menu-open'); btn?.setAttribute('aria-expanded', 'false'); btn?.setAttribute('aria-label', 'Open menu'); }));
}

/* phone action bar: steps aside while the hero's own buttons, the sample form or the footer are on screen */
{
  const seen = new Set<Element>();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
    document.body.classList.toggle('bar-off', seen.size > 0);
  }, {threshold: 0.12});
  $$('.hero, .p-hero, #sample, .close, .foot').forEach((w) => io.observe(w));
}

/* the 3D bread stage: loads three.js when the stage comes near, drag to turn, chips swap the bread or its size */
function hasGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
for (const stage of $$('[data-bread]')) {
  const gl = stage.querySelector<HTMLElement>('.stage__gl')!;
  if (!hasGL()) { stage.classList.add('no-gl'); continue; }
  const io = new IntersectionObserver(async (es) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    const {mountBread} = await import('./bread.js');
    let bread: ReturnType<typeof mountBread>;
    try { bread = mountBread(gl, {kind: stage.dataset.bread, count: Number(stage.dataset.count || 6), zoom: Number(stage.dataset.zoom || 1.2), onError: () => stage.classList.add('no-gl')}); } catch { stage.classList.add('no-gl'); return; }
    bread.canvas.setAttribute('role', 'img');
    bread.canvas.setAttribute('aria-label', stage.dataset.label || 'A stack of flatbreads');
    stage.classList.add('ready');
    for (const chip of $$<HTMLButtonElement>('[data-pick]', stage)) chip.addEventListener('click', () => {
      $$('[data-pick]', stage).forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      bread.setBread(chip.dataset.pick!);
      bread.canvas.setAttribute('aria-label', chip.dataset.label || '');
    });
    for (const chip of $$<HTMLButtonElement>('[data-size]', stage)) chip.addEventListener('click', () => {
      $$('[data-size]', stage).forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      bread.setScale(Number(chip.dataset.size));
    });
    const pause = stage.querySelector<HTMLButtonElement>('[data-pause]');
    if (reduce && pause) pause.hidden = true;
    pause?.addEventListener('click', () => {
      const paused = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', paused ? 'Turn the bread' : 'Stop the bread turning');
      paused ? bread.pause() : bread.resume();
    });
  }, {rootMargin: '200px'});
  io.observe(stage);
}

/* the 3D flatbread line in the hero: three.js loads when the stage is near; stations move the camera */
for (const stage of $$('[data-line]')) {
  const gl = stage.querySelector<HTMLElement>('.lstage__gl')!;
  if (!hasGL()) { stage.classList.add('no-gl'); continue; }
  const now = stage.querySelector<HTMLElement>('.lstage__now');
  const TEXT: Record<string, [string, string]> = {
    line: ['The line', 'Drag to look around. Pick a station to go to it.'],
    press: ['Press', 'Each ball of dough is pressed to the same width and thickness.'],
    bake: ['Bake', 'The rounds ride the belt through the oven, so every bread gets the same bake.'],
    cool: ['Cool', 'Fans cool the breads on the belt before they are counted.'],
    stack: ['Stack', 'Counted breads land in stacks, ready for packing.'],
  };
  const say = (k: string) => { if (now) now.innerHTML = `<b>${TEXT[k][0]}</b><span>${TEXT[k][1]}</span>`; };
  const io = new IntersectionObserver(async (es) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    const {mountLine} = await import('./line3d.js');
    let line: ReturnType<typeof mountLine>;
    const goBtns = $$<HTMLButtonElement>('[data-go]', stage);
    const mark = (v: string) => goBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.go === v)));
    try {
      line = mountLine(gl, {kind: stage.dataset.line, onError: () => stage.classList.add('no-gl'),
        onStation: (view: string, hover: string | null) => { say(hover || view); mark(view); }});
    } catch { stage.classList.add('no-gl'); return; }
    stage.classList.add('ready');
    goBtns.forEach((b) => b.addEventListener('click', () => { line.go(b.dataset.go!); mark(b.dataset.go!); say(b.dataset.go!); }));
    const kinds = $$<HTMLButtonElement>('[data-kind]', stage);
    kinds.forEach((b) => b.addEventListener('click', () => { kinds.forEach((k) => k.setAttribute('aria-pressed', String(k === b))); line.setKind(b.dataset.kind!); }));
    const pause = stage.querySelector<HTMLButtonElement>('[data-line-pause]');
    if (reduce && pause) pause.hidden = true;
    pause?.addEventListener('click', () => {
      const p = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', String(p)); pause.setAttribute('aria-label', p ? 'Start the line' : 'Stop the line');
      p ? line.pause() : line.resume();
    });
  }, {rootMargin: '200px'});
  // the poster carries the first paint; three.js starts once the page has loaded and the main thread is free
  const later = () => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(() => io.observe(stage), {timeout: 2500}) : setTimeout(() => io.observe(stage), 600));
  document.readyState === 'complete' ? later() : addEventListener('load', later, {once: true});
}

/* About and Contact: GSAP components, the globe and the sample box */
if (document.querySelector('[data-split], [data-reveal], [data-timeline]')) import('./motion').then((m) => m.initMotion());

function lazyStage(sel: string, mount: (stage: HTMLElement, gl: HTMLElement) => Promise<void>) {
  for (const stage of $$(sel)) {
    const gl = stage.querySelector<HTMLElement>('.st3d__gl')!;
    if (!hasGL()) { stage.classList.add('no-gl'); continue; }
    const io = new IntersectionObserver(async (es) => {
      if (!es[0].isIntersecting) return; io.disconnect();
      try { await mount(stage, gl); stage.classList.add('ready'); } catch { stage.classList.add('no-gl'); }
    }, {rootMargin: '200px'});
    io.observe(stage);
  }
}
lazyStage('[data-globe]', async (stage, gl) => {
  const {mountGlobe} = await import('./globe3d.js');
  const g = mountGlobe(gl, {onError: () => stage.classList.add('no-gl')});
  const btns = $$<HTMLButtonElement>('[data-place]', stage);
  btns.forEach((b) => b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); g.focus(b.dataset.place!); }));
});
lazyStage('[data-box]', async (stage, gl) => {
  await document.fonts.load('400 40px Ristoy').catch(() => {});
  await document.fonts.load('500 40px Poppins').catch(() => {});
  const {mountBox} = await import('./box3d.js');
  const box = mountBox(gl, {kind: 'tortilla', onError: () => stage.classList.add('no-gl')});
  const toggle = stage.querySelector<HTMLButtonElement>('[data-box-open]');
  const set = (v: boolean) => { box.setOpen(v); if (toggle) { toggle.setAttribute('aria-pressed', String(v)); toggle.textContent = v ? 'Close the box' : 'Open the box'; } };
  toggle?.addEventListener('click', () => set(!box.open));
  box.canvas.addEventListener('click', () => { if (box.moved < 6) set(!box.open); });
  const kinds = $$<HTMLButtonElement>('[data-box-kind]', stage);
  kinds.forEach((b) => b.addEventListener('click', () => { kinds.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); box.setKind(b.dataset.boxKind!); if (!box.open) set(true); }));
  // it opens by itself once, a moment after it is first seen
  setTimeout(() => { if (!box.open) set(true); }, 900);
});

/* the production line: the section holds while the line runs from press to pack */
const line = document.querySelector<HTMLElement>('.line');
if (line) {
  const steps = $$<HTMLButtonElement>('.line__steps button', line);
  const frames = $$('.line__frames figure', line);
  const bar = line.querySelector<HTMLElement>('.line__bar i');
  let cur = -1;
  const show = (i: number) => {
    if (i === cur) return; cur = i;
    steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    frames.forEach((f, k) => { f.classList.toggle('on', k === i); f.classList.toggle('past', k < i); });
  };
  show(0);
  const pinned = () => getComputedStyle(line.querySelector('.line__pin')!).position === 'sticky';
  const onScroll = () => {
    if (!pinned()) return;
    const r = line.getBoundingClientRect(), run = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / run));
    if (bar) bar.style.width = `${p * 100}%`;
    show(Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999)));
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
  steps.forEach((s, k) => s.addEventListener('click', () => {
    if (!pinned()) { show(k); if (bar) bar.style.width = `${((k + 1) / steps.length) * 100}%`; return; }
    const run = line.offsetHeight - innerHeight;
    scrollTo({top: line.offsetTop + run * ((k + 0.5) / steps.length), behavior: reduce ? 'auto' : 'smooth'});
  }));
}

/* figures count up once, the first time they are seen */
const nums = $$('[data-count]');
if (nums.length && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target as HTMLElement, to = Number(el.dataset.count), from = Number(el.dataset.from || 0), t0 = performance.now();
    const tick = () => { const p = Math.min(1, (performance.now() - t0) / 1600), k = 1 - (1 - p) ** 3; el.textContent = String(Math.round(from + (to - from) * k)); if (p < 1) requestAnimationFrame(tick); };
    tick();
  }), {threshold: 0.6});
  nums.forEach((n) => io.observe(n));
}

/* format picker: frozen or ambient swaps the photograph and the rows that differ */
for (const pick of $$('[data-picker]')) {
  const chips = $$<HTMLButtonElement>('[data-format]', pick);
  chips.forEach((c) => c.addEventListener('click', () => {
    const f = c.dataset.format!;
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    $$<HTMLImageElement>('[data-when]', pick).forEach((el) => { el.hidden = el.dataset.when !== f; });
  }));
}

/* the line film: plays while seen, with a pause button that always wins */
for (const v of $$<HTMLVideoElement>('video[data-loop]')) {
  const btn = v.parentElement?.querySelector<HTMLButtonElement>('[data-video-pause]');
  let held = reduce;
  if (reduce) { v.removeAttribute('autoplay'); v.pause(); btn?.setAttribute('aria-pressed', 'true'); btn?.setAttribute('aria-label', 'Play the film'); }
  new IntersectionObserver((es) => { if (held) return; es[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }, {threshold: 0.25}).observe(v);
  btn?.addEventListener('click', () => {
    held = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(held));
    btn.setAttribute('aria-label', held ? 'Play the film' : 'Pause the film');
    held ? v.pause() : v.play().catch(() => {});
  });
}

/* pack flow: bread, pack, case, pallet build up once when seen */
for (const flow of $$('.flow')) {
  if (reduce) { flow.classList.add('run'); continue; }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { flow.classList.add('run'); io.disconnect(); } }, {threshold: 0.5});
  io.observe(flow);
}

/* Hairline figures: line drawings that answer the pointer. One per page, loaded when it nears the screen.
   The kernel and the figure files in /hairline/ are the package's, unchanged; this is the host around them. */
const hlHost = document.querySelector<HTMLElement>('[data-hl]');
if (hlHost) {
  const io = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return; io.disconnect();
    const stage = hlHost.querySelector<HTMLElement>('.hl__stage')!;
    const out = hlHost.querySelector<HTMLElement>('.hl__read');
    const w = window as unknown as {HL: any; hairline?: (f: any) => void};
    w.hairline = (figure) => {
      const HL = w.HL;
      HL.inject(document);
      stage.setAttribute('data-hairline', figure.name);
      stage.setAttribute('role', 'img');
      stage.setAttribute('aria-label', figure.means);
      const svg = HL.mk('svg', {viewBox: '0 0 400 320', 'aria-hidden': 'true'}, stage);
      let text = '';
      const read = {get textContent() { return text; }, set textContent(v: string) { text = v == null ? '' : String(v); if (out) out.textContent = text === 'rest' ? '' : text; }};
      figure.mount({stage, svg, read}, figure.range[1]);
      hlHost.classList.add('ready');
      // the lap plays once when the figure is first seen, and gives way to a real hand
      if (!reduce) {
        const last = (figure.tour || HL.LAP).length - 1;
        const lap = HL.tour(stage, figure.tour || HL.LAP, (i: number) => { if (i === last) lap.stop(); });
      }
    };
    const k = document.createElement('script');
    k.src = '/hairline/kernel.js';
    k.onload = () => { const f = document.createElement('script'); f.type = 'module'; f.src = `/hairline/${hlHost.dataset.hl}.js`; document.body.appendChild(f); };
    document.body.appendChild(k);
  }, {rootMargin: '200px'});
  io.observe(hlHost);
}

/* the side index on long pages marks the section in view */
const docNav = $$<HTMLAnchorElement>('.doc__nav a');
if (docNav.length) {
  const targets = docNav.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean) as HTMLElement[];
  const mark = () => {
    let cur = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top < innerHeight * 0.35) cur = t;
    docNav.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + cur.id)));
  };
  addEventListener('scroll', mark, {passive: true}); mark();
}

/* the smaller 3D pieces (scenes3d.js): each loads when it comes near, in the shared studio */
const sceneSeen = new WeakSet<Element>();
let islandsUp = false;   // stages inside a React island wait until it has hydrated, or hydration would trip on the canvas
function scanScenes() {
  for (const stage of $$('[data-scene]')) {
    if (sceneSeen.has(stage) || (!islandsUp && stage.closest('[data-island]'))) continue;
    sceneSeen.add(stage);
    const gl = stage.querySelector<HTMLElement>('.st3d__gl');
    if (!gl || !hasGL()) { stage.classList.add('no-gl'); continue; }
    const io = new IntersectionObserver(async (es) => {
      if (!es[0].isIntersecting || !stage.offsetParent) return; io.disconnect();
      try {
        await Promise.all([document.fonts.load('400 40px Ristoy'), document.fonts.load('500 40px Poppins')]).catch(() => {});
        const {SCENES} = await import('./scenes3d.js');
        const name = stage.dataset.scene!;
        const s: any = (SCENES as any)[name](gl, {reduce, mode: stage.dataset.mode, onError: () => stage.classList.add('no-gl')});
        stage.classList.add('ready');
        wireScene(name, stage, s);
      } catch { stage.classList.add('no-gl'); }
    }, {rootMargin: '200px'});
    io.observe(stage);
  }
}
function wireScene(name: string, stage: HTMLElement, s: any) {
  if (name === 'cold') {
    const pick = stage.closest('[data-picker]');
    if (pick) $$<HTMLButtonElement>('[data-format]', pick).forEach((b) => b.addEventListener('click', () => s.setMode(b.dataset.format)));
  }
  if (name === 'turntable' || name === 'ladder') {
    const cards = $$<HTMLElement>(name === 'ladder' ? '.ladder li' : '.aud > a', stage.closest('section') || document);
    cards.forEach((c, i) => {
      c.addEventListener('pointerenter', () => s.focus(i)); c.addEventListener('focus', () => s.focus(i));
      c.addEventListener('pointerleave', () => s.focus(-1)); c.addEventListener('blur', () => s.focus(-1));
    });
  }
  if (name === 'export') {
    const sec = stage.closest('section') || stage;
    const onScroll = () => { const r = sec.getBoundingClientRect(), vh = innerHeight; s.setProgress((vh * 0.85 - r.top) / (r.height * 0.6 + vh * 0.3)); };
    onScroll(); addEventListener('scroll', onScroll, {passive: true});
  }
}
scanScenes();
addEventListener('scenes:scan', () => { islandsUp = true; requestAnimationFrame(scanScenes); });
