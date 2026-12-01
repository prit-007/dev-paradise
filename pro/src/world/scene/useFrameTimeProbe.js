import { useEffect } from 'react';

const SAMPLE_LIMIT = 240;

export function useFrameTimeProbe() {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const samples = [];
    let previous = performance.now();
    let frame = 0;

    const tick = (now) => {
      const delta = now - previous;
      previous = now;

      if (frame > 2 && delta < 2000) {
        samples.push(delta);
        if (samples.length > SAMPLE_LIMIT) {
          samples.shift();
        }
      }

      frame += 1;

      if (window.__world) {
        const total = samples.reduce((sum, value) => sum + value, 0);
        window.__world.perf = {
          frames: samples.length,
          averageFrameMs: samples.length ? total / samples.length : 0,
          maxFrameMs: samples.length ? Math.max(...samples) : 0,
        };
      }

      requestAnimationFrame(tick);
    };

    const id = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(id);
    };
  }, []);
}
