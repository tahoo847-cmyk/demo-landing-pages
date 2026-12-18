import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { director, ease, INTRO } from './cameraDirector';

/**
 * Deep-space star field: one Points draw call, custom shader.
 * - power-law brightness (few bright stars, many faint ones)
 * - black-body-ish colour temperatures
 * - a denser band along a tilted "galactic plane"
 * - subtle twinkle on a subset of stars
 * Stars sit 160–700 units away so they parallax very slightly against the Earth.
 */

const vertex = /* glsl */ `
  attribute float aSize;
  attribute float aBright;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uTwinkle;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkles = step(0.62, fract(aPhase * 17.31));
    float tw = 1.0 + uTwinkle * twinkles * 0.38 * sin(uTime * (0.5 + aPhase * 1.9) + aPhase * 43.0);
    gl_PointSize = aSize * uPixelRatio;
    vAlpha = aBright * tw * uOpacity;
    vColor = aColor;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    // tight core + soft halo — reads as a point of light, not a disc
    float core = exp(-d * d * 9.0);
    float halo = exp(-d * 3.2) * 0.22;
    float a = (core + halo) * vAlpha;
    if (a < 0.003) discard;
    gl_FragColor = vec4(vColor * a, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const TEMPS = [
  new THREE.Color('#9db4ff'), // hot blue
  new THREE.Color('#c9d7ff'),
  new THREE.Color('#f4f6ff'), // white
  new THREE.Color('#fff4e8'),
  new THREE.Color('#ffd9b0'), // warm
  new THREE.Color('#ffbf8a'), // orange (rare)
];

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const GALACTIC_NORMAL = new THREE.Vector3(0.38, 0.86, -0.34).normalize();

export function Starfield({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const { gl } = useThree();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const pts = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rand = mulberry32(1337);
    const gauss = () => {
      const u = 1 - rand();
      const v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    // Basis for the galactic band.
    const n = GALACTIC_NORMAL;
    const t1 = new THREE.Vector3(1, 0, 0).cross(n).normalize();
    const t2 = n.clone().cross(t1).normalize();

    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const bright = new Float32Array(count);
    const phase = new Float32Array(count);
    const color = new Float32Array(count * 3);
    const dir = new THREE.Vector3();
    const c = new THREE.Color();

    for (let i = 0; i < count; i++) {
      if (rand() < 0.5) {
        // band star: gaussian latitude around the galactic plane
        const lon = rand() * Math.PI * 2;
        const lat = gauss() * 0.16;
        dir
          .copy(t1)
          .multiplyScalar(Math.cos(lon) * Math.cos(lat))
          .addScaledVector(t2, Math.sin(lon) * Math.cos(lat))
          .addScaledVector(n, Math.sin(lat));
      } else {
        const z = rand() * 2 - 1;
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(1 - z * z);
        dir.set(r * Math.cos(a), z, r * Math.sin(a));
      }
      const dist = 160 + Math.pow(rand(), 0.7) * 540;
      dir.normalize().multiplyScalar(dist);
      pos.set([dir.x, dir.y, dir.z], i * 3);

      // power-law magnitude: most stars faint, a handful bright
      const m = Math.pow(rand(), 5.5);
      size[i] = 1.5 + m * 4.4 + rand() * 0.6;
      bright[i] = 0.2 + m * 1.1 + rand() * 0.18;
      phase[i] = rand();

      const tr = rand();
      const idx = tr < 0.12 ? 0 : tr < 0.32 ? 1 : tr < 0.7 ? 2 : tr < 0.86 ? 3 : tr < 0.97 ? 4 : 5;
      c.copy(TEMPS[idx]);
      color.set([c.r, c.g, c.b], i * 3);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aBright', new THREE.BufferAttribute(bright, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 800);
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0 },
      uTwinkle: { value: 1 },
    }),
    [],
  );

  useFrame((state) => {
    const u = mat.current?.uniforms as typeof uniforms | undefined;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uOpacity.value = director.fade(INTRO.stars);
    u.uTwinkle.value = reducedMotion ? 0 : 1;
    // Scroll-linked drift: the sky slowly wheels past as the camera descends,
    // giving the approach a sense of motion through depth.
    if (pts.current) {
      const s = ease.inOutSine(director.scroll);
      pts.current.rotation.set(s * 0.05, -s * 0.11, 0);
    }
  });

  return (
    <points ref={pts} geometry={geometry} frustumCulled={false} renderOrder={-1}>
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
