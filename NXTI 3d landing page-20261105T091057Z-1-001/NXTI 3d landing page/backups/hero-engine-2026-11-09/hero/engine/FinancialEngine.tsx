"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { stage } from "../choreography";
import { createMaterials, signalMaterial } from "./materials";
import { boltRing, CORE_Y, cradle, discProfile, inlay, machined, PATHS, ringProfile, slab } from "./geometry";

const TOP = 0.168;
const INPUT_X = -1.7;
const SETTLE_X = 1.72;
const FINS = 6;
const PLATES = 4;
const AXIS_X = new THREE.Euler(0, 0, -Math.PI / 2);
const ease = (t: number) => 1 - (1 - t) ** 3;

function useGeometry() {
  return useMemo(() => {
    const g1 = 0.012;
    const hexBolt = new THREE.CylinderGeometry(0.011, 0.011, 0.012, 6);
    const r1 = { rIn: 0.86, rOut: 1.0, h: 0.075 };
    const m1 = (r1.rIn + r1.rOut) / 2;
    return {
      plinth: slab(4.7, 1.5, 0.15, 0.12, 0.02),
      trim: slab(4.5, 1.3, 0.018, 0.1, 0.006),
      cradle: cradle(0.93, CORE_Y - TOP, 0.05),
      // Orchestration core: three nested stages of the same machined language.
      ring1: machined(ringProfile(r1.rIn, r1.rOut, r1.h, 0.014, g1), 160),
      ring1Inlay: [inlay(m1 - g1 * 0.7, m1 + g1 * 0.7, r1.h - g1 + 0.002), inlay(m1 - g1 * 0.7, m1 + g1 * 0.7, -r1.h + g1 - 0.002)],
      bolts: { geo: hexBolt, at: [...boltRing(24, 0.885, r1.h + 0.004), ...boltRing(24, 0.885, -r1.h - 0.004)] },
      pin: machined(discProfile(0.024, 0.05, 0.006), 24),
      ring2: machined(ringProfile(0.68, 0.8, 0.11, 0.016), 144),
      ring2Lip: machined(ringProfile(0.75, 0.79, 0.006, 0.002), 144),
      ring3: machined(ringProfile(0.5, 0.6, 0.06, 0.01, 0.008), 128),
      spoke: new THREE.BoxGeometry(0.34, 0.022, 0.036),
      hub: machined(ringProfile(0.07, 0.16, 0.1, 0.012, 0.01), 64),
      eye: machined(discProfile(0.07, 0.112, 0.008), 48),
      lens: machined(discProfile(0.47, 0.018, 0.006), 96),
      // Digital asset input: a turned intake with cooling fins and a faceted token.
      inBase: machined(discProfile(0.36, 0.05, 0.012), 96),
      inCore: machined(discProfile(0.2, 0.17, 0.01), 64),
      fin: machined(discProfile(0.3, 0.007, 0.003), 96),
      inCollar: machined(ringProfile(0.19, 0.27, 0.022, 0.006, 0.005), 96),
      token: new THREE.CylinderGeometry(0.19, 0.19, 0.3, 6),
      tokenCore: new THREE.CylinderGeometry(0.055, 0.055, 0.22, 6),
      // Local fiat settlement: stacked ledger plates on standoffs, with a receiving port.
      plate: slab(0.72, 0.52, 0.036, 0.05, 0.008),
      standoff: machined(discProfile(0.016, 0.16, 0.004), 24),
      edge: new THREE.BoxGeometry(0.62, 0.006, 0.006),
      post: machined(discProfile(0.03, 0.15, 0.006), 32),
      port: machined(ringProfile(0.05, 0.095, 0.03, 0.006, 0.006), 64),
      // Conduits: smoked glass sleeves around a lit channel.
      sleeveIn: new THREE.TubeGeometry(PATHS.inbound, 120, 0.044, 18),
      sleeveOut: new THREE.TubeGeometry(PATHS.outbound, 120, 0.044, 18),
      channelIn: new THREE.TubeGeometry(PATHS.inbound, 120, 0.012, 8),
      channelOut: new THREE.TubeGeometry(PATHS.outbound, 120, 0.012, 8),
      channelFloor: new THREE.TubeGeometry(PATHS.floor, 8, 0.005, 6),
      collar: machined(ringProfile(0.04, 0.068, 0.028, 0.006), 48),
    };
  }, []);
}

export function FinancialEngine({ onReady }: { onReady: () => void }) {
  const geo = useGeometry();
  const mat = useMemo(createMaterials, []);
  const sig = useMemo(() => ({ in: signalMaterial(2), out: signalMaterial(2), floor: signalMaterial(3) }), []);

  const root = useRef<THREE.Group>(null);
  const input = useRef<THREE.Group>(null);
  const settle = useRef<THREE.Group>(null);
  const ring1 = useRef<THREE.Group>(null);
  const ring2 = useRef<THREE.Group>(null);
  const rotor = useRef<THREE.Group>(null);
  const token = useRef<THREE.Group>(null);
  const fins = useRef<(THREE.Mesh | null)[]>([]);
  const plates = useRef<(THREE.Group | null)[]>([]);
  const bolts = useRef<THREE.InstancedMesh>(null);
  const collars = useRef<(THREE.Mesh | null)[]>([]);
  const clock = useRef(0);
  const tubes = useMemo(
    () =>
      [
        [geo.sleeveIn, 0],
        [geo.channelIn, 0],
        [geo.sleeveOut, 1],
        [geo.channelOut, 1],
      ] as [THREE.BufferGeometry, number][],
    [geo],
  );

  useLayoutEffect(() => {
    const mesh = bolts.current;
    if (!mesh) return;
    geo.bolts.at.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [geo]);

  useLayoutEffect(() => onReady(), [onReady]);

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => {
        if (g instanceof THREE.BufferGeometry) g.dispose();
      });
      geo.ring1Inlay.forEach((g) => g.dispose());
      geo.bolts.geo.dispose();
      Object.values(mat).forEach((m) => m.dispose());
      Object.values(sig).forEach((m) => m.dispose());
    },
    [geo, mat, sig],
  );

  useFrame((_, dt) => {
    const live = stage.motion;
    clock.current += Math.min(dt, 0.05) * live;
    const t = clock.current;
    const r = ease(stage.reveal);
    const e = stage.engage;
    const settleIn = 1 - r;
    // Intro order: the outer stages dock first, then the conduits draw from input to core to settlement.
    const dock = 1 - ease(THREE.MathUtils.clamp(stage.reveal / 0.6, 0, 1));
    const draw = THREE.MathUtils.clamp((stage.reveal - 0.45) / 0.5, 0, 1);

    if (root.current) root.current.position.y = -0.14 * settleIn;
    if (input.current) input.current.position.x = INPUT_X - 0.45 * dock;
    if (settle.current) settle.current.position.x = SETTLE_X + 0.45 * dock;
    const inbound = THREE.MathUtils.clamp(draw * 2, 0, 1);
    const outbound = THREE.MathUtils.clamp(draw * 2 - 1, 0, 1);
    tubes.forEach(([g, k]) => g.setDrawRange(0, Math.ceil((g.index!.count * (k ? outbound : inbound)) / 6) * 6));
    collars.current.forEach((c, i) => c?.scale.setScalar(Math.max(1e-3, i < 2 ? inbound : outbound)));
    if (ring1.current) {
      ring1.current.position.x = -0.2 * e;
      ring1.current.rotation.x = 0.9 * settleIn;
    }
    if (ring2.current) {
      ring2.current.rotation.y = 0.55 * settleIn + Math.sin(t * 0.32) * 0.07 * (1 - e * 0.6);
    }
    if (rotor.current) {
      rotor.current.position.x = 0.16 * e;
      rotor.current.rotation.x = -1.4 * settleIn + t * (0.14 + e * 0.22);
    }
    if (token.current) {
      token.current.rotation.y = t * 0.18;
      token.current.position.y = TOP + 0.66 + 0.05 * e + Math.sin(t * 0.9) * 0.008;
    }
    fins.current.forEach((f, i) => {
      if (f) f.position.y = TOP + 0.13 + i * (0.05 + 0.014 * e);
    });
    plates.current.forEach((p, i) => {
      if (p) p.rotation.y = (i - 1.5) * 0.06 * e;
    });

    const breathe = live ? Math.sin(t * 1.1) * 0.08 : 0;
    const glow = r * (0.55 + 0.6 * stage.signal + breathe);
    mat.emerald.emissiveIntensity = glow;
    sig.in.uniforms.uTime.value = t * 0.42;
    sig.out.uniforms.uTime.value = t * 0.42 - 0.5;
    sig.floor.uniforms.uTime.value = t * 0.22;
    sig.in.uniforms.uIntensity.value = glow;
    sig.out.uniforms.uIntensity.value = glow;
    sig.floor.uniforms.uIntensity.value = glow * 0.8;
  });

  const shadow = { castShadow: true, receiveShadow: true };

  return (
    <group ref={root}>
      {/* Plinth */}
      <mesh geometry={geo.plinth} material={mat.graphiteMatte} {...shadow} />
      <mesh geometry={geo.trim} material={mat.stone} position-y={0.15} receiveShadow />
      <mesh geometry={geo.channelFloor} material={sig.floor} />

      {/* 01 — Digital asset input */}
      <group ref={input} position-x={INPUT_X}>
        <mesh geometry={geo.inBase} material={mat.graphite} position-y={TOP + 0.05} {...shadow} />
        <mesh geometry={geo.inCore} material={mat.graphite} position-y={TOP + 0.27} {...shadow} />
        {Array.from({ length: FINS }, (_, i) => (
          <mesh
            key={i}
            ref={(m) => {
              fins.current[i] = m;
            }}
            geometry={geo.fin}
            material={mat.aluminium}
            position-y={TOP + 0.13 + i * 0.05}
            {...shadow}
          />
        ))}
        <mesh geometry={geo.inCollar} material={mat.aluminium} position-y={TOP + 0.46} {...shadow} />
        <group ref={token} position-y={TOP + 0.66}>
          <mesh geometry={geo.tokenCore} material={mat.emerald} />
          <mesh geometry={geo.token} material={mat.glass} renderOrder={2} />
        </group>
      </group>

      {/* Conduits */}
      <mesh geometry={geo.channelIn} material={sig.in} />
      <mesh geometry={geo.channelOut} material={sig.out} />
      <mesh geometry={geo.sleeveIn} material={mat.glass} renderOrder={2} />
      <mesh geometry={geo.sleeveOut} material={mat.glass} renderOrder={2} />
      {[PATHS.inbound.points[0], PATHS.inbound.points.at(-1)!, PATHS.outbound.points[0], PATHS.outbound.points.at(-1)!].map((p, i) => (
        <mesh
          key={i}
          ref={(m) => {
            collars.current[i] = m;
          }}
          geometry={geo.collar}
          material={mat.aluminium}
          position={p}
          rotation={AXIS_X}
          castShadow
        />
      ))}

      {/* 02 — Orchestration core */}
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} geometry={geo.cradle} material={mat.graphite} position={[x, TOP, 0]} rotation-y={Math.PI / 2} {...shadow} />
      ))}
      <group position-y={CORE_Y}>
        <group ref={ring1}>
          <group rotation={AXIS_X}>
            <mesh geometry={geo.ring1} material={mat.aluminium} {...shadow} />
            {geo.ring1Inlay.map((g, i) => (
              <mesh key={i} geometry={g} material={mat.emerald} rotation-x={i ? Math.PI : 0} />
            ))}
            <instancedMesh ref={bolts} args={[geo.bolts.geo, mat.graphite, geo.bolts.at.length]} castShadow />
            {[-1, 1].map((s) => (
              <mesh key={s} geometry={geo.pin} material={mat.aluminiumFilm} position-z={s * 0.83} rotation-x={Math.PI / 2} />
            ))}
          </group>
          <group ref={ring2}>
            <group rotation={AXIS_X}>
              <mesh geometry={geo.ring2} material={mat.graphite} {...shadow} />
              <mesh geometry={geo.ring2Lip} material={mat.aluminium} position-y={0.114} />
              <mesh geometry={geo.ring2Lip} material={mat.aluminium} position-y={-0.114} />
            </group>
          </group>
        </group>
        <group ref={rotor}>
          <group rotation={AXIS_X}>
            <mesh geometry={geo.ring3} material={mat.aluminiumFilm} {...shadow} />
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * Math.PI * 2;
              return (
                <group key={i} rotation-y={a}>
                  <mesh geometry={geo.spoke} material={mat.graphite} position={[0.33, 0.034, 0]} castShadow />
                  <mesh geometry={geo.spoke} material={mat.graphite} position={[0.33, -0.034, 0]} castShadow />
                </group>
              );
            })}
            <mesh geometry={geo.hub} material={mat.aluminium} castShadow />
            <mesh geometry={geo.eye} material={mat.emerald} />
            <mesh geometry={geo.lens} material={mat.glass} renderOrder={3} />
          </group>
        </group>
      </group>

      {/* 03 — Local fiat settlement */}
      <group ref={settle} position-x={SETTLE_X}>
        {Array.from({ length: PLATES }, (_, i) => (
          <group
            key={i}
            ref={(g) => {
              plates.current[i] = g;
            }}
            position-y={TOP + i * 0.075}
          >
            <mesh
              geometry={geo.plate}
              material={i === PLATES - 1 ? mat.glass : i % 2 ? mat.aluminium : mat.graphite}
              renderOrder={i === PLATES - 1 ? 2 : 0}
              {...shadow}
            />
            {i === PLATES - 1 && <mesh geometry={geo.edge} material={mat.emerald} position={[0, 0.038, 0.255]} />}
          </group>
        ))}
        {[-0.29, 0.29].flatMap((x) =>
          [-0.19, 0.19].map((z) => (
            <mesh key={`${x}${z}`} geometry={geo.standoff} material={mat.aluminium} position={[x, TOP + 0.13, z]} castShadow />
          )),
        )}
        <mesh geometry={geo.post} material={mat.graphite} position={[-0.27, 0.58, 0]} castShadow />
        <mesh geometry={geo.port} material={mat.aluminium} position={[-0.27, 0.72, 0]} rotation={AXIS_X} castShadow />
      </group>
    </group>
  );
}
