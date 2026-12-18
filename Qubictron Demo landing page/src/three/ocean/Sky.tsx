import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { skyGLSL } from './environment';
import { director } from '../cameraDirector';

/** Sky dome for the ocean world. Follows the camera so it is always "at infinity". */
const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww; // pin to the far plane
  }
`;

const fragment = /* glsl */ `
  uniform float uHaze;
  varying vec3 vDir;
  ${skyGLSL()}
  void main() {
    vec3 d = normalize(vDir);
    vec3 col = skyColor(d);
    float mu = max(dot(d, SUN_DIR), 0.0);
    col += SUN_COL * smoothstep(0.99994, 0.99998, mu) * 8.0; // sun disk (~0.5 deg)
    col = mix(col, HAZE_COL, uHaze);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function Sky() {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uHaze: { value: 1 } }), []);

  useFrame(({ camera }) => {
    if (mesh.current) mesh.current.position.copy(camera.position);
    const u = mat.current?.uniforms;
    if (u) u.uHaze.value = director.haze;
  });

  return (
    <mesh ref={mesh} frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[1000, 48, 24]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
