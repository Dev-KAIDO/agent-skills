// reel.js: building blocks for a "3D motion in process" product reel in three.js (r169).
// One model, several render looks, cut together on a beat sheet. Every piece is driven by
// time, so a page can render any instant on demand: render(t) for recording, stills and checks.
//
//   Timeline   E, ramp, CameraTrack        easing curves and orbit camera keys with cuts
//   Look dev   studioEnv, Mirror, studioTiles, lightBox, gridLines, reelComposer
//   Effects    wireframe, pointCloud, finishSweep, materialize, slabStack, drawingTexture
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const vec = (a) => (a && a.isVector3 ? a.clone() : V3(...a));

// ------------------------------------------------------------------ timeline
export const E = {
  lin: (t) => t, in2: (t) => t * t, in3: (t) => t * t * t,
  out2: (t) => 1 - (1 - t) * (1 - t), out3: (t) => 1 - Math.pow(1 - t, 3),
  io2: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  io3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  sine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
};
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
/** 0 before a, 1 after b, eased in between. */
export const ramp = (t, a, b, ease = 'lin') => E[ease](clamp01((t - a) / (b - a)));

/**
 * Orbit camera keys. Each key: { t, az, el, d, target: [x, y, z], fov, ease }.
 * az is degrees around the target (0 = +x, 90 = +z), el is degrees above the target's height.
 * `ease` shapes the span to the next key; ease: 'cut' holds the key, and a following key at the
 * same t makes a hard cut. Interpolating angles (not positions) is what makes moves read as orbits.
 */
export class CameraTrack {
  constructor(keys) { this.keys = keys; }
  sample(t) {
    const K = this.keys; let i = 0;
    while (i < K.length - 2 && t >= K[i + 1].t) i++;
    const a = K[i], b = K[i + 1] || a;
    const f = E[a.ease] && b.t > a.t ? E[a.ease](clamp01((t - a.t) / (b.t - a.t))) : 0;
    const L = (p, q) => p + (q - p) * f;
    return { az: L(a.az, b.az), el: L(a.el, b.el), d: L(a.d, b.d), fov: L(a.fov, b.fov), target: a.target.map((v, j) => L(v, b.target[j])) };
  }
  apply(camera, t) {
    const s = this.sample(t), az = THREE.MathUtils.degToRad(s.az), el = THREE.MathUtils.degToRad(s.el), [x, y, z] = s.target;
    camera.position.set(x + s.d * Math.cos(el) * Math.cos(az), y + s.d * Math.sin(el), z + s.d * Math.cos(el) * Math.sin(az));
    camera.lookAt(x, y, z); camera.fov = s.fov; camera.updateProjectionMatrix();
    return s;
  }
}

// ------------------------------------------------------------------ image-based light
function gradientDome(s, stops, gain) {
  const g = new THREE.SphereGeometry(20, 64, 32), p = g.attributes.position, col = [];
  const C = stops.map(([y, c]) => [y, new THREE.Color(...c)]);
  for (let i = 0; i < p.count; i++) {
    const v = V3(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    let c = C[C.length - 1][1].clone();
    for (let k = 0; k < C.length - 1; k++) if (v.y >= C[k][0] && v.y <= C[k + 1][0]) c = C[k][1].clone().lerp(C[k + 1][1], (v.y - C[k][0]) / (C[k + 1][0] - C[k][0]));
    if (gain) c.multiplyScalar(gain(v));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
}
function softbox(s, w, h, pos, rgb) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb), side: THREE.DoubleSide }));
  m.position.copy(pos); m.lookAt(0, 0.5, 0); s.add(m);
}
/**
 * PMREM environments for the two studio looks.
 *   'mono'  dark room, white strip softboxes: crisp highlight lines on metal.
 *   'coral' a coral box open towards `open` (the camera side), dimmed and desaturated so that
 *           silver stays silver with a warm cast instead of turning rose gold.
 */
export function studioEnv(renderer, preset = 'mono', { open = [0.7, 0, 0.7] } = {}) {
  const s = new THREE.Scene(), o = vec(open).normalize();
  if (preset === 'coral') {
    gradientDome(s, [[-1, [0.22, 0.1, 0.1]], [-0.05, [0.55, 0.3, 0.29]], [0.2, [0.85, 0.62, 0.56]], [0.55, [0.32, 0.24, 0.22]], [1, [0.16, 0.15, 0.15]]],
      (v) => THREE.MathUtils.smoothstep(-(v.x * o.x + v.z * o.z), -0.45, 0.3) * 0.97 + 0.03);
    softbox(s, 6, 3, V3(0.2, 6, 0.3), [3.2, 3.1, 3.05]);
    softbox(s, 3.2, 2.6, V3(o.x * 7.5, 1.4, o.z * 7.5), [1.35, 1.3, 1.28]);
    softbox(s, 0.6, 4, V3(2.5, 2.2, 6), [2.2, 2.15, 2.1]);
  } else {
    gradientDome(s, [[-1, [0.02, 0.02, 0.02]], [0, [0.05, 0.05, 0.05]], [1, [0.12, 0.12, 0.12]]]);
    softbox(s, 8, 1.2, V3(0, 6, 0), [6, 6, 6]);
    softbox(s, 1, 5, V3(5, 2.5, 3.5), [3.4, 3.4, 3.4]);
    softbox(s, 1, 5, V3(-4.5, 2.5, -3), [1.6, 1.6, 1.6]);
    softbox(s, 0.5, 6, V3(1.5, 2, -6), [2.6, 2.6, 2.6]);
  }
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(s, 0.015).texture; pm.dispose();
  return tex;
}

// ------------------------------------------------------------------ planar reflection
/**
 * One mirror pass shared by every reflective floor at y = 0. A virtual camera mirrored through
 * the floor renders the scene (lighting stays correct, unlike mirroring the geometry) into a
 * render target at 1/scale size; each floor samples it with a projective lookup and a blur.
 *
 *   const mirror = new Mirror(renderer);
 *   const floor = new THREE.Mesh(geo, mirror.material({ mode: 'texture', map: studioTiles() }));
 *   mirror.hide(floor, grid);                      // never reflect the floor itself or overlays
 *   every frame: mirror.render(scene, camera); then the main render
 */
export class Mirror {
  constructor(renderer, { scale = 3 } = {}) {
    this.renderer = renderer; this.scale = scale; this.hidden = new Set(); this.mats = [];
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    this.cam = new THREE.PerspectiveCamera(); this.texMat = new THREE.Matrix4(); this.size = new THREE.Vector2();
    this.resize();
  }
  hide(...objs) { objs.forEach((o) => this.hidden.add(o)); }
  resize() {
    this.renderer.getDrawingBufferSize(this.size);
    this.rt.setSize(Math.max(4, Math.round(this.size.x / this.scale)), Math.max(4, Math.round(this.size.y / this.scale)));
    this.mats.forEach((m) => m.uniforms.uTexel.value.set(this.scale / this.size.x, this.scale / this.size.y));
  }
  /**
   * mode 'gradient': colour from colorA at the pool centre to colorB at the edge.
   * mode 'texture' : `map` tiled every `tile` metres (alpha = gloss), lit by a pool of light.
   * pool = [x, radius, z]. gain scales everything (flash a floor bright, fade it in).
   */
  material({ mode = 'gradient', map = null, tile = 4.8, colorA = [0.78, 0.13, 0.15], colorB = [0.42, 0.04, 0.06], pool = [0, 3.6, 0], reflect = 0.4, blur = 1.5, fade = 30, gain = 1 } = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        tRefl: { value: this.rt.texture }, uTexMat: { value: this.texMat }, uTexel: { value: new THREE.Vector2(this.scale / this.size.x, this.scale / this.size.y) },
        uRefl: { value: reflect }, uBlur: { value: blur }, tTile: { value: map }, uTile: { value: tile }, uMode: { value: mode === 'texture' ? 1 : 0 },
        cA: { value: new THREE.Color(...colorA) }, cB: { value: new THREE.Color(...colorB) }, uPool: { value: V3(...pool) }, uFade: { value: fade }, uGain: { value: gain },
      },
      vertexShader: /* glsl */`uniform mat4 uTexMat; varying vec3 vW; varying vec4 vProj;
        void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vProj = uTexMat * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */`uniform sampler2D tRefl, tTile; uniform vec2 uTexel; uniform float uRefl, uBlur, uTile, uFade, uGain; uniform int uMode;
        uniform vec3 cA, cB, uPool; varying vec3 vW; varying vec4 vProj;
        void main(){
          vec2 uv = vProj.xy / vProj.w; vec3 r = vec3(0.0); float tw = 0.0;
          for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) {
            vec2 o = vec2(float(i), float(j)); float w = exp(-dot(o, o) / 7.0);
            r += texture2D(tRefl, uv + o * uBlur * uTexel).rgb * w; tw += w; }
          r /= tw;
          float d = length(vW.xz - uPool.xz); vec3 base; float gloss = 1.0;
          if (uMode == 0) base = mix(cA, cB, smoothstep(0.0, uPool.y, d));
          else { vec4 t = texture2D(tTile, vW.xz / uTile + 0.5); base = t.rgb * cA * mix(0.12, 1.25, exp(-d * d / (uPool.y * uPool.y))); gloss = mix(0.35, 1.0, t.a); }
          float fade = 1.0 - smoothstep(uFade * 0.55, uFade, length(vW.xz));
          gl_FragColor = vec4((base + r * uRefl * gloss * fade) * uGain, 1.0);
        }`,
    });
    this.mats.push(m);
    return m;
  }
  render(scene, camera) {
    const r = this.renderer, c = this.cam;
    camera.updateMatrixWorld();
    const p = V3().setFromMatrixPosition(camera.matrixWorld), d = V3(); camera.getWorldDirection(d);
    const up = V3(0, 1, 0).applyQuaternion(camera.quaternion);
    c.position.set(p.x, -p.y, p.z); c.up.set(up.x, -up.y, up.z); c.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z);
    c.fov = camera.fov; c.aspect = camera.aspect; c.near = camera.near; c.far = camera.far; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.texMat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const was = [...this.hidden].map((o) => [o, o.visible]); was.forEach(([o]) => (o.visible = false));
    const bg = scene.background; scene.background = null;
    r.setRenderTarget(this.rt); r.setClearColor(0x000000, 1); r.clear(); r.render(scene, c); r.setRenderTarget(null);
    scene.background = bg; was.forEach(([o, v]) => (o.visible = v));
  }
}

/** Studio floor tiles: n x n tiles with grout, cross marks, perforated plates and stencilled text. Alpha = gloss. */
export function studioTiles({ n = 6, px = 2048, text = [], seed = 7 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), T = px / n;
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 66 + Math.floor(rnd() * 14); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * T, j * T, T, T);
    const k = (i * 7 + j * 3) % 5;
    if (k === 1 || k === 3) { g.fillStyle = 'rgba(150,150,150,0.9)'; const st = T / 15.9;
      for (let a = 0; a < 15; a++) for (let b = 0; b < 15; b++) if ((a + b + i) % (k === 1 ? 2 : 3) === 0) { g.beginPath(); g.arc(i * T + st * (a + 0.7), j * T + st * (b + 0.7), st * 0.15, 0, 7); g.fill(); } }
  }
  g.fillStyle = '#101010'; for (let i = 0; i <= n; i++) { g.fillRect(i * T - 3, 0, 6, px); g.fillRect(0, i * T - 3, px, 6); }
  g.strokeStyle = 'rgba(210,210,210,0.85)'; g.lineWidth = 3;
  for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { const x = i * T, y = j * T; g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.moveTo(x, y - 16); g.lineTo(x, y + 16); g.stroke(); }
  g.fillStyle = 'rgba(230,230,230,0.92)'; g.font = `600 ${Math.round(px / 68)}px Menlo, monospace`;
  text.forEach((line, i) => g.fillText(line, (n - 2) * T + 30, (n / 2) * T + 60 + i * px / 51));
  const id = g.getImageData(0, 0, px, px), d = id.data;
  for (let i = 0; i < d.length; i += 4) d[i + 3] = d[i] < 30 || d[i] > 120 ? 70 : 255;
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Thin white lines that turn the studio into an open viewport: floor seams every `step`, verticals, a ceiling frame. */
export function gridLines({ step = 1.6, reach = 9, posts = [], top = 4.2, opacity = 0.42 } = {}) {
  const p = [];
  for (let x = -reach; x <= reach + 1e-6; x += step) p.push(x, 0.004, -reach, x, 0.004, reach, -reach, 0.004, x, reach, 0.004, x);
  posts.forEach(([x, z]) => p.push(x, 0, z, x, top, z));
  for (let i = 0; i < posts.length - 1; i++) p.push(posts[i][0], top * 0.76, posts[i][1], posts[i + 1][0], top * 0.76, posts[i + 1][1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity, depthWrite: false }));
}

/**
 * The coral light box: a floor and two walls built from stepped columns plus darker cards,
 * graded deep red at the floor to peach at the top. build(k) pops blocks in (0..1) and
 * bright(v) fades from deep red (0) to the full gradient (1), for the stepped rebuild transition.
 */
export function lightBox({ x0, x1, z0, z1, back = [1, 1, 0.92, 0.92, 0.82, 0.73], side = [1, 1, 0.91, 0.82, 0.74], h = 2, cards = [], floor = null,
  lo = [0.62, 0.07, 0.09], mid = [0.95, 0.24, 0.22], hi = [1.12, 0.74, 0.58], hot = null } = {}) {
  const group = new THREE.Group(), blocks = [];
  const mk = (dark) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uH: { value: h }, uBright: { value: 1 }, uDark: { value: dark }, uLo: { value: V3(...lo) }, uMid: { value: V3(...mid) }, uHi: { value: V3(...hi) },
      uHot: { value: new THREE.Vector3(hot ? hot[0] : (x0 + x1) / 2 - (x1 - x0) * 0.15, hot ? hot[1] : z0, (x1 - x0) * 0.55) } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; uniform float uH, uBright, uDark; uniform vec3 uLo, uMid, uHi, uHot;
      void main(){
        float y = clamp(vW.y / uH, 0.0, 1.0);
        vec3 c = y < 0.5 ? mix(uLo, uMid, y / 0.5) : mix(uMid, uHi, pow((y - 0.5) / 0.5, 1.3));
        c *= 0.62 + 0.5 * exp(-pow(length(vW.xz - uHot.xy) / uHot.z, 2.0));
        c = mix(vec3(0.36, 0.03, 0.04) * (0.7 + 0.5 * y), c, uBright);
        gl_FragColor = vec4(c * (1.0 - 0.5 * uDark), 1.0);
      }`,
  });
  const wall = mk(0), card = mk(1);
  const add = (w, hh, pos, ry, m) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m); o.position.copy(pos); o.rotation.y = ry; group.add(o); blocks.push(o); };
  const wb = (x1 - x0) / back.length, ws = (z1 - z0) / side.length;
  back.forEach((f, i) => add(wb + 0.002, h * f, V3(x0 + wb * (i + 0.5), h * f / 2, z0), 0, wall));
  side.forEach((f, i) => add(ws + 0.002, h * f, V3(x0, h * f / 2, z0 + ws * (i + 0.5)), Math.PI / 2, wall));
  cards.forEach(({ wall: wl, at: [u, y], size: [w, hh] }) => wl === 'side'
    ? add(w, hh, V3(x0 + 0.004, y, z0 + (z1 - z0) * u), Math.PI / 2, card)
    : add(w, hh, V3(x0 + (x1 - x0) * u, y, z0 + 0.004), 0, card));
  if (floor) group.add(floor);
  const order = blocks.map((_, i) => i).sort((a, b) => ((a * 7919) % 13) - ((b * 7919) % 13));
  return {
    group, blocks, wall, card,
    build(k) { order.forEach((bi, n) => (blocks[bi].visible = k * order.length > n)); },
    bright(v) { wall.uniforms.uBright.value = v; card.uniforms.uBright.value = v; },
    floorShape: new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(x0, -z0), new THREE.Vector2(x1, -z0), new THREE.Vector2(x1, -z1), new THREE.Vector2(x0, -z1)])).rotateX(-Math.PI / 2),
  };
}

// ------------------------------------------------------------------ subject breakdown
/** Every visible Mesh and InstancedMesh under root, with world matrices current. */
export function solidsOf(root) {
  root.updateMatrixWorld(true);
  const out = []; root.traverse((o) => { if (o.isMesh && o.visible && !o.isPoints) out.push(o); });
  return out;
}
// one world-space geometry per part (an InstancedMesh contributes one per instance)
function parts(meshes) {
  const out = [], m4 = new THREE.Matrix4();
  for (const m of meshes) {
    if (m.isInstancedMesh) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); out.push({ mesh: m, matrix: m4.clone().premultiply(m.matrixWorld) }); }
    else out.push({ mesh: m, matrix: m.matrixWorld.clone() });
  }
  return out;
}
function boundsOf(meshes) { const b = new THREE.Box3(); meshes.forEach((m) => b.expandByObject(m)); return b; }
// 0 where the build starts (the `from` side of the bounds), 1 at the far side
function keyer(bounds, from) {
  const dir = vec(from).normalize().negate(), c = bounds.getCenter(V3()), half = bounds.getSize(V3()).multiplyScalar(0.5);
  const reach = Math.abs(dir.x) * half.x + Math.abs(dir.y) * half.y + Math.abs(dir.z) * half.z || 1;
  return (p) => clamp01(0.5 + p.clone().sub(c).dot(dir) / (2 * reach));
}

/**
 * Hidden-line wireframe that builds on part by part. Parts appear in order from the `from`
 * side (default: top first, like a drawing inked from the handlebars down), jittered so whole
 * parts pop rather than a hard line wiping; fresh lines flare (bloom catches them).
 *   reveal(k)  0 nothing .. 1.15 everything      opacity(v)
 *   clip(s)    keep only dot(axis, p) <= s (pair with materialize for wire-to-solid), null = off
 * `dense` names parts drawn with every edge (tyres read as a mesh, as in the reference).
 */
export function wireframe(meshes, { from = [0, 1, 0], threshold = 24, dense = /tyre|tire/i, axis = [1, 0, 0], occlude = true } = {}) {
  const key = keyer(boundsOf(meshes), from), pos = [], keys = [], ax = vec(axis).normalize();
  const geoEdges = new Map(), p = V3(), c = V3(), bb = new THREE.Box3();
  parts(meshes).forEach(({ mesh, matrix }, n) => {
    let e = geoEdges.get(mesh.geometry);
    if (!e) { e = new THREE.EdgesGeometry(mesh.geometry, dense.test(mesh.name) ? 1 : threshold); geoEdges.set(mesh.geometry, e); }
    const a = e.attributes.position.array; bb.makeEmpty();
    for (let i = 0; i < a.length; i += 3) bb.expandByPoint(p.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(matrix));
    const kc = key(bb.getCenter(c)), jit = ((n * 2654435761) % 1000) / 1000;
    for (let i = 0; i < a.length; i += 3) { p.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(matrix); pos.push(p.x, p.y, p.z); keys.push(0.6 * kc + 0.25 * jit + 0.15 * key(p)); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(keys, 1));
  const uniforms = { uReveal: { value: 1.2 }, uOp: { value: 0.82 }, uClip: { value: 1e9 }, uAxis: { value: ax } };
  const lines = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: `attribute float aK; uniform vec3 uAxis; varying float vK, vS; void main(){ vK = aK; vS = dot(uAxis, position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uReveal, uOp, uClip; varying float vK, vS;
      void main(){ if (vK > uReveal || vS > uClip) discard; float fresh = 1.0 - smoothstep(0.0, 0.07, uReveal - vK); gl_FragColor = vec4(vec3(1.0 + 2.5 * fresh), uOp); }`,
  }));
  const group = new THREE.Group(); group.add(lines);
  const plane = new THREE.Plane(ax.clone().negate(), 1e9);
  let occluder = null;
  if (occlude) { // black copies just behind the lines: back edges hide, and during a materialise the unbuilt part reads as a dark body
    const om = new THREE.MeshBasicMaterial({ color: 0x000000, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, side: THREE.DoubleSide, clippingPlanes: [plane] });
    occluder = new THREE.Group();
    for (const m of meshes) { const o = m.isInstancedMesh ? new THREE.InstancedMesh(m.geometry, om, m.count) : new THREE.Mesh(m.geometry, om);
      if (m.isInstancedMesh) o.instanceMatrix.copy(m.instanceMatrix);
      o.matrixAutoUpdate = false; o.matrix.copy(m.matrixWorld); occluder.add(o); }
    group.add(occluder);
  }
  return {
    group, lines, occluder, uniforms,
    reveal(k) { uniforms.uReveal.value = k; }, opacity(v) { uniforms.uOp.value = v; },
    clip(s) { uniforms.uClip.value = s == null ? 1e9 : s; plane.constant = s == null ? 1e9 : s; },
  };
}

/**
 * Area-weighted point cloud over every surface. dissolve(k) blows points outward along their
 * normals with drift and fades them (0 on the surface .. 1 scattered); reverse it to re-form.
 * reveal / clip work like wireframe's. Keep opacity low while points sit on the surface or the
 * additive dots burn the model to a white blob.
 */
export function pointCloud(meshes, { count = 70000, size = 2.0, from = [0, 1, 0], axis = [1, 0, 0], drift = [0.6, 0.25, 0.2], spread = 1.3, pixelRatio = 1 } = {}) {
  const key = keyer(boundsOf(meshes), from), pos = [], nor = [], n3 = new THREE.Matrix3();
  for (const { mesh, matrix } of parts(meshes)) {
    const g = (mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()).applyMatrix4(matrix);
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); n3.identity(); g.dispose();
  }
  const all = new THREE.BufferGeometry();
  all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); all.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(all)).build();
  const P = new Float32Array(count * 3), N = new Float32Array(count * 3), R = new Float32Array(count), K = new Float32Array(count), p = V3(), n = V3();
  for (let i = 0; i < count; i++) { sampler.sample(p, n); p.toArray(P, i * 3); n.toArray(N, i * 3); R[i] = Math.random(); K[i] = 0.75 * key(p) + 0.25 * R[i]; }
  all.dispose();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aN', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('aR', new THREE.BufferAttribute(R, 1)); geo.setAttribute('aK', new THREE.BufferAttribute(K, 1));
  const scale = boundsOf(meshes).getSize(V3()).length();
  const uniforms = { uDisp: { value: 0 }, uSize: { value: size }, uPR: { value: pixelRatio }, uOp: { value: 0.35 }, uReveal: { value: 1.2 }, uClip: { value: 1e9 },
    uAxis: { value: vec(axis).normalize() }, uDrift: { value: V3(...drift).multiplyScalar(scale / 2.8) }, uSpread: { value: spread * scale / 2.8 } };
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: `attribute vec3 aN; attribute float aR, aK; uniform float uDisp, uSize, uPR, uReveal, uClip, uSpread; uniform vec3 uAxis, uDrift; varying float vA;
      void main(){
        float k = smoothstep(aR * 0.6, aR * 0.6 + 0.4, uDisp);
        vec3 dr = aN * (0.15 + 0.55 * aR) * uSpread + uDrift * vec3(0.6 + fract(aR * 13.1), fract(aR * 7.3), fract(aR * 3.7) * 2.0 - 1.0);
        vec3 p = position + dr * k;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPR * (2.4 / -mv.z) * (0.6 + aR);
        vA = (aK > uReveal || dot(uAxis, position) > uClip) ? 0.0 : 1.0 - k * 0.75;
      }`,
    fragmentShader: `uniform float uOp; varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25 || vA <= 0.0) discard; gl_FragColor = vec4(vec3(1.0), uOp * vA); }`,
  }));
  return {
    points, uniforms,
    dissolve(k) { uniforms.uDisp.value = k; }, opacity(v) { uniforms.uOp.value = v; }, reveal(k) { uniforms.uReveal.value = k; },
    clip(s) { uniforms.uClip.value = s == null ? 1e9 : s; },
  };
}

/**
 * Finish swaps with a scan line. Patches standard or physical materials so that the part of the
 * model past a moving plane takes a new colour, metalness and roughness, with a bright line at
 * the boundary. All patched materials share one sweep.
 *   const fin = finishSweep([paint, paint2], { axis: [1, 0, 0] });
 *   fin.set(VARIANTS[0]);                               // a finish: { color, metalness, roughness }
 *   fin.sweep(VARIANTS[0], VARIANTS[1], p, [front, back]) // p 0..1 runs the line from front to back
 */
export function finishSweep(materials, { axis = [1, 0, 0], edge = 7, width = 0.025, key = 'finish-sweep' } = {}) {
  const mats = [].concat(materials);
  const u = { uColB: { value: new THREE.Color() }, uMetB: { value: 1 }, uRoughB: { value: 0.3 }, uSweep: { value: 1e9 }, uEdge: { value: 0 }, uW: { value: width }, uAxis: { value: vec(axis).normalize() } };
  for (const m of mats) {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec3 uColB, uAxis; uniform float uMetB, uRoughB, uSweep, uEdge, uW;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sS = dot(uAxis, vWP); float sB = step(uSweep, sS);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uColB, sB);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, uMetB, sB);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, uRoughB * roughnessFactor / max(roughness, 1e-3), sB);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.96, 0.92) * uEdge * (1.0 - smoothstep(0.0, uW, abs(sS - uSweep)));');
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
  }
  const apply = (f) => mats.forEach((m) => { m.color.set(f.color); m.metalness = f.metalness; m.roughness = f.roughness; });
  return {
    uniforms: u,
    set(f) { apply(f); u.uSweep.value = 1e9; u.uEdge.value = 0; },
    sweep(a, b, p, [s0, s1]) {
      if (p >= 1) return this.set(b);
      apply(a); u.uColB.value.set(b.color); u.uMetB.value = b.metalness; u.uRoughB.value = b.roughness;
      u.uSweep.value = s0 + (s1 - s0) * clamp01(p); u.uEdge.value = p > 0 ? edge : 0;
    },
  };
}

/**
 * Wire-to-solid: clip every material of the subject to dot(axis, p) >= s while the wireframe
 * (clip(s)) keeps the rest. Needs renderer.localClippingEnabled = true. set(null) shows it whole.
 */
export function materialize(meshes, { axis = [1, 0, 0] } = {}) {
  const plane = new THREE.Plane(vec(axis).normalize(), 1e9), seen = new Set();
  for (const m of meshes) for (const mt of [].concat(m.material)) if (!seen.has(mt)) { seen.add(mt); mt.clippingPlanes = [...(mt.clippingPlanes || []).filter((p) => p !== plane), plane]; }
  return { plane, set(s) { plane.constant = s == null ? 1e9 : -s; } };
}

// ------------------------------------------------------------------ glass slab stack
/** A canvas drawing (white on transparent) for a slab: draw(ctx, w, h). */
export function drawingTexture(draw, w = 768, h = 1024) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#fff'; g.font = '26px Menlo, monospace';
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** A round section: rings [radius fraction, alpha] and rows of dots [radius fraction, count]. */
export function drawSection(g, cx, cy, R, { rings = [[1, 0.95], [0.93, 0.5], [0.76, 0.9], [0.53, 0.8], [0.2, 0.9]], dots = [[0.57, 40], [0.625, 48], [0.68, 56]], cross = true } = {}) {
  rings.forEach(([f, a]) => { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * f, 0, 7); g.stroke(); });
  g.fillStyle = 'rgba(255,255,255,0.85)';
  dots.forEach(([f, n]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f, 2.6, 0, 7); g.fill(); } });
  if (cross) { g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - R - 30, cy); g.lineTo(cx + R + 30, cy); g.moveTo(cx, cy - R - 30); g.lineTo(cx, cy + R + 30); g.stroke(); }
}
/**
 * Glass plates standing beside the subject, each carrying a drawing. place([o0, o1, ...])
 * moves plate i `o_i * distance` along `slide` from its rest spot: 0 at rest, 1 off screen.
 * Stagger the offsets per plate so the stack cascades in and out.
 */
export function slabStack(textures, { size = [1.2, 1.6], base = [0, 0.95, -1.8], ry = -0.3, step = [0.15, 0, -0.12], slide = [0.77, 0, -0.64], distance = 3.4 } = {}) {
  const group = new THREE.Group(), B = vec(base), S = vec(step), D = vec(slide).normalize();
  const plates = textures.map((map) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: 0xa8b2bb, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide })));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(size[0], size[1], size[0] * 0.025)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })));
    g.rotation.y = ry; group.add(g); return g;
  });
  return { group, plates, place(off) { plates.forEach((g, i) => g.position.copy(B).addScaledVector(S, i).addScaledVector(D, distance * (off[i] ?? 0))); } };
}

// ------------------------------------------------------------------ post
/**
 * RenderPass -> bloom -> tone map (OutputPass) -> grade (saturation, contrast, vignette, grain).
 * Grade after tone mapping so saturation 0 gives true greys. MSAA on the composer target.
 */
export function reelComposer(renderer, scene, camera, w, h) {
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }));
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.3, 0.55, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uSat: { value: 1 }, uCon: { value: 1.05 }, uVig: { value: 0.35 }, uGrain: { value: 0.03 }, uSeed: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uSat, uCon, uVig, uGrain, uSeed; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = (mix(vec3(l), c, uSat) - 0.5) * uCon + 0.5;
        vec2 q = vUv - 0.5; q.x *= 0.8; c *= mix(1.0, smoothstep(0.78, 0.18, length(q)), uVig);
        c += (fract(sin(dot(vUv * 1733.0 + uSeed, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * uGrain;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
      }`,
  });
  composer.addPass(grade);
  const g = grade.uniforms;
  return { composer, bloom, grade, set(o) { for (const k in o) g[k].value = o[k]; }, render() { composer.render(); } };
}
