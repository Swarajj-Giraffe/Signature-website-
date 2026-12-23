// A Fresh2go sample carton in three.js. Its flaps open and a stack of breads rises out of it;
// GSAP runs the opening, the stack and the idle sway. Drag to turn it.
import * as THREE from 'three';
import {gsap} from 'gsap';
import {bakeTexture, KINDS} from './bread.js';
import {studio, pouch, packTex} from './studio3d.js';

const C = {leaf: '#294519', leaf2: '#34571F', cream: '#FBF1DF', orange: '#F58126', kraft: '#c9a36b'};

function cartonTexture(face) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d');
  // kraft card: fibres, a corrugated top edge, a printed band low on the face
  g.fillStyle = C.kraft; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '90,60,30' : '240,210,160'},${Math.random() * 0.12})`; g.fillRect(Math.random() * 1024, Math.random() * 640, 1 + Math.random() * 6, 1); }
  for (let x = 0; x < 1024; x += 9) { g.fillStyle = 'rgba(80,55,25,.28)'; g.fillRect(x, 0, 4, 10); }
  g.fillStyle = C.leaf; g.fillRect(0, 500, 1024, 140); g.fillStyle = C.orange; g.fillRect(0, 492, 1024, 8);
  if (face === 'front') {
    g.fillStyle = C.leaf; g.textBaseline = 'middle';
    g.font = '400 150px Ristoy, Georgia, serif'; g.fillText('Fresh2go', 70, 210);
    g.font = '500 42px Poppins, system-ui, sans-serif'; g.fillText('Flatbread samples', 76, 340);
    g.fillStyle = C.cream; g.font = '400 34px Poppins, system-ui, sans-serif'; g.fillText('Baked in Nashik', 76, 555);
  } else if (face === 'side') {
    g.fillStyle = C.leaf; g.font = '400 110px Ristoy, Georgia, serif'; g.textBaseline = 'middle'; g.fillText('Fresh2go', 60, 250);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function disc(kind, seed) {
  const k = KINDS[kind];
  const g = new THREE.CircleGeometry(0.62, 64); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z) / 0.62; p.setXYZ(i, x * k.size[0], 0.03 * (1 - d * d), z * k.size[1]); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map: bakeTexture(kind, seed), roughness: 0.85, side: THREE.DoubleSide}));
  m.castShadow = m.receiveShadow = true; return m;
}

export function mountBox(el, {kind = 'tortilla', onError} = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  if (onError) renderer.debug.onShaderError = () => onError();
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  studio(renderer, scene, {span: 3, env: 0.5});
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 3.2, 6.2); cam.lookAt(0, 0.75, 0);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#6b5a3a', 1.2));
  const key = new THREE.DirectionalLight('#fff1d6', 2.4); key.position.set(3, 6, 4); key.castShadow = true;
  key.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048); key.shadow.radius = 6; Object.assign(key.shadow.camera, {left: -3, right: 3, top: 3, bottom: -3});
  scene.add(key);
  const rim = new THREE.DirectionalLight('#F58126', 0.6); rim.position.set(-4, 2, -3); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({opacity: 0.2}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // the carton: four walls, a base and four flaps hinged at the top edges
  const W = 1.9, D = 1.5, H = 1.0, T = 0.03;
  const box = new THREE.Group(); scene.add(box);
  const front = cartonTexture('front'), side = cartonTexture('side'), plain = cartonTexture('plain');
  const inside = new THREE.MeshStandardMaterial({color: '#b88f58', roughness: 0.92});
  const wall = (w, tex) => new THREE.Mesh(new THREE.BoxGeometry(w, H, T), [inside, inside, inside, inside, new THREE.MeshStandardMaterial({map: tex, roughness: 0.75}), inside]);
  const fW = wall(W, front); fW.position.set(0, H / 2, D / 2);
  const bW = wall(W, plain); bW.position.set(0, H / 2, -D / 2); bW.rotation.y = Math.PI;
  const lW = wall(D, side); lW.position.set(-W / 2, H / 2, 0); lW.rotation.y = -Math.PI / 2;
  const rW = wall(D, side); rW.position.set(W / 2, H / 2, 0); rW.rotation.y = Math.PI / 2;
  const base = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), inside); base.position.y = T / 2;
  for (const w of [fW, bW, lW, rW, base]) { w.castShadow = w.receiveShadow = true; box.add(w); }
  const flapMat = [inside, inside, new THREE.MeshStandardMaterial({color: C.kraft, roughness: 0.88}), inside, inside, inside];
  const flap = (w, d, x, z, axis, sign) => {
    const hinge = new THREE.Group(); hinge.position.set(x, H, z);
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, T, d), flapMat); f.castShadow = true;
    if (axis === 'x') f.position.z = -sign * d / 2; else f.position.x = -sign * d / 2;
    hinge.add(f); box.add(hinge); hinge.userData = {axis, sign}; return hinge;
  };
  const flaps = [
    flap(W, D / 2, 0, D / 2, 'x', 1), flap(W, D / 2, 0, -D / 2, 'x', -1),
    flap(D, W / 2 * 0.9, W / 2, 0, 'z', 1), flap(D, W / 2 * 0.9, -W / 2, 0, 'z', -1),
  ];
  for (const f of flaps.slice(2)) f.children[0].geometry = new THREE.BoxGeometry(W / 2 * 0.9, T, D);
  const setFlaps = (o) => flaps.forEach((f, i) => {
    const lift = i < 2 ? o.a : o.b, s = f.userData.sign;
    if (f.userData.axis === 'x') f.rotation.x = s * lift * 1.95; else f.rotation.z = -s * lift * 1.9;
  });

  // the sealed pack stands at the back of the box
  const names = {tortilla: 'Tortillas', naan: 'Naan', paratha: 'Paratha', pita: 'Pita', multigrain: 'Multigrain'};
  const pack = pouch(1.1, 1.0, 0.1, packTex(names[kind] || 'Tortillas')); pack.position.set(0, 0.55, -D / 2 + 0.16); pack.rotation.x = -0.12; box.add(pack);
  // the stack of breads inside
  const stack = new THREE.Group(); box.add(stack);
  let breads = [];
  function fill(k) {
    breads.forEach((b) => stack.remove(b)); breads = [];
    for (let i = 0; i < 7; i++) { const b = disc(k, i + 3); b.position.y = i * 0.05; b.rotation.y = i * 0.9; stack.add(b); breads.push(b); }
  }
  fill(kind);

  const st = {a: 0, b: 0, rise: 0, fan: 0};
  const apply = () => {
    setFlaps(st);
    stack.position.y = 0.06 + st.rise * 1.05;
    breads.forEach((b, i) => { b.position.y = i * (0.05 + st.fan * 0.07); b.rotation.z = Math.sin(i * 1.7) * st.fan * 0.12; });
  };

  // turning
  let yaw = -0.35, tYaw = -0.35, drag = false, lx = 0, moved = 0;
  const cvs = renderer.domElement; cvs.style.cursor = 'grab'; cvs.style.touchAction = 'pan-y';
  cvs.addEventListener('pointerdown', (e) => { drag = true; moved = 0; lx = e.clientX; cvs.style.cursor = 'grabbing'; });
  addEventListener('pointerup', () => { if (drag) { drag = false; cvs.style.cursor = 'grab'; } });
  cvs.addEventListener('pointermove', (e) => { if (!drag) return; moved += Math.abs(e.clientX - lx); tYaw += (e.clientX - lx) * 0.01; lx = e.clientX; if (reduce) draw(); });

  function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); renderer.domElement.style.cssText += ';width:100%;height:100%;display:block'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(() => { size(); draw(); }).observe(el); size();
  let t0 = performance.now();
  function draw() {
    yaw += (tYaw - yaw) * (reduce ? 1 : 0.1);
    box.rotation.y = yaw;
    if (!reduce) box.position.y = Math.sin((performance.now() - t0) / 900) * 0.03;
    apply(); renderer.render(scene, cam);
  }
  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(el);
  gsap.ticker.add(() => { if (visible && !reduce) draw(); });

  let open = false;
  const api = {
    canvas: cvs,
    get open() { return open; },
    get moved() { return moved; },
    setOpen(v) {
      open = v; gsap.killTweensOf(st);
      const d = reduce ? 0 : 1;
      if (v) gsap.timeline({onUpdate: () => reduce && draw()})
        .to(st, {a: 1, duration: 0.7 * d, ease: 'back.out(1.6)'})
        .to(st, {b: 1, duration: 0.6 * d, ease: 'back.out(1.6)'}, '<0.15')
        .to(st, {rise: 1, duration: 0.9 * d, ease: 'power3.out'}, '<0.2')
        .to(st, {fan: 1, duration: 0.8 * d, ease: 'elastic.out(1, 0.6)'}, '<0.35');
      else gsap.timeline({onUpdate: () => reduce && draw()})
        .to(st, {fan: 0, rise: 0, duration: 0.6 * d, ease: 'power2.inOut'})
        .to(st, {b: 0, a: 0, duration: 0.6 * d, ease: 'power2.inOut'}, '<0.3');
      if (reduce) { st.a = st.b = st.rise = st.fan = v ? 1 : 0; draw(); }
    },
    setKind(k) {
      if (!KINDS[k]) return;
      const d = reduce ? 0 : 1;
      gsap.timeline().to(st, {rise: 0, fan: 0, duration: 0.35 * d, ease: 'power2.in', onComplete: () => fill(k)})
        .to(st, {rise: open ? 1 : 0, fan: open ? 1 : 0, duration: 0.8 * d, ease: 'power3.out'});
      pack.userData.front.material.map = packTex(names[k] || 'Tortillas');
      if (reduce) { fill(k); draw(); }
    },
  };
  draw();
  return api;
}
