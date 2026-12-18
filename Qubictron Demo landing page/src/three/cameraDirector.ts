import * as THREE from 'three';
import { EARTH_CALIBRATION, JOURNEY } from '../config/earthAsset';

/**
 * Camera director — a tiny, framework-free state machine that owns every
 * camera move in the hero. React components only *read* from it each frame.
 *
 * A "shot" is the full description of a framing: an orbit around a target
 * (distance / azimuth / elevation), lens (fov) and a projection shift.
 *
 * Layers, evaluated every frame:
 *   1. base shot   — the time-based opening intro, then the centred hero framing
 *   2. scroll      — `scroll` (0→1, set by ScrollTrigger) blends the base shot
 *                    into the approach shot that frames JOURNEY.target, while the
 *                    globe's spin is steered so that location turns to face us
 *   3. transition  — `goTo()` tweens, reserved for the Section 02 hand-off
 *
 * Everything in layer 2 is a pure function of `scroll` (plus the very slow free
 * spin), so scrolling back up restores the exact same frames.
 */

export type Shot = {
  distance: number;
  azimuth: number; // radians around +Y, 0 = camera on +Z
  elevation: number; // radians above the equatorial plane
  fov: number;
  shiftX: number; // fraction of viewport width, + moves subject right
  shiftY: number; // fraction of viewport height, + moves subject down
  target: THREE.Vector3;
};

export type Phase = 'loading' | 'intro' | 'hero' | 'transition';
export type Easing = (t: number) => number;

export const ease = {
  linear: (t: number) => t,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  outQuart: (t: number) => 1 - Math.pow(1 - t, 4),
  /** Slow start, long graceful settle — the "cinematic" curve. */
  cinematic: (t: number) => {
    const a = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const b = 1 - Math.pow(1 - t, 5);
    return a * 0.45 + b * 0.55;
  },
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const remap = (a: number, b: number, v: number) => clamp01((v - a) / (b - a));

/** Intro timeline (seconds). Every layer derives its fade from these. */
export const INTRO = {
  duration: 6.2,
  stars: [0.0, 2.6] as const,
  nebula: [0.5, 3.8] as const,
  sun: [0.9, 4.6] as const,
  sunSweep: [0.6, 5.6] as const,
  atmosphere: [1.3, 4.9] as const,
  dust: [2.0, 5.0] as const,
  /** When the DOM copy starts revealing. */
  content: 2.6,
};

/**
 * Scroll timeline, as fractions of the hero's scroll distance (0→1).
 * DOM layers (HeroSection) and the camera both read these, so text, focus and
 * zoom stay locked together.
 */
export const SCROLL = {
  text: [0.0, 0.2] as const, // heading / copy / CTA fade out
  overlay: [0.0, 0.32] as const, // dark readability scrim lifts
  focus: [0.04, 0.42] as const, // background blur → sharp
  camera: [0.06, 1.0] as const, // approach toward JOURNEY.target
  aim: [0.08, 0.8] as const, // globe spin steered to face the target
  parallax: [0.0, 0.25] as const, // cursor parallax fades out (stable approach)
};

/**
 * Whole-journey timeline (0→1 over the hero's full scroll track).
 * [0, spaceEnd]  Section 01 — exactly the existing SCROLL mapping, rescaled
 * dive          camera keeps descending toward JOURNEY.target, into cloud haze
 * switchAt      haze is opaque → the ocean world replaces space (no cut visible)
 * hazeOut       the camera breaks through the cloud base above the ocean
 * ocean         descent and approach to the cargo ship; sequence ends at 1
 */
// Stages were authored on a 765vh track; the container story (520vh) is
// appended, so earlier stages are rescaled and play exactly as before.
const S = 765 / 1285;
export const STAGES = {
  spaceEnd: 0.34 * S,
  dive: [0.34 * S, 0.47 * S] as const,
  hazeIn: [0.405 * S, 0.47 * S] as const,
  switchAt: 0.47 * S,
  hazeOut: [0.47 * S, 0.6 * S] as const,
  ocean: [0.47 * S, 1.0 * S] as const,
  story: [1.0 * S, 1.0] as const,
};

/**
 * Container story timeline, as fractions of STAGES.story (0→1).
 * Windows are [fadeInStart, fadeInEnd] or [in0, in1, out0, out1].
 */
export const STORY = {
  approach: [0.0, 0.22] as const, // camera: ship → container stacks
  reframe: [0.22, 0.42] as const, // camera: stacks → product shot of the lifted container
  message1: [0.08, 0.16, 0.26, 0.32] as const, // "Every Container Has a Story."
  highlight: [0.2, 0.27, 0.8, 0.88] as const, // the one container glows
  lift: [0.24, 0.4, 0.76, 0.86] as const, // rises out of the stack … and settles back
  card: [0.4, 0.5, 0.73, 0.79] as const, // liquid-glass shipment panel
  alert: 0.52, // card switches to the delay-predicted state
  labels: [0.58, 0.7, 0.73, 0.79] as const, // three intelligence layers (staggered)
  widen: [0.74, 1.0] as const, // camera: pull back to the whole ship
  fleet: [0.8, 0.92] as const, // markers across many containers
  message2: [0.86, 0.94] as const, // "One Intelligent Platform. Every Shipment Connected."
};

/** Highlighted container (ship frame, metres) — top-tier, outboard row, mid-forward bay. */
export const HIGHLIGHT = { x: 42.5, z: 14.5, length: 13.4, width: 2.5, height: 2.75 };

/**
 * Where the lifted container floats, relative to its slot: ~1.6 container
 * heights up (clear gap beneath), and outboard past the hull edge toward the
 * camera, so it hangs against open ocean instead of the stack. Kept level.
 */
export const LIFT = { offset: new THREE.Vector3(2.0, 4.6, 5.2), yaw: 0 };

const LIFTED = new THREE.Vector3(HIGHLIGHT.x, 16.4, HIGHLIGHT.z).add(LIFT.offset);

const STORY_CAM = [
  // K1: approach — the stacks, with the selected container still in its slot
  { pos: new THREE.Vector3(90, 36, 76), tgt: new THREE.Vector3(HIGHLIGHT.x, 17, HIGHLIGHT.z), fov: 30 },
  // K2: product shot — three-quarter, slightly above the container, ~29 m away;
  // target offset to camera-right so the container sits left of centre and
  // the glass panel has the right half.
  // Eye-line just above the container so the gap beneath it reads clearly.
  { pos: LIFTED.clone().add(new THREE.Vector3(19.5, 2.6, 28.5)), tgt: LIFTED.clone().add(new THREE.Vector3(4.4, -1.2, -3.0)), fov: 30 },
  // K2b: imperceptible push-in while the panel is read
  { pos: LIFTED.clone().add(new THREE.Vector3(18.8, 2.5, 27.5)), tgt: LIFTED.clone().add(new THREE.Vector3(4.4, -1.2, -3.0)), fov: 30 },
  // K3: wide, high three-quarter — the whole ship and its stacks
  { pos: new THREE.Vector3(250, 150, 330), tgt: new THREE.Vector3(-5, 12, 0), fov: 40 },
];

/** How close (globe radii) the dive gets before the haze fully covers it. */
const DIVE_DISTANCE = 1.075;

export type World = 'space' | 'ocean';

/** Ocean-world camera path (metres; ship at origin, bow +X). */
const OCEAN_PATH = {
  positions: new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(40, 1500, 90), // high above, looking down — continues the orbital view
      new THREE.Vector3(470, 520, 560), // swinging out as we descend
      new THREE.Vector3(430, 120, 420),
      new THREE.Vector3(330, 34, 300), // final: low front-quarter, horizon in frame
    ],
    false,
    'centripetal',
  ),
  targets: new THREE.CatmullRomCurve3(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(-4, 8, 0), new THREE.Vector3(-18, 17, 0)],
    false,
    'centripetal',
  ),
  fov: [44, 36] as const,
};

export type OceanCamera = { position: THREE.Vector3; target: THREE.Vector3; fov: number };

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function lerpShot(a: Shot, b: Shot, t: number, out: Shot): Shot {
  out.distance = lerp(a.distance, b.distance, t);
  out.azimuth = lerpAngle(a.azimuth, b.azimuth, t);
  out.elevation = lerp(a.elevation, b.elevation, t);
  out.fov = lerp(a.fov, b.fov, t);
  out.shiftX = lerp(a.shiftX, b.shiftX, t);
  out.shiftY = lerp(a.shiftY, b.shiftY, t);
  out.target.lerpVectors(a.target, b.target, t);
  return out;
}

export function cloneShot(s: Shot): Shot {
  return { ...s, target: s.target.clone() };
}

const HERO_FOV = 34;

/**
 * Centred hero framing (desktop). The globe sits dead-centre behind the copy,
 * its disc slightly taller than the viewport so it reads as an immersive
 * background rather than an object beside the text.
 */
export function heroShot(aspect: number): Shot {
  const halfTan = Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2));
  // Size by the limiting viewport dimension. `fill` = disc radius / half-viewport.
  const fill = 1.04;
  const limitingHalfTan = aspect >= 1 ? halfTan : halfTan * aspect;
  // Perspective-correct: silhouette angular radius = asin(1/d).
  const distance = 1 / Math.sin(Math.atan(fill * limitingHalfTan));
  return { distance, azimuth: 0, elevation: 0.1, fov: HERO_FOV, shiftX: 0, shiftY: 0, target: new THREE.Vector3() };
}

/** Opening shot: further out, drifted off-axis — the camera eases in from here. */
function introStartShot(hero: Shot): Shot {
  return {
    ...cloneShot(hero),
    distance: hero.distance * 1.5,
    azimuth: hero.azimuth + 0.38,
    elevation: hero.elevation + 0.18,
    fov: hero.fov - 4,
  };
}

/** Unit-sphere position for a lat/lon (degrees), in the globe's local frame. */
export function latLonToLocal(latDeg: number, lonDeg: number, out = new THREE.Vector3()) {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  return out.set(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
}

/** The fixed tilt applied above the spin group (axial tilt + slight forward lean). */
export const GLOBE_TILT = new THREE.Euler(0.08, 0, -EARTH_CALIBRATION.axialTilt);
const tiltQuat = new THREE.Quaternion().setFromEuler(GLOBE_TILT);

/** Spin (rad, excluding longitudeOffset) at which `lonDeg` faces the camera's home azimuth. */
function spinFacing(lonDeg: number) {
  const phiLocal = THREE.MathUtils.degToRad(lonDeg - EARTH_CALIBRATION.longitudeAtPlusZ);
  return -phiLocal - EARTH_CALIBRATION.longitudeOffset;
}

/** World-space unit direction of a lat/lon for a given total spin angle. */
function locationDirWorld(latDeg: number, lonDeg: number, spin: number, out: THREE.Vector3) {
  latLonToLocal(latDeg, lonDeg - EARTH_CALIBRATION.longitudeAtPlusZ, out);
  out.applyAxisAngle(THREE.Object3D.DEFAULT_UP, spin + EARTH_CALIBRATION.longitudeOffset);
  return out.applyQuaternion(tiltQuat).normalize();
}

type Tween = {
  from: Shot;
  to: Shot;
  start: number;
  duration: number;
  easing: Easing;
  resolve: () => void;
};

const tmpDir = new THREE.Vector3();

class CameraDirector {
  phase: Phase = 'loading';
  /** Seconds since the intro began; Infinity once skipped. */
  introTime = 0;
  /** Free globe spin (rad/s). */
  spinSpeed = 0.032;
  /** Accumulated free spin angle. */
  spinAngle = 0;
  /** Section 01 scroll progress, 0→1 (derived from `journey`). */
  scroll = 0;
  /** Whole-journey progress, 0→1 (written by ScrollTrigger). */
  journey = 0;
  /** Ocean simulation clock (s). Runs continuously so waves never pause. */
  oceanTime = 0;
  /** The spinning globe node (set by <Earth/>), needed to aim at lat/lon. */
  globe: THREE.Object3D | null = null;

  private aspect = 16 / 9;
  private hero: Shot = heroShot(16 / 9);
  private base: Shot = cloneShot(this.hero);
  private approach: Shot = cloneShot(this.hero);
  private shot: Shot = cloneShot(this.hero);
  private introFrom: Shot = introStartShot(this.hero);
  private introStart = -1;
  private tween: Tween | null = null;
  private listeners = new Set<(p: Phase) => void>();

  get current(): Shot {
    return this.shot;
  }

  /** Spin to apply to the globe: free spin, steered toward the target while scrolling. */
  get globeSpin(): number {
    const free = this.spinAngle;
    const k = ease.inOutSine(remap(SCROLL.aim[0], SCROLL.aim[1], this.scroll));
    if (k <= 0) return free;
    return lerpAngle(free, spinFacing(JOURNEY.target.lon), k);
  }

  /** Which world is rendered. Switches only while the haze is fully opaque. */
  get world(): World {
    return this.journey >= STAGES.switchAt ? 'ocean' : 'space';
  }

  /** Cloud-haze opacity (0→1→0) bridging the Earth dive and the ocean reveal. */
  get haze(): number {
    if (this.journey < STAGES.switchAt) return smoothstep(STAGES.hazeIn[0], STAGES.hazeIn[1], this.journey);
    return 1 - smoothstep(STAGES.hazeOut[0], STAGES.hazeOut[1], this.journey);
  }

  /** Container-story progress, 0→1. */
  get story(): number {
    return remap(STAGES.story[0], STAGES.story[1], this.journey);
  }

  /** Ocean-world camera for the current journey position. */
  oceanCamera(out: OceanCamera): OceanCamera {
    if (this.journey > STAGES.ocean[1]) return this.storyCamera(out);
    const o = remap(STAGES.ocean[0], STAGES.ocean[1], this.journey);
    // Quick to leave the cloud base, long graceful settle onto the ship.
    const u = ease.outCubic(o) * 0.65 + ease.inOutCubic(o) * 0.35;
    OCEAN_PATH.positions.getPoint(u, out.position);
    OCEAN_PATH.targets.getPoint(u, out.target);
    out.fov = lerp(OCEAN_PATH.fov[0], OCEAN_PATH.fov[1], ease.inOutSine(o));
    return out;
  }

  /** Story camera: ship-reveal end → container close-up → slow drift → wide. */
  private storyCamera(out: OceanCamera): OceanCamera {
    const s = this.story;
    const k0: (typeof STORY_CAM)[number] = { pos: OCEAN_PATH.positions.getPoint(1), tgt: OCEAN_PATH.targets.getPoint(1), fov: OCEAN_PATH.fov[1] };
    const [k1, k2, k2b, k3] = STORY_CAM;
    let a = k0;
    let b = k1;
    let t = ease.inOutCubic(remap(STORY.approach[0], STORY.approach[1], s));
    if (s > STORY.widen[0]) {
      a = k2b;
      b = k3;
      t = ease.inOutCubic(remap(STORY.widen[0], STORY.widen[1], s));
    } else if (s > STORY.reframe[1]) {
      a = k2;
      b = k2b;
      t = ease.inOutSine(remap(STORY.reframe[1], STORY.widen[0], s));
    } else if (s > STORY.approach[1]) {
      a = k1;
      b = k2;
      t = ease.inOutCubic(remap(STORY.reframe[0], STORY.reframe[1], s));
    }
    out.position.lerpVectors(a.pos, b.pos, t);
    out.target.lerpVectors(a.tgt, b.tgt, t);
    out.fov = lerp(a.fov, b.fov, t);
    return out;
  }

  /** 0→1 progress helpers for scroll-linked layers. */
  scrollPhase(window: readonly [number, number]) {
    return remap(window[0], window[1], this.scroll);
  }

  subscribe(fn: (p: Phase) => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private setPhase(p: Phase) {
    if (this.phase === p) return;
    this.phase = p;
    this.listeners.forEach((fn) => fn(p));
  }

  setAspect(aspect: number) {
    if (Math.abs(aspect - this.aspect) < 1e-3) return;
    this.aspect = aspect;
    this.hero = heroShot(aspect);
    this.introFrom = introStartShot(this.hero);
    if (this.phase === 'hero' || this.phase === 'loading') this.base = cloneShot(this.hero);
  }

  /** Begin the opening sequence. With reduced motion, jump to the final frame. */
  startIntro(now: number, reducedMotion: boolean) {
    if (this.phase !== 'loading') return;
    if (reducedMotion) {
      this.introTime = Infinity;
      this.base = cloneShot(this.hero);
      this.setPhase('hero');
      return;
    }
    this.introStart = now;
    this.base = cloneShot(this.introFrom);
    this.setPhase('intro');
  }

  /** Generic animated move to any shot — for the Section 02 hand-off. */
  goTo(to: Shot, duration: number, easing: Easing = ease.cinematic): Promise<void> {
    this.tween?.resolve();
    return new Promise((resolve) => {
      this.tween = { from: cloneShot(this.shot), to: cloneShot(to), start: -1, duration, easing, resolve };
      this.setPhase('transition');
    });
  }

  /**
   * Shot framing JOURNEY.target from `distance`, with the globe at its
   * target-facing spin. This is where Section 01 ends and Section 02 begins.
   */
  approachShot(distance = JOURNEY.endDistance, out: Shot = cloneShot(this.hero)): Shot {
    const { lat, lon } = JOURNEY.target;
    locationDirWorld(lat, lon, spinFacing(lon), tmpDir);
    out.distance = distance;
    out.azimuth = Math.atan2(tmpDir.x, tmpDir.z);
    out.elevation = Math.asin(THREE.MathUtils.clamp(tmpDir.y, -1, 1));
    out.fov = JOURNEY.endFov;
    out.shiftX = 0;
    out.shiftY = 0;
    out.target.set(0, 0, 0);
    return out;
  }

  /** Shot that frames any lat/lon at the *current* globe orientation. */
  shotForLocation(latDeg: number, lonDeg: number, distance: number): Shot {
    locationDirWorld(latDeg, lonDeg, this.globeSpin, tmpDir);
    return {
      distance,
      azimuth: Math.atan2(tmpDir.x, tmpDir.z),
      elevation: Math.asin(THREE.MathUtils.clamp(tmpDir.y, -1, 1)),
      fov: this.hero.fov,
      shiftX: 0,
      shiftY: 0,
      target: new THREE.Vector3(),
    };
  }

  update(now: number, dt: number): Shot {
    // 1. Base (time-driven) shot.
    if (this.phase === 'intro') {
      this.introTime = now - this.introStart;
      const t = clamp01(this.introTime / INTRO.duration);
      lerpShot(this.introFrom, this.hero, ease.cinematic(t), this.base);
      if (t >= 1) this.setPhase('hero');
    } else if (this.phase === 'hero') {
      lerpShot(this.base, this.hero, 1 - Math.exp(-dt * 4), this.base); // responsive changes
    }

    // 2. Scroll-driven approach, layered on top; the dive continues it toward the surface.
    const dive = ease.inOutSine(remap(STAGES.dive[0], STAGES.dive[1], this.journey));
    this.approachShot(lerp(JOURNEY.endDistance, DIVE_DISTANCE, dive), this.approach);
    this.approach.fov = lerp(JOURNEY.endFov, JOURNEY.endFov + 6, dive); // slight widening sells the speed
    const k = ease.inOutCubic(this.scrollPhase(SCROLL.camera));
    lerpShot(this.base, this.approach, k, this.shot);

    // 3. Explicit transitions override everything.
    if (this.phase === 'transition' && this.tween) {
      const tw = this.tween;
      if (tw.start < 0) tw.start = now;
      const t = clamp01((now - tw.start) / tw.duration);
      lerpShot(tw.from, tw.to, tw.easing(t), this.shot);
      if (t >= 1) {
        this.tween = null;
        tw.resolve();
      }
    }

    this.spinAngle += this.spinSpeed * dt;
    this.oceanTime += dt;
    return this.shot;
  }

  /** 0→1 fade for an intro window, 1 when intro skipped/finished. */
  fade(window: readonly [number, number]) {
    if (this.phase === 'loading') return 0;
    return smoothstep(window[0], window[1], this.introTime);
  }
}

export const director = new CameraDirector();

if (import.meta.env.DEV) {
  // Handy for art-direction tweaks from the console.
  (window as unknown as { __director: CameraDirector }).__director = director;
}
