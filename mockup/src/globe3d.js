// A dotted globe in three.js with Signature's two bakeries, the UK and Nashik, joined by an arc.
// Drag to turn; focus(name) turns the globe to a bakery. GSAP drives the turns and the pin pulses.
import * as THREE from 'three';
import {gsap} from 'gsap';
import DOTS from './land-dots.json';
import {studio, shadowFloor} from './studio3d.js';

const C = {leaf: '#294519', green: '#5C943D', orange: '#F58126', paper: '#F2E6CC', ink: '#14130F'};
export const PLACES = {
  uk: {lat: 52.6, lon: -1.6, label: 'UK bakery'},
  nashik: {lat: 20.0, lon: 73.8, label: 'Nashik bakery'},
};

function toVec(lat, lon, r = 1) {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

export function mountGlobe(el, {onError} = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  if (onError) renderer.debug.onShaderError = () => onError();
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0.25, 4.6); cam.lookAt(0, -0.08, 0);
  studio(renderer, scene, {span: 2, key: [-4, 5, 3], env: 0.6});
  shadowFloor(scene, 0.2, -1.12);

  const globe = new THREE.Group(); scene.add(globe);
  // the paper sphere, a touch smaller than the dots
  // matte clay, lit from the side; it casts a soft shadow on the ground below
  const clay = new THREE.Mesh(new THREE.SphereGeometry(0.985, 96, 64), new THREE.MeshStandardMaterial({color: '#EADCBF', roughness: 0.95}));
  clay.castShadow = true; globe.add(clay);

  // land: one instanced dot per point
  const n = DOTS.length / 2;
  const dot = new THREE.CylinderGeometry(0.0105, 0.012, 0.022, 6); dot.rotateX(Math.PI / 2);
  const dots = new THREE.InstancedMesh(dot, new THREE.MeshStandardMaterial({color: '#cdb68a', roughness: 0.9}), n);
  const m = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const p = toVec(DOTS[i * 2] / 10, DOTS[i * 2 + 1] / 10, 1.001);
    m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2)); m.updateMatrix(); dots.setMatrixAt(i, m.matrix);
  }
  globe.add(dots);

  // the two bakeries: a pin and a ring that pulses
  const pins = {};
  for (const [k, pl] of Object.entries(PLACES)) {
    const p = toVec(pl.lat, pl.lon, 1.0);
    const g = new THREE.Group(); g.position.copy(p); g.lookAt(p.clone().multiplyScalar(2));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), new THREE.MeshStandardMaterial({color: C.ink}));
    stem.visible = false;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), new THREE.MeshStandardMaterial({color: C.orange, emissive: C.orange, emissiveIntensity: 1.2, roughness: 0.4}));
    head.position.z = 0.02; g.add(head);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.04, 40), new THREE.MeshBasicMaterial({color: C.orange, transparent: true, opacity: 0.9, side: THREE.DoubleSide}));
    ring.position.z = 0.004; g.add(ring);
    globe.add(g); pins[k] = {g, ring, head};
    if (!reduce) gsap.to(ring.scale, {x: 3.2, y: 3.2, duration: 1.8, repeat: -1, ease: 'power2.out', delay: k === 'uk' ? 0.9 : 0});
    if (!reduce) gsap.to(ring.material, {opacity: 0, duration: 1.8, repeat: -1, ease: 'power2.out', delay: k === 'uk' ? 0.9 : 0});
  }

  // the arc between them, drawn on as it loads, with a spark that travels along it
  const a = toVec(PLACES.uk.lat, PLACES.uk.lon), b = toVec(PLACES.nashik.lat, PLACES.nashik.lon);
  const mid = a.clone().add(b).normalize().multiplyScalar(1.42);
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const tube = new THREE.TubeGeometry(curve, 96, 0.005, 8, false);
  const arcMat = new THREE.MeshStandardMaterial({color: C.orange, emissive: C.orange, emissiveIntensity: 0.9});
  const arc = new THREE.Mesh(tube, arcMat); globe.add(arc);
  const total = tube.index.count; tube.setDrawRange(0, reduce ? total : 0);
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshBasicMaterial({color: '#ffd29e'})); globe.add(spark);
  const st = {draw: reduce ? 1 : 0, t: 0};
  if (!reduce) {
    gsap.to(st, {draw: 1, duration: 2.2, delay: 0.6, ease: 'power2.inOut'});
    gsap.to(st, {t: 1, duration: 2.6, repeat: -1, ease: 'sine.inOut', yoyo: true, delay: 2.8});
  }

  // turning: GSAP tweens the target angles, the frame eases toward them
  const rot = {y: -1.2, x: 0.25};
  let spin = !reduce, drag = false, lx = 0, ly = 0;
  const faceY = (lon) => -((lon + 90) * Math.PI / 180);
  const cvs = renderer.domElement; cvs.style.cursor = 'grab'; cvs.style.touchAction = 'pan-y';
  cvs.addEventListener('pointerdown', (e) => { drag = true; spin = false; lx = e.clientX; ly = e.clientY; cvs.style.cursor = 'grabbing'; gsap.killTweensOf(rot); });
  addEventListener('pointerup', () => { if (drag) { drag = false; cvs.style.cursor = 'grab'; } });
  cvs.addEventListener('pointermove', (e) => {
    if (!drag) return;
    rot.y += (e.clientX - lx) * 0.008; rot.x = Math.max(-0.6, Math.min(0.9, rot.x + (e.clientY - ly) * 0.005)); lx = e.clientX; ly = e.clientY;
    if (reduce) draw();
  });

  function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); renderer.domElement.style.cssText += ';width:100%;height:100%;display:block'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(() => { size(); draw(); }).observe(el); size();
  function draw() {
    globe.rotation.set(rot.x, rot.y, 0);
    tube.setDrawRange(0, Math.floor(total * st.draw / 3) * 3);
    spark.visible = st.draw > 0.99; spark.position.copy(curve.getPoint(st.t));
    renderer.render(scene, cam);
  }
  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(el);
  gsap.ticker.add(() => { if (!visible || reduce) return; if (spin && !drag) rot.y += 0.0018; draw(); });
  rot.y = faceY(30); draw();

  return {
    canvas: cvs,
    focus(name) {
      const pl = PLACES[name]; if (!pl) { spin = !reduce; return; }
      spin = false;
      // the shortest way round to the bakery's longitude
      let to = faceY(pl.lon); const two = Math.PI * 2; to += Math.round((rot.y - to) / two) * two;
      gsap.to(rot, {y: to, x: pl.lat * Math.PI / 180 * 0.8, duration: reduce ? 0 : 1.4, ease: 'power3.inOut', onUpdate: () => reduce && draw(), onComplete: draw});
      if (!reduce) gsap.fromTo(pins[name].head.scale, {x: 1, y: 1, z: 1}, {x: 1.8, y: 1.8, z: 1.8, duration: 0.35, yoyo: true, repeat: 1, ease: 'power2.out'});
    },
  };
}
