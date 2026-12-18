/**
 * Cargo ship asset configuration.
 *
 * Source model (mandatory, do not substitute):
 *   "Container Ship" by RM02 — CC BY 4.0
 *   https://sketchfab.com/3d-models/container-ship-aaa41cca946b4a08bc08cf692b7757be
 *
 * Files live in `public/assets/ship/`. The first candidate that exists is used.
 */
const base = import.meta.env.BASE_URL;

export const SHIP_MODEL_CANDIDATES = [
  `${base}assets/ship/ship.optimized.glb`,
  `${base}assets/ship/scene.gltf`,
  `${base}assets/ship/scene.glb`,
  `${base}assets/ship/ship.glb`,
];

export const SHIP_ATTRIBUTION = {
  title: 'Container Ship',
  author: 'RM02',
  authorUrl: 'https://sketchfab.com/RM02',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://sketchfab.com/3d-models/container-ship-aaa41cca946b4a08bc08cf692b7757be',
};

/**
 * World placement (metres). The model is uniformly scaled so its hull length
 * equals `length`; proportions are preserved. `beam` is measured from the
 * model after scaling and only feeds the foam footprint.
 *  - yawOffset: rotation (rad) that turns the model's bow to +X
 *  - draft: how far the hull bottom sits below the mean waterline
 */
export const SHIP = {
  // Model is ~91 × 12.9 units (long axis X, keel at y=0); scaled to a
  // 260 m Panamax-class hull, which yields a 36 m beam.
  length: 260,
  beam: 36,
  yawOffset: 0, // verified: the bow already points to +X
  draft: 12,
};
