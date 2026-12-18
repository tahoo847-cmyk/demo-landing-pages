// Shared mutable motion state (written by GSAP/pointer, read in the render loop — no React re-renders)
export const motion = {
  scroll: 0, // 0 → 1 across the pinned hero
  intro: 0, // 0 → 1 on load
  mx: 0, // pointer, -1 → 1
  my: 0,
}

// DOM measurements the 3D layout fits around (px, relative to the hero)
export const ui = { copyTop: 0, copyRight: 0, navBottom: 84, pill: 0 }
