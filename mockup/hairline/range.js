/**
 * Range: four stacks of flatbreads on a long board, one stack per family, 11,
 * 7, 9 and 4 high. The stack under the pointer lifts off the board and opens
 * up, disc by disc from the bottom, so you can count it; the others settle
 * back, staggered by their distance from it. Each family carries its own
 * mark: a pizza base has a raised rim, a multigrain wrap its seeds, an Indian
 * flatbread its char spots. The slider is the gap between opened discs.
 */
const {
  Cam, circ, clamp, facing, fit, lerp, prism, proj, rings, tdone, tset, tval, tween,
  disposer, mk, place, pointer, put, register, solid,
} = HL;

// family: discs, radius, crease inset (a rim reads as a wide one), top marks, read-out
const FAM = [
  { n: 11, r: 15, b: 1.1, seeds: 0, char: 0, name: "tortillas 11" },
  { n: 7, r: 14.5, b: 1.1, seeds: 9, char: 0, name: "multigrain 7" },
  { n: 9, r: 14, b: 1.4, seeds: 0, char: 6, name: "indian 9" },
  { n: 4, r: 16.5, b: 3.4, seeds: 0, char: 0, name: "pizza and pita 4" },
];
const PITCH = 40, T = 1.8, REST_GAP = 0.5, LIFT = 9, BOARD = 4;
const X0 = -22, X1 = PITCH * 3 + 22, Y0 = -21, Y1 = 21;

/** A small fixed wobble, so a stack looks laid by hand, not machined. */
const jit = (s, k) => [Math.sin(s * 7.1 + k * 2.3) * 0.7, Math.cos(s * 3.7 + k * 1.9) * 0.7];
const shift = (ring, cx, cy) => ring.map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gap = value;
  const tallest = 11 * (T + 5) + LIFT;
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[X0, Y0, -BOARD], [X1, Y1, -BOARD], [X1, Y0, -BOARD], [X0, Y1, -BOARD], [0, 0, tallest], [PITCH * 3, 0, 4 * (T + 5) + LIFT + 4]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [br, bi] = rings(X0, Y0, X1, Y1, 12, 2);
  put(solid(g), prism(P, front, br, bi, -BOARD, 0));

  // Stacks along +x, so ascending x is back to front; each stack bottom to top.
  const stacks = FAM.map((f, s) => {
    const cx = s * PITCH, discs = [];
    for (let k = 0; k < f.n; k++) {
      const [jx, jy] = jit(s, k);
      const ring = shift(circ(f.r, 44), cx + jx, jy), inner = shift(circ(f.r - f.b, 44), cx + jx, jy);
      discs.push({ k, ring, inner, el: solid(g), drawn: NaN });
    }
    // marks on the top disc: seeds or char spots, painted just after it
    const top = discs[f.n - 1], marks = [];
    const count = f.seeds || f.char;
    for (let m = 0; m < count; m++) {
      const a = m * 2.399, rr = (f.r - 4) * Math.sqrt((m + 0.5) / count);
      marks.push({ u: Math.cos(a) * rr, v: Math.sin(a) * rr, el: mk("circle", { r: f.seeds ? 0.75 : 1.2, class: f.seeds ? "dot m" : "dot off" }, g) });
    }
    return { s, f, cx, discs, top, marks, o: tween(0) };
  });

  /** Disc k of stack st, opened by o (0 rest, 1 open): its base height. */
  const zAt = (k, o) => k * (T + lerp(REST_GAP, gap, o)) + o * LIFT;

  function drawStack(st, now) {
    const o = tval(st.o, now);
    for (const d of st.discs) {
      const z = zAt(d.k, o);
      if (z === d.drawn) continue;
      d.drawn = z;
      put(d.el, prism(P, front, d.ring, d.inner, z, z + T));
    }
    const zt = zAt(st.f.n - 1, o) + T, [jx, jy] = jit(st.s, st.f.n - 1);
    st.marks.forEach((m) => place(m.el, P(st.cx + jx + m.u, jy + m.v, zt)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const st of stacks) { drawStack(st, now); if (!tdone(st.o, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // Hit test on the rest pose: the stack whose resting centre is nearest the pointer's screen x,
  // inside a band from the board's foot to above the tallest opened stack.
  const centres = stacks.map((st) => P(st.cx, 0, 0)[0]);
  const yTop = P(0, 0, tallest)[1] - 8, yBot = P(X1, Y1, -BOARD)[1] + 6;
  const half = (centres[1] - centres[0]) / 2;
  function hit([x, y]) {
    if (y < yTop || y > yBot) return -1;
    let best = -1, bd = Infinity;
    centres.forEach((c, i) => { const d = Math.abs(x - c); if (d < bd) { bd = d; best = i; } });
    return bd <= half + 14 ? best : -1;
  }

  const restMark = stacks[0].top;
  let act = null;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act ?? 0;
    act = a;
    stacks.forEach((st, i) => {
      tset(st.o, i === a ? 1 : 0, now, Math.abs(i - from) * 45);
      st.top.el.sil.classList.toggle("hi", a < 0 ? st.top === restMark : i === a);
    });
    read.textContent = a < 0 ? "rest" : stacks[a].f.name;
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gap = clamp(v, 1.5, 5); stacks.forEach((st) => st.discs.forEach((d) => { d.drawn = NaN; })); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "range",
  means: "Thirty-one breads in four stacks, one per family: the stack under the pointer lifts and opens so you can count it.",
  rules: [1, 2, 5, 10],
  range: [2, 3.5, 5],
  tour: [[117, 135], [228, 205], [283, 244], null],
  mount,
});
