import * as THREE from 'three';
import { gsap } from 'gsap';
import { buildPrism, proceduralEnvironment } from '../scene/prism.js';
import { buildChamber } from '../scene/chamber.js';
import { CAMERA_PATH } from '../scene/chamber.config.js';
import { createArtworkPlane, setArtworkTexture, setArtworkReveal } from '../scene/artwork.js';

// One renderer, one fixed canvas, two scenes. Only the active scene is drawn,
// and nothing is drawn while no 3D section is on screen.

const artUrl = work => work.src ?? `/artwork/${work.id}-1600.webp`;
const easeInOutCubic = x => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export async function createStage(canvas, { ringText, gallery, onWorkChange }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(0x040406, 1);

  const pointer = new THREE.Vector2();       // -1..1, damped
  const pointerTarget = new THREE.Vector2();
  addEventListener('pointermove', e => pointerTarget.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });

  // ---------- prism scene ----------
  const prismScene = new THREE.Scene();
  prismScene.background = new THREE.Color(0x040406);
  prismScene.environment = proceduralEnvironment(renderer);
  const prismCam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
  const prism = await buildPrism({ ringText });
  prismScene.add(prism.group);
  let prismP = 0, prismCollapse = 0;

  // ---------- chamber scene (built lazily) ----------
  const chamberScene = new THREE.Scene();
  chamberScene.background = new THREE.Color(0x030305);
  const chamberCam = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.05, 120);
  const pathP = new THREE.CatmullRomCurve3(CAMERA_PATH.map(k => new THREE.Vector3(...k.p)), false, 'centripetal');
  const pathT = new THREE.CatmullRomCurve3(CAMERA_PATH.map(k => new THREE.Vector3(...k.t)), false, 'centripetal');
  const look = new THREE.Vector3();
  let chamber = null, chamberPromise = null, art = null;
  let descentTarget = 0, descent = 0;
  const loader = new THREE.TextureLoader();
  const texCache = new Map();
  const loadTex = idx => {
    if (!texCache.has(idx)) texCache.set(idx, loader.loadAsync(artUrl(gallery[idx])));
    return texCache.get(idx);
  };
  let workIdx = 0, swapping = false;

  function ensureChamber() {
    if (chamberPromise) return chamberPromise;
    chamberPromise = (async () => {
      chamber = await buildChamber({ lightmapUrl: n => `/lightmaps/${n}.webp`, loader });
      chamberScene.add(chamber.group);
      const tex = await loadTex(0);
      art = createArtworkPlane({ texture: tex, boxW: chamber.frameBox.w, boxH: chamber.frameBox.h, isPlaceholder: gallery[0].isPlaceholder });
      art.position.copy(chamber.artworkAnchor);
      chamberScene.add(art);
      setArtworkReveal(art, 1);
      renderer.compile(chamberScene, chamberCam);
      loadTex(1); loadTex(gallery.length - 1);
      onWorkChange?.(0);
    })();
    return chamberPromise;
  }

  async function showWork(i) {
    if (!art || swapping) return;
    const next = (i + gallery.length) % gallery.length;
    if (next === workIdx) return;
    swapping = true;
    const texP = loadTex(next);
    const o = { t: 1 };
    await gsap.to(o, { t: 0, duration: 0.45, ease: 'power2.in', onUpdate: () => setArtworkReveal(art, o.t) });
    setArtworkTexture(art, await texP, gallery[next].isPlaceholder);
    workIdx = next;
    onWorkChange?.(next);
    setArtworkReveal(art, 0);
    await gsap.to(o, { t: 1, duration: 0.7, ease: 'power3.out', onUpdate: () => setArtworkReveal(art, o.t) });
    loadTex((next + 1) % gallery.length); loadTex((next - 1 + gallery.length) % gallery.length);
    swapping = false;
  }

  // ---------- frame ----------
  let active = null;
  function render(time) {
    if (!active || document.hidden) return;
    pointer.lerp(pointerTarget, 0.05);
    if (active === 'prism') {
      prism.setProgress(prismP, prismCollapse);
      prism.update(time);
      prismCam.position.set(0.3 + pointer.x * 0.35, 0.75 - pointer.y * 0.2, 7.8 - prismP * 1.4);
      prismCam.lookAt(0.6, 0, 0);
      renderer.render(prismScene, prismCam);
    } else if (active === 'chamber' && chamber) {
      descent += (descentTarget - descent) * 0.08;
      const e = easeInOutCubic(THREE.MathUtils.clamp(descent, 0, 1));
      chamberCam.position.copy(pathP.getPoint(e));
      look.copy(pathT.getPoint(e));
      look.x += pointer.x * 0.35 * e; look.y -= pointer.y * 0.2 * e;
      chamberCam.lookAt(look);
      chamber.update(time, chamberCam);
      renderer.render(chamberScene, chamberCam);
    }
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    for (const c of [prismCam, chamberCam]) { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); }
  }
  addEventListener('resize', resize);
  renderer.compile(prismScene, prismCam);

  return {
    render,
    ensureChamber,
    setActive(name) { active = name; canvas.classList.toggle('is-on', !!name); },
    get active() { return active; },
    setPrism(p, collapse = 0) { prismP = p; prismCollapse = collapse; },
    setDescent(p) { descentTarget = p; },
    jumpDescent(p) { descentTarget = descent = p; },
    next() { return showWork(workIdx + 1); },
    prev() { return showWork(workIdx - 1); },
    get workIdx() { return workIdx; },
  };
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2'); // three.js r163+ requires WebGL 2
  } catch { return false; }
}
