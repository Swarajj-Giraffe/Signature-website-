// The flatbread line in three.js: dough balls ride an indexing belt under a press, through the oven,
// across the cooling run and drop onto a stack. Drag to look around, hover or pick a station to go to it.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {bakeTexture, KINDS} from './bread.js';

const C = {
  steel: '#dfe2de', steelDark: '#a3a7a1', leaf: '#294519', leaf2: '#34571F', belt: '#3b5363', cream: '#FBF1DF',
  dough: '#f3e3bf', glow: '#F58126', rubber: '#23282a',
};

/* the line, along x */
const Y = 0.62;               // belt top
const S = 1.25;               // spacing between breads, one index of the belt
const X0 = -6.6;              // dough balls land here
const XEND = 5.4;             // end of the belt
const PRESS = X0 + S * 2;     // the press stands two indexes in
const OVEN = [-1.9, 1.3];     // oven tunnel, entry and exit
const STACK = XEND + 0.75;    // the stack beside the belt's end
const MOVE = 0.55;            // part of each cycle the belt moves; the rest it dwells while the press comes down

export const STATIONS = {
  press: {x: PRESS, label: 'Press'},
  bake: {x: (OVEN[0] + OVEN[1]) / 2, label: 'Bake'},
  cool: {x: 3.4, label: 'Cool'},
  stack: {x: STACK - 0.2, label: 'Stack'},
};

const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function steel(color = C.steel, rough = 0.32) { return new THREE.MeshStandardMaterial({color, metalness: 0.85, roughness: rough}); }
function paint(color, rough = 0.55) { return new THREE.MeshStandardMaterial({color, metalness: 0.1, roughness: rough}); }
function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
function cyl(r, h, mat, x = 0, y = 0, z = 0, seg = 32) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}

function beltTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = C.belt; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 256; i += 16) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(i, 0, 2, 64); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(Math.random() * 256, Math.random() * 64, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function doughTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = C.dough; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '190,160,110'},.08)`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 5, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* a flatbread disc with a gently domed top, the same shape the bread stage uses */
function discGeometry(sx = 1, sz = 1) {
  const g = new THREE.CircleGeometry(0.46, 64);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z) / 0.46;
    p.setXYZ(i, x * sx, 0.018 * (1 - d * d) + 0.004 * Math.sin(x * 21) * Math.cos(z * 17), z * sz);
  }
  g.computeVertexNormals();
  return g;
}

export function mountLine(el, {kind = 'tortilla', onStation, onError} = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  if (onError) renderer.debug.onShaderError = () => onError();
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 80);

  scene.add(new THREE.HemisphereLight('#fff7ea', '#1d3212', 0.7));
  const key = new THREE.DirectionalLight('#fff1d9', 2.4); key.position.set(-4, 9, 6); key.castShadow = true;
  key.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, {left: -9, right: 9, top: 5, bottom: -5, near: 1, far: 30});
  scene.add(key);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({opacity: 0.4}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const line = new THREE.Group(); scene.add(line);
  const hit = []; // meshes that answer the pointer, each tagged with its station

  /* conveyor: steel frame, legs, rollers and the moving belt */
  const sMat = steel(), sDark = steel(C.steelDark, 0.45);
  const len = XEND - X0 + 0.8, mid = (XEND + X0) / 2;
  const beltTex = beltTexture();
  const belt = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, 1.2), [sDark, sDark, new THREE.MeshStandardMaterial({map: beltTex, roughness: 0.75}), sDark, sDark, sDark]);
  belt.position.set(mid, Y - 0.02, 0); belt.receiveShadow = true; line.add(belt);
  for (const z of [-0.66, 0.66]) line.add(box(len + 0.1, 0.16, 0.08, sMat, mid, Y - 0.06, z));
  for (const x of [X0 - 0.3, XEND + 0.3]) { const r = cyl(0.09, 1.3, sDark, x, Y - 0.06, 0); r.rotation.x = Math.PI / 2; line.add(r); }
  for (let x = X0 + 0.2; x < XEND; x += 1.9) for (const z of [-0.58, 0.58]) line.add(box(0.07, Y - 0.1, 0.07, sDark, x, (Y - 0.1) / 2, z));

  /* the dough hopper that drops balls onto the belt */
  const hopper = new THREE.Group(); hopper.position.set(X0, 0, 0);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.14, 0.6, 32, 1, true), steel(C.steel, 0.25));
  funnel.position.y = Y + 1.35; funnel.material.side = THREE.DoubleSide; funnel.castShadow = true; hopper.add(funnel);
  hopper.add(cyl(0.12, 0.3, sDark, 0, Y + 0.92, 0));
  for (const z of [-0.5, 0.5]) hopper.add(box(0.06, 1.7, 0.06, sDark, 0, Y + 0.85 - 0.0, z));
  hopper.add(box(0.06, 0.06, 1.06, sDark, 0, Y + 1.7, 0));
  line.add(hopper);

  /* the press: two columns, a crown, and a platen that comes down while the belt dwells */
  const press = new THREE.Group(); press.position.x = PRESS;
  const green = steel('#c9ccc8', 0.28);   // brushed steel; the stage's dark green ground sets it off
  for (const z of [-0.62, 0.62]) press.add(box(0.16, 2.0, 0.16, green, 0, 1.0, z));
  press.add(box(0.5, 0.32, 1.5, green, 0, 2.05, 0));
  const ram = cyl(0.09, 0.8, sMat, 0, 1.55, 0); press.add(ram);
  const platen = box(0.9, 0.1, 1.0, steel(C.steel, 0.18), 0, Y + 0.6, 0); press.add(platen);
  const plate = box(0.95, 0.012, 1.05, steel('#b9bcb7', 0.3), 0, Y + 0.006, 0); press.add(plate);
  line.add(press);

  /* the oven: a green tunnel with steel trim and a warm glow at its mouths */
  const oven = new THREE.Group(); const ow = OVEN[1] - OVEN[0]; oven.position.x = (OVEN[0] + OVEN[1]) / 2;
  oven.add(box(ow, 0.9, 0.16, green, 0, Y + 0.45, -0.72));
  oven.add(box(ow, 0.9, 0.16, green, 0, Y + 0.45, 0.72));
  const roof = box(ow + 0.1, 0.22, 1.62, green, 0, Y + 0.98, 0); oven.add(roof);
  oven.add(box(ow + 0.14, 0.05, 1.66, sMat, 0, Y + 1.1, 0));
  for (const dx of [-ow / 2, ow / 2]) oven.add(box(0.06, 1.0, 1.66, sMat, dx, Y + 0.5, 0));
  oven.add(box(0.5, 0.36, 0.5, sMat, ow * 0.25, Y + 1.3, 0));             // flue
  oven.add(cyl(0.1, 0.5, sMat, ow * 0.25, Y + 1.7, 0));
  const glowMat = new THREE.MeshBasicMaterial({color: C.glow, transparent: true, opacity: 0.85, side: THREE.DoubleSide});
  for (const dx of [-ow / 2 + 0.04, ow / 2 - 0.04]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.5), glowMat); g.rotation.y = Math.PI / 2; g.position.set(dx, Y + 0.48, 0);
    // the glow is a strip above the belt, not a wall the bread would pass through
    g.scale.y = 0.25; g.position.y = Y + 0.8; oven.add(g);
  }
  // a long window in the oven's front wall, lit from inside
  const winC = document.createElement('canvas'); winC.width = 256; winC.height = 32; const wg = winC.getContext('2d');
  const wgr = wg.createLinearGradient(0, 0, 0, 32); wgr.addColorStop(0, '#ffcf7a'); wgr.addColorStop(0.5, '#F58126'); wgr.addColorStop(1, '#a8420c');
  wg.fillStyle = wgr; wg.fillRect(0, 0, 256, 32);
  const winTex = new THREE.CanvasTexture(winC); winTex.colorSpace = THREE.SRGBColorSpace;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(ow - 0.5, 0.16), new THREE.MeshBasicMaterial({map: winTex}));
  win.position.set(0, Y + 0.55, 0.805); oven.add(win);
  oven.add(box(ow - 0.4, 0.03, 0.04, sMat, 0, Y + 0.65, 0.8)); oven.add(box(ow - 0.4, 0.03, 0.04, sMat, 0, Y + 0.45, 0.8));
  const ovenLight = new THREE.PointLight(C.glow, 3.5, 3.2, 2); ovenLight.position.set(0, Y + 0.5, 0); oven.add(ovenLight);
  const mouthLight = new THREE.PointLight(C.glow, 1.6, 2.4, 2); mouthLight.position.set(ow / 2 + 0.3, Y + 0.4, 0.4); oven.add(mouthLight);
  line.add(oven);

  /* steam drifting up from the oven's mouth */
  const puffC = document.createElement('canvas'); puffC.width = puffC.height = 128; const pg = puffC.getContext('2d');
  const prg = pg.createRadialGradient(64, 64, 0, 64, 64, 64); prg.addColorStop(0, 'rgba(255,255,255,.55)'); prg.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = prg; pg.fillRect(0, 0, 128, 128);
  const puffTex = new THREE.CanvasTexture(puffC);
  const steam = Array.from({length: 12}, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: puffTex, transparent: true, depthWrite: false})); sp.userData = {s: i / 12, z: (Math.random() - 0.5) * 0.6}; line.add(sp); return sp; });
  const puffs = (t) => steam.forEach((sp) => { const u = (sp.userData.s + t * 0.12) % 1; sp.position.set(OVEN[1] + 0.25 + u * 0.5, Y + 0.6 + u * 1.6, sp.userData.z); const k = 0.25 + u * 0.7; sp.scale.set(k, k, k); sp.material.opacity = Math.sin(u * Math.PI) * 0.55; });

  /* the cooling run: an arch of fans over the belt */
  const cool = new THREE.Group(); cool.position.x = STATIONS.cool.x;
  for (const z of [-0.62, 0.62]) cool.add(box(0.08, 1.2, 0.08, sDark, 0, Y + 0.6, z));
  cool.add(box(0.3, 0.12, 1.36, sMat, 0, Y + 1.2, 0));
  const fans = [];
  for (const z of [-0.3, 0.3]) {
    const f = new THREE.Group(); f.position.set(0, Y + 1.1, z);
    for (let i = 0; i < 3; i++) { const b = box(0.04, 0.01, 0.22, sMat, 0, 0, 0); b.rotation.y = (i * Math.PI * 2) / 3; b.position.set(Math.sin(b.rotation.y) * 0.1, 0, Math.cos(b.rotation.y) * 0.1); f.add(b); }
    cool.add(f); fans.push(f);
  }
  line.add(cool);

  /* the stack: a steel plate beside the belt's end where counted breads land */
  const stackG = new THREE.Group(); stackG.position.set(STACK, 0, 0);
  stackG.add(cyl(0.6, 0.04, steel('#b9bcb7', 0.3), 0, 0.42, 0, 48));
  stackG.add(cyl(0.08, 0.42, sDark, 0, 0.21, 0));
  stackG.add(cyl(0.3, 0.03, sDark, 0, 0.015, 0));
  line.add(stackG);

  for (const [name, g] of [['press', press], ['bake', oven], ['cool', cool], ['stack', stackG]]) g.traverse((o) => { if (o.isMesh) { o.userData.station = name; hit.push(o); } });

  /* the breads */
  const kinds = {};
  const getKind = (k) => kinds[k] || (kinds[k] = {
    mats: [1, 2, 3].map((s) => new THREE.MeshStandardMaterial({map: bakeTexture(k, s * 11), roughness: 0.85, side: THREE.DoubleSide})),
    geo: discGeometry(KINDS[k].size[0], KINDS[k].size[1]),
  });
  const doughMat = new THREE.MeshStandardMaterial({map: doughTexture(), roughness: 0.9, side: THREE.DoubleSide});
  const ballGeo = new THREE.SphereGeometry(0.2, 32, 20);
  const rawGeo = discGeometry(1, 1);
  let current = kind;

  const items = new Map(); // id -> {ball, raw, baked}
  function makeItem(id) {
    const k = getKind(current), kn = KINDS[current];
    const ball = new THREE.Mesh(ballGeo, doughMat); ball.castShadow = true;
    const raw = new THREE.Mesh(rawGeo, doughMat); raw.castShadow = raw.receiveShadow = true;
    raw.scale.set(kn.size[0] * 0.92, 1, kn.size[1] * 0.92);
    const baked = new THREE.Mesh(k.geo, k.mats[id % 3]); baked.castShadow = baked.receiveShadow = true;
    baked.rotation.y = id * 1.3;
    const g = new THREE.Group(); g.add(ball, raw, baked); line.add(g);
    const it = {g, ball, raw, baked}; items.set(id, it); return it;
  }
  const stackPile = [];
  let stackBase = 0;

  /* time and the line's cycle */
  const T = 1.9;  // seconds per index
  let clock = 0, last = performance.now(), paused = reduce, visible = true;

  function frame(t) {
    const n = Math.floor(t / T), f = (t / T) % 1;
    const e = f < MOVE ? ease(f / MOVE) : 1;
    const dwell = f < MOVE ? 0 : (f - MOVE) / (1 - MOVE);
    const stroke = Math.sin(Math.PI * dwell);          // 0 up, 1 down, 0 up
    platen.position.y = Y + 0.62 - stroke * 0.5;
    ram.position.y = 1.55 - stroke * 0.25;
    beltTex.offset.x = -(n + e) * S / len * 12 % 1;
    fans.forEach((fa, i) => { fa.rotation.y = t * (9 + i); });
    glowMat.opacity = 0.75 + Math.sin(t * 3) * 0.1; puffs(t);

    const jMax = n + 1, jMin = n - Math.ceil((STACK - X0) / S) - PER - 2;
    for (const [id, it] of items) if (id < jMin) { line.remove(it.g); items.delete(id); }
    let landed = 0, top = -Infinity; const onStack = [];
    for (let j = jMin; j <= jMax; j++) {
      const steps = n - j + e;                 // indexes travelled since landing
      if (steps < -0.0001) continue;
      const it = items.get(j) || makeItem(j);
      const x = X0 + steps * S;
      // land: drop out of the hopper during the first index
      let y = Y + 0.17;
      if (steps < 1) { const p = clamp(steps / 0.45); y = Y + 0.17 + (1 - p * p) * 1.0; }
      // press: flatten while the platen is down over this bread
      const atPress = Math.abs(x - PRESS) < 0.02;
      const pressed = x > PRESS + 0.02 || (atPress && dwell > 0.5);
      const squash = atPress && !pressed ? clamp((stroke - 0.55) / 0.45) : 0;
      it.ball.visible = !pressed; it.ball.scale.set(1 + squash * 0.9, 0.78 - squash * 0.6, 1 + squash * 0.9);
      it.ball.position.y = y - 0.05 - squash * 0.06;
      const baked = x > (OVEN[0] + OVEN[1]) / 2;
      it.raw.visible = pressed && !baked; it.baked.visible = pressed && baked;
      it.raw.position.y = it.baked.position.y = Y + 0.022;
      // the end: slide off the belt and drop onto the stack
      if (x > XEND) {
        const p = clamp((x - XEND) / (STACK - XEND));
        const h = 0.46 + stackLevel(j) * 0.022;
        it.g.position.set(XEND + p * (STACK - XEND), 0, 0);
        it.baked.position.y = (1 - p) * (Y + 0.022) + p * h + Math.sin(p * Math.PI) * 0.18;
        it.baked.rotation.z = Math.sin(p * Math.PI) * 0.25;
        if (p >= 1) { landed++; top = Math.max(top, j); onStack.push([j, it]); }
        it.g.visible = true;
      } else { it.g.position.set(x, 0, 0); it.baked.rotation.z = 0; it.g.visible = true; }
    }
    // only the current stack of twelve shows; a full stack is carried away
    for (const [j, it] of onStack) it.g.visible = Math.floor(j / PER) === Math.floor(top / PER);
    return landed;
  }
  // the stack empties every twelve breads, so it rises and resets
  const PER = 12;
  function stackLevel(j) { return ((j % PER) + PER) % PER; }

  /* camera: an overview, or close on one station; drag to look around */
  const views = {
    line: {pos: new THREE.Vector3(7.4, 7.8, 16.6), at: new THREE.Vector3(0.6, 1.9, 0.4)},
    press: {pos: new THREE.Vector3(PRESS + 2.2, 2.9, 4.4), at: new THREE.Vector3(PRESS, Y + 0.5, 0)},
    bake: {pos: new THREE.Vector3(OVEN[1] + 3.2, 2.4, 4.6), at: new THREE.Vector3(OVEN[1] - 0.6, Y + 0.45, 0)},
    cool: {pos: new THREE.Vector3(STATIONS.cool.x + 2.0, 2.9, 4.4), at: new THREE.Vector3(STATIONS.cool.x, Y + 0.5, 0)},
    stack: {pos: new THREE.Vector3(STACK + 1.6, 2.6, 3.9), at: new THREE.Vector3(STACK - 0.5, Y + 0.2, 0)},
  };
  let view = 'line';
  const camPos = views.line.pos.clone(), camAt = views.line.at.clone();
  let yaw = 0, pitch = 0, tYaw = 0, tPitch = 0, px = 0, py = 0;

  function size() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y';
    cam.aspect = w / h;
    // keep the whole line in frame on narrow stages
    cam.fov = w / h < 1.2 ? 40 : 28;
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(() => { size(); draw(true); }).observe(el); size();

  function draw(snap = false) {
    const v = views[view], k = snap || reduce ? 1 : 0.06;
    camPos.lerp(v.pos, k); camAt.lerp(v.at, k);
    yaw += (tYaw + px * 0.12 - yaw) * (snap ? 1 : 0.08); pitch += (tPitch + py * 0.06 - pitch) * (snap ? 1 : 0.08);
    const off = camPos.clone().sub(camAt);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const r = off.length(), el2 = clamp(Math.asin(off.y / r) + pitch, 0.12, 1.2), az = Math.atan2(off.x, off.z);
    cam.position.set(camAt.x + r * Math.cos(el2) * Math.sin(az), camAt.y + r * Math.sin(el2), camAt.z + r * Math.cos(el2) * Math.cos(az));
    cam.lookAt(camAt);
    renderer.render(scene, cam);
  }

  /* pointer: drag turns the view, hover finds a station, a click goes to it */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let dragging = false, moved = 0, lx = 0, ly = 0, hover = null;
  const cvs = renderer.domElement;
  const pick = (e) => {
    const r = cvs.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(hit, false)[0]; return h ? h.object.userData.station : null;
  };
  const setEmissive = (name, on) => {
    const g = {press, bake: oven, cool, stack: stackG}[name]; if (!g) return;
    g.traverse((o) => { if (o.isMesh && o.material.emissive && o.material !== glowMat) { o.material = o.material.clone(); o.material.emissive.set(on ? '#3a2a10' : '#000'); } });
  };
  cvs.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; });
  addEventListener('pointerup', () => { dragging = false; });
  cvs.addEventListener('pointermove', (e) => {
    const r = cvs.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2; py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (dragging) {
      const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy);
      tYaw = clamp(tYaw - dx * 0.006, -0.9, 0.9); tPitch = clamp(tPitch + dy * 0.004, -0.4, 0.5); lx = e.clientX; ly = e.clientY;
    }
    if (e.pointerType === 'mouse') {
      const s = pick(e);
      if (s !== hover) { if (hover) setEmissive(hover, false); hover = s; if (s) setEmissive(s, true); cvs.style.cursor = s ? 'pointer' : 'grab'; onStation?.(view, s); }
    }
    if (paused) draw();
  });
  cvs.addEventListener('pointerleave', () => { px = py = 0; if (hover) { setEmissive(hover, false); hover = null; onStation?.(view, null); } });
  cvs.addEventListener('click', (e) => { if (moved > 6) return; const s = pick(e); api.go(s || 'line'); });
  cvs.style.cursor = 'grab';

  let raf = 0;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(el);
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible) { if (!paused) clock += dt; frame(clock); draw(); }
    raf = requestAnimationFrame(loop);
  }
  // reduced motion: one still frame, mid-dwell, with breads all along the line
  clock = T * 14 + T * 0.75; frame(clock); draw(true);
  if (!reduce) raf = requestAnimationFrame(loop);

  const api = {
    canvas: cvs,
    go(name) {
      view = views[name] ? name : 'line'; tYaw = tPitch = 0;
      onStation?.(view, hover);
      if (reduce) { frame(clock); draw(true); }
    },
    setKind(k) { if (KINDS[k]) current = k; },
    pause() { paused = true; }, resume() { paused = false; last = performance.now(); },
    get paused() { return paused; },
    destroy() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
  return api;
}
