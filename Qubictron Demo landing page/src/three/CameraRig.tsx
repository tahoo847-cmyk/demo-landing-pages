import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { director, ease, SCROLL, type OceanCamera } from './cameraDirector';

/**
 * Applies the director's current shot to the R3F camera each frame, then
 * layers on damped cursor parallax and a barely-perceptible idle drift.
 * The off-centre composition uses a projection view offset, so the camera
 * still looks straight at the Earth — the future fly-in can simply animate
 * shiftX/shiftY back to 0.
 */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera, size } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });
  const pos = useRef(new THREE.Vector3());
  const ocean = useRef<OceanCamera>({ position: new THREE.Vector3(), target: new THREE.Vector3(), fov: 40 });

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const cam = camera as THREE.PerspectiveCamera;
    director.setAspect(size.width / size.height);
    const shot = director.update(state.clock.elapsedTime, dt);

    const k = 1 - Math.exp(-dt * 2.2);
    const target = reducedMotion ? { x: 0, y: 0 } : pointer.current;
    smooth.current.x += (target.x - smooth.current.x) * k;
    smooth.current.y += (target.y - smooth.current.y) * k;

    const t = state.clock.elapsedTime;
    // Parallax and idle drift settle out as the scroll approach begins, so the
    // descent toward the target is perfectly stable.
    const settle = 1 - ease.inOutSine(director.scrollPhase(SCROLL.parallax));
    const idle = (reducedMotion ? 0 : 1) * settle;
    const az = shot.azimuth + smooth.current.x * 0.04 * settle + Math.sin(t * 0.045) * 0.012 * idle;
    const el = shot.elevation - smooth.current.y * 0.028 * settle + Math.sin(t * 0.037 + 1.3) * 0.006 * idle;

    const W = size.width;
    const H = size.height;

    if (director.world === 'ocean') {
      // Ocean world: metre-scale camera on the scroll-driven spline, with a
      // whisper of handheld float (stilled under reduced motion).
      director.oceanCamera(ocean.current);
      const o = ocean.current;
      const float = reducedMotion ? 0 : 1;
      o.position.y += Math.sin(t * 0.6) * 0.35 * float;
      o.position.x += Math.sin(t * 0.37 + 1.1) * 0.4 * float;
      cam.position.copy(o.position);
      cam.lookAt(o.target);
      cam.fov = o.fov;
      cam.near = 0.5;
      cam.far = 40000;
      cam.setViewOffset(W, H, 0, 0, W, H);
      cam.updateProjectionMatrix();
      return;
    }

    const d = shot.distance;
    pos.current.set(d * Math.cos(el) * Math.sin(az), d * Math.sin(el), d * Math.cos(el) * Math.cos(az)).add(shot.target);
    cam.position.copy(pos.current);
    cam.lookAt(shot.target);

    cam.fov = shot.fov;
    cam.near = 0.01;
    cam.far = 2000;
    cam.setViewOffset(W, H, -shot.shiftX * W, -shot.shiftY * H, W, H);
    cam.updateProjectionMatrix();
  });

  return null;
}
