import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/**
 * Career Pathway Environment — fully procedural, no external models or textures.
 *
 * One route leaves the start platform intact, reaches a decision platform and
 * then breaks apart: dropped, rotated and offset segments, two side branches
 * that never arrive, and — far down the axis — a lit gateway (career clarity).
 * Everything is instanced: 7 meshes, 7 draw calls (plus one shadow pass that is
 * rendered once, because nothing in the world moves — only the camera does).
 */

const SLAB = { w: 3, h: 0.4, l: 5 };
const PLATFORM = { w: 7, h: 0.5, l: 7 };
const HALF_PI = Math.PI / 2;

/* x, y, z, rotY, rotZ, intact? */
const SLABS = [
  // Start → decision platform: the part of the journey that still connects.
  [0, 0, -6.05, 0, 0, true],
  [0, 0, -11.15, 0, 0, true],
  // Straight on: the first major break, then drifting fragments.
  [0.3, -0.9, -25.5, 0.06, 0.09, false],
  [1.9, 0.5, -32.5, -0.14, -0.03, false],
  [1.2, 0.2, -38.3, 0.05, 0, false],
  [1.5, 0.6, -50.1, 0, 0, true],
  [0.2, -0.6, -57.0, 0.12, -0.07, false],
  [-0.5, 1.4, -63.5, -0.05, 0.03, false],
  // Left branch: starts well, sinks away.
  [-6.1, 0, -17.2, HALF_PI, 0, true],
  [-12.3, -0.7, -18.7, HALF_PI + 0.2, 0, false],
  // Right branch: climbs, then loses its footing.
  [6.1, 0, -17.2, HALF_PI, 0, true],
  [13.6, 1.9, -19.6, HALF_PI - 0.25, 0, false],
];

/* x, y, z, rotY, scale */
const PLATFORMS = [
  [0, 0, 0, 0, 1],
  [0, 0, -17.2, 0, 1],
  [1.5, 0.6, -44, 0, 1],
  [-19.6, -1.2, -21.2, 0.2, 0.85],
  [20.0, 2.4, -23.2, -0.25, 0.85],
  [0, 3, -72, 0, 1.5], // destination
];

/* Steps: right-branch climb and the final rise to the destination. */
const STEPS = [
  ...[0, 1, 2, 3].map((i) => [9.2 + i * 0.85, 0.3 + i * 0.36, -17.2, HALF_PI]),
  ...[0, 1, 2, 3].map((i) => [-0.3, 1.9 + i * 0.3, -65.4 - i * 0.42, 0]),
];

/* Tall slabs flanking the route: x, top y, z, width, depth, rotY */
const MONOLITHS = [
  [-12.0, 4.5, -6, 1.4, 0.5, 0.25],
  [-15.0, 8.0, -34, 1.6, 0.6, 0.1],
  [-10.5, 5.5, -50, 1.3, 0.5, 0.3],
  [-9.0, 11.0, -70, 1.8, 0.6, 0.12],
  [9.0, 11.0, -70, 1.8, 0.6, -0.12],
  [24.0, 6.0, -44, 1.6, 0.6, -0.5],
];

const DESTINATION = new THREE.Vector3(0, 3, -72);

/* Camera rail — scroll progress 0 → 1 travels these two curves together. */
const CAMERA_POSITIONS = [
  [9.5, 8.2, 17.0], // rest: establishing three-quarter view
  [7.0, 6.2, 9.5], // A: drift, reveal depth
  [2.8, 3.8, -6.5], // B: advance along the intact run
  [0.9, 2.7, -19.0], // C: at the far edge of the decision platform
];
const CAMERA_TARGETS = [
  [0, 0.6, -22],
  [0, 0.4, -22],
  [0.3, -0.3, -27],
  [0.5, -0.6, -31], // the first broken segment — Section 02 starts from here
];
const INTRO_OFFSET = new THREE.Vector3(3.5, 4.5, 6.5);

const KEY = 4.4; // sun
const HEMI = 0.62; // sky fill

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createPathwayScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearAlpha(0); // the CSS gradient behind the canvas is the sky
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // static world: bake once

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x2b3796, 0.016);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 220);

  /* ---------- Lights ---------- */
  const hemi = new THREE.HemisphereLight(0xc3ccff, 0x141a52, HEMI);
  const key = new THREE.DirectionalLight(0xfff3e6, KEY);
  // High, from the front-left: tops read bright, faces turned away fall off.
  key.target.position.set(0, 0, -36);
  key.position.set(-26, 50, -15);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.05;
  Object.assign(key.shadow.camera, { left: -42, right: 42, top: 52, bottom: -52, near: 1, far: 130 });
  key.shadow.camera.updateProjectionMatrix();
  const gateLight = new THREE.PointLight(0xaab4ff, 90, 46, 2);
  gateLight.position.set(0, 7.5, -69.5);
  scene.add(hemi, key, key.target, gateLight);

  /* ---------- Materials (shared) ---------- */
  // Lambert, not Standard: the surfaces are matte anyway, and the PBR shader takes
  // many seconds to compile on integrated GPUs (it stalled the preloader).
  const stone = new THREE.MeshLambertMaterial({ color: 0xe8ebff });
  const structure = new THREE.MeshLambertMaterial({ color: 0xbfc7f2 });
  const marking = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const gateGlow = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });

  /* ---------- Geometry ---------- */
  const slabGeo = new RoundedBoxGeometry(SLAB.w, SLAB.h, SLAB.l, 4, 0.12);
  const platformGeo = new RoundedBoxGeometry(PLATFORM.w, PLATFORM.h, PLATFORM.l, 5, 0.22);
  const stepGeo = new RoundedBoxGeometry(2.6, 0.3, 0.85, 3, 0.08);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const ringGeo = new THREE.RingGeometry(1.5, 1.6, 64);
  const disposables = [slabGeo, platformGeo, stepGeo, boxGeo, ringGeo, stone, structure, marking, gateGlow];

  const m = new THREE.Matrix4();
  const local = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const compose = (x, y, z, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
    m.compose(v.set(x, y, z), q.setFromEuler(e.set(0, ry, rz, 'YXZ')), s.set(sx, sy, sz));

  const instanced = (geo, mat, count, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    scene.add(mesh);
    return mesh;
  };

  /* Structure boxes: supports under every piece, monoliths, gateway frame. */
  const structureCount = SLABS.length + PLATFORMS.length + MONOLITHS.length + 3;
  const structures = instanced(boxGeo, structure, structureCount);
  let si = 0;
  const DEPTH = 46; // supports run down into the fog

  /* Path markings: one strip per slab, lit where the route is intact. */
  const strips = instanced(boxGeo, marking, SLABS.length, { cast: false, receive: false });
  const BRIGHT = new THREE.Color(0xbdf3ff);
  const DIM = new THREE.Color(0x6f78d8);

  const slabs = instanced(slabGeo, stone, SLABS.length);
  SLABS.forEach(([x, y, z, ry, rz, intact], i) => {
    slabs.setMatrixAt(i, compose(x, y, z, ry, rz));
    // Strip sits on the slab's top face and inherits its tilt.
    local.makeTranslation(0, SLAB.h / 2 + 0.012, 0).scale(s.set(0.14, 0.024, intact ? SLAB.l - 0.6 : SLAB.l * 0.45));
    strips.setMatrixAt(i, local.premultiply(m));
    strips.setColorAt(i, intact ? BRIGHT : DIM);
    // Intact slabs stand on a proper pier; broken ones on a thin, uncertain stem.
    const pier = intact ? 0.55 : 0.26;
    structures.setMatrixAt(si++, compose(x, y - SLAB.h / 2 - DEPTH / 2, z, ry, 0, pier, DEPTH, pier));
  });

  const platforms = instanced(platformGeo, stone, PLATFORMS.length);
  const rings = instanced(ringGeo, marking, PLATFORMS.length, { cast: false, receive: false });
  PLATFORMS.forEach(([x, y, z, ry, scale], i) => {
    platforms.setMatrixAt(i, compose(x, y, z, ry, 0, scale, 1, scale));
    structures.setMatrixAt(si++, compose(x, y - PLATFORM.h / 2 - DEPTH / 2, z, ry, 0, 1.5 * scale, DEPTH, 1.5 * scale));
    // Decision ring, laid flat on the platform.
    m.compose(v.set(x, y + PLATFORM.h / 2 + 0.014, z), q.setFromEuler(e.set(-HALF_PI, 0, ry, 'YXZ')), s.set(scale, scale, 1));
    rings.setMatrixAt(i, m);
    rings.setColorAt(i, i < 2 || i === PLATFORMS.length - 1 ? BRIGHT : DIM);
  });

  const steps = instanced(stepGeo, stone, STEPS.length);
  STEPS.forEach(([x, y, z, ry], i) => steps.setMatrixAt(i, compose(x, y, z, ry)));

  MONOLITHS.forEach(([x, top, z, w, d, ry]) => {
    const height = top + DEPTH;
    structures.setMatrixAt(si++, compose(x, top - height / 2, z, ry, 0, w, height, d));
  });

  /* Destination gateway: two posts, a lintel and the lit opening. */
  const gate = { width: 4.6, height: 9, post: 0.7 };
  const gateBase = DESTINATION.y + PLATFORM.h / 2;
  const gateZ = DESTINATION.z - 1.5;
  [-1, 1].forEach((side) =>
    structures.setMatrixAt(si++, compose((side * gate.width) / 2, gateBase + gate.height / 2, gateZ, 0, 0, gate.post, gate.height, gate.post)),
  );
  structures.setMatrixAt(
    si++,
    compose(0, gateBase + gate.height + gate.post / 2, gateZ, 0, 0, gate.width + gate.post, gate.post, gate.post),
  );
  // Light pools at the threshold and thins toward the top of the opening.
  const openingGeo = new THREE.PlaneGeometry(gate.width - gate.post, gate.height);
  openingGeo.setAttribute(
    'color',
    new THREE.Float32BufferAttribute([0.62, 0.68, 1, 0.62, 0.68, 1, 1, 1, 1, 1, 1, 1], 3), // top pair, bottom pair
  );
  gateGlow.vertexColors = true;
  const opening = new THREE.Mesh(openingGeo, gateGlow);
  opening.position.set(0, gateBase + gate.height / 2, gateZ);
  scene.add(opening);
  disposables.push(opening.geometry);

  /* ---------- Camera rig ---------- */
  const positionCurve = new THREE.CatmullRomCurve3(CAMERA_POSITIONS.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const targetCurve = new THREE.CatmullRomCurve3(CAMERA_TARGETS.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const position = new THREE.Vector3();
  const target = new THREE.Vector3();
  const right = new THREE.Vector3();

  /** Everything GSAP animates lives here; the scene just reads it. */
  const state = {
    progress: 0, // scroll, 0 → 1
    intro: 1, // reveal, 1 → 0
    shift: 0.17, // how far right of centre the scene sits (fraction of width)
    pointerX: 0,
    pointerY: 0,
  };
  const pointer = { x: 0, y: 0 };
  let width = 1;
  let height = 1;
  let allowShift = true;
  let lastKey = '';
  let needsShadow = true;

  const update = () => {
    const p = Math.min(1, Math.max(0, state.progress));
    positionCurve.getPoint(p, position);
    targetCurve.getPoint(p, target);
    position.addScaledVector(INTRO_OFFSET, state.intro);

    // Pointer parallax: a small lateral/vertical lean, never a rotation of the world.
    camera.position.copy(position);
    camera.lookAt(target);
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    camera.position.addScaledVector(right, pointer.x * 0.35);
    camera.position.y += pointer.y * 0.2;
    camera.lookAt(target);

    const shift = allowShift ? state.shift : 0;
    if (shift > 0.0005) camera.setViewOffset(width, height, -width * shift, 0, width, height);
    else camera.clearViewOffset();

    // Phase B dims the world slightly; Phase C lets the light settle on the break.
    const uncertainty = smoothstep(0.25, 0.7, p) * (1 - 0.35 * smoothstep(0.8, 1, p));
    key.intensity = KEY * (1 - 0.45 * uncertainty);
    hemi.intensity = HEMI * (1 - 0.3 * uncertainty);
    gateLight.intensity = 90 * (1 - 0.4 * uncertainty);
    scene.fog.density = 0.016 + 0.007 * uncertainty + 0.034 * state.intro;
  };

  /** Called every frame; only draws when something actually changed. */
  const tick = (dt = 1 / 60) => {
    const k = 1 - Math.exp(-dt * 3.5);
    pointer.x += (state.pointerX - pointer.x) * k;
    pointer.y += (state.pointerY - pointer.y) * k;
    const frameKey = `${state.progress.toFixed(5)}|${state.intro.toFixed(5)}|${state.shift.toFixed(4)}|${pointer.x.toFixed(4)}|${pointer.y.toFixed(4)}|${width}x${height}`;
    if (frameKey === lastKey) return false;
    lastKey = frameKey;
    render();
    return true;
  };

  const render = () => {
    update();
    if (needsShadow) {
      renderer.shadowMap.needsUpdate = true;
      needsShadow = false;
    }
    renderer.render(scene, camera);
  };

  const resize = (w, h) => {
    width = Math.max(1, Math.round(w));
    height = Math.max(1, Math.round(h));
    allowShift = width >= 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width / height < 1 ? 52 : 38;
    camera.updateProjectionMatrix();
    lastKey = '';
  };

  /**
   * Compile shaders off the main thread where the browser allows it, then draw
   * one frame, so the first visible frame is instant and the preloader's own
   * animation keeps running smoothly in the meantime.
   */
  const warmUp = async () => {
    await renderer.compileAsync(scene, camera);
    render();
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    key.shadow.map?.dispose();
    renderer.dispose();
  };

  return { state, tick, render, resize, warmUp, dispose };
}
