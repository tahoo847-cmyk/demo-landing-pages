import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { buildTruckHD } from './truck.js';
import { patchSolid, wireMaterial, flowMaterial, gridMaterial, scanRingMaterial } from './materials.js';

// ---------- helpers ----------
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r1, r2, h, s = 24) => new THREE.CylinderGeometry(r1, r2, h, s);
const tmpObj = new THREE.Object3D();
export function placed(geo, x, y, z, rx = 0, ry = 0, rz = 0) {
  tmpObj.position.set(x, y, z); tmpObj.rotation.set(rx, ry, rz); tmpObj.scale.set(1, 1, 1);
  tmpObj.updateMatrix();
  const g = (geo.index ? geo.toNonIndexed() : geo.clone());
  g.applyMatrix4(tmpObj.matrix);
  // keep only common attributes so everything merges
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  return g;
}

function samplePoints(geo, count) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
  const pos = new Float32Array(count * 3), rnd = new Float32Array(count);
  const v = new THREE.Vector3();
  for (let i = 0; i < count; i++) { sampler.sample(v); pos.set([v.x, v.y, v.z], i * 3); rnd[i] = Math.random(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  return g;
}

// Digital twin of any merged geometry: crisp edges + sampled point cloud.
export function digitalTwin(geo, { points = 20000, edgeAngle = 22, lineOpacity = 0.9, pointOpacity = 0.85, size = 1 } = {}) {
  const grp = new THREE.Group();
  grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edgeAngle), wireMaterial({ opacity: lineOpacity })));
  grp.add(new THREE.Points(samplePoints(geo, points), wireMaterial({ color: new THREE.Color(0.55, 0.82, 1.0), opacity: pointOpacity, size, points: true })));
  return grp;
}

// ---------- materials ----------
function makeMaterials(envMap) {
  const std = (o) => patchSolid(new THREE.MeshStandardMaterial({ envMap, envMapIntensity: 1, ...o }));
  return {
    container: std({ color: 0x3a3f47, metalness: 0.55, roughness: 0.42 }),
    paint: std({ color: 0x1d2128, metalness: 0.7, roughness: 0.28 }),
    chrome: std({ color: 0xd8d8d8, metalness: 1, roughness: 0.12, envMapIntensity: 1.6 }),
    alu: std({ color: 0x9ea4ab, metalness: 0.9, roughness: 0.3 }),
    rubber: std({ color: 0x0a0a0a, metalness: 0, roughness: 0.85 }),
    frame: std({ color: 0x111214, metalness: 0.4, roughness: 0.6 }),
    glass: std({ color: 0x05070a, metalness: 0.9, roughness: 0.05, envMapIntensity: 2 }),
    head: std({ color: 0xffffff, emissive: 0xfff1d6, emissiveIntensity: 9 }),
    tail: std({ color: 0x400000, emissive: 0xff2a10, emissiveIntensity: 4 }),
    amber: std({ color: 0x402000, emissive: 0xff9a2a, emissiveIntensity: 5 }),
    yard: std({ color: 0x2a2d33, metalness: 0.35, roughness: 0.6 }),
    building: std({ color: 0x24262b, metalness: 0.2, roughness: 0.8 }),
    marking: std({ color: 0x8a8a84, roughness: 0.9 }),
    lamp: std({ color: 0x222222, emissive: 0xffd9a0, emissiveIntensity: 6 })
  };
}

// ---------- logistics yard ----------
function trailerParts(x, z, ry, out, withTractor) {
  const rot = new THREE.Matrix4().makeRotationY(ry);
  const off = new THREE.Matrix4().makeTranslation(x, 0, z);
  const m = off.multiply(rot);
  const parts = [
    placed(box(13.6, 2.66, 2.44), 0, 2.61, 0),
    placed(box(12.6, 0.28, 1.0), 0, 1.08, 0),
    placed(cyl(0.52, 0.52, 2.2, 14), -5.2, 0.52, 0, Math.PI / 2),
    placed(cyl(0.52, 0.52, 2.2, 14), -3.9, 0.52, 0, Math.PI / 2)
  ];
  if (withTractor) {
    parts.push(placed(box(2.2, 2.6, 2.4), 8.2, 2.5, 0), placed(box(2.0, 1.2, 2.2), 10.2, 1.85, 0),
      placed(cyl(0.52, 0.52, 2.3, 14), 7.4, 0.52, 0, Math.PI / 2), placed(cyl(0.52, 0.52, 2.3, 14), 10.6, 0.52, 0, Math.PI / 2));
  }
  for (const p of parts) { p.applyMatrix4(m); out.push(p); }
}

function buildYard(M) {
  const group = new THREE.Group();
  const rnd = mulberry(7);
  const vehicles = [], building = [], marks = [], lamps = [], lampHeads = [];

  // Warehouse / cross-dock: front face at z = -58
  building.push(placed(box(150, 13, 28), 0, 6.5, -72));
  building.push(placed(box(150.6, 0.8, 28.6), 0, 13.2, -72));
  for (let i = 0; i < 18; i++) building.push(placed(box(2 + rnd() * 3, 1.4, 2 + rnd() * 2), -66 + rnd() * 132, 14.1, -80 + rnd() * 16));
  for (let x = -70; x <= 70; x += 4.2) {
    building.push(placed(box(3.1, 3.3, 0.25), x, 2.9, -57.9));
    building.push(placed(box(3.6, 0.3, 1.2), x, 4.75, -57.4)); // canopy
  }
  // gatehouse + boom
  building.push(placed(box(4, 3.2, 3), 70, 1.6, 9));
  building.push(placed(box(0.15, 0.15, 7), 68, 1.1, 3.5));

  // Docked trailers (perpendicular to the building)
  for (let x = -70; x <= 70; x += 4.2) if (rnd() > 0.28) trailerParts(x, -51.0, Math.PI / 2, vehicles, rnd() > 0.8);
  // Parking row behind the road
  for (let x = -72; x <= 72; x += 3.7) if (rnd() > 0.32) trailerParts(x, -24.5, Math.PI / 2, vehicles, false);
  // Front rows, kept outside the opening frame
  for (let x = -76; x <= 76; x += 3.7) if (Math.abs(x) > 30 && rnd() > 0.35) trailerParts(x, 22, -Math.PI / 2, vehicles, false);
  // a few trucks moving along the yard lanes
  trailerParts(-34, -37.5, 0, vehicles, true);
  trailerParts(26, -38.5, Math.PI, vehicles, true);
  trailerParts(-48, 0.2, 0, vehicles, true);

  // Lane / stall markings
  for (let x = -80; x <= 80; x += 6) for (const z of [-5.2, 5.2]) marks.push(placed(box(3, 0.02, 0.15), x, 0.012, z));
  for (let x = -73.85; x <= 74; x += 3.7) {
    marks.push(placed(box(0.12, 0.02, 15), x, 0.012, -24.5));
    if (Math.abs(x) > 28) marks.push(placed(box(0.12, 0.02, 15), x, 0.012, 22));
  }
  for (const z of [-31.5, -44.4, -17.2]) marks.push(placed(box(150, 0.02, 0.15), 0, 0.012, z));
  // light poles
  for (let x = -70; x <= 70; x += 20) for (const z of [-11, 11]) {
    if (Math.abs(x) < 35) continue; // keep the opening frame clear
    lamps.push(placed(cyl(0.1, 0.16, 11, 8), x, 5.5, z));
    lamps.push(placed(box(1.6, 0.12, 0.12), x + 0.7, 10.9, z));
    lampHeads.push(placed(box(0.7, 0.12, 0.4), x + 1.3, 10.85, z));
  }

  const mk = (geos, mat, shadow = true) => {
    const m = new THREE.Mesh(mergeGeometries(geos), mat);
    m.castShadow = shadow; m.receiveShadow = true; group.add(m); return m.geometry;
  };
  const gV = mk(vehicles, M.yard), gB = mk(building, M.building), gM = mk(marks, M.marking, false), gL = mk(lamps, M.frame);
  mk(lampHeads, M.lamp, false);

  const twin = new THREE.Group();
  twin.add(digitalTwin(gV, { points: 70000, edgeAngle: 30, lineOpacity: 0.55, size: 1.25 }));
  twin.add(digitalTwin(gB, { points: 38000, edgeAngle: 30, lineOpacity: 0.45, pointOpacity: 0.55, size: 1.1 }));
  twin.add(new THREE.LineSegments(new THREE.EdgesGeometry(gM, 30), wireMaterial({ opacity: 0.5 })));
  twin.add(new THREE.LineSegments(new THREE.EdgesGeometry(gL, 30), wireMaterial({ opacity: 0.4 })));
  return { group, twin };
}

// ---------- logistics network overlay ----------
function buildNetwork() {
  const group = new THREE.Group();
  const pos = [], dist = [], seed = [];
  const addPath = (points, s = Math.random()) => {
    let d = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      const len = a.distanceTo(b);
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z); dist.push(d, d + len); seed.push(s, s);
      d += len;
    }
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ground = (pts) => pts.map(([x, z]) => V(x, 0.08, z));
  const subdiv = (pts, step = 1.5) => {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const n = Math.max(1, Math.round(pts[i].distanceTo(pts[i + 1]) / step));
      for (let k = 1; k <= n; k++) out.push(pts[i].clone().lerp(pts[i + 1], k / n));
    }
    return out;
  };
  // Gate -> road -> lanes -> docks
  const docks = [-58.8, -37.8, -21, -4.2, 12.6, 33.6, 54.6];
  docks.forEach((x, i) => {
    const lane = i % 2 ? -38 : -41;
    addPath(subdiv(ground([[70, 3], [x + (i % 2 ? 6 : -6), 3], [x + (i % 2 ? 6 : -6), lane], [x, lane], [x, -44.5]])));
  });
  // Stall assignments from the road
  for (let x = -66; x <= 66; x += 14.8) addPath(subdiv(ground([[x, -2.5], [x, -14], [x + 1.5, -16.8]])));
  addPath(subdiv(ground([[-80, 0], [80, 0]])), 0.2);
  addPath(subdiv(ground([[-80, -37.5], [80, -37.5]])), 0.6);
  // Elevated data arcs linking hubs (truck <-> docks <-> gate)
  const hubs = [V(10.6, 3, 0), V(70, 3, 9), V(-58.8, 5, -58), V(0, 14, -72), V(54.6, 5, -58), V(-48, 3, 0), V(-34, 3, -37.5)];
  const link = (a, b, h) => {
    const mid = a.clone().lerp(b, 0.5); mid.y += h;
    addPath(new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(60));
  };
  link(hubs[0], hubs[1], 16); link(hubs[0], hubs[2], 28); link(hubs[0], hubs[3], 24); link(hubs[0], hubs[4], 22);
  link(hubs[1], hubs[4], 18); link(hubs[5], hubs[6], 12); link(hubs[6], hubs[2], 14); link(hubs[3], hubs[2], 12); link(hubs[3], hubs[4], 12);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  group.add(new THREE.LineSegments(g, flowMaterial()));

  // Hub markers: pulsing rings + light beams
  const rings = [];
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x6fd0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x3f9dff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const h of hubs) {
    const r = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.85, 64), ringMat.clone());
    r.rotation.x = -Math.PI / 2; r.position.set(h.x, 0.1, h.z); group.add(r); rings.push(r);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 26, 6, 1, true), beamMat);
    beam.position.set(h.x, 13, h.z); group.add(beam);
  }
  group.userData = { rings, ringMat, beamMat };
  return group;
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function asphaltTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'); const img = x.createImageData(512, 512);
  for (let i = 0; i < img.data.length; i += 4) { const v = 90 + Math.random() * 70; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90);
  return t;
}

export function buildWorld(scene, envMap) {
  const M = makeMaterials(envMap);
  const truck = buildTruckHD(envMap);
  const yard = buildYard(M);
  scene.add(truck.group, truck.twin, yard.group, yard.twin);

  const groundMat = new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: 0.86, metalness: 0.0, roughnessMap: asphaltTexture(), envMap, envMapIntensity: 0.12, fog: false });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const grid = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), gridMaterial());
  grid.rotation.x = -Math.PI / 2; grid.position.y = 0.03; scene.add(grid);

  const scan = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 160, 1, true), scanRingMaterial());
  scan.geometry.translate(0, 0.5, 0); scene.add(scan);

  const network = buildNetwork(); scene.add(network);

  // headlight glow sprite
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,245,225,1)'); gr.addColorStop(0.25, 'rgba(255,220,170,0.35)'); gr.addColorStop(1, 'rgba(255,200,150,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const flareMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const flare = new THREE.Sprite(flareMat); flare.position.set(10.5, 1.6, 0.95); flare.scale.set(2.2, 2.2, 1); scene.add(flare);

  return { ground, groundMat, scan, network, flare, contact: truck.contact, materials: M };
}
