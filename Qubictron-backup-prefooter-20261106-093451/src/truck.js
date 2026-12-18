import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { patchSolid } from './materials.js';
import { placed, digitalTwin } from './world.js';

// Hero vehicle: conventional long-nose tractor + 40ft container on a skeletal chassis.
// Faces +X; trailer x -9.8..3.8, tractor nose ~x 10.5. All geometry is procedural.

const PI = Math.PI;
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r1, r2, h, s = 24) => new THREE.CylinderGeometry(r1, r2, h, s);

// ---------- textures ----------
function weatherTexture(seed = 1, streaks = 260) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 1024, 256);
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < streaks; i++) { // rain / grime streaks running down the panels
    const x = r() * 1024, w = 1 + r() * 6, len = 40 + r() * 216, v = 150 + r() * 90;
    const gr = g.createLinearGradient(0, 0, 0, len);
    gr.addColorStop(0, `rgba(${v},${v},${v},0.5)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr; g.fillRect(x, 0, w, len);
  }
  const grime = g.createLinearGradient(0, 0, 0, 256); // dirt accumulates near the bottom rail
  grime.addColorStop(0.65, 'rgba(90,80,70,0)'); grime.addColorStop(1, 'rgba(90,80,70,0.45)');
  g.fillStyle = grime; g.fillRect(0, 0, 1024, 256);
  const img = g.getImageData(0, 0, 1024, 256);
  for (let i = 0; i < img.data.length; i += 4) { const n = (r() - 0.5) * 18; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function makeMaterials(envMap) {
  const weather = weatherTexture(7);
  const rough = weatherTexture(19, 160); rough.colorSpace = THREE.NoColorSpace;
  const std = (o) => patchSolid(new THREE.MeshStandardMaterial({ envMap, envMapIntensity: 1, ...o }));
  const phys = (o) => patchSolid(new THREE.MeshPhysicalMaterial({ envMap, envMapIntensity: 1, ...o }));
  return {
    container: std({ color: 0x4a5058, map: weather, roughnessMap: rough, metalness: 0.5, roughness: 0.62, envMapIntensity: 0.9 }),
    containerDark: std({ color: 0x2b2f35, metalness: 0.5, roughness: 0.55 }),
    paint: phys({ color: 0x15181d, metalness: 0.6, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.85 }),
    trim: std({ color: 0x0e0f11, metalness: 0.1, roughness: 0.62 }),
    seam: std({ color: 0x050506, metalness: 0, roughness: 0.9 }),
    chrome: std({ color: 0xe6e6e6, metalness: 1, roughness: 0.1, envMapIntensity: 1.8 }),
    alu: std({ color: 0xb4b9bf, metalness: 1, roughness: 0.32, envMapIntensity: 1.2 }),
    tire: std({ color: 0x151515, metalness: 0, roughness: 0.88, envMapIntensity: 0.4 }),
    frame: std({ color: 0x17181b, metalness: 0.55, roughness: 0.5 }),
    glass: phys({ color: 0x06080b, metalness: 0.2, roughness: 0.04, clearcoat: 1, envMapIntensity: 2.2 }),
    housing: std({ color: 0x0b0b0c, metalness: 0.8, roughness: 0.25 }),
    head: std({ color: 0xffffff, emissive: 0xfff1d6, emissiveIntensity: 9 }),
    tail: std({ color: 0x400000, emissive: 0xff2a10, emissiveIntensity: 4 }),
    amber: std({ color: 0x402000, emissive: 0xff9a2a, emissiveIntensity: 5 })
  };
}

// ---------- custom geometry ----------
// Trapezoidal corrugated wall (ISO container side), outward normal = side * Z.
function corrugated(x0, x1, y0, y1, z0, side, period = 0.28, depth = 0.036) {
  const xs = [], zs = [];
  for (let x = x0; x < x1 - 1e-4; x += period) {
    xs.push(x, x + period * 0.32, x + period * 0.5, x + period * 0.82); zs.push(depth, depth, 0, 0);
  }
  xs.push(x1); zs.push(depth);
  const pos = [], uv = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const ax = xs[i], bx = Math.min(xs[i + 1], x1), az = z0 + side * zs[i], bz = z0 + side * zs[i + 1];
    const A = [ax, y0, az], B = [bx, y0, bz], C = [bx, y1, bz], D = [ax, y1, az];
    for (const v of side > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]) {
      pos.push(...v); uv.push((v[0] - x0) / (x1 - x0), (v[1] - y0) / (y1 - y0));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

function arcBand(R, r, a0, a1, depth) {
  const s = new THREE.Shape();
  s.absarc(0, 0, R, a0, a1, false); s.absarc(0, 0, r, a1, a0, true);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return g;
}

const lathe = (pts, seg = 56) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg);

// 11R22.5-ish tyre: rounded shoulders, bulged sidewall, tread grooves
const TIRE = lathe([[0.285, -0.128], [0.36, -0.138], [0.43, -0.142], [0.48, -0.134], [0.508, -0.115], [0.52, -0.088], [0.523, -0.05], [0.515, -0.04], [0.523, -0.03], [0.523, 0.03], [0.515, 0.04], [0.523, 0.05], [0.52, 0.088], [0.508, 0.115], [0.48, 0.134], [0.43, 0.142], [0.36, 0.138], [0.285, 0.128]], 72);
// Dished alloy rim with lip, centre boss and hub
const RIM = lathe([[0.001, 0.118], [0.07, 0.118], [0.085, 0.1], [0.1, 0.075], [0.19, 0.068], [0.235, 0.06], [0.255, 0.085], [0.275, 0.122], [0.292, 0.132], [0.298, 0.125], [0.29, 0.1], [0.29, -0.12], [0.3, -0.13]], 56);
const HUBCAP = lathe([[0.001, 0.19], [0.04, 0.185], [0.075, 0.16], [0.085, 0.115]], 24);
const LUG = cyl(0.016, 0.016, 0.05, 6);
const WELL = cyl(0.56, 0.56, 0.02, 40);

export function buildTruckHD(envMap) {
  const M = makeMaterials(envMap);
  const group = new THREE.Group();
  const all = [];
  const byMat = new Map();
  const put = (mat, geo, wire = true) => {
    if (!byMat.has(mat)) byMat.set(mat, []);
    byMat.get(mat).push(geo);
    if (wire) all.push(geo);
  };
  const mirrorZ = (fn) => { fn(1); fn(-1); };

  // ================= WHEELS =================
  const wheel = (x, z, outward) => {
    const rx = outward > 0 ? PI / 2 : -PI / 2;
    put(M.tire, placed(TIRE, x, 0.523, z, rx));
    put(M.alu, placed(RIM, x, 0.523, z, rx));
    if (Math.abs(z) > 0.85) {
      put(M.chrome, placed(HUBCAP, x, 0.523, z, rx), false);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * PI * 2;
        put(M.chrome, placed(LUG, x + Math.cos(a) * 0.135, 0.523 + Math.sin(a) * 0.135, z + outward * 0.125, PI / 2), false);
      }
    }
  };
  const dual = (x) => mirrorZ((s) => { wheel(x, s * 1.02, s); wheel(x, s * 0.7, s); });
  const axleTube = (x, len = 1.95) => put(M.frame, placed(cyl(0.075, 0.075, len, 16), x, 0.523, 0, PI / 2));

  // ================= CONTAINER (40ft) =================
  const X0 = -9.72, X1 = 3.72, Y0 = 1.42, Y1 = 3.86, W = 1.2;
  put(M.containerDark, placed(box(X1 - X0, Y1 - Y0, 2.36), (X0 + X1) / 2, (Y0 + Y1) / 2, 0), false);
  mirrorZ((s) => {
    put(M.container, corrugated(X0 + 0.12, X1 - 0.12, Y0 + 0.1, Y1 - 0.08, s * W, s));
    put(M.container, placed(box(X1 - X0, 0.09, 0.07), (X0 + X1) / 2, Y1 - 0.02, s * 1.22));   // top side rail
    put(M.container, placed(box(X1 - X0, 0.16, 0.08), (X0 + X1) / 2, Y0 + 0.06, s * 1.22));   // bottom side rail
  });
  put(M.container, placed(box(X1 - X0 - 0.2, 0.04, 2.3), (X0 + X1) / 2, Y1 + 0.03, 0)); // roof panel
  for (let x = X0 + 0.6; x < X1 - 0.3; x += 1.4) put(M.container, placed(box(0.1, 0.03, 2.3), x, Y1 + 0.055, 0), false); // roof bows
  // corner posts + castings
  for (const x of [X0 + 0.07, X1 - 0.07]) mirrorZ((s) => {
    put(M.container, placed(box(0.16, Y1 - Y0, 0.16), x, (Y0 + Y1) / 2, s * 1.16));
    for (const y of [Y0 + 0.07, Y1 - 0.02]) put(M.frame, placed(box(0.19, 0.13, 0.19), x, y, s * 1.17));
  });
  // front end wall corrugation (visible at 3/4 angles)
  put(M.container, placed(box(0.04, Y1 - Y0 - 0.2, 2.2), X1 + 0.01, (Y0 + Y1) / 2, 0));
  // rear doors: two leaves, vertical lock rods, cam keepers, hinges
  for (const z of [-0.585, 0.585]) put(M.container, placed(box(0.05, Y1 - Y0 - 0.12, 1.14), X0 - 0.02, (Y0 + Y1) / 2, z));
  for (const z of [-0.95, -0.25, 0.25, 0.95]) {
    put(M.alu, placed(cyl(0.022, 0.022, Y1 - Y0 - 0.1, 8), X0 - 0.07, (Y0 + Y1) / 2, z));
    for (const y of [Y0 + 0.12, Y1 - 0.1]) put(M.frame, placed(box(0.06, 0.08, 0.08), X0 - 0.07, y, z), false);
    put(M.alu, placed(box(0.05, 0.03, 0.22), X0 - 0.09, 2.35, z + (z > 0 ? -0.1 : 0.1)), false);
  }
  mirrorZ((s) => { for (const y of [1.8, 2.65, 3.5]) put(M.frame, placed(box(0.06, 0.12, 0.08), X0 - 0.05, y, s * 1.15), false); });

  // ================= SKELETAL CHASSIS =================
  mirrorZ((s) => put(M.frame, placed(box(13.1, 0.32, 0.1), -3.1, 1.2, s * 0.48)));               // main I-beams
  mirrorZ((s) => put(M.frame, placed(box(13.2, 0.08, 0.06), -3.0, 1.33, s * 1.17)));              // outer rails
  for (let x = -9.4; x <= 3.4; x += 0.62) put(M.frame, placed(box(0.06, 0.1, 2.34), x, 1.32, 0));  // crossmembers
  // gooseneck / kingpin plate
  put(M.frame, placed(box(1.8, 0.08, 2.2), 2.8, 1.36, 0));
  // landing gear: outer leg, inner leg, sand shoe, brace, crank
  mirrorZ((s) => {
    put(M.frame, placed(box(0.13, 0.62, 0.13), 1.55, 0.98, s * 0.82));
    put(M.alu, placed(box(0.09, 0.42, 0.09), 1.55, 0.52, s * 0.82));
    put(M.frame, placed(box(0.34, 0.05, 0.26), 1.55, 0.3, s * 0.82));
    put(M.frame, placed(box(0.05, 0.85, 0.05), 1.85, 0.95, s * 0.82, 0, 0, 0.55));
    put(M.frame, placed(box(0.16, 0.16, 0.14), 1.55, 1.12, s * 0.97), false);
  });
  put(M.frame, placed(box(0.05, 0.05, 1.64), 1.55, 0.8, 0));
  put(M.alu, placed(cyl(0.018, 0.018, 0.45, 6), 1.55, 1.12, 1.25, PI / 2), false);
  put(M.alu, placed(box(0.04, 0.22, 0.03), 1.55, 1.02, 1.47), false);
  // tandem slider: subframe, hangers, air bags, axles, brake chambers
  mirrorZ((s) => {
    put(M.frame, placed(box(3.2, 0.2, 0.12), -7.5, 1.0, s * 0.48));
    for (const x of [-8.2, -6.85]) {
      put(M.frame, placed(box(0.14, 0.4, 0.1), x + 0.45, 0.82, s * 0.48));
      put(M.trim, placed(cyl(0.13, 0.13, 0.22, 16), x - 0.35, 0.84, s * 0.48));
      put(M.frame, placed(cyl(0.08, 0.08, 0.2, 10), x + 0.15, 0.6, s * 0.35, 0, 0, PI / 2), false);
      put(M.frame, placed(box(0.75, 0.08, 0.1), x - 0.05, 0.64, s * 0.48));
    }
  });
  for (const x of [-8.2, -6.85]) { axleTube(x); dual(x); }
  // rear underride (ICC) bar + lights + mud flaps
  put(M.frame, placed(box(0.12, 0.14, 2.32), -9.55, 0.58, 0));
  mirrorZ((s) => {
    put(M.frame, placed(box(0.08, 0.62, 0.08), -9.5, 0.95, s * 0.7));
    put(M.trim, placed(box(0.02, 0.6, 0.6), -9.0, 0.64, s * 1.0));
    for (const dz of [0.05, 0.22]) put(M.tail, placed(cyl(0.05, 0.05, 0.03, 16), -9.74, 1.36, s * (0.9 + dz), 0, 0, PI / 2), false);
  });
  for (const x of [-5.5, -1.5, 2.5]) mirrorZ((s) => put(M.amber, placed(box(0.1, 0.05, 0.02), x, 1.3, s * 1.205), false));

  // ================= TRACTOR =================
  // Cab + high-roof sleeper (full width)
  const cab = new THREE.Shape();
  cab.moveTo(4.92, 1.32);
  cab.lineTo(4.92, 3.72);
  cab.quadraticCurveTo(4.93, 3.98, 5.2, 4.0);
  cab.lineTo(6.55, 4.0);
  cab.quadraticCurveTo(7.25, 3.98, 7.42, 3.62);
  cab.lineTo(7.95, 2.66);
  cab.lineTo(8.0, 2.6);
  cab.lineTo(8.0, 1.32);
  cab.lineTo(4.92, 1.32);
  const cabGeo = new THREE.ExtrudeGeometry(cab, { depth: 2.36, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 14 });
  cabGeo.translate(0, 0, -1.18);
  put(M.paint, placed(cabGeo, 0, 0, 0));

  // Hood (narrower, sloped, rounded nose)
  const hood = new THREE.Shape();
  hood.moveTo(7.9, 1.18);
  hood.lineTo(7.9, 2.66);
  hood.quadraticCurveTo(8.9, 2.6, 9.85, 2.46);
  hood.quadraticCurveTo(10.24, 2.4, 10.28, 2.08);
  hood.lineTo(10.3, 1.36);
  hood.quadraticCurveTo(10.28, 1.2, 10.12, 1.18);
  hood.lineTo(7.9, 1.18);
  const hoodGeo = new THREE.ExtrudeGeometry(hood, { depth: 1.9, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 5, curveSegments: 16 });
  hoodGeo.translate(0, 0, -0.95);
  put(M.paint, placed(hoodGeo, 0, 0, 0));

  // Steer-axle fenders blending into hood
  mirrorZ((s) => {
    put(M.paint, placed(arcBand(0.7, 0.6, 0.05, PI - 0.25, 0.42), 9.0, 0.6, s * 1.0));
    put(M.seam, placed(WELL, 9.0, 0.6, s * 0.62, PI / 2), false); // dark wheel well liner
  });

  // Windshield: two panes with centre post, slightly proud of the slope
  const wsAng = Math.atan2(2.66 - 3.62, 7.95 - 7.42), wsLen = Math.hypot(0.53, 0.96);
  const nrm = new THREE.Vector2(0.96, 0.53).normalize().multiplyScalar(0.03);
  for (const z of [-0.58, 0.58]) put(M.glass, placed(box(wsLen - 0.12, 0.02, 1.08), 7.685 + nrm.x, 3.14 + nrm.y, z, 0, 0, wsAng));
  put(M.trim, placed(box(wsLen - 0.08, 0.03, 0.07), 7.685 + nrm.x, 3.14 + nrm.y, 0, 0, 0, wsAng), false);
  // sun visor
  put(M.paint, placed(box(0.42, 0.04, 2.36), 7.48, 3.72, 0, 0, 0, -0.18));
  for (let i = -2; i <= 2; i++) put(M.amber, placed(box(0.06, 0.04, 0.12), 7.66, 3.69, i * 0.42), false);

  mirrorZ((s) => {
    const zf = s * 1.235;
    // door glass with rubber surround (follows the A-pillar slope)
    const win = new THREE.Shape([[6.62, 2.72], [7.78, 2.72], [7.36, 3.48], [6.62, 3.48]].map(([x, y]) => new THREE.Vector2(x, y)));
    const winRim = new THREE.Shape([[6.56, 2.66], [7.86, 2.66], [7.4, 3.54], [6.56, 3.54]].map(([x, y]) => new THREE.Vector2(x, y)));
    const wg = new THREE.ExtrudeGeometry(win, { depth: 0.02, bevelEnabled: false });
    const wr = new THREE.ExtrudeGeometry(winRim, { depth: 0.012, bevelEnabled: false });
    put(M.trim, placed(wr, 0, 0, s > 0 ? zf : zf - 0.012), false);
    put(M.glass, placed(wg, 0, 0, s > 0 ? zf + 0.004 : zf - 0.024));
    // sleeper bunk window
    put(M.trim, placed(box(0.62, 0.36, 0.02), 5.55, 3.28, s * 1.236), false);
    put(M.glass, placed(box(0.56, 0.3, 0.02), 5.55, 3.28, s * 1.243), false);
    // door seams + sleeper panel seam
    const seam = (x, y, w, h) => put(M.seam, placed(box(w, h, 0.012), x, y, s * 1.236), false);
    seam(6.5, 2.42, 0.018, 2.2); seam(7.2, 1.36, 1.4, 0.018); seam(5.0 + 0.9, 2.42, 0.018, 2.2);
    seam(6.95, 2.62, 0.9, 0.012);
    // door handle + grab handle
    put(M.chrome, placed(box(0.16, 0.035, 0.03), 6.72, 2.5, s * 1.25), false);
    put(M.chrome, placed(cyl(0.018, 0.018, 0.9, 8), 6.45, 2.3, s * 1.27), false);
    // west-coast mirror on struts + hood mirror
    put(M.housing, placed(box(0.07, 0.62, 0.2), 7.62, 3.0, s * 1.66));
    put(M.glass, placed(box(0.02, 0.56, 0.16), 7.585, 3.0, s * 1.66), false);
    for (const y of [3.28, 2.72]) put(M.chrome, placed(cyl(0.014, 0.014, 0.44, 6), 7.62, y, s * 1.45, PI / 2));
    put(M.chrome, placed(cyl(0.012, 0.012, 0.4, 6), 9.85, 2.62, s * 0.98, 0.5 * s, 0, 0), false);
    put(M.housing, placed(box(0.05, 0.16, 0.12), 9.85, 2.78, s * 1.12));
    // cab-side extender fairing toward the trailer
    put(M.paint, placed(box(0.55, 2.3, 0.04), 4.68, 2.55, s * 1.23));
    // chrome steps under the door + fuel tank with straps
    for (const [y, d] of [[1.05, 0.34], [0.72, 0.4]]) {
      put(M.alu, placed(box(0.7, 0.05, d), 7.25, y, s * (1.1 + d / 2 - 0.15)));
    }
    put(M.alu, placed(cyl(0.33, 0.33, 1.4, 40), 5.75, 0.98, s * 1.08, 0, 0, PI / 2));
    for (const dx of [-0.45, 0.45]) put(M.frame, placed(cyl(0.338, 0.338, 0.05, 40), 5.75 + dx, 0.98, s * 1.08, 0, 0, PI / 2));
    put(M.trim, placed(box(1.3, 0.12, 0.42), 6.1 + 0.62, 1.24, s * 1.08)); // side skirt
    // exhaust stack with perforated heat shield
    put(M.chrome, placed(cyl(0.09, 0.09, 3.0, 20), 4.62, 2.95, s * 1.36));
    put(M.alu, placed(cyl(0.115, 0.115, 1.0, 20), 4.62, 2.3, s * 1.36));
    put(M.chrome, placed(cyl(0.085, 0.1, 0.12, 20), 4.62, 4.5, s * 1.36, 0, 0, -0.3));
    for (const y of [1.9, 3.6]) put(M.frame, placed(box(0.05, 0.05, 0.14), 4.62, y, s * 1.28), false);
    // drive-axle quarter fenders + mud flaps
    for (const x of [3.75, 5.05]) put(M.trim, placed(arcBand(0.64, 0.6, PI * 0.3, PI * 0.7, 0.62), x, 0.523, s * 0.86));
    put(M.trim, placed(box(0.02, 0.7, 0.62), 3.05, 0.62, s * 0.86));
    // headlight housings + lenses + turn signals
    put(M.housing, placed(box(0.3, 0.26, 0.52), 10.15, 1.62, s * 0.86));
    put(M.head, placed(box(0.04, 0.17, 0.44), 10.3, 1.62, s * 0.86));
    put(M.amber, placed(box(0.04, 0.08, 0.14), 10.29, 1.62, s * 1.05), false);
    // tow hooks
    put(M.alu, placed(box(0.1, 0.08, 0.06), 10.55, 0.82, s * 0.5), false);
  });
  // horns on roof
  put(M.chrome, placed(cyl(0.035, 0.07, 0.6, 12), 6.6, 4.08, 0.3, 0, 0, PI / 2), false);
  put(M.chrome, placed(cyl(0.035, 0.07, 0.45, 12), 6.62, 4.08, 0.45, 0, 0, PI / 2), false);

  // grille: chrome surround, dark core, horizontal chrome bars
  put(M.chrome, placed(box(0.07, 1.02, 1.36), 10.33, 1.78, 0));
  put(M.seam, placed(box(0.04, 0.9, 1.22), 10.36, 1.78, 0), false);
  for (let y = 1.38; y <= 2.2; y += 0.075) put(M.chrome, placed(box(0.03, 0.022, 1.2), 10.375, y, 0), false);
  // bumper: wrap-around chrome (top-view shape extruded downward)
  const bmp = new THREE.Shape();
  bmp.moveTo(10.2, -1.25); bmp.lineTo(10.36, -1.25);
  bmp.quadraticCurveTo(10.56, -1.22, 10.58, -0.95); bmp.lineTo(10.58, 0.95);
  bmp.quadraticCurveTo(10.56, 1.22, 10.36, 1.25); bmp.lineTo(10.2, 1.25); bmp.lineTo(10.2, -1.25);
  const bmpGeo = new THREE.ExtrudeGeometry(bmp, { depth: 0.4, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 });
  put(M.chrome, placed(bmpGeo, 0, 1.15, 0, PI / 2));
  put(M.seam, placed(box(0.02, 0.1, 1.6), 10.62, 0.95, 0), false);

  // tractor frame: C-rails, crossmembers, fifth wheel, steer axle, drive axles
  mirrorZ((s) => put(M.frame, placed(box(7.3, 0.3, 0.09), 6.55, 0.98, s * 0.43)));
  for (const x of [3.3, 4.4, 6.9, 8.6, 9.9]) put(M.frame, placed(box(0.08, 0.2, 0.86), x, 0.98, 0), false);
  put(M.frame, placed(cyl(0.72, 0.72, 0.1, 40), 4.15, 1.2, 0));        // fifth-wheel plate
  put(M.frame, placed(box(1.2, 0.2, 1.2), 4.15, 1.08, 0));
  mirrorZ((s) => put(M.frame, placed(box(1.1, 0.07, 0.08), 9.0, 0.82, s * 0.43)));  // steer leaf springs
  put(M.frame, placed(box(0.13, 0.13, 1.9), 9.0, 0.5, 0));                            // I-beam axle
  mirrorZ((s) => { wheel(9.0, s * 1.03, s); });
  for (const x of [3.75, 5.05]) {
    axleTube(x);
    put(M.frame, placed(new THREE.SphereGeometry(0.2, 20, 14), x, 0.5, 0), false); // differential
    mirrorZ((s) => put(M.trim, placed(cyl(0.12, 0.12, 0.24, 14), x + 0.35, 0.86, s * 0.43)));
    dual(x);
  }
  // DEF/battery box behind the tank
  mirrorZ((s) => put(M.alu, placed(box(0.5, 0.5, 0.45), 4.95, 0.95, s * 1.02), false));

  for (const [mat, geos] of byMat) {
    const m = new THREE.Mesh(mergeGeometries(geos), mat);
    m.castShadow = true; m.receiveShadow = true;
    group.add(m);
  }

  // soft contact shadow / ambient occlusion pad under the vehicle
  const c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 64);
  g.globalCompositeOperation = 'destination-in';
  const gx = g.createLinearGradient(0, 0, 512, 0);
  gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.04, 'rgba(0,0,0,1)'); gx.addColorStop(0.96, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gx; g.fillRect(0, 0, 512, 64);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(21.5, 3.6),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.9 }));
  contact.rotation.x = -PI / 2; contact.position.set(0.4, 0.014, 0);
  group.add(contact);

  const twin = digitalTwin(mergeGeometries(all), { points: 34000, edgeAngle: 28, size: 1.05, lineOpacity: 0.7, pointOpacity: 0.55 });
  return { group, twin, contact };
}
