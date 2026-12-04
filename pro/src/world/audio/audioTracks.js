export const AUDIO_TRACKS = {
  'AUD-001': {
    id: 'AUD-001',
    title: 'Ambient room tone',
    author: 'Prit V Vasani',
    license: 'MIT',
    src: null,
    proceduralPreset: 'office_pad',
    volume: 0.14,
    approved: true,
  },
  'AUD-002': {
    id: 'AUD-002',
    title: 'Campfire crackle',
    author: 'Prit V Vasani',
    license: 'MIT',
    src: null,
    proceduralPreset: 'campfire_warm',
    volume: 0.2,
    approved: true,
  },
  'AUD-004': {
    id: 'AUD-004',
    title: 'Carefree',
    author: 'Kevin MacLeod',
    license: 'CC-BY-4.0',
    attribution: '"Carefree" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0.',
    src: null,
    proceduralPreset: 'morning_breeze',
    volume: 0.18,
    approved: true,
  },
  'AUD-005': {
    id: 'AUD-005',
    title: 'lofi Compilation',
    author: 'TAD',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'focus_lofi',
    volume: 0.12,
    approved: true,
  },
  'AUD-006': {
    id: 'AUD-006',
    title: 'Gymnopédie No. 1',
    author: 'Erik Satie (Musopen PD)',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'creative_piano',
    volume: 0.16,
    approved: true,
  },
  'AUD-007': {
    id: 'AUD-007',
    title: 'Clair de Lune',
    author: 'Claude Debussy (Musopen PD)',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'research_calm',
    volume: 0.15,
    approved: true,
  },
  'AUD-008': {
    id: 'AUD-008',
    title: 'Clean Soul',
    author: 'Kevin MacLeod',
    license: 'CC-BY-4.0',
    attribution: '"Clean Soul" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0.',
    src: null,
    proceduralPreset: 'pantry_warm',
    volume: 0.18,
    approved: true,
  },
  'AUD-009': {
    id: 'AUD-009',
    title: 'Sunset Plains',
    author: 'OpenGameArt CC0',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'campfire_warm',
    volume: 0.22,
    approved: true,
  },
  'AUD-010': {
    id: 'AUD-010',
    title: 'Ambient Meditation Guitar',
    author: 'Geoff-Bremner',
    license: 'CC-BY-4.0',
    attribution: '"Ambient Meditation Guitar" by Geoff-Bremner (Freesound), licensed under CC BY.',
    src: null,
    proceduralPreset: 'night_quiet',
    volume: 0.16,
    approved: true,
  },
};

const ZONE_TO_TRACK = {
  entrance: 'AUD-004',
  leadership_bay: 'AUD-004',
  engineering_row: 'AUD-005',
  server_bay: 'AUD-005',
  creative_corner: 'AUD-006',
  research_lab: 'AUD-007',
  communications_desk: 'AUD-001',
  cofounder_station: 'AUD-001',
  pantry: 'AUD-008',
  circulation: 'AUD-001',
  campfire_lounge: 'AUD-009',
};

const BAND_GAIN_MULTIPLIER = {
  morning: 0.9,
  day: 0.85,
  evening: 1.0,
  night: 0.65,
  weekend: 0.95,
};

export function selectTrackForZoneAndBand(zone = 'entrance', band = 'day') {
  let trackId = ZONE_TO_TRACK[zone] ?? 'AUD-001';

  if (band === 'night' && zone === 'campfire_lounge') {
    trackId = 'AUD-010';
  } else if ((band === 'evening' || band === 'weekend') && zone === 'circulation') {
    trackId = 'AUD-009';
  }

  const track = AUDIO_TRACKS[trackId] ?? AUDIO_TRACKS['AUD-001'];
  const gainScale = BAND_GAIN_MULTIPLIER[band] ?? 0.85;

  return {
    ...track,
    effectiveVolume: Number((track.volume * gainScale).toFixed(3)),
  };
}
