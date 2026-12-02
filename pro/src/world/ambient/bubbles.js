import { rosterById } from '../characters/roster';
import { seededRandom } from './scheduler';

export const MAX_VISIBLE_BUBBLES = 2;
export const BUBBLE_COOLDOWN_MIN_S = 20;
export const BUBBLE_COOLDOWN_MAX_S = 40;
export const BUBBLE_HOLD_MIN_S = 2;
export const BUBBLE_HOLD_MAX_S = 4;

export const BUBBLE_CATALOG = {
  campfire_guitar: [
    { kind: 'emote', icon: 'music_note', text: '' },
    { kind: 'speech', text: 'One more verse?' },
    { kind: 'speech', text: 'Who knows this one?' },
  ],
  campfire_sing: [
    { kind: 'shout', icon: 'music_note', text: 'La la la!' },
    { kind: 'speech', text: 'Come on, sing along!' },
  ],
  campfire_flute: [
    { kind: 'emote', icon: 'music_note', text: '' },
    { kind: 'thought', text: 'Listen to the fire.' },
  ],
  campfire_drum: [
    { kind: 'emote', icon: 'rhythm_ring', text: '' },
    { kind: 'speech', text: 'Two, three, four!' },
  ],
  campfire_photo: [
    { kind: 'emote', icon: 'camera', text: '' },
    { kind: 'speech', text: 'Hold still, got it!' },
    { kind: 'speech', text: 'One more, one more!' },
  ],
  campfire_harmonica: [
    { kind: 'emote', icon: 'sound_wave', text: '' },
    { kind: 'speech', text: 'Wait, let me try again.' },
  ],
  campfire_beat: [
    { kind: 'emote', icon: 'tablet', text: '' },
    { kind: 'speech', text: 'Beat drop.' },
  ],
  campfire_laugh: [
    { kind: 'shout', text: 'Hahaha!' },
    { kind: 'emote', icon: 'sweat', text: '' },
  ],
  pantry: [
    { kind: 'speech', text: 'Who wants coffee?' },
    { kind: 'speech', text: 'Still hot!' },
    { kind: 'thought', text: "Second cup. Don't judge me.", onlyFor: 'bhargav-bhagiya' },
    { kind: 'emote', icon: 'coffee', text: '' },
  ],
  engineering_row: [
    { kind: 'thought', icon: 'code', text: 'Almost fixed.' },
    { kind: 'shout', text: 'It works!' },
  ],
  creative_corner: [
    { kind: 'speech', text: 'Need better colors here.' },
    { kind: 'emote', icon: 'lightbulb', text: '' },
  ],
  research_lab: [
    { kind: 'speech', text: 'Hold on, reading.' },
    { kind: 'emote', icon: 'flask', text: '' },
  ],
  leadership_bay: [
    { kind: 'speech', text: "Let's make that the plan." },
    { kind: 'emote', icon: 'check', text: '' },
  ],
  cofounder_station: [
    { kind: 'speech', text: "Power's still up." },
    { kind: 'emote', icon: 'bolt', text: '' },
  ],
  passing_heart: [{ kind: 'emote', icon: 'heart', text: '' }],
  night_sleepy: [{ kind: 'thought', text: 'zzz' }],
  wave_entry: [{ kind: 'emote', icon: 'wave', text: '' }],
  random_ambient: [
    { kind: 'thought', text: 'Good energy today!' },
    { kind: 'speech', text: 'Coffee break soon?' },
    { kind: 'thought', text: 'Need a quick stretch.' },
    { kind: 'speech', text: 'Nice progress!' },
    { kind: 'emote', icon: 'lightbulb', text: '' },
    { kind: 'emote', icon: 'music_note', text: '' },
    { kind: 'emote', icon: 'sparkle', text: '' },
    { kind: 'emote', icon: 'laugh', text: '' },
    { kind: 'emote', icon: 'fire', text: '' },
  ],
};

export function selectBubbleForActivity({ characterId, activity, seed = 0 }) {
  const options = (BUBBLE_CATALOG[activity] ?? []).filter(
    (entry) => !entry.onlyFor || entry.onlyFor === characterId
  );

  if (options.length === 0) {
    return null;
  }

  const pick = options[Math.floor(seededRandom(seed) * options.length)];
  const character = rosterById.get(characterId);
  const accent = character?.palette?.accent ?? '#3fb8ad';
  const duration =
    BUBBLE_HOLD_MIN_S + seededRandom(seed + 17) * (BUBBLE_HOLD_MAX_S - BUBBLE_HOLD_MIN_S);

  return {
    characterId,
    activity,
    kind: pick.kind,
    icon: pick.icon ?? null,
    text: pick.text ?? '',
    accent,
    duration,
  };
}

const listeners = new Set();
const activeBubbles = new Map();
const lastBubbleAt = new Map();
const headPositions = new Map();

const emit = () => {
  const snapshot = Array.from(activeBubbles.values());
  for (const listener of listeners) {
    listener(snapshot);
  }
};

export const subscribeBubbles = (listener) => {
  listeners.add(listener);
  listener(Array.from(activeBubbles.values()));
  return () => listeners.delete(listener);
};

export const updateCharacterHead = (characterId, worldPos, screenPos) => {
  headPositions.set(characterId, { worldPos, screenPos });
};

export const getCharacterHead = (characterId) => headPositions.get(characterId) ?? null;

export const getActiveBubbles = () => Array.from(activeBubbles.values());

export const clearBubbles = () => {
  activeBubbles.clear();
  lastBubbleAt.clear();
  emit();
};

export const tryShowBubble = ({ characterId, activity, nowSec, seed = 0, force = false }) => {
  // Prune expired bubbles first
  for (const [id, bubble] of activeBubbles.entries()) {
    if (nowSec >= bubble.expiresAt) {
      activeBubbles.delete(id);
    }
  }

  if (force) {
    activeBubbles.delete(characterId);
    if (activeBubbles.size >= MAX_VISIBLE_BUBBLES) {
      const oldestKey = activeBubbles.keys().next().value;
      if (oldestKey) {
        activeBubbles.delete(oldestKey);
      }
    }
  } else {
    if (activeBubbles.size >= MAX_VISIBLE_BUBBLES || activeBubbles.has(characterId)) {
      return false;
    }

    const lastAt = lastBubbleAt.get(characterId) ?? -Infinity;
    const cooldown =
      BUBBLE_COOLDOWN_MIN_S +
      seededRandom(seed + 41) * (BUBBLE_COOLDOWN_MAX_S - BUBBLE_COOLDOWN_MIN_S);

    if (nowSec - lastAt < cooldown) {
      return false;
    }
  }

  const spec = selectBubbleForActivity({ characterId, activity, seed });
  if (!spec) {
    return false;
  }

  activeBubbles.set(characterId, {
    ...spec,
    id: `${characterId}_${Math.floor(nowSec * 10)}`,
    createdAt: nowSec,
    expiresAt: nowSec + spec.duration,
  });
  lastBubbleAt.set(characterId, nowSec);
  emit();
  return true;
};

export const tickBubbles = (nowSec) => {
  let changed = false;
  for (const [id, bubble] of activeBubbles.entries()) {
    if (nowSec >= bubble.expiresAt) {
      activeBubbles.delete(id);
      changed = true;
    }
  }
  if (changed) {
    emit();
  }
};
