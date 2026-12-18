/**
 * Ocean wave model — a sum of Gerstner (trochoidal) waves, in metres/seconds.
 *
 * Twelve waves sampled from a wind-sea spectrum: wavelengths step down by an
 * irrational ratio (no harmonics line up), directions are spread ±55° around
 * the wind with seeded jitter, and amplitudes follow a steepness curve with
 * per-wave variation. That irregularity is what removes the parallel-line /
 * grid look of a few hand-picked waves.
 *
 * The same parameters drive:
 *  - the GPU vertex shader (geometric displacement, long waves only)
 *  - the GPU fragment shader (per-pixel normals, all waves)
 *  - the CPU sampler used to make the ship heave, pitch and roll
 *
 * The ship holds station at the origin with its bow toward +X; the water
 * flows past it at SHIP_SPEED (water coordinates are offset by speed·t).
 */

export type Wave = { dirX: number; dirZ: number; length: number; amp: number; steep: number; phase: number };

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COUNT = 12;
const WIND = Math.atan2(0.32, 1); // radians, wind roughly along +X (from astern)
const Q = 0.5; // global choppiness

export const WAVES: Wave[] = (() => {
  const rand = mulberry32(20261106);
  const waves: Wave[] = [];
  for (let i = 0; i < COUNT; i++) {
    const length = 148 * Math.pow(0.731, i) * (0.92 + rand() * 0.16);
    // short waves spread wider around the wind than the long swell
    const spread = (0.35 + (i / COUNT) * 0.6) * (rand() * 2 - 1);
    const a = WIND + spread + (i % 2 ? 0.18 : -0.12);
    const amp = length * (0.0062 - i * 0.00018) * (0.7 + rand() * 0.55);
    waves.push({ dirX: Math.cos(a), dirZ: Math.sin(a), length, amp, steep: 0, phase: rand() * Math.PI * 2 });
  }
  for (const w of waves) {
    const k = (Math.PI * 2) / w.length;
    w.steep = Q / (k * w.amp * COUNT);
  }
  return waves;
})();

/** Waves long enough to displace geometry (shorter ones are normal-only). */
export const GEOMETRIC_WAVE_COUNT = 8;

/** Water speed past the ship, m/s (~12 knots). */
export const SHIP_SPEED = 6.2;

const G = 9.81;

/** CPU height sample (ignores horizontal Gerstner shift — fine for ship motion). */
export function waveHeight(x: number, z: number, t: number): number {
  const wx = x + SHIP_SPEED * t;
  let h = 0;
  for (let i = 0; i < GEOMETRIC_WAVE_COUNT; i++) {
    const w = WAVES[i];
    const k = (Math.PI * 2) / w.length;
    const c = Math.sqrt(G / k);
    h += w.amp * Math.sin(k * (w.dirX * wx + w.dirZ * z - c * t) + w.phase);
  }
  return h;
}

/** GLSL: wave constants + displacement + analytic normal. */
export function wavesGLSL(): string {
  const arr = (f: (w: Wave) => string) => WAVES.map(f).join(', ');
  return /* glsl */ `
    #define WAVE_COUNT ${WAVES.length}
    #define GEO_WAVES ${GEOMETRIC_WAVE_COUNT}
    const float G = 9.81;
    const float SHIP_SPEED = ${SHIP_SPEED.toFixed(3)};
    const vec2 W_DIR[WAVE_COUNT] = vec2[](${arr((w) => `vec2(${w.dirX.toFixed(5)}, ${w.dirZ.toFixed(5)})`)});
    const float W_LEN[WAVE_COUNT] = float[](${arr((w) => w.length.toFixed(3))});
    const float W_AMP[WAVE_COUNT] = float[](${arr((w) => w.amp.toFixed(4))});
    const float W_Q[WAVE_COUNT] = float[](${arr((w) => w.steep.toFixed(4))});
    const float W_PH[WAVE_COUNT] = float[](${arr((w) => w.phase.toFixed(4))});

    vec2 waterXZ(vec2 p, float t) { return p + vec2(SHIP_SPEED * t, 0.0); }

    vec3 gerstner(vec2 p, float t, float ampScale) {
      vec2 q = waterXZ(p, t);
      vec3 d = vec3(0.0);
      for (int i = 0; i < GEO_WAVES; i++) {
        float k = 6.2831853 / W_LEN[i];
        float f = k * dot(W_DIR[i], q) - sqrt(G * k) * t + W_PH[i];
        float a = W_AMP[i] * ampScale;
        float c = cos(f);
        d.x += W_Q[i] * a * W_DIR[i].x * c;
        d.z += W_Q[i] * a * W_DIR[i].y * c;
        d.y += a * sin(f);
      }
      return d;
    }

    // Analytic normal of the full sum; w = crest factor (0..~1).
    // Short waves fade with distance (fadeShort) to avoid shimmer/aliasing.
    vec4 gerstnerNormal(vec2 p, float t, float ampScale, float fadeShort) {
      vec2 q = waterXZ(p, t);
      vec3 n = vec3(0.0, 1.0, 0.0);
      float crest = 0.0;
      for (int i = 0; i < WAVE_COUNT; i++) {
        float k = 6.2831853 / W_LEN[i];
        float f = k * dot(W_DIR[i], q) - sqrt(G * k) * t + W_PH[i];
        float a = W_AMP[i] * ampScale * (i < GEO_WAVES ? 1.0 : fadeShort);
        float wa = k * a;
        float c = cos(f), s = sin(f);
        n.x -= W_DIR[i].x * wa * c;
        n.z -= W_DIR[i].y * wa * c;
        n.y -= W_Q[i] * wa * s;
        crest += max(s, 0.0) * wa * W_Q[i] * 2.0; // ≤ 1 only when every wave peaks together
      }
      return vec4(normalize(n), crest);
    }
  `;
}
