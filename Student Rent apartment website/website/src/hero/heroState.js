import { CatmullRomCurve3, Vector3 } from 'three'

/**
 * Shared, mutable (non-React) state. GSAP writes it, the R3F frame loop reads it.
 * Keeping it outside React avoids re-renders at 60 fps.
 */
export const heroState = {
  scroll: 0,        // 0..1 scrubbed progress of the WHOLE pinned sequence (hero 0..0.5, Stage 2 0.5..1)
  intro: 0,         // 0..1 entrance animation progress
  velocity: 0,      // scroll velocity (px/s), used to calm pointer parallax
  pointer: { x: 0, y: 0 },   // raw normalised pointer (-1..1)
  ready: false,
}

/*
 * Camera keyframes in metres (three.js, Y-up). The building's front facade faces +Z at z = 7.7,
 * it is 14.3 m wide (x: -7.15..7.15) and 25.7 m tall. The rear is never shown.
 * The camera stays LEVEL (two-point perspective); framing uses lens shift (shiftX/shiftY,
 * fractions of the frame), exactly like an architectural photographer's shift lens.
 * hfov is the horizontal field of view in degrees (aspect-independent framing).
 */
const K = [
  // 0%   hero: front three-quarter from the right, low eye level, building on the right third
  { p: 0.0,  pos: [17.8, 1.6, 33.1],  look: [-2.0, 4.7],  hfov: 78, shift: [-0.17, 0.40] },
  // 25%  move closer, building drifts toward centre while typography exits
  { p: 0.25, pos: [13.6, 3.4, 27.0],  look: [-1.2, 5.6],  hfov: 72, shift: [-0.09, 0.33] },
  // 50%  swing toward the front facade, gaining height
  { p: 0.5,  pos: [10.4, 7.6, 25.6],  look: [-0.6, 6.4],  hfov: 64, shift: [-0.03, 0.2] },
  // 75%  closer architectural composition: balconies, railings, glazing
  { p: 0.75, pos: [8.6, 14.0, 24.6],  look: [0.0, 7.2],   hfov: 58, shift: [0.0, 0.1] },
  // 100% hero end: upper floors + roofline against the sky (Stage 2 continues from here, no cut)
  { p: 1.0,  pos: [7.8, 18.6, 25.4],  look: [0.4, 7.6],   hfov: 58, shift: [0.02, 0.14] },

  // ---- Stage 2 "Discover Your New Home" (same shot, keeps descending along the front facade) ----
  // S2 0-25%   slightly closer, settling on the right balcony stack detail
  { p: 1.25, pos: [5.6, 14.4, 20.6],  look: [3.0, 7.7],   hfov: 54, shift: [0.0, 0.05] },
  // S2 25-50%  lateral track along the facade: brick, curved balconies, windows
  { p: 1.5,  pos: [-4.8, 10.2, 19.4], look: [-3.4, 7.7],  hfov: 52, shift: [0.0, 0.03] },
  // S2 50-75%  swing back to a frontal, lower position aligned with the entrance
  { p: 1.75, pos: [-1.2, 4.4, 20.6],  look: [-0.2, 7.7],  hfov: 58, shift: [0.0, 0.07] },
  // S2 100%    threshold composition at the entrance (hand-over point for the future interior stage)
  { p: 2.0,  pos: [0.15, 1.7, 17.4],  look: [0.1, 4.3],   hfov: 62, shift: [0.0, 0.12] },
]
export const KEY_COUNT = K.length - 1   // curve parameter t = scroll * 2 / 2 → uniform spacing: hero 0..0.5, Stage 2 0.5..1

const v3 = (a) => new Vector3(...a)
export const posCurve = new CatmullRomCurve3(K.map((k) => v3(k.pos)), false, 'centripetal')
// target keeps the camera level: look point y == camera y (filled in per frame)
export const lookCurve = new CatmullRomCurve3(K.map((k) => new Vector3(k.look[0], 0, k.look[1])), false, 'centripetal')
export const lensCurve = new CatmullRomCurve3(K.map((k) => new Vector3(k.hfov, k.shift[0], k.shift[1])), false, 'centripetal')

// entrance: starts further back and slightly higher along the same line of sight
export const INTRO_OFFSET = new Vector3(9.5, 2.2, 13.5)
export const INTRO_FOV_ADD = 6

export const SUN_DIRECTION = new Vector3(-0.78, 0.42, 0.47).normalize() // golden hour, from front-left
