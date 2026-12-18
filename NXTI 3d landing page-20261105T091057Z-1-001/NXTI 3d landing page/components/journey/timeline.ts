import gsap from "gsap";
import { DONE, jr } from "./state";
import { ROLE_AT, WORLD } from "./path";

/** Scroll length of the hand-off and the five-scene journey, in viewports. */
export const JOURNEY = { desktop: 10.4, compact: 10.4 * 0.85 };

/** Where each scene begins, in desktop journey units. Shared with the navbar, so links land on a scene that is ready. */
export const STAGE_AT = [1.6, 3.0, 4.6, 7.25, 8.75];

const TURN = Math.PI * 2;

/** Camera framings: where the camera sits and what it looks at. Scene 3 is a follow shot computed in the scene. */
const SHOTS = {
  /** Scene 1: a three-quarter product shot of the sender phone, centre-right, leaving the left for the copy. */
  sender: { cx: -2.15, cy: 0.55, cz: 7.3, tx: -1.3, ty: 0.12, tz: 0 },
  /** Scene 1 settles a little closer while it holds, so the shot is never quite still. */
  senderHold: { cx: -2.0, cy: 0.5, cz: 6.85, tx: -1.25, ty: 0.1, tz: 0 },
  /** Scene 2: close to the display, the coin large in the foreground. */
  coin: { cx: -2.4, cy: 0.5, cz: 5.2, tx: -1.1, ty: 0.15, tz: 0.6 },
  /** Scene 4: the receiver, centre-right, as the camera arrives at the end of the pathway. */
  // About 7 units out: the phone fills roughly three quarters of the frame height and sits at about 73% across.
  receiver: { cx: WORLD.b.x - 2.6, cy: 0.55, cz: WORLD.b.z + 6.7, tx: WORLD.b.x - 1.5, ty: 0.1, tz: WORLD.b.z },
  /** Scene 5: pulled back so both phones sit together on the right, with the coin between and above them. */
  final: { cx: 7.35, cy: 0.9, cz: -2.2, tx: 7.3, ty: 0.12, tz: WORLD.b.z },
};

/** The camera's angle onto the coin in scene 2, so its face, and the wordmark, point straight at the viewer. */
const FACE_SCENE2 = -0.39;
const FACE_FINAL = -0.15;

/**
 * Appends the hand-off and the five-scene journey to The Challenge's own scrubbed timeline, so one scroll position
 * drives the whole sequence, forwards and backwards. Every value is a tween on `jr`, so nothing fights over transforms.
 */
export function addJourney(tl: gsap.core.Timeline, wide: boolean, start: number) {
  const k = wide ? 1 : JOURNEY.compact / JOURNEY.desktop;
  const x = (n: number) => start + n * k;
  const d = (n: number) => n * k;
  const shot = (name: keyof typeof SHOTS, at: number, duration: number, ease = "power2.inOut") =>
    tl.to(jr, { ...SHOTS[name], duration: d(duration), ease }, x(at));

  const scenes = gsap.utils.toArray<HTMLElement>("[data-step]");
  const rails = gsap.utils.toArray<HTMLElement>("[data-rail]");

  // ---- Hand-off: The Challenge's chrome leaves, the four coins fold back into one, and the backdrop warms to ivory.
  tl.to("[data-closing]", { autoAlpha: 0, y: -14, duration: d(0.3), ease: "power1.in" }, x(0.3))
    .to(jr, { lStack: 0, duration: d(0.25), ease: "none" }, x(0.3))
    .to(jr, { spread: 0, duration: d(0.6), ease: "power2.inOut" }, x(0.4))
    .to("[data-glow]", { opacity: 0, duration: d(1), ease: "sine.inOut" }, x(0.6))
    .to("[data-sol-bg]", { autoAlpha: 1, duration: d(1), ease: "sine.inOut" }, x(0.7))
    .to("[data-sol-scrim]", { autoAlpha: 1, duration: d(0.8), ease: "sine.inOut" }, x(0.95))
    .to(jr, { warm: 1, duration: d(0.9), ease: "sine.inOut" }, x(1.0))
    .to(jr, { parallax: 0.45, duration: d(1), ease: "none" }, x(0.6));

  // A dolly from The Challenge's framing to the sender phone while it rises and turns into its three-quarter pose.
  // The coin settles into its display on the way: the payment begins on the device.
  shot("sender", 0.6, 1.2);
  tl.to(jr, { a: 1, duration: d(1.15), ease: "power3.out" }, x(0.7))
    .to(jr, { aRy: -0.45, duration: d(1.4), ease: "power2.out" }, x(0.7))
    .to(jr, { scale: 0.12, rx: 0, rz: 0, duration: d(0.55), ease: "power2.inOut" }, x(0.6))
    .to(jr, { px: 0.05, py: 0.15, pz: 0.25, duration: d(0.85), ease: "power1.inOut" }, x(0.65))
    .to(jr, { coin: 0, duration: d(0.2), ease: "none" }, x(1.35))
    .to("[data-sol-note]", { autoAlpha: 1, duration: d(0.3), ease: "none" }, x(1.5))
    .to("[data-rail-wrap]", { autoAlpha: 1, duration: d(0.3), ease: "none" }, x(1.45));

  // One scene's copy at a time. Each holds for most of its scene and leaves before the next arrives.
  STAGE_AT.forEach((at, i) => {
    tl.to(scenes[i], { autoAlpha: 1, y: 0, duration: d(0.35), ease: "power2.out" }, x(at)).to(rails[i], { "--on": 1, duration: d(0.25), ease: "none" }, x(at));
    if (i > 0) tl.to(rails[i - 1], { "--on": 0.45, duration: d(0.25), ease: "none" }, x(at));
    if (i < STAGE_AT.length - 1) tl.to(scenes[i], { autoAlpha: 0, y: -18, duration: d(0.25), ease: "power1.in" }, x(STAGE_AT[i + 1] - 0.28));
  });

  // A role lights as the coin reaches it, then steps back once the coin moves on.
  const role = (i: number, at: number) => {
    tl.to(jr, { [`n${i}`]: 1, duration: d(0.25), ease: "power2.out" }, x(at));
    if (i > 0) tl.to(jr, { [`n${i - 1}`]: DONE, duration: d(0.25), ease: "power1.inOut" }, x(at));
  };

  // ---- 01 Every payment begins somewhere: the shot settles in slowly; the confirm button is pressed.
  shot("senderHold", 1.8, 1.25, "none");
  tl.to(jr, { lA: 1, duration: d(0.3), ease: "none" }, x(1.75)).to(jr, { tap: 1, duration: d(0.6), ease: "none" }, x(2.2));

  // ---- 02 From payment to possibility: the phone tilts back, the camera moves in to the display, and the NxtFi
  // coin rises out of it, turning a half-turn into a large foreground position with its face toward the viewer.
  shot("coin", 3.0, 1.05);
  tl.to(jr, { lA: 0, duration: d(0.25), ease: "none" }, x(3.0))
    .to(jr, { aRx: -0.2, aRy: -0.28, duration: d(1.0), ease: "power2.inOut" }, x(3.0))
    .set(jr, { px: 0.05, py: 0.15, pz: 0.12, scale: 0.06, rx: 0, ry: -Math.PI + FACE_SCENE2, rz: 0 }, x(3.05))
    .to(jr, { coin: 1, duration: d(0.2), ease: "none" }, x(3.1))
    // Out of the display toward the camera, landing in front of the phone at about 62% across the frame.
    .to(jr, { px: -1.19, py: 0.28, pz: 2.23, scale: 0.32, duration: d(1.0), ease: "power3.out" }, x(3.1))
    .to(jr, { ry: -TURN + FACE_SCENE2, rx: -0.06, duration: d(0.95), ease: "power2.inOut" }, x(3.15))
    .to(jr, { shine: 1, duration: d(0.7), ease: "none" }, x(3.75));

  // ---- 03 One journey, coordinated across networks: the camera hands over to a follow shot behind the coin and
  // travels with it along the pathway, past the payment, conversion and NxtFi nodes at their varying depths.
  const travel = { from: 0.035, to: ROLE_AT[2] + 0.045, start: 4.75, end: 7.1 };
  const when = (u: number) => travel.start + ((u - travel.from) / (travel.to - travel.from)) * (travel.end - travel.start);
  tl.set(jr, { shine: 0, at: travel.from, trail: travel.from }, x(4.55))
    .to(jr, { path: 1, duration: d(0.5), ease: "sine.out" }, x(4.4))
    .to(jr, { follow: 1, duration: d(0.85), ease: "power2.inOut" }, x(4.6))
    .to(jr, { onPath: 1, duration: d(0.75), ease: "power2.inOut" }, x(4.6))
    .to(jr, { scale: 0.15, rx: 0, duration: d(0.8), ease: "power2.inOut" }, x(4.6))
    .to(jr, { at: travel.to, trail: travel.to, duration: d(travel.end - travel.start), ease: "none" }, x(travel.start))
    // Keeps its face, and the wordmark, toward the following camera, with a slow sway rather than a spin.
    .to(jr, { ry: -TURN - 0.09, duration: d(0.8), ease: "power2.inOut" }, x(4.6))
    .to(jr, { ry: -TURN + 0.22, rz: -0.06, duration: d(1.7), ease: "sine.inOut" }, x(5.4));
  // Each role lights while its node is still ahead of the coin, so its label is in view as the coin approaches it.
  role(0, when(ROLE_AT[0]) - 0.3);
  role(1, when(ROLE_AT[1]) - 0.45);
  role(2, when(ROLE_AT[2]) - 0.45);
  // Once the sender is behind the camera, it is moved, unseen, to its place in the closing shot.
  tl.set(jr, { a: 0, aMove: 1, aRx: 0, aRy: 0.24, sent: 1 }, x(when(0.36)));

  // ---- 04 Delivered in local currency: the receiver emerges from depth and turns to face the camera as it
  // arrives. The cut from the follow shot to the receiver framing happens while the follow shot fully owns the
  // camera, so the blend never swings backward through the scene.
  tl.to(jr, { b: 1, duration: d(1.1), ease: "power3.out" }, x(6.95))
    .set(jr, SHOTS.receiver, x(7.2))
    .to(jr, { follow: 0, duration: d(1.0), ease: "power2.inOut" }, x(7.25))
    .to(jr, { bRy: -0.37, duration: d(1.25), ease: "power2.inOut" }, x(7.1))
    .to(jr, { at: 0.975, trail: 1, duration: d(0.85), ease: "power1.inOut" }, x(7.25))
    .to(jr, { lB: 1, duration: d(0.3), ease: "none" }, x(7.7))
    // The coin is a symbol of the orchestrated payment, so it resolves at the receiver into the payout itself.
    .to(jr, { coin: 0, scale: 0.09, duration: d(0.3), ease: "power1.in" }, x(8.05))
    .to(jr, { pulse: 1, duration: d(0.75), ease: "power1.out" }, x(8.05))
    .to(jr, { received: 1, duration: d(0.4), ease: "power1.inOut" }, x(8.2));
  // The payout node lights as the coin, now on its final approach, reaches it.
  role(3, 7.25 + ((ROLE_AT[3] - travel.to) / (0.975 - travel.to)) * 0.85 - 0.1);

  // ---- 05 Bringing every payment layer together: the camera pulls back; the sender rises in beside the receiver,
  // already showing the payment sent; the NxtFi coin settles between and above them, face to the viewer.
  shot("final", 8.75, 1.3);
  tl.to(jr, { lB: 0, duration: d(0.2), ease: "none" }, x(8.75))
    .to(jr, { bRy: -0.3, duration: d(1.2), ease: "power2.inOut" }, x(8.75))
    .to(jr, { a: 1, duration: d(1.1), ease: "power3.out" }, x(8.85))
    .set(jr, { onPath: 0, px: WORLD.top.x, py: WORLD.top.y - 0.35, pz: WORLD.top.z, scale: 0.13, rx: -0.04, ry: -TURN * 2 + FACE_FINAL - 0.35 }, x(8.95))
    .to(jr, { coin: 1, py: WORLD.top.y, scale: 0.27, duration: d(0.8), ease: "power2.out" }, x(9.05))
    .to(jr, { ry: -TURN * 2 + FACE_FINAL + 0.3, duration: d(1.3), ease: "sine.inOut" }, x(9.05))
    // The coin alone is the connection now; the pathway steps back so nothing crosses the phones.
    .to(jr, { n3: DONE, path: 0, duration: d(0.6), ease: "sine.inOut" }, x(8.8))
    .to(jr, { pulse: 0, duration: d(0.01), ease: "none" }, x(8.9))
    .to(jr, { lA: 1, lB: 1, duration: d(0.35), ease: "none" }, x(9.5));

  tl.to({}, { duration: 0 }, x(JOURNEY.desktop));
  return k;
}
