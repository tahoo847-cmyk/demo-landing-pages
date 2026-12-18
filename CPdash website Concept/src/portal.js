/*
 * Shared handle to the ONE Spline portal (hero scene). main.js registers the
 * hero's Application/canvas here; Section 9 borrows the same canvas by moving
 * it into its own stage, so there is a single WebGL context and a single
 * scene download for the whole page.
 */
export const portal = {
  app: null,        // @splinetool/runtime Application (hero)
  canvas: null,     // the hero <canvas>
  home: null,       // the hero container the canvas lives in
  mode: 'hero',     // 'hero' | 'final'
  final: { zoom: 11, px: 0, py: 0 }, // camera state used while in Section 9
  apply: () => {},  // re-applies the camera (set by main.js)

  enterFinal(container) {
    if (!this.canvas || this.mode === 'final') return;
    container.appendChild(this.canvas);
    this.mode = 'final';
    this.app?.play?.();
    this.apply();
  },
  exitFinal() {
    if (!this.canvas || this.mode === 'hero') return;
    this.home.appendChild(this.canvas);
    this.mode = 'hero';
    this.app?.stop?.(); // hero's own trigger resumes rendering when it re-enters
    this.apply();
  },
};
