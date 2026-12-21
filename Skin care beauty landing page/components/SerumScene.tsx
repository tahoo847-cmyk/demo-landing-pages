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

/* Close-up camera tour (replaces the exploded view). stage.tour 0 → 1 is scrubbed while the hero is pinned: the camera
   moves in to the gold pump, then reads down the printed label, then pulls back to the full bottle. Stops are in bottle
   heights (H) from the bottle's centre: look = point the camera aims at, cam = camera position. Two stops per shot
   (arrive + hold) so the scroll rests on each detail long enough to read it. */
type Stop = { t: number; full?: true; look?: [number, number]; cam?: [number, number, number] };
const TOUR: Stop[] = [
  { t: 0, full: true },
  { t: 0.2, look: [0, 0.26], cam: [0.32, 0.38, 1.2] }, // gold airless pump + faceted collar
  { t: 0.3, look: [0, 0.24], cam: [0.2, 0.33, 1.12] },
  { t: 0.47, look: [0, -0.1], cam: [-0.14, -0.06, 1.08] }, // logo, "Organic Sacred Frankincense"
  { t: 0.58, look: [0, -0.13], cam: [-0.05, -0.11, 1.04] },
  { t: 0.74, look: [0, -0.35], cam: [0.12, -0.38, 1.02] }, // "Serum · Hydrate & Rejuvenate · VEGAN 30 ml"
  { t: 0.84, look: [0, -0.37], cam: [0.04, -0.4, 0.98] },
  { t: 1, full: true },
];
const smooth = (x: number) => x * x * (3 - 2 * x);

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

function Serum({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { scene } = useGLTF(MODEL);
  const { camera, gl } = useThree();
  const pose = useRef<THREE.Group>(null!);
  const live = useRef({ rx: 0, ry: 0, spin: 0, size: stage.size, y: stage.y, dim: 0, tour: 0 });

  const { assembly, disposables } = useMemo(() => {
    const assembly = new THREE.Group();
    const disposables: { dispose: () => void }[] = [];
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      geo.translate(0, -MODEL_H / 2, 0); // centre the bottle on its own height
      const mat = makeMaterial(m.material as THREE.MeshStandardMaterial);
      const mesh = new THREE.Mesh(geo, mat);
      if (mat.transparent) mesh.renderOrder = 2;
      assembly.add(mesh);
      disposables.push(geo, mat);
    });
    return { assembly, disposables };
  }, [scene]);

  useEffect(() => {
    signals.modelReady = true;
    window.dispatchEvent(new Event('nb:model-ready'));
    return () => disposables.forEach((d) => d.dispose());
  }, [disposables]);

  const camT = useMemo(() => new THREE.Vector3(), []);
  const lookT = useMemo(() => new THREE.Vector3(), []);
  const lookCur = useMemo(() => new THREE.Vector3(), []);
  const va = useMemo(() => new THREE.Vector3(), []);
  const vb = useMemo(() => new THREE.Vector3(), []);
  const wa = useMemo(() => new THREE.Vector3(), []);
  const wb = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const L = live.current;
    const t = state.clock.elapsedTime;
    const idle = reduced ? 0 : 1;
    L.size += (stage.size - L.size) * damp(dt, 6);
    L.y += (stage.y - L.y) * damp(dt, 6);
    L.dim += (Math.max(stage.dim * (1 - stage.assemble), stage.dim2) - L.dim) * damp(dt, 5);
    L.tour += (stage.tour - L.tour) * damp(dt, 7);
    const tour = THREE.MathUtils.clamp(L.tour, 0, 1);
    // 0 at the full shot, 1 during the close-ups: calms pointer tilt and idle sway so the label holds still to be read
    const near = THREE.MathUtils.smoothstep(tour, 0, 0.16) * (1 - THREE.MathUtils.smoothstep(tour, 0.88, 1));
    const calm = 1 - near * 0.85;
    L.rx += (pointer.y * 0.12 * idle * calm - L.rx) * damp(dt, 3);
    L.ry += (pointer.x * 0.3 * idle * calm - L.ry) * damp(dt, 3);
    L.spin += dt * 0.35 * stage.assemble * idle;
    const intro = ease(stage.intro);

    const visW = VIS_H * (state.size.width / state.size.height);
    const H = L.size * VIS_H;
    const bx = stage.x * visW, by = -L.y * VIS_H;
    pose.current.scale.setScalar((H / MODEL_H) * (0.86 + 0.14 * intro));
    pose.current.position.set(bx, by + Math.sin(t * 0.7) * 0.03 * idle * calm - (1 - intro) * 0.4, 0);
    pose.current.rotation.set(
      0.07 + L.rx + Math.sin(t * 0.5) * 0.015 * idle * calm,
      FACE_Y + L.ry + L.spin + Math.sin(t * 0.3) * 0.07 * idle * calm + near * 0.1 * Math.sin(tour * Math.PI * 2) + (1 - intro) * 1.4,
      -0.03 * calm,
    );

    // camera: interpolate the tour stops (eased per segment), in world space
    const k = mobile ? 1.75 : 1; // narrow screens stand further back so the label's width still fits
    const place = (st: Stop, cam: THREE.Vector3, look: THREE.Vector3) => {
      if (st.full) { cam.set(0, 0, BASE_CAM); look.set(0, 0, 0); return; }
      const lift = mobile ? -0.09 * H : 0; // phones: frame the label higher, clear of the caption card below
      look.set(bx + st.look![0] * H, by + st.look![1] * H + lift, 0);
      cam.set(bx + st.cam![0] * H * k, by + st.cam![1] * H + lift, st.cam![2] * H * k);
    };
    let i = 0;
    while (i < TOUR.length - 2 && tour > TOUR[i + 1].t) i++;
    const A = TOUR[i], B = TOUR[i + 1];
    const f = smooth(THREE.MathUtils.clamp((tour - A.t) / (B.t - A.t), 0, 1));
    place(A, va, wa);
    place(B, vb, wb);
    camT.lerpVectors(va, vb, f);
    lookT.lerpVectors(wa, wb, f);
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.lerp(camT, damp(dt, 9));
    lookCur.lerp(lookT, damp(dt, 9));
    cam.lookAt(lookCur);
    gl.toneMappingExposure = 1.05 * (1 - 0.22 * L.dim) * (1 + near * 0.06);
  });

  return (
    <group ref={pose}>
      <primitive object={assembly} />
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
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL);
