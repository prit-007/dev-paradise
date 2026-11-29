import { useState, useEffect } from 'react';

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Synchronous helper for non-React contexts (GSAP matchMedia, imperative listeners).
 */
export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(REDUCE_QUERY).matches
  );
}

/**
 * Reactive hook listening to live OS `prefers-reduced-motion` changes.
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia(REDUCE_QUERY);
    setReduced(mq.matches);

    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export default useReducedMotion;
