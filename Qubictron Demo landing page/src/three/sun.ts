import * as THREE from 'three';
import { director, ease, INTRO, clamp01 } from './cameraDirector';

/**
 * The sun is the scene's single key light. During the intro it sweeps from
 * behind the planet (only a thin rim lit) around to the upper-left front, so
 * the Earth "emerges" as daylight wraps across its surface.
 */
const FROM = new THREE.Vector3(0.45, 0.22, -1).normalize();
const TO = new THREE.Vector3(-0.8, 0.36, 0.52).normalize();
const qFrom = new THREE.Quaternion();
const qTo = new THREE.Quaternion().setFromUnitVectors(FROM, TO);
const q = new THREE.Quaternion();

export function getSunDirection(out: THREE.Vector3) {
  let t: number;
  if (director.phase === 'loading') t = 0;
  else {
    const [a, b] = INTRO.sunSweep;
    t = ease.outCubic(clamp01((director.introTime - a) / (b - a)));
  }
  q.slerpQuaternions(qFrom, qTo, t);
  return out.copy(FROM).applyQuaternion(q);
}
