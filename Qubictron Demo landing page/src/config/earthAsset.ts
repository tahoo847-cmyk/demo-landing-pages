/**
 * Earth hero asset configuration.
 *
 * Source model (mandatory, do not substitute):
 *   https://sketchfab.com/3d-models/realistic-earth-planet-072ccdc6820c4cb698349d9b71089269
 *
 * Files live in `public/assets/earth/`. The loader tries each candidate in order
 * and uses the first one that exists, so the raw Sketchfab glTF export
 * (scene.gltf + scene.bin + textures/) works as-is, and an optimized GLB
 * produced from it takes priority once generated.
 */
const base = import.meta.env.BASE_URL;

export const EARTH_MODEL_CANDIDATES = [
  `${base}assets/earth/earth.optimized.glb`,
  `${base}assets/earth/scene.gltf`,
  `${base}assets/earth/scene.glb`,
  `${base}assets/earth/earth.glb`,
];

/** CC BY attribution shown in the hero. Fill from the model page's license panel. */
export const EARTH_ATTRIBUTION = {
  // Verified from the Sketchfab model page + public API (2026-11-06).
  title: 'Realistic- Earth- Planet',
  author: 'PixelMotion4096',
  authorUrl: 'https://sketchfab.com/pixelmotion4096',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl:
    'https://sketchfab.com/3d-models/realistic-earth-planet-072ccdc6820c4cb698349d9b71089269',
};

/**
 * Calibration so geographic coordinates map onto the model's texture.
 * Measured by ray-casting the downloaded asset (see README in public/assets/earth).
 *
 * - mirrorY: optional Y-mirror of the model. Not needed: the asset renders
 *   north-up with correct handedness as shipped (verified visually).
 * - longitudeAtPlusZ: geographic longitude (deg) that faces the globe's local
 *   +Z axis at spin 0. Used by latLonToGlobe() for the future port transition.
 * - longitudeOffset (rad): initial spin so the opening frame shows a pleasing
 *   view (Atlantic, Africa, Europe) — purely art direction.
 */
export const EARTH_CALIBRATION = {
  mirrorY: false,
  longitudeAtPlusZ: 66.9,
  longitudeOffset: 0.53,
  /** Real axial tilt, applied to the whole globe for a natural look. */
  axialTilt: (23.44 * Math.PI) / 180,
};

/**
 * Scroll journey (Section 01 → Section 02 hand-off).
 * As the visitor scrolls, the globe turns so `target` faces the camera and the
 * camera descends to `endDistance` (globe radius = 1). Section 02 continues
 * from exactly this framing.
 *
 * `target` is a PLACEHOLDER location (Jebel Ali area, UAE) until the client
 * picks the port to feature — change lat/lon here and everything follows.
 */
export const JOURNEY = {
  target: { lat: 25.0, lon: 55.06, label: 'placeholder — set the featured port' },
  // Kept above ~1.9 so the model's 2K textures stay crisp; Section 02 takes over below this.
  endDistance: 2.0,
  endFov: 31,
};
