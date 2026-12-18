import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { rig, pointer } from './rig';

const HAT_WIDTH = 2.4; // brim width across X, world units (head-anchor scaling depends on this)
const TAU = Math.PI * 2;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- Procedural felt micro-texture: fine fibres + soft mottling ---------- */
function makeFeltMaps() {
  const N = 256;
  const blur = (src) => {
    const out = new Float32Array(N * N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        let s = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += src[((y + j + N) % N) * N + ((x + i + N) % N)];
        out[y * N + x] = s / 9;
      }
    return out;
  };
  const norm = (a) => {
    let lo = Infinity, hi = -Infinity;
    for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return a.map((v) => (v - lo) / (hi - lo || 1));
  };
  const raw = new Float32Array(N * N).map(() => Math.random());
  const fine = norm(blur(raw));
  const soft = norm(blur(blur(blur(blur(fine)))));
  const H = fine.map((v, i) => v * 0.75 + soft[i] * 0.25);

  const mk = () => {
    const c = document.createElement('canvas');
    c.width = c.height = N;
    return c;
  };
  const nC = mk(), rC = mk();
  const nI = nC.getContext('2d').createImageData(N, N);
  const rI = rC.getContext('2d').createImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const dx = (H[y * N + ((x + 1) % N)] - H[y * N + ((x - 1 + N) % N)]) * 2.2;
      const dy = (H[((y + 1) % N) * N + x] - H[((y - 1 + N) % N) * N + x]) * 2.2;
      const l = Math.hypot(dx, dy, 1);
      nI.data[i * 4] = ((-dx / l) * 0.5 + 0.5) * 255;
      nI.data[i * 4 + 1] = ((-dy / l) * 0.5 + 0.5) * 255;
      nI.data[i * 4 + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      nI.data[i * 4 + 3] = 255;
      const r = Math.min(1, 0.8 + (soft[i] - 0.5) * 0.22 + (fine[i] - 0.5) * 0.12) * 255;
      rI.data[i * 4] = rI.data[i * 4 + 1] = rI.data[i * 4 + 2] = r;
      rI.data[i * 4 + 3] = 255;
    }
  nC.getContext('2d').putImageData(nI, 0, 0);
  rC.getContext('2d').putImageData(rI, 0, 0);
  const tex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };
  return { normal: tex(nC), rough: tex(rC) };
}

const felt = makeFeltMaps();

/* ---------- Materials: matte felt, grosgrain binding, champagne satin, silk petals ---------- */
const mats = {
  felt: new THREE.MeshPhysicalMaterial({
    color: '#5a2031', roughness: 1, roughnessMap: felt.rough, normalMap: felt.normal, normalScale: new THREE.Vector2(0.45, 0.45),
    sheen: 0.75, sheenRoughness: 0.9, sheenColor: new THREE.Color('#8f4c5c'), side: THREE.DoubleSide,
  }),
  binding: new THREE.MeshPhysicalMaterial({
    color: '#47182a', roughness: 0.7, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#b87584'),
  }),
  satin: new THREE.MeshPhysicalMaterial({
    color: '#b29a77', roughness: 0.4, metalness: 0, sheen: 0.9, sheenRoughness: 0.35, sheenColor: new THREE.Color('#f2e2c4'),
    anisotropy: 0.65, anisotropyRotation: 0, side: THREE.DoubleSide,
  }),
  petalOuter: new THREE.MeshPhysicalMaterial({
    color: '#efe5da', roughness: 0.62, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color('#fffaf2'), side: THREE.DoubleSide,
  }),
  petalInner: new THREE.MeshPhysicalMaterial({
    color: '#e3c6ba', roughness: 0.64, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color('#fff1ea'), side: THREE.DoubleSide,
  }),
  leaf: new THREE.MeshPhysicalMaterial({
    color: '#a58d69', roughness: 0.46, sheen: 0.7, sheenColor: new THREE.Color('#f6e6c8'), side: THREE.DoubleSide,
  }),
};

/* ---------- Parametric surface helper (u wraps around Y; seam normals welded) ---------- */
function gridGeometry(nu, nv, fn, uScale = 1, vScale = 1) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv;
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      pos.push(...fn(u, v));
      uv.push(u * uScale, v * vScale);
    }
  }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const n = g.attributes.normal;
  const t = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) {
    const a = j * (nu + 1), b = a + nu;
    t.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, t.x, t.y, t.z);
    n.setXYZ(b, t.x, t.y, t.z);
  }
  return g;
}

/* ---------- Fedora shape ---------- */
const CROWN_H = 0.74;
const EX = 0.6, EZ = 0.69; // crown base ellipse (x = sides, z = front/back)
const BX = 1.2, BZ = 1.32; // brim outer ellipse
const WALL = 0.76; // fraction of crown param that is side wall (rest = rolled top)

// side-wall radial scale at wall height s (0..1), angle th (0 = front, +z)
function wallScale(th, s) {
  const a = wrapPi(th);
  const front = Math.max(0, Math.cos(th));
  const pinch = 0.15 * smooth(0.4, 1, s) * Math.exp(-(((Math.abs(a) - 0.62) / 0.3) ** 2)) * (front > 0 ? 1 : 0);
  const taper = 1 - 0.13 * Math.pow(s, 1.4) + 0.025 * Math.sin(s * Math.PI);
  const asym = 1 + 0.012 * Math.sin(2 * th + 0.7) * s + 0.005 * Math.sin(5 * th + 1.1) * s;
  return { sc: taper * (1 - pinch) * asym, tear: 1 - 0.08 * s * front };
}

function crownPoint(th, v, push = 0) {
  let s, sc, tear, y;
  if (v <= WALL) {
    s = v / WALL;
    ({ sc, tear } = wallScale(th, s));
    y = -0.01 + CROWN_H * s;
  } else {
    const t = (v - WALL) / (1 - WALL);
    ({ sc, tear } = wallScale(th, 1));
    const a = (t * Math.PI) / 2;
    sc *= Math.pow(Math.cos(a), 0.6);
    y = -0.01 + CROWN_H + 0.075 * Math.pow(Math.sin(a), 0.8);
    s = 1;
    // centre crease running front-to-back
    const xx = Math.sin(th) * EX * sc;
    y -= 0.12 * Math.exp(-((xx / 0.14) ** 2)) * smooth(0.05, 0.55, t) * (1 - 0.35 * Math.max(0, -Math.cos(th)));
  }
  const x = Math.sin(th) * (EX * sc * tear + push * 1);
  const z = Math.cos(th) * (EZ * sc + push * 1);
  return [x, y, z];
}

function brimY(th, v) {
  const c = Math.cos(th), s2 = Math.sin(th) ** 2;
  const edge = -0.11 * Math.max(0, c) ** 2 + 0.07 * Math.max(0, -c) ** 2 + 0.05 * s2 + 0.012 * Math.sin(th + 0.4);
  return edge * Math.pow(v, 1.8) + 0.026 * smooth(0.82, 1, v) * s2;
}
function brimPoint(th, v) {
  const rx = THREE.MathUtils.lerp(EX * 0.985, BX, v);
  const rz = THREE.MathUtils.lerp(EZ * 0.985, BZ, v);
  return [Math.sin(th) * rx, brimY(th, v), Math.cos(th) * rz];
}

/* Soft, rounded, slightly ruffled petal: base at origin, faces +Z, cupped toward the flower centre. */
function petalGeometry(w, h, cup, curl, seed) {
  const g = new THREE.PlaneGeometry(w, h, 20, 20);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x0 = p.getX(i), y = p.getY(i);
    const ny = y / h, nx = x0 / (w / 2);
    const wp = ny < 0.6 ? 0.28 + 0.72 * Math.sin(((ny / 0.6) * Math.PI) / 2) : Math.sqrt(Math.max(0.02, 1 - ((ny - 0.6) / 0.43) ** 2));
    const x = x0 * wp;
    const z =
      -cup * w * nx * nx * (0.3 + 0.7 * ny) +
      curl * h * ny ** 3 +
      0.16 * w * Math.abs(nx) ** 3 * ny +
      0.03 * h * Math.sin(nx * 4 + seed * 2.3) * ny * ny;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

function SilkRose(props) {
  const petalGeos = useMemo(() => [0, 1, 2].map((s) => petalGeometry(0.17, 0.18, 0.32, 0.3, s)), []);
  const leafGeo = useMemo(() => petalGeometry(0.1, 0.34, 0.16, 0.22, 4), []);
  const petals = useMemo(() => {
    const layers = [
      { n: 3, r: 0.0, tilt: 0.12, s: 0.5 },
      { n: 5, r: 0.018, tilt: 0.32, s: 0.7 },
      { n: 6, r: 0.036, tilt: 0.6, s: 0.92 },
      { n: 7, r: 0.055, tilt: 0.9, s: 1.06 },
      { n: 8, r: 0.075, tilt: 1.18, s: 1.16 },
    ];
    const out = [];
    let k = 0;
    layers.forEach((L, li) => {
      for (let i = 0; i < L.n; i++, k++) {
        const jitter = Math.sin(k * 12.9898) * 0.5;
        out.push({ ...L, li, k, a: (i / L.n) * TAU + li * 0.73 + jitter * 0.15, tilt: L.tilt + jitter * 0.1, s: L.s * (1 + jitter * 0.08) });
      }
    });
    return out;
  }, []);
  return (
    <group {...props}>
      {petals.map((p) => (
        <group key={p.k} rotation={[0, p.a, 0]}>
          <mesh
            geometry={petalGeos[p.k % 3]}
            material={p.li < 2 ? mats.petalInner : mats.petalOuter}
            position={[0, -p.li * 0.012, p.r]}
            rotation={[p.tilt, 0, 0]}
            scale={p.s}
          />
        </group>
      ))}
      {[0.9, 2.5].map((a, i) => (
        <group key={'l' + i} rotation={[0, a, 0]}>
          <mesh geometry={leafGeo} material={mats.leaf} position={[0, -0.06, 0.08]} rotation={[1.4, 0, 0.15]} scale={0.75 + i * 0.08} />
        </group>
      ))}
    </group>
  );
}

/* ---------- The couture fedora ---------- */
function CoutureHat() {
  const { crown, brim, binding, band, offset, rose } = useMemo(() => {
    const crown = gridGeometry(192, 96, (u, v) => crownPoint(u * TAU, v), 14, 4);
    const brim = gridGeometry(192, 40, (u, v) => brimPoint(u * TAU, v), 26, 3);
    const edge = [];
    for (let i = 0; i < 256; i++) {
      const p = brimPoint((i / 256) * TAU, 1);
      edge.push(new THREE.Vector3(p[0], p[1] - 0.003, p[2]));
    }
    const binding = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true), 384, 0.009, 8, true);
    // satin band hugging the crown base, with soft pleats
    const band = gridGeometry(256, 12, (u, v) => {
      const th = u * TAU;
      const s = 0.015 + v * 0.13;
      const bulge = Math.sin(v * Math.PI);
      const push = 0.003 + 0.004 * bulge + 0.0018 * Math.sin(th * 34 + v * 1.5) * bulge;
      return crownPoint(th, s * WALL, push);
    }, 30, 1);
    const box = new THREE.Box3();
    [crown, brim].forEach((g) => {
      g.computeBoundingBox();
      box.union(g.boundingBox);
    });
    const c = box.getCenter(new THREE.Vector3());
    const rp = crownPoint(-Math.PI / 2 + 0.28, 0.3 * WALL, 0.05);
    return { crown, brim, binding, band, offset: c.negate().toArray(), rose: rp };
  }, []);

  useEffect(() => {
    window.__hatReady = true;
    window.dispatchEvent(new Event('hat-ready'));
  }, []);

  return (
    <group position={offset}>
      <mesh geometry={crown} material={mats.felt} />
      <mesh geometry={brim} material={mats.felt} />
      <mesh geometry={binding} material={mats.binding} />
      <mesh geometry={band} material={mats.satin} />
      <SilkRose position={rose} rotation={[0.25, 0.2, Math.PI / 2 - 0.55]} scale={1.08} />
    </group>
  );
}

/* ---------- Rig: eases scroll-driven targets + idle float + pointer parallax ---------- */
const _v = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
/* Viewport pixel -> point on the world z=0 plane (where the hat lives). */
function screenToPlane(x, y, camera, size, out) {
  _v.set((x / size.width) * 2 - 1, -(y / size.height) * 2 + 1, 0.5).unproject(camera);
  _dir.copy(_v).sub(camera.position).normalize();
  return out.copy(camera.position).addScaledVector(_dir, -camera.position.z / _dir.z);
}

function Rig({ children }) {
  const outer = useRef();
  const spin = useRef();
  const shadow = useRef();
  const free = useRef(new THREE.Vector3());
  const head = useRef(new THREE.Vector3());
  const anchor = useRef(null);
  const { camera, size } = useThree();
  const d = THREE.MathUtils.damp;

  useFrame((state, delta) => {
    const dt = Math.min(Math.max(delta, 0), 0.05);
    const t = state.clock.elapsedTime;
    const narrow = size.width < 820;
    const seat = rig.seat;
    const loose = 1 - seat; // idle motion + pointer parallax fade out while the hat is worn
    const sway = Math.sin(t * 0.12) * 0.32 * rig.idle;

    // camera first (kept frontal while seated) so the head projection uses this frame's camera
    camera.position.z = d(camera.position.z, rig.camZ * (narrow ? 1.55 : 1), 3.5, dt);
    camera.position.x = d(camera.position.x, pointer.x * 0.18 * loose, 2.5, dt);
    camera.position.y = d(camera.position.y, 0.15 + pointer.y * 0.1 * loose, 2.5, dt);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const s = spin.current;
    s.rotation.y = d(s.rotation.y, rig.rotY + sway + pointer.x * 0.22 * loose, 3.5, dt);
    s.rotation.x = d(s.rotation.x, rig.rotX - pointer.y * 0.1 * loose, 3.5, dt);
    s.rotation.z = d(s.rotation.z, rig.rotZ + Math.sin(t * 0.45) * 0.035 * loose, 3.5, dt);
    s.position.y = Math.sin(t * 0.8) * 0.05 * loose;

    const f = free.current;
    f.x = d(f.x, rig.posX * (narrow ? 0.12 : 1), 3.5, dt);
    f.y = d(f.y, rig.posY + (narrow ? 0.25 : 0), 3.5, dt);

    const o = outer.current;
    let scale = 1;
    if (seat > 0.0005) {
      if (!anchor.current) anchor.current = document.querySelector('.model-anchor');
      const el = anchor.current;
      if (el) {
        // anchor = where the hat's centre sits; its width = brim width on the portrait
        const r = el.getBoundingClientRect();
        screenToPlane(r.left, r.top, camera, size, _a);
        screenToPlane(r.right, r.top, camera, size, _b);
        head.current.addVectors(_a, _b).multiplyScalar(0.5);
        const headScale = _a.distanceTo(_b) / HAT_WIDTH;
        head.current.y += rig.hover * headScale;
        scale = 1 + (headScale - 1) * seat;
      }
      o.position.lerpVectors(f, head.current, seat);
    } else {
      o.position.copy(f);
    }
    o.scale.setScalar(scale);
    shadow.current.visible = seat < 0.04;
  });

  return (
    <group ref={outer}>
      <group ref={spin}>{children}</group>
      <group ref={shadow}>
        <ContactShadows position={[0, -0.62, 0]} opacity={0.26} scale={4.5} blur={3.2} far={1.4} resolution={512} color="#3b2626" />
      </group>
    </group>
  );
}

export default function Scene() {
  return (
    <Canvas
      className="stage-canvas"
      frameloop="never"
      dpr={[1, 1.75]}
      camera={{ fov: 28, position: [0, 0.15, 7.6], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      {/* soft fashion-studio setup: large key, gentle fill, warm rim, floor bounce */}
      <ambientLight intensity={0.22} />
      <directionalLight position={[-4, 6, 5]} intensity={1.15} color="#fff4ea" />
      <directionalLight position={[5, 1.5, 4]} intensity={0.35} color="#ffeee6" />
      <directionalLight position={[1, 4, -6]} intensity={1.3} color="#ffe2d0" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.8} position={[-5, 5, 5]} scale={[10, 8, 1]} color="#fff5ec" />
        <Lightformer form="rect" intensity={0.6} position={[6, 1, 4]} scale={[6, 6, 1]} color="#fff0e8" />
        <Lightformer form="rect" intensity={2} position={[0, 4, -7]} scale={[10, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.35} position={[0, -5, 1]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#e8d9c8" />
      </Environment>
      <Rig>
        <CoutureHat />
      </Rig>
      <Sparkles count={36} scale={[7, 4, 3]} size={2.2} speed={0.18} opacity={0.45} color="#b59a72" />
    </Canvas>
  );
}
