import * as THREE from 'three';
import { U } from './materials.js';

// ---------- Section 03: the network intelligence world ----------
// A new environment floating high above the (dissolving) yard: a digital topography, shipping lanes
// between ports, ~110 shipment nodes, data streams rising to a central intelligence core (the
// Qubictron cube), one at-risk lane (Singapore -> Rotterdam) and its re-planned path.
// Everything is driven by scroll-derived values passed to update(); only pulses/rotation are ambient.

export const O = new THREE.Vector3(0, 60, -20);           // world centre
const CORE = O.clone().add(new THREE.Vector3(0, 13, 0));   // intelligence layer
const BLUE = new THREE.Color(0.38, 0.74, 1.0), DIM = new THREE.Color(0.42, 0.5, 0.62);
const AMBER = new THREE.Color(1.0, 0.68, 0.28), CALM = new THREE.Color(0.82, 0.92, 1.0);

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const sstep = (t) => t * t * (3 - 2 * t);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function flowMat(color, { base = 0.25, pulse = 0.9, speed = 0.18 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uDraw: { value: 0 }, uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color(color) }, uBase: { value: base }, uPulse: { value: pulse }, uSpeed: { value: speed } },
    vertexShader: /* glsl */`
      attribute float aT; attribute float aDelay; varying float vT; varying float vDelay; varying float vDepth;
      void main(){ vT = aT; vDelay = aDelay; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform float uDraw, uTime, uOpacity, uBase, uPulse, uSpeed; uniform vec3 uColor; varying float vT; varying float vDelay; varying float vDepth;
      void main(){
        float head = clamp((uDraw - vDelay * 0.4) / 0.6, 0.0, 1.0);
        float vis = 1.0 - smoothstep(head - 0.02, head + 0.001, vT);
        float f = fract(vT * 2.5 - uTime * uSpeed + vDelay * 7.0);
        float pulse = smoothstep(0.0, 0.04, f) * smoothstep(0.18, 0.04, f);
        float fade = 1.0 - smoothstep(140.0, 260.0, vDepth);
        float a = vis * (uBase + pulse * uPulse) * uOpacity * fade;
        if (a < 0.003) discard;
        gl_FragColor = vec4(uColor * (1.0 + pulse * 0.8), a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

function glowPointsMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uPR: U.uPR, uOpacity: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aSize; attribute float aAlpha; attribute vec3 aColor; uniform float uPR; uniform float uOpacity;
      varying vec3 vC; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPR * (300.0 / -mv.z);
        vC = aColor; vA = aAlpha * uOpacity * (1.0 - smoothstep(150.0, 280.0, -mv.z));
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vC; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
        float c = smoothstep(0.5, 0.0, d);
        float a = (pow(c, 3.0) + c * 0.22) * vA; if (a < 0.003) discard;
        gl_FragColor = vec4(vC * (1.0 + pow(c, 8.0) * 1.6), a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

function lineGeo(curves, segs = 72) {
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

export function buildNetworkWorld(scene) {
  const group = new THREE.Group();
  group.visible = false;
  const R = rng(31);
  const W = (x, z, y = 0) => new THREE.Vector3(O.x + x, O.y + y, O.z + z);

  // ---- ports + shipping lanes ----
  const P = {
    SIN: W(58, -26), RTM: W(-62, 22), SHA: W(66, 18), LAX: W(-30, -46), HAM: W(-46, 42),
    DXB: W(22, -48), NYC: W(-72, -12), SYD: W(42, 46), SAO: W(2, 52), CMB: W(74, -4)
  };
  const lane = (a, b, bend, lift = 5) => {
    const mid = a.clone().lerp(b, 0.5), dir = b.clone().sub(a);
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(dir.length() * bend);
    return new THREE.QuadraticBezierCurve3(a, mid.add(perp).setY(O.y + lift), b);
  };
  const lanes = [
    lane(P.SIN, P.RTM, 0.22, 6),   // 0: the risk lane
    lane(P.SHA, P.LAX, -0.18), lane(P.DXB, P.HAM, 0.2), lane(P.SYD, P.NYC, -0.16), lane(P.CMB, P.SAO, 0.24),
    lane(P.SHA, P.HAM, 0.14, 4), lane(P.LAX, P.SYD, -0.22, 3), lane(P.NYC, P.DXB, 0.18, 4), lane(P.SAO, P.SIN, -0.2, 3)
  ];
  const RISK_U = 0.42;
  const risk = lanes[0].getPointAt(RISK_U);
  // re-planned continuation: leaves the risk point on a different, higher arc into Rotterdam
  const replanCurve = (() => {
    const a = risk.clone(), b = P.RTM.clone();
    const mid = a.clone().lerp(b, 0.5); mid.y += 11; mid.z -= 16;
    return new THREE.QuadraticBezierCurve3(a, mid, b);
  })();

  const laneMat = flowMat(0x5cc8ff, { base: 0.22, pulse: 0.8 });
  const riskMat = flowMat(0x5cc8ff, { base: 0.3, pulse: 1.0 });
  const replanMat = flowMat(0xd6ecff, { base: 0.45, pulse: 1.1, speed: 0.3 });
  group.add(new THREE.LineSegments(lineGeo(lanes.slice(1)), laneMat));
  group.add(new THREE.LineSegments(lineGeo([lanes[0]]), riskMat));
  group.add(new THREE.LineSegments(lineGeo([replanCurve]), replanMat));

  // ---- shipment nodes (spawn in yard -> scattered -> organised on lanes) ----
  const N = 110;
  const spawn = new Float32Array(N * 3), scat = new Float32Array(N * 3), org = new Float32Array(N * 3), seed = new Float32Array(N), baseSize = new Float32Array(N);
  const v = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const li = i % lanes.length;
    const u = i === 0 ? RISK_U : 0.08 + R() * 0.84;
    lanes[li].getPointAt(u, v); v.y += (R() - 0.5) * 0.6;
    org.set([v.x, v.y, v.z], i * 3);
    spawn.set([(R() - 0.5) * 30, 2 + R() * 6, 19 + (R() - 0.5) * 12], i * 3);       // the Section 02 container stack
    scat.set([O.x + (R() - 0.5) * 170, O.y + (R() - 0.5) * 30, O.z + (R() - 0.5) * 115], i * 3);
    seed[i] = R(); baseSize[i] = 1.3 + R() * 1.4;
  }
  const nodeGeo = new THREE.BufferGeometry();
  const nPos = new Float32Array(N * 3), nCol = new Float32Array(N * 3), nAlpha = new Float32Array(N), nSize = new Float32Array(N);
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
  nodeGeo.setAttribute('aColor', new THREE.BufferAttribute(nCol, 3));
  nodeGeo.setAttribute('aAlpha', new THREE.BufferAttribute(nAlpha, 1));
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));
  const nodeMat = glowPointsMat();
  const nodes = new THREE.Points(nodeGeo, nodeMat); nodes.frustumCulled = false;
  group.add(nodes);

  // ports (appear when the network organises)
  const portList = Object.values(P);
  const portGeo = new THREE.BufferGeometry();
  portGeo.setAttribute('position', new THREE.Float32BufferAttribute(portList.flatMap((p) => [p.x, p.y, p.z]), 3));
  portGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(portList.flatMap(() => [0.75, 0.9, 1.0]), 3));
  portGeo.setAttribute('aAlpha', new THREE.Float32BufferAttribute(portList.map(() => 1), 1));
  portGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(portList.map(() => 4.2), 1));
  const portMat = glowPointsMat();
  group.add(new THREE.Points(portGeo, portMat));
  const portRingMat = new THREE.MeshBasicMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const p of portList) { const m = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.75, 48), portRingMat); m.rotation.x = -Math.PI / 2; m.position.copy(p); group.add(m); }

  // ---- fragmented data: broken connection stubs between unrelated nodes ----
  const FR = 44, frPairs = [];
  for (let i = 0; i < FR; i++) frPairs.push([1 + Math.floor(R() * (N - 1)), 1 + Math.floor(R() * (N - 1))]);
  const frPos = new Float32Array(FR * 4 * 3);
  const frGeo = new THREE.BufferGeometry(); frGeo.setAttribute('position', new THREE.BufferAttribute(frPos, 3));
  const frMat = new THREE.LineBasicMaterial({ color: 0x7f93ad, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const frLines = new THREE.LineSegments(frGeo, frMat); frLines.frustumCulled = false;
  group.add(frLines);

  // ---- data streams rising from shipments into the intelligence core ----
  const streams = [];
  for (let i = 1; i < N; i += 3) {
    const a = new THREE.Vector3(org[i * 3], org[i * 3 + 1], org[i * 3 + 2]);
    const b = CORE.clone().add(new THREE.Vector3((R() - 0.5) * 3, -3.5, (R() - 0.5) * 3));
    const mid = a.clone().lerp(b, 0.5); mid.y += 8 + a.distanceTo(b) * 0.12;
    streams.push(new THREE.QuadraticBezierCurve3(a, mid, b));
  }
  const streamMat = flowMat(0x7fd0ff, { base: 0.07, pulse: 1.1, speed: 0.45 });
  group.add(new THREE.LineSegments(lineGeo(streams, 40), streamMat));

  // ---- intelligence core: the Qubictron cube over concentric rings ----
  const core = new THREE.Group(); core.position.copy(CORE); group.add(core);
  const cubeMat = new THREE.LineBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const cube = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6.5, 6.5, 6.5)), cubeMat);
  cube.rotation.set(Math.atan(1 / Math.SQRT2), Math.PI / 4, 0); // stands on a vertex, like the brand mark
  const cubeHolder = new THREE.Group(); cubeHolder.add(cube); core.add(cubeHolder);
  const coreGlowGeo = new THREE.BufferGeometry();
  coreGlowGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  coreGlowGeo.setAttribute('aColor', new THREE.Float32BufferAttribute([0.55, 0.82, 1.0], 3));
  coreGlowGeo.setAttribute('aAlpha', new THREE.Float32BufferAttribute([1], 1));
  coreGlowGeo.setAttribute('aSize', new THREE.Float32BufferAttribute([16], 1));
  const coreGlowMat = glowPointsMat();
  core.add(new THREE.Points(coreGlowGeo, coreGlowMat));
  const ringMat = new THREE.LineBasicMaterial({ color: 0x6fc4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [r, y] of [[7, -4.5], [11, -4.8], [16, -5.1]]) {
    const pts = new THREE.EllipseCurve(0, 0, r, r).getSpacedPoints(128).map((p) => new THREE.Vector3(p.x, y, p.y));
    core.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
  }

  // ---- risk marker (amber ring around QBC-248) ----
  const riskRingMat = new THREE.MeshBasicMaterial({ color: 0xffb44d, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const riskRing = new THREE.Mesh(new THREE.RingGeometry(1, 1.08, 64), riskRingMat);
  riskRing.rotation.x = -Math.PI / 2; riskRing.position.copy(risk); group.add(riskRing);
  const riskRing2 = riskRing.clone(); riskRing2.material = riskRingMat.clone(); group.add(riskRing2);

  // ---- digital topography below the network ----
  const tp = [];
  const TW = 300, TD = 220, STEP = 2.4;
  for (let x = -TW / 2; x <= TW / 2; x += STEP) for (let z = -TD / 2; z <= TD / 2; z += STEP) {
    const h = Math.sin(x * 0.045) * 2.6 + Math.cos(z * 0.06 + x * 0.02) * 2.2 + Math.sin((x + z) * 0.11) * 0.8;
    tp.push(O.x + x, O.y - 17 + h, O.z + z);
  }
  const terrGeo = new THREE.BufferGeometry(); terrGeo.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3));
  const terrMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uPR: U.uPR, uRise: { value: 0 } },
    vertexShader: /* glsl */`
      uniform float uPR; uniform float uOpacity; uniform float uRise; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, 1.6 * uPR * (90.0 / -mv.z));
        float d = length(position.xz - vec2(${O.x.toFixed(1)}, ${O.z.toFixed(1)}));
        float reveal = 1.0 - smoothstep(uRise * 190.0 - 40.0, uRise * 190.0, d);
        vA = uOpacity * reveal * (1.0 - smoothstep(90.0, 260.0, -mv.z)) * (0.35 + 0.65 * smoothstep(-21.0, -13.0, position.y - ${O.y.toFixed(1)}));
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float a = vA * smoothstep(0.5, 0.1, d) * 0.55; if (a < 0.003) discard; gl_FragColor = vec4(0.32, 0.6, 1.0, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  group.add(new THREE.Points(terrGeo, terrMat));

  scene.add(group);

  const col = new THREE.Color(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  // s: { appear, spread, chaos, connect, lanes, core, streams, focus, risk, resolve, terrain }
  function update(s, t) {
    group.visible = s.appear > 0.001;
    if (!group.visible) return;

    // nodes
    for (let i = 0; i < N; i++) {
      const st = seed[i];
      const e1 = sstep(clamp01((s.spread - st * 0.35) / 0.65));
      const e2 = sstep(clamp01((s.connect - st * 0.4) / 0.6));
      const lift = Math.sin(Math.PI * e1) * 10;
      const jit = e1 * (1 - e2);
      for (let k = 0; k < 3; k++) {
        const a = spawn[i * 3 + k] + (scat[i * 3 + k] - spawn[i * 3 + k]) * e1 + (k === 1 ? lift : 0);
        nPos[i * 3 + k] = a + (org[i * 3 + k] - a) * e2 + (k !== 1 ? Math.sin(t * 0.5 + st * 40 + k) * 0.9 * jit : Math.cos(t * 0.4 + st * 30) * 0.5 * jit);
      }
      const isRisk = i === 0;
      col.copy(DIM).lerp(BLUE, e2);
      if (isRisk) col.lerp(AMBER, s.risk).lerp(CALM, s.resolve * 0.55);
      col.toArray(nCol, i * 3);
      const flick = 0.55 + 0.45 * Math.sin(t * 1.3 + st * 50) * (1 - e2);
      nAlpha[i] = s.appear * (isRisk ? 1 : flick * (1 - 0.6 * s.focus));
      nSize[i] = isRisk ? baseSize[i] + s.risk * 2.2 : baseSize[i] * (1 - 0.25 * e2) + 0.4;
    }
    nodeGeo.attributes.position.needsUpdate = nodeGeo.attributes.aColor.needsUpdate = true;
    nodeGeo.attributes.aAlpha.needsUpdate = nodeGeo.attributes.aSize.needsUpdate = true;
    nodeMat.uniforms.uOpacity.value = 1;

    // broken stubs (fragmented data)
    frMat.opacity = s.chaos * 0.32;
    if (s.chaos > 0.001) {
      frPairs.forEach(([a, b], j) => {
        tmpA.fromArray(nPos, a * 3); tmpB.fromArray(nPos, b * 3);
        const o = j * 12;
        tmpA.toArray(frPos, o); tmpA.clone().lerp(tmpB, 0.22).toArray(frPos, o + 3);
        tmpB.toArray(frPos, o + 6); tmpB.clone().lerp(tmpA, 0.22).toArray(frPos, o + 9);
      });
      frGeo.attributes.position.needsUpdate = true;
    }

    // structure
    const others = 1 - 0.6 * s.focus;
    laneMat.uniforms.uDraw.value = s.lanes; laneMat.uniforms.uOpacity.value = s.appear * others;
    riskMat.uniforms.uDraw.value = s.lanes; riskMat.uniforms.uOpacity.value = s.appear * (1 + s.risk * 0.9 * (1 - s.resolve * 0.5));
    riskMat.uniforms.uColor.value.copy(BLUE).lerp(AMBER, s.risk * (1 - s.resolve * 0.6));
    replanMat.uniforms.uDraw.value = s.resolve; replanMat.uniforms.uOpacity.value = s.appear;
    streamMat.uniforms.uDraw.value = s.streams; streamMat.uniforms.uOpacity.value = s.appear * (1 - 0.5 * s.focus);
    for (const m of [laneMat, riskMat, replanMat, streamMat]) m.uniforms.uTime.value = t;
    portMat.uniforms.uOpacity.value = s.lanes * s.appear;
    portRingMat.opacity = s.lanes * 0.35 * others;

    cubeMat.opacity = s.core * 0.9;
    ringMat.opacity = s.core * 0.32;
    coreGlowMat.uniforms.uOpacity.value = s.core * 0.45;
    cubeHolder.rotation.y = t * 0.12 + s.connect * 1.2;

    const k1 = (t * 0.5) % 1, k2 = (t * 0.5 + 0.5) % 1;
    const rAmt = s.risk * (1 - s.resolve * 0.5);
    riskRing.scale.setScalar(1.2 + k1 * 4); riskRingMat.opacity = rAmt * (1 - k1) * 0.8;
    riskRing2.scale.setScalar(1.2 + k2 * 4); riskRing2.material.opacity = rAmt * (1 - k2) * 0.8;

    terrMat.uniforms.uOpacity.value = s.terrain;
    terrMat.uniforms.uRise.value = 0.25 + s.terrain * 0.75;
  }

  return { group, update, risk, ports: { SIN: P.SIN, RTM: P.RTM }, core: CORE };
}
