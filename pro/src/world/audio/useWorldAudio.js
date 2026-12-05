import { useEffect, useRef, useState } from 'react';
import { bandFor } from '../data/timeOfDay';
import { subscribeLabels } from '../ui/labelStore';
import { useSceneState } from '../ui/sceneStore';
import { AmbientAudioEngine } from './audioEngine';
import { selectTrackForActivity } from './audioTracks';

export function useWorldAudio() {
  const { audioEnabled, paused, bandOverride, virtualNow, cameraZone, activeActivity } =
    useSceneState();
  const [hoveredZone, setHoveredZone] = useState(null);
  const [debouncedKey, setDebouncedKey] = useState({ zone: 'entrance', activity: null });
  const engineRef = useRef(null);

  useEffect(
    () =>
      subscribeLabels(({ hovered }) => {
        setHoveredZone(hovered || null);
      }),
    []
  );

  useEffect(() => {
    const targetZone = hoveredZone ?? cameraZone ?? 'entrance';
    const timer = setTimeout(() => {
      setDebouncedKey({ zone: targetZone, activity: activeActivity });
    }, 180);
    return () => clearTimeout(timer);
  }, [hoveredZone, cameraZone, activeActivity]);

  useEffect(() => {
    if (!engineRef.current) {
      engineRef.current = new AmbientAudioEngine();
    }
    const band = bandOverride ?? bandFor(new Date(virtualNow));
    const track = selectTrackForActivity(debouncedKey.activity, debouncedKey.zone, band);
    engineRef.current.applyTrack(track, { enabled: audioEnabled, paused });
  }, [audioEnabled, paused, bandOverride, virtualNow, debouncedKey]);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    []
  );
}
