import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ---------- Section 02: digital container stack + the selected shipment (QBC-001) ----------
// Stacks sit in the open apron in front of the truck (z 14..24), which is hidden during the
// opener and materialises as the camera descends out of the Section 01 top-down view.
export const CONTAINER = { L: 12.19, H: 2.59, W: 2.44 };
const { L, H, W } = CONTAINER;
const X0 = -19.5, DX = 13, Z0 = 15, DZ = 2.62;
const HEIGHTS = [[2, 3, 1, 2], [1, 2, 3, 2], [3, 1, 2, 2], [2, 2, 1, 3]]; // [row][col]
const SEL_RC = [3, 2];
export const SEL = new THREE.Vector3(X0 + SEL_RC[1] * DX, H / 2, Z0 + SEL_RC[0] * DZ);

function ribTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 4;
  const x = c.getContext('2d');
  for (let i = 0; i < 64; i++) {
    const v = Math.round(128 + 110 * Math.sin((i / 64) * Math.PI * 2));
    x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(44, 1);
  return t;
}

// Box edges + corrugation ribs + rails + door seam/lock bars, as line segments.
function containerLines(cx, cy, cz, out) {
  const x0 = cx - L / 2, x1 = cx + L / 2, y0 = cy - H / 2, y1 = cy + H / 2, z0 = cz - W / 2, z1 = cz + W / 2;
  const s = (a, b, c, d, e, f) => out.push(a, b, c, d, e, f);
  for (const y of [y0, y1]) { s(x0, y, z0, x1, y, z0); s(x0, y, z1, x1, y, z1); s(x0, y, z0, x0, y, z1); s(x1, y, z0, x1, y, z1); }
  for (const x of [x0, x1]) for (const z of [z0, z1]) s(x, y0, z, x, y1, z);
  for (const z of [z0, z1]) {
    s(x0, y0 + 0.12, z, x1, y0 + 0.12, z); s(x0, y1 - 0.1, z, x1, y1 - 0.1, z);
    for (let k = 1; k < 16; k++) { const x = x0 + (k * L) / 16; s(x, y0 + 0.12, z, x, y1 - 0.1, z); }
  }
  s(x1, y0, cz, x1, y1, cz);
  for (const zz of [-0.3, -0.12, 0.12, 0.3]) s(x1, y0 + 0.2, cz + zz * W, x1, y1 - 0.2, cz + zz * W);
}

function arcMaterial(color) {
  return new THREE.ShaderMaterial({
    uniforms: { uDraw: { value: 0 }, uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color(color) } },
    vertexShader: /* glsl */`
      attribute float aT; attribute float aDelay; varying float vT; varying float vDelay;
      void main(){ vT = aT; vDelay = aDelay; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uDraw; uniform float uTime; uniform float uOpacity; uniform vec3 uColor; varying float vT; varying float vDelay;
      void main(){
        float head = clamp((uDraw - vDelay * 0.45) / 0.55, 0.0, 1.0);
        float vis = 1.0 - smoothstep(head - 0.015, head + 0.001, vT);
        float f = fract(vT * 2.0 - uTime * 0.35 + vDelay);
        float pulse = smoothstep(0.0, 0.03, f) * smoothstep(0.14, 0.03, f);
        float a = vis * (0.5 + pulse * 1.3) * uOpacity;
        if (a < 0.003) discard;
        gl_FragColor = vec4(uColor * (1.0 + pulse), a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

export function buildShipment(scene, renderer) {
  const group = new THREE.Group();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // neutral studio reflections -> silver highlights
  pmrem.dispose();                    // frees the generator's ping-pong render target + blur shader (texture is kept)
  const rib = ribTexture();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0d1824, metalness: 0.7, roughness: 0.46, bumpMap: rib, bumpScale: 1.5, envMap: env, envMapIntensity: 0.35,
    transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
  });
  const selMat = bodyMat.clone();
  selMat.color.set(0x1b3550); selMat.roughness = 0.32; selMat.envMapIntensity = 0.9;
  selMat.emissive = new THREE.Color(0x0b3c6e); selMat.emissiveIntensity = 0;

  const lineMat = new THREE.LineBasicMaterial({ color: 0x5cb8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const selLineMat = new THREE.LineBasicMaterial({ color: 0xbfe3ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });

  // ---- stacks ----
  const others = [], tops = [], linePos = [], selLinePos = [];
  HEIGHTS.forEach((row, r) => row.forEach((h, c) => {
    for (let k = 0; k < h; k++) {
      const p = new THREE.Vector3(X0 + c * DX, H / 2 + k * H, Z0 + r * DZ);
      const isSel = r === SEL_RC[0] && c === SEL_RC[1] && k === 0;
      if (!isSel) others.push(p);
      containerLines(p.x, p.y, p.z, isSel ? selLinePos : linePos);
    }
    tops.push({ r, c, top: new THREE.Vector3(X0 + c * DX, h * H, Z0 + r * DZ) });
  }));

  const boxGeo = new THREE.BoxGeometry(L, H, W);
  const inst = new THREE.InstancedMesh(boxGeo, bodyMat, others.length);
  const m4 = new THREE.Matrix4();
  others.forEach((p, i) => inst.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)));
  inst.castShadow = inst.receiveShadow = true;
  const selBody = new THREE.Mesh(boxGeo, selMat);
  selBody.position.copy(SEL); selBody.castShadow = selBody.receiveShadow = true;

  const lg = (arr) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return g; };
  const lines = new THREE.LineSegments(lg(linePos), lineMat);
  const selLines = new THREE.LineSegments(lg(selLinePos), selLineMat);
  group.add(inst, selBody, lines, selLines);

  // ---- light: soft blue key on the selected box, silver fill, cool rim ----
  const spot = new THREE.SpotLight(0x8cc8ff, 0, 70, 0.42, 0.75, 1.4);
  spot.position.set(SEL.x + 8, 16, SEL.z + 10); spot.target.position.copy(SEL);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005;
  spot.shadow.camera.near = 4; spot.shadow.camera.far = 60;
  const key = new THREE.DirectionalLight(0xdfe9f7, 0);
  key.position.set(SEL.x - 20, 26, SEL.z + 30); key.target.position.copy(SEL);
  const rim = new THREE.PointLight(0x3d9bff, 0, 26, 1.6);
  rim.position.set(SEL.x - 3, H + 4, SEL.z - 4);
  // lights stay in the scene permanently (intensity 0 when unused): hiding them with the group would
  // change the scene's light signature and force every visible shader to recompile at the boundary
  scene.add(spot, spot.target, key, key.target, rim);

  // ---- location ping under the selected container ----
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x6fd0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ping = new THREE.Mesh(new THREE.RingGeometry(1, 1.04, 96), ringMat);
  ping.rotation.x = -Math.PI / 2; ping.position.set(SEL.x, 0.06, SEL.z);
  group.add(ping);

  // ---- end state: connected shipments ----
  const pick = [[0, 0], [1, 2], [2, 0], [0, 3], [3, 3], [1, 1]];
  const from = new THREE.Vector3(SEL.x, H + 0.2, SEL.z);
  const targets = pick.map(([r, c]) => tops.find((t) => t.r === r && t.c === c).top.clone().setY(tops.find((t) => t.r === r && t.c === c).top.y + 0.2));
  targets.push(new THREE.Vector3(-48, 4.2, 0.2), new THREE.Vector3(0, 14.2, -60)); // truck lane + cross-dock
  const aPos = [], aT = [], aD = [];
  targets.forEach((b, i) => {
    const mid = from.clone().lerp(b, 0.5); mid.y += 2.5 + from.distanceTo(b) * 0.22;
    const pts = new THREE.QuadraticBezierCurve3(from, mid, b).getPoints(64);
    const delay = i / targets.length;
    for (let k = 0; k < 64; k++) {
      aPos.push(pts[k].x, pts[k].y, pts[k].z, pts[k + 1].x, pts[k + 1].y, pts[k + 1].z);
      aT.push(k / 64, (k + 1) / 64); aD.push(delay, delay);
    }
  });
  const arcGeo = lg(aPos);
  arcGeo.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1));
  arcGeo.setAttribute('aDelay', new THREE.Float32BufferAttribute(aD, 1));
  const arcMat = arcMaterial(0x7fd0ff);
  group.add(new THREE.LineSegments(arcGeo, arcMat));

  const markers = [];
  const mkMarker = (p, color) => {
    const m = new THREE.Group(); m.position.copy(p);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 48), mat); ring.rotation.x = -Math.PI / 2;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), mat); dot.rotation.x = -Math.PI / 2; dot.position.y = 0.01;
    m.add(ring, dot); group.add(m); markers.push({ m, mat });
    return mat;
  };
  targets.forEach((p) => mkMarker(p, 0x7fd0ff));
  const selMarkerMat = mkMarker(from, 0x9fd8ff);

  scene.add(group);

  const BLUE_LINE = new THREE.Color(0xbfe3ff), AMBER = new THREE.Color(0xffb44d);
  const SPOT_BLUE = new THREE.Color(0x8cc8ff), SPOT_WARM = new THREE.Color(0xffc27a);
  const EM_BLUE = new THREE.Color(0x0b3c6e), EM_AMBER = new THREE.Color(0x6e3a0b);

  // s: { show, focus, ping, risk, connect } all 0..1, scroll-derived
  function update(s, t) {
    group.visible = s.show > 0.001;
    // hidden: switch the rig off too (it used to keep its last values — spot 150 with shadows — lit
    // through all of Section 03)
    if (!group.visible) { spot.intensity = key.intensity = rim.intensity = 0; return; }
    const body = THREE.MathUtils.smoothstep(s.show, 0.35, 1);
    lineMat.opacity = s.show * (0.5 - 0.3 * s.focus);
    bodyMat.opacity = body;
    bodyMat.envMapIntensity = 0.35 - 0.15 * s.focus;
    selMat.opacity = body;
    selMat.emissiveIntensity = 0.08 + 0.38 * s.focus;
    selMat.emissive.copy(EM_BLUE).lerp(EM_AMBER, s.risk * 0.45);
    selLineMat.opacity = s.show * (0.5 + 0.35 * s.focus);
    selLineMat.color.copy(BLUE_LINE).lerp(AMBER, s.risk * 0.5);

    spot.intensity = 150 * s.focus;
    spot.color.copy(SPOT_BLUE).lerp(SPOT_WARM, s.risk * 0.3);
    key.intensity = 1.3 * s.show;
    rim.intensity = 16 * s.focus;

    const k = (t * 0.45) % 1;
    ping.scale.setScalar(2.5 + k * 7);
    ringMat.opacity = s.ping * (1 - k) * 0.6;

    arcMat.uniforms.uDraw.value = s.connect;
    arcMat.uniforms.uTime.value = t;
    arcMat.uniforms.uOpacity.value = s.show;
    markers.forEach(({ mat }, i) => {
      if (mat === selMarkerMat) return;
      const d = i / targets.length;
      mat.opacity = THREE.MathUtils.clamp((s.connect - d * 0.45) / 0.5 - 0.55, 0, 1) * 0.85;
    });
    selMarkerMat.opacity = s.focus * 0.9;
    selMarkerMat.color.copy(BLUE_LINE).lerp(AMBER, s.risk);
  }

  return { group, update, env, lights: [spot, key, rim] };
}
