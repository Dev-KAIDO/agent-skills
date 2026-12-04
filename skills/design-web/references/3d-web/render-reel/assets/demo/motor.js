// The code-built induction motor from exploded-view, as a plain builder for the reel demo.
// Shaft along x (the drive end, the "nose", at +x), feet on y = 0. About 0.6 m long.
import * as THREE from 'three';

const mat = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.45, metalness: 0.3, ...o });
const PAINT = { color: '#4a7397', roughness: 0.42, metalness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.3 };
const STEEL = { color: '#b9bdc2', roughness: 0.32, metalness: 0.9 };
const COPPER = { color: '#c26b32', roughness: 0.35, metalness: 0.95 };
const ALU = { color: '#d5d8db', roughness: 0.38, metalness: 0.85 };

function latheX(points, segs = 64) {
  const g = new THREE.LatheGeometry(points.map(([r, x]) => new THREE.Vector2(r, x)), segs);
  g.rotateZ(-Math.PI / 2);
  return g;
}
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (name) o.name = name; return o; };
function ring(geometry, material, n, place) {
  const im = new THREE.InstancedMesh(geometry, material, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) { q.identity(); place(i, p, q, s); im.setMatrixAt(i, m4.compose(p, q, s)); }
  im.castShadow = im.receiveShadow = true;
  return im;
}
const aroundX = (a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);

/** Returns { motor, paint }: the group and the painted materials (for finish swaps). */
export function buildMotor() {
  const motor = new THREE.Group(), body = new THREE.Group();
  body.position.y = 0.163; motor.add(body);
  const paint = [];
  const P = (o = {}) => { const m = mat({ ...PAINT, ...o }); paint.push(m); return m; };

  // housing: finned shell, feet, terminal box
  const hMat = P();
  body.add(mesh(latheX([[0.105, -0.15], [0.12, -0.15], [0.12, 0.15], [0.105, 0.15], [0.105, -0.15]]), hMat));
  body.add(ring(new THREE.BoxGeometry(0.27, 0.018, 0.005), hMat, 26, (i, p, q) => {
    const a = (i / 26) * Math.PI * 2; if (Math.abs(Math.sin(a)) > 0.93 && Math.cos(a) < 0) { p.set(0, 99, 0); return; }
    q.copy(aroundX(a)); p.set(0, Math.cos(a) * 0.128, Math.sin(a) * 0.128);
  }));
  for (const z of [-0.085, 0.085]) { const f = mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), hMat); f.position.set(0, -0.138, z); body.add(f); }
  const tbox = mesh(new THREE.BoxGeometry(0.09, 0.05, 0.08), hMat); tbox.position.set(0.02, 0.145, 0); body.add(tbox);
  const tlid = mesh(new THREE.BoxGeometry(0.096, 0.008, 0.086), P()); tlid.position.set(0.02, 0.173, 0); body.add(tlid);

  // stator core and windings (visible in the wireframe and point cloud)
  body.add(mesh(latheX([[0.074, -0.1], [0.103, -0.1], [0.103, 0.1], [0.074, 0.1], [0.074, -0.1]]), mat({ color: '#6e737a', roughness: 0.55, metalness: 0.7 })));
  const cu = mat(COPPER);
  for (const x of [-0.108, 0.108]) body.add(ring(new THREE.TorusGeometry(0.016, 0.0065, 10, 20), cu, 12, (i, p, q) => {
    const a = (i / 12) * Math.PI * 2; q.copy(aroundX(a)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2));
    p.set(x, Math.cos(a) * 0.086, Math.sin(a) * 0.086);
  }));

  // rotor and shaft
  body.add(mesh(latheX([[0.001, -0.095], [0.068, -0.095], [0.068, 0.095], [0.001, 0.095]]), mat({ color: '#80868d', roughness: 0.5, metalness: 0.8 })));
  body.add(ring(new THREE.BoxGeometry(0.19, 0.006, 0.01), mat(ALU), 22, (i, p, q) => {
    const a = (i / 22) * Math.PI * 2; q.copy(aroundX(a)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.12));
    p.set(0, Math.cos(a) * 0.069, Math.sin(a) * 0.069);
  }));
  body.add(mesh(latheX([[0.001, -0.24], [0.014, -0.24], [0.014, 0.3], [0.012, 0.31], [0.012, 0.34], [0.001, 0.34]], 32), mat(STEEL), 'shaft'));

  // end shields with bolts, fan and fan cover
  for (const [x, dir, color] of [[0.15, 1, '#3d6079'], [-0.15, -1, '#3d6079']]) {
    const prof = [[0.033, x], [0.12, x], [0.12, x + dir * 0.012], [0.06, x + dir * 0.022], [0.045, x + dir * 0.03], [0.033, x + dir * 0.03], [0.033, x]];
    body.add(mesh(latheX(dir > 0 ? prof : prof.reverse()), P({ color })));
    body.add(ring(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 6).rotateZ(Math.PI / 2), mat(STEEL), 4, (i, p) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4; p.set(x + dir * 0.012, Math.cos(a) * 0.108, Math.sin(a) * 0.108);
    }));
  }
  const fm = mat({ color: '#2b2f33', roughness: 0.6, metalness: 0.1 });
  body.add(mesh(latheX([[0.016, -0.215], [0.03, -0.215], [0.03, -0.195], [0.016, -0.195]]), fm));
  body.add(ring(new THREE.BoxGeometry(0.004, 0.075, 0.03), fm, 10, (i, p, q) => {
    const a = (i / 10) * Math.PI * 2; q.copy(aroundX(a)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.35));
    p.set(-0.205, Math.cos(a) * 0.065, Math.sin(a) * 0.065);
  }));
  body.add(mesh(latheX([[0.118, -0.16], [0.12, -0.16], [0.12, -0.235], [0.1, -0.25], [0.05, -0.255], [0.048, -0.25], [0.098, -0.245], [0.116, -0.232], [0.118, -0.16]]), P({ color: '#2f4b60' })));

  return { motor, paint };
}
