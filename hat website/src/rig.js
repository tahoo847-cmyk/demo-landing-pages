// Shared mutable state: GSAP ScrollTrigger writes targets, the R3F frame loop eases toward them.
export const rig = {
  rotY: 0,
  rotX: 0.38,
  rotZ: 0,
  posX: 0,
  posY: 0,
  camZ: 7.6,
  idle: 1,
  // hero landing: 0 = free-floating, 1 = seated on the model's head anchor
  seat: 0,
  // world-unit offset above the head anchor while landing / lifting
  hover: 0.9,
};

export const pointer = { x: 0, y: 0 };
export const loop = { paused: false };
