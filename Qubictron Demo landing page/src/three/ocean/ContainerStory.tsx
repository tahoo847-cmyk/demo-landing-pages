import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { director, ease, HIGHLIGHT, LIFT, STORY, clamp01, smoothstep } from '../cameraDirector';
import { storyDom } from './storyDom';

/**
 * Container storytelling (Stages 02.2 / 02.3). Lives inside the ship's motion
 * group, so everything heaves / pitches / rolls with the hull.
 *
 * The ship's containers are one merged mesh. To lift a single container
 * without touching the rest, its exact triangles are extracted once at load
 * (selected by face position + facing, so touching neighbours' faces stay put)
 * into their own mesh that shares the original material/textures, and removed
 * from the stack's index buffer. At rest it sits in its original slot, so the
 * stack looks unchanged; only the selected box ever moves.
 *
 * Also: cyan edge glow + soft under-light that travel with the container, fleet
 * markers for the zoom-out, and screen-space anchors for the DOM overlay.
 */

const CYAN = new THREE.Color(0.38, 0.82, 1.0);
const AMBER = new THREE.Color(1.0, 0.62, 0.26);

/** fade for [in0, in1] or [in0, in1, out0, out1] windows */
function windowFade(w: readonly number[], s: number) {
  const fin = smoothstep(w[0], w[1], s);
  return w.length > 2 ? fin * (1 - smoothstep(w[2], w[3], s)) : fin;
}

/**
 * Studio lighting for the showcased container only (its own material), so no
 * shared light is added and nothing else in the scene changes:
 *  - key: soft warm-white directional from camera-left/above → corrugation detail
 *  - fill: cool blue hemispheric term that keeps the shadow side readable
 *  - rim: Fresnel-weighted cyan-white edge for separation from the background
 */
type StudioUniforms = {
  uStudio: { value: number };
  uRim: { value: number };
  uKeyDir: { value: THREE.Vector3 };
  uRimColor: { value: THREE.Color };
};

function applyStudio(mat: THREE.MeshStandardMaterial, u: StudioUniforms) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uStudio;\nuniform float uRim;\nuniform vec3 uKeyDir;\nuniform vec3 uRimColor;',
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        {
          vec3 V = normalize(vViewPosition);
          vec3 L = normalize(uKeyDir);
          float ndl = max(dot(normal, L), 0.0);
          // soft key (wrapped Lambert) + broad sheen on the metal
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.96, 0.9) * (ndl * 0.8 + 0.2) * 0.5 * uStudio;
          float spec = pow(max(dot(normal, normalize(L + V)), 0.0), 28.0);
          reflectedLight.directSpecular += vec3(1.0, 0.97, 0.92) * spec * 0.1 * uStudio;
          // cool fill
          reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.32, 0.42, 0.6) * (0.55 + 0.45 * normal.y) * 0.3 * uStudio;
          // rim
          float rim = pow(1.0 - max(dot(normal, V), 0.0), 3.5);
          reflectedLight.directSpecular += uRimColor * rim * uRim;
        }`,
      );
  };
  mat.customProgramCacheKey = () => 'qbc-studio';
  mat.needsUpdate = true;
}

/** Soft radial glow texture (under-light + fleet markers). */
function glowTexture(frame: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  if (frame) {
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 10;
    g.strokeRect(10, 10, 108, 108);
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 54);
    r.addColorStop(0, 'rgba(255,255,255,0.75)');
    r.addColorStop(1, 'rgba(255,255,255,0.08)');
    g.fillStyle = r;
    g.fillRect(10, 10, 108, 108);
  } else {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

type Layout = {
  top: number;
  center: THREE.Vector3; // container centre, story-group frame
  size: THREE.Vector3;
  markers: THREE.Vector3[];
  piece: THREE.Mesh | null; // the isolated container
  socket: THREE.Group | null; // what the empty slot reveals
};

type HoleUniforms = {
  uHole: { value: number };
  uHoleMin: { value: THREE.Vector3 };
  uHoleMax: { value: THREE.Vector3 };
  uToShip: { value: THREE.Matrix4 };
};

/**
 * The model's container stacks are textured blocks (a slot is not separate
 * geometry), so the selected container is rebuilt as an isolated box that
 * uses the stack's own material, with every face's UVs sampled from the stack
 * surface at that exact slot — it is visually the same container.
 * While it is lifted, the slot is cut out of the stack in the fragment shader
 * (no geometry is altered) and a socket — the top of the container below and
 * the neighbouring wall, also UV-sampled from the stack — fills the gap.
 */
function buildIsolated(containers: THREE.Mesh, g: THREE.Group, box: THREE.Box3, hole: HoleUniforms, studio: StudioUniforms) {
  const rc = new THREE.Raycaster();
  rc.far = 2;
  const sampleUV = (p: THREE.Vector3, n: THREE.Vector3): THREE.Vector2 | null => {
    const from = g.localToWorld(p.clone().addScaledVector(n, 0.6));
    const dir = n.clone().negate().transformDirection(g.matrixWorld);
    rc.set(from, dir);
    const hit = rc.intersectObject(containers, false)[0];
    return hit?.uv ? hit.uv.clone() : null;
  };
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const half = size.clone().multiplyScalar(0.5);
  const inset = 0.06;

  // Map each BoxGeometry face to the stack face whose texture it should show.
  // Hidden faces (inboard side, bottom) reuse their visible opposite.
  const geo = new THREE.BoxGeometry(size.x, size.y, size.z);
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  let ok = 0;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    n.fromBufferAttribute(nor, i);
    // inboard (-Z) and bottom (-Y) faces borrow the outboard / top texture
    if (n.z < -0.5) {
      n.z = 1;
      p.z = half.z;
    }
    if (n.y < -0.5) {
      n.y = 1;
      p.y = half.y;
    }
    // pull the sample point slightly inside the face so it never lands on an edge
    const s = p.clone();
    for (const ax of ['x', 'y', 'z'] as const) if (Math.abs(n[ax]) < 0.5) s[ax] -= Math.sign(s[ax]) * inset;
    const hit = sampleUV(s.add(center), n);
    if (hit) {
      uv.setXY(i, hit.x, hit.y);
      ok++;
    }
  }
  uv.needsUpdate = true;
  if (ok < pos.count * 0.75) return { piece: null, socket: null };

  const srcMat = containers.material as THREE.MeshStandardMaterial;
  const socketMat = srcMat.clone(); // same textures; never affected by the hole cut
  const pieceMat = srcMat.clone();
  applyStudio(pieceMat, studio);
  const piece = new THREE.Mesh(geo, pieceMat);

  // Socket: floor (container below) + inboard neighbour wall, UV-sampled likewise.
  const socket = new THREE.Group();
  const quad = (w: number, h: number, sampler: (u: number, v: number) => THREE.Vector2 | null) => {
    const q = new THREE.PlaneGeometry(w, h);
    const qp = q.attributes.position;
    const qu = q.attributes.uv;
    for (let i = 0; i < qp.count; i++) {
      const r = sampler(qp.getX(i), qp.getY(i));
      if (r) qu.setXY(i, r.x, r.y);
    }
    return new THREE.Mesh(q, socketMat);
  };
  const tier = size.y;
  const floor = quad(size.x - 0.02, size.z - 0.02, (x, y) =>
    sampleUV(new THREE.Vector3(center.x + x * 0.98, box.max.y, center.z - y * 0.98), new THREE.Vector3(0, 1, 0)),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(center.x, box.max.y - tier, center.z);
  const wall = quad(size.x - 0.02, tier, (x, y) =>
    sampleUV(new THREE.Vector3(center.x + x * 0.98, center.y + y * 0.96, box.max.z), new THREE.Vector3(0, 0, 1)),
  );
  wall.position.set(center.x, center.y, box.min.z + 0.01);
  socket.add(floor, wall);

  // Cut the slot out of the stack while lifted (shader-only; geometry untouched).
  srcMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, hole);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uToShip;\nvarying vec3 vShipP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvShipP = (uToShip * modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uHole;\nuniform vec3 uHoleMin;\nuniform vec3 uHoleMax;\nvarying vec3 vShipP;')
      .replace(
        'void main() {',
        'void main() {\n  if (uHole > 0.5 && all(greaterThan(vShipP, uHoleMin)) && all(lessThan(vShipP, uHoleMax))) discard;',
      );
  };
  srcMat.customProgramCacheKey = () => 'qbc-hole';
  srcMat.needsUpdate = true;
  hole.uHoleMin.value.copy(box.min).addScalar(-0.02);
  hole.uHoleMax.value.copy(box.max).addScalar(0.02);
  return { piece, socket };
}

export function ContainerStory({ containers }: { containers: THREE.Mesh | null }) {
  const group = useRef<THREE.Group>(null);
  const lift = useRef<THREE.Group>(null);
  const under = useRef<THREE.Mesh>(null);
  const fleet = useRef<THREE.InstancedMesh>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const { camera, size } = useThree();
  const hole = useMemo<HoleUniforms>(
    () => ({
      uHole: { value: 0 },
      uHoleMin: { value: new THREE.Vector3() },
      uHoleMax: { value: new THREE.Vector3() },
      uToShip: { value: new THREE.Matrix4() },
    }),
    [],
  );
  const studio = useMemo<StudioUniforms>(
    () => ({
      uStudio: { value: 0 },
      uRim: { value: 0 },
      uKeyDir: { value: new THREE.Vector3(0, 1, 0) },
      uRimColor: { value: new THREE.Color(0.75, 0.92, 1.0) },
    }),
    [],
  );
  const keyWorld = useMemo(() => new THREE.Vector3(-0.55, 0.62, 0.56).normalize(), []); // camera-left, above, front

  // Read the stack geometry once, in the ship frame.
  useLayoutEffect(() => {
    const g = group.current;
    if (!g || !containers) return;
    g.updateWorldMatrix(true, false);
    containers.updateWorldMatrix(true, false);
    const rc = new THREE.Raycaster();
    const o = new THREE.Vector3();
    const dirW = new THREE.Vector3(0, -1, 0).transformDirection(g.matrixWorld);
    const topAt = (x: number, z: number): number | null => {
      o.set(x, 200, z);
      g.localToWorld(o);
      rc.set(o, dirW);
      const hit = rc.intersectObject(containers, false)[0];
      return hit ? g.worldToLocal(hit.point.clone()).y : null;
    };

    const X = HIGHLIGHT.x;
    const Z = HIGHLIGHT.z;
    const top = topAt(X, Z) ?? 17.8;
    // exact ends of the bay and edges of the row, from the real geometry
    const sameStack = (x: number, z: number) => {
      const h = topAt(x, z);
      return h !== null && Math.abs(h - top) < 0.6;
    };
    let x0 = X;
    let x1 = X;
    while (x0 > X - 10 && sameStack(x0 - 0.1, Z)) x0 -= 0.1;
    while (x1 < X + 10 && sameStack(x1 + 0.1, Z)) x1 += 0.1;
    let z0 = Z;
    let z1 = Z;
    while (z0 > Z - 1.5 && sameStack(X, z0 - 0.05)) z0 -= 0.05;
    while (z1 < Z + 1.5 && sameStack(X, z1 + 0.05)) z1 += 0.05;
    // rows are ~2.5 m: if the scan ran across an equal-height neighbour, keep the outboard row
    if (z1 - z0 > HIGHLIGHT.width * 1.4) z0 = z1 - HIGHLIGHT.width;
    const box = new THREE.Box3(new THREE.Vector3(x0 - 0.05, top - HIGHLIGHT.height, z0), new THREE.Vector3(x1 + 0.05, top, z1));
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    const { piece, socket } = buildIsolated(containers, g, box, hole, studio);

    // bays for the fleet markers
    const bays: number[] = [];
    let runStart: number | null = null;
    for (let x = -135; x <= 136; x += 1) {
      const h = topAt(x, 10);
      if (h !== null && runStart === null) runStart = x;
      if ((h === null || x === 136) && runStart !== null) {
        if (x - runStart > 8) bays.push((runStart + x - 1) / 2);
        runStart = null;
      }
    }
    const markers: THREE.Vector3[] = [];
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const bx of bays) {
      for (let z = -16.25; z <= 16.3; z += 2.5) {
        if (Math.abs(bx - X) < 3 && Math.abs(z - Z) < 1.5) continue;
        if (rand() > 0.42) continue;
        const h = topAt(bx, z);
        if (h !== null) markers.push(new THREE.Vector3(bx, h + 0.15, z));
      }
    }
    setLayout({ top, center, size, markers, piece, socket });
  }, [containers, hole, studio]);

  const underTex = useMemo(() => glowTexture(false), []);
  const markerTex = useMemo(() => glowTexture(true), []);
  const fleetGeo = useMemo(() => new THREE.PlaneGeometry(4.6, 2.3), []);
  const v = useMemo(() => Array.from({ length: 7 }, () => new THREE.Vector3()), []);

  useFrame(({ clock, camera: cam }) => {
    const s = director.story;
    const inStory = director.world === 'ocean' && s > 0;
    const t = clock.elapsedTime;
    const dom = storyDom;
    if (dom.layer) dom.layer.style.visibility = inStory ? 'visible' : 'hidden';

    // ---- container lift: a pure function of scroll; level, no bob ----
    const liftK = inStory ? ease.inOutCubic(windowFade(STORY.lift, s)) : 0;
    const L = lift.current;
    if (L && layout) {
      L.position.copy(layout.center).addScaledVector(LIFT.offset, liftK);
      L.rotation.set(0, LIFT.yaw * liftK, 0);
    }
    // slot cut + socket only while the container is out of its slot
    const out = liftK > 0.002;
    hole.uHole.value = out ? 1 : 0;
    if (group.current) hole.uToShip.value.copy(group.current.matrixWorld).invert();
    if (layout?.socket) layout.socket.visible = out;

    // ---- studio light: rim marks the selection; key/fill come up with the lift ----
    const hi = inStory ? windowFade(STORY.highlight, s) : 0;
    const alertK = smoothstep(STORY.alert - 0.02, STORY.alert + 0.03, s) * (1 - smoothstep(0.6, 0.68, s));
    studio.uStudio.value = Math.max(liftK, hi * 0.35);
    studio.uRim.value = hi * (0.35 + 0.25 * liftK);
    studio.uRimColor.value.setRGB(0.75, 0.92, 1.0).lerp(AMBER, alertK * 0.55);
    studio.uKeyDir.value.copy(keyWorld).transformDirection(cam.matrixWorldInverse);
    const um = under.current?.material as THREE.MeshBasicMaterial | undefined;
    if (um) {
      um.opacity = liftK * 0.28;
      um.color.copy(CYAN).lerp(AMBER, alertK * 0.5);
    }

    // ---- fleet markers ----
    const fm = fleet.current;
    if (fm) {
      if (!layout) fm.count = 0;
      else if (fm.count !== layout.markers.length) {
        const mat = new THREE.Matrix4();
        const rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
        const one = new THREE.Vector3(1, 1, 1);
        layout.markers.forEach((p, i) => fm.setMatrixAt(i, mat.compose(p, rot, one)));
        fm.count = layout.markers.length;
        fm.instanceMatrix.needsUpdate = true;
      }
      (fm.material as THREE.MeshBasicMaterial).opacity = inStory ? windowFade(STORY.fleet, s) * (0.6 + 0.25 * Math.sin(t * 1.6)) : 0;
    }
    if (!inStory || !L || !layout) return;

    // ---- DOM overlay --------------------------------------------------
    const H2 = HIGHLIGHT.height / 2;
    v[0].set(0, H2, 0); // container top centre (lift frame)
    v[1].set(HIGHLIGHT.length / 2, 0, 0); // container end facing the panel
    v[2].set(-5.2, 3.7, 1.2); // label: Shipment Tracking  (arc above the container)
    v[3].set(0, 4.6, 0); // label: Predictive ETA
    v[4].set(5.2, 3.7, -1.2); // label: Risk Monitoring
    v[5].set(0, 0, 0); // container centre (panel vertical alignment)
    const W = size.width;
    const H = size.height;
    const toScreen = (p: THREE.Vector3) => {
      const w = L.localToWorld(p.clone()).project(camera);
      return { x: (w.x * 0.5 + 0.5) * W - 16, y: (-w.y * 0.5 + 0.5) * H - 16 };
    };
    const set = (el: HTMLElement | null, op: number, p?: { x: number; y: number }) => {
      if (!el) return;
      el.style.opacity = op.toFixed(3);
      el.style.visibility = op > 0.01 ? 'visible' : 'hidden';
      if (p) el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
    };
    const line = (i: number, a: { x: number; y: number }, b: { x: number; y: number }, op: number) => {
      const el = dom.lines[i];
      if (!el) return;
      el.setAttribute('x1', a.x.toFixed(1));
      el.setAttribute('y1', a.y.toFixed(1));
      el.setAttribute('x2', b.x.toFixed(1));
      el.setAttribute('y2', b.y.toFixed(1));
      el.style.opacity = (op * 0.75).toFixed(3);
      el.style.strokeDashoffset = ((1 - clamp01(op * 1.4)) * 400).toFixed(1);
    };

    set(dom.message1, windowFade(STORY.message1, s));
    set(dom.message2, windowFade(STORY.message2, s));

    // Panel: right of the container, never closer than 55% across the frame;
    // its reveal and the delay update are scrubbed by scroll via CSS vars.
    const cardO = windowFade(STORY.card, s);
    const end = toScreen(v[1]);
    const mid = toScreen(v[5]);
    const cardP = { x: Math.max(end.x + 56, W * 0.55), y: mid.y };
    set(dom.card, cardO > 0.001 ? 1 : 0, cardP);
    if (dom.card) {
      dom.card.style.setProperty('--r', cardO.toFixed(3));
      dom.card.style.setProperty('--a', smoothstep(STORY.alert - 0.015, STORY.alert + 0.035, s).toFixed(3));
      dom.card.style.setProperty('--s', s.toFixed(3));
    }
    line(3, end, cardP, cardO);

    const origin = toScreen(v[0]);
    const span = STORY.labels[1] - STORY.labels[0];
    for (let i = 0; i < 3; i++) {
      const a = STORY.labels[0] + (span / 3) * i;
      const op = smoothstep(a, a + span / 2.2, s) * (1 - smoothstep(STORY.labels[2], STORY.labels[3], s));
      const p = toScreen(v[2 + i]);
      set(dom.labels[i], op, p);
      line(i, origin, p, op);
    }
  });

  return (
    <group ref={group}>
      {layout && (
        <group ref={lift}>
          {/* the selected container, isolated from the stack with matching texture */}
          {layout.piece && <primitive object={layout.piece} />}
          {/* soft light pooling beneath the floating container */}
          <mesh ref={under} position={[0, -HIGHLIGHT.height / 2 - 0.35, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={4}>
            <planeGeometry args={[HIGHLIGHT.length * 1.5, HIGHLIGHT.width * 4]} />
            <meshBasicMaterial map={underTex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        </group>
      )}
      {layout?.socket && <primitive object={layout.socket} />}
      <instancedMesh ref={fleet} args={[fleetGeo, undefined, 400]} frustumCulled={false} renderOrder={5}>
        <meshBasicMaterial map={markerTex} color={CYAN} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
