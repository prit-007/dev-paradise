export const AUDIO_TRACKS = {
  'AUD-001': {
    id: 'AUD-001',
    title: 'Sunny Studio Breeze',
    author: 'Prit V Vasani',
    license: 'MIT',
    src: null,
    proceduralPreset: 'cheerful_studio',
    volume: 0.16,
    approved: true,
  },
  'AUD-002': {
    id: 'AUD-002',
    title: 'Campfire Acoustic Jam',
    author: 'Prit V Vasani',
    license: 'MIT',
    src: null,
    proceduralPreset: 'campfire_jam',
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
    proceduralPreset: 'morning_cheer',
    volume: 0.18,
    approved: true,
  },
  'AUD-005': {
    id: 'AUD-005',
    title: 'lofi Compilation',
    author: 'TAD',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'coding_groove',
    volume: 0.14,
    approved: true,
  },
  'AUD-006': {
    id: 'AUD-006',
    title: 'Gymnopédie No. 1',
    author: 'Erik Satie (Musopen PD)',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'creative_bounce',
    volume: 0.16,
    approved: true,
  },
  'AUD-007': {
    id: 'AUD-007',
    title: 'Clair de Lune',
    author: 'Claude Debussy (Musopen PD)',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'research_bright',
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
    proceduralPreset: 'coffee_bossa',
    volume: 0.18,
    approved: true,
  },
  'AUD-009': {
    id: 'AUD-009',
    title: 'Sunset Plains',
    author: 'OpenGameArt CC0',
    license: 'CC0-1.0',
    src: null,
    proceduralPreset: 'campfire_jam',
    volume: 0.21,
    approved: true,
  },
  'AUD-010': {
    id: 'AUD-010',
    title: 'Ambient Meditation Guitar',
    author: 'Geoff-Bremner',
    license: 'CC-BY-4.0',
    attribution: '"Ambient Meditation Guitar" by Geoff-Bremner (Freesound), licensed under CC BY.',
    src: null,
    proceduralPreset: 'night_chill',
    volume: 0.16,
    approved: true,
  },
};

const ACTIVITY_TO_TRACK = {
  type_keyboard: 'AUD-005',
  check_server: 'AUD-005',
  sketch_tablet: 'AUD-006',
  read_research: 'AUD-007',
  inspect_flask: 'AUD-007',
  pour_coffee: 'AUD-008',
  drink_coffee: 'AUD-008',
  walk_carry_mug: 'AUD-004',
  present_stage: 'AUD-004',
  point_board: 'AUD-001',
  phone_talk: 'AUD-001',
  think_idle: 'AUD-001',
  guitar_strum: 'AUD-009',
  flute_play: 'AUD-009',
  hand_drum: 'AUD-009',
  phone_photo: 'AUD-009',
  campfire_clap: 'AUD-002',
  campfire_celebrate: 'AUD-002',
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
  circulation: 'AUD-004',
  campfire_lounge: 'AUD-009',
};

const BAND_GAIN_MULTIPLIER = {
  morning: 0.95,
  day: 0.9,
  evening: 1.0,
  night: 0.7,
  weekend: 0.95,
};

export function selectTrackForActivity(activityId = null, zone = 'entrance', band = 'day') {
  let trackId = (activityId && ACTIVITY_TO_TRACK[activityId]) ?? ZONE_TO_TRACK[zone] ?? 'AUD-001';

  if (band === 'night' && (zone === 'campfire_lounge' || activityId?.startsWith('campfire_'))) {
    trackId = 'AUD-010';
  }

  const track = AUDIO_TRACKS[trackId] ?? AUDIO_TRACKS['AUD-001'];
  const gainScale = BAND_GAIN_MULTIPLIER[band] ?? 0.9;

  return {
    ...track,
    effectiveVolume: Number((track.volume * gainScale).toFixed(3)),
  };
}

export function selectTrackForZoneAndBand(zone = 'entrance', band = 'day') {
  return selectTrackForActivity(null, zone, band);
}
