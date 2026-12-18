import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { U } from './materials.js';

// ---------- Section 03: ocean-side container terminal at blue hour ----------
// Built from the approved assets: the port terminal (Asset 01: quay, crane, operations building),
// extended into a 420 m quay with a row of seven ship-to-shore cranes, and a container yard of
// ~1,600 textured 40ft boxes (Asset 03, logo-free variants only, low-poly LOD, GPU-instanced).
// Lighting: deep blue ambient + haze, warm sodium high-mast floods, lit crane girders.
// Everything is a pure function of scroll-derived values passed to update(); only water ripples,
// light pulses and lamp flicker-free glow are ambient.

export const PW = new THREE.Vector3(0, 0, -320);                  // port origin (centre of the original quay)
const at = (x, y, z) => new THREE.Vector3(PW.x + x, PW.y + y, PW.z + z);
export const HERO = at(-34, 1.5, 10);                             // QBC-248 on the apron, by the quay edge
// the three story shipments (A, B = QBC-248, C), side by side on the apron between two cranes
export const SHIPS = [at(-48, 1.5, 10), HERO, at(-20, 1.5, 10)];
const ASSETS = 'public/assets/section03/';

const BLUE = new THREE.Color(0.36, 0.72, 1.0), DIM = new THREE.Color(0.42, 0.48, 0.56);
const AMBER = new THREE.Color(1.0, 0.66, 0.26), CALM = new THREE.Color(0.8, 0.9, 1.0);
const SODIUM = 0xffa152;
const sstep = (t) => t * t * (3 - 2 * t);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Shared reveal: fragments farther than uRevealR from the port centre are discarded, with a thin blue
// scan front on the boundary (the inverse of the Section 01 physical -> digital wipe). Instancing-aware.
const R3 = { uRevealR: { value: 0 }, uRevealC: { value: new THREE.Vector2(PW.x, PW.z) } };
function patchReveal(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRevealR = R3.uRevealR; sh.uniforms.uRevealC = R3.uRevealC;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
          vRW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vRW = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRW; uniform float uRevealR; uniform vec2 uRevealC;')
      .replace('void main() {', 'void main() {\n float rvD = length(vRW.xz - uRevealC);\n if (rvD > uRevealR) discard;')
      .replace('#include <map_fragment>', mat.userData.desat ? `#include <map_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))), ${mat.userData.desat.toFixed(2)});
        ${mat.userData.tint ? `diffuseColor.rgb *= vec3(${mat.userData.tint.map((v) => v.toFixed(3)).join(',')}) * 1.6;` : ''}` : '#include <map_fragment>')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float rvF = (1.0 - smoothstep(0.0, 3.0, uRevealR - rvD)) * step(1.0, uRevealR) * (1.0 - step(1199.0, uRevealR));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.35, 0.75, 1.0) * 2.2, rvF * 0.85);`);
  };
  mat.customProgramCacheKey = () => 'qreveal2' + (mat.userData.desat || '') + (mat.userData.tint || '');
  return mat;
}

function flowMat(color, { base = 0.25, pulse = 0.9, speed = 0.18 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDraw: { value: 0 }, uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color(color) },
      uBase: { value: base }, uPulse: { value: pulse }, uSpeed: { value: speed }, uBreak: { value: 0 }
    },
    vertexShader: /* glsl */`
      attribute float aT; attribute float aDelay; varying float vT; varying float vDelay;
      void main(){ vT = aT; vDelay = aDelay; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uDraw, uTime, uOpacity, uBase, uPulse, uSpeed, uBreak; uniform vec3 uColor; varying float vT; varying float vDelay;
      void main(){
        float head = clamp((uDraw - vDelay * 0.4) / 0.6, 0.0, 1.0);
        float vis = 1.0 - smoothstep(head - 0.02, head + 0.001, vT);
        vis *= mix(1.0, step(0.55, fract(vT * 9.0 + vDelay * 3.1)), uBreak);
        float f = fract(vT * 2.5 - uTime * uSpeed + vDelay * 7.0);
        float pulse = smoothstep(0.0, 0.04, f) * smoothstep(0.18, 0.04, f) * (1.0 - uBreak);
        float a = vis * (uBase + pulse * uPulse) * uOpacity;
        if (a < 0.003) discard;
        gl_FragColor = vec4(uColor * (1.0 + pulse * 0.8), a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}
function lineGeo(curves, segs = 64) {
  const pos = [], t = [], d = [];
  curves.forEach((c, i) => {
    const pts = c.getSpacedPoints(segs), delay = curves.length > 1 ? i / curves.length : 0;
    for (let k = 0; k < segs; k++) {
      pos.push(pts[k].x, pts[k].y, pts[k].z, pts[k + 1].x, pts[k + 1].y, pts[k + 1].z);
      t.push(k / segs, (k + 1) / segs); d.push(delay, delay);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(t, 1));
  g.setAttribute('aDelay', new THREE.Float32BufferAttribute(d, 1));
  return g;
}

// soft glowing points (lamp heads, crane lights, markers): size in world-ish units, additive
function glowMat({ ring = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uPR: U.uPR, uOpacity: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aSize; attribute float aAlpha; attribute vec3 aColor; uniform float uPR; uniform float uOpacity; varying vec3 vC; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        // clamped sprite size + near fade: a lamp close to the camera used to grow to hundreds of pixels
        // (unbounded 1/z attenuation) and bloom into a giant orange-white disc
        gl_PointSize = clamp(aSize * uPR * (260.0 / -mv.z), 2.0, 26.0 * uPR); vC = aColor;
        vA = aAlpha * uOpacity * smoothstep(10.0, 40.0, -mv.z); }`,
    fragmentShader: ring ? /* glsl */`
      varying vec3 vC; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
        float ring = smoothstep(0.5, 0.42, d) * smoothstep(0.26, 0.34, d); float dot = smoothstep(0.17, 0.05, d);
        float a = (ring * 0.9 + dot) * vA; if (a < 0.003) discard; gl_FragColor = vec4(vC * 1.4, a); }` : /* glsl */`
      varying vec3 vC; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
        float c = smoothstep(0.5, 0.0, d); float a = (pow(c, 4.0) * 1.0 + c * 0.12) * vA; if (a < 0.003) discard;
        gl_FragColor = vec4(vC * (0.9 + pow(c, 10.0) * 0.8), a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}
function pointsGeo(list) { // list of [x,y,z, r,g,b, size, alpha]
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap((l) => l.slice(0, 3)), 3));
  g.setAttribute('aColor', new THREE.Float32BufferAttribute(list.flatMap((l) => l.slice(3, 6)), 3));
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(list.map((l) => l[6]), 1));
  g.setAttribute('aAlpha', new THREE.Float32BufferAttribute(list.map((l) => l[7]), 1));
  return g;
}

function waterNormals() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), img = x.createImageData(S, S);
  const h = (i, j) => Math.sin(i * 0.19) * Math.cos(j * 0.23) + Math.sin((i + j) * 0.11) * 0.6 + Math.sin(i * 0.53 - j * 0.31) * 0.25;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = h(i + 1, j) - h(i - 1, j), dy = h(i, j + 1) - h(i, j - 1), o = (j * S + i) * 4;
    img.data[o] = 128 + dx * 40; img.data[o + 1] = 128 + dy * 40; img.data[o + 2] = 255; img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 160);
  return t;
}

// ---------- yard layout (port-local) ----------
const CW = 2.75, CL = 12.6, CH = 2.62;                    // column pitch, slot pitch, tier height
const BLOCK_COLS = 7, BLOCK_SLOTS = 3, BLOCK_W = BLOCK_COLS * CW, LANE_X = 9, ROAD_Z = 14;
const BX = []; for (let i = 0; i < 12; i++) BX.push(-170 + i * (BLOCK_W + LANE_X) + BLOCK_W / 2 - 3);
const BZ = [-72, -72 - (BLOCK_SLOTS * CL + ROAD_Z), -72 - 2 * (BLOCK_SLOTS * CL + ROAD_Z)];

function yardTexture() {
  // dark asphalt tile = one yard block + its surrounding lanes, with bay lines and lane edge lines
  const W = 512, H = Math.round(512 * (BLOCK_SLOTS * CL + ROAD_Z) / (BLOCK_W + LANE_X));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#16181c'; x.fillRect(0, 0, W, H);
  const id = x.getImageData(0, 0, W, H);
  for (let i = 0; i < id.data.length; i += 4) { const n = (Math.random() - 0.5) * 18; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; }
  x.putImageData(id, 0, 0);
  const sx = W / (BLOCK_W + LANE_X), sz = H / (BLOCK_SLOTS * CL + ROAD_Z);
  x.strokeStyle = 'rgba(210,210,200,0.32)'; x.lineWidth = 1.2;
  for (let k = 0; k <= BLOCK_COLS; k++) { const px = (LANE_X / 2 + k * CW) * sx; x.beginPath(); x.moveTo(px, ROAD_Z / 2 * sz); x.lineTo(px, H - ROAD_Z / 2 * sz); x.stroke(); }
  for (let k = 0; k <= BLOCK_SLOTS; k++) { const pz = (ROAD_Z / 2 + k * CL) * sz; x.beginPath(); x.moveTo(LANE_X / 2 * sx, pz); x.lineTo(W - LANE_X / 2 * sx, pz); x.stroke(); }
  x.strokeStyle = 'rgba(235,190,70,0.4)'; x.lineWidth = 2; x.setLineDash([14, 12]);
  x.beginPath(); x.moveTo(0, ROAD_Z / 4 * sz); x.lineTo(W, ROAD_Z / 4 * sz); x.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildSection03(scene, renderer, camera) {
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const R = rng(48);
  const bgEnv = [];

  // ---- blue-hour sky dome: haze at the horizon, deep blue above, a soft moon glow ----
  const domeMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uMoon: { value: new THREE.Vector3(0.55, 0.32, -0.77).normalize() } },
    vertexShader: /* glsl */`varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uOpacity; uniform vec3 uMoon; varying vec3 vD;
      void main(){
        float h = vD.y;
        vec3 haze = vec3(0.04, 0.115, 0.15), mid = vec3(0.02, 0.07, 0.1), top = vec3(0.006, 0.018, 0.035);
        vec3 c = mix(haze, mid, smoothstep(0.02, 0.2, h));   // horizon = exact fog colour: no seam
        c = mix(c, top, smoothstep(0.15, 0.65, h));
        float m = max(dot(vD, uMoon), 0.0);
        c += vec3(0.35, 0.85, 1.0) * (pow(m, 900.0) * 3.0 + pow(m, 40.0) * 0.12 + pow(m, 6.0) * 0.03);
        gl_FragColor = vec4(c, uOpacity);
      }`,
    side: THREE.BackSide, transparent: true, depthWrite: false, fog: false
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1150, 48, 24), domeMat);
  dome.renderOrder = -0.5; group.add(dome);

  // ---- ground: terminal pavement with lane markings, land beyond, water in front ----
  const yardTex = yardTexture();
  const pitchX = BLOCK_W + LANE_X, pitchZ = BLOCK_SLOTS * CL + ROAD_Z;
  const yardW = 12 * pitchX, yardD = 3 * pitchZ;
  yardTex.repeat.set(12, 3);
  const yardMat = patchReveal(new THREE.MeshStandardMaterial({ map: yardTex, roughness: 0.82, metalness: 0.05, envMap: env, envMapIntensity: 0.12 }));
  bgEnv.push([yardMat, 0.12]);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(yardW, yardD), yardMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.copy(at(BX[0] - BLOCK_W / 2 - LANE_X / 2 + yardW / 2, 0.03, BZ[0] + BLOCK_SLOTS * CL / 2 + ROAD_Z / 2 - yardD / 2));
  yard.receiveShadow = true; group.add(yard);
  const landMat = patchReveal(new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.95, metalness: 0.0 }));
  const land = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1200), landMat);
  land.rotation.x = -Math.PI / 2; land.position.copy(at(0, 0.0, -580)); land.receiveShadow = true; group.add(land);
  const wn = waterNormals();
  const waterMat = patchReveal(new THREE.MeshStandardMaterial({ color: 0x03121a, roughness: 0.4, metalness: 0.0, normalMap: wn, normalScale: new THREE.Vector2(0.28, 0.28), envMap: env, envMapIntensity: 0.16 }));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2200), waterMat);
  water.rotation.x = -Math.PI / 2; water.position.copy(at(0, 0.25, 20 + 1100)); group.add(water);

  // ---- lights (zero until Section 03) ----
  const moon = new THREE.DirectionalLight(0x9fd6e8, 0);
  moon.position.copy(at(260, 220, -420)); moon.target.position.copy(at(-20, 0, -40));
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.05;
  Object.assign(moon.shadow.camera, { left: -230, right: 230, top: 150, bottom: -150, near: 50, far: 900 });
  const hemi = new THREE.HemisphereLight(0x2c6a86, 0x0a0806, 0);
  // lights live in the scene, not the toggled group: a stable light set means no shader recompiles
  // when Section 03 is entered or left (intensities are 0 outside the section)
  scene.add(moon, moon.target, hemi);
  // high-mast sodium floods: real lights on the areas the camera works in
  // the middle flood hangs on the apron mast behind the three story shipments and lights them from above
  const FLOOD = [[-90, 34, -46, -90, 0, -72], [-30, 34, -36, -34, 0, 6], [60, 34, -46, 60, 0, -74]];
  // Range 80 m / 40° cones (were 170 m / 54°): the old cones reached far past the quay edge and the
  // harbour water mirrored them as a large orange blob at frame centre. Now the light ends on the apron.
  const floods = FLOOD.map(([x, y, z, tx, ty, tz]) => {
    const s = new THREE.SpotLight(SODIUM, 0, 80, 0.7, 0.75, 2); s.position.copy(at(x, y, z)); s.target.position.copy(at(tx, ty, tz));
    scene.add(s, s.target); return s;
  });
  const rims = [[-34, 9, -5]].map(([x, y, z]) => {
    const s = new THREE.SpotLight(0xc4e0ff, 0, 40, 0.5, 0.6, 2); s.position.copy(at(x, y, z)); s.target.position.copy(HERO).setY(HERO.y + 1.3);
    scene.add(s, s.target); return s;
  });
  const heroKey = new THREE.SpotLight(0xdde9ff, 0, 60, 0.4, 0.8, 2);
  heroKey.position.copy(at(-14, 14, 36)); heroKey.target.position.copy(HERO).setY(HERO.y + 1.3); scene.add(heroKey, heroKey.target);

  // ---- high masts: poles, sodium lamp heads, light cones and pools ----
  const masts = [];
  for (let i = 0; i <= 12; i += 2) for (const z of [-46, BZ[0] - BLOCK_SLOTS * CL / 2 - ROAD_Z / 2, BZ[1] - BLOCK_SLOTS * CL / 2 - ROAD_Z / 2, BZ[2] - BLOCK_SLOTS * CL / 2 - ROAD_Z / 2]) {
    masts.push([BX[0] - BLOCK_W / 2 - LANE_X / 2 + i * pitchX, z]);
  }
  for (const x of [-150, -90, -30, 30, 90, 150]) masts.push([x, -36]); // apron lights, between the cranes
  const MAST_H = 32;
  const poleMat = patchReveal(new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.5, metalness: 0.7, envMap: env, envMapIntensity: 0.3 }));
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.45, MAST_H, 8).translate(0, MAST_H / 2, 0), poleMat, masts.length);
  const m4 = new THREE.Matrix4();
  masts.forEach(([x, z], i) => poles.setMatrixAt(i, m4.makeTranslation(PW.x + x, 0, PW.z + z)));
  group.add(poles);
  const warm = new THREE.Color(SODIUM);
  const lampPts = [];
  masts.forEach(([x, z]) => { for (const dx of [-1.1, 1.1]) lampPts.push([PW.x + x + dx, MAST_H + 0.3, PW.z + z, warm.r, warm.g * 0.92, warm.b * 0.8, 3.2, 1]); });

  const coneMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 } },
    vertexShader: /* glsl */`varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ vH = uv.y; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`uniform float uOpacity; varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ float edge = pow(abs(dot(vN, vV)), 1.5); float a = uOpacity * 0.06 * pow(vH, 1.6) * edge; if (a < 0.002) discard; gl_FragColor = vec4(1.0, 0.62, 0.3, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const cones = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 17, MAST_H - 1, 24, 1, true).translate(0, (MAST_H - 1) / 2, 0), coneMat, masts.length);
  masts.forEach(([x, z], i) => cones.setMatrixAt(i, m4.makeTranslation(PW.x + x, 0, PW.z + z)));
  group.add(cones);
  const poolMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`uniform float uOpacity; varying vec2 vUv;
      void main(){ float d = length(vUv - 0.5) * 2.0; float a = uOpacity * 0.26 * pow(max(1.0 - d, 0.0), 2.6); if (a < 0.002) discard; gl_FragColor = vec4(1.0, 0.58, 0.26, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(46, 46).rotateX(-Math.PI / 2), poolMat, masts.length);
  masts.forEach(([x, z], i) => pools.setMatrixAt(i, m4.makeTranslation(PW.x + x, 0.12, PW.z + z)));
  group.add(pools);

  // ---- port terminal: original + extended quay + a row of cranes ----
  const loader = new GLTFLoader();
  const port = new THREE.Group(); port.position.copy(PW); group.add(port);
  const prep = (root, { envI = 0.6, shadows = true, bg = true } = {}) => root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = shadows; o.receiveShadow = true;
    const m = o.material;
    if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = 0.32; m.depthWrite = false; m.roughness = 0.05; m.metalness = 0.6; }
    m.envMap = env; m.envMapIntensity = envI;
    if (bg && !bgEnv.some(([x]) => x === m)) bgEnv.push([m, envI]);
    patchReveal(m);
  });
  // three cranes in all (the original at x = 0 plus two): they frame the story shipments instead of a
  // repeating row of seven
  // The original crane is shifted to x = +30 (out of the gap between the shipments and the panel);
  // the two copies are offset from there: cranes at x = -92, +30, +104
  const CRANE_SHIFT = 30, CRANE_X = [-122, 74];
  const craneLights = [];
  const addCraneLights = (cx) => {
    for (let z = -28; z <= 70; z += 9) for (const x of [-11.5, 11.5]) craneLights.push([PW.x + cx + x, 47.8, PW.z + z, 1, 0.66, 0.36, 3.4, 1]);
    for (const [x, y, z] of [[-14, 6, -30], [14, 6, -30], [-14, 6, 0], [14, 6, 0], [0, 54, -12], [-9, 30, -30], [9, 30, -30], [0, 41, 20], [0, 41, 45]]) craneLights.push([PW.x + cx + x, y, PW.z + z, 1, 0.7, 0.42, 4.2, 1]);
  };
  addCraneLights(CRANE_SHIFT);
  loader.load(ASSETS + 'port-terminal/port-crane-terminal-building.glb', (g) => {
    prep(g.scene, { envI: 0.22 });
    const root = g.scene;
    // night grade: painted crane steel reads as dark weathered steel rather than bright white/yellow
    root.traverse((o) => {
      if (!o.isMesh) return;
      const n = o.material.name;
      if (n === 'White painted steel' || n === 'Light grey painted steel') o.material.color.set(0x59636d);
      else if (n === 'Crane yellow paint') o.material.color.set(0x6b6150);
      else if (n === 'Grey painted steel') o.material.color.set(0x3e454c);
      // the operations building's white ceiling panels bloomed into a hard white glow in wide shots:
      // warm, dimmer office light instead
      else if (n === 'Suspended ceiling with light panels') { o.material.emissive.setRGB(1, 0.82, 0.62); o.material.emissiveIntensity = 0.28; }
    });
    port.add(root);
    const byName = (n) => root.getObjectByName(n);
    const CRANE = ['Crane_structure', 'Crane_machinery', 'Crane_railings', 'Crane_access', 'Cab_glass', 'Obstruction_lights'].map(byName).filter(Boolean);
    const QUAY = ['Quay', 'Fenders', 'Bollards', 'Crane_rails'].map(byName).filter(Boolean);
    for (const x of [-140, 140]) for (const n of QUAY) { const c = n.clone(); c.position.x += x; n.parent.add(c); }
    for (const n of CRANE) n.position.x += CRANE_SHIFT;
    CRANE_X.forEach((x) => { for (const n of CRANE) { const c = n.clone(); c.position.x += x; n.parent.add(c); } });
    warmCompile();
  });
  CRANE_X.forEach((x) => addCraneLights(CRANE_SHIFT + x));
  const lampGeo = pointsGeo([...lampPts, ...craneLights]);
  const lampMat = glowMat();
  const lamps = new THREE.Points(lampGeo, lampMat); lamps.frustumCulled = false; group.add(lamps);

  // ---- container yard: ~1,600 textured 40ft boxes, instanced per colour variant ----
  const slots = [];                                    // every stack position + its height
  // fewer, calmer blocks: the outer blocks and part of the back row stay empty (open asphalt reads as
  // depth instead of clutter), stacks are lower and more even
  BX.forEach((bx, bi) => BZ.forEach((bz, zi) => {
    const used = bi >= 1 && bi <= 10 && !(zi === 2 && bi % 2 === 1);
    for (let c = 0; c < BLOCK_COLS; c++) for (let s = 0; s < BLOCK_SLOTS; s++) {
      const r = R(), h = !used ? 0 : r < 0.1 ? 0 : r < 0.3 ? 1 : r < 0.72 ? 2 : 3;
      slots.push({ x: bx - BLOCK_W / 2 + CW / 2 + c * CW, z: bz + (s - 1) * CL, h });
    }
  }));
  // a few rows on the apron behind the cranes, being worked
  for (let i = 0; i < 26; i++) {
    const x = -195 + i * 15 + (R() - 0.5) * 3;
    if (x > -66 && x < 34) continue;                    // keep clear of the story shipments + operations building
    if (i % 2) continue;
    slots.push({ x, z: -20 - (i % 3) * 3, h: 1 + Math.floor(R() * 2) });
  }
  const WEIGHTS = [['grey', 0.24], ['blue', 0.2], ['red', 0.14], ['orange', 0.1], ['green', 0.1], ['black', 0.12], ['yellow', 0.1]];
  const pick = () => { let r = R(), acc = 0; for (const [k, w] of WEIGHTS) { acc += w; if (r <= acc) return k; } return 'grey'; };
  const boxes = {}; WEIGHTS.forEach(([k]) => (boxes[k] = []));
  const yaw = new THREE.Matrix4();
  slots.forEach((sl, si) => {
    const apron = si >= BX.length * BZ.length * BLOCK_COLS * BLOCK_SLOTS;
    for (let k = 0; k < sl.h; k++) {
      const m = new THREE.Matrix4().makeTranslation(PW.x + sl.x + (R() - 0.5) * 0.08, (apron ? 1.5 : 0.03) + k * CH, PW.z + sl.z + (R() - 0.5) * 0.15);
      if (apron) m.multiply(yaw.makeRotationY(Math.PI / 2));
      else if (R() < 0.5) m.multiply(yaw.makeRotationY(Math.PI));
      boxes[pick()].push(m);
    }
  });
  const stackTops = slots.filter((s) => s.h >= 2).map((s) => at(s.x, s.h * CH + 0.4, s.z));
  loader.load(ASSETS + 'hero-container/yard-containers-lod.glb', (g) => {
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const key = o.name.replace('yard_container_', '');
      const list = boxes[key]; if (!list || !list.length) return;
      const mat = o.material; mat.envMap = env; mat.envMapIntensity = 0.3; bgEnv.push([mat, 0.3]);
      mat.userData.desat = 0.5; patchReveal(mat);         // muted paint: half-desaturated in the shader
      mat.color.setRGB(0.72, 0.78, 0.84);                // slightly cool: weathered boxes at blue hour
      const im = new THREE.InstancedMesh(o.geometry, mat, list.length);
      list.forEach((m, i) => im.setMatrixAt(i, m));
      im.receiveShadow = true; im.castShadow = false;
      group.add(im);
    });
    warmCompile();
  });

  // ---- hero 40ft container (QBC-248) ----
  // plus two sister boxes (same model, re-tinted) so the story has three identifiable shipments
  const holders = SHIPS.map((p) => { const h = new THREE.Group(); h.position.copy(p); h.rotation.y = Math.PI / 2; group.add(h); return h; });
  const TINT = [new THREE.Color(0.95, 0.5, 0.42), null, new THREE.Color(0.78, 0.8, 0.82)];
  loader.load(ASSETS + 'hero-container/hero-container-40ft.glb', (g) => {
    prep(g.scene, { envI: 0.75, bg: false });
    holders.forEach((h, i) => {
      if (!TINT[i]) { h.add(g.scene); return; }
      const c = g.scene.clone(true);
      c.traverse((o) => {
        if (!o.isMesh) return;
        const m = o.material.clone(); m.userData = { desat: 0.92, tint: TINT[i].toArray() };
        o.material = patchReveal(m);
      });
      h.add(c);
    });
    warmCompile();
  });

  // ---- distant harbour lights across the water (no skyline: just a faint line of lights) ----
  const far = [];
  for (let i = 0; i < 70; i++) { const x = -900 + R() * 1300, z = 760 + R() * 120; far.push([PW.x + x, 3 + R() * 6, PW.z + z, 1, 0.7, 0.4, 5 + R() * 4, 0.25 + R() * 0.35]); }
  const farMat = glowMat(); const farPts = new THREE.Points(pointsGeo(far), farMat); farPts.frustumCulled = false; group.add(farPts);

  // ---- three shipment beacons: a short stem + ring above each story container ----
  // (the information itself is carried by the HTML data tags that main.js anchors to these points)
  const heroTop = HERO.clone().setY(HERO.y + 2.62 + 0.3);
  const markPts = SHIPS.map((p) => p.clone().setY(p.y + 2.62 + 0.3));
  const STEM = 3.2;
  const stemPos = []; markPts.forEach((p) => stemPos.push(p.x, p.y, p.z, p.x, p.y + STEM, p.z));
  const stemGeo = new THREE.BufferGeometry(); stemGeo.setAttribute('position', new THREE.Float32BufferAttribute(stemPos, 3));
  const stemCol = new Float32Array(markPts.length * 6); stemGeo.setAttribute('color', new THREE.BufferAttribute(stemCol, 3));
  const stemMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  group.add(new THREE.LineSegments(stemGeo, stemMat));
  const capGeo = pointsGeo(markPts.map((p) => [p.x, p.y + STEM, p.z, 1, 1, 1, 7, 0]));
  const capMat = glowMat({ ring: true }); capMat.uniforms.uOpacity.value = 1;
  const caps = new THREE.Points(capGeo, capMat); caps.frustumCulled = false; group.add(caps);
  const capCol = capGeo.attributes.aColor.array, capA = capGeo.attributes.aAlpha.array, capS = capGeo.attributes.aSize.array;

  // connections A-B-C: two low arcs between the beacon rings, drawn once the data is connected and kept
  // through the closing wide shot (the ending relies on these, not on any card)
  const capTop = markPts.map((p) => p.clone().setY(p.y + STEM));
  const arcs = [[0, 1], [1, 2]].map(([a, b]) => {
    const m = capTop[a].clone().lerp(capTop[b], 0.5); m.y += 3.2;
    return new THREE.QuadraticBezierCurve3(capTop[a], m, capTop[b]);
  });
  const arcMat = flowMat(0x8fd4ff, { base: 0.42, pulse: 0.7, speed: 0.22 });
  group.add(new THREE.LineSegments(lineGeo(arcs, 48), arcMat));

  // Compile all Section 03 programs once, after the last model arrives, without blocking the page
  // (parallel shader compilation where supported).
  // The page renders through the post-processing composer (into a render target: no tone mapping,
  // linear output), so programs must be compiled against a render target too or they won't match.
  let loaded = 0;
  const warmRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  function warmCompile() {
    if (++loaded < 3) return;
    const v = group.visible, prevRT = renderer.getRenderTarget();
    group.visible = true; renderer.setRenderTarget(warmRT);
    const p = renderer.compileAsync ? renderer.compileAsync(scene, camera) : renderer.compile(scene, camera);
    renderer.setRenderTarget(prevRT); group.visible = v;
    // upload every texture now (GPU uploads otherwise happen on the first frame the section is drawn)
    const seen = new Set();
    group.traverse((o) => {
      if (!o.material) return;
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap']) {
        const t = o.material[k]; if (t && !seen.has(t)) { seen.add(t); renderer.initTexture(t); }
      }
    });
    return p;
  }

  const col = new THREE.Color();
  // s: { appear, reveal, silos, organise, links, focus, risk, resolve, dimBg }
  function update(s, t) {
    group.visible = s.appear > 0.001;
    if (!group.visible) return;
    R3.uRevealR.value = s.reveal * 1200;
    dome.position.copy(camera.position);
    domeMat.uniforms.uOpacity.value = s.appear;

    const bg = 1 - 0.7 * s.dimBg;
    moon.intensity = 0.55 * s.appear * bg; hemi.intensity = 0.85 * s.appear * (1 - 0.5 * s.dimBg);
    floods.forEach((f) => (f.intensity = 5200 * s.appear * bg));   // compensates the shorter range window
    rims.forEach((r) => (r.intensity = 120 * s.focus));
    heroKey.intensity = 190 * s.focus;
    for (const [m, base] of bgEnv) m.envMapIntensity = base * (1 - 0.75 * s.dimBg);
    waterMat.normalMap.offset.set(t * 0.004, t * 0.003);
    lampMat.uniforms.uOpacity.value = s.appear * (1 - 0.35 * s.dimBg);
    farMat.uniforms.uOpacity.value = s.appear;
    coneMat.uniforms.uOpacity.value = s.appear * bg;
    poolMat.uniforms.uOpacity.value = s.appear * bg;

    // beacons: three different neutral tones while each shipment lives in its own source, one calm blue
    // once connected; QBC-248 (index 1) turns a restrained amber while it needs attention
    for (let i = 0; i < markPts.length; i++) {
      col.copy(i === 0 ? CALM : i === 1 ? DIM : CALM).lerp(DIM, 0.4 + 0.2 * i).lerp(BLUE, s.connect);
      if (i === 1) col.lerp(AMBER, s.risk * 0.85);
      col.toArray(capCol, i * 3); col.toArray(stemCol, i * 6); col.toArray(stemCol, i * 6 + 3);
      capA[i] = s.beacons * (i === 1 ? 1 : 1 - 0.5 * s.focus);
      capS[i] = 5.5 + (i === 1 ? s.risk * 1.2 : 0);
    }
    capGeo.attributes.aColor.needsUpdate = capGeo.attributes.aAlpha.needsUpdate = capGeo.attributes.aSize.needsUpdate = true;
    stemGeo.attributes.color.needsUpdate = true;
    stemMat.opacity = s.beacons * 0.55;
    arcMat.uniforms.uTime.value = t;
    arcMat.uniforms.uDraw.value = s.connect;
    arcMat.uniforms.uOpacity.value = s.appear * s.connect * (1 - 0.92 * s.focus);
  }

  return { group, update, ships: markPts, hero: heroTop };
}
