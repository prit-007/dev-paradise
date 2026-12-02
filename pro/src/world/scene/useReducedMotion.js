import { useEffect } from 'react';
import { updateScene } from '../ui/sceneStore';

export function useReducedMotion() {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    updateScene({ reducedMotion: query.matches });

    const listener = (event) => updateScene({ reducedMotion: event.matches });
    query.addEventListener('change', listener);

    return () => query.removeEventListener('change', listener);
  }, []);
}
