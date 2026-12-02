import { useEffect, useRef, useState } from 'react';
import {
  bandFor,
  lightingForBand,
  lightingForTime,
  FAST_CYCLE_SECONDS,
  REAL_CYCLE_SECONDS,
  TIME_BANDS,
} from '../data/timeOfDay';
import { updateScene, useSceneState } from '../ui/sceneStore';

export const isBandId = (value) => Boolean(value) && value in TIME_BANDS;

export function useDayCycle(override = null) {
  const { fastCycle, paused } = useSceneState();
  const [band, setBand] = useState(() => override ?? bandFor(new Date()));
  const [params, setParams] = useState(() =>
    override ? lightingForBand(override) : lightingForTime(new Date())
  );
  const virtualRef = useRef(Date.now());

  useEffect(() => {
    if (override) {
      setBand(override);
      setParams(lightingForBand(override));
      return undefined;
    }

    return undefined;
  }, [override]);

  useEffect(() => {
    if (override) {
      return undefined;
    }

    let last = performance.now();

    const timer = setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;

      if (!paused) {
        const speed = fastCycle ? REAL_CYCLE_SECONDS / FAST_CYCLE_SECONDS : 1;
        virtualRef.current += delta * 1000 * speed;
      }

      const virtualDate = new Date(virtualRef.current);
      const next = bandFor(virtualDate);
      updateScene({ virtualNow: virtualRef.current });
      setBand((current) => (current === next ? current : next));
      setParams(lightingForTime(virtualDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [fastCycle, paused, override]);

  return {
    band,
    params,
    virtualTime: virtualRef.current,
  };
}
