import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { director, INTRO } from './cameraDirector';
import { getSunDirection } from './sun';
import { OCEAN_SUN_DIR } from './ocean/environment';

/**
 * One light rig for both worlds (the light count never changes, so switching
 * worlds never triggers shader recompiles).
 *  - space: a single hard sun + a whisper of cool "earthshine" ambient
 *  - ocean: low warm sun + sky fill (hemisphere) for the ship
 */
export function Lighting() {
  const sun = useRef<THREE.DirectionalLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const sky = useRef<THREE.HemisphereLight>(null);
  const dir = useRef(new THREE.Vector3());

  useFrame(({ camera }) => {
    const s = sun.current;
    if (!s || !ambient.current || !sky.current) return;
    if (director.world === 'ocean') {
      const clear = 1 - director.haze * 0.6;
      s.position.copy(OCEAN_SUN_DIR).multiplyScalar(1000).add(camera.position);
      s.target.position.copy(camera.position);
      s.target.updateMatrixWorld();
      s.color.set('#ffe2bf');
      s.intensity = 3.1 * clear;
      ambient.current.intensity = 0.12;
      sky.current.intensity = 0.9;
      return;
    }
    getSunDirection(dir.current);
    s.position.copy(dir.current).multiplyScalar(20);
    s.target.position.set(0, 0, 0);
    s.target.updateMatrixWorld();
    s.color.set('#fff6ec');
    s.intensity = 3.4 * director.fade(INTRO.sun);
    ambient.current.intensity = 0.05 * director.fade(INTRO.nebula);
    sky.current.intensity = 0;
  });

  return (
    <>
      <directionalLight ref={sun} color="#fff6ec" intensity={0} />
      <ambientLight ref={ambient} color="#6f86c9" intensity={0} />
      <hemisphereLight ref={sky} args={['#8fb2dc', '#0b1a2a', 0]} />
    </>
  );
}
