// A stack of flatbreads rendered in three.js. Drag to turn; setBread() swaps the kind.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const KINDS = {
  tortilla: { base: '#efd8a4', base2: '#e6c98c', char: '#6e3c17', spots: 70, size: [1, 1], blister: 0.025, layers: false, herbs: false },
  naan:     { base: '#f0cf8e', base2: '#dfb36a', char: '#5a2e10', spots: 38, size: [1.32, 0.92], blister: 0.06, layers: false, herbs: true },
  multigrain: { base: '#d9b07a', base2: '#c49560', char: '#5e3414', spots: 44, size: [1, 1], blister: 0.025, layers: false, herbs: false, seeds: true },
  pita:     { base: '#f3dcaa', base2: '#e8c787', char: '#8a5524', spots: 14, size: [0.86, 0.86], blister: 0.09, layers: false, herbs: false, thick: true },
  paratha:  { base: '#e9c27c', base2: '#d7a65a', char: '#7a4316', spots: 26, size: [1, 1], blister: 0.03, layers: true, herbs: false },
};

function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function bakeTexture(kind, seed) {
  const k = KINDS[kind], N = 1024, r = rand(seed);
  const c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d');
  // dough base with soft mottling
  const grad = g.createRadialGradient(N / 2, N / 2, N * 0.05, N / 2, N / 2, N * 0.5);
  grad.addColorStop(0, k.base); grad.addColorStop(0.85, k.base2); grad.addColorStop(1, k.char);
  g.fillStyle = grad; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,245,220' : '160,110,50'},${0.05 + r() * 0.06})`;
    const x = r() * N, y = r() * N, s = 2 + r() * 14;
    g.beginPath(); g.ellipse(x, y, s, s * (0.5 + r()), r() * 3, 0, 7); g.fill();
  }
  if (k.layers) { // laccha paratha: concentric flaky rings
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const rad = N * (0.04 + i * 0.017);
      g.strokeStyle = `rgba(150,90,35,${0.12 + r() * 0.16})`; g.lineWidth = 1 + r() * 2.5;
      g.beginPath(); g.arc(N / 2 + (r() - .5) * 8, N / 2 + (r() - .5) * 8, rad, r() * 6, r() * 6 + 1.5 + r() * 2.5); g.stroke();
    }
  }
  // toasted spots: dark core, golden halo
  for (let i = 0; i < k.spots; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * N * 0.44;
    const x = N / 2 + Math.cos(a) * d, y = N / 2 + Math.sin(a) * d, s = 6 + r() * (kind === 'naan' ? 46 : 26);
    const sg = g.createRadialGradient(x, y, 0, x, y, s);
    sg.addColorStop(0, k.char); sg.addColorStop(0.35, 'rgba(110,60,20,.75)'); sg.addColorStop(1, 'rgba(160,100,40,0)');
    g.fillStyle = sg; g.beginPath(); g.ellipse(x, y, s, s * (0.55 + r() * 0.5), r() * 3, 0, 7); g.fill();
  }
  if (k.seeds) for (let i = 0; i < 260; i++) {
    const a = r() * 7, d = Math.sqrt(r()) * N * 0.46;
    g.fillStyle = r() < 0.5 ? 'rgba(90,55,25,.7)' : 'rgba(240,225,190,.8)';
    g.beginPath(); g.ellipse(N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d, 2 + r() * 3, 1 + r() * 1.5, r() * 3, 0, 7); g.fill();
  }
  if (k.herbs) for (let i = 0; i < 90; i++) {
    const a = r() * 7, d = Math.sqrt(r()) * N * 0.4;
    g.fillStyle = r() < 0.5 ? '#3f6b22' : '#5c943d';
    g.beginPath(); g.ellipse(N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d, 3 + r() * 5, 1.5 + r() * 2, r() * 3, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function breadMesh(kind, seed) {
  const k = KINDS[kind], r = rand(seed * 7 + 3);
  const geo = new THREE.RingGeometry(0.001, 1, 160, 48);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const bumps = Array.from({ length: 14 }, () => [(r() - .5) * 1.6, (r() - .5) * 1.6, 0.08 + r() * 0.16]);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), d = Math.hypot(x, y);
    let z = 0;
    for (const [bx, by, br] of bumps) { const q = Math.hypot(x - bx, y - by) / br; if (q < 1) z += k.blister * (1 - q * q) ** 2; }
    z += (Math.sin(x * 5 + seed) * Math.cos(y * 4 - seed)) * 0.01;
    z -= d ** 4 * 0.035;
    if (k.thick) z += (1 - d ** 6) * 0.05;                     // edges relax downward
    pos.setXYZ(i, x * k.size[0], y * k.size[1], z);
    uv.setXY(i, x * 0.5 + 0.5, y * 0.5 + 0.5);
  }
  geo.computeVertexNormals();
  const tex = bakeTexture(kind, seed);
  const top = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.1, roughness: 0.82, metalness: 0, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, top);
  m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true;
  const holder = new THREE.Group(); holder.add(m);
  // folding: the half with x > 0 bends up over a line through the centre, like a tortilla folded in the hand
  const base = pos.array.slice(), rb = 0.11;
  holder.userData.fold = (A) => {
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2]; let nx = x, nz = z;
      if (x > 0 && A > 0.001) { const arc = rb * A; if (x <= arc) { const ph = x / rb; nx = rb * Math.sin(ph); nz = z + rb * (1 - Math.cos(ph)); } else { nx = rb * Math.sin(A) + (x - arc) * Math.cos(A); nz = z + rb * (1 - Math.cos(A)) + (x - arc) * Math.sin(A); } }
      pos.setX(i, nx); pos.setZ(i, nz);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
  return holder;
}

export const BREAD_KINDS = Object.keys(KINDS);

export function mountBread(el, { kind = 'tortilla', count = 6, still = false, zoom = 1, onError } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  if (onError) renderer.debug.onShaderError = () => onError();
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 2.6 / zoom, 4.4 / zoom); cam.lookAt(0, 0.25, 0);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#5c4a2a', 0.7));
  const key = new THREE.DirectionalLight('#fff1d6', 2.6); key.position.set(2.5, 5, 2.2); key.castShadow = true;
  key.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048); key.shadow.radius = 6; key.shadow.camera.left = key.shadow.camera.bottom = -2.5; key.shadow.camera.right = key.shadow.camera.top = 2.5;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#ffd9a8', 0.9); rim.position.set(-3, 1.5, -2); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const stack = new THREE.Group(); scene.add(stack);
  let scaleTo = 1, scaleNow = 1;
  let breads = [], topLift = 0, hover = 0, fold = 0, foldShown = -1;
  function build(k) {
    breads.forEach(b => stack.remove(b)); breads = [];
    for (let i = 0; i < count; i++) {
      const b = breadMesh(k, i + 1); b.position.y = 0.02 + i * 0.034;
      b.rotation.y = i * 1.1; b.position.x = (Math.sin(i * 2.3)) * 0.03; b.position.z = Math.cos(i * 1.7) * 0.03;
      stack.add(b); breads.push(b);
    }
  }
  build(kind);

  let yaw = -0.5, pitch = 0, dragging = false, lx = 0, ly = 0, vy = 0, paused = still, t0 = performance.now(), drop = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', e => { if (!dragging) return; vy = (e.clientX - lx) * 0.01; yaw += vy; pitch = Math.max(-0.35, Math.min(0.5, pitch + (e.clientY - ly) * 0.005)); lx = e.clientX; ly = e.clientY; draw(); });
  el.addEventListener('pointerup', () => { dragging = false; el.style.cursor = 'grab'; });
  el.addEventListener('pointerenter', () => hover = 1); el.addEventListener('pointerleave', () => hover = 0);
  el.style.cursor = 'grab'; el.style.touchAction = 'pan-y';

  function size() { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(() => { size(); draw(); }).observe(el); size();

  function draw() {
    const t = (performance.now() - t0) / 1000;
    scaleNow += (scaleTo - scaleNow) * 0.12; stack.scale.setScalar(scaleNow);
    stack.rotation.y = yaw; stack.rotation.x = pitch * 0.4;
    topLift += ((hover ? 0.42 : 0.12 + Math.sin(t * 1.3) * 0.04) - topLift) * 0.08;
    const top = breads[breads.length - 1];
    // the top bread folds: fully while the pointer is on it, and every few seconds by itself
    const auto = still || reduce ? 0 : Math.max(0, Math.sin(t * 0.55) - 0.35) / 0.65;
    fold += ((hover ? 2.3 : auto * 2.1) - fold) * 0.08;
    if (top && Math.abs(fold - foldShown) > 0.004) { top.userData.fold(fold); foldShown = fold; }
    if (top) { top.position.y = 0.02 + (breads.length - 1) * 0.034 + topLift + drop; top.rotation.z = Math.sin(t * 0.9) * 0.05; top.rotation.x = Math.cos(t * 0.7) * 0.04; }
    renderer.render(scene, cam);
  }
  let raf;
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(el);
  function loop() { if (visible && !paused) { if (!dragging) { yaw += 0.0025 + vy * 0.9; vy *= 0.92; } draw(); } raf = requestAnimationFrame(loop); }
  if (still || reduce) draw(); else loop();

  return {
    canvas: renderer.domElement,
    setBread(k) {
      // drop the stack, rebuild, rise
      let s = performance.now();
      const out = () => { const p = Math.min(1, (performance.now() - s) / 260); stack.position.y = -p * 0.6; draw(); if (p < 1) requestAnimationFrame(out); else { build(k); s = performance.now(); inn(); } };
      const inn = () => { const p = Math.min(1, (performance.now() - s) / 420), e = 1 - (1 - p) ** 3; stack.position.y = -0.6 + e * 0.6; draw(); if (p < 1) requestAnimationFrame(inn); };
      foldShown = -1; out();
    },
    setScale(v) { scaleTo = v; if (still || reduce) { scaleNow = v; draw(); } },
    pause() { paused = true; }, resume() { paused = false; }, get paused() { return paused; },
    snapshot() {
      draw(); const src = renderer.domElement, w = src.width, h = src.height;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
      const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const pad = 6, cw = x1 - x0 + pad * 2, ch = y1 - y0 + pad * 2, o = document.createElement('canvas'); o.width = cw; o.height = ch;
      o.getContext('2d').drawImage(c, x0 - pad, y0 - pad, cw, ch, 0, 0, cw, ch); return o.toDataURL('image/png');
    },
  };
}
