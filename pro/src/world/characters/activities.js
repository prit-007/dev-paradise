export const PROP_GRIP_OFFSETS = {
  mug: { bone: 'hand_r', position: [0.02, 0.08, 0.04], rotation: [0, 0, 0] },
  phone: { bone: 'hand_r', position: [0.01, 0.09, 0.03], rotation: [0.2, 0, 0] },
  tablet: { bone: 'hand_l', position: [0.0, 0.08, 0.05], rotation: [-0.3, 0, 0] },
  pen: { bone: 'hand_r', position: [0.01, 0.07, 0.03], rotation: [0.4, 0, 0] },
  marker: { bone: 'hand_r', position: [0.01, 0.07, 0.03], rotation: [0.3, 0, 0] },
  remote: { bone: 'hand_r', position: [0.01, 0.08, 0.04], rotation: [0, 0, 0] },
  lab_flask: { bone: 'hand_r', position: [0.01, 0.09, 0.03], rotation: [0, 0, 0] },
  book: { bone: 'hand_l', position: [0.02, 0.08, 0.06], rotation: [-0.25, 0, 0] },
  guitar: { bone: 'hand_l', position: [0.04, 0.06, 0.14], rotation: [0.1, 0.4, -0.35] },
  flute: { bone: 'hand_r', position: [0.02, 0.1, 0.05], rotation: [0, 0.3, 1.2] },
  drum: { bone: 'hand_l', position: [0.0, 0.05, 0.12], rotation: [0.2, 0, 0] },
};

export const ACTIVITIES = {
  type_keyboard: {
    id: 'type_keyboard',
    stations: ['engineering_a', 'server', 'cofounder'],
    clip: 'Sitting_Idle_Loop',
    procedural: 'typing',
    prop: null,
    hand: null,
    duration: [40, 90],
    next: ['pour_coffee', 'check_server', 'type_keyboard'],
  },
  sketch_tablet: {
    id: 'sketch_tablet',
    stations: ['creative'],
    clip: 'Sitting_Idle_Loop',
    procedural: 'sketching',
    prop: 'pen',
    hand: 'hand_r',
    duration: [60, 120],
    next: ['drink_coffee', 'sketch_tablet'],
  },
  read_research: {
    id: 'read_research',
    stations: ['research'],
    clip: 'Idle_Torch_Loop',
    procedural: 'reading',
    prop: 'book',
    hand: 'hand_l',
    duration: [90, 150],
    next: ['inspect_flask', 'drink_coffee'],
  },
  inspect_flask: {
    id: 'inspect_flask',
    stations: ['research'],
    clip: 'Interact',
    procedural: null,
    prop: 'lab_flask',
    hand: 'hand_r',
    duration: [20, 40],
    next: ['read_research'],
  },
  phone_talk: {
    id: 'phone_talk',
    stations: ['leadership', 'communications', 'cofounder'],
    clip: 'Idle_TalkingPhone_Loop',
    procedural: null,
    prop: 'phone',
    hand: 'hand_r',
    duration: [20, 40],
    next: ['point_board', 'present_stage', 'drink_coffee'],
  },
  think_idle: {
    id: 'think_idle',
    stations: ['leadership', 'cofounder'],
    clip: 'Idle_FoldArms_Loop',
    procedural: null,
    prop: null,
    hand: null,
    duration: [15, 30],
    next: ['point_board', 'phone_talk'],
  },
  point_board: {
    id: 'point_board',
    stations: ['leadership', 'cofounder'],
    clip: 'Interact',
    procedural: null,
    prop: 'marker',
    hand: 'hand_r',
    duration: [10, 20],
    next: ['think_idle', 'phone_talk'],
  },
  present_stage: {
    id: 'present_stage',
    stations: ['communications'],
    clip: 'Idle_Talking_Loop',
    procedural: null,
    prop: 'remote',
    hand: 'hand_r',
    duration: [30, 60],
    next: ['phone_talk', 'drink_coffee'],
  },
  check_server: {
    id: 'check_server',
    stations: ['server'],
    clip: 'Interact',
    procedural: null,
    prop: 'tablet',
    hand: 'hand_l',
    duration: [20, 40],
    next: ['type_keyboard', 'pour_coffee'],
  },
  pour_coffee: {
    id: 'pour_coffee',
    stations: ['pantry'],
    clip: 'PickUp_Table',
    procedural: null,
    prop: 'mug',
    hand: 'hand_r',
    duration: [6, 10],
    next: ['drink_coffee', 'walk_carry_mug'],
  },
  drink_coffee: {
    id: 'drink_coffee',
    stations: ['pantry', 'corridor_aisle_south'],
    clip: 'Consume',
    procedural: null,
    prop: 'mug',
    hand: 'hand_r',
    duration: [8, 12],
    next: ['walk_carry_mug'],
  },
  walk_carry_mug: {
    id: 'walk_carry_mug',
    stations: ['walkway'],
    clip: 'Walk_Carry_Loop',
    procedural: null,
    prop: 'mug',
    hand: 'hand_r',
    duration: [5, 15],
    next: ['drink_coffee'],
  },
  guitar_strum: {
    id: 'guitar_strum',
    stations: ['campfire_lounge'],
    clip: 'Idle_Torch_Loop',
    procedural: 'guitar_strum',
    prop: 'guitar',
    hand: 'hand_l',
    duration: [30, 60],
    next: ['campfire_clap'],
  },
  flute_play: {
    id: 'flute_play',
    stations: ['campfire_lounge'],
    clip: 'Idle_Torch_Loop',
    procedural: 'flute_play',
    prop: 'flute',
    hand: 'hand_r',
    duration: [30, 60],
    next: ['campfire_clap'],
  },
  hand_drum: {
    id: 'hand_drum',
    stations: ['campfire_lounge'],
    clip: 'Sitting_Idle_Loop',
    procedural: 'hand_drum',
    prop: 'drum',
    hand: 'hand_l',
    duration: [30, 60],
    next: ['campfire_clap'],
  },
  phone_photo: {
    id: 'phone_photo',
    stations: ['campfire_lounge'],
    clip: 'Interact',
    procedural: null,
    prop: 'phone',
    hand: 'hand_r',
    duration: [5, 10],
    next: ['campfire_clap'],
  },
  campfire_clap: {
    id: 'campfire_clap',
    stations: ['campfire_lounge'],
    clip: 'Yes',
    procedural: null,
    prop: null,
    hand: null,
    duration: [10, 20],
    next: ['campfire_celebrate'],
  },
  campfire_celebrate: {
    id: 'campfire_celebrate',
    stations: ['campfire_lounge'],
    clip: 'Dance_Loop',
    procedural: null,
    prop: null,
    hand: null,
    duration: [15, 25],
    next: ['campfire_clap'],
  },
};

export const CHARACTER_ACTIVITY_POOLS = {
  'rajvi-adesara': {
    leadership: ['point_board', 'think_idle', 'phone_talk'],
    pantry: ['pour_coffee', 'drink_coffee'],
    campfire_lounge: ['campfire_clap', 'campfire_celebrate', 'phone_photo'],
  },
  'vivek-khunt': {
    engineering_a: ['type_keyboard'],
    pantry: ['pour_coffee', 'drink_coffee'],
    campfire_lounge: ['campfire_clap', 'campfire_celebrate'],
  },
  'bhargav-bhagiya': {
    server: ['type_keyboard', 'check_server'],
    pantry: ['pour_coffee', 'drink_coffee'],
    campfire_lounge: ['phone_photo', 'campfire_clap', 'campfire_celebrate'],
  },
  'meet-parekh': {
    creative: ['sketch_tablet'],
    pantry: ['pour_coffee', 'drink_coffee'],
    campfire_lounge: ['hand_drum', 'campfire_clap'],
  },
  'samarth-mehta': {
    communications: ['present_stage', 'phone_talk'],
    pantry: ['pour_coffee', 'drink_coffee'],
    campfire_lounge: ['guitar_strum', 'campfire_clap', 'campfire_celebrate'],
  },
  'nilay-dhandhukiya': {
    research: ['read_research', 'inspect_flask'],
    pantry: ['pour_coffee', 'drink_coffee'],
    campfire_lounge: ['flute_play', 'campfire_clap'],
  },
  'prit-vasani': {
    cofounder: ['type_keyboard', 'point_board', 'phone_talk', 'think_idle'],
    pantry: ['pour_coffee', 'drink_coffee'],
    campfire_lounge: ['campfire_clap', 'campfire_celebrate'],
  },
};

const BAND_WEIGHTS = {
  morning: { pantry: 2.0, desk: 1.0, campfire: 0.4 },
  day: { pantry: 1.0, desk: 1.8, campfire: 0.5 },
  evening: { pantry: 0.8, desk: 1.0, campfire: 2.0 },
  night: { pantry: 0.3, desk: 2.2, campfire: 1.5 },
  weekend: { pantry: 0.6, desk: 0.4, campfire: 2.5 },
};

export function createActivityAssigner({ random = Math.random } = {}) {
  const lastActivityByChar = new Map();
  let lastFrameId = -1;
  let clipsStartedThisFrame = new Set();

  return {
    pick(characterId, zone, { band = 'day', frameId = 0 } = {}) {
      if (frameId !== lastFrameId) {
        lastFrameId = frameId;
        clipsStartedThisFrame = new Set();
      }

      const pool = CHARACTER_ACTIVITY_POOLS[characterId]?.[zone] ?? [];
      if (pool.length === 0) return null;

      const prevId = lastActivityByChar.get(characterId);
      const weights = BAND_WEIGHTS[band] ?? BAND_WEIGHTS.day;

      let candidates = pool.filter((id) => id !== prevId);
      if (candidates.length === 0) candidates = [...pool];

      let nonColliding = candidates.filter(
        (id) => !clipsStartedThisFrame.has(ACTIVITIES[id].clip)
      );
      if (nonColliding.length === 0) {
        nonColliding = pool.filter((id) => !clipsStartedThisFrame.has(ACTIVITIES[id].clip));
      }
      if (nonColliding.length > 0) candidates = nonColliding;

      const scored = candidates.map((id) => {
        const weight =
          zone === 'pantry'
            ? weights.pantry
            : zone === 'campfire_lounge'
            ? weights.campfire
            : weights.desk;
        return { id, weight };
      });

      const total = scored.reduce((sum, item) => sum + item.weight, 0);
      let roll = random() * total;
      let chosenId = scored[0].id;
      for (const item of scored) {
        roll -= item.weight;
        if (roll <= 0) {
          chosenId = item.id;
          break;
        }
      }

      const activity = ACTIVITIES[chosenId];
      lastActivityByChar.set(characterId, chosenId);
      clipsStartedThisFrame.add(activity.clip);
      return activity;
    },
  };
}
