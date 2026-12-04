import { useEffect, useRef, useState } from 'react';
import { bandFor } from '../data/timeOfDay';
import { subscribeLabels } from '../ui/labelStore';
import { useSceneState } from '../ui/sceneStore';
import { AmbientAudioEngine } from './audioEngine';
import { selectTrackForZoneAndBand } from './audioTracks';

export function useWorldAudio() {
  const { audioEnabled, paused, bandOverride, virtualNow, cameraZone } = useSceneState();
  const [hoveredZone, setHoveredZone] = useState(null);
  const [debouncedZone, setDebouncedZone] = useState('entrance');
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
      setDebouncedZone(targetZone);
    }, 180);
    return () => clearTimeout(timer);
  }, [hoveredZone, cameraZone]);

  useEffect(() => {
    if (!engineRef.current) {
      engineRef.current = new AmbientAudioEngine();
    }
    const band = bandOverride ?? bandFor(new Date(virtualNow));
    const track = selectTrackForZoneAndBand(debouncedZone, band);
    engineRef.current.applyTrack(track, { enabled: audioEnabled, paused });
  }, [audioEnabled, paused, bandOverride, virtualNow, debouncedZone]);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    []
  );
}
