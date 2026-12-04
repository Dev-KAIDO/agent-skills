// Motor, in process: a 4.64 s reel of the code-built motor in three looks, on the beat sheet
// of a "3D motion in process" reference (see references/reading-a-reference.md).
//   0.00 coral   slow turn, then a push-in that accelerates into the cut
//   0.88 mono    high-key low angle, fast crane up; floor dims to a spot
//   1.50 finish  five paint swaps with a scan line, glass slabs slide in and out, floor floods
//   3.10 wire    lines draw on top-down, break into dust, re-form, pull back, red arc
//   4.36 coral   solid materialises over the wire while the stepped box builds; lands on frame 1
// ?t=2.3 freezes the reel, ?still=coral|mono|finish|wire holds a pose.
// window.__reel.render(t) renders any instant; frame-capture's recorder calls window.__recordFrame.
import * as THREE from 'three';
import { E, ramp, CameraTrack, studioEnv, Mirror, studioTiles, gridLines, lightBox, solidsOf, wireframe, pointCloud,
  finishSweep, materialize, slabStack, drawingTexture, drawSection, reelComposer } from '../reel.js';
import { buildMotor } from './motor.js';

const W = 1080, H = 1350, Q = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const fit = () => { stage.style.transform = `scale(${Math.min(innerWidth / W, innerHeight / H)})`; };
addEventListener('resize', fit); fit();

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.01, 40);
const { motor, paint } = buildMotor(); scene.add(motor);
const solids = solidsOf(motor);

// light and environments
const ENV = { coral: studioEnv(renderer, 'coral'), mono: studioEnv(renderer, 'mono') };
const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(0.4, 1.7, 0.6); key.target.position.set(0, 0.1, 0);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -0.6, right: 0.6, top: 0.6, bottom: -0.6, near: 0.2, far: 4 });
key.shadow.bias = -0.0003; key.shadow.normalBias = 0.004;
scene.add(key, key.target);
const catcher = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.5, depthWrite: false }));
catcher.position.y = 0.001; catcher.receiveShadow = true; scene.add(catcher);

// floors share one mirror pass
const mirror = new Mirror(renderer);
const box = lightBox({ x0: -0.5, x1: 0.7, z0: -0.33, z1: 0.6, h: 0.5,
  cards: [{ wall: 'back', at: [0.2, 0.41], size: [0.14, 0.09] }, { wall: 'back', at: [0.83, 0.29], size: [0.11, 0.11] }, { wall: 'side', at: [0.45, 0.43], size: [0.13, 0.08] }, { wall: 'side', at: [0.88, 0.07], size: [0.15, 0.13] }] });
const coralFloor = new THREE.Mesh(box.floorShape, mirror.material({ colorA: [0.78, 0.13, 0.15], colorB: [0.42, 0.04, 0.06], pool: [0.05, 1.05, 0], reflect: 0.34 }));
box.group.add(coralFloor); scene.add(box.group);
const studio = new THREE.Group(); scene.add(studio);
const tileFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2),
  mirror.material({ mode: 'texture', map: studioTiles({ text: ['MTR-132M // 7.5 kW', 'IP55  IE3  4P', '>> BAY 03 _'] }), tile: 1.2, colorA: [0.55, 0.55, 0.57], pool: [0.08, 0.9, 0.05], reflect: 0.4, blur: 1.6, fade: 3.5 }));
const grid = gridLines({ step: 0.4, reach: 3, posts: [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.6], [1, -0.8]], top: 1.05 });
studio.add(tileFloor, grid);
mirror.hide(coralFloor, tileFloor, grid, catcher);

// breakdown: wireframe + point cloud; materialise clips the solid against the wire
const wf = wireframe(solids, { from: [0, 1, 0], axis: [1, 0, 0] });
const pc = pointCloud(solids, { count: 32000, size: 0.5, spread: 0.9, pixelRatio: renderer.getPixelRatio() });
const breakdown = new THREE.Group(); breakdown.add(wf.group, pc.points); scene.add(breakdown);
const mat = materialize(solids, { axis: [1, 0, 0] });
mirror.hide(breakdown);

// paint options, swapped by a scan line from the drive end back
const FIN = [
  { color: '#4a7397', metalness: 0.25, roughness: 0.42 },  // factory blue
  { color: '#151618', metalness: 0.3, roughness: 0.5 },    // black
  { color: '#a4161a', metalness: 0.25, roughness: 0.35 },  // traffic red
  { color: '#e9e7e1', metalness: 0.1, roughness: 0.4 },    // white
  { color: '#d9621c', metalness: 0.2, roughness: 0.38 },   // safety orange
  { color: '#4a4e54', metalness: 0.6, roughness: 0.38 },   // graphite
];
const fin = finishSweep(paint, { axis: [1, 0, 0], width: 0.008 });
const SWAPS = [1.56, 1.82, 2.08, 2.34, 2.6];
function finishAt(t) {
  let j = -1; SWAPS.forEach((s, i) => { if (t >= s) j = i; });
  if (j < 0) return fin.set(FIN[0]);
  fin.sweep(FIN[j], FIN[j + 1], (t - SWAPS[j]) / 0.11, [0.36, -0.27]);
}

// glass slabs with section drawings
const tex = [
  drawingTexture((g) => { g.font = '600 34px Menlo, monospace'; g.fillText('MTR / 132M', 40, 70); g.font = '24px Menlo, monospace';
    [['POWER', '7.5 kW'], ['SPEED', '1460 rpm'], ['POLES', '4'], ['IP', '55']].forEach(([k, v], i) => { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(k, 40, 140 + i * 74); g.fillStyle = '#fff'; g.fillText(v, 40, 170 + i * 74); });
    drawSection(g, 384, 690, 230); }),
  drawingTexture((g) => { g.fillText('SECTION A-A', 40, 70); drawSection(g, 384, 520, 300, { dots: [[0.62, 12], [0.55, 22]] }); g.fillText('STATOR / ROTOR', 40, 990); }),
  drawingTexture((g) => { g.fillText('END SHIELD', 40, 70); drawSection(g, 384, 520, 300, { rings: [[1, 0.95], [0.5, 0.8], [0.28, 0.9], [0.12, 0.9]], dots: [[0.9, 4]] }); g.fillText('SCALE 1:2', 40, 990); }),
  drawingTexture((g) => { g.fillText('FAN 10 BLADE', 40, 70); drawSection(g, 384, 520, 300, { rings: [[1, 0.9], [0.55, 0.7], [0.25, 0.9]], dots: [[0.4, 10]] }); g.fillText('COOLING IC411', 40, 990); }),
];
const slabs = slabStack(tex, { size: [0.3, 0.4], base: [-0.06, 0.24, -0.5], ry: -0.3, step: [0.038, 0, -0.03], slide: [0.77, 0, -0.64], distance: 0.9 });
scene.add(slabs.group); mirror.hide(slabs.group);

const post = reelComposer(renderer, scene, camera, W, H);

// camera: orbit keys, speed ramps, hard cuts; the last key equals the first so the loop is seamless
const A0 = { az: 32, el: -3, d: 1.45, target: [0.03, 0.15, 0], fov: 30 };
const track = new CameraTrack([
  { t: 0, ...A0, ease: 'lin' },
  { t: 0.56, az: 41, el: -2.4, d: 1.38, target: [0.03, 0.15, 0], fov: 30, ease: 'in3' },
  { t: 0.88, az: 68, el: 0.5, d: 0.62, target: [0.16, 0.14, 0.02], fov: 30, ease: 'cut' },
  { t: 0.88, az: 92, el: 1.5, d: 0.85, target: [0.02, 0.12, 0], fov: 33, ease: 'out3' },
  { t: 1.5, az: 48, el: 31, d: 1.75, target: [-0.02, 0.08, 0], fov: 30, ease: 'lin' },
  { t: 3.1, az: 57, el: 29, d: 1.65, target: [-0.02, 0.08, 0], fov: 30, ease: 'cut' },
  { t: 3.1, az: 24, el: -16, d: 0.5, target: [0.1, 0.24, 0.02], fov: 38, ease: 'lin' },
  { t: 3.86, az: 38, el: -11, d: 0.46, target: [0.08, 0.2, 0.02], fov: 38, ease: 'io3' },
  { t: 4.36, az: 28, el: 3, d: 1.2, target: [0.02, 0.15, 0], fov: 32, ease: 'out2' },
  { t: 4.64, ...A0, ease: 'cut' },
]);
const TOTAL = 4.64;

// HUD
const codeEl = document.querySelector('.code'), bigEl = document.querySelector('.big'), arc = document.getElementById('redarc');
const CODE = `for coil in motor.stator.coils:     # 24\n    coil.turns = 38\nrotor = Cage(bars=22, skew=0.12)\nmotor.fit(airgap=0.0005)_`;
const typeCode = (k) => { codeEl.innerHTML = CODE.slice(0, Math.floor(CODE.length * k)).replace(/_$/, '').replace('38', '<b class="hot">38</b>') + '<span class="cur"></span>'; };
const typeBig = (k) => { const s = 'M13 2M 4P'; bigEl.textContent = s.slice(0, Math.ceil(s.length * k)); };
const anchors = [...document.querySelectorAll('[data-anchor]')].map((el) => ({ el, p: new THREE.Vector3(...el.dataset.anchor.split(',').map(Number)) }));

function look(name) {
  if (stage.dataset.look !== name) stage.dataset.look = name;
  const solid = name !== 'wire';
  solids.forEach((m) => (m.visible = solid)); catcher.visible = solid;
  box.group.visible = name === 'coral'; studio.visible = name === 'mono'; breakdown.visible = name === 'wire'; slabs.group.visible = false;
  scene.environment = name === 'coral' ? ENV.coral : ENV.mono; scene.environmentIntensity = name === 'coral' ? 0.9 : 1;
  key.intensity = name === 'coral' ? 1.5 : 2; catcher.material.opacity = name === 'coral' ? 0.42 : 0.6;
  if (name === 'coral') { post.set({ uSat: 1, uCon: 1.04, uVig: 0.25, uGrain: 0.028 }); Object.assign(post.bloom, { strength: 0.22, threshold: 0.95, radius: 0.55 }); }
  if (name === 'mono') { post.set({ uSat: 0, uCon: 1.12, uVig: 0.42, uGrain: 0.035 }); Object.assign(post.bloom, { strength: 0.25, threshold: 0.88, radius: 0.55 }); }
  if (name === 'wire') { post.set({ uSat: 0, uCon: 1, uVig: 0.2, uGrain: 0.04 }); Object.assign(post.bloom, { strength: 0.55, threshold: 0, radius: 0.4 }); }
}
function reset() {
  fin.set(FIN[0]); mat.set(null); wf.clip(null); wf.reveal(1.2); wf.opacity(0.82); pc.clip(null); pc.reveal(1.2); pc.dissolve(0); pc.opacity(0.3);
  wf.occluder.visible = false; pc.points.visible = true; box.build(1); box.bright(1);
  coralFloor.material.uniforms.uGain.value = 1; tileFloor.material.uniforms.uGain.value = 1; tileFloor.material.uniforms.uPool.value.y = 0.9;
  slabs.place([0, 0, 0, 0]); typeCode(1); typeBig(1); arc.style.strokeDashoffset = '0';
}

function render(tt) {
  const t = ((tt % TOTAL) + TOTAL) % TOTAL;
  reset(); track.apply(camera, t);
  if (t < 0.88) look('coral');
  else if (t < 3.1) {
    look('mono');
    const u = tileFloor.material.uniforms, hi = 1 - ramp(t, 0.88, 1.32, 'out2'), flash = ramp(t, 2.84, 3.1, 'in2');
    u.uGain.value = 1 + 1.1 * hi + 0.9 * flash; u.uPool.value.y = 0.9 + 1.4 * hi + 1 * flash;
    post.set({ uSat: ramp(t, 1.42, 1.6) });
    finishAt(t);
    slabs.group.visible = t > 1.6;
    slabs.place([0, 1, 2, 3].map((k) => Math.max(1 - ramp(t, 1.64 + k * 0.05, 1.94 + k * 0.05, 'out3'), ramp(t, 2.84 + k * 0.03, 3.04 + k * 0.03, 'in3'))));
  } else if (t < 4.36) {
    look('wire');
    const rv = ramp(t, 3.1, 3.44, 'out2') * 1.15; wf.reveal(rv); pc.reveal(rv);
    const d = ramp(t, 3.46, 3.8, 'io3') * (1 - ramp(t, 3.86, 4.2, 'io3'));
    pc.dissolve(d); pc.opacity(0.26 + 0.24 * d); wf.opacity(0.82 - 0.7 * d);
    typeCode(ramp(t, 3.24, 4.1)); typeBig(ramp(t, 3.3, 3.62));
    arc.style.strokeDashoffset = String(700 * (1 - ramp(t, 3.98, 4.3, 'out2')));
  } else {
    look('coral');
    breakdown.visible = true; pc.points.visible = false; wf.occluder.visible = true;
    const s = 0.36 - 0.63 * ramp(t, 4.36, 4.47, 'out2');
    mat.set(s); wf.clip(s);
    box.build(ramp(t, 4.36, 4.54)); box.bright(0.3 + 0.7 * ramp(t, 4.4, 4.62, 'out2'));
    coralFloor.material.uniforms.uGain.value = 0.35 + 0.65 * ramp(t, 4.38, 4.6, 'out2');
  }
  post.set({ uSeed: (tt * 60) % 97 });
  for (const a of anchors) { const v = a.p.clone().project(camera); a.el.style.left = ((v.x + 1) / 2 * W - 52) + 'px'; a.el.style.top = ((1 - v.y) / 2 * H) + 'px'; }
  mirror.render(scene, camera);
  post.render();
}

const STILLS = { coral: 0.3, mono: 1.4, finish: 2.2, wire: 3.95 };
window.__reel = { TOTAL, render };
window.__recordFrame = (t) => render(t);
if (Q.has('still')) render(STILLS[Q.get('still')] ?? 0);
else if (Q.has('t')) render(+Q.get('t'));
// under frame-capture (window.__recording) the recorder owns time through __recordFrame; a free-running
// loop would repaint every frame afterwards with its own clock, which includes the recorder's warm-up
else if (!window.__recording) { const t0 = performance.now(); const loop = () => { render((performance.now() - t0) / 1000); requestAnimationFrame(loop); }; loop(); }
