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
import { buildNetworkWorld } from './network.js';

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
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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

const world = buildWorld(scene, envMap);
const ship = buildShipment(scene, renderer);
const net = buildNetworkWorld(scene);

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.4, 0.92);
composer.addPass(bloom);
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

// Section 03 camera: same offset scheme, starting on the Section 02 end frame, rising out of the yard
// into the network world, then working toward the at-risk shipment and back out.
const RS = net.risk, rs = (dx, dy, dz) => [RS.x + dx, RS.y + dy, RS.z + dz];
const KEYS3 = [
  { p: 0.00, pos: [-10, 40, 78], tgt: [0, 0, 1], fov: 36 },           // = Section 02 end frame
  { p: 0.12, pos: [-26, 88, 118], tgt: [0, 50, -6], fov: 42 },        // rise with the expanding shipments
  { p: 0.24, pos: [-58, 72, 52], tgt: [-6, 58, -22], fov: 40 },       // A: drift through the scattered field
  { p: 0.36, pos: [-22, 70, 44], tgt: [6, 60, -24], fov: 40 },
  { p: 0.52, pos: [0, 112, 72], tgt: [0, 57, -20], fov: 42 },         // B: elevated, structure + core
  { p: 0.64, pos: rs(16, 13, 32), tgt: rs(7, 2, 0), fov: 34 },        // C: the at-risk shipment
  { p: 0.75, pos: rs(11, 9, 26), tgt: rs(6, 1, -1), fov: 32 },
  { p: 0.87, pos: [-6, 96, 48], tgt: [-30, 62, -18], fov: 42 },       // D: re-planned route into Rotterdam
  { p: 1.00, pos: [8, 150, 118], tgt: [0, 50, -20], fov: 44 }         // E: wide connected world, hold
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
ScrollTrigger.create({
  trigger: '#opener', start: 'top top', end: 'bottom bottom',
  onUpdate: (self) => pTo(self.progress), onLeave: () => pTo(1), onLeaveBack: () => pTo(0)
});
// Section 02 progress begins the instant Section 01 ends (no dead scroll between them)
ScrollTrigger.create({
  trigger: '#shipment', start: 'top bottom', end: 'bottom bottom',
  onUpdate: (self) => qTo(self.progress), onLeave: () => qTo(1), onLeaveBack: () => qTo(0)
});
// Section 03 progress begins the instant Section 02 ends
const rTo = gsap.quickTo(state, 'r', { duration: 0.9, ease: 'power2.out' });
ScrollTrigger.create({
  trigger: '#network', start: 'top bottom', end: 'bottom bottom',
  onUpdate: (self) => rTo(self.progress), onLeave: () => rTo(1), onLeaveBack: () => rTo(0)
});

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
document.fonts.ready.then(() => { panelH = s2.panel.offsetHeight; });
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

function frame() {
  if (!capturing) step();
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
window.__qx.tick = () => step(1 / 60);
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
  s2.panel.style.transform = `translate3d(${(1 - pin) * 36}px, -50%, 0) scale(${0.97 + pin * 0.03})`;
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
  const px = innerWidth * 0.95 - panelW - 14, py = innerHeight / 2 + 30 - panelH / 2 + 96;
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
  sky.position.copy(camera.position);

  // physical -> digital
  const digital = easeInOut(seg(p, 0.2, 0.55));
  const r1 = easeInOut(seg(p, 0.17, 0.4)) * 24;
  const r2 = Math.pow(seg(p, 0.4, 0.86), 1.6) * 150;
  U.uRadius.value = r1 + r2;
  U.uWire.value = seg(p, 0.12, 0.2);
  U.uNet.value = easeInOut(seg(p, 0.55, 0.88));
  U.uScanVis.value = seg(p, 0.16, 0.2) * (1 - seg(p, 0.8, 0.87));
  world.scan.scale.set(Math.max(U.uRadius.value, 0.01), 7 + p * 6, Math.max(U.uRadius.value, 0.01));
  world.scan.position.set(U.uOrigin.value.x, 0, U.uOrigin.value.y);

  sky.material.uniforms.uDigital.value = digital;
  sky.material.uniforms.uIntro.value = intro;
  renderer.toneMappingExposure = 0.85 * intro;
  // Dusk haze hides the yard behind the truck in the opening frame, then clears as the camera rises
  const haze = seg(p, 0.22, 0.5);
  fogCol.copy(fogHorizon).lerp(fogCold, Math.max(digital, haze * 0.8));
  scene.fog.color.copy(fogCol);
  scene.fog.near = 48 + haze * 50; scene.fog.far = 115 + haze * 255;
  sun.intensity = 3.4 * (1 - digital * 0.92);
  bounce.intensity = 0.6 * (1 - digital * 0.7);
  rim.intensity = 1.7 * (1 - digital * 0.85);
  fill.intensity = 0.65 * (1 - digital * 0.6);
  world.contact.material.opacity = 0.9 * (1 - seg(p, 0.17, 0.3));
  hemi.color.setRGB(0.29 - digital * 0.2, 0.23 - digital * 0.1, 0.25 + digital * 0.05);
  headLight.intensity = 160 * (1 - seg(p, 0.15, 0.3));
  world.flare.material.opacity = (0.5 +Math.sin(t * 7) * 0.03) * (1 - seg(p, 0.15, 0.27)) * intro;
  world.groundMat.color.setRGB(0.09 - digital * 0.07, 0.09 - digital * 0.065, 0.1 - digital * 0.06);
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
  world.groundMat.envMapIntensity = 0.12 * kOld; // no sunset reflections at grazing angles from above
  world.ground.visible = kOld > 0.001;           // the network world floats in open navy space
  updateS3(r, t);
  composer.render(dt);
}

// ---------- Section 03 ----------
const s3 = {
  msgs: [...document.querySelectorAll('.s3 .msg')],
  final: document.getElementById('s3-final'),
  panel: document.getElementById('panel3'),
  steps: [...document.querySelectorAll('#panel3 .step')],
  attn: document.getElementById('attn3'),
  plan: document.getElementById('plan3'),
  link: document.getElementById('s3-link-path'),
  linkDot: document.getElementById('s3-link-dot'),
  linkSvg: document.getElementById('s3-link'),
  lblSin: document.getElementById('lbl-sin'),
  lblRtm: document.getElementById('lbl-rtm')
};
let panel3H = s3.panel.offsetHeight, panel3W = s3.panel.offsetWidth;
document.fonts.ready.then(() => { panel3H = s3.panel.offsetHeight; });
const MSG3_WIN = [[0.15, 0.36], [0.39, 0.57], [0.6, 0.74], [0.76, 0.89]];
const proj3 = new THREE.Vector3();
const toScreen = (v) => { proj3.copy(v).project(camera); return [(proj3.x * 0.5 + 0.5) * innerWidth, (-proj3.y * 0.5 + 0.5) * innerHeight, proj3.z < 1]; };

function updateS3(r, t) {
  const appear = smooth(seg(r, 0.02, 0.07));
  const focus = smooth(seg(r, 0.58, 0.66)) * (1 - smooth(seg(r, 0.88, 0.96)));
  const riskV = smooth(seg(r, 0.6, 0.67));
  const resolve = seg(r, 0.77, 0.87);
  net.update({
    appear, spread: seg(r, 0.02, 0.22), chaos: smooth(seg(r, 0.12, 0.2)) * (1 - smooth(seg(r, 0.36, 0.46))),
    connect: seg(r, 0.34, 0.52), lanes: seg(r, 0.38, 0.54), core: smooth(seg(r, 0.4, 0.5)), streams: seg(r, 0.44, 0.6),
    focus, risk: riskV, resolve, terrain: smooth(seg(r, 0.06, 0.24))
  }, t);

  if (r <= 0.0005) {
    s3.msgs.forEach(m => (m.style.opacity = 0)); s3.final.style.opacity = 0; s3.panel.style.opacity = 0;
    s3.linkSvg.style.opacity = 0; s3.lblSin.style.opacity = s3.lblRtm.style.opacity = 0;
    return;
  }
  s3.msgs.forEach((m, i) => {
    const [a, b] = MSG3_WIN[i];
    const vin = smooth(seg(r, a, a + 0.035)), vout = smooth(seg(r, b - 0.03, b));
    m.style.opacity = vin * (1 - vout);
    m.style.transform = `translate3d(0, ${(1 - vin) * 28 - vout * 22}px, 0)`;
    m.style.filter = `blur(${(1 - vin) * 8 + vout * 8}px)`;
  });
  const fin = smooth(seg(r, 0.9, 0.96));
  s3.final.style.opacity = fin;
  s3.final.style.transform = `translate3d(0, ${(1 - fin) * 30}px, 0)`;
  s3.final.style.filter = `blur(${(1 - fin) * 10}px)`;

  // risk card (C) + decision support (D)
  const pin = smooth(seg(r, 0.63, 0.69)) * (1 - smooth(seg(r, 0.88, 0.92)));
  s3.panel.style.opacity = pin;
  s3.panel.style.transform = `translate3d(${(1 - pin) * 36}px, -50%, 0) scale(${0.97 + pin * 0.03})`;
  s3.panel.style.setProperty('--sheen', `${-120 + r * 300}%`);
  s3.steps.forEach((el, i) => {
    const v = smooth(seg(r, 0.78 + i * 0.03, 0.8 + i * 0.03));
    el.style.opacity = 0.28 + v * 0.72; el.classList.toggle('done', v > 0.5);
  });
  s3.attn.style.opacity = 1 - 0.5 * resolve;
  s3.plan.style.opacity = smooth(seg(r, 0.84, 0.87));

  // leader line + port labels
  const [ax, ay, aOk] = toScreen(RS);
  const px = innerWidth * 0.95 - panel3W - 14, py = innerHeight / 2 + 30 - panel3H / 2 + 92;
  const mx = ax + (px - ax) * 0.38;
  s3.link.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)} L${mx.toFixed(1)} ${py.toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)}`);
  s3.linkDot.setAttribute('cx', ax.toFixed(1)); s3.linkDot.setAttribute('cy', ay.toFixed(1));
  s3.linkSvg.style.opacity = pin * (aOk ? 1 : 0);
  const lab = smooth(seg(r, 0.62, 0.68)) * (1 - smooth(seg(r, 0.9, 0.95)));
  for (const [el, v] of [[s3.lblSin, net.ports.SIN], [s3.lblRtm, net.ports.RTM]]) {
    const [x, y, ok] = toScreen(v);
    el.style.opacity = ok ? lab : 0;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }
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
  panel3H = s3.panel.offsetHeight; panel3W = s3.panel.offsetWidth;
});

// Warm up shaders before revealing to avoid hitching
renderer.compile(scene, camera);
document.body.classList.add('ready');
requestAnimationFrame(frame);
