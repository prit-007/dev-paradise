import { useEffect, useRef, useState } from 'react';
import { bandFor } from '../data/timeOfDay';
import { subscribeLabels } from '../ui/labelStore';
import { useSceneState } from '../ui/sceneStore';
import { AmbientAudioEngine } from './audioEngine';
import { selectTrackForZoneAndBand } from './audioTracks';

export function useWorldAudio() {
  const { audioEnabled, paused, bandOverride, virtualNow } = useSceneState();
  const [activeZone, setActiveZone] = useState('entrance');
  const engineRef = useRef(null);

  useEffect(
    () =>
      subscribeLabels(({ hovered }) => {
        if (hovered) {
          setActiveZone(hovered);
        }
      }),
    []
  );

  useEffect(() => {
    if (!engineRef.current) {
      engineRef.current = new AmbientAudioEngine();
    }
    const band = bandOverride ?? bandFor(new Date(virtualNow));
    const track = selectTrackForZoneAndBand(activeZone, band);
    engineRef.current.applyTrack(track, { enabled: audioEnabled, paused });
  }, [audioEnabled, paused, bandOverride, virtualNow, activeZone]);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    []
  );
}
