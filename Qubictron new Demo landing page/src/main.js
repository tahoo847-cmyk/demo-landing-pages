import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { U, skyMaterial } from './materials.js';
import { buildWorld } from './world.js';
import { buildShipment, SEL, CONTAINER } from './shipment.js';
import { createSequence } from './sequence.js';
import { buildSection03 } from './section03.js';
import { initFooter } from './footer.js';

gsap.registerPlugin(ScrollTrigger);

// ---------- renderer / scene ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const PR = Math.min(window.devicePixelRatio, 1.75);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // three r187 removed PCFSoft and already fell back to PCF (same output, no warning)
U.uPR.value = PR;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 0.5, 2500);

const sunDir = new THREE.Vector3(0.12, 0.012, -1).normalize();
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 48, 24), skyMaterial(sunDir));
sky.renderOrder = -1;
scene.add(sky);

// Environment map baked from the sunset sky (reflections on paint/chrome/glass)
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
const envSky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMaterial(sunDir));
envSky.material.uniforms.uIntro.value = 1;
envScene.add(envSky);
const envMap = pmrem.fromScene(envScene, 0.02).texture;

const fogWarm = new THREE.Color(0x3a1d12), fogCold = new THREE.Color(0x02060d);
const fogHorizon = new THREE.Color(0.42, 0.2, 0.09); // matches the sky near the horizon (linear)
scene.fog = new THREE.Fog(fogWarm.clone(), 45, 260);

// Lighting: low sunset backlight + warm bounce + headlights
const sun = new THREE.DirectionalLight(0xff9a55, 4.2);
sun.position.copy(new THREE.Vector3(sunDir.x, 0.16, sunDir.z).normalize().multiplyScalar(90));
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 14, bottom: -14, near: 10, far: 200 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun);
const bounce = new THREE.DirectionalLight(0xffb98a, 0.55);
bounce.position.set(-20, 12, 40);
scene.add(bounce);
const hemi = new THREE.HemisphereLight(0x4a3a40, 0x0a0806, 0.6);
scene.add(hemi);
// Vehicle shaping: high back rim catches roof/top edges, cool soft fill opens the shadow side
const rim = new THREE.DirectionalLight(0xffc89a, 2.2);
rim.position.set(-10, 46, -30); // high enough that its ground specular lobe falls outside the opening frame
scene.add(rim);
const fill = new THREE.DirectionalLight(0xa4adbb, 0.3);
fill.position.set(6, 4, 40);
scene.add(fill);
const headLight = new THREE.SpotLight(0xffe4bd, 160, 60, 0.42, 0.75, 1.4);
headLight.position.set(10.9, 1.6, 0);
headLight.target.position.set(40, 0, 0);
scene.add(headLight, headLight.target);

pmrem.dispose(); // generator's ping-pong target + blur shader are not needed once the env map is baked
const world = buildWorld(scene, envMap);
const ship = buildShipment(scene, renderer);
const net = buildSection03(scene, renderer, camera, ship.env);

// ---------- GPU budget: light rigs + cached shadow maps ----------
// Every MeshStandardMaterial fragment evaluates every light in the scene, whatever its intensity, and
// every castShadow light re-renders its shadow map each frame. Two rigs never overlap in time:
//   rig A = Section 01 sunset rig + Section 02 shipment rig (zero from Section 03 r >= 0.18)
//   rig B = Section 03 harbour rig (zero until Section 03 r > 0.02)
// A rig is removed from the light set while it is fully off (pixel-identical: its lights are at 0).
// All three combinations (A, A+B, B) are pre-compiled after load, so switching never compiles a shader.
// ?budget=off restores the previous behaviour (all lights always on, shadows every frame, sky always
// drawn) for A/B comparison or instant rollback, like ?render=live does for the hybrid frames.
let BUDGET = new URLSearchParams(location.search).get('budget') !== 'off';
const RIG_A = [sun, bounce, hemi, rim, fill, headLight, ...ship.lights], RIG_B = net.lights;
function setRigs(a, b) { if (!BUDGET) a = b = true; for (const l of RIG_A) l.visible = a; for (const l of RIG_B) l.visible = b; }
setRigs(true, false);
// Shadow casters never move (lights, shadow cameras and meshes are static; only visibility changes), so
// shadow maps are re-rendered only when what is visible / lit changes, not 60 times a second.
renderer.shadowMap.autoUpdate = !BUDGET;
let shadowSig = '';
net.onReady((rt) => {
  const prevRT = renderer.getRenderTarget(), vS = ship.group.visible, vN = net.group.visible;
  const a = RIG_A[0].visible, b = RIG_B[0].visible;
  ship.group.visible = net.group.visible = true;
  renderer.setRenderTarget(rt);
  const jobs = [[true, false], [true, true], [false, true]].map(([ra, rb]) => {
    setRigs(ra, rb);
    return renderer.compileAsync ? renderer.compileAsync(scene, camera) : renderer.compile(scene, camera);
  });
  renderer.setRenderTarget(prevRT); ship.group.visible = vS; net.group.visible = vN; setRigs(a, b);
  // compile() does not cover the shadow-pass depth shaders (three.js reuses one depth material whose
  // map/side are re-assigned per object, keyed by the active light set) nor the tilt-shift pass; they
  // compiled on the first frame of Sections 02/03 and at some backward boundaries (90-220 ms hitches).
  // Warm them by rendering the REAL frame at a few scroll states, one per idle task, restoring the real
  // state in the same task (rAF always runs before paint, so these frames are never seen).
  // after the intro reveal (or 4 s, whichever is first: the intro only advances while the tab is drawn)
  const introDone = Promise.race([introTl.then(() => 0), new Promise((res) => setTimeout(res, 4000))]);
  return Promise.all(jobs).then(() => introDone).then(() => warmSteps(0));
});
const WARM = [[0.5, 0], [0.95, 0], [1, 0.03], [1, 0.15], [1, 0.5], [1, 0.97], [1, 0.15], [1, 0.02], [0.5, 0]];
let lastScroll = 0;
addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
function warmSteps(i = 0) {
  // never while the user is scrolling (a warm step is a full extra frame of GPU work)
  if (capturing || performance.now() - lastScroll < 400) return setTimeout(() => warmSteps(i), 250);
  const saved = { p: state.p, q: state.q, r: state.r, intro: state.intro };
  Object.assign(state, { p: 1, q: WARM[i][0], r: WARM[i][1], intro: 1 });
  step(1 / 60);
  Object.assign(state, saved);
  shadowSig = '';                       // the real state re-renders its own shadow maps next frame
  if (++i < WARM.length) setTimeout(() => warmSteps(i), 60);
  else window.__qx.warm = Math.round(performance.now());   // debug: when pre-warming finished
}

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.4, 0.92);
composer.addPass(bloom);
// Section 03 only: tilt-shift depth of field (sharp horizontal band, soft foreground/background)
const tilt = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uAmt: { value: 0 }, uFocus: { value: 0.46 }, uRes: { value: new THREE.Vector2(innerWidth, innerHeight) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uAmt; uniform float uFocus; uniform vec2 uRes; varying vec2 vUv;
    void main(){
      float b = smoothstep(0.14, 0.5, abs(vUv.y - uFocus)) * uAmt * 7.0;
      vec4 c = texture2D(tDiffuse, vUv);
      if (b < 0.05) { gl_FragColor = c; return; }
      vec4 acc = c; float w = 1.0;
      for (int i = 0; i < 12; i++) {
        float a = float(i) * 2.39996; float r = sqrt(float(i) + 0.5) / 3.5;
        acc += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * b / uRes); w += 1.0;
      }
      gl_FragColor = acc / w;
    }`
});
tilt.enabled = false;
composer.addPass(tilt);
composer.addPass(new OutputPass());
const grain = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.35 }, uNoise: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uVig; uniform float uNoise; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float v = smoothstep(0.95, 0.25, length(vUv - 0.5) * 1.25);
      c.rgb *= mix(1.0, v, uVig);
      c.rgb += (h(vUv * 900.0 + uTime) - 0.5) * 0.035 * uNoise;
      gl_FragColor = c;
    }`
});
composer.addPass(grain);

// ---------- camera choreography (keyed to scroll progress) ----------
const KEYS = [
  { p: 0.00, pos: [0.8, 1.45, 31], tgt: [0.4, 2.35, 0], fov: 27 },   // profile, sunset silhouette
  { p: 0.20, pos: [-0.6, 2.4, 27.5], tgt: [0.4, 2.2, 0], fov: 29 },  // slow push-in
  { p: 0.40, pos: [-11, 11, 30], tgt: [0.5, 1.6, -2], fov: 33 },     // rise over the shoulder
  { p: 0.62, pos: [-12, 38, 34], tgt: [0, 0, -11], fov: 37 },        // yard reveals
  { p: 0.82, pos: [-4, 70, 22], tgt: [0, 0, -14], fov: 40 },         // aerial
  { p: 1.00, pos: [0, 90, 5], tgt: [0, 0, -15], fov: 40 }            // clean top-down stop
];
const posCurve = new THREE.CatmullRomCurve3(KEYS.map(k => new THREE.Vector3(...k.pos)), false, 'centripetal');
const tgtCurve = new THREE.CatmullRomCurve3(KEYS.map(k => new THREE.Vector3(...k.tgt)), false, 'centripetal');
function curveU(p, keys = KEYS) {
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (p <= b.p) { const t = (p - a.p) / (b.p - a.p); return { u: (i + t) / (keys.length - 1), fov: THREE.MathUtils.lerp(a.fov, b.fov, smooth(t)) }; }
  }
  return { u: 1, fov: keys.at(-1).fov };
}

// Section 02 camera: starts exactly on the Section 01 end frame and is applied as an offset from it,
// so the hand-off between the two scroll regions is a single continuous move.
const KEYS2 = [
  { p: 0.00, pos: [0, 90, 5], tgt: [0, 0, -15], fov: 40 },            // = Section 01 top-down stop
  { p: 0.12, pos: [14, 52, 44], tgt: [3, 0, 10], fov: 38 },           // descend toward the container apron
  { p: 0.24, pos: [36, 17, 60], tgt: [8, 2, 20], fov: 34 },           // low approach, stacks parallax past
  { p: 0.34, pos: [21.4, 8.1, 44.5], tgt: [10.2, 3.6, 20.3], fov: 30 },// three-quarter on QBC-001
  { p: 0.60, pos: [20, 7.4, 42.6], tgt: [10, 3.4, 20.4], fov: 29 },   // slow push (tracking / ETA)
  { p: 0.80, pos: [16.6, 8, 43.6], tgt: [9.6, 3.5, 20.6], fov: 29 },  // slight orbit (risk)
  { p: 1.00, pos: [-10, 40, 78], tgt: [0, 0, 1], fov: 36 }         // pull back: connected yard, hold for Section 03
];
const posCurve2 = new THREE.CatmullRomCurve3(KEYS2.map(k => new THREE.Vector3(...k.pos)), false, 'centripetal');
const tgtCurve2 = new THREE.CatmullRomCurve3(KEYS2.map(k => new THREE.Vector3(...k.tgt)), false, 'centripetal');
const P2_0 = new THREE.Vector3(...KEYS2[0].pos), T2_0 = new THREE.Vector3(...KEYS2[0].tgt);

// Section 03 camera: same offset scheme, starting on the Section 02 end frame. It flies low through the
// yard's data arcs, crosses open water to the port terminal 320 m away, then works the story.
const RS = net.hero;                                   // top of the hero container (QBC-248)
const pw = (x, y, z) => [x, y, z - 320];               // port-local -> world (port origin at z = -320)
// Story shipments sit at port-local x = -48 / -34 / -20, z = 10 (A, B = QBC-248, C). Every frame leaves
// the upper-left for the headline and, from Phase 02, the right third for the connected-view panel.
const KEYS3 = [
  { p: 0.00, pos: [-10, 40, 78], tgt: [0, 0, 1], fov: 36 },              // = Section 02 end frame
  { p: 0.07, pos: [-2, 24, 4], tgt: [0, 18, -120], fov: 44 },            // through the yard's data arcs
  { p: 0.15, pos: pw(-20, 46, 170), tgt: pw(-30, 6, 0), fov: 40 },       // over the water, terminal materialises
  { p: 0.24, pos: pw(2, 17, 66), tgt: pw(-44, 7, 2), fov: 34 },          // 01: three shipments, three sources
  { p: 0.34, pos: pw(-4, 18, 62), tgt: pw(-45, 7.5, 2), fov: 34 },
  { p: 0.46, pos: pw(-52, 23, 64), tgt: pw(-20, 4, -2), fov: 37 },       // 02: data travels to one view (panel right)
  { p: 0.56, pos: pw(-55, 22, 60), tgt: pw(-21, 4, -2), fov: 37 },
  { p: 0.66, pos: pw(-46, 9, 36), tgt: pw(-25, 3.6, 4), fov: 32 },       // 03: QBC-248 needs attention
  { p: 0.76, pos: pw(-47, 9.5, 34), tgt: pw(-25, 3.8, 4), fov: 31 },
  { p: 0.87, pos: pw(-50, 13, 44), tgt: pw(-22, 4, 2), fov: 33 },        // 04: decide and act
  { p: 1.00, pos: pw(-130, 165, 165), tgt: pw(-15, 0, -25), fov: 38 }    // 05: connected terminal, hold
];
const posCurve3 = new THREE.CatmullRomCurve3(KEYS3.map(k => new THREE.Vector3(...k.pos)), false, 'centripetal');
const tgtCurve3 = new THREE.CatmullRomCurve3(KEYS3.map(k => new THREE.Vector3(...k.tgt)), false, 'centripetal');
const P3_0 = new THREE.Vector3(...KEYS3[0].pos), T3_0 = new THREE.Vector3(...KEYS3[0].tgt);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// ---------- typography ----------
function splitType(el) {
  const chars = [];
  el.querySelectorAll('[data-text]').forEach((line) => {
    line.textContent = '';
    for (const ch of line.dataset.text) {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch === ' ' ? ' ' : ch;
      line.appendChild(s); chars.push(s);
    }
  });
  const cursor = document.createElement('span'); cursor.className = 'cursor';
  return { chars, cursor, shown: -1 };
}
function setTyped(t, prog) {
  const n = Math.round(prog * t.chars.length);
  if (n === t.shown) return;
  t.chars.forEach((c, i) => c.classList.toggle('on', i < n));
  const anchor = t.chars[Math.max(0, n - 1)];
  if (n === 0) t.chars[0].before(t.cursor); else anchor.after(t.cursor);
  t.cursor.classList.toggle('hide', n === 0 || (n >= t.chars.length && prog >= 1));
  t.shown = n;
}
const headline = document.getElementById('headline');
const support = document.getElementById('support');
const typeA = splitType(headline);
const typeB = splitType(support);
const hud = { cue: document.getElementById('cue'), eyebrow: document.getElementById('eyebrow') };

// ---------- scroll ----------
const state = { p: 0, intro: 0, q: 0, r: 0 };
// Each progress value has its own smoothing tween that only ever touches its own property.
// (A shared gsap.to(..., overwrite: true) on `state` killed the other in-flight tweens — q and the
// intro — so scrolling back left Section 02 half-applied over Section 01.)
const pTo = gsap.quickTo(state, 'p', { duration: 0.9, ease: 'power2.out' });
const qTo = gsap.quickTo(state, 'q', { duration: 0.9, ease: 'power2.out' });
// Boundary callbacks pin the value exactly at 0/1 even on fast scrolls/jumps past a section edge.
const stP = ScrollTrigger.create({
  trigger: '#opener', start: 'top top', end: 'bottom bottom',
  onUpdate: (self) => pTo(self.progress), onLeave: () => pTo(1), onLeaveBack: () => pTo(0)
});
// Section 02 progress begins the instant Section 01 ends (no dead scroll between them)
const stQ = ScrollTrigger.create({
  trigger: '#shipment', start: 'top bottom', end: 'bottom bottom',
  onUpdate: (self) => qTo(self.progress), onLeave: () => qTo(1), onLeaveBack: () => qTo(0)
});
// Section 03 progress begins the instant Section 02 ends
const rTo = gsap.quickTo(state, 'r', { duration: 0.9, ease: 'power2.out' });
const stR = ScrollTrigger.create({
  trigger: '#network', start: 'top bottom', end: 'bottom bottom',
  onUpdate: (self) => rTo(self.progress), onLeave: () => rTo(1), onLeaveBack: () => rTo(0)
});
// Safety net: every frame, re-aim each smoothing tween at ScrollTrigger's own progress for the current
// scroll position, so a missed callback (tab hidden mid-scroll, etc.) can never leave a section off-target.
const SYNC = [[stP, pTo, -1], [stQ, qTo, -1], [stR, rTo, -1]];
function syncProgress() {
  for (const s of SYNC) { const v = s[0].progress; if (v !== s[2]) { s[2] = v; s[1](v); } }
}

// ---------- Section 02 DOM ----------
const s2 = {
  msgs: [...document.querySelectorAll('.s2 .msg')],
  final: document.getElementById('s2-final'),
  panel: document.getElementById('panel'),
  tabs: [...document.querySelectorAll('#panel .tabs span')],
  blk: [...document.querySelectorAll('#panel .blk')],
  prog: document.getElementById('route-prog'),
  shipDot: document.getElementById('route-ship'),
  etaOld: document.getElementById('eta-old'),
  etaNew: document.getElementById('eta-new'),
  delta: document.getElementById('eta-delta'),
  riskBody: document.getElementById('risk-body'),
  meter: document.getElementById('risk-meter'),
  link: document.getElementById('link-path'),
  linkDot: document.getElementById('link-dot'),
  linkSvg: document.getElementById('s2-link')
};
const routeLen = s2.prog.getTotalLength();
s2.prog.style.strokeDasharray = `${routeLen}`;
let panelH = s2.panel.offsetHeight, panelW = s2.panel.offsetWidth;
document.fonts.ready.then(() => { panelH = s2.panel.offsetHeight; fitUI(); });

// ---------- desktop fit ----------
// The info panels and source cards are fixed-pixel designs. On short desktop viewports (1366x768,
// 1280x720) the Section 02 card (750 px) and the fully expanded Connected View (~690 px) no longer fit
// between the nav and the bottom edge, and the 240 px source cards overlap, because the 3D spacing between
// the shipments follows the viewport height. Each is scaled (and re-centred) ONLY when it does not fit;
// at 1600x900 and larger every value below is the original layout (k = 1, CSS position).
const NAV_CLEAR = 92, BOTTOM_CLEAR = 16;
const fit = { k2: 1, c2: 0, k3: 1, h3: 0, kTag: 1 };
function fitUI() {
  const H = innerHeight, avail = H - NAV_CLEAR - BOTTOM_CLEAR;
  // Section 02 card: centred (transform-origin centre) at 50% + 30 px by design
  panelH = s2.panel.offsetHeight; panelW = s2.panel.offsetWidth;
  fit.k2 = Math.min(1, avail / panelH);
  const c2nat = H / 2 + 30, half2 = panelH * fit.k2 / 2;
  fit.c2 = Math.min(Math.max(c2nat, NAV_CLEAR + half2), H - BOTTOM_CLEAR - half2);
  s2.panel.style.top = fit.c2 === c2nat ? '' : `${fit.c2.toFixed(1)}px`;
  // (only ever called after module evaluation: from measure3() and the async fonts-ready hook)
  // Connected View: sized for its tallest state (detail + next steps open, source strip folded);
  // it scales about its source-cell row (transform-origin 50% 92px)
  const p3 = s3.panel, folds = s3.srcsFold.offsetHeight + s3.detail.offsetHeight + s3.acts.offsetHeight;
  const h3 = fit.h3 = p3.offsetHeight - folds + detailH + actsH;
  const k3 = fit.k3 = Math.min(1, avail / h3);
  const t3nat = H / 2 + 44, top3nat = t3nat - h3 / 2 + 92 * (1 - k3);
  const top3 = Math.min(Math.max(top3nat, NAV_CLEAR), H - BOTTOM_CLEAR - h3 * k3);
  p3.style.top = top3 === top3nat && k3 === 1 ? '' : `${(top3 + h3 / 2 - 92 * (1 - k3)).toFixed(1)}px`;
  // floating source cards follow the 3D spacing (designed at ~880 px tall), never below 82 %
  fit.kTag = Math.min(1, Math.max(0.82, H / 880));
}
// message windows [in, out] in Section 02 progress
const MSG_WIN = [[0.25, 0.38], [0.39, 0.53], [0.54, 0.67], [0.68, 0.82]];
const anchorW = new THREE.Vector3(SEL.x + 2.4, CONTAINER.H + 0.05, SEL.z + CONTAINER.W / 2);

// ---------- intro (dark open -> sunset reveal) ----------
const introTl = gsap.timeline({ delay: 0.25 });
introTl.to(state, { intro: 1, duration: 3.2, ease: 'power2.inOut' })
  .to('#blackout', { opacity: 0, duration: 2.2, ease: 'power2.out' }, 0.2)
  .from('.nav', { y: -30, opacity: 0, duration: 1.1, ease: 'power3.out' }, 1.6)
  .from('#eyebrow', { y: 16, opacity: 0, duration: 1, ease: 'power3.out' }, 2.0)
  .from('#cue', { opacity: 0, duration: 1 }, 2.4);

// ---------- pointer parallax ----------
const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
addEventListener('pointermove', (e) => mouse.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));

const tmpP = new THREE.Vector3(), tmpT = new THREE.Vector3();
const fogCol = new THREE.Color();
const clock = new THREE.Clock();

const footer = initFooter();
function frame() {
  // the footer veil fully covers the scene: no WebGL work at all until it starts to clear again
  if (!capturing && !footer.covered()) { syncProgress(); step(); }
  requestAnimationFrame(frame);
}
// Debug hook: render a specific scroll progress without rAF (used for headless verification)
window.__qx = { state, scene, step: (p, intro = 1, q = 0, r = 0) => { state.p = p; state.intro = intro; state.q = q; state.r = r; for (let i = 0; i < 3; i++) step(1 / 60); } };

// ---------- hybrid rendering (Section 01 pre-rendered frames) ----------
// ?render=live forces the original fully real-time path (comparison / instant rollback).
const HYBRID = new URLSearchParams(location.search).get('render') !== 'live';
let capturing = false, seqOn = false;
const seq = createSequence({ enabled: HYBRID, scrollCount: 151, introCount: 17, dir: 'frames/s1' });
window.__qx.seq = seq;
window.__qx.renderer = renderer;
window.__qx.tick = () => step(1 / 60);
// debug: switch the GPU budget at runtime (A/B pixel comparison within one page load)
window.__qx.setBudget = (on) => { BUDGET = on; renderer.shadowMap.autoUpdate = !on; shadowSig = ''; setRigs(RIG_A[0].visible, RIG_B[0].visible); };
// Offline frame capture: renders the real scene at a fixed size with parallax/breathing neutralised.
window.__qx.capture = (p, intro, w = 1920, h = 1080, quality = 0.86) => {
  capturing = true;
  grain.uniforms.uNoise.value = 0; // per-pixel noise defeats compression; grain is re-applied as an overlay on playback
  if (renderer.getPixelRatio() !== 1 || renderer.domElement.width !== w) {
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    composer.setPixelRatio(1); composer.setSize(w, h); U.uPR.value = 1;
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  mouse.set(0, 0); mouseS.set(0, 0);
  state.p = p; state.intro = intro; state.q = 0;
  for (let i = 0; i < 3; i++) step(1 / 60);
  return renderer.domElement.toDataURL('image/webp', quality);
};

const tmpP2 = new THREE.Vector3(), tmpT2 = new THREE.Vector3(), proj = new THREE.Vector3();
// k: Section 03 dissolve of the Section 02 stack (1 = untouched); kText: fade of its final message
function updateS2(q, t, k = 1, kText = 1) {
  // 3D
  const show = seg(q, 0.02, 0.14) * k;
  const focusIn = smooth(seg(q, 0.2, 0.32));
  const focus = focusIn * (1 - 0.55 * smooth(seg(q, 0.82, 0.92))) * k;
  const risk = smooth(seg(q, 0.7, 0.77));
  const connect = seg(q, 0.84, 0.97);
  ship.update({ show, focus, risk, connect, ping: seg(q, 0.36, 0.42) * (1 - seg(q, 0.54, 0.6)) }, t);
  U.uDim.value = 1 - 0.75 * focusIn * (1 - seg(q, 0.84, 0.95));

  if (q <= 0.0005) { s2.panel.style.opacity = 0; s2.linkSvg.style.opacity = 0; s2.msgs.forEach(m => (m.style.opacity = 0)); s2.final.style.opacity = 0; return; }

  // phase messages: blur-rise in, lift-blur out
  s2.msgs.forEach((m, i) => {
    const [a, b] = MSG_WIN[i];
    const vin = smooth(seg(q, a, a + 0.035)), vout = smooth(seg(q, b - 0.03, b));
    m.style.opacity = vin * (1 - vout);
    m.style.transform = `translate3d(0, ${(1 - vin) * 28 - vout * 22}px, 0)`;
    m.style.filter = `blur(${(1 - vin) * 8 + vout * 8}px)`;
  });
  const fin = smooth(seg(q, 0.88, 0.95));
  s2.final.style.opacity = fin * kText;
  s2.final.style.transform = `translate3d(0, ${(1 - fin) * 30}px, 0)`;
  s2.final.style.filter = `blur(${(1 - fin) * 10}px)`;

  // glass panel
  const pin = smooth(seg(q, 0.29, 0.36)) * (1 - smooth(seg(q, 0.81, 0.87)));
  s2.panel.style.opacity = pin;
  s2.panel.style.transform = `translate3d(${(1 - pin) * 36}px, -50%, 0) scale(${((0.97 + pin * 0.03) * fit.k2).toFixed(4)})`;
  s2.panel.style.setProperty('--sheen', `${-120 + q * 340}%`);
  const ph = q < 0.535 ? 0 : q < 0.675 ? 1 : 2;
  s2.tabs.forEach((el, i) => el.classList.toggle('on', i === ph));
  s2.blk.forEach((el, i) => { el.style.opacity = i === ph ? 1 : i < ph ? 0.55 : 0.32; });
  s2.blk[1].classList.toggle('hl', risk > 0.4);

  // A: route progress
  const tr = 0.06 + smooth(seg(q, 0.4, 0.52)) * 0.56;
  s2.prog.style.strokeDashoffset = `${routeLen * (1 - tr)}`;
  const pt = s2.prog.getPointAtLength(routeLen * tr);
  s2.shipDot.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
  // B: ETA revision
  const e = smooth(seg(q, 0.57, 0.64));
  s2.etaOld.style.transform = `translateY(${-e * 100}%)`; s2.etaOld.style.opacity = 1 - e;
  s2.etaNew.style.transform = `translateY(${(1 - e) * 100}%)`; s2.etaNew.style.opacity = e;
  s2.delta.style.opacity = smooth(seg(q, 0.61, 0.66));
  // C: risk
  s2.riskBody.style.opacity = risk;
  s2.riskBody.style.transform = `translate3d(0, ${(1 - risk) * 10}px, 0)`;
  s2.meter.style.transform = `scaleX(${risk * 0.72})`;

  // leader line: selected container -> panel
  proj.copy(anchorW).project(camera);
  const ax = (proj.x * 0.5 + 0.5) * innerWidth, ay = (-proj.y * 0.5 + 0.5) * innerHeight;
  // card left edge / 96 px into the card, following the desktop-fit scale and centre (k = 1: unchanged)
  const px = innerWidth * 0.95 - panelW / 2 - panelW * fit.k2 / 2 - 14, py = fit.c2 - panelH * fit.k2 / 2 + 96 * fit.k2;
  const mx = ax + (px - ax) * 0.38;
  s2.link.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)} L${mx.toFixed(1)} ${py.toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)}`);
  s2.linkDot.setAttribute('cx', ax.toFixed(1)); s2.linkDot.setAttribute('cy', ay.toFixed(1));
  s2.linkSvg.style.opacity = pin * (proj.z < 1 ? 1 : 0);
}

function step(fixedDt) {
  const dt = fixedDt ?? Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  const p = state.p, intro = state.intro, q = state.q, r = state.r;
  mouseS.lerp(mouse, 1 - Math.pow(0.001, dt));

  // Hybrid: while Section 01 is on screen and its pre-rendered frames are loaded, draw the frame
  // sequence and skip the WebGL scene entirely (no scene update, no composer render).
  // The frame canvas only takes over once it holds the exact frame for this scroll position
  // (no black or stale frame on hand-over); until then the live scene keeps rendering.
  if (!capturing && seq.ready && q <= 0) {
    const exact = seq.draw(intro < 1 ? -1 : p, intro, mouseS);
    if (seqOn || exact) {
      // entering frame playback: reset Section 02 overlay/3D to its q = 0 state so nothing lingers
      if (!seqOn) { seqOn = true; canvas.style.visibility = 'hidden'; seq.show(true); updateS2(0, clock.elapsedTime); updateS3(0, clock.elapsedTime); }
      updateText(p, q);
      return;
    }
  }
  if (seqOn) { seqOn = false; canvas.style.visibility = ''; seq.show(false); }

  U.uTime.value = t;
  grain.uniforms.uTime.value = t;

  // camera
  const { u, fov } = curveU(p);
  posCurve.getPointAt(u, tmpP); tgtCurve.getPointAt(u, tmpT);
  let camFov = fov;
  if (q > 0) {
    const c2 = curveU(q, KEYS2);
    tmpP.add(posCurve2.getPoint(c2.u, tmpP2).sub(P2_0));
    tmpT.add(tgtCurve2.getPoint(c2.u, tmpT2).sub(T2_0));
    camFov += c2.fov - KEYS2[0].fov;
  }
  if (r > 0) {
    const c3 = curveU(r, KEYS3);
    tmpP.add(posCurve3.getPoint(c3.u, tmpP2).sub(P3_0));
    tmpT.add(tgtCurve3.getPoint(c3.u, tmpT2).sub(T3_0));
    camFov += c3.fov - KEYS3[0].fov;
  }
  const introPull = (1 - intro) * 6;
  const breathe = Math.sin(t * 0.35) * 0.08;
  camera.position.set(tmpP.x + mouseS.x * 0.9, tmpP.y + breathe - mouseS.y * 0.4, tmpP.z + introPull);
  camera.lookAt(tmpT.x + mouseS.x * 0.3, tmpT.y, tmpT.z);
  if (Math.abs(camera.fov - camFov) > 0.01) { camera.fov = camFov; camera.updateProjectionMatrix(); }
  // The HTML overlays (Section 02 leader line, Section 03 cards / leader line) project 3D anchors through
  // camera.matrixWorldInverse, which three.js otherwise only refreshes inside render() — i.e. AFTER the
  // overlays were placed. They trailed the 3D scene by one frame (cards slipping off their containers on
  // fast scrolls, position depending on the previous scroll position). Refresh it now.
  camera.updateMatrixWorld();
  sky.position.copy(camera.position);

  // physical -> digital
  const digital = easeInOut(seg(p, 0.2, 0.55));
  // cool-down: the sunset mood (warm lights, sunset reflections, warm fog/sky, warm ground) is gone by the
  // time the wireframe yard is on screen. Starts with the wireframe (p 0.12), done at p 0.32; the hero
  // sunset before that is unchanged. (It used to follow `digital` and keep 8-26 % of the warm rig.)
  const cool = Math.max(digital, smooth(seg(p, 0.12, 0.32)));
  const r1 = easeInOut(seg(p, 0.17, 0.4)) * 24;
  const r2 = Math.pow(seg(p, 0.4, 0.86), 1.6) * 150;
  U.uRadius.value = r1 + r2;
  U.uWire.value = seg(p, 0.12, 0.2);
  U.uNet.value = easeInOut(seg(p, 0.55, 0.88));
  U.uScanVis.value = seg(p, 0.16, 0.2) * (1 - seg(p, 0.8, 0.87));
  world.scan.scale.set(Math.max(U.uRadius.value, 0.01), 7 + p * 6, Math.max(U.uRadius.value, 0.01));
  world.scan.position.set(U.uOrigin.value.x, 0, U.uOrigin.value.y);

  sky.material.uniforms.uDigital.value = cool;
  sky.material.uniforms.uIntro.value = intro;
  renderer.toneMappingExposure = 0.85 * intro;
  // Dusk haze hides the yard behind the truck in the opening frame, then clears as the camera rises
  const haze = seg(p, 0.22, 0.5);
  fogCol.copy(fogHorizon).lerp(fogCold, Math.max(cool, haze * 0.8));
  scene.fog.color.copy(fogCol);
  scene.fog.near = 48 + haze * 50; scene.fog.far = 115 + haze * 255;
  // The warm sunset rig fades out COMPLETELY with the cool-down (it used to keep 8-26 % of the orange
  // sun / bounce / rim, which lit a brown-orange pool on the ground behind the wireframe yard)
  sun.intensity = 3.4 * (1 - cool);
  bounce.intensity = 0.6 * (1 - cool);
  rim.intensity = 1.7 * (1 - cool);
  fill.intensity = 0.65 * (1 - digital * 0.6);
  world.contact.material.opacity = 0.9 * (1 - seg(p, 0.17, 0.3));
  hemi.color.setRGB(0.29 - cool * 0.2, 0.23 - cool * 0.1, 0.25 + cool * 0.05);
  headLight.intensity = 160 * (1 - seg(p, 0.15, 0.3));
  world.flare.material.opacity = (0.5 +Math.sin(t * 7) * 0.03) * (1 - seg(p, 0.15, 0.27)) * intro;
  world.groundMat.color.setRGB(0.09 - cool * 0.078, 0.09 - cool * 0.07, 0.1 - cool * 0.045); // -> cool navy
  bloom.strength = 0.55 + digital * 0.35;
  grain.uniforms.uVig.value = 0.35 + seg(p, 0.85, 1) * 0.25;

  // network markers
  const nd = world.network.userData;
  nd.beamMat.opacity = U.uNet.value * 0.35 * U.uDim.value;
  nd.rings.forEach((r, i) => {
    const k = (t * 0.6 + i * 0.37) % 1;
    r.scale.setScalar(0.6 + k * 1.8);
    r.material.opacity = U.uNet.value * (1 - k) * 0.9 * U.uDim.value;
  });

  updateText(p, q);
  // Section 03 dissolves the whole yard (truck/yard twins, grid, flow network, Section 02 stack)
  const kOld = 1 - smooth(seg(r, 0.04, 0.18));
  updateS2(q, t, kOld, 1 - smooth(seg(r, 0, 0.05)));
  U.uWire.value *= kOld; U.uDim.value *= kOld;
  // the env map is the baked SUNSET sky: its reflection on the ground fades out with the digital wipe too
  world.groundMat.envMapIntensity = 0.12 * kOld * (1 - cool);
  world.ground.visible = kOld > 0.001;           // the network world floats in open navy space
  // The Section 01 sunset rig (low orange sun, rim, bounce, fill, headlight) used to stay on at ~8-15 %
  // through Section 03. The low sun grazing the glossy harbour water from straight ahead produced the
  // huge orange-white specular glint at frame centre, which bloom then blew up. Fade it out completely.
  const kS1 = 1 - smooth(seg(r, 0.0, 0.06));
  sun.intensity *= kS1; bounce.intensity *= kS1; rim.intensity *= kS1; fill.intensity *= kS1; hemi.intensity = 0.6 * kS1;
  bloom.strength = THREE.MathUtils.lerp(bloom.strength, 0.28, 1 - kS1);
  bloom.threshold = 0.92 + 0.5 * (1 - kS1);
  updateS3(r, t);
  // GPU budget (see setRigs): drop the rig that is fully off, refresh shadow maps only on change
  const rigA = kOld > 0.001 || kS1 > 0.001, rigB = net.group.visible;
  if (RIG_A[0].visible !== rigA || RIG_B[0].visible !== rigB) setRigs(rigA, rigB);
  const sig = `${rigA}${rigB}${ship.group.visible}${net.group.visible}${net.loaded()}`;
  if (sig !== shadowSig) { shadowSig = sig; renderer.shadowMap.needsUpdate = true; }
  // the Section 03 dome is fully opaque from r = 0.07 and covers the whole view: skip the sky behind it
  sky.visible = !BUDGET || r < 0.07;
  composer.render(dt);
}

// ---------- Section 03: fragmented data -> one connected view -> attention -> action -> reveal ----------
// Every visual state below is a pure function of r (no one-shot callbacks), so scrolling back restores
// camera, lights, tags, panel contents and visibility exactly.
const s3 = {
  msgs: [...document.querySelectorAll('.s3 .msg')],
  final: document.getElementById('s3-final'),
  panel: document.getElementById('panel3'),
  tags: [...document.querySelectorAll('.s3 .dtag')],
  finLines: [...document.querySelectorAll('#s3-final .ln > span')],
  srcs: [...document.querySelectorAll('#panel3 .srcs span')],
  foot: document.querySelector('#panel3 footer'),
  rows: [...document.querySelectorAll('#panel3 .row')],
  rowB: document.getElementById('row-b'),
  ok: document.querySelector('#row-b .ok'),
  warn: document.querySelector('#row-b .warn'),
  detail: document.getElementById('detail3'),
  srcsFold: document.getElementById('srcs3'),
  acts: document.getElementById('acts3'),
  steps: [...document.querySelectorAll('#panel3 .step')],
  link: document.getElementById('s3-link-path'),
  linkDot: document.getElementById('s3-link-dot'),
  linkSvg: document.getElementById('s3-link'),
  credit: document.getElementById('s3-credit')
};
const fogS3 = new THREE.Color(0.04, 0.115, 0.15); // blue-hour harbour haze (matches the dome horizon)
let tagW = 214, tagH = 72, detailH = 150, actsH = 130, srcsH = 58;
const measure3 = () => {
  srcsH = s3.srcsFold.firstElementChild.offsetHeight + 22 || srcsH;   // + the strip's vertical margins
  tagW = s3.tags[0].offsetWidth || tagW; tagH = s3.tags[0].offsetHeight || tagH;   // offsets ignore transforms
  detailH = s3.detail.firstElementChild.offsetHeight || detailH; actsH = s3.acts.firstElementChild.offsetHeight || actsH;
  fitUI();
};
measure3(); document.fonts.ready.then(measure3);
// message 2 waits until the cards have gathered away from the left of the frame (was 0.38: card A,
// swung left by the camera move, sat on its first line)
const MSG3_WIN = [[0.17, 0.36], [0.402, 0.58], [0.6, 0.74], [0.76, 0.89]];
// Phase 01 -> 02 consolidation (all in Section 03 progress r, every value a pure function of r):
//   0.21-0.29   three source cards settle over their containers
//   0.37        they turn Qubictron-blue (picked up by the platform)
//   0.375-0.425 GATHER: the three move together, in their left-to-right order (paths never cross), toward
//               the Connected View position, shrinking uniformly until each sits exactly on its source cell
//   0.405-0.44  FRAME: the Connected View shell forms around the three mini cards
//   0.425-0.46  CONDENSE: card text cross-fades into the identical cell label, card bodies are absorbed,
//               cells light up
//   0.46-0.50   shipment rows appear (nothing ever sits underneath a card)
// CONDENSE: card text out first, then the cell label in (sequential, never two readable layers)
const GATHER = [0.375, 0.425], TXT_OUT = [0.423, 0.435], CELL_IN = [0.434, 0.446], ABSORB = [0.44, 0.46], ROWS_IN = 0.46;
const TAG_LIFT = [34, 92, 34];                         // tag height above its container (B staggered higher)
const TAG_DX = [10, 34, 46];                           // A clears the first headline's text, B and C clear A
const proj3 = new THREE.Vector3(), up3 = new THREE.Vector3(0, 3.2, 0);
const toScreen = (v) => { proj3.copy(v).project(camera); return [(proj3.x * 0.5 + 0.5) * innerWidth, (-proj3.y * 0.5 + 0.5) * innerHeight, proj3.z < 1]; };

function updateS3(r, t) {
  const appear = smooth(seg(r, 0.02, 0.07));
  const risk = smooth(seg(r, 0.6, 0.64));
  const focus = smooth(seg(r, 0.58, 0.66)) * (1 - smooth(seg(r, 0.88, 0.96)));
  const dimBg = smooth(seg(r, 0.58, 0.64)) * (1 - smooth(seg(r, 0.86, 0.95)));
  net.update({ appear, reveal: smooth(seg(r, 0.03, 0.2)), focus, dimBg }, t);

  // atmosphere: blue-hour haze for depth, a little thicker in the QBC-248 close-up
  if (appear > 0) {
    scene.fog.color.lerp(fogS3, appear);
    scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, THREE.MathUtils.lerp(80, 30, dimBg), appear);
    scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, THREE.MathUtils.lerp(620, 220, dimBg), appear);
  }
  // subtle tilt-shift depth of field, focused on the lower-middle band where the shipments sit
  tilt.enabled = appear > 0.001;
  tilt.uniforms.uAmt.value = appear * 0.55 * (1 - 0.7 * dimBg);
  tilt.uniforms.uFocus.value = 0.38;

  if (r <= 0.0005) {
    s3.msgs.forEach(m => (m.style.opacity = 0)); s3.finLines.forEach(el => (el.style.opacity = 0));
    s3.panel.style.opacity = 0; s3.panel.style.visibility = 'hidden';
    s3.linkSvg.style.opacity = 0; s3.credit.style.opacity = 0;
    s3.tags.forEach(el => { el.style.opacity = 0; el.style.visibility = 'hidden'; el.classList.remove('live'); });
    s3.srcs.forEach(el => el.classList.remove('on'));
    return;
  }
  s3.credit.style.opacity = appear * 0.8;
  // headlines: rise in / lift out with opacity only. The old 8 px CSS blur produced the soft, unreadable
  // headline during every change of phase (and cost a full-text-box filter pass per frame).
  s3.msgs.forEach((m, i) => {
    const [a, b] = MSG3_WIN[i];
    const vin = smooth(seg(r, a, a + 0.03)), vout = smooth(seg(r, b - 0.025, b));
    const o = vin * (1 - vout);
    m.style.opacity = o;
    m.style.visibility = o > 0.001 ? '' : 'hidden';
    m.style.transform = `translate3d(0, ${(1 - vin) * 22 - vout * 18}px, 0)`;
    m.style.filter = '';
  });
  // closing title: each line rises out of its own mask (no card, no box), the second slightly later
  s3.finLines.forEach((el, i) => {
    const v = easeInOut(seg(r, 0.9 + i * 0.022, 0.95 + i * 0.022));
    el.style.opacity = v;
    el.style.transform = `translate3d(0, ${((1 - v) * 110).toFixed(1)}%, 0)`;
  });

  // connected-view panel: glides in with Phase 02, then dissolves before the ending so the closing
  // shot belongs to the 3D terminal alone (no end card)
  // connected-view panel: glides in as an (almost) empty shell to receive the three sources, then
  // dissolves before the ending so the closing shot belongs to the 3D terminal alone (no end card)
  // The shell scales about the source-cell strip, so the cells (the cards' landing spots) barely move
  // while it forms; it never slides sideways under the cards.
  const pin = smooth(seg(r, 0.405, 0.44)), pout = smooth(seg(r, 0.855, 0.89));
  const pOp = pin * (1 - pout);
  s3.panel.style.opacity = pOp;
  s3.panel.style.transform = `translate3d(0, calc(-50% - ${(pout * 18).toFixed(1)}px), 0) scale(${((0.94 + 0.06 * pin) * fit.k3).toFixed(4)})`;
  s3.panel.style.filter = '';
  s3.panel.style.visibility = pOp > 0.001 ? '' : 'hidden';
  s3.panel.style.setProperty('--sheen', `${-120 + r * 300}%`);
  // cell labels appear exactly as the card text over them dissolves (same words, same place)
  const cellTxt = smooth(seg(r, CELL_IN[0], CELL_IN[1]));
  s3.panel.style.setProperty('--cell', cellTxt.toFixed(3));
  // rows only exist once all three sources have been absorbed: nothing underneath the cards
  s3.rows.forEach((el, i) => {
    const v = smooth(seg(r, ROWS_IN + i * 0.01, ROWS_IN + 0.025 + i * 0.01));
    el.style.opacity = v;
    el.style.transform = v < 1 ? `translate3d(0, ${((1 - v) * 8).toFixed(1)}px, 0)` : '';
  });
  s3.foot.style.opacity = smooth(seg(r, ROWS_IN + 0.02, ROWS_IN + 0.045));

  // Phase 01 -> 02: each source card sits over its container, turns Qubictron-blue, then the three gather
  // onto the Connected View's source cells and condense into them
  const live = r >= 0.37;
  const G = easeInOut(seg(r, GATHER[0], GATHER[1]));
  // final (untransformed) cell positions from offsets: independent of the shell's own scale animation
  const pTop = s3.panel.offsetTop - s3.panel.offsetHeight / 2, pLeft = s3.panel.offsetLeft;
  // the shell scales by fit.k3 about (centre x, 92 px): map each cell's final position through it
  const k3 = fit.k3, pcx = pLeft + s3.panel.offsetWidth / 2, poy = pTop + 92, u = fit.kTag;
  const txt = 1 - smooth(seg(r, TXT_OUT[0], TXT_OUT[1]));
  const absorb = smooth(seg(r, ABSORB[0], ABSORB[1]));
  s3.tags.forEach((el, i) => {
    const tin = smooth(seg(r, 0.21 + i * 0.02, 0.25 + i * 0.02));
    const [ax, ay, ok] = toScreen(tmpP2.copy(net.ships[i]).add(up3));
    // card size follows the desktop fit (u = 1 from ~880 px tall)
    const sx = ax - (tagW / 2 - TAG_DX[i]) * u, sy = ay - (tagH + TAG_LIFT[i] - (1 - tin) * 14) * u;  // settle onto anchors
    const c = s3.srcs[i], sc = c.offsetWidth * k3 / tagW;
    const cx = pcx + (pLeft + c.offsetLeft - pcx) * k3, cy = poy + (c.offsetTop - 92) * k3 + (c.offsetHeight * k3 - tagH * sc) / 2;
    const s = THREE.MathUtils.lerp(u, sc, G);
    const x = THREE.MathUtils.lerp(sx, cx, G), y = THREE.MathUtils.lerp(sy, cy, G) - Math.sin(Math.PI * G) * 24;
    el.classList.toggle('live', live);
    el.style.setProperty('--txt', txt.toFixed(3));
    // once gathered, the cards no longer depend on their 3D anchor being on screen
    const o = (G > 0 ? 1 : ok ? 1 : 0) * tin * (1 - absorb);
    el.style.opacity = o;
    el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
    c.classList.toggle('on', r >= ABSORB[0]);
  });

  // Phase 03: QBC-248's ETA changes, the row turns amber and its detail unfolds
  s3.rowB.style.setProperty('--risk', risk.toFixed(3));
  s3.ok.style.opacity = 1 - risk; s3.warn.style.opacity = risk;
  const det = smooth(seg(r, 0.61, 0.66));
  s3.detail.style.height = `${(detailH * det).toFixed(1)}px`;
  // the source strip has done its job once the data is connected: it folds away as the detail opens,
  // keeping the card compact for the highlighted shipment
  s3.srcsFold.style.height = `${(srcsH * (1 - det)).toFixed(1)}px`;
  s3.srcsFold.style.opacity = (1 - det).toFixed(3);
  // Phase 04: possible next steps for the team (options, not automated actions)
  s3.acts.style.height = `${(actsH * smooth(seg(r, 0.76, 0.8))).toFixed(1)}px`;
  s3.steps.forEach((el, i) => {
    const v = smooth(seg(r, 0.785 + i * 0.025, 0.805 + i * 0.025));
    el.style.opacity = 0.28 + v * 0.72; el.classList.toggle('on', v > 0.5);
  });

  // leader line: QBC-248 container -> its row in the connected view (Phases 03-04)
  const [hx, hy, hOk] = toScreen(net.ships[1]);
  const rb = s3.rowB.getBoundingClientRect();
  const px = rb.left - 10, py = rb.top + rb.height / 2, k = (px - hx) * 0.55;
  s3.link.setAttribute('d', `M${hx.toFixed(1)} ${hy.toFixed(1)} C${(hx + k).toFixed(1)} ${hy.toFixed(1)} ${(px - k).toFixed(1)} ${py.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`);
  s3.linkDot.setAttribute('cx', hx.toFixed(1)); s3.linkDot.setAttribute('cy', hy.toFixed(1));
  s3.linkSvg.style.opacity = (hOk ? 1 : 0) * smooth(seg(r, 0.62, 0.66)) * (1 - smooth(seg(r, 0.84, 0.87)));
}

function updateText(p, q) {
  setTyped(typeA, seg(p, 0.015, 0.2));
  const outA = seg(p, 0.4, 0.52);
  headline.style.opacity = 1 - outA;
  headline.style.transform = `translate3d(0, ${-p * 120 - outA * 60}px, 0)`;
  headline.style.filter = `blur(${outA * 10}px)`;
  setTyped(typeB, seg(p, 0.6, 0.8));
  const inB = seg(p, 0.58, 0.64);
  support.style.opacity = inB * (1 - smooth(seg(q, 0, 0.06)));
  support.style.transform = `translate3d(0, ${(1 - inB) * 40 - seg(p, 0.64, 1) * 30}px, 0)`;
  hud.eyebrow.style.opacity = 1 - seg(p, 0.0, 0.06);
  hud.cue.style.opacity = 1 - seg(p, 0.0, 0.04);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  panelH = s2.panel.offsetHeight; panelW = s2.panel.offsetWidth;
  measure3();
  tilt.uniforms.uRes.value.set(innerWidth, innerHeight);
});

// Warm up shaders before revealing to avoid hitching
renderer.compile(scene, camera);
document.body.classList.add('ready');
requestAnimationFrame(frame);
