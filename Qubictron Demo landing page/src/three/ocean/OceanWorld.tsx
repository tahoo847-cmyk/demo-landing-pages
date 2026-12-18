import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { director } from '../cameraDirector';
import { resolveAsset } from '../resolveAsset';
import { SHIP_MODEL_CANDIDATES } from '../../config/shipAsset';
import { BASE_FOG, HAZE_COLOR, HAZE_FOG } from './environment';
import { Sky } from './Sky';
import { Ocean } from './Ocean';
import { Ship } from './Ship';

class ShipBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('[Qubictron] Ship model failed to load:', error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const HORIZON = new THREE.Color(0.15, 0.19, 0.255);

/**
 * The ocean world: sky dome, procedural ocean and the cargo ship. Mounted from
 * the start (hidden) so its shaders are compiled before the hand-off, and only
 * made visible once the cloud haze fully covers the switch.
 */
export function OceanWorld() {
  const group = useRef<THREE.Group>(null);
  const { gl, scene, camera } = useThree();
  const [shipUrl, setShipUrl] = useState<string | null>(null);

  // Resolve the ship after the hero has had a moment to load the Earth.
  useEffect(() => {
    let cancelled = false;
    const id = window.setTimeout(() => {
      resolveAsset(SHIP_MODEL_CANDIDATES).then((url) => {
        if (cancelled) return;
        if (url) setShipUrl(url);
        else console.warn('[Qubictron] Ship model not found in public/assets/ship/.');
      });
    }, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, []);

  // Fog is always present (density 0 in space) so materials never recompile at the switch.
  useEffect(() => {
    const fog = new THREE.FogExp2(HORIZON.getHex(), 0);
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  // Pre-compile everything in the ocean world while it is still hidden.
  useEffect(() => {
    const g = group.current;
    if (!g) return;
    const id = window.setTimeout(() => {
      const was = g.visible;
      g.visible = true;
      gl.compile(scene, camera);
      g.visible = was;
    }, 0);
    return () => window.clearTimeout(id);
  }, [gl, scene, camera, shipUrl]);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const ocean = director.world === 'ocean';
    g.visible = ocean;
    const fog = scene.fog as THREE.FogExp2 | null;
    if (fog) {
      if (ocean) {
        const h = director.haze;
        fog.density = BASE_FOG + HAZE_FOG * h * h;
        fog.color.copy(HORIZON).lerp(HAZE_COLOR, h);
      } else {
        fog.density = 0;
      }
    }
  });

  return (
    <group ref={group} visible={false}>
      <Sky />
      <Ocean />
      {shipUrl && (
        <ShipBoundary>
          <Suspense fallback={null}>
            <Ship url={shipUrl} />
          </Suspense>
        </ShipBoundary>
      )}
    </group>
  );
}
