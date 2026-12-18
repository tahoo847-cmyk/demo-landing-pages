"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { CameraRig } from "./scene/CameraRig";
import { Studio } from "./scene/Studio";
import { FinancialEngine } from "./engine/FinancialEngine";

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("NxtFi 3D scene failed:", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Static line drawing of the engine for browsers without WebGL. */
function Fallback() {
  return (
    <div role="status" aria-label="3D preview unavailable" className="absolute inset-x-6 bottom-[8svh] lg:inset-x-auto lg:right-[6vw] lg:bottom-auto lg:top-1/2 lg:w-[40vw] lg:-translate-y-1/2">
      <svg viewBox="0 0 400 220" className="w-full text-(--fg-soft)" fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M20 190h360" />
        <rect x="40" y="120" width="56" height="70" rx="6" />
        <path d="M96 140c40 0 50-50 80-50" />
        <circle cx="200" cy="90" r="76" />
        <circle cx="200" cy="90" r="58" />
        <circle cx="200" cy="90" r="40" />
        <circle cx="200" cy="90" r="9" stroke="#0e6b52" strokeWidth="2" />
        <path d="M224 90c30 0 40 50 80 50" />
        <rect x="304" y="130" width="60" height="60" rx="6" />
      </svg>
    </div>
  );
}

function Scene({ compact, onReady }: { compact: boolean; onReady: () => void }) {
  const rig = useRef<THREE.Group>(null);
  return (
    <>
      <Studio compact={compact} />
      <group ref={rig}>
        <FinancialEngine onReady={onReady} />
      </group>
      <CameraRig target={rig} />
    </>
  );
}

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export default function HeroCanvas({ onReady }: { onReady: () => void }) {
  const [compact] = useState(() => innerWidth < 1024);
  const [supported] = useState(hasWebGL);
  const [dpr, setDpr] = useState(() => Math.min(devicePixelRatio, compact ? 1.5 : 2));
  const [onScreen, setOnScreen] = useState(true);

  // Stops rendering once the hero has scrolled away, so it never competes with the next section's scene.
  useEffect(() => {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    seen.observe(hero);
    return () => seen.disconnect();
  }, []);

  if (!supported) return <Fallback />;

  return (
    <SceneBoundary fallback={<Fallback />}>
      <Canvas
        className="!absolute inset-0"
        dpr={dpr}
        frameloop={onScreen ? "always" : "never"}
        shadows="percentage"
        camera={{ fov: 28, near: 0.4, far: 60, position: [0, 2.7, 11.2] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1;
        }}
        aria-hidden
      >
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.5))} />
        <Suspense fallback={null}>
          <Scene compact={compact} onReady={onReady} />
        </Suspense>
      </Canvas>
    </SceneBoundary>
  );
}
