import { useEffect, useRef, useState } from 'react';

export function useScrollProgress() {
  const progress = useRef(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.current = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return progress;
}

export function useQueryFlag(name) {
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get(name) === '1'
  );

  return enabled;
}

export function useQueryValue(name, fallback = null) {
  const [value] = useState(
    () =>
      (typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get(name)) ?? fallback
  );

  return value;
}
