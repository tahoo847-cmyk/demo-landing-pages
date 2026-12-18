import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { director, INTRO } from './cameraDirector';
import { getSunDirection } from './sun';

/**
 * Atmospheric scattering approximation, in two thin layers around the
 * (unit-radius) globe:
 *  - halo: a back-faced shell; brightness is computed analytically from the
 *    view ray's closest approach to the planet, so the falloff is smooth and
 *    independent of tessellation. Weighted toward the sunlit limb.
 *  - haze: a front-faced fresnel film just above the surface for the soft
 *    blue edge you see over the day side.
 */

const vertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const haloFragment = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uCenter;
  uniform float uRadius;
  uniform float uOuter;
  uniform float uOpacity;
  varying vec3 vWorld;
  void main() {
    vec3 ray = normalize(vWorld - cameraPosition);
    vec3 oc = uCenter - cameraPosition;
    float t = dot(oc, ray);
    vec3 closest = cameraPosition + ray * t;
    vec3 radial = closest - uCenter;
    float h = length(radial) / uRadius; // 1 at the surface
    float x = clamp((h - 1.0) / (uOuter - 1.0), 0.0, 1.0);
    float density = pow(1.0 - x, 4.5);
    vec3 n = normalize(radial);
    float sun = dot(n, uSunDir);
    float lit = smoothstep(-0.45, 0.65, sun);
    // forward scattering when the sun is behind the planet
    float forward = pow(clamp(dot(ray, uSunDir), 0.0, 1.0), 6.0) * 0.9;
    vec3 dayCol = mix(vec3(0.18, 0.42, 1.0), vec3(0.45, 0.78, 1.0), density);
    vec3 col = dayCol * density * (0.03 + lit * 0.97 + forward);
    gl_FragColor = vec4(col * uOpacity * 0.55, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const hazeFragment = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uOpacity;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec3 v = normalize(cameraPosition - vWorld);
    vec3 n = normalize(vNormalW);
    float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.6);
    float lit = smoothstep(-0.25, 0.55, dot(n, uSunDir));
    vec3 col = vec3(0.32, 0.6, 1.0) * fres * lit;
    gl_FragColor = vec4(col * uOpacity * 0.7, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const tmp = new THREE.Vector3();

export function Atmosphere({ segments = 96 }: { segments?: number }) {
  const halo = useMemo(
    () => ({
      uSunDir: { value: new THREE.Vector3() },
      uCenter: { value: new THREE.Vector3() },
      uRadius: { value: 1 },
      uOuter: { value: 1.1 },
      uOpacity: { value: 0 },
    }),
    [],
  );
  const haze = useMemo(() => ({ uSunDir: { value: new THREE.Vector3() }, uOpacity: { value: 0 } }), []);

  const haloMat = useRef<THREE.ShaderMaterial>(null);
  const hazeMat = useRef<THREE.ShaderMaterial>(null);

  useFrame(() => {
    const a = haloMat.current?.uniforms;
    const b = hazeMat.current?.uniforms;
    if (!a || !b) return;
    getSunDirection(tmp);
    a.uSunDir.value.copy(tmp);
    b.uSunDir.value.copy(tmp);
    const o = director.fade(INTRO.atmosphere);
    a.uOpacity.value = o;
    b.uOpacity.value = o;
  });

  return (
    <group>
      <mesh scale={1.1} renderOrder={2}>
        <sphereGeometry args={[1, segments, segments / 2]} />
        <shaderMaterial
          ref={haloMat}
          vertexShader={vertex}
          fragmentShader={haloFragment}
          uniforms={halo}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh scale={1.006} renderOrder={3}>
        <sphereGeometry args={[1, segments, segments / 2]} />
        <shaderMaterial
          ref={hazeMat}
          vertexShader={vertex}
          fragmentShader={hazeFragment}
          uniforms={haze}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
