'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { pointer, signals, stage } from '@/lib/motion';

const MODEL = '/models/sacred-frankincense-serum.glb';
const MODEL_H = 0.032 * 3.75; // metres, from scripts/build-serum.mjs
const BASE_CAM = 10;
const FOV = 28;
const VIS_H = 2 * BASE_CAM * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** Resting yaw that turns the printed label square to the camera. */
const FACE_Y = -0.25;

const damp = (dt: number, speed: number) => 1 - Math.exp(-speed * Math.min(dt, 0.05));
const ease = (t: number) => 1 - Math.pow(1 - THREE.MathUtils.clamp(t, 0, 1), 3);

/* Exploded-view offsets per packaging part, in model metres (TRIONN's logo breaks into its pieces; ours is the
   real 30 ml bottle coming apart: over-cap, actuator, gold sleeve, collar, frosted body). */
const EXPLODE: Record<string, { o: [number, number, number]; r: [number, number, number] }> = {
  'Over-cap': { o: [0.03, 0.13, 0.02], r: [0.9, 0.5, -0.7] },
  'Pump actuator': { o: [-0.05, 0.095, 0.03], r: [0.35, 1.3, 0.7] },
  'Nozzle opening': { o: [-0.05, 0.095, 0.03], r: [0.35, 1.3, 0.7] },
  'Gold faceted sleeve': { o: [0.085, 0.05, 0.035], r: [-0.55, 1.7, 0.45] },
  'Shoulder collar': { o: [-0.085, 0.015, 0.03], r: [0.9, 0.2, -1.0] },
  'Airless bottle body': { o: [0.02, -0.11, 0.0], r: [-0.25, -0.9, 0.3] },
};

function makeMaterial(src: THREE.MeshStandardMaterial) {
  const n = src.name.toLowerCase();
  if (n.includes('frosted')) {
    if (src.map) { src.map.anisotropy = 16; src.map.colorSpace = THREE.SRGBColorSpace; src.map.minFilter = THREE.LinearMipmapLinearFilter; src.map.needsUpdate = true; }
    // hero clarity: brighter frosted glass, little haze (sheen/rim), so the printed label reads crisply
    const m = new THREE.MeshPhysicalMaterial({ map: src.map, color: '#d4efeb', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.18, sheen: 0.12, sheenRoughness: 0.5, sheenColor: new THREE.Color('#d8f5f0'), envMapIntensity: 0.85 });
    m.onBeforeCompile = (sh) => {
      // deepen the printed ink (dark texels) without greying the frosted glass, so small label type stays legible
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 float inkL = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
 diffuseColor.rgb = mix(diffuseColor.rgb * 0.45, diffuseColor.rgb, smoothstep(0.3, 0.72, inkL));`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.4);\n outgoingLight += vec3(0.5, 0.82, 0.78) * rim * 0.22;\n#include <opaque_fragment>`);
    };
    return m;
  }
  if (n.includes('gold')) return new THREE.MeshPhysicalMaterial({ color: '#f2c77e', metalness: 1, roughness: 0.18, clearcoat: 0.4, clearcoatRoughness: 0.12, envMapIntensity: 2.2 });
  if (n.includes('clear')) return new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.6, depthWrite: false });
  if (n.includes('white')) return new THREE.MeshPhysicalMaterial({ color: '#f7f5f1', roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  return new THREE.MeshPhysicalMaterial({ color: src.color, roughness: 0.6 });
}

type Part = { pivot: THREE.Group; base: THREE.Vector3; o: THREE.Vector3; r: THREE.Euler };
type Shard = { origin: THREE.Vector3; dir: THREE.Vector3; dist: number; scale: THREE.Vector3; axis: THREE.Vector3; spin: number; phase: number };

function makeShards(n: number, spread: number, seed: number): Shard[] {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => {
    const a = rnd() * Math.PI * 2, r = 0.015 * Math.sqrt(rnd());
    const origin = new THREE.Vector3(Math.cos(a) * r, (rnd() - 0.5) * 0.1, Math.sin(a) * r);
    const dir = new THREE.Vector3(Math.cos(a) * (0.6 + rnd()), (rnd() - 0.45) * 1.6, Math.sin(a) * 0.6 + 0.15 + rnd() * 0.55).normalize();
    return {
      origin,
      dir,
      dist: (0.05 + Math.pow(rnd(), 1.6) * 0.42) * spread,
      scale: new THREE.Vector3(0.35 + rnd() * 0.6, 1 + rnd() * 1.8, 0.25 + rnd() * 0.5).multiplyScalar(0.0035 + rnd() * 0.0075),
      axis: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
      spin: (rnd() - 0.5) * 5,
      phase: rnd() * 10,
    };
  });
}

function Serum({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { scene } = useGLTF(MODEL);
  const { camera, gl } = useThree();
  const pose = useRef<THREE.Group>(null!);
  const shardRef = useRef<THREE.InstancedMesh>(null!);
  const emberRef = useRef<THREE.InstancedMesh>(null!);
  const live = useRef({ e: 0, hold: 0, rx: 0, ry: 0, spin: 0, size: stage.size, y: stage.y, dim: 0 });

  const { assembly, parts, disposables } = useMemo(() => {
    const assembly = new THREE.Group();
    const parts: Part[] = [];
    const disposables: { dispose: () => void }[] = [];
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      geo.computeBoundingBox();
      const c = geo.boundingBox!.getCenter(new THREE.Vector3());
      geo.translate(-c.x, -c.y, -c.z);
      const mat = makeMaterial(m.material as THREE.MeshStandardMaterial);
      const mesh = new THREE.Mesh(geo, mat);
      if (mat.transparent) mesh.renderOrder = 2;
      const pivot = new THREE.Group();
      const base = c.clone().add(new THREE.Vector3(0, -MODEL_H / 2, 0));
      pivot.position.copy(base);
      pivot.add(mesh);
      assembly.add(pivot);
      const key = (n?: string) => (n ?? '').replace(/_/g, ' ');
      const ex = EXPLODE[key(m.name)] ?? EXPLODE[key(m.parent?.name)] ?? { o: [0, 0, 0.05], r: [0, 0, 0] };
      parts.push({ pivot, base, o: new THREE.Vector3(...ex.o), r: new THREE.Euler(...ex.r) });
      disposables.push(geo, mat);
    });
    return { assembly, parts, disposables };
  }, [scene]);

  const shards = useMemo(() => makeShards(mobile ? 70 : 150, 1, 7), [mobile]);
  const embers = useMemo(() => makeShards(mobile ? 24 : 46, 1.35, 31), [mobile]);
  const shardGeo = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const emberGeo = useMemo(() => new THREE.BoxGeometry(0.035, 1, 0.035), []);
  const shardMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#f3dccb', metalness: 0.15, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.6, sheenColor: new THREE.Color('#ffd9c8'), envMapIntensity: 1.1, emissive: new THREE.Color('#5a3a2c'), emissiveIntensity: 0.12, flatShading: true }), []);
  const emberMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color('#c8954a'), transparent: true, depthWrite: false, toneMapped: false }), []);

  useEffect(() => {
    signals.modelReady = true;
    window.dispatchEvent(new Event('nb:model-ready'));
    return () => { disposables.forEach((d) => d.dispose()); [shardGeo, emberGeo, shardMat, emberMat].forEach((d) => d.dispose()); };
  }, [disposables, shardGeo, emberGeo, shardMat, emberMat]);

  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((state, dt) => {
    const L = live.current;
    const t = state.clock.elapsedTime;
    const idle = reduced ? 0 : 1;
    L.hold += ((pointer.hold ? 1 : 0) - L.hold) * damp(dt, pointer.hold ? 2.2 : 3.2);
    // one product only: the serum bursts with the hero scroll and reassembles in the vision section (both reversible)
    const target = Math.max(stage.explode, L.hold * 0.5, (1 - stage.intro) * 0.85) * (1 - stage.assemble);
    L.e += (target - L.e) * damp(dt, 7);
    L.size += (stage.size - L.size) * damp(dt, 6);
    L.y += (stage.y - L.y) * damp(dt, 6);
    L.dim += (Math.max(stage.dim * (1 - stage.assemble), stage.dim2) - L.dim) * damp(dt, 5);
    L.rx += (pointer.y * 0.12 * idle - L.rx) * damp(dt, 3);
    L.ry += (pointer.x * 0.3 * idle - L.ry) * damp(dt, 3);
    L.spin += dt * 0.35 * stage.assemble * idle;
    const e = ease(L.e);

    // camera dolly into the burst (TRIONN flies through its shattered mark)
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.z = BASE_CAM - 3.6 * e;
    gl.toneMappingExposure = 1.05 * (1 - 0.22 * L.dim); // light theme: only a gentle dip behind the copy

    const scale = (L.size * VIS_H) / MODEL_H;
    pose.current.scale.setScalar(scale);
    pose.current.position.set(stage.x * VIS_H * (state.size.width / state.size.height), -L.y * VIS_H + Math.sin(t * 0.7) * 0.03 * idle, 0);
    pose.current.rotation.set(0.07 + L.rx + Math.sin(t * 0.5) * 0.015 * idle, FACE_Y + L.ry + L.spin + Math.sin(t * 0.3) * 0.07 * idle, -0.03 + e * 0.25);

    for (const part of parts) {
      part.pivot.position.copy(part.base).addScaledVector(part.o, e);
      part.pivot.rotation.set(part.r.x * e, part.r.y * e, part.r.z * e);
    }

    const write = (mesh: THREE.InstancedMesh, list: Shard[], streak: boolean) => {
      const vis = THREE.MathUtils.smoothstep(e, 0.02, 0.3);
      list.forEach((s, i) => {
        const d = s.dist * e;
        p.copy(s.origin).addScaledVector(s.dir, d);
        p.y += Math.sin(t * 0.6 + s.phase) * 0.004 * e * idle;
        if (streak) q.setFromUnitVectors(up, s.dir);
        else q.setFromAxisAngle(s.axis, s.phase + (t * 0.4 * idle + e * 2) * s.spin);
        sc.copy(s.scale).multiplyScalar(vis * (streak ? 0.8 + e * 1.4 : 1));
        m4.compose(p, q, sc);
        mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = vis > 0.001;
    };
    write(shardRef.current, shards, false);
    write(emberRef.current, embers, true);
    emberMat.opacity = 0.25 + 0.5 * e;
  });

  return (
    <group ref={pose}>
      <primitive object={assembly} />
      <instancedMesh ref={shardRef} args={[shardGeo, shardMat, shards.length]} frustumCulled={false} />
      <instancedMesh ref={emberRef} args={[emberGeo, emberMat, embers.length]} frustumCulled={false} />
    </group>
  );
}

/* Thin light lines crossing the scene; they brighten where the pointer touches them ("touch the lines"). */
function Lines({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const { camera } = useThree();
  const lines = useMemo(() => {
    const spec: [number, number, number, number][] = [
      // x, y, z, angle
      [-1.5, -1.6, -2, 0.38], [2.4, 1.2, -4, 0.52], [-3.2, 1.9, -2, 0.3], [0.8, -2.6, -5, 0.6],
      [3.8, -0.4, -2.5, 0.42], [-0.4, 0.6, -3, -0.62], [1.6, 2.8, -6, 0.25], [-4.2, -0.8, -4, 0.7], [0.2, -0.2, -3.5, 0.47],
    ];
    return spec.map(([x, y, z, a]) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#8f7466'), transparent: true, opacity: 0.08, depthWrite: false, toneMapped: false });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.position.set(x, y, z);
      mesh.rotation.z = a;
      mesh.scale.set(34, 0.007 * (1 + Math.abs(z) * 0.25), 1);
      return { mesh, mat, y, z, glow: 0, a: new THREE.Vector3(), b: new THREE.Vector3() };
    });
  }, []);
  const gold = useMemo(() => new THREE.Color('#c8954a'), []);
  const cream = useMemo(() => new THREE.Color('#8f7466'), []);

  useEffect(() => () => lines.forEach((l) => { l.mat.dispose(); l.mesh.geometry.dispose(); }), [lines]);

  useFrame((_, dt) => {
    const px = pointer.x, py = -pointer.y;
    for (const l of lines) {
      l.mesh.position.y = l.y + stage.lines * (2 + (l.z + 6) * 0.9);
      // segment endpoints in NDC → distance from pointer
      const half = 17, c = Math.cos(l.mesh.rotation.z), s = Math.sin(l.mesh.rotation.z);
      l.a.set(l.mesh.position.x - c * half, l.mesh.position.y - s * half, l.mesh.position.z).project(camera);
      l.b.set(l.mesh.position.x + c * half, l.mesh.position.y + s * half, l.mesh.position.z).project(camera);
      const abx = l.b.x - l.a.x, aby = l.b.y - l.a.y;
      const k = THREE.MathUtils.clamp(((px - l.a.x) * abx + (py - l.a.y) * aby) / (abx * abx + aby * aby), 0, 1);
      const d = Math.hypot(l.a.x + abx * k - px, l.a.y + aby * k - py);
      const target = !reduced && pointer.active ? THREE.MathUtils.smoothstep(0.11 - d, 0, 0.11) : 0;
      l.glow += (target - l.glow) * damp(dt, target > l.glow ? 14 : 2.5);
      l.mat.opacity = 0.07 + l.glow * 0.75;
      l.mat.color.copy(cream).lerp(gold, l.glow);
    }
  });

  return (
    <group ref={group}>
      {lines.map((l, i) => (
        <primitive key={i} object={l.mesh} />
      ))}
    </group>
  );
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#4a3b33']} />{/* warm mid-tone so the gold and glass keep contrast in reflections */}
      <Lightformer form="rect" intensity={3.2} color="#fff4e4" position={[-3.2, 1.2, 2.4]} rotation-y={Math.PI / 2.6} scale={[1.2, 6, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#f0fff9" position={[3.4, 0.6, 1.6]} rotation-y={-Math.PI / 2.4} scale={[0.8, 6, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#ffd6a3" position={[0, 4, 1]} rotation-x={Math.PI / 2} scale={[6, 1.4, 1]} />
      <Lightformer form="ring" intensity={1.2} color="#ffb85c" position={[0, 0.5, -4]} scale={3} />
      <Lightformer form="rect" intensity={0.5} color="#bfe6e0" position={[0, -3, 2]} rotation-x={-Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#fff1dc" position={[0, 0.4, 6]} rotation-y={Math.PI} scale={[5, 3, 1]} />
      <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[-1.6, 0, 5]} rotation-y={Math.PI} scale={[0.35, 7, 1]} />
      <Lightformer form="rect" intensity={1.8} color="#ffd9a8" position={[1.9, 0, 5]} rotation-y={Math.PI} scale={[0.25, 7, 1]} />
    </Environment>
  );
}

export default function SerumScene({ reduced, mobile, active }: { reduced: boolean; mobile: boolean; active: boolean }) {
  return (
    <Canvas
      className="serum-canvas"
      frameloop={active ? (reduced ? 'demand' : 'always') : 'never'}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ fov: FOV, position: [0, 0, BASE_CAM], near: 0.05, far: 60 }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[-3, 4, 7]} intensity={1.9} color="#fff6ea" />
      <directionalLight position={[0.5, 0.5, 8]} intensity={0.6} color="#ffffff" />
      <directionalLight position={[5, -1, 3]} intensity={0.6} color="#d8f2ee" />
      <pointLight position={[0.4, -0.6, 1.2]} intensity={4} distance={6} color="#ffc98a" />
      <Suspense fallback={null}>
        <Studio />
        <Serum reduced={reduced} mobile={mobile} />
        <Lines reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL);
