import { Component, Suspense, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { AdaptiveDpr } from './AdaptiveDpr';
import { Lighting } from './Lighting';
import { Nebula } from './Nebula';
import { Starfield } from './Starfield';
import { SpaceDust } from './SpaceDust';
import { Earth } from './Earth';
import { director } from './cameraDirector';
import { OceanWorld } from './ocean/OceanWorld';

export type EarthStatus = { state: 'checking' } | { state: 'found'; url: string } | { state: 'missing' } | { state: 'error'; message: string };

type Props = {
  earth: EarthStatus;
  reducedMotion: boolean;
  lowPower: boolean;
  active: boolean;
  onEarthError: (message: string) => void;
};

/** Starts the galaxy intro when no Earth model is available, so the page never sits black. */
function IntroWithoutEarth({ reducedMotion }: { reducedMotion: boolean }) {
  useFrame((state) => director.startIntro(state.clock.elapsedTime, reducedMotion));
  return null;
}

class EarthBoundary extends Component<{ onError: (m: string) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error instanceof Error ? error.message : String(error));
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Space layers (galaxy + Earth); hidden once the journey switches to the ocean. */
function SpaceWorld({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (group.current) group.current.visible = director.world === 'space';
  });
  return <group ref={group}>{children}</group>;
}

export function Scene({ earth, reducedMotion, lowPower, active, onEarthError }: Props) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lowPower ? 1 : [1, 1.5]}
      camera={{ fov: 34, near: 0.01, far: 2000, position: [0, 0, 8] }}
      gl={{
        antialias: !lowPower,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1,
      }}
      onCreated={(state) => {
        state.gl.setClearColor('#010208', 1);
        if (import.meta.env.DEV) (window as unknown as { __r3f: unknown }).__r3f = state;
      }}
    >
      <AdaptiveDpr />
      <CameraRig reducedMotion={reducedMotion} />
      <Lighting />
      <SpaceWorld>
        <Nebula lowPower={lowPower} />
        <Starfield count={lowPower ? 9000 : 18000} reducedMotion={reducedMotion} />
        <SpaceDust count={lowPower ? 90 : 180} reducedMotion={reducedMotion} />

        {earth.state === 'found' && (
          <EarthBoundary onError={onEarthError}>
            <Suspense fallback={null}>
              <Earth url={earth.url} reducedMotion={reducedMotion} lowPower={lowPower} />
            </Suspense>
          </EarthBoundary>
        )}
      </SpaceWorld>
      {(earth.state === 'missing' || earth.state === 'error') && <IntroWithoutEarth reducedMotion={reducedMotion} />}

      {/* Stage 02: hidden until the cloud haze covers the hand-off. */}
      <OceanWorld />

      {/* No post-processing pass: on integrated GPUs it cost more than the whole
          scene (~18 ms at 1080p). Tone mapping happens per-material (ACES),
          anti-aliasing via native MSAA, and the vignette is a CSS overlay. */}
    </Canvas>
  );
}
