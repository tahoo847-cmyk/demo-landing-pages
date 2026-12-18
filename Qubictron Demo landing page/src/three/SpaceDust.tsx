import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { director, INTRO } from './cameraDirector';

/**
 * Sparse foreground particles drifting between the camera and the Earth.
 * Perspective-sized and defocused when close, they give the scene its depth
 * layers without crowding it.
 */

const vertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uMotion;
  varying float vAlpha;
  varying float vSoft;
  void main() {
    vec3 p = position;
    float t = uTime * uMotion;
    p.x += sin(t * 0.05 + aSeed * 31.0) * 0.18 + t * 0.006;
    p.y += cos(t * 0.04 + aSeed * 17.0) * 0.14;
    p.z += sin(t * 0.03 + aSeed * 11.0) * 0.12;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    float size = (2.0 + aSeed * 5.0) * (4.0 / max(depth, 0.1));
    gl_PointSize = clamp(size, 1.0, 26.0) * uPixelRatio;
    vSoft = smoothstep(4.0, 22.0, size);
    // fade near the lens and far behind the planet
    vAlpha = uOpacity * smoothstep(0.4, 1.4, depth) * (1.0 - smoothstep(7.0, 11.0, depth)) * (0.18 + aSeed * 0.3);
  }
`;

const fragment = /* glsl */ `
  varying float vAlpha;
  varying float vSoft;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float sharp = exp(-d * d * 6.0);
    float soft = smoothstep(1.0, 0.0, d) * 0.35; // bokeh-like disc when close
    float a = mix(sharp, soft, vSoft) * vAlpha;
    if (a < 0.002) discard;
    gl_FragColor = vec4(vec3(0.68, 0.82, 1.0) * a, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function SpaceDust({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const { gl } = useThree();
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      // shell around the globe, biased toward the camera side (+Z)
      do {
        v.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
      } while (v.lengthSq() > 1 || v.lengthSq() < 0.01);
      v.normalize().multiplyScalar(1.5 + Math.random() * 5.0);
      v.z = Math.abs(v.z) * 0.8 + v.z * 0.2;
      v.x *= 1.6;
      pos.set([v.x, v.y, v.z], i * 3);
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixelRatio: { value: 1 }, uOpacity: { value: 0 }, uMotion: { value: 1 } }),
    [],
  );

  const mat = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uOpacity.value = director.fade(INTRO.dust);
    u.uMotion.value = reducedMotion ? 0 : 1;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
