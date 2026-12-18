// Procedural "buoyant words": replaces Matter.js (~25 KB gz) with ~2 KB.
// Each word is a body with position, velocity and a slight tilt. Words are released
// from below in reading order, rise (buoyancy), then a soft spring settles each one
// at its "home" slot in the sentence so the manifesto stays readable. They keep
// bobbing gently and scatter around the pointer.
// DOM-based: words stay real, selectable, accessible text.

export function floatingWords(container, {
  buoyancy = 1700, drag = 2.6, spring = 10, restitution = 0.2, bob = 5, pointerRadius = 160, release = 0.06,
} = {}) {
  const els = [...container.querySelectorAll('[data-word]')];
  let W = 0, H = 0, raf = 0, last = 0, running = false, t0 = 0;
  const ptr = { x: -1e4, y: -1e4 };
  const bodies = els.map((el, i) => ({ el, i, line: 0, x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, hx: 0, hy: 0, rot: 0, vr: 0, seed: i * 12.9898 }));

  /** Lay the words out as wrapped lines (their home slots), centred in the upper part of the stage. */
  function measure() {
    const r = container.getBoundingClientRect();
    W = r.width; H = r.height;
    for (const b of bodies) { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; }
    const gap = (bodies[0]?.h ?? 40) * 0.28, lineH = (bodies[0]?.h ?? 40) * 1.02;
    const lines = [[]]; let lw = 0;
    for (const b of bodies) {
      if (lw + b.w > W * 0.92 && lines.at(-1).length) { lines.push([]); lw = 0; }
      lines.at(-1).push(b); lw += b.w + gap;
    }
    const top = Math.max(0, (H - lines.length * lineH) * 0.32);
    lines.forEach((line, li) => {
      const width = line.reduce((a, b) => a + b.w, 0) + gap * (line.length - 1);
      let x = (W - width) / 2;
      for (const b of line) { b.hx = x; b.hy = top + li * lineH; b.line = li; x += b.w + gap; }
    });
  }
  /** Scatter words below the stage so they rise into place, in reading order. */
  function reset() {
    measure();
    t0 = performance.now() / 1000;
    for (const b of bodies) {
      // each word rises straight up through its own column, lines ordered bottom to top,
      // so no word ever passes through another on the way
      b.x = b.hx + (Math.random() - 0.5) * 24;
      b.y = H + 20 + b.line * b.h * 1.1 + Math.random() * 30;
      b.vx = 0; b.vy = -500; b.rot = (Math.random() - 0.5) * 0.25; b.vr = 0;
    }
  }
  function step(dt, t) {
    const age = t - t0;
    for (const b of bodies) {
      if (age < b.line * release * 4 + (b.i % 6) * release * 0.5) continue; // line by line, reading order
      const far = b.y - b.hy;
      if (far > 60) b.vy -= buoyancy * dt;                      // buoyant rise
      // spring toward the home slot, plus a slow bob as if suspended in water
      const by = Math.sin(t * 0.9 + b.seed) * bob, bx = Math.cos(t * 0.6 + b.seed * 1.7) * bob * 0.6;
      b.vx += (b.hx + bx - b.x) * spring * dt;
      if (far <= 60) b.vy += (b.hy + by - b.y) * spring * dt;
      b.vx -= b.vx * drag * dt; b.vy -= b.vy * drag * dt;
      b.vr += (-b.rot * 7 - b.vr * 4.5) * dt;
      // pointer scatters words; the spring brings them back
      const dx = b.x + b.w / 2 - ptr.x, dy = b.y + b.h / 2 - ptr.y, d = Math.hypot(dx, dy);
      if (d < pointerRadius && d > 0.01) { const f = (1 - d / pointerRadius) * 2600 * dt; b.vx += (dx / d) * f; b.vy += (dy / d) * f; b.vr += (dx > 0 ? 1 : -1) * 0.3 * dt; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.rot = Math.max(-0.14, Math.min(0.14, b.rot + b.vr * dt));
      if (b.x < 0) { b.x = 0; b.vx = -b.vx * restitution; }
      if (b.x + b.w > W) { b.x = W - b.w; b.vx = -b.vx * restitution; }
      if (b.y < 0) { b.y = 0; b.vy = -b.vy * restitution; }
    }
    // No word-to-word collision: words pass through each other while rising, so none can
    // block another out of its slot and the sentence always settles in reading order.
  }
  function render() {
    for (const b of bodies) b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) rotate(${b.rot.toFixed(3)}rad)`;
  }
  function loop(now) {
    // fixed 1/120 s sub-steps: stable at any frame rate, catches up after slow frames (max 0.1 s)
    let left = Math.min(0.1, (now - last) / 1000 || 0.016); last = now;
    while (left > 1e-4) { const dt = Math.min(1 / 120, left); step(dt, now / 1000); left -= dt; }
    render();
    if (running) raf = requestAnimationFrame(loop);
  }
  const onMove = e => { const r = container.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
  const onLeave = () => { ptr.x = ptr.y = -1e4; };
  // tracked on the parent so words react even when the pointer sits between them
  const host = container.parentElement || container;
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);
  const ro = new ResizeObserver(() => measure()); ro.observe(container);
  const io = new IntersectionObserver(([e]) => { e.isIntersecting ? api.play() : api.pause(); });
  io.observe(container);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const api = {
    reset,
    play() { if (running || reduced) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); },
    pause() { running = false; cancelAnimationFrame(raf); },
    destroy() { api.pause(); ro.disconnect(); io.disconnect(); host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); },
  };
  reset();
  if (reduced) container.classList.add('is-static');
  return api;
}
