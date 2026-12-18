import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { director, GLOBE_TILT } from './cameraDirector';
import { EARTH_CALIBRATION } from '../config/earthAsset';
import { Atmosphere } from './Atmosphere';
import { getSunDirection } from './sun';

/**
 * The Sketchfab "Realistic- Earth- Planet" model (PixelMotion4096, CC BY 4.0),
 * used with its own meshes, materials and textures. Asset contents:
 *  - "ZIEMIA" (earth): day colour map, night-lights emissive map, normal map
 *  - "CHMURY" (clouds): alpha-blended cloud shell ~3% above the surface
 *
 * Adjustments made at load time (no texture or geometry substitution):
 *  - centred and normalised so the *surface* sphere has radius 1
 *  - the night-lights emissive is masked to the dark hemisphere so city lights
 *    appear only after sunset (the source applies it uniformly)
 *  - clouds drift slightly faster than the ground for parallax
 *  - texture anisotropy raised for crisp coastlines at grazing angles
 */

type NightUniforms = { uSunDirView: { value: THREE.Vector3 } };

function maskEmissiveToNightSide(material: THREE.MeshStandardMaterial, uniforms: NightUniforms) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDirView = uniforms.uSunDirView;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunDirView;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          float sunDot = dot(normalize(vNormal), uSunDirView);
          float night = 1.0 - smoothstep(-0.18, 0.12, sunDot);
          totalEmissiveRadiance *= night * 1.6;
        }`,
      );
  };
  material.customProgramCacheKey = () => 'earth-night-mask';
  material.needsUpdate = true;
}

export function Earth({ url, reducedMotion, lowPower }: { url: string; reducedMotion: boolean; lowPower: boolean }) {
  const gltf = useLoader(GLTFLoader, url, (loader) => {
    (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder);
  });
  const { gl, camera } = useThree();
  const spin = useRef<THREE.Group>(null);
  const nightUniforms = useMemo<NightUniforms>(() => ({ uSunDirView: { value: new THREE.Vector3(0, 0, 1) } }), []);
  const sunWorld = useRef(new THREE.Vector3());

  const model = useMemo(() => {
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), lowPower ? 4 : 8);

    let surface: THREE.Mesh | null = null;
    let clouds: THREE.Mesh | null = null;

    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        for (const key of ['map', 'normalMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'aoMap'] as const) {
          const tex = (m as unknown as Record<string, THREE.Texture | null>)[key];
          if (tex) tex.anisotropy = maxAniso;
        }
      }
      const mat = mats[0] as THREE.MeshStandardMaterial;
      if (mat.transparent || /chmury|cloud/i.test(mat.name + mesh.name)) clouds = mesh;
      else surface = mesh;
    });

    if (surface) {
      const s = surface as THREE.Mesh;
      const mat = s.material as THREE.MeshStandardMaterial;
      // The model is mirrored vertically (see EARTH_CALIBRATION.mirrorY); the
      // mirror also flips the normal map's tangent-space green channel.
      if (EARTH_CALIBRATION.mirrorY) mat.normalScale.y *= -1;
      // Single-sided is correct for a closed sphere and halves fill cost.
      mat.side = THREE.FrontSide;
      if (mat.emissiveMap) maskEmissiveToNightSide(mat, nightUniforms);
    }
    if (clouds) {
      const c = clouds as THREE.Mesh;
      const mat = c.material as THREE.MeshStandardMaterial;
      mat.side = THREE.FrontSide;
      mat.depthWrite = false;
      c.renderOrder = 1;
    }

    // Normalise on the surface sphere so radius 1 == ground level.
    // Bounding *sphere* (not box): the surface node is rotated, which inflates an AABB.
    let radius = 1;
    const center = new THREE.Vector3();
    if (surface) {
      const s = surface as THREE.Mesh;
      s.geometry.computeBoundingSphere();
      const bs = s.geometry.boundingSphere!;
      radius = bs.radius * s.getWorldScale(new THREE.Vector3()).x;
      center.copy(bs.center).applyMatrix4(s.matrixWorld);
    } else {
      const sphere = new THREE.Box3().setFromObject(root).getBoundingSphere(new THREE.Sphere());
      radius = sphere.radius;
      center.copy(sphere.center);
    }

    return { root, clouds: clouds as THREE.Mesh | null, scale: 1 / radius, offset: center.multiplyScalar(-1) };
  }, [gltf, gl, lowPower, nightUniforms]);

  const cloudBase = useMemo(() => model.clouds?.rotation.y ?? 0, [model]);

  useEffect(() => {
    director.globe = spin.current;
    return () => {
      director.globe = null;
    };
  }, []);

  useEffect(() => {
    director.spinSpeed = reducedMotion ? 0 : 0.032;
  }, [reducedMotion]);

  useFrame((state) => {
    // Model is on screen — start the opening sequence on the first rendered frame.
    director.startIntro(state.clock.elapsedTime, reducedMotion);
    if (spin.current) spin.current.rotation.y = director.globeSpin + EARTH_CALIBRATION.longitudeOffset;
    if (model.clouds) model.clouds.rotation.y = cloudBase + director.spinAngle * 0.18;

    // Sun direction in view space for the night-lights mask.
    getSunDirection(sunWorld.current);
    nightUniforms.uSunDirView.value.copy(sunWorld.current).transformDirection(camera.matrixWorldInverse);
  });

  return (
    <group rotation={GLOBE_TILT}>
      <group ref={spin}>
        <group scale={[model.scale, model.scale * (EARTH_CALIBRATION.mirrorY ? -1 : 1), model.scale]}>
          <primitive object={model.root} position={model.offset} />
        </group>
      </group>
      <Atmosphere segments={lowPower ? 64 : 96} />
    </group>
  );
}
