/**
 * Pouch: a retail pack of flatbreads drawn as an exploded view. A rounded
 * tray at the bottom, a stack of breads above it, and the lidding film on
 * top with its peel tab at the near corner. The pointer's x pulls the layers
 * apart on a spring; its y picks a layer, which takes the bright edge. At
 * rest the pack is slightly opened and the peel tab is bright: start here.
 * The slider is the widest gap, in world units.
 */
const {
  Cam, circ, clamp, facing, fillet, fit, lerp, open, poly, prism, proj, ringAt, rrect, run,
  spring, stepS, disposer, mk, place, pointer, put, register, solid,
} = HL;

const A = 27, R = 9, TH = 7, B = 2.2, BR = 21, NB = 5, T = 1.7, FILM = 0.8, FL = 2.5;
const G0 = 6, NAMES = ["tray", "breads", "film"];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gmax = value;
  // Layers step sideways along (x - y), which moves them across the screen without changing depth.
  const off = (i, g) => { const d = (i - 1) * g * 1.35 / Math.SQRT2; return [d, -d]; };
  const sh = (ring, [dx, dy]) => ring.map((q) => ({ ...q, u: q.u + dx, v: q.v + dy }));
  const bBase = (g) => TH + 1.5 + g * 0.45, pitch = (g) => T + g * 0.08;
  const fBase = (g) => bBase(g) + NB * pitch(g) + 1.5 + g * 0.45;

  const C = Cam(45, 0.5, 2.3);
  const ext = [];
  for (const gv of [G0, 22]) for (const i of [0, 2]) {
    const [dx, dy] = off(i, gv), z = i === 2 ? fBase(gv) + FILM : 0;
    for (const [u, v] of [[-A - FL, -A - FL], [A + FL + 9, A + FL + 9], [A + FL, -A - FL], [-A - FL, A + FL]]) ext.push([u + dx, v + dy, z]);
  }
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // The tray: an open rounded tub. Body, the rim's inner edge in full, and the floor seam behind.
  const outer = rrect(-A, -A, A, A, R, 14), inner = rrect(-A + B, -A + B, A - B, A - B, R - B, 14);
  const tray = solid(g);
  const rim = mk("path", { class: "nf" }, g), floor = mk("path", { class: "nf lo" }, g);

  // The breads, bottom to top; the top one shows its char spots.
  const breads = [];
  for (let k = 0; k < NB; k++) {
    const j = [Math.sin(k * 2.1) * 0.8, Math.cos(k * 1.7) * 0.8];
    breads.push({ ring: sh(circ(BR, 64), j), inn: sh(circ(BR - 1.2, 64), j), el: solid(g) });
  }
  const spots = [];
  for (let m = 0; m < 7; m++) {
    const a = m * 2.399, rr = (BR - 5) * Math.sqrt((m + 0.5) / 7);
    spots.push({ u: Math.cos(a) * rr, v: Math.sin(a) * rr, el: mk("circle", { r: 1.3, class: "dot off" }, g) });
  }

  // The film: a thin plate a flange wider than the tray, its seal line, and a rounded peel tab at the near corner.
  const fo = rrect(-A - FL, -A - FL, A + FL, A + FL, R + FL, 14), fi = rrect(-A - FL + 1.4, -A - FL + 1.4, A + FL - 1.4, A + FL - 1.4, R + FL - 1.4, 14);
  const sealRing = rrect(-A + 0.5, -A + 0.5, A - 0.5, A - 0.5, R - 0.5, 14);
  const c = A + FL - 4;
  const tabShape = fillet([[c - 9, c + 2], [c + 2, c - 9], [c + 8, c + 3], [c + 3, c + 8]], [2, 2, 4, 4], 5);
  const film = solid(g);
  const seal = mk("path", { class: "nf lo" }, g);
  const tab = mk("path", { class: "sil" }, g);

  const REST = 13, gap = spring(REST);
  let drawn = NaN, act = null;

  function draw() {
    const gv = gap.x;
    if (gv === drawn) return;
    drawn = gv;
    const o0 = off(0, gv), o1 = off(1, gv), o2 = off(2, gv);
    put(tray, prism(P, front, sh(outer, o0), null, 0, TH));
    rim.setAttribute("d", poly(ringAt(P, sh(inner, o0), TH)));
    floor.setAttribute("d", open(ringAt(P, run(sh(inner, o0), (q) => !front(q)), 1.5)));
    const b0 = bBase(gv), p = pitch(gv);
    breads.forEach((b, k) => put(b.el, prism(P, front, sh(b.ring, o1), sh(b.inn, o1), b0 + k * p, b0 + k * p + T)));
    const zt = b0 + (NB - 1) * p + T;
    spots.forEach((s) => place(s.el, P(s.u + o1[0], s.v + o1[1], zt)));
    const zf = fBase(gv);
    put(film, prism(P, front, sh(fo, o2), sh(fi, o2), zf, zf + FILM));
    seal.setAttribute("d", poly(ringAt(P, sh(sealRing, o2), zf + FILM)));
    tab.setAttribute("d", poly(tabShape.map(([u, v]) => P(u + o2[0], v + o2[1], zf + FILM + 0.6))));
  }

  const Bk = register(stage, (dt) => { const m = stepS(gap, dt); draw(); return m; });
  bag.add(Bk.unregister);

  // Hit test against the TARGET pose (gap.t), never the drawn one.
  const cx = P(0, 0, 0)[0], halfW = (P(A, -A, 0)[0] - P(-A, A, 0)[0]) / 2 + 30;
  const layerY = (gv) => [P(...off(0, gv), TH / 2)[1], P(...off(1, gv), bBase(gv) + (NB * pitch(gv)) / 2)[1], P(...off(2, gv), fBase(gv))[1]];
  function pick(y, gv) {
    const ys = layerY(gv);
    if (y < ys[2] - 50 || y > ys[0] + 60) return -1;
    let best = 0;
    ys.forEach((v, i) => { if (Math.abs(y - v) < Math.abs(y - ys[best])) best = i; });
    return best;
  }

  function mark(a) {
    if (a === act) return;
    act = a;
    tray.sil.classList.toggle("hi", a === 0); rim.classList.toggle("hi", a === 0);
    breads[NB - 1].el.sil.classList.toggle("hi", a === 1);
    film.sil.classList.toggle("hi", a === 2);
    tab.classList.toggle("hi", a === 2 || a < 0);
    read.textContent = a < 0 ? "rest" : NAMES[a];
  }
  mark(-1);

  function move([x, y]) {
    if (Math.abs(x - cx) > halfW + 60) return leave();
    const u = clamp((x - (cx - halfW)) / (2 * halfW), 0, 1);
    gap.t = lerp(G0, gmax, u);
    mark(pick(y, gap.t));
    Bk.wake();
  }
  function leave() { gap.t = REST; mark(-1); Bk.wake(); }

  bag.add(pointer(stage, { move, leave }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gmax = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "pouch",
  means: "A pack of flatbreads pulled apart into tray, breads and film: across opens the gap, up and down picks the layer.",
  rules: [1, 3, 5, 8],
  range: [12, 17, 22],
  tour: [[110, 232], [205, 178], [320, 122], null],
  mount,
});
