import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hero from './components/Hero.jsx';
import Preloader from './components/Preloader.jsx';

/**
 * Files the site needs before it can be shown. The preloader's countdown is
 * driven by these actually finishing, so add later-phase assets (models,
 * textures, video posters…) here and the counter will track them.
 */
const REQUIRED_ASSETS = [
  '/assets/fonts/Inter-Regular.woff2',
  '/assets/fonts/Inter-Medium.woff2',
  '/assets/fonts/IBMPlexMono-Medium.woff2',
];

export default function App() {
  const [revealed, setRevealed] = useState(false); // preloader has started fading
  const [loaded, setLoaded] = useState(false); // preloader is gone

  // The hero's WebGL scene is one of the things the preloader waits for.
  const resolveHeroRef = useRef(null);
  const heroReady = useMemo(() => new Promise((resolve) => (resolveHeroRef.current = resolve)), []);
  const tasks = useMemo(() => [heroReady], [heroReady]);

  const handleHeroReady = useCallback(() => resolveHeroRef.current?.(), []);
  const handleExitStart = useCallback(() => setRevealed(true), []);
  const handleComplete = useCallback(() => setLoaded(true), []);

  // Scrolling is locked while the preloader is up.
  useEffect(() => {
    if (!loaded) return;
    document.documentElement.classList.remove('is-loading');
  }, [loaded]);

  return (
    <>
      <main>
        <Hero revealed={revealed} onReady={handleHeroReady} />
        {/* Phase 03: Section 02 mounts here. */}
        <div id="section-02" className="section-boundary" />
      </main>

      {!loaded && (
        <Preloader
          assets={REQUIRED_ASSETS}
          tasks={tasks}
          onExitStart={handleExitStart}
          onComplete={handleComplete}
        />
      )}
    </>
  );
}
