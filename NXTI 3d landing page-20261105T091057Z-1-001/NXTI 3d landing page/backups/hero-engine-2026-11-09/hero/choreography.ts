export type Mode = "desktop" | "compact";

/** Scroll-driven values. GSAP writes them, the render loop reads them, so React never re-renders on scroll. */
export const stage = {
  cx: 0, cy: 2.7, cz: 11.2,
  tx: 0, ty: 0.95, tz: 0,
  ry: -0.55,
  shiftX: 0, shiftY: 0,
  dark: 0,
  /** Intro: the engine settles into place while the key light comes up. */
  reveal: 0,
  /** Scroll: rings separate along the flow axis and the outer stages draw back. */
  engage: 0,
  /** Brightness of the emerald signal paths. */
  signal: 0,
  /** 0 when the visitor prefers reduced motion: no idle movement or parallax. */
  motion: 1,
  parallax: 1,
  // Read by the laptop scene kept for a later section.
  panels: 0,
  path: 0,
  lid: 0,
};

type Key = Pick<typeof stage, "cx" | "cy" | "cz" | "tx" | "ty" | "tz" | "ry" | "shiftX" | "shiftY">;

export const keys: Record<Mode, [Key, Key, Key, Key]> = {
  desktop: [
    { cx: 0, cy: 2.6, cz: 10.2, tx: 0, ty: 0.98, tz: 0, ry: -0.55, shiftX: 0.18, shiftY: 0.02 },
    { cx: 0, cy: 2.4, cz: 9.4, tx: 0, ty: 1.0, tz: 0, ry: -0.64, shiftX: 0.18, shiftY: 0.02 },
    { cx: 0.25, cy: 1.85, cz: 6.6, tx: 0, ty: 1.1, tz: 0, ry: -1.02, shiftX: 0.06, shiftY: 0 },
    { cx: 0.15, cy: 1.42, cz: 4.7, tx: 0, ty: 1.18, tz: 0, ry: -1.3, shiftX: 0, shiftY: 0 },
  ],
  compact: [
    { cx: 0, cy: 3.5, cz: 21, tx: 0, ty: 0.9, tz: 0, ry: -0.72, shiftX: 0, shiftY: 0.24 },
    { cx: 0, cy: 3.3, cz: 19.8, tx: 0, ty: 0.92, tz: 0, ry: -0.8, shiftX: 0, shiftY: 0.24 },
    { cx: 0.2, cy: 2.2, cz: 10.5, tx: 0, ty: 1.08, tz: 0, ry: -1.08, shiftX: 0, shiftY: 0.05 },
    { cx: 0.1, cy: 1.5, cz: 7.2, tx: 0, ty: 1.18, tz: 0, ry: -1.32, shiftX: 0, shiftY: 0 },
  ],
};
