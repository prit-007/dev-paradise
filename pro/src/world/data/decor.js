import { ACCENT_COLORS, NEUTRAL_COLORS } from './palette';

const item = (id, zone, type, position, options = {}) => ({
  id,
  zone,
  type,
  asset: options.asset ?? null,
  position: { x: position[0], y: position[1] ?? 0, z: position[2] },
  rotation: options.rotation ?? 0,
  scale: options.scale ?? 1,
  size: options.size ?? [1, 1, 1],
  color: options.color ?? NEUTRAL_COLORS.metal,
  emissive: options.emissive ?? null,
  text: options.text ?? null,
});

export const DECOR_ITEMS = [
  // Entrance and reception -------------------------------------------------
  item('entrance_counter', 'entrance', 'reception_counter', [-5.55, 0, 4.9], {
    size: [2.85, 1.05, 0.72],
    color: '#8a6642',
  }),
  item('entrance_counter_top', 'entrance', 'counter_top', [-5.55, 1.05, 4.9], {
    size: [2.95, 0.08, 0.88],
    color: '#cfc0a8',
  }),
  item('entrance_backwall', 'entrance', 'back_wall', [-6.9, 0, 4.9], {
    rotation: Math.PI / 2,
    size: [2.4, 1.1, 0.16],
    color: NEUTRAL_COLORS.wall,
  }),
  item('entrance_radio', 'entrance', 'radio', [-6.15, 1.15, 4.9], {
    size: [0.34, 0.22, 0.18],
    color: '#39424e',
  }),
  item('entrance_projector', 'entrance', 'projector', [-4.2, 2.55, 5.15], {
    size: [0.42, 0.22, 0.34],
    color: '#4b5058',
  }),
  item('entrance_sign', 'entrance', 'sign', [-5.55, 1.48, 4.54], {
    size: [2.2, 0.75, 0.1],
    color: '#39424e',
    emissive: ACCENT_COLORS.teal,
    text: 'DEVELOPERS PARADISE',
  }),
  item('entrance_visitor_bench', 'entrance', 'visitor_bench', [-6.4, 0, 2.5], {
    size: [1.6, 0.45, 0.55],
    color: NEUTRAL_COLORS.timber,
  }),
  item('entrance_planter', 'entrance', 'planter', [-3.4, 0, 7.2], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),
  item('entrance_mat', 'entrance', 'welcome_mat', [-5.2, 0.015, 6.45], {
    size: [1.65, 0.02, 0.95],
    color: '#39424e',
    emissive: ACCENT_COLORS.teal,
    text: 'WELCOME',
  }),

  // Leadership bay ----------------------------------------------------------
  item('leadership_board', 'leadership_bay', 'milestone_board', [-11.72, 1.45, -6.9], {
    rotation: Math.PI / 2,
    size: [1.5, 0.9, 0.06],
    color: '#4b5058',
  }),
  item('leadership_lamp', 'leadership_bay', 'floor_lamp', [-10.9, 0, -3.1], {
    asset: 'floor_lamp',
    size: [0.3, 1.55, 0.3],
    color: ACCENT_COLORS.amber,
    emissive: ACCENT_COLORS.amber,
  }),
  item('leadership_plant', 'leadership_bay', 'plant', [-7.4, 0, -2.3], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),
  item('leadership_rug', 'leadership_bay', 'rug', [-9.4, 0.012, -4.4], {
    asset: 'rug',
    size: [3.4, 0.02, 2.6],
    color: '#7d6a55',
  }),
  item('leadership_table', 'leadership_bay', 'meeting_table', [-9.4, 0, -4.75], {
    size: [2.1, 0.1, 1.1],
    color: NEUTRAL_COLORS.timber,
  }),
  item('leadership_table_leg_a', 'leadership_bay', 'table_leg', [-10.2, 0, -4.75], {
    size: [0.12, 0.72, 0.12],
    color: NEUTRAL_COLORS.metal,
  }),
  item('leadership_table_leg_b', 'leadership_bay', 'table_leg', [-8.6, 0, -4.75], {
    size: [0.12, 0.72, 0.12],
    color: NEUTRAL_COLORS.metal,
  }),
  item('leadership_chair_a', 'leadership_bay', 'chair', [-9.4, 0, -6.05], {
    asset: 'chair',
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('leadership_chair_b', 'leadership_bay', 'chair', [-9.4, 0, -3.45], {
    asset: 'chair',
    rotation: Math.PI,
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('leadership_console', 'leadership_bay', 'side_table', [-7.6, 0, -6.9], {
    asset: 'side_table',
    size: [0.9, 0.8, 0.9],
    color: NEUTRAL_COLORS.timber,
  }),

  // Engineering row ---------------------------------------------------------
  item('engineering_desk_b', 'engineering_row', 'desk', [2.7, 0, -6.5], {
    asset: 'desk',
    size: [1.5, 0.78, 0.9],
    color: '#9c7043',
  }),
  item('engineering_chair_b', 'engineering_row', 'chair', [2.7, 0, -5.6], {
    asset: 'chair_desk',
    size: [0.5, 0.95, 0.5],
    color: '#8d949c',
  }),
  item('engineering_shelf', 'engineering_row', 'shelf', [4.1, 0, -7.2], {
    asset: 'bookcase',
    size: [0.9, 1.4, 0.6],
    color: '#7a7268',
  }),
  item('engineering_mug', 'engineering_row', 'mug', [1.2, 0.8, -6.3], {
    size: [0.12, 0.16, 0.12],
    color: NEUTRAL_COLORS.fabric,
  }),
  item('engineering_rug', 'engineering_row', 'rug', [0.4, 0.012, -5.2], {
    asset: 'rug',
    size: [3.4, 0.02, 2.6],
    color: '#7d6a55',
  }),
  item('engineering_cabinet', 'engineering_row', 'storage_cabinet', [-1.5, 0, -3.4], {
    size: [1.1, 1.2, 0.55],
    color: '#6c727a',
  }),
  item('engineering_plant', 'engineering_row', 'plant', [3.9, 0, -2.4], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),

  // Server bay --------------------------------------------------------------
  item('server_rack_a', 'server_bay', 'server_rack', [5.2, 0.2, -7.1], {
    size: [0.85, 2.1, 0.95],
    color: '#4b5563',
  }),
  item('server_rack_b', 'server_bay', 'server_rack', [7.6, 0.2, -7.1], {
    size: [0.85, 2.1, 0.95],
    color: '#4b5563',
  }),
  item('server_cable_tray', 'server_bay', 'cable_tray', [6.9, 2.35, -7.1], {
    size: [4.4, 0.14, 0.34],
    color: '#565e69',
  }),
  item('server_cooling', 'server_bay', 'cooling_unit', [8.95, 0, -7.05], {
    size: [0.9, 1.9, 1.5],
    color: '#727b86',
  }),
  item('server_cabinet', 'server_bay', 'cabinet', [8.6, 0, -6.2], {
    size: [1, 1.2, 0.6],
    color: '#454c55',
  }),
  item('server_plant', 'server_bay', 'plant', [5.15, 0, -2.3], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),

  // Creative corner ---------------------------------------------------------
  item('creative_poster', 'creative_corner', 'poster_wall', [-2.08, 1.65, -5.2], {
    rotation: -Math.PI / 2,
    size: [2.2, 1.3, 0.08],
    color: '#7c6a63',
  }),
  item('creative_studio_lamp', 'creative_corner', 'studio_lamp', [-2.6, 0, -6.6], {
    asset: 'floor_lamp',
    size: [0.3, 1.55, 0.3],
    color: ACCENT_COLORS.amber,
    emissive: ACCENT_COLORS.amber,
  }),
  item('creative_shelf', 'creative_corner', 'shelf', [-3, 0, -7.3], {
    asset: 'bookcase',
    size: [0.9, 1.4, 0.6],
    color: '#7a7268',
  }),
  item('creative_sketch_table', 'creative_corner', 'sketch_table', [-2.85, 0, -4.4], {
    size: [1.4, 0.09, 0.9],
    color: '#b8b2a6',
  }),
  item('creative_sketch_leg_a', 'creative_corner', 'table_leg', [-3.4, 0, -4.4], {
    size: [0.1, 0.78, 0.1],
    color: NEUTRAL_COLORS.metal,
  }),
  item('creative_sketch_leg_b', 'creative_corner', 'table_leg', [-2.3, 0, -4.4], {
    size: [0.1, 0.78, 0.1],
    color: NEUTRAL_COLORS.metal,
  }),
  item('creative_chair_b', 'creative_corner', 'chair', [-3.7, 0, -4.4], {
    asset: 'chair',
    rotation: Math.PI / 2,
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('creative_tablet', 'creative_corner', 'drawing_tablet', [-2.85, 0.8, -4.4], {
    size: [0.6, 0.03, 0.4],
    color: '#4a525c',
  }),

  // Communications desk -----------------------------------------------------
  item('communications_mic', 'communications_desk', 'microphone', [9.4, 0.9, 6.6], {
    size: [0.14, 0.5, 0.14],
    color: '#4a525c',
  }),
  item('communications_board', 'communications_desk', 'notes_board', [11.5, 0, 4.75], {
    rotation: Math.PI / 2,
    size: [1.6, 1.4, 0.07],
    color: '#4b5058',
  }),
  item('communications_plant', 'communications_desk', 'plant', [8.4, 0, 6.9], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),
  item('communications_guitar', 'communications_desk', 'guitar', [11.2, 0, 2.6], {
    size: [0.45, 1.05, 0.16],
    color: '#8a5a3c',
  }),
  item('communications_rug', 'communications_desk', 'rug', [9.9, 0.012, 4.6], {
    asset: 'rug',
    size: [3.4, 0.02, 2.6],
    color: '#7d6a55',
  }),
  item('communications_stage', 'communications_desk', 'stage', [10.4, 0, 2.6], {
    size: [2.4, 0.18, 1.9],
    color: '#7d6a55',
  }),
  item('communications_lectern', 'communications_desk', 'lectern', [10.4, 0.18, 2.4], {
    size: [0.7, 1.1, 0.5],
    color: NEUTRAL_COLORS.timber,
  }),
  item('communications_screen', 'communications_desk', 'stage_screen', [10.4, 1.45, 1.85], {
    size: [2.6, 1.5, 0.1],
    color: '#111820',
    emissive: ACCENT_COLORS.teal,
  }),

  // Research lab ------------------------------------------------------------
  item('research_bench', 'research_lab', 'lab_bench', [-11.1, 0, 4.6], {
    rotation: Math.PI / 2,
    size: [3.2, 0.9, 0.7],
    color: '#6c727a',
  }),
  item('research_bench_b', 'research_lab', 'lab_bench', [-9.4, 0, 7.15], {
    size: [3.0, 0.9, 0.65],
    color: '#6c727a',
  }),
  item('research_shelf', 'research_lab', 'shelf', [-11.4, 0, 6.9], {
    asset: 'bookcase',
    size: [0.9, 1.4, 0.6],
    color: '#7a7268',
  }),
  item('research_cabinet', 'research_lab', 'cabinet', [-7.6, 0, 6.9], {
    size: [1.1, 1.3, 0.6],
    color: '#6c727a',
  }),
  item('research_flask', 'research_lab', 'flask', [-11.0, 0.92, 4.1], {
    size: [0.22, 0.34, 0.22],
    color: ACCENT_COLORS.teal,
    emissive: ACCENT_COLORS.teal,
  }),
  item('research_nook_chair', 'research_lab', 'chair', [-10.2, 0, 2.9], {
    asset: 'lounge_chair',
    size: [0.85, 0.95, 0.85],
    color: NEUTRAL_COLORS.fabric,
  }),
  item('research_nook_lamp', 'research_lab', 'floor_lamp', [-10.9, 0, 2.6], {
    asset: 'floor_lamp',
    size: [0.3, 1.55, 0.3],
    color: ACCENT_COLORS.amber,
    emissive: ACCENT_COLORS.amber,
  }),
  item('research_nook_table', 'research_lab', 'side_table', [-9.2, 0, 2.8], {
    asset: 'side_table',
    size: [0.7, 0.6, 0.7],
    color: NEUTRAL_COLORS.timber,
  }),

  // Co-founder tech bay -----------------------------------------------------
  item('cofounder_monitor_wall', 'cofounder_station', 'monitor_wall', [1.22, 0.2, 4.6], {
    rotation: Math.PI / 2,
    size: [3.2, 1.35, 0.08],
    color: '#111820',
    emissive: ACCENT_COLORS.teal,
  }),
  item('cofounder_rgb_strip', 'cofounder_station', 'rgb_strip', [1.28, 1.58, 4.6], {
    rotation: Math.PI / 2,
    size: [3.2, 0.08, 0.06],
    color: ACCENT_COLORS.teal,
    emissive: ACCENT_COLORS.teal,
  }),
  item('cofounder_roadmap', 'cofounder_station', 'roadmap_display', [7.4, 0, 2.2], {
    size: [1.2, 1.3, 0.08],
    color: '#4b5058',
  }),
  item('cofounder_home_rack', 'cofounder_station', 'home_lab_rack', [1.55, 0, 2.7], {
    size: [0.7, 1.45, 0.8],
    color: '#333a42',
  }),
  item('cofounder_rug', 'cofounder_station', 'rug', [4.5, 0.012, 4.6], {
    asset: 'rug',
    size: [3.4, 0.02, 2.6],
    color: '#7d6a55',
  }),
  item('cofounder_plant', 'cofounder_station', 'plant', [7.6, 0, 7.1], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),

  // Pantry ------------------------------------------------------------------
  item('pantry_counter', 'pantry', 'counter', [-1, 0, 7.2], {
    size: [3.4, 0.95, 0.7],
    color: '#767c84',
  }),
  item('pantry_counter_top', 'pantry', 'counter_top', [-1, 0.95, 7.2], {
    size: [3.5, 0.07, 0.8],
    color: '#c9c3b6',
  }),
  item('pantry_fridge', 'pantry', 'fridge', [-2.62, 0, 5.2], {
    rotation: Math.PI / 2,
    size: [0.85, 1.95, 0.75],
    color: '#c4cad0',
  }),
  item('pantry_coffee', 'pantry', 'coffee_machine', [-1.9, 0.95, 7.1], {
    asset: 'coffee_machine',
    size: [0.6, 0.67, 0.73],
    color: '#2f3742',
  }),
  item('pantry_sink', 'pantry', 'sink', [-2.4, 0, 7.2], {
    size: [0.7, 0.95, 0.7],
    color: '#9aa6b0',
  }),
  item('pantry_bar_stool_a', 'pantry', 'bar_stool', [-1.7, 0, 2.75], {
    asset: 'stool',
    size: [0.42, 1.1, 0.42],
    color: '#8d949c',
  }),
  item('pantry_bar_stool_b', 'pantry', 'bar_stool', [-0.3, 0, 2.75], {
    asset: 'stool',
    size: [0.42, 1.1, 0.42],
    color: '#8d949c',
  }),
  item('pantry_dining_table', 'pantry', 'dining_table', [-1, 0, 4.7], {
    asset: 'coffee_table',
    size: [1.25, 0.45, 1.25],
    color: NEUTRAL_COLORS.timber,
  }),
  item('pantry_fruit_bowl', 'pantry', 'fruit_bowl', [-1.22, 0.45, 4.55], {
    size: [0.34, 0.14, 0.34],
    color: '#e07a3f',
  }),
  item('pantry_snack_jar', 'pantry', 'snack_jar', [-0.82, 0.45, 4.88], {
    size: [0.22, 0.26, 0.22],
    color: '#d9a441',
  }),
  item('pantry_cup_a', 'pantry', 'coffee_cup', [-1.15, 0.45, 4.92], {
    size: [0.13, 0.15, 0.13],
    color: '#e2e8f0',
  }),
  item('pantry_cup_b', 'pantry', 'coffee_cup', [-0.8, 0.45, 4.52], {
    size: [0.13, 0.15, 0.13],
    color: '#cbd5e1',
  }),

  // Central circulation -----------------------------------------------------
  item('central_table', 'circulation', 'meeting_table', [0, 0.72, 0], {
    size: [3.8, 0.1, 1.9],
    color: NEUTRAL_COLORS.timber,
  }),
  item('central_table_leg_a', 'circulation', 'table_leg', [-1.5, 0, -0.65], {
    size: [0.14, 0.72, 0.14],
    color: NEUTRAL_COLORS.metal,
  }),
  item('central_table_leg_b', 'circulation', 'table_leg', [1.5, 0, -0.65], {
    size: [0.14, 0.72, 0.14],
    color: NEUTRAL_COLORS.metal,
  }),
  item('central_table_leg_c', 'circulation', 'table_leg', [-1.5, 0, 0.65], {
    size: [0.14, 0.72, 0.14],
    color: NEUTRAL_COLORS.metal,
  }),
  item('central_table_leg_d', 'circulation', 'table_leg', [1.5, 0, 0.65], {
    size: [0.14, 0.72, 0.14],
    color: NEUTRAL_COLORS.metal,
  }),
  item('central_table_laptop', 'circulation', 'laptop', [-0.6, 0.82, 0.15], {
    size: [0.58, 0.05, 0.38],
    color: '#39424e',
    emissive: ACCENT_COLORS.teal,
  }),
  item('central_chair_a', 'circulation', 'chair', [-1.2, 0, 1.42], {
    asset: 'chair',
    rotation: Math.PI,
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('central_chair_b', 'circulation', 'chair', [0, 0, 1.42], {
    asset: 'chair',
    rotation: Math.PI,
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('central_chair_c', 'circulation', 'chair', [1.2, 0, 1.42], {
    asset: 'chair',
    rotation: Math.PI,
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('central_chair_d', 'circulation', 'chair', [-1.2, 0, -1.42], {
    asset: 'chair',
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('central_chair_e', 'circulation', 'chair', [0, 0, -1.42], {
    asset: 'chair',
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),
  item('central_chair_f', 'circulation', 'chair', [1.2, 0, -1.42], {
    asset: 'chair',
    size: [0.44, 1.03, 0.44],
    color: '#8d949c',
  }),

  // Campfire deck -----------------------------------------------------------
  item('fire_pit', 'campfire_lounge', 'fire_pit', [10.5, 0, -12], {
    size: [1.8, 0.45, 1.8],
    color: '#57534e',
  }),
  item('campfire_logs', 'campfire_lounge', 'fire_logs', [10.5, 0.18, -12], {
    asset: 'campfire_logs',
    size: [0.7, 0.15, 0.7],
    color: NEUTRAL_COLORS.timberDark,
  }),
  item('campfire_log_a', 'campfire_lounge', 'log_seat', [10.5, 0, -14.3], {
    size: [2.2, 0.42, 0.5],
    color: NEUTRAL_COLORS.timber,
  }),
  item('campfire_log_b', 'campfire_lounge', 'log_seat', [8.2, 0, -12.0], {
    rotation: Math.PI / 2,
    size: [2.2, 0.42, 0.5],
    color: NEUTRAL_COLORS.timber,
  }),
  item('campfire_log_c', 'campfire_lounge', 'log_seat', [12.8, 0, -12.0], {
    rotation: Math.PI / 2,
    size: [2.2, 0.42, 0.5],
    color: NEUTRAL_COLORS.timber,
  }),
  item('campfire_log_d', 'campfire_lounge', 'log_seat', [7.5, 0, -14.8], {
    size: [2.2, 0.42, 0.5],
    color: NEUTRAL_COLORS.timber,
  }),
  item('campfire_lantern_a', 'campfire_lounge', 'lantern', [6.4, 0, -10], {
    size: [0.28, 0.5, 0.28],
    color: ACCENT_COLORS.amber,
    emissive: ACCENT_COLORS.amber,
  }),
  item('campfire_lantern_b', 'campfire_lounge', 'lantern', [14.6, 0, -10], {
    size: [0.28, 0.5, 0.28],
    color: ACCENT_COLORS.amber,
    emissive: ACCENT_COLORS.amber,
  }),
  item('campfire_plant_a', 'campfire_lounge', 'plant', [17.4, 0, -13.4], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),
  item('campfire_plant_b', 'campfire_lounge', 'plant', [4.1, 0, -14.9], {
    asset: 'potted_plant',
    size: [0.6, 1.2, 0.6],
    color: '#4f7a5b',
  }),
];

export const decorForZone = (zoneId) => DECOR_ITEMS.filter((entry) => entry.zone === zoneId);

export const decorById = new Map(DECOR_ITEMS.map((entry) => [entry.id, entry]));
