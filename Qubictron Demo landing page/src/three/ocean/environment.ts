import * as THREE from 'three';

/**
 * Shared ocean-world environment: sun, sky gradient, haze. The sky dome, the
 * water's reflections and the distance fog all evaluate the same sky function,
 * so the horizon is seamless — no visible edge where the ocean ends.
 */

/** Low, late-afternoon sun behind the ship (from the camera's end position) for a glitter path. */
export const OCEAN_SUN_DIR = new THREE.Vector3(-0.62, 0.2, -0.76).normalize();

/** Cloud-bank haze colour used for the Earth → ocean hand-off (linear RGB). */
export const HAZE_COLOR = new THREE.Color(0.66, 0.74, 0.83);

/** Base fog density (1/m) once the haze has cleared. */
export const BASE_FOG = 0.000085;
/** Extra fog density at full haze — thick enough to read as flying through cloud. */
export const HAZE_FOG = 0.012;

export function skyGLSL(): string {
  const s = OCEAN_SUN_DIR;
  const h = HAZE_COLOR;
  return /* glsl */ `
    const vec3 SUN_DIR = vec3(${s.x.toFixed(5)}, ${s.y.toFixed(5)}, ${s.z.toFixed(5)});
    const vec3 HAZE_COL = vec3(${h.r.toFixed(4)}, ${h.g.toFixed(4)}, ${h.b.toFixed(4)});
    // Linear values (ACES + sRGB are applied after): deep, cinematic blues.
    const vec3 SKY_ZENITH = vec3(0.006, 0.018, 0.060);
    const vec3 SKY_MID = vec3(0.028, 0.068, 0.165);
    const vec3 SKY_HORIZON = vec3(0.150, 0.190, 0.255);
    const vec3 SUN_COL = vec3(1.0, 0.82, 0.6);

    // Physically-flavoured gradient sky with a soft sun glow (no hard disk —
    // the disk is added separately where it is wanted).
    vec3 skyColor(vec3 dir) {
      float y = max(dir.y, 0.0);
      vec3 col = mix(SKY_HORIZON, SKY_MID, smoothstep(0.0, 0.18, y));
      col = mix(col, SKY_ZENITH, smoothstep(0.12, 0.85, y));
      float mu = max(dot(dir, SUN_DIR), 0.0);
      float horizonBand = exp(-y * 9.0);
      col += SUN_COL * (pow(mu, 8.0) * 0.22 + pow(mu, 64.0) * 0.6) * (0.4 + 0.6 * horizonBand);
      return col;
    }
  `;
}
