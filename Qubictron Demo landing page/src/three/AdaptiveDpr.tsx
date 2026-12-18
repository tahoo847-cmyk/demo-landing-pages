import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

/**
 * Keeps the frame rate stable on weaker GPUs: if the average frame time stays
 * above budget, the canvas pixel ratio steps down (never below 1). It only
 * ever lowers resolution, so it can't oscillate.
 */
export function AdaptiveDpr({ budgetMs = 22, sample = 90 }: { budgetMs?: number; sample?: number }) {
  const { setDpr, viewport } = useThree();
  const acc = useRef({ total: 0, frames: 0, warm: 0 });

  useFrame((_, delta) => {
    const a = acc.current;
    // Ignore the first second (shader compile, texture upload) and hidden-tab spikes.
    if (a.warm < 60) {
      a.warm++;
      return;
    }
    if (delta > 0.25) return;
    a.total += delta * 1000;
    a.frames++;
    if (a.frames < sample) return;
    const avg = a.total / a.frames;
    a.total = 0;
    a.frames = 0;
    const current = viewport.dpr;
    if (avg > budgetMs && current > 1) setDpr(Math.max(1, Math.round((current - 0.25) * 100) / 100));
  });

  return null;
}
