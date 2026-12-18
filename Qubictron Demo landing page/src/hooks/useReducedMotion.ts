import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/** `?reduced-motion` forces the reduced-motion experience (QA without changing OS settings). */
const forced = typeof location !== 'undefined' && new URLSearchParams(location.search).has('reduced-motion');

export function getReducedMotion() {
  return forced || (typeof window !== 'undefined' && !!window.matchMedia?.(QUERY).matches);
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(getReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia?.(QUERY);
    if (!mq) return;
    const onChange = () => setReduced(forced || mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}
