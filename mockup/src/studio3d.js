// One studio for every 3D piece on the site: the same soft room light, warm key, real soft shadows,
// filmic colour, and a shared kit of parts (steel, kraft card, the sealed pack, cartons, a tortilla that folds).
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {bakeTexture, KINDS} from './bread.js';

export {THREE, RoundedBoxGeometry};
export const C = {cream: '#FBF1DF', paper: '#F4EBD9', leaf: '#294519', leafDeep: '#1d3212', orange: '#F58126', kraft: '#C7A06A', ink: '#14130F'};
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let envCache = new WeakMap();
/* The room light, soft shadows and filmic tone on a renderer; a key light that casts, a warm rim, a sky fill. */
export function studio(renderer, scene, {span = 4, key = [-4, 7, 5], env = 0.55, warm = 1} = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let tex = envCache.get(renderer);
  if (!tex) { const pm = new THREE.PMREMGenerator(renderer); tex = pm.fromScene(new RoomEnvironment(), 0.04).texture; envCache.set(renderer, tex); }
  scene.environment = tex; scene.environmentIntensity = env;
  const k = new THREE.DirectionalLight('#fff1dc', 2.4); k.position.set(...key); k.castShadow = true;
  k.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048); k.shadow.radius = 6; k.shadow.bias = -0.0004;
  Object.assign(k.shadow.camera, {left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 40});
  scene.add(k);
  const rim = new THREE.DirectionalLight('#ffd9a8', 0.9 * warm); rim.position.set(5, 3, -5); scene.add(rim);
  scene.add(new THREE.HemisphereLight('#fff6e8', '#cdb990', 0.45));
  return k;
}

/* a floor that only shows the shadows, so the page's own ground shows through */
export function shadowFloor(scene, opacity = 0.22, y = 0) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({opacity}));
  f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; scene.add(f); return f;
}

export const steel = (rough = 0.3, color = '#d7dadd') => new THREE.MeshStandardMaterial({color, metalness: 1, roughness: rough});
export const darkSteel = () => new THREE.MeshStandardMaterial({color: '#7d8287', metalness: 1, roughness: 0.45});
export function rbox(w, h, d, mat, r = 0.03) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat); m.castShadow = m.receiveShadow = true; return m; }

let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function canvasTex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

/* kraft card with fibres; label: the Fresh2go print on the face */
export function kraftTex(label = false) {
  return canvasTex(1024, 1024, (g) => {
    g.fillStyle = C.kraft; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '90,60,30' : '240,210,160'},${rnd() * 0.12})`; g.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 6, 1); }
    if (label) {
      g.fillStyle = C.leaf; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '400 150px Ristoy, Georgia, serif'; g.fillText('Fresh2go', 512, 470);
      g.font = '500 46px Poppins, system-ui, sans-serif'; g.fillText('Flatbread samples from Nashik', 512, 590);
      g.fillStyle = C.orange; g.fillRect(262, 650, 500, 8);
    }
  });
}

/* the printed face of the sealed pack: wordmark, bread name, a window onto the bread, frozen or ambient */
export function packTex(name = 'Tortillas', frozen = false) {
  return canvasTex(768, 1024, (g) => {
    g.fillStyle = C.paper; g.fillRect(0, 0, 768, 1024);
    g.fillStyle = C.leaf; g.fillRect(0, 640, 768, 384); g.fillStyle = C.orange; g.fillRect(0, 628, 768, 12);
    g.fillStyle = C.leaf; g.textAlign = 'center'; g.font = '400 118px Ristoy, Georgia, serif'; g.fillText('Fresh2go', 384, 250);
    g.font = '500 54px Poppins, system-ui, sans-serif'; g.fillText(name, 384, 340);
    g.save(); g.beginPath(); g.ellipse(384, 500, 230, 105, 0, 0, 7); g.clip(); g.fillStyle = '#E9D2A2'; g.fillRect(0, 380, 768, 240);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,72,30,${.2 + rnd() * .4})`; g.beginPath(); g.arc(160 + rnd() * 450, 400 + rnd() * 200, 3 + rnd() * 9, 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = C.leaf; g.lineWidth = 4; g.beginPath(); g.ellipse(384, 500, 230, 105, 0, 0, 7); g.stroke();
    g.fillStyle = C.paper; g.font = '500 46px Poppins, system-ui, sans-serif'; g.fillText(frozen ? 'Frozen' : 'Ambient', 384, 780);
    g.font = '400 34px Poppins, system-ui, sans-serif'; g.fillText('Baked in Nashik', 384, 850);
  });
}

export function frostTex() {
  const t = canvasTex(512, 512, (g) => {
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(235,245,255,${rnd() * .55})`; g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1 + rnd() * 3); }
    g.lineWidth = 1;
    for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(255,255,255,${.3 + rnd() * .5})`; const x = rnd() * 512, y = rnd() * 512; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (4 + rnd() * 9), y + Math.sin(a) * (4 + rnd() * 9)); } g.stroke(); }
  });
  t.colorSpace = THREE.NoColorSpace; return t;
}

/* the sealed pack: a pillow of film with a printed front and two crimped seals */
export function pouch(w, h, d, front) {
  const gr = new THREE.Group();
  const mk = () => { const g = new THREE.PlaneGeometry(w, h, 40, 60); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getY(i) / h * 2; p.setZ(i, d * Math.max(0, Math.cos(u * Math.PI / 2)) * Math.pow(Math.max(0, Math.cos(v * Math.PI / 2)), 0.6)); }
    g.computeVertexNormals(); return g; };
  const f = new THREE.Mesh(mk(), new THREE.MeshPhysicalMaterial({map: front, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.18}));
  const b = new THREE.Mesh(mk(), new THREE.MeshPhysicalMaterial({color: '#e9dcc3', roughness: 0.4, clearcoat: 0.8})); b.rotation.y = Math.PI;
  f.castShadow = b.castShadow = true; gr.add(f, b);
  for (const y of [h / 2 - 0.03, -h / 2 + 0.03]) { const s = rbox(w * 1.01, 0.07, 0.02, new THREE.MeshPhysicalMaterial({color: '#efe4cf', roughness: 0.35, clearcoat: 1}), 0.008); s.position.y = y; gr.add(s); }
  gr.userData.front = f; return gr;
}

/* a shipping carton: kraft, a tape strip, a green label */
const cartonMats = {};
export function carton(w, h, d) {
  cartonMats.k ||= new THREE.MeshStandardMaterial({map: kraftTex(false), roughness: 0.85});
  cartonMats.t ||= new THREE.MeshPhysicalMaterial({color: '#e2d2b3', roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.85});
  cartonMats.l ||= new THREE.MeshStandardMaterial({color: C.leaf, roughness: 0.7});
  const gr = new THREE.Group(); gr.add(rbox(w, h, d, cartonMats.k, 0.02));
  const tape = new THREE.Mesh(new THREE.BoxGeometry(w * 0.2, 0.004, d * 1.004), cartonMats.t); tape.position.y = h / 2 + 0.002; gr.add(tape);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.36, h * 0.3), cartonMats.l); lbl.position.set(-w * 0.2, 0, d / 2 + 0.003); gr.add(lbl);
  return gr;
}

/* one flatbread as a solid: an uneven outline, a soft bevel, the baked top; shape: round, tear (naan), oval (pizza) */
function outline(R, shape, s) {
  const sh = new THREE.Shape();
  for (let i = 0; i <= 120; i++) {
    const a = i / 120 * Math.PI * 2, r = R * (1 + .018 * Math.sin(a * 5 + s) + .012 * Math.sin(a * 11 + s * 2));
    let x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (shape === 'tear') { y *= 1.38; x *= 1 - .42 * Math.max(0, Math.sin(a)); }
    if (shape === 'oval') { x *= 1.35; y *= .85; }
    i ? sh.lineTo(x, y) : sh.moveTo(x, y);
  }
  return sh;
}
export function flatbread(R, kind = 'tortilla', {shape = 'round', th = 0.035, s = 1, puff = 0, rim = 0} = {}) {
  const g = new THREE.ExtrudeGeometry(outline(R, shape, s), {depth: th, bevelEnabled: true, bevelThickness: th * .6, bevelSize: th * .7, bevelSegments: 4, curveSegments: 100});
  g.rotateX(-Math.PI / 2); g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, uv = g.attributes.uv;
  const cx = (b.max.x + b.min.x) / 2, cz = (b.max.z + b.min.z) / 2, rx = (b.max.x - b.min.x) / 2, rz = (b.max.z - b.min.z) / 2;
  for (let i = 0; i < uv.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i); uv.setXY(i, (x - b.min.x) / (2 * rx), (z - b.min.z) / (2 * rz));
    const q = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2, k = Math.sqrt(Math.max(0, 1 - q));
    let ny = y; if (puff) ny += y > b.max.y * .5 ? puff * k : -puff * .25 * k;
    if (rim && y > 0.01 && Math.sqrt(q) > .82) ny += rim * Math.sin(Math.min(1, (Math.sqrt(q) - .82) / .18) * Math.PI * .9);
    p.setY(i, ny);
  }
  g.computeVertexNormals();
  const t = bakeTexture(KINDS[kind] ? kind : 'tortilla', s * 13 + 1);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map: t, bumpMap: t, bumpScale: 1, roughness: .9}));
  m.castShadow = m.receiveShadow = true; return m;
}
export function stack(n, R, kind, gap = 0.05, opts = {}) {
  const gr = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = flatbread(R, kind, {...opts, s: i + 1, th: opts.th || 0.025}); b.position.set(Math.sin(i * 2.3) * .03, i * gap, Math.cos(i * 1.7) * .03); b.rotation.y = i * 1.1; gr.add(b); }
  return gr;
}

/* a tortilla that folds over a line through its centre; fold(a) sets the angle, 0 flat to about 2.6 folded */
export function foldingTortilla(R, kind = 'tortilla') {
  const seg = 120, g = new THREE.PlaneGeometry(R * 2, R * 2, seg, seg); g.rotateX(-Math.PI / 2);
  const base = g.attributes.position.array.slice();
  const t = bakeTexture(kind, 5);
  const mask = canvasTex(512, 512, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff'; c.beginPath();
    for (let k = 0; k <= 120; k++) { const a = k / 120 * Math.PI * 2, r = 250 * (1 + .018 * Math.sin(a * 5 + 3) + .012 * Math.sin(a * 11 + 6)); k ? c.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r) : c.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } c.fill(); });
  mask.colorSpace = THREE.NoColorSpace;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map: t, bumpMap: t, bumpScale: 1, roughness: .9, alphaMap: mask, alphaTest: .5, side: THREE.DoubleSide}));
  m.castShadow = m.receiveShadow = true;
  const rb = R * 0.11;
  m.userData.fold = (A) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2]; let nx = x, ny = 0.012;
      if (x > 0 && A > 0.001) { const arc = rb * A; if (x <= arc) { const ph = x / rb; nx = rb * Math.sin(ph); ny += rb * (1 - Math.cos(ph)); } else { nx = rb * Math.sin(A) + (x - arc) * Math.cos(A); ny += rb * (1 - Math.cos(A)) + (x - arc) * Math.sin(A); } }
      p.setXYZ(i, nx, ny, z);
    }
    p.needsUpdate = true; g.computeVertexNormals();
  };
  m.userData.fold(0); return m;
}

/* A stage: renderer, studio, resize, a pause when off screen, drag to turn a group, one still frame under reduced motion.
   build(ctx) adds the scene and returns {tick(t, dt), ...api}. */
export function mountStage(el, build, {fov = 30, onError, drag = true, span = 4, key, env} = {}) {
  const reduce = reduceMotion();
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  if (onError) renderer.debug.onShaderError = () => onError();
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); studio(renderer, scene, {span, key, env});
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.05, 120);
  const turn = new THREE.Group(); scene.add(turn);
  const ctx = {THREE, scene, cam, turn, renderer, reduce, draw: () => draw()};
  const api = build(ctx) || {};
  let yaw = 0, tYaw = 0, dragging = false, lx = 0, moved = 0;
  const cvs = renderer.domElement;
  if (drag) {
    cvs.style.cursor = 'grab';
    cvs.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lx = e.clientX; cvs.style.cursor = 'grabbing'; });
    addEventListener('pointerup', () => { if (dragging) { dragging = false; cvs.style.cursor = 'grab'; } });
    cvs.addEventListener('pointermove', (e) => { if (!dragging) return; moved += Math.abs(e.clientX - lx); tYaw = Math.max(-1.2, Math.min(1.2, tYaw + (e.clientX - lx) * 0.008)); lx = e.clientX; if (reduce) draw(); });
  }
  function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cvs.style.cssText += ';width:100%;height:100%;display:block;touch-action:pan-y'; cam.aspect = w / h; api.resize?.(w / h); cam.updateProjectionMatrix(); }
  let clock = 0, last = performance.now(), visible = true, paused = false;
  function draw() { yaw += (tYaw - yaw) * (reduce ? 1 : 0.1); turn.rotation.y = yaw; api.tick?.(clock, 0); renderer.render(scene, cam); }
  new ResizeObserver(() => { size(); draw(); }).observe(el); size();
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(el);
  function loop(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (visible && !paused) { clock += dt; yaw += (tYaw - yaw) * 0.1; turn.rotation.y = yaw; api.tick?.(clock, dt); renderer.render(scene, cam); } requestAnimationFrame(loop); }
  if (reduce) { api.still?.(); draw(); } else requestAnimationFrame(loop);
  return Object.assign(api, {canvas: cvs, draw, get moved() { return moved; }, pause() { paused = true; }, resume() { paused = false; last = performance.now(); }});
}

export const easeOut = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * (dt || 1 / 60)));
