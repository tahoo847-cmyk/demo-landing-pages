/**
 * Real asset loading for the preloader.
 *
 * Every entry is one unit of progress: the display font, the document's own
 * `load` event (stylesheets, scripts, images in markup) and each URL in
 * `assets`. `onProgress` receives 0 → 1 as they settle. A failed asset still
 * counts as settled so one 404 can never trap the visitor on the loader.
 */

const FONT_TIMEOUT_MS = 4000;

const timeout = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function whenFontReady(font) {
  if (!document.fonts?.load) return Promise.resolve();
  return Promise.race([document.fonts.load(font, '0123456789°CPDASH AI'), timeout(FONT_TIMEOUT_MS)]).catch(
    () => {},
  );
}

function whenWindowLoaded() {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
}

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = url;
  });
}

function loadUrl(url) {
  if (/\.(png|jpe?g|webp|avif|gif|svg)(\?.*)?$/i.test(url)) return loadImage(url);
  return fetch(url)
    .then((res) => res.arrayBuffer())
    .catch(() => {});
}

/** Dev aid: `?simulateLoad=3000` adds a fake asset that takes that long. */
function simulatedTasks() {
  if (!import.meta.env.DEV) return [];
  const ms = Number(new URLSearchParams(window.location.search).get('simulateLoad'));
  if (!ms) return [];
  // Split in three so the counter visibly follows staggered completions.
  return [timeout(ms / 3), timeout((ms * 2) / 3), timeout(ms)];
}

export function loadAssets({ font, assets = [], tasks: extraTasks = [], onProgress }) {
  const tasks = [
    whenFontReady(font),
    whenWindowLoaded(),
    ...assets.map(loadUrl),
    // Caller-supplied work (e.g. WebGL scene compile). A rejection still settles.
    ...extraTasks.map((task) => Promise.resolve(task).catch(() => {})),
    ...simulatedTasks(),
  ];
  let settled = 0;
  return Promise.all(
    tasks.map((task) =>
      task.then(() => {
        settled += 1;
        onProgress?.(settled / tasks.length);
      }),
    ),
  );
}
