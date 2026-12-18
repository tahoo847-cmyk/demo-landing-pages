import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { director, INTRO } from './cameraDirector';
import { GALACTIC_NORMAL } from './Starfield';

/**
 * Distant galaxy clouds: a huge inverted sphere with a procedural fbm shader.
 * Kept very faint — it should be felt more than seen. Concentrated along the
 * same galactic band as the star field, with darker dust lanes and a few
 * faint violet / cyan nebula patches.
 */

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * p;
  }
`;

const fragment = (octaves: number) => /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  uniform vec3 uBandNormal;
  varying vec3 vDir;

  vec3 hash3(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dot(hash3(i + vec3(0,0,0)), f - vec3(0,0,0)), dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                   mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                   mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < ${octaves}; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    float drift = uTime * 0.004;
    float lat = dot(d, uBandNormal);

    // Milky band: soft gaussian across the galactic plane, broken up by noise.
    float band = exp(-lat * lat * 18.0);
    float n1 = fbm(d * 2.2 + vec3(drift, 0.0, -drift));
    float n2 = fbm(d * 5.0 - vec3(0.0, drift, 0.0));
    float bandGlow = band * smoothstep(-0.25, 0.55, n1 + 0.25);
    float lanes = smoothstep(0.05, 0.32, n2) * band; // dark dust lanes

    // Isolated nebula patches.
    float p1 = smoothstep(0.18, 0.62, fbm(d * 1.4 + vec3(4.0, 1.0, 7.0)));
    float p2 = smoothstep(0.22, 0.66, fbm(d * 1.8 + vec3(-3.0, 6.0, 2.0)));

    vec3 deep = vec3(0.0015, 0.002, 0.0065);
    vec3 blue = vec3(0.05, 0.08, 0.2);
    vec3 violet = vec3(0.15, 0.06, 0.26);
    vec3 cyan = vec3(0.02, 0.14, 0.19);

    vec3 col = deep;
    col += blue * bandGlow * 0.3;
    col += vec3(0.16, 0.15, 0.2) * pow(bandGlow, 2.5) * 0.2; // faint unresolved starlight
    col -= vec3(0.05, 0.06, 0.09) * lanes * 0.4;
    col += violet * p1 * p1 * 0.22;
    col += cyan * p2 * p1 * 0.28 + cyan * p2 * p2 * 0.05;
    col = max(col, vec3(0.0));

    // Dither to avoid banding in the very dark gradients.
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    col += dither / 255.0;

    gl_FragColor = vec4(col * uOpacity, 1.0);
  }
`;

export function Nebula({ lowPower }: { lowPower: boolean }) {
  const uniforms = useMemo(
    () => ({
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uBandNormal: { value: GALACTIC_NORMAL.clone() },
    }),
    [],
  );
  const { gl } = useThree();

  // Bake the (expensive) procedural sky into a cube map exactly once.
  // Per frame we then only do a single texture lookup per pixel.
  const cubeTarget = useMemo(() => {
    const size = lowPower ? 512 : 1024;
    const target = new THREE.WebGLCubeRenderTarget(size, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    const bakeScene = new THREE.Scene();
    const bakeMat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment(5),
      uniforms: { ...uniforms, uOpacity: { value: 1 }, uTime: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
    });
    const bakeGeo = new THREE.SphereGeometry(10, 32, 16);
    bakeScene.add(new THREE.Mesh(bakeGeo, bakeMat));
    const cam = new THREE.CubeCamera(0.1, 100, target);
    cam.update(gl, bakeScene);
    bakeGeo.dispose();
    bakeMat.dispose();
    return target;
  }, [gl, lowPower, uniforms]);

  useEffect(() => () => cubeTarget.dispose(), [cubeTarget]);

  const displayUniforms = useMemo(
    () => ({ uSky: { value: cubeTarget.texture }, uOpacity: { value: 0 } }),
    [cubeTarget],
  );

  const mat = useRef<THREE.ShaderMaterial>(null);

  useFrame(() => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uOpacity.value = director.fade(INTRO.nebula);
  });

  return (
    <mesh renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[900, 48, 32]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={displayFragment}
        uniforms={displayUniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

const displayFragment = /* glsl */ `
  uniform samplerCube uSky;
  uniform float uOpacity;
  varying vec3 vDir;
  void main() {
    vec3 col = textureCube(uSky, normalize(vDir)).rgb;
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(col * uOpacity, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = max(gl_FragColor.rgb + dither / 255.0, 0.0);
  }
`;
