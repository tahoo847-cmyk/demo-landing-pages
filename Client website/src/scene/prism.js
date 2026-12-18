import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { beamShader, spectrumFanShader } from '../shaders/lib.js';

// Prism intro: glass prism with real dispersion, white beam in, spectral fan out,
// and an orbiting text ring (Canvas2D → CanvasTexture, the reference's own trick).
// Assets downloaded: none. Environment = procedural RoomEnvironment (PMREM).

export function proceduralEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return env;
}

function ringTexture(text, { font = '600 118px "Sofia Sans Condensed", "Arial Narrow", sans-serif', color = '#E9E8EE', width = 4096, height = 192 } = {}) {
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  const g = c.getContext('2d');
  g.font = font; g.fillStyle = color; g.textBaseline = 'middle';
  const unit = text + '   ·   ';
  const uw = g.measureText(unit).width;
  // fit a whole number of repeats so the ring has no seam where the texture wraps
  const n = Math.max(1, Math.round(width / uw));
  g.setTransform(width / (n * uw), 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) g.fillText(unit, i * uw, height / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export async function buildPrism({ ringText = 'A BRIDGE BETWEEN WORLDS · LIGHT REMEMBERS · SPIRIT IN THE SPECTRUM' } = {}) {
  if (document.fonts) await document.fonts.load('600 118px "Sofia Sans Condensed"');
  const group = new THREE.Group();
  group.name = 'PrismIntro';
  const ticks = [];

  // Prism: triangular cylinder; dispersion splits the refracted environment.
  const prism = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.85, 2.2, 3, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 1.4,
      ior: 1.6, dispersion: 6, iridescence: 0.35, iridescenceIOR: 1.3, iridescenceThicknessMinimum: 200, iridescenceThicknessMaximum: 600,
      envMapIntensity: 1.4, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.05,
    }),
  );
  prism.rotation.set(Math.PI / 2, 0, Math.PI / 6);
  group.add(prism);

  // Incoming white beam (from the left).
  const beamMat = new THREE.ShaderMaterial({ ...beamShader, uniforms: THREE.UniformsUtils.clone(beamShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  beamMat.uniforms.uColor.value = new THREE.Color(1, 1, 1);
  beamMat.uniforms.uIntensity.value = 1.6;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6, 24, 1, true), beamMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.set(-3.6, 0.05, 0);
  group.add(beam);
  ticks.push(beamMat.uniforms);

  // Dispersed fan (to the right). uSpread is scroll-driven.
  const fanMat = new THREE.ShaderMaterial({ ...spectrumFanShader, uniforms: THREE.UniformsUtils.clone(spectrumFanShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const fan = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), fanMat);
  fan.position.set(0.35 + 3.5, -0.05, 0);
  group.add(fan);
  ticks.push(fanMat.uniforms);

  // Text ring: front faces bright, back faces dim (mirrored), as in the reference.
  const tex = ringTexture(ringText);
  const ringGeo = new THREE.CylinderGeometry(2.6, 2.6, 0.42, 160, 1, true);
  const front = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.FrontSide, depthWrite: false }));
  const back = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.BackSide, opacity: 0.28, depthWrite: false }));
  const ring = new THREE.Group();
  ring.add(back, front);
  ring.rotation.x = 0.18;
  group.add(ring);

  let scrollRot = 0;
  return {
    group,
    prism, ring, fan,
    /**
     * @param {number} p        scroll progress 0..1 (fan widens, ring turns and tilts)
     * @param {number} collapse 0..1, folds the spectrum back into a single white line
     */
    setProgress(p, collapse = 0) {
      const c = THREE.MathUtils.clamp(collapse, 0, 1);
      fanMat.uniforms.uIntensity.value = 0.8 * (1 - c * 0.85);
      fanMat.uniforms.uSpread.value = THREE.MathUtils.lerp(0.15, 1, THREE.MathUtils.smoothstep(p, 0.05, 0.6)) * (1 - c * 0.95);
      beamMat.uniforms.uIntensity.value = 1.6 + c * 1.2;
      scrollRot = p * Math.PI * 1.5;
      ring.rotation.x = 0.18 + p * 0.25;
      ring.scale.setScalar(1 + p * 0.15);
    },
    update(time) {
      for (const u of ticks) u.uTime.value = time;
      prism.rotation.y = Math.sin(time * 0.25) * 0.08;
      ring.rotation.y = scrollRot + time * 0.05;
    },
  };
}
