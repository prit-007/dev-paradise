import { describe, expect, it } from 'vitest';
import {
  AUDIO_TRACKS,
  selectTrackForActivity,
  selectTrackForZoneAndBand,
} from '../../../src/world/audio/audioTracks';
import { AmbientAudioEngine } from '../../../src/world/audio/audioEngine';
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

  it('switches zone tracks cleanly on a single channel without mixups or collisions', () => {
    const engine = new AmbientAudioEngine();
    const entranceTrack = selectTrackForZoneAndBand('entrance', 'day');
    const campfireTrack = selectTrackForZoneAndBand('campfire_lounge', 'evening');

    engine.applyTrack(entranceTrack, { enabled: true, paused: false });
    expect(engine.currentTrackId).toBe(entranceTrack.id);
    expect(engine.currentPreset).toBe(entranceTrack.proceduralPreset);

    engine.applyTrack(campfireTrack, { enabled: true, paused: false });
    expect(engine.currentTrackId).toBe(campfireTrack.id);
    expect(engine.currentPreset).toBe(campfireTrack.proceduralPreset);

    engine.applyTrack(campfireTrack, { enabled: true, paused: true });
    expect(engine.currentTrackId).toBeNull();
    expect(engine.enabled).toBe(false);
    engine.dispose();
  });

  it('changes cheerful music according to active character activity', () => {
    const coding = selectTrackForActivity('type_keyboard', 'engineering_row', 'day');
    const coffee = selectTrackForActivity('pour_coffee', 'pantry', 'morning');
    const campfire = selectTrackForActivity('guitar_strum', 'campfire_lounge', 'evening');

    expect(coding.proceduralPreset).toBe('coding_groove');
    expect(coffee.proceduralPreset).toBe('coffee_bossa');
    expect(campfire.proceduralPreset).toBe('campfire_jam');
  });
});
