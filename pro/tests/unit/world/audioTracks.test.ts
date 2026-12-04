import { describe, expect, it } from 'vitest';
import { AUDIO_TRACKS, selectTrackForZoneAndBand } from '../../../src/world/audio/audioTracks';
import { getSceneState } from '../../../src/world/ui/sceneStore';
import { ZONE_IDS } from '../../../src/world/data/zones';
import { TIME_BANDS } from '../../../src/world/data/timeOfDay';

describe('v1.1 opt-in world audio catalog', () => {
  it('defaults to muted / opt-in disabled so audio never autoplays', () => {
    expect(getSceneState().audioEnabled).toBe(false);
  });

  it('resolves a valid track and positive effectiveVolume for every zone and band', () => {
    for (const zone of ZONE_IDS) {
      for (const band of Object.keys(TIME_BANDS)) {
        const selected = selectTrackForZoneAndBand(zone, band);
        expect(selected.id).toBeTruthy();
        expect(selected.effectiveVolume).toBeGreaterThan(0);
        expect(selected.effectiveVolume).toBeLessThanOrEqual(1);
      }
    }
  });

  it('requires attribution text for every CC-BY track and approves all cataloged tracks', () => {
    for (const track of Object.values(AUDIO_TRACKS)) {
      expect(track.approved).toBe(true);
      if (track.license.startsWith('CC-BY')) {
        expect(track.attribution).toBeTruthy();
      }
    }
  });
});
