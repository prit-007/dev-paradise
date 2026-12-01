export const ROSTER_IDS = [
  'rajvi-adesara',
  'vivek-khunt',
  'bhargav-bhagiya',
  'meet-parekh',
  'samarth-mehta',
  'nilay-dhandhukiya',
  'prit-vasani',
];

const SEATED_STATES = ['idle_sit', 'work_sit', 'break_sit'];

export const roster = [
  {
    id: 'rajvi-adesara',
    name: 'Rajvi Adesara',
    station: 'leadership',
    body: 'female',
    hair: 'long',
    palette: {
      shirt: '#7c3aed',
      hair: '#1f2937',
      skin: 'light',
      accent: '#c4b5fd',
    },
    prop: { type: 'marker', color: '#f472b6', label: 'Marker' },
    loops: {
      idle_sit: 'Sitting_Idle_Loop',
      work_sit: 'Sitting_Talking_Loop',
      break_sit: 'Sitting_Idle_Loop',
    },
    states: SEATED_STATES,
    procedural: 'reading',
    quirks: [],
  },
  {
    id: 'vivek-khunt',
    name: 'Vivek Khunt',
    station: 'engineering_a',
    body: 'male',
    hair: 'simple_parted',
    palette: {
      shirt: '#0ea5e9',
      hair: '#111827',
      skin: 'light',
      accent: '#7dd3fc',
    },
    prop: { type: 'tablet', color: '#38bdf8', label: 'Tablet' },
    loops: {
      idle_sit: 'Sitting_Idle_Loop',
      work_sit: 'Sitting_Talking_Loop',
      break_sit: 'Sitting_Idle_Loop',
    },
    states: SEATED_STATES,
    procedural: 'typing',
    quirks: [],
  },
  {
    id: 'bhargav-bhagiya',
    name: 'Bhargav Bhagiya',
    station: 'engineering_b',
    body: 'male',
    hair: 'beard',
    palette: {
      shirt: '#10b981',
      hair: '#111827',
      skin: 'dark',
      accent: '#6ee7b7',
    },
    prop: { type: 'server_rack', color: '#22c55e', label: 'Server rack' },
    loops: {
      idle_sit: 'Sitting_Idle_Loop',
      work_sit: 'Sitting_Talking_Loop',
      break_sit: 'Sitting_Idle_Loop',
    },
    states: SEATED_STATES,
    procedural: 'typing',
    quirks: ['server_leds'],
  },
  {
    id: 'meet-parekh',
    name: 'Meet Parekh',
    station: 'creative',
    body: 'male',
    hair: 'buzzed',
    palette: {
      shirt: '#f43f5e',
      hair: '#1c1917',
      skin: 'dark',
      accent: '#fda4af',
    },
    prop: { type: 'drawing_tablet', color: '#fb7185', label: 'Drawing tablet' },
    loops: {
      idle_sit: 'Sitting_Idle_Loop',
      work_sit: 'Sitting_Talking_Loop',
      break_sit: 'Sitting_Idle_Loop',
    },
    states: SEATED_STATES,
    procedural: 'sketching',
    quirks: [],
  },
  {
    id: 'samarth-mehta',
    name: 'Samarth Mehta',
    station: 'communications',
    body: 'male',
    hair: 'long',
    palette: {
      shirt: '#f59e0b',
      hair: '#292524',
      skin: 'light',
      accent: '#fcd34d',
    },
    prop: { type: 'guitar', color: '#f59e0b', label: 'Acoustic guitar' },
    loops: {
      idle_sit: 'Sitting_Idle_Loop',
      work_sit: 'Sitting_Talking_Loop',
      break_sit: 'Sitting_Idle_Loop',
    },
    states: SEATED_STATES,
    procedural: 'typing',
    quirks: ['guitar'],
  },
  {
    id: 'nilay-dhandhukiya',
    name: 'Nilay Dhandhukiya',
    station: 'research',
    body: 'male',
    hair: 'simple_parted',
    palette: {
      shirt: '#06b6d4',
      hair: '#0f172a',
      skin: 'dark',
      accent: '#67e8f9',
    },
    prop: { type: 'lab_flask', color: '#22d3ee', label: 'Lab flask' },
    loops: {
      idle_sit: 'Sitting_Idle_Loop',
      work_sit: 'Sitting_Talking_Loop',
      break_sit: 'Sitting_Idle_Loop',
    },
    states: SEATED_STATES,
    procedural: 'reading',
    quirks: [],
  },
  {
    id: 'prit-vasani',
    name: 'Prit Vasani',
    station: 'cofounder',
    body: 'male',
    hair: 'buzzed',
    palette: {
      shirt: '#e11d48',
      hair: '#18181b',
      skin: 'light',
      accent: '#fda4af',
    },
    prop: { type: 'rgb_strip', color: '#22d3ee', label: 'RGB backlight strip' },
    loops: {
      idle_sit: 'Sitting_Idle_Loop',
      work_sit: 'Sitting_Talking_Loop',
      break_sit: 'Sitting_Idle_Loop',
    },
    states: SEATED_STATES,
    procedural: 'typing',
    quirks: ['rgb_strip'],
  },
];

export const rosterById = new Map(roster.map((character) => [character.id, character]));

export const rosterByStation = new Map(
  roster.map((character) => [character.station, character])
);
