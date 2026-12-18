import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { wavesGLSL } from './waves';
import { skyGLSL, BASE_FOG, HAZE_FOG } from './environment';
import { director } from '../cameraDirector';
import { SHIP } from '../../config/shipAsset';

/**
 * Procedural ocean.
 *  - Polar grid re-centred under the camera: dense near the viewer, sparse to
 *    a 25 km rim, so the surface is continuous to the horizon.
 *  - 12-wave irregular Gerstner spectrum (see waves.ts): 8 displace geometry,
 *    all 12 shade per pixel.
 *  - Three rotated, non-harmonic layers of tileable fbm detail normals plus a
 *    slow "wind windPatch" mask, so ripple strength and roughness vary across the
 *    surface instead of repeating.
 *  - Energy-normalised specular whose sharpness drops with distance (microfacet
 *    roughness): a soft, broken sun path instead of a mirror streak.
 *  - Fresnel sky reflection, deep-navy body colour, faint turquoise only in
 *    sun-backlit crests.
 *  - Hull interaction: bow wave + side trough displacement, waves damped near
 *    the hull, turbulent normals and subdued foam along the hull, stern wake
 *    and Kelvin arms â€” all in the ship frame, so they follow its heading.
 */

const RINGS = 320;
const SEGMENTS = 400;
const RADIUS = 25000;

function buildPolarGrid() {
  const positions = new Float32Array((RINGS + 1) * SEGMENTS * 3);
  let i = 0;
  for (let r = 0; r <= RINGS; r++) {
    const radius = RADIUS * Math.pow(r / RINGS, 2.7);
    for (let s = 0; s < SEGMENTS; s++) {
      const a = (s / SEGMENTS) * Math.PI * 2;
      positions[i++] = Math.cos(a) * radius;
      positions[i++] = 0;
      positions[i++] = Math.sin(a) * radius;
    }
  }
  const index: number[] = [];
  for (let r = 0; r < RINGS; r++) {
    for (let s = 0; s < SEGMENTS; s++) {
      const a = r * SEGMENTS + s;
      const b = r * SEGMENTS + ((s + 1) % SEGMENTS);
      const c = (r + 1) * SEGMENTS + s;
      const d = (r + 1) * SEGMENTS + ((s + 1) % SEGMENTS);
      // counter-clockwise seen from above (+Y), so the surface faces up
      index.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  g.setIndex(index);
  return g;
}

/**
 * Tileable, isotropic fbm height field â†’ normal map. Periodic value noise
 * (lattice wraps per octave), so it has no directional streaks.
 * RG = slope (x, z), B = height (used for foam/windPatch breakup).
 */
function buildDetailNormals(size = 512) {
  const octaves = [8, 16, 32, 64, 128];
  const lattices = octaves.map((n) => Float32Array.from({ length: n * n }, () => Math.random()));
  const height = new Float32Array(size * size);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let h = 0;
      let amp = 1;
      octaves.forEach((n, o) => {
        const fx = (x / size) * n;
        const fy = (y / size) * n;
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const tx = smooth(fx - x0);
        const ty = smooth(fy - y0);
        const L = lattices[o];
        const v = (i: number, j: number) => L[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
        const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * tx;
        const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * tx;
        h += (a + (b - a) * ty) * amp;
        amp *= 0.55;
      });
      height[y * size + x] = h;
    }
  }
  let min = Infinity;
  let max = -Infinity;
  for (const h of height) {
    if (h < min) min = h;
    if (h > max) max = h;
  }
  const data = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)];
  const strength = 5.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, 1, dy);
      const o = (y * size + x) * 4;
      data[o] = (-dx / len * 0.5 + 0.5) * 255;
      data[o + 1] = (-dy / len * 0.5 + 0.5) * 255;
      data[o + 2] = ((at(x, y) - min) / (max - min)) * 255;
      data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

const shipGLSL = /* glsl */ `
  uniform vec2 uShipHalf; // (half length, half beam), metres
  // Signed distance to the hull's waterline footprint (capsule), ship frame.
  float hullDist(vec2 sp) {
    return length(vec2(max(abs(sp.x) - (uShipHalf.x - uShipHalf.y), 0.0), sp.y)) - uShipHalf.y;
  }
`;

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uCenter;
  varying vec3 vWorld;
  varying vec2 vBase;
  varying float vDist;
  ${wavesGLSL()}
  ${shipGLSL}
  void main() {
    vec2 base = position.xz + uCenter;
    float hd = hullDist(base);
    // calmer water in the hull's lee so the swell doesn't clip the hull
    float near = smoothstep(-4.0, 30.0, hd);
    float ampScale = (1.0 - smoothstep(1500.0, 7000.0, length(position.xz))) * mix(0.45, 1.0, near);
    vec3 d = gerstner(base, uTime, ampScale);
    // bow wave (pushed-up water ahead/along the bow) and side trough
    float bow = smoothstep(0.1, 1.0, base.x / uShipHalf.x);
    float contact = exp(-max(hd, 0.0) / 7.0);
    d.y += contact * (1.4 * bow - 0.35 * (1.0 - bow));
    vec3 world = vec3(base.x + d.x, d.y, base.y + d.z);
    vWorld = world;
    vBase = base;
    vDist = distance(world, cameraPosition);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uHaze;
  uniform float uFogDensity;
  uniform sampler2D uDetail;
  varying vec3 vWorld;
  varying vec2 vBase;
  varying float vDist;
  ${wavesGLSL()}
  ${skyGLSL()}
  ${shipGLSL}

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  // Detail layer: xy = slope, z = height
  vec3 detail(vec2 uv) {
    vec3 t = texture2D(uDetail, uv).rgb;
    return vec3(t.xy * 2.0 - 1.0, t.z);
  }

  void main() {
    vec2 q = waterXZ(vBase, uTime);
    float far = smoothstep(150.0, 2500.0, vDist);       // 0 near â†’ 1 far
    float ampScale = 1.0 - smoothstep(1500.0, 7000.0, vDist);
    vec4 gn = gerstnerNormal(vBase, uTime, ampScale, 1.0 - smoothstep(400.0, 2500.0, vDist));
    vec3 n = gn.xyz;

    // Wind patches: slow, large-scale variation of ripple energy & roughness.
    float windPatch = vnoise(q * 0.0045 + vec2(uTime * 0.012, -uTime * 0.008)) * 0.65
                + vnoise(q * 0.011 - uTime * 0.02) * 0.35;
    float energy = mix(0.55, 1.25, windPatch);

    // Three rotated, non-harmonic detail layers drifting at different speeds.
    vec3 l1 = detail(rot(0.61) * q * 0.0137 + vec2(uTime * 0.0061, uTime * 0.0023));
    vec3 l2 = detail(rot(-1.13) * q * 0.0391 + vec2(-uTime * 0.0117, uTime * 0.0089));
    vec3 l3 = detail(rot(2.29) * q * 0.1063 + vec2(uTime * 0.021, -uTime * 0.017));
    float nearFade = 1.0 - smoothstep(40.0, 900.0, vDist);
    vec2 slope = (l1.xy * 0.55 + l2.xy * 0.4 * (1.0 - far) + l3.xy * 0.3 * nearFade) * energy;

    // Ship disturbance: chaotic small waves along the hull and in the wake.
    vec2 sp = vBase;
    float hd = hullDist(sp);
    float astern = max(-sp.x - uShipHalf.x * 0.9, 0.0);
    float wakeW = uShipHalf.y * 0.8 + astern * 0.09;
    float inWake = step(0.0, -sp.x - uShipHalf.x * 0.9) * (1.0 - smoothstep(wakeW * 0.4, wakeW * 1.25, abs(sp.y))) * exp(-astern / 520.0);
    float disturb = max(exp(-max(hd, 0.0) / 14.0), inWake);
    vec3 l4 = detail(rot(1.7) * q * 0.19 + vec2(uTime * 0.05, uTime * 0.031));
    slope += l4.xy * disturb * 0.9;

    n = normalize(n + vec3(slope.x, 0.0, slope.y) * 0.32);

    vec3 v = normalize(cameraPosition - vWorld);
    float NdotV = max(dot(n, v), 0.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);
    // rougher (farther / windier) water blurs reflections: lower effective Fresnel peak
    float rough = clamp(0.08 + far * 0.35 + windPatch * 0.12, 0.0, 1.0);
    fresnel *= mix(1.0, 0.72, rough);

    vec3 r = reflect(-v, n);
    r.y = max(r.y, 0.02);
    vec3 refl = mix(skyColor(normalize(r)), SKY_HORIZON * 0.85, rough * 0.5);

    // Body colour: deep navy in shadow â†’ ocean blue where lit; faint turquoise
    // only where thin crests are backlit by the sun.
    float NdotL = max(dot(n, SUN_DIR), 0.0);
    vec3 deep = vec3(0.0018, 0.0085, 0.022);
    vec3 lit = vec3(0.0075, 0.030, 0.062);
    vec3 water = mix(deep, lit, NdotL * 0.8 + 0.2 * windPatch);
    float backlit = pow(max(dot(-v, SUN_DIR), 0.0), 3.0); // sun ahead of the camera
    float crest = clamp(gn.w * 2.2 + vWorld.y * 0.18, 0.0, 1.0);
    water += vec3(0.006, 0.040, 0.042) * crest * (0.25 + 0.75 * backlit) * (1.0 - far);

    vec3 col = mix(water, refl, fresnel);

    // Energy-normalised Blinn-Phong â‰ˆ microfacet: sharp & sparkly near, broad & dim far.
    vec3 h = normalize(SUN_DIR + v);
    float nh = max(dot(n, h), 0.0);
    float e = mix(520.0, 60.0, rough);
    float fs = 0.02 + 0.98 * pow(1.0 - max(dot(h, v), 0.0), 5.0);
    float spec = pow(nh, e) * (e + 8.0) / 25.13 * fs;
    col += SUN_COL * spec * 0.55 * (1.0 - uHaze);

    // ---- Foam (subdued, broken) -----------------------------------------
    float fn = vnoise(q * 0.21) * 0.6 + vnoise(q * 0.63 + 9.0) * 0.4;
    float bowAmt = smoothstep(-0.2, 1.0, sp.x / uShipHalf.x);
    float hullFoam = (1.0 - smoothstep(0.0, 2.0 + 5.0 * fn + 8.0 * bowAmt * bowAmt, hd)) * step(-3.0, hd) * mix(0.3, 0.9, bowAmt);
    float wakeCore = inWake * (1.0 - smoothstep(wakeW * 0.15, wakeW * 0.6, abs(sp.y))) * exp(-astern / 300.0);
    float along = -sp.x + uShipHalf.x * 0.6;
    float arm = abs(abs(sp.y) - along * 0.354);
    float kelvin = step(0.0, along) * (1.0 - smoothstep(0.0, 2.0 + along * 0.02, arm)) * exp(-along / 300.0) * 0.35;
    float caps = smoothstep(0.62, 0.9, gn.w) * 0.18 * (1.0 - far);
    float foamAmt = clamp(hullFoam + wakeCore * 0.7 + kelvin + caps, 0.0, 1.0);
    float breakup = smoothstep(0.35, 0.8, fn + l2.z * 0.35 + foamAmt * 0.25);
    float foam = foamAmt * breakup * (1.0 - smoothstep(600.0, 2500.0, vDist));
    vec3 foamCol = vec3(0.62, 0.68, 0.72) * (0.35 + 0.65 * NdotL) + SKY_MID * 0.3;
    col = mix(col, foamCol, foam * 0.78);

    // ---- Atmospheric perspective onto the sky's horizon colour -------------
    vec3 fogDir = normalize(vec3(-v.x, 0.0, -v.z));
    vec3 fogCol = mix(skyColor(fogDir), HAZE_COL, uHaze);
    float fog = 1.0 - exp(-vDist * uFogDensity);
    fog = max(fog, smoothstep(6000.0, 16000.0, vDist));
    col = mix(col, fogCol, fog);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function Ocean() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(buildPolarGrid, []);
  const detail = useMemo(() => buildDetailNormals(), []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCenter: { value: new THREE.Vector2() },
      uHaze: { value: 1 },
      uFogDensity: { value: BASE_FOG + HAZE_FOG },
      uShipHalf: { value: new THREE.Vector2(SHIP.length / 2, SHIP.beam / 2) },
      uDetail: { value: detail },
    }),
    [detail],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      detail.dispose();
    },
    [geometry, detail],
  );

  useFrame(({ camera }) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = director.oceanTime;
    // Snap the grid origin so near vertices don't "swim" through the waves.
    const snap = 4;
    u.uCenter.value.set(Math.round(camera.position.x / snap) * snap, Math.round(camera.position.z / snap) * snap);
    u.uHaze.value = director.haze;
    u.uFogDensity.value = BASE_FOG + HAZE_FOG * director.haze * director.haze;
  });

  return (
    <mesh geometry={geometry} frustumCulled={false} renderOrder={0}>
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}
