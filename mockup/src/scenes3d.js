// The site's smaller 3D pieces, all in the shared studio: frozen or ambient, the sample box, the turntable,
// the export pallet, the dough press, the clean room table, the retail pack and the empty basket.
import {THREE, C, mountStage, rbox, steel, darkSteel, kraftTex, packTex, frostTex, pouch, carton, flatbread, stack, foldingTortilla, easeOut, damp} from './studio3d.js';

const look = (cam, p, t) => { cam.position.set(...p); cam.lookAt(...t); };
const dough = () => new THREE.MeshPhysicalMaterial({color: '#efe2c7', roughness: 0.7, sheen: 1, sheenColor: new THREE.Color('#fff8ea')});

/* 1. Frozen or ambient: one pack on a counter; frost creeps over it under cool light, or it warms back up */
function cold(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const counter = rbox(5, 0.2, 2.2, new THREE.MeshStandardMaterial({color: '#e7e1d6', roughness: 0.35}), 0.05); counter.position.y = 0.1; scene.add(counter);
    const ambient = packTex('Tortillas', false), frozen = packTex('Tortillas', true);
    const p = pouch(1.4, 1.85, 0.17, ambient); p.position.set(0, 1.16, 0); p.rotation.x = -0.06; turn.add(p);
    const fm = new THREE.MeshStandardMaterial({map: frostTex(), transparent: true, opacity: 0, roughness: 0.6, depthWrite: false});
    const frost = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.87), fm); frost.position.set(0, 1.16, 0.18); frost.rotation.x = -0.06; turn.add(frost);
    const crystals = new THREE.Group(); const cm = new THREE.MeshPhysicalMaterial({color: '#eef6ff', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0});
    for (let i = 0; i < 46; i++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.012 + Math.random() * 0.02), cm); c.position.set((Math.random() - 0.5) * 1.8, 0.215, (Math.random() - 0.2) * 1.0); crystals.add(c); }
    turn.add(crystals);
    const coolL = new THREE.PointLight('#a9cfff', 0, 5, 1.4); coolL.position.set(-1.2, 2.2, 1.8); scene.add(coolL);
    const warmL = new THREE.PointLight('#ffb35c', 6, 5, 1.4); warmL.position.set(1.4, 2.2, 1.8); scene.add(warmL);
    look(cam, [0, 1.75, 5.4], [0, 1.05, 0]);
    let target = o.mode === 'frozen' ? 1 : 0, f = target;
    const apply = () => { fm.opacity = f * 0.85; cm.opacity = f; coolL.intensity = f * 10; warmL.intensity = (1 - f) * 6; p.userData.front.material.map = f > 0.5 ? frozen : ambient; };
    apply();
    return {
      tick(t, dt) { f = damp(f, target, 2.2, dt); apply(); p.position.y = 1.16 + Math.sin(t * 1.2) * 0.015; },
      still() { f = target; apply(); },
      setMode(m) { target = m === 'frozen' ? 1 : 0; },
    };
  }, {...o, span: 3});
}

/* 2. The sample box: the bread you choose drops in; sending closes the lid and runs tape across it */
const FORMAT_KIND = (s = '') => /naan|paratha/i.test(s) ? ['naan', 'tear'] : /pizza|pita/i.test(s) ? ['pita', 'round'] : /multigrain|spinach/i.test(s) ? ['multigrain', 'round'] : /not sure/i.test(s) ? null : ['tortilla', 'round'];
function sample(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const W = 2, D = 1.5, H = 1.05, T = 0.03;
    const k = new THREE.MeshStandardMaterial({map: kraftTex(false), roughness: 0.85}), kl = new THREE.MeshStandardMaterial({map: kraftTex(true), roughness: 0.85});
    const box = new THREE.Group(); box.rotation.y = -0.5; turn.add(box);
    const side = (w, h, m) => rbox(w, h, T, m, 0.01);
    const fr = side(W, H, kl); fr.position.set(0, H / 2, D / 2);
    const bk = side(W, H, k); bk.position.set(0, H / 2, -D / 2);
    const l = side(D, H, k); l.rotation.y = Math.PI / 2; l.position.set(-W / 2, H / 2, 0); const r = l.clone(); r.position.x = W / 2;
    const bot = side(W, D, k); bot.rotation.x = Math.PI / 2; bot.position.y = 0.02;
    box.add(fr, bk, l, r, bot);
    const flaps = [];
    const flap = (w, d, x, z, axis, sign, max) => { const h = new THREE.Group(); h.position.set(x, H, z); const m = rbox(axis === 'x' ? w : d, T, axis === 'x' ? d : w, k, 0.01);
      if (axis === 'x') m.position.z = -sign * d / 2; else m.position.x = -sign * d / 2; h.add(m); box.add(h); flaps.push({h, axis, sign, max}); };
    flap(W, D / 2, 0, D / 2, 'x', 1, 2.5); flap(W, D / 2, 0, -D / 2, 'x', -1, 2.1); flap(D, W / 2 * .9, W / 2, 0, 'z', 1, 2.3); flap(D, W / 2 * .9, -W / 2, 0, 'z', -1, 2.3);
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.006, D + 0.2), new THREE.MeshPhysicalMaterial({color: '#e2d2b3', roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.88}));
    tape.position.y = H + T + 0.004; tape.scale.z = 0.001; box.add(tape);
    const pile = new THREE.Group(); box.add(pile);
    const falling = [];
    look(cam, [2.8, 5.6, 5.4], [0, 0.4, 0]);
    let open = 1, openTo = 1, taped = 0, tapeTo = 0;
    const set = () => flaps.forEach((f) => { const a = open * f.max; if (f.axis === 'x') f.h.rotation.x = f.sign * a; else f.h.rotation.z = -f.sign * a; });
    set();
    const add = (fmt, instant) => {
      const kk = FORMAT_KIND(fmt); if (!kk) return;
      const n = pile.children.length; if (n > 9) return;
      const b = flatbread(kk[1] === 'tear' ? 0.5 : 0.6, kk[0], {shape: kk[1], th: 0.03, s: n + 2, puff: kk[0] === 'pita' ? 0.06 : 0.02});
      const y = 0.06 + n * 0.07; b.rotation.y = n * 0.9; pile.add(b);
      if (instant) b.position.y = y; else { b.position.set(0.2, 3, 0.1); b.rotation.x = 0.6; falling.push({b, y, t: 0}); }
    };
    add('Ambient tortillas', true); add('Ambient tortillas', true);
    addEventListener('sample:bread', (e) => { if (open < 0.5) { openTo = 1; tapeTo = 0; } add(e.detail, o.reduce); el.dispatchEvent(new Event('scene:changed')); });
    addEventListener('sample:sent', () => { openTo = 0; tapeTo = 1; });
    return {
      tick(t, dt) {
        open = damp(open, openTo, 3, dt); set();
        taped = damp(taped, openTo < 0.5 && open < 0.05 ? tapeTo : 0, 3, dt); tape.scale.z = Math.max(0.001, taped);
        for (let i = falling.length - 1; i >= 0; i--) { const f = falling[i]; f.t += dt / 0.7; const e = easeOut(f.t); f.b.position.set(0.2 * (1 - e), 3 + (f.y - 3) * Math.min(1, f.t * f.t), 0.1 * (1 - e)); f.b.rotation.x = 0.6 * (1 - e); if (f.t >= 1) falling.splice(i, 1); }
        box.position.y = Math.sin(t * 1.1) * 0.02;
      },
      still() { open = openTo; set(); },
      setOpen(v) { openTo = v ? 1 : 0; if (o.reduce) { open = openTo; set(); } },
    };
  }, {...o, span: 4});
}

/* 3. The turntable: a rolled wrap, naan, a pita and a pizza base; pick a kitchen and the table turns its bread forward */
function turntable(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const top = new THREE.Group(); turn.add(top);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.36, 0.14, 128), new THREE.MeshStandardMaterial({color: '#efe7d6', roughness: 0.4}));
    plate.position.y = 0.07; plate.castShadow = plate.receiveShadow = true; top.add(plate);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(2.33, 0.02, 12, 160), steel()); lip.rotation.x = Math.PI / 2; lip.position.y = 0.14; top.add(lip);
    const items = [];
    const place = (obj, i) => { const a = i * Math.PI / 2, g = new THREE.Group(); g.add(obj); g.position.set(Math.sin(a) * 1.15, 0.15, Math.cos(a) * 1.15); g.rotation.y = a; top.add(g); items.push(g); };
    // the wrap: a tortilla rolled round itself
    const wrap = new THREE.Group(); const tex = flatbread(0.6, 'tortilla').material;
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.2, 64), tex); roll.rotation.z = Math.PI / 2; roll.position.y = 0.26; roll.castShadow = true;
    const seam = flatbread(0.28, 'tortilla', {th: 0.02, s: 4}); seam.scale.set(2.1, 1, 0.9); seam.position.set(0, 0.03, 0.2);
    wrap.add(roll, seam); place(wrap, 0);
    place(flatbread(0.62, 'naan', {shape: 'tear', th: 0.05, s: 2, puff: 0.06}), 1);
    place(flatbread(0.55, 'pita', {th: 0.06, s: 5, puff: 0.15}), 2);
    place(flatbread(0.62, 'tortilla', {shape: 'oval', th: 0.04, s: 8, rim: 0.06}), 3);
    look(cam, [0, 4.4, 6.8], [0, 0.1, 0]);
    let ang = 0, angTo = 0, focus = -1, auto = true;
    return {
      tick(t, dt) { if (auto) angTo += dt * 0.18; ang = damp(ang, angTo, 2.5, dt); top.rotation.y = -ang;
        items.forEach((g, i) => { g.position.y = damp(g.position.y, i === focus ? 0.42 : 0.15, 4, dt); }); },
      still() { ang = angTo; top.rotation.y = -ang; },
      focus(i) { focus = i; auto = i < 0; if (i < 0) return; const want = i * Math.PI / 2, two = Math.PI * 2; angTo = want + Math.round((ang - want) / two) * two;
        if (o.reduce) { ang = angTo; top.rotation.y = -ang; items.forEach((g, k) => { g.position.y = k === i ? 0.42 : 0.15; }); } },
    };
  }, {...o, span: 3.5});
}

/* 4. Export: cartons build up on a pallet as the section scrolls, then the pallet rolls into the container */
function exportScene(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const paint = new THREE.MeshStandardMaterial({color: C.leaf, roughness: 0.55, metalness: 0.3});
    const L = 5.2, Wc = 2.4, Hc = 2.6;
    const wall = (w, h) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), paint));
      for (let x = -w / 2 + 0.12; x < w / 2; x += 0.24) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, h * 0.94, 0.06), paint); r.position.set(x, 0, 0.04); g.add(r); }
      g.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g; };
    const cont = new THREE.Group(); cont.position.x = -1.4; turn.add(cont);
    const lw = wall(L, Hc); lw.position.set(0, Hc / 2, -Wc / 2); const rw = wall(L, Hc); rw.position.set(0, Hc / 2, Wc / 2); rw.rotation.y = Math.PI;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, Wc), paint); roof.position.y = Hc; roof.castShadow = true;
    const flr = new THREE.Mesh(new THREE.BoxGeometry(L, 0.1, Wc), new THREE.MeshStandardMaterial({color: '#6b5a40', roughness: 0.9})); flr.position.y = 0.05; flr.receiveShadow = true;
    const back = wall(Wc, Hc); back.rotation.y = Math.PI / 2; back.position.set(-L / 2, Hc / 2, 0);
    cont.add(lw, rw, roof, flr, back);
    for (const [z, a] of [[Wc / 2, 2.0], [-Wc / 2, -2.3]]) { const hinge = new THREE.Group(); hinge.position.set(L / 2, Hc / 2, z); const d = wall(Wc / 2, Hc); d.rotation.y = Math.PI / 2; d.position.z = -Math.sign(z) * Wc / 4; hinge.add(d); hinge.rotation.y = a; cont.add(hinge); }
    const pal = new THREE.Group(); turn.add(pal);
    const wood = new THREE.MeshStandardMaterial({color: '#b08a58', roughness: 0.9});
    for (const z of [-0.55, 0, 0.55]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.14), wood); b.position.set(0, 0.06, z); b.castShadow = true; pal.add(b); }
    for (let x = -0.6; x <= 0.61; x += 0.2) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 1.3), wood); b.position.set(x, 0.135, 0); b.castShadow = b.receiveShadow = true; pal.add(b); }
    const boxes = [];
    for (let l = 0; l < 4; l++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const c = carton(0.44, 0.34, 0.6); c.userData.y = 0.32 + l * 0.355; c.position.set(-0.46 + i * 0.46, c.userData.y, -0.31 + j * 0.62); pal.add(c); boxes.push(c); }
    look(cam, [6.4, 3.6, 7.4], [0.2, 1.0, 0]);
    let p = 0, pTo = o.reduce ? 1 : 0;
    const apply = () => {
      const build = Math.min(1, p / 0.7), roll = easeOut((p - 0.72) / 0.28);
      boxes.forEach((c, i) => { const s = i / boxes.length, k = easeOut((build - s) * boxes.length / 4); c.visible = k > 0; c.position.y = c.userData.y + (1 - k) * 1.2; });
      pal.position.set(2.0 - roll * 2.9, 0, 0.1);
    };
    apply();
    return { tick(t, dt) { p = damp(p, pTo, 4, dt); apply(); }, still() { p = 1; apply(); }, setProgress(v) { pTo = Math.max(0, Math.min(1, v)); if (o.reduce) { p = 1; apply(); } } };
  }, {...o, span: 5});
}

/* 5. The dough press, close up: the plate comes down, a ball of dough becomes a round, the belt moves on */
function press(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const belt = rbox(5, 0.08, 1.4, new THREE.MeshStandardMaterial({color: '#2a2d2e', roughness: 0.7}), 0.03); belt.position.y = 0.04; turn.add(belt);
    const platen = rbox(1.5, 0.16, 1.2, steel(0.22), 0.05); turn.add(platen);
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2, 32), steel()); ram.castShadow = true; turn.add(ram);
    const dm = dough(), rounds = [];
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 48, 32), dm); ball.castShadow = true;
      const flat = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.045, 64), dm); flat.position.y = 0.022; flat.castShadow = flat.receiveShadow = true; g.add(ball, flat); turn.add(g); rounds.push({g, ball, flat}); }
    const flour = new THREE.Group(); const fm = new THREE.MeshStandardMaterial({color: '#fffaf0', roughness: 1});
    for (let i = 0; i < 70; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.006 + Math.random() * 0.008, 6, 4), fm); f.position.set((Math.random() - 0.5) * 4.6, 0.09, (Math.random() - 0.5) * 1.2); flour.add(f); }
    turn.add(flour);
    look(cam, [2.2, 1.9, 3.6], [0, 0.42, 0]);
    const T = 2.6, S = 1.6;
    const frame = (t) => {
      const n = Math.floor(t / T), f = (t / T) % 1, move = easeOut(Math.min(1, f / 0.4)), dwell = Math.max(0, (f - 0.4) / 0.6), stroke = Math.sin(Math.PI * dwell);
      platen.position.y = 0.95 - stroke * 0.8; ram.position.y = platen.position.y + 1.05;
      rounds.forEach((r, i) => {
        const x = -S * 2 + ((i + n) % 4 + move) * S;   // resting slots at -S, 0 (under the plate), S and 2S
        r.g.position.set(x, 0.08, 0);
        const atPlate = Math.abs(r.g.position.x) < 0.05, past = r.g.position.x > 0.05;
        const squash = atPlate ? Math.min(1, Math.max(0, (stroke - 0.5) / 0.5)) : 0, pressed = past || (atPlate && dwell > 0.5);
        r.ball.visible = !pressed; r.flat.visible = pressed;
        r.ball.scale.set(1 + squash, 0.8 - squash * 0.6, 1 + squash); r.ball.position.y = 0.19 - squash * 0.1;
      });
      flour.position.x = ((t * 0.3) % 1) * 0.2;
    };
    frame(T * 0.7);
    return { tick: (t) => frame(t + T * 0.2), still: () => frame(T * 0.72) };
  }, {...o, span: 3, key: [-3, 6, 4]});
}

/* 6. The clean room: a steel packing table under a filtered-air hood, the air falling in fine lines */
function clean(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const tbl = rbox(3.4, 0.08, 1.6, steel(0.25), 0.03); tbl.position.y = 1; turn.add(tbl);
    for (const [x, z] of [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 16), steel()); l.position.set(x, 0.5, z); l.castShadow = true; turn.add(l); }
    const packs = [], front = packTex('Tortillas', false);
    for (let i = 0; i < 5; i++) { const p = pouch(0.6, 0.78, 0.07, front); p.rotation.x = -Math.PI / 2; p.position.set(-1.4 + i * 0.7, 1.1, 0.1); turn.add(p); packs.push(p); }
    const glass = new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false});
    const g1 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), glass); g1.position.set(0, 1.9, -1.0); turn.add(g1);
    const hood = rbox(3.8, 0.2, 2.0, new THREE.MeshStandardMaterial({color: '#f2efe9', roughness: 0.5}), 0.05); hood.position.y = 3.2; turn.add(hood);
    const grille = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.6), new THREE.MeshStandardMaterial({color: '#e2ded4', roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.15})); grille.rotation.x = Math.PI / 2; grille.position.y = 3.09; turn.add(grille);
    const lines = [], lm = new THREE.MeshBasicMaterial({color: '#9fc0d6', transparent: true, opacity: 0.4, depthWrite: false});
    for (let i = 0; i < 34; i++) { const len = 0.3 + Math.random() * 0.5, m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, len, 6), lm);
      m.userData = {x: -1.6 + Math.random() * 3.2, z: -0.7 + Math.random() * 1.4, s: Math.random(), v: 0.35 + Math.random() * 0.3}; turn.add(m); lines.push(m); }
    look(cam, [3.0, 2.6, 3.8], [0, 1.45, 0]);
    const frame = (t) => {
      lines.forEach((m) => { const u = (m.userData.s + t * m.userData.v * 0.4) % 1; m.position.set(m.userData.x, 3.0 - u * 1.8, m.userData.z); });
      packs.forEach((p, i) => { p.position.x = ((-1.75 + i * 0.7 + t * 0.12) % 3.5 + 3.5) % 3.5 - 1.75; });
    };
    frame(0);
    return { tick: frame, still: () => frame(1.3) };
  }, {...o, span: 4});
}

/* 7. The retail pack on a kitchen counter in morning light; it tilts toward the pointer, a tortilla folds beside it */
function retail(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const ctr = rbox(6, 0.25, 3, new THREE.MeshStandardMaterial({color: '#d8c3a0', roughness: 0.6}), 0.06); ctr.position.y = 0.125; scene.add(ctr);
    const win = new THREE.DirectionalLight('#ffe2b8', 1.4); win.position.set(-6, 4, 2); scene.add(win);
    const p = pouch(1.5, 2.0, 0.2, packTex('Tortillas', false)); p.position.set(-0.55, 1.27, 0); p.rotation.y = 0.28; turn.add(p);
    const st = stack(4, 0.7, 'tortilla', 0.045); st.position.set(1.15, 0.25, 0.4); turn.add(st);
    const fold = foldingTortilla(0.7); fold.position.set(1.15, 0.43, 0.4); fold.rotation.y = -0.9; turn.add(fold);
    look(cam, [0.6, 2.0, 5.6], [0.3, 1.0, 0]);
    let px = 0, py = 0, tx = 0, ty = 0;
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; });
    el.addEventListener('pointerleave', () => { tx = ty = 0; });
    fold.userData.fold(2.3);
    return {
      tick(t, dt) { px = damp(px, tx, 4, dt); py = damp(py, ty, 4, dt); p.rotation.set(-0.05 + py * 0.08, 0.28 + px * 0.22, 0); p.position.y = 1.27 + Math.sin(t) * 0.015;
        fold.userData.fold(1.2 + (Math.sin(t * 0.8) * 0.5 + 0.5) * 1.3); },
      still() { fold.userData.fold(2.3); },
    };
  }, {...o, span: 4, drag: false});
}

/* 8. The 404: an empty bread basket with a few crumbs left in it */
function basket(el, o) {
  return mountStage(el, ({scene, cam, turn}) => {
    const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new THREE.Vector2(0.4 + 1.1 * Math.sin(t * Math.PI / 2) ** 0.8, t * 0.9)); }
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#b98a52'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? '#a77a45' : '#c99a5f'; g.fillRect(x + 2, y + 2, 28, 28); g.fillStyle = 'rgba(60,30,10,.25)'; g.fillRect(x, y + 28, 32, 4); }
    const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(10, 3); tx.colorSpace = THREE.SRGBColorSpace;
    const wm = new THREE.MeshStandardMaterial({map: tx, bumpMap: tx, bumpScale: 3, roughness: 0.9, side: THREE.DoubleSide});
    const bk = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), wm); bk.castShadow = bk.receiveShadow = true; turn.add(bk);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 16, 96), wm); lip.rotation.x = Math.PI / 2; lip.position.y = 0.9; lip.castShadow = true; turn.add(lip);
    const cloth = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshStandardMaterial({color: '#f4ead6', roughness: 1})); cloth.rotation.x = -Math.PI / 2; cloth.position.y = 0.02; turn.add(cloth);
    const cm = new THREE.MeshStandardMaterial({color: '#d9b47c', roughness: 0.9});
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.02 + Math.random() * 0.03), cm); const a = Math.random() * 6, r = Math.random() * 0.4; m.position.set(Math.cos(a) * r, 0.04, Math.sin(a) * r); turn.add(m); }
    look(cam, [0, 3.1, 3.8], [0, 0.4, 0]);
    return { tick(t) { bk.rotation.y = t * 0.08; } };
  }, {...o, span: 3});
}

/* 9. The pack ladder: a pouch, a case, a pallet of cases and a container in one row; each steps up in turn, and the one you point at lifts */
function ladder(el, o) {
  return mountStage(el, ({scene, cam}) => {
    const items = [];
    const add = (g, x, ry) => { g.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); const h = new THREE.Group(); h.position.x = x; h.rotation.y = ry; h.add(g); scene.add(h); items.push(h); return h; };
    const p = pouch(0.62, 0.82, 0.07, packTex('Tortillas', false)); p.position.y = 0.45; add(p, -3.5, 0.25);
    const cs = carton(0.9, 0.7, 0.7); cs.position.y = 0.35; add(cs, -2.2, 0.35);
    const pal = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({color: '#b08a58', roughness: 0.9});
    for (const z of [-0.55, 0, 0.55]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.14), wood); b.position.set(0, 0.06, z); pal.add(b); }
    for (let x = -0.6; x <= 0.61; x += 0.2) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 1.3), wood); b.position.set(x, 0.135, 0); pal.add(b); }
    for (let l = 0; l < 4; l++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const c = carton(0.44, 0.34, 0.6); c.position.set(-0.46 + i * 0.46, 0.32 + l * 0.355, -0.31 + j * 0.62); pal.add(c); }
    add(pal, -0.2, 0.3);
    const paint = new THREE.MeshStandardMaterial({color: C.leaf, roughness: 0.55, metalness: 0.3}); const cont = new THREE.Group();
    const L = 3.2, Wc = 1.6, Hc = 1.7; const body = new THREE.Mesh(new THREE.BoxGeometry(L, Hc, Wc), paint); body.position.y = Hc / 2; cont.add(body);
    for (let x = -L / 2 + 0.1; x < L / 2; x += 0.16) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, Hc * 0.92, Wc + 0.04), paint); r.position.set(x, Hc / 2, 0); cont.add(r); }
    const c = add(cont, 2.7, 0.3); c.position.z = -0.3;
    look(cam, [0.1, 2.3, 7.4], [-0.25, 0.75, 0]);
    let t0 = null, focus = -1; const lift = items.map(() => 0);
    const pose = (t) => items.forEach((h, i) => { const k = o.reduce || t0 === null ? 1 : easeOut((t - t0 - i * 0.35) / 0.6); h.visible = k > 0.001; h.scale.setScalar(0.6 + 0.4 * Math.max(0, k)); h.position.y = (1 - Math.max(0, k)) * 0.6 + lift[i]; });
    pose(0);
    return {
      tick(t, dt) { if (t0 === null) t0 = t; items.forEach((_, i) => { lift[i] = damp(lift[i], i === focus ? 0.25 : 0, 6, dt); }); pose(t); },
      still() { t0 = null; pose(0); },
      focus(i) { focus = i; },
    };
  }, {...o, span: 8, drag: false});
}

export const SCENES = {cold, sample, turntable, export: exportScene, press, clean, retail, basket, ladder};
