import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { SHIP } from '../../config/shipAsset';
import { waveHeight } from './waves';
import { director } from '../cameraDirector';
import { ContainerStory } from './ContainerStory';

/**
 * The Sketchfab "Container Ship" (RM02, CC BY 4.0) with its own geometry,
 * materials and textures. It is only scaled to real-world size (uniformly),
 * turned bow-to-+X and seated at its draft. Motion comes from sampling the
 * same Gerstner swell the ocean renders:
 *  - heave: mean height under the hull
 *  - pitch: bow vs stern height
 *  - roll:  port vs starboard height
 * all low-passed, because a 260 m hull averages out short waves.
 */
export function Ship({ url }: { url: string }) {
  const gltf = useLoader(GLTFLoader, url, (loader) => {
    (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder);
  });
  const { gl } = useThree();
  const motion = useRef<THREE.Group>(null);
  const state = useRef({ heave: 0, pitch: 0, roll: 0 });

  const model = useMemo(() => {
    const root = gltf.scene;
    root.rotation.y = SHIP.yawOffset;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const scale = SHIP.length / Math.max(size.x, size.z);
    const center = box.getCenter(new THREE.Vector3());
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'] as const) {
          const tex = (m as unknown as Record<string, THREE.Texture | null>)[key];
          if (tex) tex.anisotropy = maxAniso;
        }
      }
    });
    let containers: THREE.Mesh | null = null;
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !Array.isArray(m.material) && m.material.name === 'Containers') containers = m;
    });
    return {
      root,
      containers: containers as THREE.Mesh | null,
      scale,
      // centre on X/Z, hull bottom at -draft
      offset: new THREE.Vector3(root.position.x - center.x, root.position.y - box.min.y, root.position.z - center.z),
    };
  }, [gltf, gl]);

  // Upload textures / compile programs now, not on the first visible frame.
  useEffect(() => {
    model.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats)
        for (const v of Object.values(m)) if ((v as THREE.Texture)?.isTexture) gl.initTexture(v as THREE.Texture);
    });
  }, [model, gl]);

  useFrame((_, delta) => {
    const g = motion.current;
    if (!g) return;
    const t = director.oceanTime;
    const L = SHIP.length * 0.42;
    const B = SHIP.beam * 0.45;
    // average several points so the hull filters out the short chop
    const bow = (waveHeight(L, 0, t) + waveHeight(L * 0.8, B, t) + waveHeight(L * 0.8, -B, t)) / 3;
    const stern = (waveHeight(-L, 0, t) + waveHeight(-L * 0.8, B, t) + waveHeight(-L * 0.8, -B, t)) / 3;
    const port = (waveHeight(0, B, t) + waveHeight(L * 0.5, B, t) + waveHeight(-L * 0.5, B, t)) / 3;
    const stbd = (waveHeight(0, -B, t) + waveHeight(L * 0.5, -B, t) + waveHeight(-L * 0.5, -B, t)) / 3;
    const heave = (bow + stern + port + stbd) / 4;
    const pitch = Math.atan2(bow - stern, 2 * L);
    const roll = Math.atan2(port - stbd, 2 * B) * 0.8;

    const s = state.current;
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 1.6);
    s.heave += (heave * 0.75 - s.heave) * k;
    s.pitch += (pitch - s.pitch) * k;
    s.roll += (roll - s.roll) * k;
    g.position.y = s.heave;
    // roll about X (length axis; +Z side up when port is higher), pitch about Z (bow up)
    g.rotation.set(-s.roll, 0, s.pitch);
  });

  return (
    <group ref={motion}>
      <group position={[0, -SHIP.draft, 0]} scale={model.scale}>
        <primitive object={model.root} position={model.offset} />
      </group>
      {/* Stage 02.2 — rides the swell with the hull */}
      <ContainerStory containers={model.containers} />
    </group>
  );
}
