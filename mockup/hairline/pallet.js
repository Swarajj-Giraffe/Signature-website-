/**
 * Pallet: an export load of cartons on a slatted wooden pallet, three layers
 * of six and a part-built top layer of four. The pointer picks a layer; every
 * layer above it lifts away, staggered outwards from the one picked, so you
 * can see down onto it, and its cartons take the bright edge. Each carton has
 * its strip of tape. At rest the top layer's front carton is bright: the last
 * one loaded. The slider is how far the upper layers lift.
 */
const {
  Cam, clamp, facing, fit, lerp, prism, proj, rings, seg, tdone, tset, tval, tween,
  disposer, mk, pointer, put, register, solid,
} = HL;

const NX = 3, NY = 2, CW = 20, CD = 23, CH = 13, GAP = 0.8, L = 4;
const PW = NX * CW + (NX - 1) * GAP + 2, PD = NY * CD + (NY - 1) * GAP + 2, DECK = 1.6, FOOT = 5;
// the top layer is part-built: the two cartons at the near right corner are not loaded yet
const loaded = (l, i, j) => !(l === L - 1 && i === NX - 1);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;
  const C = Cam(45, 0.5, 2.25);
  const topZ = L * CH + 30;
  fit(C, [[-1, -1, -DECK - FOOT], [PW, PD, -DECK - FOOT], [PW, -1, -DECK - FOOT], [-1, PD, -DECK - FOOT], [0, 0, topZ], [PW, 0, topZ]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // The pallet: nine blocks under a deck, the deck's boards running along x.
  for (let s = 0; s <= 4; s++) for (let bi = 0; bi < 3; bi++) {
    const bj = s - bi;
    if (bj < 0 || bj > 2) continue;
    const x = lerp(0, PW - 8, bi / 2), y = lerp(0, PD - 8, bj / 2);
    const [r, ri] = rings(x, y, x + 8, y + 8, 1.6, 0.7);
    put(solid(g), prism(P, front, r, ri, -DECK - FOOT, -DECK));
  }
  const [dr, di] = rings(-1, -1, PW, PD, 2.4, 1);
  put(solid(g), prism(P, front, dr, di, -DECK, 0));
  const boards = [];
  for (let k = 1; k < 5; k++) { const y = -1 + (PD + 1) * k / 5; boards.push(seg(P(0, y, 0), P(PW - 1, y, 0))); }
  mk("path", { d: boards.join(""), class: "nf lo" }, g);

  // Cartons: layer by layer, bottom up; within a layer, back to front.
  const layers = [];
  for (let l = 0; l < L; l++) {
    const cartons = [];
    for (let s = 0; s <= NX + NY - 2; s++) for (let i = 0; i < NX; i++) {
      const j = s - i;
      if (j < 0 || j >= NY || !loaded(l, i, j)) continue;
      const x0 = 1 + i * (CW + GAP), y0 = 1 + j * (CD + GAP);
      const [r, ri] = rings(x0, y0, x0 + CW, y0 + CD, 2.2, 0.9);
      const el = solid(g), tape = mk("path", { class: "nf lo" }, el.g);
      cartons.push({ x0, y0, r, ri, el, tape, drawn: NaN });
    }
    layers.push({ l, cartons, z: tween(0) });
  }

  function drawLayer(ly, now) {
    const zl = ly.l * CH + tval(ly.z, now);
    for (const c of ly.cartons) {
      if (zl === c.drawn) continue;
      c.drawn = zl;
      put(c.el, prism(P, front, c.r, c.ri, zl, zl + CH));
      const ym = c.y0 + CD / 2;
      c.tape.setAttribute("d", seg(P(c.x0 + 1.2, ym - 1.6, zl + CH), P(c.x0 + CW - 1.2, ym - 1.6, zl + CH)) + seg(P(c.x0 + 1.2, ym + 1.6, zl + CH), P(c.x0 + CW - 1.2, ym + 1.6, zl + CH)));
    }
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const ly of layers) { drawLayer(ly, now); if (!tdone(ly.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // Hit test on the REST pose: the layer whose resting middle is nearest the pointer's screen y.
  const mid = (l) => P(PW / 2, PD / 2, l * CH + CH / 2);
  const cx = mid(0)[0], half = (P(PW, 0, 0)[0] - P(0, PD, 0)[0]) / 2 + 10;
  function hit([x, y]) {
    if (Math.abs(x - cx) > half) return -1;
    if (y > mid(0)[1] + 40 || y < mid(L - 1)[1] - 30) return -1;
    let best = 0;
    for (let l = 1; l < L; l++) if (Math.abs(y - mid(l)[1]) < Math.abs(y - mid(best)[1])) best = l;
    return best;
  }

  const restMark = layers[L - 1].cartons[layers[L - 1].cartons.length - 1];
  let act = null;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act ?? 0;
    act = a;
    layers.forEach((ly) => {
      tset(ly.z, a >= 0 && ly.l > a ? lift : 0, now, Math.abs(ly.l - from) * 50);
      ly.cartons.forEach((c) => c.el.sil.classList.toggle("hi", a < 0 ? c === restMark : ly.l === a));
    });
    read.textContent = a < 0 ? "rest" : "layer " + (a + 1);
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = clamp(v, 10, 30); const a = act; act = null; setActive(a); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "pallet",
  means: "An export pallet loaded in layers: point at a layer and the ones above it lift away so you can see down onto it.",
  rules: [1, 2, 3, 5],
  range: [14, 22, 30],
  tour: [[199, 231], [199, 155], [199, 180], null],
  mount,
});
