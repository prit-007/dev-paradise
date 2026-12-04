import { useEffect } from 'react';
import { detectInitialTier, isTierId, selectDeviceTier } from '../data/deviceTier';
import { updateScene } from '../ui/sceneStore';

const SAMPLE_LIMIT = 240;

export function useFrameTimeProbe(tierOverride = null) {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    updateScene({
      isMobile,
      deviceTier: isTierId(tierOverride) ? tierOverride : detectInitialTier({ isMobile }),
    });

    const samples = [];
    let previous = performance.now();
    let frame = 0;
    let tierEvaluated = false;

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

      const total = samples.reduce((sum, value) => sum + value, 0);
      const averageFrameMs = samples.length ? total / samples.length : 0;

      if (!tierEvaluated && !isTierId(tierOverride) && samples.length >= 60) {
        tierEvaluated = true;
        const detected = selectDeviceTier({
          averageFrameMs,
          isMobile: window.innerWidth < 768,
          webglAvailable: true,
        });
        updateScene({ deviceTier: detected });
      }

      if (window.__world) {
        window.__world.perf = {
          frames: samples.length,
          averageFrameMs,
          maxFrameMs: samples.length ? Math.max(...samples) : 0,
        };
      }

      requestAnimationFrame(tick);
    };

    const id = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(id);
    };
  }, [tierOverride]);
}
