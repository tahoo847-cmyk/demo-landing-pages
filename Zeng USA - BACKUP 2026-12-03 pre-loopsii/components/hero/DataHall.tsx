"use client";

/**
 * Conceptual AI data hall, generated procedurally (no photography).
 * Rows of GPU racks along a cold aisle, overhead cable trays, ceiling light
 * lines and a bright terminus. Camera is driven by scroll + pointer through a
 * shared mutable state object, so React never re-renders during motion.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export type HallState = {
  progress: number; // 0..1 scroll through hero
  intro: number; // 0..1 entrance
  mx: number; // -1..1 pointer
  my: number;
  active: boolean;
};

const INK = new THREE.Color("#06070a");
const RACK_W = 0.6; // along z
const RACK_H = 2.3;
const RACK_D = 1.1; // along x
const PITCH = 0.615;
const Z_START = 6;
const Z_END = -62;

// x = row centre, face = direction the rack front faces (+1 → +x)
const ROWS = [
  { x: -1.4, face: 1, leds: 14 },
  { x: 1.4, face: -1, leds: 14 },
  { x: -3.3, face: -1, leds: 0 },
  { x: 3.3, face: 1, leds: 0 },
  { x: -5.75, face: 1, leds: 8 },
  { x: 5.75, face: -1, leds: 8 },
];

function rackPositions() {
  const zs: number[] = [];
  let z = Z_START;
  let n = 0;
  while (z > Z_END) {
    zs.push(z);
    n++;
    z -= n % 16 === 0 ? PITCH + 1.4 : PITCH; // cross-aisle every 16 racks
  }
  return zs;
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function Racks() {
  const rackRef = useRef<THREE.InstancedMesh>(null);
  const doorRef = useRef<THREE.InstancedMesh>(null);
  const ledRef = useRef<THREE.InstancedMesh>(null);
  const zs = useMemo(rackPositions, []);

  const { rackCount, ledData } = useMemo(() => {
    const rand = seeded(7);
    const leds: { pos: THREE.Vector3; base: THREE.Color; level: number }[] = [];
    ROWS.forEach((row) => {
      zs.forEach((z) => {
        for (let i = 0; i < row.leds; i++) {
          if (rand() < 0.12) continue; // empty U slot
          const y = 0.22 + (i / row.leds) * (RACK_H - 0.4);
          const x = row.x + row.face * (RACK_D / 2 + 0.012);
          const zz = z + (rand() - 0.5) * 0.28;
          const r = rand();
          const base =
            r < 0.05
              ? new THREE.Color("#ff5a1f")
              : r < 0.2
              ? new THREE.Color("#7fe3c4")
              : new THREE.Color("#b9c8ff");
          leds.push({ pos: new THREE.Vector3(x, y, zz), base, level: 0.35 + rand() * 0.65 });
        }
      });
    });
    return { rackCount: ROWS.length * zs.length, ledData: leds };
  }, [zs]);

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    let i = 0;
    ROWS.forEach((row) => {
      zs.forEach((z) => {
        m.compose(new THREE.Vector3(row.x, RACK_H / 2, z), q, s);
        rackRef.current!.setMatrixAt(i, m);
        // perforated front door, a hair proud of the cabinet
        m.compose(
          new THREE.Vector3(row.x + row.face * (RACK_D / 2 + 0.004), RACK_H / 2, z),
          q,
          s
        );
        doorRef.current!.setMatrixAt(i, m);
        i++;
      });
    });
    rackRef.current!.instanceMatrix.needsUpdate = true;
    doorRef.current!.instanceMatrix.needsUpdate = true;

    const c = new THREE.Color();
    ledData.forEach((l, j) => {
      m.compose(l.pos, q, s);
      ledRef.current!.setMatrixAt(j, m);
      c.copy(l.base).multiplyScalar(l.level);
      ledRef.current!.setColorAt(j, c);
    });
    ledRef.current!.instanceMatrix.needsUpdate = true;
    if (ledRef.current!.instanceColor) ledRef.current!.instanceColor.needsUpdate = true;
  }, [zs, ledData]);

  // Activity shimmer: re-level a handful of LEDs each frame.
  const tmp = useMemo(() => new THREE.Color(), []);
  const rand = useMemo(() => seeded(42), []);
  useFrame(() => {
    const mesh = ledRef.current;
    if (!mesh) return;
    for (let k = 0; k < 60; k++) {
      const j = Math.floor(rand() * ledData.length);
      const l = ledData[j];
      tmp.copy(l.base).multiplyScalar(rand() < 0.18 ? 0.08 : 0.4 + rand() * 0.6);
      mesh.setColorAt(j, tmp);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={rackRef} args={[undefined, undefined, rackCount]} frustumCulled={false}>
        <boxGeometry args={[RACK_D, RACK_H, RACK_W - 0.012]} />
        <meshStandardMaterial color="#1a1e26" metalness={0.7} roughness={0.38} />
      </instancedMesh>
      <instancedMesh ref={doorRef} args={[undefined, undefined, rackCount]} frustumCulled={false}>
        <boxGeometry args={[0.006, RACK_H - 0.08, RACK_W - 0.06]} />
        <meshStandardMaterial color="#23272f" metalness={0.55} roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={ledRef} args={[undefined, undefined, ledData.length]} frustumCulled={false}>
        <boxGeometry args={[0.012, 0.014, 0.16]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Floor() {
  const lines = useMemo(() => {
    const pts: number[] = [];
    const tile = 0.6;
    for (let x = -9; x <= 9.001; x += tile) pts.push(x, 0.002, Z_START + 6, x, 0.002, Z_END - 4);
    for (let z = Z_START + 6; z >= Z_END - 4; z -= tile) pts.push(-9, 0.002, z, 9, 0.002, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, (Z_START + Z_END) / 2]}>
        <planeGeometry args={[20, 90]} />
        <meshStandardMaterial color="#0a0c10" metalness={0.85} roughness={0.32} />
      </mesh>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#2a2f39" transparent opacity={0.55} />
      </lineSegments>
      {/* Signal guide lines along the cold aisle */}
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 0.004, (Z_START + Z_END) / 2]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.018, 90]} />
          <meshBasicMaterial color="#ff5a1f" toneMapped={false} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  );
}

function Overhead() {
  // Overhead runs start just ahead of the camera so nothing slices past the lens.
  const zFront = Z_START + 0.5;
  const zBack = Z_END - 6;
  const zMid = (zFront + zBack) / 2;
  const len = zFront - zBack;
  return (
    <group>
      {/* Ceiling */}
      <mesh position={[0, 3.9, zMid]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[20, 90]} />
        <meshStandardMaterial color="#07080b" roughness={1} />
      </mesh>
      {/* Cable trays over each row */}
      {ROWS.map((r) => (
        <group key={r.x}>
          <mesh position={[r.x, 2.78, zMid]}>
            <boxGeometry args={[0.5, 0.06, len]} />
            <meshStandardMaterial color="#1b1f27" metalness={0.8} roughness={0.4} />
          </mesh>
          <mesh position={[r.x - 0.24, 2.86, zMid]}>
            <boxGeometry args={[0.015, 0.14, len]} />
            <meshStandardMaterial color="#262b35" metalness={0.8} roughness={0.4} />
          </mesh>
          <mesh position={[r.x + 0.24, 2.86, zMid]}>
            <boxGeometry args={[0.015, 0.14, len]} />
            <meshStandardMaterial color="#262b35" metalness={0.8} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Busway / pipe runs */}
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 3.32, zMid]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.05, 0.05, len, 10]} />
          <meshStandardMaterial color="#20252e" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {/* Light lines over aisles */}
      {[0, -4.55, 4.55].map((x) => (
        <mesh key={x} position={[x, 3.86, zMid]} rotation-x={Math.PI / 2}>
          <planeGeometry args={[x === 0 ? 0.06 : 0.04, len]} />
          <meshBasicMaterial color={x === 0 ? "#c9d3ee" : "#7d869c"} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Terminus() {
  // Soft additive glow at the end of the aisle, ignores fog.
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,240,228,1)");
    grd.addColorStop(0.18, "rgba(255,170,120,0.55)");
    grd.addColorStop(0.5, "rgba(255,90,31,0.12)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  return (
    <group position={[0, 1.6, Z_END + 2]}>
      <mesh scale={[16, 10, 1]}>
        <planeGeometry />
        <meshBasicMaterial
          map={tex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.3, -0.5]} scale={[3.2, 7, 1]}>
        <planeGeometry />
        <meshBasicMaterial
          map={tex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function Rig({ state }: { state: React.RefObject<HallState> }) {
  const { camera, size } = useThree();
  // Lens shift: on wide screens the vanishing point sits right of centre,
  // leaving the left half calm for typography without skewing verticals.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (size.width >= 1024) {
      cam.setViewOffset(size.width, size.height, -size.width * 0.13, 0, size.width, size.height);
    } else {
      cam.clearViewOffset();
    }
    cam.updateProjectionMatrix();
  }, [camera, size]);
  const cur = useRef({ x: 0, y: 2.6, z: 16, lx: 0, ly: 1.4 });
  const look = useMemo(() => new THREE.Vector3(), []);
  const first = useRef(true);

  useFrame((_, dt) => {
    const s = state.current;
    if (!s) return;
    const d = Math.min(dt, 1 / 30);
    const intro = s.intro;
    const p = s.progress;
    const ease = p * p * (3 - 2 * p);

    const tz = THREE.MathUtils.lerp(8.5, -9, ease) + (1 - intro) * 9;
    const ty = 1.5 + (1 - intro) * 1.4 + ease * 0.25 - s.my * 0.12;
    const tx = s.mx * 0.32;
    // Snap on the first frame (also covers reduced-motion, which renders on demand).
    const k = first.current ? 1 : 1 - Math.exp(-d * 4);
    first.current = false;
    const c = cur.current;
    c.x += (tx - c.x) * k;
    c.y += (ty - c.y) * k;
    c.z += (tz - c.z) * k;
    c.lx += (-s.mx * 0.9 - c.lx) * k;
    c.ly += (1.35 - s.my * 0.35 - c.ly) * k;

    camera.position.set(c.x, c.y, c.z);
    look.set(c.lx, c.ly, c.z - 12);
    camera.lookAt(look);
    camera.rotateZ(s.mx * -0.012);
  });

  return null;
}

function Lights() {
  const zs = [4, -6, -16, -26, -36, -46];
  return (
    <>
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#9fb0d8", "#0a0b0f", 0.5]} />
      {zs.map((z) => (
        <pointLight key={z} position={[0, 3.4, z]} intensity={14} distance={12} decay={1.5} color="#dbe3ff" />
      ))}
      <pointLight position={[0, 1.4, Z_END + 4]} intensity={30} distance={26} decay={1.4} color="#ff8a55" />
    </>
  );
}

function Scene({ state }: { state: React.RefObject<HallState> }) {
  const { scene } = useThree();
  useEffect(() => {
    scene.background = INK;
    scene.fog = new THREE.Fog(INK, 5, 46);
  }, [scene]);

  return (
    <>
      <Lights />
      <Racks />
      <Floor />
      <Overhead />
      <Terminus />
      <Rig state={state} />
    </>
  );
}

export default function DataHall({
  state,
  running,
}: {
  state: React.RefObject<HallState>;
  running: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={running ? "always" : "demand"}
      camera={{ fov: 44, near: 0.1, far: 120, position: [0, 2.6, 16] }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden
    >
      <Scene state={state} />
    </Canvas>
  );
}
